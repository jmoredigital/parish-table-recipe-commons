import { useEffect } from 'react';

type Sentinel = { release: () => Promise<void>; addEventListener: (type: 'release', listener: () => void) => void };
type WakeLockApi = { request: (type: 'screen') => Promise<Sentinel> };

/** Keeps the screen awake while `on` is true, where the browser supports it; re-acquired when the page comes back. */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    const api = (navigator as Navigator & { wakeLock?: WakeLockApi }).wakeLock;
    if (!on || !api) return;
    let lock: Sentinel | null = null, alive = true, asking = false;
    const acquire = async () => {
      if (!alive || asking || lock || document.visibilityState !== 'visible') return;
      asking = true;
      try {
        const next = await api.request('screen');
        if (!alive) { void next.release().catch(() => {}); return; }
        lock = next;
        next.addEventListener('release', () => { if (lock === next) lock = null; });
      } catch { /* Low battery or not allowed: cook mode still works. */ } finally { asking = false; }
    };
    const visible = () => { void acquire(); };
    void acquire();
    document.addEventListener('visibilitychange', visible); window.addEventListener('pageshow', visible);
    return () => { alive = false; document.removeEventListener('visibilitychange', visible); window.removeEventListener('pageshow', visible); void lock?.release().catch(() => {}); };
  }, [on]);
}
