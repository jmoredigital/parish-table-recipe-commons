// Settings for the opening book on the home page (src/components/book-intro.tsx, src/book-intro.css).

const SESSION_KEY = "htp-intro";
export const FAILSAFE_MS = 5000;

/** Runs in the home page's <head>. A full page load only: in-app visits to home never play the book. */
export const INTRO_HEAD_SCRIPT = `(function(){try{var w=window,d=document,h=d.documentElement;if(d.readyState!=="loading")return;if(w.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var s=w.sessionStorage;if(s.getItem("${SESSION_KEY}"))return;s.setItem("${SESSION_KEY}","1");h.classList.add("intro-on");w.__htpIntroTimer=setTimeout(function(){h.classList.remove("intro-on","intro-out")},${FAILSAFE_MS})}catch(e){}})()`;

/** Timings in milliseconds, counted from the moment the cover starts to open. */
export const FLIPS = [
  { at: 650, dur: 220 },
  { at: 810, dur: 260 },
  { at: 1000, dur: 330 },
  { at: 1240, dur: 430 },
  { at: 1550, dur: 600 },
];
export const ZOOM_AT = 2170;
export const ZOOM_MS = 580;
export const FADE_MS = 260;
export const SETTLE_MS = 150;
