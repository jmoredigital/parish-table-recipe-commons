import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { HeroHead } from "@/components/hero-head";
import { site } from "@/config/site";
import { asset } from "@/lib/base";
import {
  COVER_MS,
  FADE_MS,
  FAILSAFE_MS,
  LEAVES,
  PAGES,
  RIFFLE_AT,
  SETTLE_MS,
  ZOOM_AT,
  ZOOM_MS,
  claimIntro,
  riffleSchedule,
} from "@/lib/book-intro";

/**
 * The opening of the home page: a closed cookbook opens, riffles through about fifty pages, and its
 * last page lifts off and zooms up to become the real hero. Four seconds in all (src/lib/book-intro.ts).
 *
 * It plays only on a fresh load or reload of the home page: INTRO_HEAD_SCRIPT adds the class "intro-on"
 * to <html> before the first paint. Arriving at home from inside the app (logo, links, back and forward)
 * never plays it; the hero is simply there. Never under reduced motion. Without that class nothing here is visible,
 * so the prerendered page, no-script visitors and screen readers get the normal page.
 */

/** A line of loops and humps that looks like handwriting from a distance but spells nothing. */
function scribble(seed: number, x: number, y: number, width: number) {
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let d = "";
  let cx = x;
  while (cx < x + width) {
    const word = 6 + rnd() * 13;
    d += `M${cx.toFixed(1)} ${y.toFixed(1)}`;
    let wx = 0;
    while (wx < word) {
      const dx = 1.5 + rnd() * 1.8;
      d += ` q${(dx / 2).toFixed(1)} ${((rnd() - 0.3) * -5.5).toFixed(1)} ${dx.toFixed(1)} 0`;
      wx += dx;
    }
    cx += wx + 2.5 + rnd() * 2.5;
  }
  return d;
}

/** Faint marks on a riffle page: scribbled lines, sometimes a recipe-card outline or a cup ring. */
function Doodles({ n }: { n: number }) {
  const rows = [2, 3, 4, 6, 7, 9, 10, 12, 13].filter((_, i) => (i + n) % 4 !== 0);
  const card = n % 3 === 1;
  const ring = n % 3 === 2 || n === 0;
  return (
    <svg
      viewBox="0 0 100 140"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
    >
      {rows.map((row, i) => {
        const y = row * 9 + 6.5;
        if (card && row >= 6 && row <= 10) return null;
        return (
          <path
            key={row}
            d={scribble(
              n * 31 + i * 7 + 3,
              12 + ((n + i) % 3) * 2,
              y,
              52 + ((n * 5 + i * 11) % 24),
            )}
            strokeWidth="0.7"
            opacity="0.75"
          />
        );
      })}
      {card && (
        <g transform={`rotate(${n % 2 ? -3 : 2.5} 50 80)`} opacity="0.7">
          <rect x="16" y="58" width="68" height="42" rx="3" strokeWidth="0.8" />
          <path d="M22 68h34M22 76h56M22 83h56M22 90h40" strokeWidth="0.6" />
        </g>
      )}
      {ring && (
        <g opacity="0.5">
          <circle
            cx={n % 2 ? 70 : 30}
            cy={n % 2 ? 108 : 34}
            r="13"
            strokeWidth="1.6"
            strokeDasharray="60 6 12 4"
          />
          <circle cx={n % 2 ? 70 : 30} cy={n % 2 ? 108 : 34} r="11.4" strokeWidth="0.5" />
        </g>
      )}
    </svg>
  );
}

type IntroWindow = Window & { __htpIntroTimer?: number; __htpIntroBoot?: boolean };

const LEAF_IDS = Array.from({ length: LEAVES }, (_, i) => i);
const turn = (deg: number, z: number) => `rotateY(${deg}deg) translateZ(${z.toFixed(1)}px)`;
/** Earlier pages sit higher in the right-hand pile, so once turned they lie lower in the left-hand one. */
const depth = (flip: number) => (PAGES - flip) * 0.2;

