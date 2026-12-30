import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { HeroHead } from "@/components/hero-head";
import { site } from "@/config/site";
import { asset } from "@/lib/base";
import { FADE_MS, FAILSAFE_MS, FLIPS, SETTLE_MS, ZOOM_AT, ZOOM_MS } from "@/lib/book-intro";

/**
 * The opening of the home page: a closed cookbook opens, riffles through a few pages, and its last
 * page zooms up to become the real hero.
 *
 * It only shows while <html> has the class "intro-on", which INTRO_HEAD_SCRIPT (src/lib/book-intro.ts) adds before the first
 * paint, once per browser session and never under reduced motion. Without that class this renders
 * nothing visible, so the prerendered page, no-script visitors and screen readers get the normal page.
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

type IntroWindow = Window & { __htpIntroTimer?: number };

export function BookIntro({ onDone }: { onDone: (skipped: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useLayoutEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!el || !html.classList.contains("intro-on")) {
      setGone(true);
      return;
    }
    const page = el.querySelector<HTMLElement>("[data-bi-page]");
    const paper = el.querySelector<HTMLElement>("[data-bi-paper]");
    const content = el.querySelector<HTMLElement>("[data-bi-content]");
    const panel = document.querySelector<HTMLElement>("[data-hero-page]");
    const head = document.querySelector<HTMLElement>("[data-hero-head]");

    let finished = false;
    let zooming = false;
    const timers: number[] = [];
    const stop = () => {
      timers.forEach((t) => window.clearTimeout(t));
      el.removeEventListener("click", skip);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pageshow", onShow);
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
      html.classList.remove("intro-on", "intro-out");
    };
    function skip() {
      end(true);
    }
    function onKey(e: KeyboardEvent) {
      if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      end(true);
    }
    function onShow(e: PageTransitionEvent) {
      if (e.persisted) end(true);
    }

    window.clearTimeout((window as IntroWindow).__htpIntroTimer);
    if (!page || !paper || !content || !panel || !head) {
      end(true, false);
      return;
    }

    // The last page is laid out at the real hero's size and shrunk onto the book, so the zoom ends pixel-true.
    // The page's own laid-out size, before the book's scale (offsetWidth would round it to whole pixels).
    const pageSize = () => {
      const cs = getComputedStyle(page);
      return {
        pw: parseFloat(cs.width) || page.offsetWidth,
        ph: parseFloat(cs.height) || page.offsetHeight,
      };
    };
    let paperMini = "";
    let contentMini = "";
    const size = () => {
      const p = panel.getBoundingClientRect();
      const h = head.getBoundingClientRect();
      const { pw, ph } = pageSize();
      if (!p.width || !p.height || !h.width || !h.height) return false;
      paper.style.width = `${p.width}px`;
      paper.style.height = `${p.height}px`;
      content.style.width = `${h.width}px`;
      const s = Math.min((pw * 0.84) / h.width, (ph * 0.8) / h.height);
      paperMini = `translate(0px, 0px) scale(${pw / p.width}, ${ph / p.height})`;
      contentMini = `translate(${(pw - h.width * s) / 2}px, ${(ph - h.height * s) * 0.42}px) scale(${s}, ${s})`;
      if (!zooming) {
        paper.style.transform = paperMini;
        content.style.transform = contentMini;
      }
      content.setAttribute("data-ready", "");
      return true;
    };
    if (!size()) {
      end(true, false);
      return;
    }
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
      size();
      zooming = true;
      // The opened book is drawn smaller than it is laid out, so screen distances are converted to the page's own scale.
      const from = page.getBoundingClientRect();
      const k = from.width / pageSize().pw || 1;
      const p = panel.getBoundingClientRect();
      const h = head.getBoundingClientRect();
      const to = (r: DOMRect) =>
        `translate(${(r.left - from.left) / k}px, ${(r.top - from.top) / k}px) scale(${1 / k}, ${1 / k})`;
      const timing: KeyframeAnimationOptions = {
        duration: ZOOM_MS,
        easing: "cubic-bezier(0.6, 0, 0.2, 1)",
        fill: "forwards",
      };
      const flight = paper.animate([{ transform: paperMini }, { transform: to(p) }], timing);
      content.animate([{ transform: contentMini }, { transform: to(h) }], timing);
      el.classList.add("bi-zooming");
      // Hand over to the real hero only once the page has truly arrived (a busy phone can run a frame late).
      flight.finished.then(land, () => {});
      timers.push(window.setTimeout(land, ZOOM_MS + 250));
    };

    // The book settles for its first 150ms on screen; if the page took longer than that to wake up, open at once.
    const painted = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
    const lead =
      painted == null
        ? SETTLE_MS
        : Math.max(0, Math.min(SETTLE_MS, SETTLE_MS - (performance.now() - painted)));
    el.style.setProperty("--lead", `${Math.round(lead)}ms`);
    el.classList.add("bi-play");
    timers.push(window.setTimeout(zoom, lead + ZOOM_AT));
    timers.push(window.setTimeout(() => end(true), FAILSAFE_MS));

    el.addEventListener("click", skip);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pageshow", onShow);
    return stop;
  }, []);

  if (gone) return null;
  const logoMask = site.logo ? `url("${asset(site.logo)}")` : undefined;
  return (
    <div ref={root} className="book-intro" aria-hidden="true" data-book-intro>
      <div className="bi-backdrop" />
      <div className="bi-stage">
        <div className="bi-settle">
          <div className="bi-book">
            <div className="bi-under bi-drop">
              <div className="bi-shadow" />
              <div className="bi-shadow bi-shadow-left" />
              <div className="bi-ribbon" />
              <div className="bi-board" />
              <div className="bi-block" />
            </div>
            <div className="bi-page" data-bi-page>
              <div className="bi-paper hero-page" data-bi-paper />
              <div className="bi-content" data-bi-content>
                <HeroHead copy />
              </div>
            </div>
            <div className="bi-3d bi-drop">
              <div className="bi-cover" style={{ "--z": "6px" } as CSSProperties}>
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
              {FLIPS.map((flip, i) => (
                <div
                  key={flip.at}
                  className="bi-flip"
                  style={
                    {
                      "--z": `${((FLIPS.length - i) * 0.6).toFixed(1)}px`,
                      "--at": `${flip.at}ms`,
                      "--dur": `${flip.dur}ms`,
                    } as CSSProperties
                  }
                >
                  <div className="bi-face bi-sheet">
                    <Doodles n={i * 2} />
                    <div className="bi-shade" />
                  </div>
                  <div className="bi-face bi-back bi-sheet">
                    <Doodles n={i * 2 + 1} />
                    <div className="bi-shade" />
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
