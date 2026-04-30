export default function CrescentMoon({ size = 130, className = '' }) {
  return (
    <svg
      className={`crescent-moon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 130 130"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="moonFill" cx="40%" cy="40%" r="62%">
          <stop offset="0%" stopColor="#fff8d6" />
          <stop offset="55%" stopColor="#fde9a4" />
          <stop offset="100%" stopColor="#b89a5d" />
        </radialGradient>
        <radialGradient id="moonHalo" cx="50%" cy="50%" r="80%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="65" cy="65" r="62" fill="url(#moonHalo)" />
      <circle cx="65" cy="65" r="42" fill="url(#moonFill)" />
      <circle cx="83" cy="58" r="42" fill="#0a1230" />
      <ellipse className="moon-shine" cx="58" cy="52" rx="7" ry="2.6" fill="#ffffff" />
    </svg>
  );
}
