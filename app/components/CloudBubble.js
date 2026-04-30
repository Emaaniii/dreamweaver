export default function CloudBubble({ children }) {
  return (
    <div className="cloud-bubble">
      <svg
        className="cloud-bubble-svg"
        viewBox="0 0 600 220"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <filter id="cloudBlur" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" />
          </filter>
        </defs>
        <g filter="url(#cloudBlur)" fill="rgba(220, 220, 235, 0.78)">
          <ellipse cx="120" cy="130" rx="100" ry="60" />
          <ellipse cx="220" cy="100" rx="90"  ry="65" />
          <ellipse cx="320" cy="90"  rx="100" ry="70" />
          <ellipse cx="420" cy="100" rx="90"  ry="60" />
          <ellipse cx="500" cy="130" rx="80"  ry="55" />
          <ellipse cx="280" cy="160" rx="180" ry="42" />
        </g>
      </svg>
      <div className="cloud-bubble-text">{children}</div>
    </div>
  );
}
