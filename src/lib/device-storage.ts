// Small, safe wrappers around localStorage: private browsing or a full disk must never break a page.
import { useCallback, useEffect, useState } from "react";
import type { UnitSystem } from "./units";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value == null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* storage is off: the choice simply lasts until the page closes */
  }
}

const UNITS_KEY = "htc.units.v1";
const UNITS_EVENT = "htc:units-changed";

/** US or Metric, remembered on this device. Starts as US so the first paint matches the prerendered page. */
export function useUnitPreference(): [UnitSystem, (u: UnitSystem) => void] {
  const [units, setUnits] = useState<UnitSystem>("us");
  useEffect(() => {
    const sync = () => setUnits(read(UNITS_KEY) === "metric" ? "metric" : "us");
    sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === UNITS_KEY) sync();
    };
    window.addEventListener(UNITS_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(UNITS_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  const set = useCallback((u: UnitSystem) => {
    write(UNITS_KEY, u);
    setUnits(u);
    window.dispatchEvent(new Event(UNITS_EVENT));
  }, []);
  return [units, set];
}

const checksKey = (recipeId: string) => `htc.checks.v1.${recipeId}`;

/** Parse saved checks, ignoring anything that is not a list of ingredient positions. */
export function parseChecks(raw: string | null, count: number): Set<number> {
  if (!raw) return new Set();
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list)) return new Set();
    return new Set(list.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < count));
  } catch {
    return new Set();
  }
}

/** Which ingredients are ticked off, kept per recipe on this device and restored after a refresh. */
export function useIngredientChecks(recipeId: string, count: number) {
  const [checked, setChecked] = useState<Set<number>>(new Set());
  useEffect(() => {
    setChecked(parseChecks(read(checksKey(recipeId)), count));
  }, [recipeId, count]);
  const save = useCallback(
    (next: Set<number>) => {
      setChecked(next);
      write(checksKey(recipeId), next.size ? JSON.stringify([...next].sort((a, b) => a - b)) : null);
    },
    [recipeId],
  );
  const toggle = useCallback(
    (i: number) => {
      const next = new Set(checked);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      save(next);
    },
    [checked, save],
  );
  const clear = useCallback(() => save(new Set()), [save]);
  return { checked, toggle, clear };
}
