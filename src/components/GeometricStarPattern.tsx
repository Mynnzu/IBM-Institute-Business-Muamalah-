interface GeometricStarPatternProps {
  fixed?: boolean;
}

export function GeometricStarPattern({ fixed = false }: GeometricStarPatternProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inset-0 z-0 overflow-hidden ${
        fixed ? 'fixed' : 'absolute'
      }`}
    >
      <svg
        className="h-full w-full text-[#242F41] opacity-[0.08]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="ibm-eight-point-star"
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <rect
              x="20"
              y="20"
              width="56"
              height="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <rect
              x="20"
              y="20"
              width="56"
              height="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              transform="rotate(45 48 48)"
            />
            <line x1="0" y1="48" x2="96" y2="48" stroke="currentColor" strokeWidth="0.6" />
            <line x1="48" y1="0" x2="48" y2="96" stroke="currentColor" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ibm-eight-point-star)" />
      </svg>
    </div>
  );
}
