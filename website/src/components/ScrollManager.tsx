/**
 * App-wide scroll behavior for client-side navigation.
 *
 * The browser only manages scroll for real page loads; with client-side
 * routing every navigation reuses one document, so a new page inherits
 * wherever the previous one was scrolled to.
 *
 * Rules, in priority order:
 *  1. A hash in the URL (`/#paths`) scrolls to that element.
 *  2. Back/forward (history POP) restores where that entry was left.
 *  3. Everything else — a normal link click — starts at the top.
 *
 * Positions are keyed by `location.key`, so the same path visited twice
 * keeps two independent positions. In memory only: a full reload starts
 * clean, which is what a reload should do.
 */
import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const positions = new Map<string, number>();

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
    const target = (): number | null => {
      if (location.hash) {
        const el = document.getElementById(location.hash.slice(1));
        if (el) return el.getBoundingClientRect().top + window.scrollY;
      }
      return saved ?? 0;
    };

    let frame = 0;
    let tries = 0;
    const MAX_TRIES = 20; // ~1/3s at 60fps

    // A freshly-mounted route is often shorter than its final height (images,
    // fetched content), so the browser clamps a deep scroll to whatever fits.
    // Keep re-applying until we actually land, then stop.
    const settle = () => {
      const to = target();
      if (to === null) {
        restoring = false;
        return;
      }
      // 'instant' is required: the stylesheet sets scroll-behavior: smooth,
      // and an animated scroll would still be in flight when we re-measure —
      // each retry would restart it and the page would drift to a stop
      // somewhere short of the target.
      window.scrollTo({ top: to, behavior: 'instant' });
      if (Math.abs(window.scrollY - to) > 2 && tries++ < MAX_TRIES) {
        frame = requestAnimationFrame(settle);
      } else {
        restoring = false; // landed (or gave up) — resume tracking
      }
    };

    frame = requestAnimationFrame(settle);
    return () => {
      cancelAnimationFrame(frame);
      restoring = false;
    };
  }, [location.key, location.hash, navigationType]);

  return null;
}
