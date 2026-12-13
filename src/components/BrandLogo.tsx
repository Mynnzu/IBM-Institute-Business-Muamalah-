interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-9 w-9' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Crisp white eight-pointed institutional frame */}
      <polygon
        points="60,7.7 75.3,23 97,23 97,44.7 112.3,60 97,75.3 97,97 75.3,97 60,112.3 44.7,97 23,97 23,75.3 7.7,60 23,44.7 23,23 44.7,23"
        fill="#FFFFFF"
      />
      {/* Refined muted gold rotated square */}
      <rect
        x="23"
        y="23"
        width="74"
        height="74"
        stroke="#8A6D1D"
        strokeWidth="3.6"
        strokeLinejoin="miter"
        transform="rotate(45 60 60)"
      />
      {/* Classic navy orthogonal square */}
      <rect
        x="23"
        y="23"
        width="74"
        height="74"
        stroke="#242F41"
        strokeWidth="3.6"
        strokeLinejoin="miter"
      />
      {/* Inner octagonal core */}
      <polygon
        points="44.7,24.8 75.3,24.8 95.2,44.7 95.2,75.3 75.3,95.2 44.7,95.2 24.8,75.3 24.8,44.7"
        fill="#FFFFFF"
      />
      <polygon
        points="46.8,29.5 73.2,29.5 90.5,46.8 90.5,73.2 73.2,90.5 46.8,90.5 29.5,73.2 29.5,46.8"
        stroke="#242F41"
        strokeOpacity="0.22"
        strokeWidth="1.4"
        strokeLinejoin="miter"
      />

      {/* Clean architectural InQ monogram */}
      <g stroke="#242F41" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        {/* Letter I */}
        <line x1="36.5" y1="50" x2="43.5" y2="50" />
        <line x1="40" y1="50" x2="40" y2="70" />
        <line x1="36.5" y1="70" x2="43.5" y2="70" />

        {/* Letter n */}
        <line x1="50" y1="55.5" x2="50" y2="70" />
        <path d="M50 59.5 C50 56 59 56 59 60 V70" />

        {/* Letter Q with muted gold tail */}
        <circle cx="74" cy="59.5" r="9.2" />
        <line x1="76" y1="63" x2="84.5" y2="71.5" stroke="#8A6D1D" strokeWidth="3.8" />
      </g>
    </svg>
  );
}
