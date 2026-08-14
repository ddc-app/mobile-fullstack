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
 *     working. A hash from someone else's link is a different thing and is
 *     still honoured (rule 3).
 *  2. Back/forward (history POP) returns to the SECTION the visitor was in,
 *     not to a remembered pixel — see `Spot`.
 *  3. A hash in the URL (`/#paths`) scrolls to that element, offset by the
 *     sticky header, and animates when the visitor clicked to get there.
 *  4. Everything else — a normal link click — starts at the top.
 *
 * Positions are keyed by PATH, not by `location.key`. A key is per history
 * entry, which is more precise but depends on React Router handing back the
 * identical key on POP — and if it ever does not, the lookup silently misses
 * and the visitor is dumped at the top with nothing to indicate why. Keying by
 * path cannot miss. The cost is that the same path visited twice shares one
 * position, which for this site is what you would want anyway.
 *
 * In memory only: a full reload starts clean.
 */
import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Where a history entry was left.
 *
 * `id` is the whole point of this type. A raw pixel is only meaningful against
 * the exact layout that produced it, and this layout does not hold still: both
 * fonts load with `display: swap`, so the page grows measurably once the real
 * faces replace the fallbacks and every section below the fold moves by
 * hundreds of pixels. A pixel captured on one side of that swap lands
 * somewhere else on the other — reliably about one section short, which is
 * what "back goes to the wrong section" actually was.
 *
 * An element id survives reflow, because it is re-measured on arrival rather
 * than trusted. `y` remains the fallback for a position with no element above
 * it, i.e. the very top — which is also why coming back from a page reached
 * from the top of the landing page returns you to the top.
 */
type Spot = { y: number; id?: string };

const positions = new Map<string, Spot>();

/** True when this document was produced by a reload rather than a fresh
 *  navigation. Read once: the entry is fixed for the life of the document. */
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

  // Track where this path is, and bank the final value when we navigate away
  // (cleanup runs before the next entry's effect).
  useEffect(() => {
    const key = location.pathname;
    const remember = () => {
      if (!restoring) positions.set(key, currentSpot());
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => {
      remember();
      window.removeEventListener('scroll', remember);
    };
  }, [location.pathname]);

  useEffect(() => {
    // Read the saved position NOW, synchronously: the moment this route
    // mounts, layout shifts fire scroll events that would otherwise record
    // the new page's scrollY (0) over the position we're about to restore.
    const saved = navigationType === 'POP' ? positions.get(location.pathname) : undefined;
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

    // Recomputed on every attempt, because an anchor's offset moves while the
    // page is still laying out.
    const target = (): number => {
      // A restore beats a hash: coming BACK to /#paths from a career page
      // should return you to where you were reading, not re-fire the anchor
      // you happened to arrive by — the hash outlives its own meaning.
      if (saved) {
        if (saved.id) {
          const el = document.getElementById(saved.id);
          if (el) return el.getBoundingClientRect().top + window.scrollY - headerOffset();
        }
        return saved.y;
      }
      if (location.hash && !reloadedToTop) {
        const el = document.getElementById(location.hash.slice(1));
        // The header is sticky, so an element scrolled to viewport top sits
        // UNDER it. Measured, not hard-coded: the bar is a different height
        // per breakpoint and its size is a design detail that moves.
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

      // Smooth ONLY for an anchor the visitor clicked. Restores and fresh
      // loads jump: animating the page into position on arrival looks like a
      // bug, and it is the case the retry loop exists for.
      //
      // The two cannot be mixed. A smooth scroll is still in flight when the
      // next retry measures, so each retry restarts it and the page drifts to
      // a stop short of the target. So it fires once — but only once the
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

      // A freshly-mounted route is often shorter than its final height, so the
      // browser clamps a deep scroll to whatever fits. Keep re-applying until
      // we actually land.
      window.scrollTo({ top: to, behavior: 'instant' });
      if (Math.abs(window.scrollY - to) > 2 && tries++ < MAX_TRIES) {
        frame = requestAnimationFrame(settle);
      } else {
        landedAt = window.scrollY;
        restoring = false; // landed (or gave up) — resume tracking
      }
    };

    const run = () => {
      if (done) return;
      // If the visitor has scrolled since we placed them, they are driving.
      // Yanking the page back would be worse than being slightly off.
      if (landedAt !== null && Math.abs(window.scrollY - landedAt) > 4) return;
      tries = 0;
      lastTo = null;
      restoring = true;
      frame = requestAnimationFrame(settle);
    };

    // Both fonts load with `display: swap`, so the first paint uses fallback
    // metrics and every line box changes height when the real faces arrive.
    // A smooth scroll waits for that outright, because it cannot correct
    // itself mid-flight. The instant path runs immediately (so a warm load is
    // never delayed) and again once fonts settle — which costs nothing when
    // they were cached, since fonts.ready is already resolved.
    const fonts = document.fonts as FontFaceSet | undefined;
    const fontsPending = !!fonts && fonts.status !== 'loaded';

    if (smooth && fontsPending) {
      fonts!.ready.then(run);
    } else {
      run();
      if (fontsPending) fonts!.ready.then(run);
    }

    return () => {
      done = true;
      cancelAnimationFrame(frame);
      restoring = false;
    };
  }, [location.pathname, location.hash, navigationType]);

  return null;
}
