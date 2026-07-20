/**
 * Hand-authored flat SVG illustrations for Readiness Academy lesson visuals.
 * Object-forward (no drawn hands) so each step reads cleanly at small sizes.
 * Keyed by name; referenced from lesson `visualsteps` blocks in academy.ts.
 */

export type StepArtName = 'wet' | 'lather' | 'scrub' | 'rinse' | 'dry';

export type SpotArtName = 'gloves' | 'mask' | 'gown' | 'goggles' | 'sharps' | 'isolation';

/** Standalone object illustrations used in gear grids, callouts, and rule accents. */
export function SpotArt({ name, className }: { name: SpotArtName; className?: string }) {
  switch (name) {
    case 'gloves':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Gloves">
          <rect x="44" y="30" width="9" height="30" rx="4.5" fill="#60A5FA" />
          <rect x="55" y="26" width="9" height="34" rx="4.5" fill="#60A5FA" />
          <rect x="66" y="29" width="9" height="31" rx="4.5" fill="#60A5FA" />
          <rect x="77" y="34" width="9" height="26" rx="4.5" fill="#60A5FA" />
          <rect x="42" y="50" width="46" height="36" rx="14" fill="#60A5FA" />
          <g transform="rotate(-32 40 64)">
            <rect x="26" y="58" width="20" height="11" rx="5.5" fill="#60A5FA" />
          </g>
          <rect x="40" y="82" width="50" height="14" rx="4" fill="#3B82F6" />
          <rect x="48" y="58" width="6" height="20" rx="3" fill="#93C5FD" opacity="0.8" />
        </svg>
      );
    case 'mask':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Mask">
          <path d="M36 50 C22 50 22 74 36 74" stroke="#94A3B8" strokeWidth="3.5" fill="none" />
          <path d="M84 50 C98 50 98 74 84 74" stroke="#94A3B8" strokeWidth="3.5" fill="none" />
          <rect x="34" y="46" width="52" height="32" rx="9" fill="#5EEAD4" />
          <rect x="34" y="46" width="52" height="8" rx="9" fill="#2DD4BF" />
          <g stroke="#14B8A6" strokeWidth="2.4" strokeLinecap="round">
            <line x1="40" y1="60" x2="80" y2="60" />
            <line x1="40" y1="66" x2="80" y2="66" />
            <line x1="40" y1="72" x2="80" y2="72" />
          </g>
        </svg>
      );
    case 'gown':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Gown">
          <g transform="rotate(22 40 50)">
            <rect x="24" y="44" width="22" height="14" rx="7" fill="#93C5FD" />
          </g>
          <g transform="rotate(-22 80 50)">
            <rect x="74" y="44" width="22" height="14" rx="7" fill="#93C5FD" />
          </g>
          <path d="M44 40 h32 v46 a4 4 0 0 1 -4 4 H48 a4 4 0 0 1 -4 -4 Z" fill="#93C5FD" />
          <rect x="44" y="38" width="32" height="8" rx="4" fill="#93C5FD" />
          <path d="M54 40 L60 48 L66 40" stroke="#3B82F6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <line x1="46" y1="64" x2="74" y2="64" stroke="#60A5FA" strokeWidth="2.5" />
          <circle cx="60" cy="64" r="3" fill="#3B82F6" />
        </svg>
      );
    case 'goggles':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Eye protection">
          <path d="M28 54 C16 50 16 44 26 42" stroke="#64748B" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M92 54 C104 50 104 44 94 42" stroke="#64748B" strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="28" y="48" width="64" height="26" rx="13" fill="#475569" />
          <rect x="32" y="51" width="26" height="20" rx="10" fill="#BFDBFE" />
          <rect x="62" y="51" width="26" height="20" rx="10" fill="#BFDBFE" />
          <line x1="38" y1="56" x2="44" y2="56" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="68" y1="56" x2="74" y2="56" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'sharps':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Sharps container">
          <g transform="rotate(28 60 34)">
            <rect x="48" y="28" width="26" height="7" rx="2" fill="#CBD5E1" />
            <rect x="70" y="29.5" width="8" height="4" fill="#94A3B8" />
            <rect x="44" y="29.5" width="4" height="4" fill="#94A3B8" />
            <line x1="78" y1="31.5" x2="89" y2="31.5" stroke="#94A3B8" strokeWidth="2" />
          </g>
          <path d="M40 54 h40 l-3 40 a4 4 0 0 1 -4 3 H47 a4 4 0 0 1 -4 -3 Z" fill="#EF4444" />
          <rect x="36" y="46" width="48" height="12" rx="3" fill="#DC2626" />
          <rect x="52" y="49" width="16" height="5" rx="2.5" fill="#7F1D1D" />
          <rect x="49" y="68" width="22" height="18" rx="3" fill="#FEE2E2" />
          <path d="M60 71 l6 12 H54 z" fill="#EF4444" />
          <rect x="59" y="75" width="2.2" height="5" rx="1.1" fill="#fff" />
          <circle cx="60.1" cy="81.5" r="1.2" fill="#fff" />
        </svg>
      );
    case 'isolation':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Isolation door sign">
          <rect x="32" y="22" width="56" height="76" rx="4" fill="#E2E8F0" />
          <rect x="37" y="27" width="46" height="71" rx="3" fill="#CBD5E1" />
          <circle cx="78" cy="62" r="3" fill="#94A3B8" />
          <circle cx="60" cy="34" r="3" fill="none" stroke="#94A3B8" strokeWidth="2" />
          <rect x="44" y="38" width="32" height="26" rx="4" fill="#FBBF24" />
          <rect x="44" y="38" width="32" height="26" rx="4" fill="none" stroke="#D97706" strokeWidth="2" />
          <rect x="58.8" y="44" width="2.6" height="10" rx="1.3" fill="#92400E" />
          <circle cx="60.1" cy="58" r="1.6" fill="#92400E" />
        </svg>
      );
  }
}

