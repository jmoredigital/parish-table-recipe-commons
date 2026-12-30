import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FAILSAFE_MS, INTRO_HEAD_SCRIPT } from "../lib/book-intro";

/** Runs the home page's head script the way a browser would, in a page that is still loading or not. */
function run({ loading = true, reducedMotion = false }: { loading?: boolean; reducedMotion?: boolean } = {}) {
  Object.defineProperty(document, "readyState", { configurable: true, get: () => (loading ? "loading" : "complete") });
  window.matchMedia = ((query: string) => ({ matches: reducedMotion && query.includes("reduce") })) as unknown as typeof window.matchMedia;
  new Function(INTRO_HEAD_SCRIPT)();
  return document.documentElement.classList.contains("intro-on");
}

describe("opening book: when it plays", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.sessionStorage.clear();
    document.documentElement.className = "";
  });
  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("plays on the first home page load of a browser session, and only that one", () => {
    expect(run()).toBe(true);
    document.documentElement.className = "";
    expect(run()).toBe(false);
  });

  it("never plays when the visitor prefers reduced motion", () => {
    expect(run({ reducedMotion: true })).toBe(false);
  });

  it("does not play when home is reached by moving around inside the site", () => {
    expect(run({ loading: false })).toBe(false);
  });

  it("does not play when session storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(run()).toBe(false);
  });

  it("lets go of the page after 5 seconds no matter what", () => {
    expect(FAILSAFE_MS).toBe(5000);
    expect(run()).toBe(true);
    vi.advanceTimersByTime(4999);
    expect(document.documentElement.classList.contains("intro-on")).toBe(true);
    vi.advanceTimersByTime(1);
    expect(document.documentElement.classList.contains("intro-on")).toBe(false);
  });
});
