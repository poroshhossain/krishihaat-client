/** Friendly, brand-consistent 404 illustration (no external assets). */
export function NotFoundIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-label="An empty harvest field">
      <defs>
        <linearGradient id="nf-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eaf1e6" />
          <stop offset="100%" stopColor="#f7f8f2" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#nf-sky)" rx="16" />
      <circle cx="248" cy="48" r="26" fill="#e7b75b" opacity="0.45" />
      <path d="M0 132 Q80 100 160 132 T320 126 L320 200 L0 200Z" fill="#65a66f" opacity="0.35" />
      <path d="M0 152 Q80 124 160 152 T320 146 L320 200 L0 200Z" fill="#176b45" opacity="0.25" />
      <g stroke="#176b45" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.6">
        <path d="M64 170 q6 -26 12 0" />
        <path d="M96 176 q6 -22 12 0" />
        <path d="M212 170 q6 -26 12 0" />
        <path d="M244 176 q6 -22 12 0" />
      </g>
      <g transform="translate(126 52)">
        <rect x="0" y="18" width="68" height="86" rx="8" fill="#ffffff" stroke="#176b45" strokeWidth="3" />
        <path d="M14 18 V10 a6 6 0 0 1 6 -6 h28 a6 6 0 0 1 6 6 v8" fill="none" stroke="#176b45" strokeWidth="3" />
        <path d="M20 54 h28" stroke="#65a66f" strokeWidth="4" strokeLinecap="round" />
        <path d="M20 70 h18" stroke="#e5eae3" strokeWidth="4" strokeLinecap="round" />
        <circle cx="34" cy="92" r="7" fill="#e7b75b" />
      </g>
      <text x="160" y="38" textAnchor="middle" fontSize="30" fontWeight="700" fill="#176b45">404</text>
    </svg>
  );
}