export function BookIntro({ onDone }: { onDone: (skipped: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useLayoutEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    const w = window as IntroWindow;
    // A fresh load of home: the head script has already decided. Arriving from inside the app: never, and the
    // page is told before it is painted, so the hero shows plainly with nothing hidden or animated in.
    const booted = claimIntro(w);
    window.clearTimeout(w.__htpIntroTimer);
    const play = booted && html.classList.contains("intro-on");
    if (!el || !play) {
      html.classList.remove("intro-on", "intro-zoom", "intro-out");
      if (!booted) done.current(true);
      setGone(true);
      return;
    }

    const q = <T extends HTMLElement>(sel: string) => el.querySelector<T>(sel);
    const page = q("[data-bi-page]");
    const paper = q("[data-bi-paper]");
    const lift = q("[data-bi-lift]");
    const rules = q("[data-bi-rules]");
    const content = q("[data-bi-content]");
    const flourish = q("[data-bi-flourish]");
    const cover = q("[data-bi-cover]");
    const leaves = Array.from(el.querySelectorAll<HTMLElement>("[data-bi-leaf]"));
    const panel = document.querySelector<HTMLElement>("[data-hero-page]");
    const head = document.querySelector<HTMLElement>("[data-hero-head]");

    let finished = false;
    let zooming = false;
    const timers: number[] = [];
    const anims: Animation[] = [];
    const stop = () => {
      timers.forEach((t) => window.clearTimeout(t));
      anims.forEach((a) => a.cancel());
      el.removeEventListener("click", skip);
      el.removeEventListener("wheel", block);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pageshow", onShow);
      window.removeEventListener("resize", onResize);
    };
    /** Leaves the real page in place. `sync` is false only when called straight from this effect. */
    const end = (skipped: boolean, sync = true) => {
      if (finished) return;
      finished = true;
      stop();
      const update = () => {
        done.current(skipped);
        setGone(true);
      };
      if (sync) flushSync(update);
      else update();
      html.classList.remove("intro-on", "intro-zoom", "intro-out");
    };
    function skip() {
      end(true);
    }
    function block(e: Event) {
      e.preventDefault();
    }
    function onKey(e: KeyboardEvent) {
      if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      end(true);
    }
    function onShow(e: PageTransitionEvent) {
      if (e.persisted) end(true);
    }
    function onResize() {
      // A turned phone or a resized window: fit the last page to the book again (the zoom measures afresh anyway).
      if (!finished && !zooming) resize();
    }
    let resize = () => {};

    if (
      !page ||
      !paper ||
      !lift ||
      !rules ||
      !content ||
      !flourish ||
      !cover ||
      !panel ||
      !head ||
      leaves.length !== LEAVES
    ) {
      end(true, false);
      return;
    }

    // The book lands on the hero at the top of the page, wherever the visitor had scrolled to before.
    window.scrollTo(0, 0);

    // The page's own laid-out size (offsetWidth would round it to whole pixels).
    const pageSize = () => {
      const cs = getComputedStyle(page);
      return {
        pw: parseFloat(cs.width) || page.offsetWidth,
        ph: parseFloat(cs.height) || page.offsetHeight,
      };
    };
    // The last page is laid out at the real hero's size and shrunk onto the book, so the zoom ends pixel-true.
    type Box = { x: number; y: number; sx: number; sy: number };
    const css = (b: Box) => `translate(${b.x}px, ${b.y}px) scale(${b.sx}, ${b.sy})`;
    let paperMini: Box = { x: 0, y: 0, sx: 1, sy: 1 };
    let contentMini: Box = paperMini;
    const size = () => {
      const p = panel.getBoundingClientRect();
      const h = head.getBoundingClientRect();
      const { pw, ph } = pageSize();
      if (!p.width || !p.height || !h.width || !h.height) return false;
      paperMini = { x: 0, y: 0, sx: pw / p.width, sy: ph / p.height };
      for (const box of [paper, lift]) {
        box.style.width = `${p.width}px`;
        box.style.height = `${p.height}px`;
      }
      // Ruled lines keep their on-screen spacing and weight however the paper is squeezed onto the page.
      paper.style.setProperty("--rule", `${p.height / 15}px`);
      paper.style.setProperty("--rule-w", `${Math.max(1, 1 / paperMini.sy)}px`);
      // Like the opening page of a section: a generous top margin, a small flourish, then the logo, name and title.
      content.style.width = `${h.width}px`;
      const s = Math.min((pw * 0.8) / h.width, (ph * 0.64) / h.height);
      contentMini = {
        x: (pw - h.width * s) / 2,
        y: Math.max(ph * 0.18, (ph - h.height * s) * 0.4),
        sx: s,
        sy: s,
      };
      flourish.style.width = `${(pw * 0.3) / s}px`;
      flourish.style.height = `${(pw * 0.03) / s}px`;
      flourish.style.top = `${(-ph * 0.085) / s}px`;
      if (!zooming) {
        paper.style.transform = lift.style.transform = css(paperMini);
        content.style.transform = css(contentMini);
      }
      content.setAttribute("data-ready", "");
      return true;
    };
    if (!size()) {
      end(true, false);
      return;
    }
    resize = () => void size();
    void document.fonts?.ready.then(() => {
      if (!finished && !zooming) size();
    });

    let landed = false;
    const land = () => {
      if (landed || finished) return;
      landed = true;
      html.classList.add("intro-out");
      timers.push(window.setTimeout(() => end(false), FADE_MS));
    };
    const zoom = () => {
      // Scrolling is released now, so the hero is measured exactly as it will be left (scrollbar included).
      window.scrollTo(0, 0);
      html.classList.add("intro-zoom");
      size();
      zooming = true;
      const from = page.getBoundingClientRect();
      const { pw, ph } = pageSize();
      const k = from.width / pw || 1;
      const to = (r: DOMRect): Box => ({
        x: (r.left - from.left) / k,
        y: (r.top - from.top) / k,
        sx: 1 / k,
        sy: 1 / k,
      });
      // First the page comes off the book: a touch larger and higher, with a shadow under it. Then it flies.
      const lifted = (b: Box): Box => {
        const f = 1.035;
        return {
          x: pw / 2 + f * (b.x - pw / 2),
          y: ph / 2 + f * (b.y - ph / 2) - ph * 0.012,
          sx: b.sx * f,
          sy: b.sy * f,
        };
      };
      const flight = (b: Box, target: Box): Keyframe[] => [
        { transform: css(b), easing: "ease-out" },
        { transform: css(lifted(b)), offset: 0.2, easing: "cubic-bezier(0.6, 0, 0.2, 1)" },
        { transform: css(target) },
      ];
      const timing: KeyframeAnimationOptions = { duration: ZOOM_MS, fill: "forwards" };
      const p = to(panel.getBoundingClientRect());
      const arrival = paper.animate(flight(paperMini, p), timing);
      anims.push(
        arrival,
        lift.animate(flight(paperMini, p), timing),
        lift.animate(
          [
            { opacity: 0 },
            { opacity: 1, offset: 0.2 },
            { opacity: 0.6, offset: 0.6 },
            { opacity: 0 },
          ],
          timing,
        ),
        content.animate(flight(contentMini, to(head.getBoundingClientRect())), timing),
        // The ruled lines and the flourish belong to the book: they are gone before the page arrives.
        rules.animate([{ opacity: 1 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], timing),
        flourish.animate([{ opacity: 0.55 }, { opacity: 0, offset: 0.6 }, { opacity: 0 }], timing),
      );
      el.classList.add("bi-zooming");
      // Hand over to the real hero only once the page has truly arrived (a busy phone can run a frame late).
      arrival.finished.then(land, () => {});
      timers.push(window.setTimeout(land, ZOOM_MS + 250));
    };

    // The closed book settles for its first 200ms on screen; if the page took longer than that to wake up, open at once.
    const painted = booted
      ? performance.getEntriesByName("first-contentful-paint")[0]?.startTime
      : undefined;
    const lead =
      booted && painted != null
        ? Math.max(0, Math.min(SETTLE_MS, SETTLE_MS - (performance.now() - painted)))
        : SETTLE_MS;
    const run = (target: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      if (target) anims.push(target.animate(frames, { delay: lead, fill: "both", ...options }));
    };

    // The cover swings open around the spine. The book itself never moves.
    run(cover, [{ transform: turn(0, 12) }, { transform: turn(-180, 12) }], {
      duration: COVER_MS,
      easing: "cubic-bezier(0.45, 0.05, 0.25, 1)",
    });
    run(q(".bi-shadow-left"), [{ opacity: 0 }, { opacity: 1 }], {
      duration: 300,
      delay: lead + COVER_MS * 0.5,
    });
    run(q(".bi-gutter"), [{ opacity: 0 }, { opacity: 1 }], {
      duration: 250,
      delay: lead + COVER_MS - 100,
    });

    // The riffle: each leaf runs one animation holding all of its flips, so nothing depends on timers.
    // A leaf waits on the right, turns, rests on the left under the pages that follow, then is brought back for its next flip.
    const flips = riffleSchedule();
    const span = ZOOM_AT;
    leaves.forEach((leaf, j) => {
      const mine = flips.map((f, i) => ({ ...f, i })).filter((f) => f.i % LEAVES === j);
      const first = mine[0];
      const last = mine[mine.length - 1];
      if (!first || !last) return;
      const frames: Keyframe[] = [{ offset: 0, transform: turn(0, depth(first.i)) }];
      mine.forEach((f, n) => {
        frames.push(
          {
            offset: f.at / span,
            transform: turn(0, depth(f.i)),
            easing: f.slow ? "cubic-bezier(0.22, 0.61, 0.36, 1)" : "cubic-bezier(0.35, 0, 0.5, 1)",
          },
          { offset: (f.at + f.dur) / span, transform: turn(-180, depth(f.i)) },
        );
        const next = mine[n + 1];
        const cue = next && flips[next.i - 1];
        if (next && cue) {
          frames.push(
            { offset: cue.at / span, transform: turn(-180, depth(f.i)) },
            { offset: (cue.at + 0.5) / span, transform: turn(0, depth(next.i)) },
          );
        }
      });
      frames.push({ offset: 1, transform: turn(-180, depth(last.i)) });
      run(leaf, frames, { duration: span });
      // Shown from the moment the page before it starts to turn.
      const shown = (flips[first.i - 1]?.at ?? 0) / span;
      run(
        leaf,
        shown > 0
          ? [
              { opacity: 0, offset: 0 },
              { opacity: 0, offset: shown - 0.5 / span },
              { opacity: 1, offset: shown },
              { opacity: 1, offset: 1 },
            ]
          : [{ opacity: 1 }, { opacity: 1 }],
        { duration: span },
      );
    });
    // The page block thins on the right and builds on the left.
    run(q(".bi-edge-r"), [{ transform: "scaleX(1)" }, { transform: "scaleX(0.15)" }], {
      duration: ZOOM_AT - RIFFLE_AT,
      delay: lead + RIFFLE_AT,
    });
    run(
      q(".bi-edge-l"),
      [{ transform: "translateZ(-11px) scaleX(0)" }, { transform: "translateZ(-11px) scaleX(1)" }],
      { duration: ZOOM_AT - RIFFLE_AT, delay: lead + RIFFLE_AT },
    );

    timers.push(window.setTimeout(zoom, lead + ZOOM_AT));
    timers.push(window.setTimeout(() => end(true), FAILSAFE_MS));

    el.addEventListener("click", skip);
    el.addEventListener("wheel", block, { passive: false });
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pageshow", onShow);
    window.addEventListener("resize", onResize);
    return () => {
      stop();
      // Leaving home mid-intro (the back button): nothing of it may follow the visitor to the next page.
      if (!finished) html.classList.remove("intro-on", "intro-zoom", "intro-out");
    };
  }, []);

  if (gone) return null;
  const logoMask = site.logo ? `url("${asset(site.logo)}")` : undefined;
  return (
    <div ref={root} className="book-intro" aria-hidden="true" data-book-intro>
      <div className="bi-backdrop" />
      <div className="bi-stage">
        <div className="bi-settle">
          <div className="bi-book" data-bi-book>
            <div className="bi-under bi-drop">
              <div className="bi-shadow" />
              <div className="bi-shadow bi-shadow-left" />
              <div className="bi-ribbon" data-bi-ribbon />
              <div className="bi-board" data-bi-board />
              <div className="bi-block" />
              <div className="bi-edge bi-edge-r" />
            </div>
            <div className="bi-page" data-bi-page>
              <div className="bi-lift" data-bi-lift />
              <div className="bi-paper hero-page" data-bi-paper>
                <div className="bi-rules" data-bi-rules />
              </div>
              <div className="bi-content" data-bi-content>
                <div className="bi-flourish" data-bi-flourish>
                  <svg
                    viewBox="0 0 120 12"
                    preserveAspectRatio="none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  >
                    <path d="M6 6h40M74 6h40" />
                    <path d="M60 1.5l4.5 4.5-4.5 4.5-4.5-4.5z" fill="currentColor" stroke="none" />
                    <circle cx="51" cy="6" r="1" fill="currentColor" stroke="none" />
                    <circle cx="69" cy="6" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </div>
                <HeroHead copy />
              </div>
            </div>
            <div className="bi-3d bi-drop">
              <div className="bi-cover" data-bi-cover>
                <div className="bi-face bi-cover-front">
                  <div className="bi-cover-frame" />
                  {logoMask && (
                    <div
                      className="bi-cover-logo"
                      style={{ maskImage: logoMask, WebkitMaskImage: logoMask }}
                    />
                  )}
                  <div className="bi-cover-title">{site.title}</div>
                </div>
                <div className="bi-face bi-back bi-cover-inside">
                  <div className="bi-endpaper" />
                </div>
              </div>
              <div className="bi-edge bi-edge-l" />
              {LEAF_IDS.map((i) => (
                <div key={i} className="bi-leaf" data-bi-leaf>
                  <div className="bi-face bi-sheet">
                    <Doodles n={i * 2} />
                  </div>
                  <div className="bi-face bi-back bi-sheet">
                    <Doodles n={i * 2 + 1} />
                  </div>
                </div>
              ))}
              <div className="bi-gutter" />
            </div>
          </div>
        </div>
      </div>
      <button type="button" tabIndex={-1} className="bi-skip">
        Skip
      </button>
    </div>
  );
}
