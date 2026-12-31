// Settings for the opening book on the home page (src/components/book-intro.tsx, src/book-intro.css).
// All times are milliseconds. The whole opening is 4 seconds from its first frame to the real page.

/** 0–200: the closed book settles. */
export const SETTLE_MS = 200;
/** 200–800: the cover swings open. Every time below is counted from this moment. */
export const COVER_MS = 600;
/** 800–3100: the riffle. */
export const RIFFLE_AT = 600;
export const PAGES = 50;
/** How many page leaves are drawn; they are reused for all the flips. PAGES must be a multiple of this. */
export const LEAVES = 10;
/** 3100–3700: the last page lifts off and zooms into the hero while the book fades. */
export const ZOOM_AT = 2900;
export const ZOOM_MS = 600;
/** 3700–4000: cross-fade to the real hero. */
export const FADE_MS = 300;
export const TOTAL_MS = SETTLE_MS + ZOOM_AT + ZOOM_MS + FADE_MS;
/** Whatever happens, the page is released after this long. */
export const FAILSAFE_MS = 6000;

/** Gaps between the first flips (a thumb getting going) and the last ones (easing off). */
const OPENING_GAPS = [50, 45, 40, 36, 32, 28];
const CLOSING_GAPS = [40, 55, 75, 105, 145, 200];
/** A flip in full flight, and the last six flips, each slower than the one before. */
const FAST_FLIP_MS = 150;
const CLOSING_FLIPS_MS = [190, 240, 300, 380, 460, 550];

export type Flip = { at: number; dur: number; slow: boolean };

/**
 * When each page starts to turn and how long it takes: quick to start, very fast through the middle
 * (about 40 pages a second), then slowing over the last six, the final flip the slowest. It ends exactly at ZOOM_AT.
 */
export function riffleSchedule(): Flip[] {
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const lastDur = CLOSING_FLIPS_MS[CLOSING_FLIPS_MS.length - 1] ?? FAST_FLIP_MS;
  const lastAt = ZOOM_AT - lastDur;
  const middleCount = PAGES - 1 - OPENING_GAPS.length - CLOSING_GAPS.length;
  const middleGap = (lastAt - RIFFLE_AT - sum(OPENING_GAPS) - sum(CLOSING_GAPS)) / middleCount;
  const gaps = [
    ...OPENING_GAPS,
    ...Array.from({ length: middleCount }, () => middleGap),
    ...CLOSING_GAPS,
  ];
  const flips: Flip[] = [];
  let at = RIFFLE_AT;
  for (let i = 0; i < PAGES; i++) {
    const closing = i - (PAGES - CLOSING_FLIPS_MS.length);
    flips.push({
      at: Math.round(at * 10) / 10,
      dur: CLOSING_FLIPS_MS[closing] ?? FAST_FLIP_MS,
      slow: closing >= 0,
    });
    at += gaps[i] ?? 0;
  }
  return flips;
}

/**
 * Runs in the home page's <head> before anything is painted, only on a real document load (or reload) of home:
 * arms the intro, shows the book unless the visitor prefers reduced motion, and lets go after FAILSAFE_MS no matter what.
 * Arriving at home from inside the app never arms it (the document is no longer loading), so the book does not play.
 */
export const INTRO_HEAD_SCRIPT = `(function(){try{var w=window,d=document,h=d.documentElement;if(d.readyState!=="loading")return;w.__htpIntroBoot=true;if(w.matchMedia("(prefers-reduced-motion: reduce)").matches)return;h.classList.add("intro-on");w.__htpIntroTimer=setTimeout(function(){h.classList.remove("intro-on","intro-zoom","intro-out")},${FAILSAFE_MS})}catch(e){}})()`;

type IntroWindow = { __htpIntroBoot?: boolean };

/** Kept in memory only, so it lasts exactly as long as this page load: a reload starts again, a link inside the app does not. */
let introClaimed = false;

/**
 * Asked by the home page each time it is shown. True once per page load, and only when that load was of
 * the home page itself (INTRO_HEAD_SCRIPT armed it). Every later visit to home inside the app (logo, links,
 * back and forward), and any visit to home after landing on another page first, gets false.
 */
export function claimIntro(w: IntroWindow): boolean {
  const armed = !introClaimed && w.__htpIntroBoot === true;
  introClaimed = true;
  w.__htpIntroBoot = false;
  return armed;
}
