export default function Logo({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-label="FLOW-MATE logo">
      <rect width="64" height="64" rx="14" fill="#0F0E17" />
      <path d="M12 34 C 20 18, 28 50, 36 30 S 52 18, 52 34" stroke="url(#lg)" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="36" cy="30" r="4" fill="#34D399" />
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
    </svg>
  );
}
