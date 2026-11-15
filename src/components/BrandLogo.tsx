interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-9 w-9 sm:h-10 sm:w-10' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* White octagonal field behind the interlocking star */}
      <polygon
        points="23.7,12 40.3,12 52,23.7 52,40.3 40.3,52 23.7,52 12,40.3 12,23.7"
        fill="#FFFFFF"
      />

      {/* Copper rotated square (45 deg) forming the secondary star points */}
      <rect
        x="12"
        y="12"
        width="40"
        height="40"
        rx="1"
        stroke="#BE9A87"
        strokeWidth="2.6"
        transform="rotate(45 32 32)"
      />

      {/* Navy primary square forming the architectural octagram frame */}
      <rect
        x="12"
        y="12"
        width="40"
        height="40"
        rx="1"
        fill="#FFFFFF"
        stroke="#242F41"
        strokeWidth="2.6"
      />

      {/* Inner slate-blue hairline octagon framing the central monogram */}
      <polygon
        points="25.5,16.4 38.5,16.4 47.6,25.5 47.6,38.5 38.5,47.6 25.5,47.6 16.4,38.5 16.4,25.5"
        stroke="#3F6B80"
        strokeOpacity="0.38"
        strokeWidth="1.1"
      />

      {/* Copper cardinal geometric ticks */}
      <line x1="32" y1="12" x2="32" y2="15.2" stroke="#BE9A87" strokeWidth="1.6" />
      <line x1="32" y1="48.8" x2="32" y2="52" stroke="#BE9A87" strokeWidth="1.6" />

      {/* Precision-drawn architectural IBM monogram centered at (32, 32) */}
      <g stroke="#242F41" strokeWidth="2.15" strokeLinecap="square" strokeLinejoin="miter">
        {/* Letter I */}
        <line x1="19.2" y1="25.8" x2="23.6" y2="25.8" />
        <line x1="21.4" y1="25.8" x2="21.4" y2="38.2" />
        <line x1="19.2" y1="38.2" x2="23.6" y2="38.2" />

        {/* Letter B */}
        <path d="M26.8 25.8 V38.2" />
        <path d="M26.8 25.8 H31.2 C33.0 25.8 33.9 27.1 33.9 28.8 C33.9 30.5 33.0 31.8 31.1 31.8 H26.8" />
        <path d="M26.8 31.8 H31.6 C33.6 31.8 34.4 33.2 34.4 35.0 C34.4 36.8 33.5 38.2 31.5 38.2 H26.8" />

        {/* Letter M */}
        <path d="M37.4 38.2 V25.8 L41.1 32.6 L44.8 25.8 V38.2" />
      </g>
    </svg>
  );
}
