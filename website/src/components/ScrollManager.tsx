/**
 * App-wide scroll behavior for client-side navigation.
 *
 * The browser only manages scroll for real page loads; with client-side
 * routing every navigation reuses one document, so a new page inherits
 * wherever the previous one was scrolled to. `history.scrollRestoration` is
 * set to 'manual' below and this module takes over.
 *
 * Rules, in priority order:
 *  1. A RELOAD always starts at the top, even with a hash in the URL and even
 *     though a position is now persisted for the entry. Clicking "How It
 *     Works" leaves `/#how` in the address bar; honouring that on refresh
 *     drops the visitor mid-page every time, which reads as the page being
 *     broken. A hash from someone else's link is different and is honoured.
 *  2. Back/forward restores the position stored on that history entry.
 *  3. A hash in the URL scrolls to that element, offset by the sticky header,
 *     and animates when the visitor clicked to get there.
 *  4. Everything else — a normal link click — starts at the top.
 *
 * Positions live in `history.state`, not in a module-level Map. A Map is
 * per-document, so it cannot survive a reload and cannot distinguish two
 * history entries for the same URL. `history.state` is attached to the entry
 * itself, which is exactly the lifetime this data wants.
 */
import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** Our corner of `history.state`. Namespaced because we are a guest there. */
const SCROLL_KEY = '__s360Scroll';

/**
 * Where a history entry was left.
 *
 * `id` is the point of this type. A raw pixel is only meaningful against the
 * layout that produced it, and this layout does not hold still: both fonts
 * load with `display: swap`, so the page grows once the real faces replace the
 * fallbacks and every section below the fold moves by hundreds of pixels.
 * Replaying a pixel across that reflow lands about a section short. An element
 * id survives reflow because it is re-measured on arrival rather than trusted.
 *
 * `y` is the fallback for a position with no element above it — i.e. the top,
 * which is why returning from a page opened from the top of the landing page
 * lands back at the top.
 */
type Spot = { y: number; id?: string };

function readSpot(state: unknown): Spot | undefined {
  if (!state || typeof state !== 'object') return undefined;
  const raw = (state as Record<string, unknown>)[SCROLL_KEY];
  if (!raw || typeof raw !== 'object') return undefined;
  const spot = raw as Spot;
  return typeof spot.y === 'number' ? spot : undefined;
}

/**
 * Persist a spot on the CURRENT history entry.
 *
 * The spread is load-bearing. React Router keeps its own `idx`, `key` and
 * `usr` in `history.state` and reads `idx` to tell a POP from a PUSH.
 * Replacing the object outright — `replaceState({ y }, '')` — silently breaks
 * back/forward detection for the whole app. We are a guest in this object and
 * must leave everything else exactly as we found it.
 */
function writeSpot(spot: Spot): void {
  try {
    window.history.replaceState(
      { ...(window.history.state ?? {}), [SCROLL_KEY]: spot },
      '',
    );
  } catch {
    // Some browsers rate-limit replaceState. Losing a scroll position is not
    // worth breaking navigation over.
  }
}

/** True when this document came from a reload rather than a fresh navigation.
 *  Read once: the entry is fixed for the life of the document. */
const isReload = (() => {
  try {
    const nav = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    return nav?.type === 'reload';
  } catch {
    return false;
  }
})();

// Only the FIRST scroll decision of a document can be a reload.
let firstDecision = true;

/** Captured by the popstate listener, consumed by the route effect. See the
 *  listener for why the restore cannot happen inside it. */
let pendingRestore: Spot | undefined;

/** Height of the sticky header, plus a little air. Measured live: the bar is
 *  shorter on small screens and its size is a design detail that moves. */
function headerOffset(): number {
  const header = document.querySelector('header');
  const h = header instanceof HTMLElement ? header.offsetHeight : 0;
  return h + 16;
}

/** The element currently under the header, plus the raw offset as a fallback. */
function currentSpot(): Spot {
  const y = window.scrollY;
  if (y < 4) return { y }; // at the top — nothing to anchor to
  const line = headerOffset() + 4;
  let id: string | undefined;
  // Document order, so the LAST element whose top has passed the header is the
  // one being read.
  document.querySelectorAll<HTMLElement>('[id]').forEach((el) => {
    if (el.id === 'root') return; // wraps the whole app; never a location
    if (el.getBoundingClientRect().top <= line) id = el.id;
  });
  return { y, id };
}

// Our own scrollTo calls fire scroll events; recording those would overwrite
// the value we are in the middle of restoring.
let restoring = false;

