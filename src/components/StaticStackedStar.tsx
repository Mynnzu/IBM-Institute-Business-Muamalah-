import {
  PLATE_LAYER_SPECS,
  SERVICE_PLATES,
  computeActiveAxisSpan,
  computePlateTargetY,
  createEightPointStarVertices,
  createOctagonVertices,
  type ServicePlateIndex,
} from '../lib/starStackGeometry';

interface StaticStackedStarProps {
  highlightedPlates: ServicePlateIndex[];
  selectedPlate: ServicePlateIndex | null;
  onSelectPlate: (plate: ServicePlateIndex) => void;
  onHoverPlate: (plate: ServicePlateIndex | null) => void;
  reducedMotion?: boolean;
}

const SCALE_TO_SVG = 84; // Maps normalized 3D units cleanly into the 380x285 stage

function projectIso(vx: number, vy: number, cx: number, cy: number): { x: number; y: number } {
  const angle = 0.24;
  const rx = vx * Math.cos(angle) - vy * Math.sin(angle);
  const ry = vx * Math.sin(angle) + vy * Math.cos(angle);
  return {
    x: cx + rx * 1.0,
    y: cy + ry * 0.52,
  };
}

function buildPolygonPoints(pts: Array<{ x: number; y: number }>): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

function buildClosedPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  return (
    `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} ` +
    pts
      .slice(1)
      .map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ') +
    ' Z'
  );
}

function getPlateYCenter(
  plateIndex: ServicePlateIndex,
  highlightedPlates: ServicePlateIndex[]
): number {
  const targets = computePlateTargetY(highlightedPlates);
  const rawY = 128 - targets[plateIndex] * 95.45;
  return Math.max(62, Math.min(186, Math.round(rawY)));
}

