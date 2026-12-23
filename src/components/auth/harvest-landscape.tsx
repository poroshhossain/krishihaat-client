/** Shared decorative farmland scene for the auth split-screen panels. */
export function HarvestLandscape() {
  return (
    <svg
      viewBox="0 0 800 1000"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="auth-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c6b40" />
          <stop offset="55%" stopColor="#0f4b2c" />
          <stop offset="100%" stopColor="#082b1a" />
        </linearGradient>
        <radialGradient id="auth-glow">
          <stop offset="0%" stopColor="#ffe6ac" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#ffd98a" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="auth-field" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f9a58" />
          <stop offset="100%" stopColor="#0b3b23" />
        </linearGradient>
      </defs>

      <rect width="800" height="1000" fill="url(#auth-sky)" />
      <circle cx="585" cy="235" r="300" fill="url(#auth-glow)" />
      <circle cx="585" cy="235" r="54" fill="#ffedbe" opacity="0.92" />

      <path d="M0 430 Q90 392 180 424 T360 418 T540 430 T800 404 L800 520 L0 520Z" fill="#0c3d24" opacity="0.85" />
      <g fill="#0e472a" opacity="0.9">
        <path d="M96 420 l16 -54 16 54z" />
        <path d="M150 428 l13 -42 13 42z" />
        <path d="M700 418 l18 -58 18 58z" />
        <path d="M748 424 l12 -40 12 40z" />
      </g>

      <path d="M0 498 Q200 442 400 500 T800 484 L800 1000 L0 1000Z" fill="#176c3e" />
      <path d="M0 600 Q230 520 430 596 T800 570 L800 1000 L0 1000Z" fill="url(#auth-field)" />

      <g stroke="#8fce9a" strokeOpacity="0.24" strokeWidth="2" fill="none">
        <path d="M-40 780 Q260 620 540 700 T900 640" />
        <path d="M-40 840 Q260 670 540 756 T900 694" />
        <path d="M-40 906 Q260 726 540 818 T900 752" />
        <path d="M-40 980 Q260 790 540 886 T900 816" />
      </g>
      <g stroke="#c7e8b4" strokeOpacity="0.16" strokeWidth="1.5" fill="none">
        <path d="M120 1000 Q240 760 300 600" />
        <path d="M320 1000 Q390 770 420 610" />
        <path d="M560 1000 Q560 780 540 620" />
        <path d="M760 1000 Q690 790 650 630" />
      </g>

      <g fill="#072b19" opacity="0.9">
        <path d="M250 478 l34 -26 34 26 v34 h-68z" />
        <path d="M246 452 l38 -28 38 28 -8 6 -30 -22 -30 22z" />
        <rect x="276" y="492" width="16" height="20" fill="#8fce9a" opacity="0.5" />
      </g>
    </svg>
  );
}
