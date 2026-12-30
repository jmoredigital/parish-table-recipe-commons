import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FAILSAFE_MS,
  INTRO_HEAD_SCRIPT,
  LEAVES,
  PAGES,
  RIFFLE_AT,
  TOTAL_MS,
  ZOOM_AT,
  riffleSchedule,
} from "../lib/book-intro";

/** Runs the home page's head script the way a browser would, in a page that is still loading or not. */
function run({
  loading = true,
  reducedMotion = false,
}: { loading?: boolean; reducedMotion?: boolean } = {}) {
  Object.defineProperty(document, "readyState", {
    configurable: true,
    get: () => (loading ? "loading" : "complete"),
  });
  window.matchMedia = ((query: string) => ({
    matches: reducedMotion && query.includes("reduce"),
  })) as unknown as typeof window.matchMedia;
  new Function(INTRO_HEAD_SCRIPT)();
  return document.documentElement.classList.contains("intro-on");
}

describe("opening book: when it plays", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.documentElement.className = "";
  });
  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it("plays every time the home page loads, not once per session", () => {
    expect(run()).toBe(true);
    document.documentElement.className = "";
    expect(run()).toBe(true);
  });

  it("never plays when the visitor prefers reduced motion", () => {
    expect(run({ reducedMotion: true })).toBe(false);
  });

  it("leaves in-app arrivals at home to the intro itself", () => {
    expect(run({ loading: false })).toBe(false);
  });

  it("lets go of the page after 6 seconds no matter what", () => {
    expect(FAILSAFE_MS).toBe(6000);
    expect(run()).toBe(true);
    vi.advanceTimersByTime(5999);
    expect(document.documentElement.classList.contains("intro-on")).toBe(true);
    vi.advanceTimersByTime(1);
    expect(document.documentElement.classList.contains("intro-on")).toBe(false);
  });
});

describe("opening book: timeline", () => {
  const flips = riffleSchedule();
  const at = (i: number) => flips[i]?.at ?? NaN;
  const dur = (i: number) => flips[i]?.dur ?? NaN;

  it("lasts 4 seconds in all", () => {
    expect(TOTAL_MS).toBe(4000);
  });

  it("riffles 50 pages, from 800ms to 3100ms", () => {
    expect(flips).toHaveLength(50);
    expect(PAGES).toBe(50);
    expect(at(0)).toBe(RIFFLE_AT);
    expect(at(49) + dur(49)).toBe(ZOOM_AT);
  });

  it("is very fast through the middle and slows over the last six pages, the final flip the slowest", () => {
    for (let i = 10; i < 40; i++) expect(at(i + 1) - at(i)).toBeLessThan(30);
    for (let i = 44; i < 49; i++) {
      expect(dur(i + 1)).toBeGreaterThan(dur(i));
      expect(at(i + 1) - at(i)).toBeGreaterThan(at(i) - at(i - 1));
    }
    expect(Math.max(...flips.map((f) => f.dur))).toBe(dur(49));
  });

  it("pages land in the order they left, and a reused leaf has always landed before its next flip", () => {
    expect(PAGES % LEAVES).toBe(0);
    for (let i = 0; i < 49; i++) expect(at(i + 1) + dur(i + 1)).toBeGreaterThan(at(i) + dur(i));
    for (let i = 0; i + LEAVES < 50; i++)
      expect(at(i + LEAVES - 1)).toBeGreaterThanOrEqual(at(i) + dur(i));
  });
});