export function StaticStackedStar({
  highlightedPlates,
  selectedPlate,
  onSelectPlate,
  onHoverPlate,
  reducedMotion = false,
}: StaticStackedStarProps) {
  const cx = 186;
  const plateDepth = 11;
  const renderOrder: ServicePlateIndex[] = [2, 1, 0];
  const hasAnyHighlight = highlightedPlates.length > 0;

  const yCenters: [number, number, number] = [
    getPlateYCenter(0, highlightedPlates),
    getPlateYCenter(1, highlightedPlates),
    getPlateYCenter(2, highlightedPlates),
  ];

  const targets3d = computePlateTargetY(highlightedPlates);
  const axisSpan = computeActiveAxisSpan(highlightedPlates, targets3d);
  const activeAxisTopY = Math.min(...highlightedPlates.map((i) => yCenters[i]));
  const activeAxisBotY = Math.max(...highlightedPlates.map((i) => yCenters[i]));

  return (
    <div className="relative w-full h-full select-none bg-transparent">
      <svg
        viewBox="0 0 380 285"
        aria-hidden="true"
        className="w-full h-full block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="inq-star-blob-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0B2545" stopOpacity="0.15" />
            <stop offset="55%" stopColor="#0B2545" stopOpacity="0.065" />
            <stop offset="100%" stopColor="#0B2545" stopOpacity="0" />
          </radialGradient>

          {/* 01 Advisory: Balanced symmetry lines */}
          <pattern id="inq-engrave-0" width="24" height="24" patternUnits="userSpaceOnUse">
            <line x1="0" y1="12" x2="24" y2="12" stroke="#8A6D1D" strokeOpacity="0.32" strokeWidth="0.6" />
            <line x1="12" y1="0" x2="12" y2="24" stroke="#8A6D1D" strokeOpacity="0.32" strokeWidth="0.6" />
            <polygon points="12,3 21,12 12,21 3,12" fill="none" stroke="#8A6D1D" strokeOpacity="0.24" strokeWidth="0.6" />
          </pattern>
          <pattern id="inq-engrave-0-active" width="24" height="24" patternUnits="userSpaceOnUse">
            <line x1="0" y1="12" x2="24" y2="12" stroke="#8A6D1D" strokeOpacity="0.82" strokeWidth="0.85" />
            <line x1="12" y1="0" x2="12" y2="24" stroke="#8A6D1D" strokeOpacity="0.82" strokeWidth="0.85" />
            <polygon points="12,3 21,12 12,21 3,12" fill="none" stroke="#9E7D22" strokeOpacity="0.88" strokeWidth="0.9" />
          </pattern>

          {/* 02 Research: Structured evidence matrix & nodes */}
          <pattern id="inq-engrave-1" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="#8A6D1D" strokeOpacity="0.28" strokeWidth="0.55" />
            <circle cx="9" cy="9" r="1.2" fill="#8A6D1D" fillOpacity="0.38" />
          </pattern>
          <pattern id="inq-engrave-1-active" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="#8A6D1D" strokeOpacity="0.72" strokeWidth="0.75" />
            <circle cx="9" cy="9" r="1.6" fill="#9E7D22" fillOpacity="0.95" />
          </pattern>

          {/* 03 Training & Education: Radiating nested squares */}
          <pattern id="inq-engrave-2" width="28" height="28" patternUnits="userSpaceOnUse">
            <rect x="5" y="5" width="18" height="18" fill="none" stroke="#8A6D1D" strokeOpacity="0.28" strokeWidth="0.65" />
            <rect x="5" y="5" width="18" height="18" fill="none" stroke="#8A6D1D" strokeOpacity="0.22" strokeWidth="0.65" transform="rotate(45 14 14)" />
          </pattern>
          <pattern id="inq-engrave-2-active" width="28" height="28" patternUnits="userSpaceOnUse">
            <rect x="5" y="5" width="18" height="18" fill="none" stroke="#8A6D1D" strokeOpacity="0.88" strokeWidth="0.95" />
            <rect x="5" y="5" width="18" height="18" fill="none" stroke="#9E7D22" strokeOpacity="0.84" strokeWidth="0.95" transform="rotate(45 14 14)" />
          </pattern>
        </defs>

        {/* Soft symmetrical shadow directly under the stepped stack */}
        <ellipse cx={cx} cy={234} rx={134} ry={36} fill="url(#inq-star-blob-shadow)" />

        {/* Central vertical gold axis spine behind/through the layers */}
        <line
          x1={cx}
          y1={yCenters[0] - 20}
          x2={cx}
          y2={yCenters[2] + 22}
          stroke="#8A6D1D"
          strokeWidth="2.6"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />

        {renderOrder.map((plateIndex) => {
          const spec = PLATE_LAYER_SPECS[plateIndex];
          const cy = yCenters[plateIndex];
          const isActive = highlightedPlates.includes(plateIndex);
          const isDimmed = hasAnyHighlight && !isActive;

          const baseVerts = createEightPointStarVertices(spec.halfSide * SCALE_TO_SVG);
          const topPts = baseVerts.map((v) => projectIso(v.x, v.y, cx, cy));
          const botPts = topPts.map((p) => ({ x: p.x, y: p.y + plateDepth }));

          const sideQuads: Array<{ points: string; shade: number }> = [];
          for (let i = 0; i < topPts.length; i += 1) {
            const next = (i + 1) % topPts.length;
            const p1 = topPts[i];
            const p2 = topPts[next];
            const b1 = botPts[i];
            const b2 = botPts[next];
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const nx = dy;
            const ny = -dx;
            if (ny > -2 || p1.y >= cy - 4 || p2.y >= cy - 4) {
              const lightFactor = Math.max(0.55, Math.min(1.0, 0.78 + (nx / 120) * 0.22));
              sideQuads.push({
                points: buildPolygonPoints([p1, p2, b2, b1]),
                shade: lightFactor,
              });
            }
          }

          // Optional lower stepped plinth for Plate 2
          const plinthPts =
            spec.plinthHalfSide !== null
              ? createEightPointStarVertices(spec.plinthHalfSide * SCALE_TO_SVG).map((v) =>
                  projectIso(v.x, v.y, cx, cy + plateDepth + 2)
                )
              : null;

          // Optional octagonal inner aperture for Plate 0
          const holePts =
            spec.innerHoleRadius !== null
              ? createOctagonVertices(spec.innerHoleRadius * SCALE_TO_SVG, true).map((v) =>
                  projectIso(v.x, v.y, cx, cy)
                )
              : null;

          const facePath = holePts
            ? `${buildClosedPath(topPts)} ${buildClosedPath(holePts)}`
            : buildClosedPath(topPts);

          const faceFill = isDimmed ? '#1B2D47' : '#0B2545';
          const sideFillLight = isDimmed ? '#192A42' : '#0B213E';
          const sideFillDark = isDimmed ? '#142236' : '#07172E';
          const edgeBase = isActive ? '#9E7D22' : isDimmed ? '#574C33' : '#8A6D1D';
          const patternId = isActive
            ? `url(#inq-engrave-${plateIndex}-active)`
            : `url(#inq-engrave-${plateIndex})`;

          return (
            <g
              key={plateIndex}
              className={`cursor-pointer ${
                reducedMotion ? '' : 'transition-opacity duration-150'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectPlate(plateIndex);
              }}
              onMouseEnter={() => onHoverPlate(plateIndex)}
              onMouseLeave={() => onHoverPlate(null)}
            >
              {/* Stepped lower foundation plinth on bottom layer */}
              {plinthPts && (
                <polygon
                  points={buildPolygonPoints(plinthPts)}
                  fill={sideFillDark}
                  stroke={edgeBase}
                  strokeOpacity={isDimmed ? '0.35' : '0.65'}
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
              )}

              {/* Highlighted central axis spine segment rising between layers */}
              {plateIndex === 1 && axisSpan.active && axisSpan.isMultiLink && (
                <line
                  x1={cx}
                  y1={activeAxisTopY}
                  x2={cx}
                  y2={activeAxisBotY}
                  stroke="#9E7D22"
                  strokeWidth="4.2"
                  strokeOpacity="0.92"
                  strokeLinecap="round"
                />
              )}

              {sideQuads.map((quad, qIdx) => (
                <polygon
                  key={qIdx}
                  points={quad.points}
                  fill={quad.shade > 0.85 ? sideFillLight : sideFillDark}
                  stroke="#051124"
                  strokeWidth="0.45"
                  strokeLinejoin="round"
                />
              ))}

              <path
                d={facePath}
                fillRule="evenodd"
                fill={faceFill}
                stroke={edgeBase}
                strokeWidth={isActive ? '2.1' : '1.35'}
                strokeLinejoin="round"
              />

              {!isDimmed && (
                <path
                  d={facePath}
                  fillRule="evenodd"
                  fill={patternId}
                  pointerEvents="none"
                />
              )}

              {/* Inset contour line */}
              <polygon
                points={buildPolygonPoints(
                  baseVerts.map((v) => projectIso(v.x * 0.86, v.y * 0.86, cx, cy))
                )}
                fill="none"
                stroke={edgeBase}
                strokeOpacity={isActive ? '0.84' : isDimmed ? '0.18' : '0.38'}
                strokeWidth={isActive ? '1.05' : '0.7'}
                pointerEvents="none"
              />

              {/* Inner gold octagonal bezel & central spine finial visible through top aperture */}
              {holePts && (
                <>
                  <polygon
                    points={buildPolygonPoints(holePts)}
                    fill="none"
                    stroke={edgeBase}
                    strokeWidth={isActive ? '1.8' : '1.3'}
                    strokeLinejoin="round"
                    pointerEvents="none"
                  />
                  <line
                    x1={cx}
                    y1={cy - 17}
                    x2={cx}
                    y2={cy + 3}
                    stroke={isActive ? '#A88728' : '#8A6D1D'}
                    strokeWidth="3"
                    strokeLinecap="round"
                    pointerEvents="none"
                  />
                  <circle
                    cx={cx}
                    cy={cy - 18}
                    r="2.6"
                    fill={isActive ? '#A88728' : '#8A6D1D'}
                    pointerEvents="none"
                  />
                </>
              )}
            </g>
          );
        })}

        {/* Thin leader lines linking each stepped plate right edge to "01", "02", "03" tags */}
        {SERVICE_PLATES.map((meta) => {
          const spec = PLATE_LAYER_SPECS[meta.plateIndex];
          const cy = yCenters[meta.plateIndex];
          const edgeAnchorX = Math.round(cx + spec.anchorRadius * SCALE_TO_SVG);
          const tagX = 338;
          const isActive = highlightedPlates.includes(meta.plateIndex);
          const isDimmed = hasAnyHighlight && !isActive;

          return (
            <g key={`leader-${meta.cardIndex}`}>
              <line
                x1={edgeAnchorX}
                y1={cy}
                x2={tagX}
                y2={cy}
                stroke={isDimmed ? '#94A3B8' : '#8A6D1D'}
                strokeOpacity={isActive ? 1 : isDimmed ? 0.35 : 0.65}
                strokeWidth={isActive ? 1.5 : 1}
              />
              <circle
                cx={edgeAnchorX}
                cy={cy}
                r={isActive ? 2.6 : 2}
                fill={isDimmed ? '#94A3B8' : '#8A6D1D'}
                fillOpacity={isActive ? 1 : isDimmed ? 0.45 : 0.75}
              />
            </g>
          );
        })}
      </svg>

      {/* Interactive "01", "02", "03" HTML tags beside the plates */}
      {SERVICE_PLATES.map((meta) => {
        const cy = yCenters[meta.plateIndex];
        const topPct = (cy / 285) * 100;
        const isActive = highlightedPlates.includes(meta.plateIndex);
        const isSelected = selectedPlate === meta.plateIndex || isActive;

        return (
          <button
            key={meta.cardIndex}
            type="button"
            aria-pressed={isSelected}
            aria-label={`${meta.cardIndex} ${meta.title}: highlight plate in diagram`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPlate(meta.plateIndex);
            }}
            onMouseEnter={() => onHoverPlate(meta.plateIndex)}
            onMouseLeave={() => onHoverPlate(null)}
            onFocus={() => onHoverPlate(meta.plateIndex)}
            onBlur={() => onHoverPlate(null)}
            style={{
              right: '2px',
              top: `${topPct}%`,
              transform: 'translateY(-50%)',
            }}
            className={`absolute z-20 inline-flex items-center justify-center rounded-[4px] border px-2 py-1 text-xs font-semibold tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#0B2545] focus-visible:outline-offset-2 ${
              isActive
                ? 'border-[#8A6D1D] bg-[#8A6D1D] text-white shadow-sm'
                : 'border-[#CBD5E1] bg-white/95 text-[#8A6D1D] hover:border-[#8A6D1D]'
            }`}
          >
            {meta.cardIndex}
          </button>
        );
      })}
    </div>
  );
}