export function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType(); // PUSH | REPLACE | POP

  // Take over from the browser: its restoration races ours and wins at the
  // wrong moments.
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  /**
   * Keep the current entry's spot up to date.
   *
   * replaceState is not free, so scrolling only marks a pending write and a
   * rAF flushes at most once per frame. The write also happens on pagehide,
   * which is the last reliable moment before a real page unload — 'unload' is
   * unreliable on mobile and 'beforeunload' is not guaranteed either.
   */
  useEffect(() => {
    let queued = false;

    const flush = () => {
      queued = false;
      if (!restoring) writeSpot(currentSpot());
    };
    const onScroll = () => {
      if (queued || restoring) return;
      queued = true;
      requestAnimationFrame(flush);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', flush);
    return () => {
      flush(); // banked before this route's entry is left behind
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', flush);
    };
  }, [location.key]);

  /**
   * popstate fires when the visitor uses back or forward, and carries the
   * target entry's state.
   *
   * The restore deliberately does NOT happen here. popstate fires before React
   * has rendered the route being returned to, so at this instant the document
   * is still the OLD page — scrolling now would place the outgoing DOM and be
   * overwritten a frame later. So the listener only captures the spot, and the
   * route effect below applies it once the new page exists.
   */
  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      pendingRestore = readSpot(e.state);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    // Read synchronously: the moment this route mounts, layout shifts fire
    // scroll events that would otherwise overwrite what we are restoring.
    // Prefer what popstate handed us; fall back to the live entry state, which
    // covers a POP that produced no popstate event.
    const fromHistory = pendingRestore ?? readSpot(window.history.state);
    pendingRestore = undefined;
    const saved = navigationType === 'POP' ? fromHistory : undefined;

    const reloadedToTop = firstDecision && isReload;
    firstDecision = false;

    // A hash the visitor navigated TO by choice animates. Restoring, reloading
    // and arriving are all placed instantly.
    const smooth =
      !!location.hash &&
      !reloadedToTop &&
      !saved &&
      navigationType !== 'POP' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Recomputed on every attempt: an anchor's offset moves while the page is
    // still laying out.
    const target = (): number => {
      if (saved && !reloadedToTop) {
        if (saved.id) {
          const el = document.getElementById(saved.id);
          if (el) return el.getBoundingClientRect().top + window.scrollY - headerOffset();
        }
        return saved.y;
      }
      if (location.hash && !reloadedToTop) {
        const el = document.getElementById(location.hash.slice(1));
        // The header is sticky, so an element scrolled to viewport top sits
        // UNDER it.
        if (el) return el.getBoundingClientRect().top + window.scrollY - headerOffset();
      }
      return 0;
    };

    let frame = 0;
    let tries = 0;
    let lastTo: number | null = null;
    let landedAt: number | null = null;
    let done = false;
    const MAX_TRIES = 30; // ~1/2s at 60fps

    const settle = () => {
      const to = target();

      // Smooth ONLY for an anchor the visitor clicked. The two modes cannot be
      // mixed: a smooth scroll is still in flight when the next retry
      // measures, so each retry restarts it and the page drifts to a stop
      // short of the target. It therefore fires once — but only once the
      // measurement has stopped moving, since a single scroll to a stale
      // offset lands wrong with no chance to correct.
      if (smooth) {
        if ((lastTo !== null && Math.abs(to - lastTo) < 1) || tries++ >= MAX_TRIES) {
          window.scrollTo({ top: to, behavior: 'smooth' });
          done = true;
          restoring = false;
          return;
        }
        lastTo = to;
        frame = requestAnimationFrame(settle);
        return;
      }

      // A freshly-mounted route is usually shorter than its final height, so
      // the browser clamps a deep scroll to whatever currently fits. Keep
      // re-applying until we actually land.
      window.scrollTo({ top: to, behavior: 'instant' });
      if (Math.abs(window.scrollY - to) > 2 && tries++ < MAX_TRIES) {
        frame = requestAnimationFrame(settle);
      } else {
        landedAt = window.scrollY;
        restoring = false;
      }
    };

    const run = () => {
      if (done) return;
      // If the visitor has scrolled since we placed them, they are driving.
      // Yanking the page back is worse than being slightly off.
      if (landedAt !== null && Math.abs(window.scrollY - landedAt) > 4) return;
      tries = 0;
      lastTo = null;
      restoring = true;
      frame = requestAnimationFrame(settle);
    };

    // Two things resize the page well after first paint, and both move every
    // section below the fold:
    //
    //   fonts — Inter and Sora load with `display: swap`, so the first paint
    //           uses fallback metrics and every line box changes height.
    //   images — anything without reserved dimensions only takes up space once
    //           decoded; `load` fires when that is finished.
    //
    // A smooth scroll waits outright, because it cannot correct itself
    // mid-flight. The instant path runs immediately (so a warm load is never
    // delayed) and again after each settling event — which costs nothing when
    // everything was cached, since both have already resolved by then.
    const fonts = document.fonts as FontFaceSet | undefined;
    const fontsPending = !!fonts && fonts.status !== 'loaded';
    const imagesPending = document.readyState !== 'complete';

    if (smooth && fontsPending) {
      fonts!.ready.then(run);
    } else {
      run();
      if (fontsPending) fonts!.ready.then(run);
    }
    if (imagesPending) window.addEventListener('load', run, { once: true });

    return () => {
      done = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('load', run);
      restoring = false;
    };
  }, [location.key, location.hash, navigationType]);

  return null;
}
