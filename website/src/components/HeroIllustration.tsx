/**
 * The hero figure: a student in scrubs, drawn as flat vector art.
 *
 * Deliberately an illustration rather than a photograph. Stock photography of
 * "students in healthcare" is both generic and risky — the brief warns against
 * imagery that implies students independently deliver patient care, and a
 * posed stock shot in a clinical setting does exactly that. A stylized figure
 * reads as youthful and professional, carries no false documentary claim, and
 * ships as ~4KB of markup instead of a hero-sized JPEG.
 *
 * Palette is the site's own: navy scrubs, the blue accent, warm neutrals.
 */
export function StudentIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 420"
      role="img"
      aria-label="Illustration of a student wearing scrubs and a stethoscope, holding a tablet"
      className={className}
    >
      <defs>
        <linearGradient id="scrubs" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26456E" />
          <stop offset="100%" stopColor="#1B3252" />
        </linearGradient>
        <linearGradient id="halo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DBEAFE" />
          <stop offset="100%" stopColor="#EFF6FF" />
        </linearGradient>
        {/* Keeps the figure from spilling out of the rounded frame. */}
        <clipPath id="frame">
          <rect x="0" y="0" width="320" height="420" rx="28" />
        </clipPath>
      </defs>

      <g clipPath="url(#frame)">
        {/* Soft halo behind the shoulders, as in the reference. */}
        <circle cx="168" cy="176" r="132" fill="url(#halo)" />

        {/* Hair — back mass, drawn before the face so it sits behind. */}
        <path
          d="M92 148c-4-52 28-92 76-92s78 38 76 90c-2 40-14 44-14 44l-24-14-76 4-22 12s-14-10-16-44z"
          fill="#2B2431"
        />
        {/* Ponytail */}
        <path
          d="M232 132c22 6 34 30 30 58-4 30-18 48-30 54-8 4-14-2-10-10 12-24 16-46 12-64-3-14-8-24-12-30-3-5-1-10 10-8z"
          fill="#231D28"
        />

        {/* Neck + shoulders */}
        <path d="M139 196h44v34c0 12-44 12-44 0z" fill="#D9976F" />
        <path d="M139 208c14 10 30 12 44 4v18c0 12-44 12-44 0z" fill="#C1815C" />

        {/* Face */}
        <ellipse cx="161" cy="146" rx="50" ry="56" fill="#E8AE83" />
        {/* Fringe over the forehead */}
        <path
          d="M111 132c2-40 26-64 52-64 28 0 48 22 50 58-14-16-30-24-50-24-22 0-40 12-52 30z"
          fill="#2B2431"
        />
        {/* Features, minimal on purpose — a face with too much detail in flat
            vector reads as a cartoon. */}
        <path d="M137 146c4-4 12-4 16 0" stroke="#3B2A22" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M175 146c4-4 12-4 16 0" stroke="#3B2A22" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M155 168c4 3 10 3 14 0" stroke="#B4714C" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M150 182c8 7 20 7 28 0" stroke="#8A4A38" strokeWidth="4" strokeLinecap="round" fill="none" />

        {/* Scrub top */}
        <path
          d="M139 224c-46 10-74 34-82 74-6 30-9 66-9 122h304c0-56-3-92-9-122-8-40-36-64-82-74l-61 22z"
          fill="url(#scrubs)"
        />
        {/* V-neck */}
        <path d="M139 224l22 40 22-40-22-8z" fill="#16283F" />
        {/* Shoulder seams */}
        <path d="M96 246c-16 16-24 38-27 62" stroke="#16283F" strokeWidth="3" fill="none" opacity=".5" />
        <path d="M226 246c16 16 24 38 27 62" stroke="#16283F" strokeWidth="3" fill="none" opacity=".5" />

        {/* Stethoscope */}
        <path
          d="M124 232c-10 34-6 66 10 88"
          stroke="#8FA3BC"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M198 232c12 30 12 62 2 86"
          stroke="#8FA3BC"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M134 320c14 20 44 22 62 8"
          stroke="#8FA3BC"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="200" cy="322" r="15" fill="#B9C7D8" />
        <circle cx="200" cy="322" r="8" fill="#8FA3BC" />

        {/* Tablet, held against the chest */}
        <rect x="96" y="330" width="132" height="96" rx="9" fill="#2F3B4C" />
        <rect x="104" y="338" width="116" height="80" rx="5" fill="#44536B" />
        {/* A hint of UI on the screen — the app, implied, not spelled out. */}
        <rect x="114" y="350" width="52" height="7" rx="3.5" fill="#8FA3BC" opacity=".9" />
        <rect x="114" y="366" width="88" height="6" rx="3" fill="#7488A3" opacity=".7" />
        <rect x="114" y="380" width="70" height="6" rx="3" fill="#7488A3" opacity=".7" />
        <rect x="114" y="396" width="40" height="10" rx="5" fill="#3B82F6" />

        {/* Forearms crossing in front of the tablet */}
        <path
          d="M74 372c8-18 26-26 46-22l18 4c8 2 12 10 10 18s-10 12-18 10l-18-4c-8-2-14 2-16 8-4 12-24 8-22-14z"
          fill="#E8AE83"
        />
        <path
          d="M250 372c-8-18-26-26-46-22l-18 4c-8 2-12 10-10 18s10 12 18 10l18-4c8-2 14 2 16 8 4 12 24 8 22-14z"
          fill="#D9976F"
        />
        {/* Sleeve cuffs */}
        <path d="M66 356c14-16 34-22 54-18l-6 26c-14-4-28 0-38 10z" fill="#1B3252" />
        <path d="M258 356c-14-16-34-22-54-18l6 26c14-4 28 0 38 10z" fill="#16283F" />
      </g>
    </svg>
  );
}
