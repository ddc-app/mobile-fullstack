/**
 * App-wide scroll behavior for client-side navigation.
 *
 * The browser only manages scroll for real page loads; with client-side
 * routing every navigation reuses one document, so a new page inherits
 * wherever the previous one was scrolled to.
 *
 * Rules, in priority order:
 *  1. A RELOAD always starts at the top, even with a hash in the URL.
 *     Clicking "How It Works" leaves `/#how` in the address bar, and
 *     honouring it on refresh drops the visitor mid-page every time they
 *     reload — which reads as the page being broken rather than as an anchor
 *     working. A hash that arrives from someone else's link is a different
 *     thing and is still honoured (rule 2).
 *  2. Back/forward (history POP) restores where that entry was left — this
 *     beats the hash, which lingers in the URL after it has stopped
 *     describing where the visitor actually is.
 *  3. A hash in the URL (`/#paths`) scrolls to that element, offset by the
 *     sticky header, and animates when the visitor clicked to get there.
 *  4. Everything else — a normal link click — starts at the top.
 *
 * Positions are keyed by `location.key`, so the same path visited twice
 * keeps two independent positions. In memory only: a full reload starts
 * clean, which is what a reload should do.
 */
import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const positions = new Map<string, number>();

/** True when this document was produced by a reload rather than a fresh
 *  navigation. Read once: the entry is fixed for the life of the document,
 *  and it must be consumed before the first hash scroll can happen. */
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

// Only the FIRST scroll decision of the document is a reload; every
// client-side navigation after it is a normal one.
let firstDecision = true;

/** Height of the sticky header, plus a little air. Read live because the bar
 *  is shorter on small screens and its size is a design detail that moves. */
function headerOffset(): number {
  const header = document.querySelector('header');
  const h = header instanceof HTMLElement ? header.offsetHeight : 0;
  return h + 16;
}

// While we're putting the page back, our own scrollTo calls fire scroll
// events; recording those would overwrite the very value we're restoring.
let restoring = false;

export function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType(); // PUSH | REPLACE | POP

  // Take over from the browser: its own restoration races ours and wins
  // at the wrong moments.
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Track where this history entry is scrolled to, and bank the final
  // value when we navigate away (cleanup runs before the next entry's effect).
  useEffect(() => {
    const key = location.key;
    const remember = () => {
      if (!restoring) positions.set(key, window.scrollY);
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => {
      remember();
      window.removeEventListener('scroll', remember);
    };
  }, [location.key]);

  useEffect(() => {
    // Read the saved position NOW, synchronously: the moment this route
    // mounts, layout shifts fire scroll events that would otherwise record
    // the new page's scrollY (0) over the position we're about to restore.
    const saved = navigationType === 'POP' ? positions.get(location.key) : undefined;
    restoring = true;

    // Where this navigation should end up, recomputed on each attempt because
    // an anchor's offset moves while the page is still laying out.
    const reloadedToTop = firstDecision && isReload;
    firstDecision = false;

    // A hash we are navigating TO by choice (a nav click) animates. Anything
    // else — restoring, reloading, arriving — is placed instantly.
    const smooth =
      !!location.hash &&
      !reloadedToTop &&
      saved === undefined &&
      navigationType !== 'POP' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const target = (): number | null => {
      // A restore beats a hash. Coming BACK to /#paths from a career page
      // should return you to where you were reading, not re-fire the anchor
      // you happened to arrive by — the hash lingers in the URL long after
      // it stopped describing where you are.
      if (saved !== undefined) return saved;
      if (location.hash && !reloadedToTop) {
        const el = document.getElementById(location.hash.slice(1));
        // The header is sticky, so an element scrolled to viewport top sits
        // UNDER it. Measured rather than hard-coded: the bar is a different
        // height at different breakpoints, and it just changed twice.
        if (el) return el.getBoundingClientRect().top + window.scrollY - headerOffset();
      }
      return 0;
    };

    let frame = 0;
    let tries = 0;
    let lastTo: number | null = null;
    let done = false;
    const MAX_TRIES = 30; // ~1/2s at 60fps

    // A freshly-mounted route is often shorter than its final height (images,
    // fetched content), so the browser clamps a deep scroll to whatever fits.
    // Keep re-applying until we actually land, then stop.
    const settle = () => {
      const to = target();
      if (to === null) {
        restoring = false;
        return;
      }
      // Smooth ONLY for an anchor the visitor clicked. Restores and fresh
      // loads jump: animating the page into position on arrival looks like a
      // bug, and it is the case the retry loop exists for.
      //
      // The two cannot be mixed. A smooth scroll is still in flight when the
      // next retry measures, so each retry restarts it and the page drifts to
      // a stop short of the target — which is exactly what a re-measured
      // anchor did before. So a smooth scroll is fired once and not retried.
      if (smooth) {
        // Wait for the measurement to STOP MOVING before firing. Arriving from
        // another route, the page has only just mounted and the anchor's offset
        // is still settling — measuring once lands the animation somewhere
        // stale, and it cannot be corrected mid-flight for the reason above.
        // On a page that is already laid out this agrees on the second frame
        // and is imperceptible.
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
      window.scrollTo({ top: to, behavior: 'instant' });
      if (Math.abs(window.scrollY - to) > 2 && tries++ < MAX_TRIES) {
        frame = requestAnimationFrame(settle);
      } else {
        restoring = false; // landed (or gave up) — resume tracking
      }
    };

    const run = () => {
      if (done) return;
      tries = 0;
      lastTo = null;
      restoring = true;
      frame = requestAnimationFrame(settle);
    };

    // Both fonts load with `display: swap`, so the first paint uses fallback
    // metrics and every line box changes height when the real faces arrive.
    // On a page this text-heavy that moves the lower sections by hundreds of
    // pixels — far more than the settle loop's half-second window — so an
    // anchor measured before the swap lands roughly a section short. That is
    // the "goes to How Shadow360 Works instead of Find Your Fit" symptom.
    //
    // A smooth scroll waits for the swap outright, because it cannot correct
    // itself mid-flight. The instant path runs immediately (so a warm load is
    // not delayed) and then runs AGAIN once fonts settle, which costs nothing
    // when they were already cached — fonts.ready is resolved by then.
    const fonts = document.fonts as FontFaceSet | undefined;
    const fontsPending = !!fonts && fonts.status !== 'loaded';

    if (smooth && fontsPending) {
      fonts!.ready.then(run);
    } else {
      run();
      if (fontsPending) fonts!.ready.then(() => run());
    }

    return () => {
      done = true;
      cancelAnimationFrame(frame);
      restoring = false;
    };
  }, [location.key, location.hash, navigationType]);

  return null;
}