export function StepArt({ name, className }: { name: StepArtName; className?: string }) {
  switch (name) {
    case 'wet':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Wet with water">
          <ellipse cx="60" cy="99" rx="26" ry="4.5" fill="#7DD3FC" opacity="0.45" />
          <ellipse cx="60" cy="99" rx="12" ry="2.2" fill="#38BDF8" opacity="0.4" />
          <path d="M32 66 C32 66 26 74 26 79 A6 6 0 0 0 38 79 C38 74 32 66 32 66 Z" fill="#7DD3FC" />
          <path d="M88 60 C88 60 83 67 83 71 A5 5 0 0 0 93 71 C93 67 88 60 88 60 Z" fill="#7DD3FC" />
          <path d="M60 19 C60 19 39 49 39 67 A21 21 0 0 0 81 67 C81 49 60 19 60 19 Z" fill="#38BDF8" />
          <path d="M39 67 A21 21 0 0 0 81 67 A21 10 0 0 1 39 67 Z" fill="#0EA5E9" opacity="0.35" />
          <path d="M52 45 C48 52 47 60 49 67" stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.9" />
        </svg>
      );
    case 'lather':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Lather with soap">
          <g transform="rotate(-7 60 76)">
            <rect x="32" y="68" width="56" height="24" rx="10" fill="#14B8A6" />
            <rect x="32" y="63" width="56" height="12" rx="6" fill="#2DD4BF" />
            <ellipse cx="47" cy="69" rx="8" ry="3" fill="#CCFBF1" opacity="0.9" />
          </g>
          <g fill="#fff" stroke="#BAE6FD" strokeWidth="2">
            <circle cx="41" cy="52" r="9" />
            <circle cx="57" cy="44" r="11" />
            <circle cx="73" cy="50" r="9" />
            <circle cx="64" cy="59" r="6.5" />
            <circle cx="48" cy="61" r="5.5" />
            <circle cx="81" cy="61" r="5.5" />
          </g>
          <g fill="#BAE6FD">
            <circle cx="53" cy="40" r="2.6" />
            <circle cx="38" cy="49" r="2" />
            <circle cx="69" cy="47" r="2" />
          </g>
          <circle cx="29" cy="40" r="4.5" fill="#fff" stroke="#BAE6FD" strokeWidth="1.8" />
          <circle cx="91" cy="41" r="3.6" fill="#fff" stroke="#BAE6FD" strokeWidth="1.8" />
          <circle cx="87" cy="78" r="4" fill="#fff" stroke="#BAE6FD" strokeWidth="1.8" />
        </svg>
      );
    case 'scrub':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Scrub for twenty seconds">
          <rect x="54" y="9" width="12" height="7" rx="2.5" fill="#EA580C" />
          <rect x="57.5" y="14" width="5" height="6" fill="#C2410C" />
          <g transform="rotate(35 60 58)">
            <rect x="82" y="23" width="10" height="6" rx="3" fill="#EA580C" />
          </g>
          <circle cx="60" cy="60" r="34" fill="#FB923C" />
          <circle cx="60" cy="60" r="27" fill="#FFF7ED" />
          <g stroke="#FDBA74" strokeWidth="2.6" strokeLinecap="round">
            <line x1="60" y1="37" x2="60" y2="42" />
            <line x1="83" y1="60" x2="78" y2="60" />
            <line x1="60" y1="83" x2="60" y2="78" />
            <line x1="37" y1="60" x2="42" y2="60" />
          </g>
          <text x="60" y="67" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="18" fontWeight="800" fill="#C2410C">
            20s
          </text>
        </svg>
      );
    case 'rinse':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Rinse under running water">
          <rect x="14" y="26" width="12" height="22" rx="3" fill="#8592A3" />
          <path d="M20 30 H52 a8 8 0 0 1 8 8 v6 h-10 v-4 a2 2 0 0 0 -2 -2 H20 Z" fill="#AAB6C3" />
          <rect x="48" y="42" width="12" height="7" rx="2" fill="#8592A3" />
          <path d="M50 49 Q48 66 52 83 L60 83 Q64 65 60 49 Z" fill="#38BDF8" />
          <path d="M53 52 Q52 67 55 81" stroke="#BAE6FD" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <ellipse cx="55" cy="92" rx="27" ry="5.5" fill="#7DD3FC" opacity="0.5" />
          <path d="M34 89 q-5 -9 -9 -4" stroke="#7DD3FC" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M80 89 q5 -10 10 -4" stroke="#7DD3FC" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="24" cy="81" r="2.4" fill="#7DD3FC" />
          <circle cx="91" cy="81" r="2.4" fill="#7DD3FC" />
        </svg>
      );
    case 'dry':
      return (
        <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Dry with a clean towel">
          <rect x="22" y="27" width="76" height="5" rx="2.5" fill="#CBD5E1" />
          <rect x="25" y="30" width="4" height="6" rx="2" fill="#AEBAC7" />
          <rect x="91" y="30" width="4" height="6" rx="2" fill="#AEBAC7" />
          <path d="M34 33 h52 a6 6 0 0 1 6 6 v47 a6 6 0 0 1 -6 6 H34 a6 6 0 0 1 -6 -6 V39 a6 6 0 0 1 6 -6 Z" fill="#FDBA74" />
          <path d="M34 33 h52 v11 H34 Z" fill="#F79A4B" />
          <g stroke="#F2843A" strokeWidth="3" strokeLinecap="round">
            <line x1="41" y1="57" x2="79" y2="57" />
            <line x1="41" y1="67" x2="79" y2="67" />
            <line x1="41" y1="77" x2="79" y2="77" />
          </g>
          <path d="M101 46 l2 5.5 5.5 2 -5.5 2 -2 5.5 -2 -5.5 -5.5 -2 5.5 -2 z" fill="#FB923C" />
          <path d="M19 55 l1.4 3.8 3.8 1.4 -3.8 1.4 -1.4 3.8 -1.4 -3.8 -3.8 -1.4 3.8 -1.4 z" fill="#FDBA74" />
        </svg>
      );
  }
}
