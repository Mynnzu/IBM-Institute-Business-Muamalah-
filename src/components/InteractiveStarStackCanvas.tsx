import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  PLATE_LAYER_SPECS,
  SERVICE_PLATES,
  clampPitchTilt,
  computeActiveAxisSpan,
  computeCameraTarget,
  computePlateTargetY,
  createEightPointStarVertices,
  createOctagonVertices,
  easeOutCubic,
  isSoftwareWebGLRenderer,
  isWebGLAvailable,
  resolvePlateTagPositions,
  stepInertialRotation,
  stepSpringScalar,
  stepTraceProgress,
  type PlateLayerSpec,
  type PlateTagCoord,
  type ServicePlateIndex,
} from '../lib/starStackGeometry';
import { StaticStackedStar } from './StaticStackedStar';

interface InteractiveStarStackCanvasProps {
  highlightedPlates: ServicePlateIndex[];
  selectedPlate: ServicePlateIndex | null;
  hasInteracted: boolean;
  onUserInteract: () => void;
  onSelectPlate: (plate: ServicePlateIndex) => void;
  onHoverPlate: (plate: ServicePlateIndex | null) => void;
}

// Material tint multipliers: deep dark navy #0B2545 faces/sides + thin muted #8A6D1D gold rims
const REST_FACE_COLOR = new THREE.Color('#FFFFFF');
const DIM_FACE_COLOR = new THREE.Color('#8491A3');
const REST_SIDE_COLOR = new THREE.Color('#091E3A');
const DIM_SIDE_COLOR = new THREE.Color('#192A42');
const REST_EDGE_COLOR = new THREE.Color('#8A6D1D');
const ACTIVE_EDGE_COLOR = new THREE.Color('#9E7D22');
const DIM_EDGE_COLOR = new THREE.Color('#574C33');
const ACTIVE_EMISSIVE = new THREE.Color('#4B390C');
const GOLD_TRACE_COLOR = new THREE.Color('#8A6D1D');

// Reusable projection vectors (zero per-frame allocations)
const _projVec = new THREE.Vector3();

function createStarShape(halfSide: number, innerHoleRadius: number | null = null): THREE.Shape {
  const shape = new THREE.Shape();
  const pts = createEightPointStarVertices(halfSide);
  shape.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) {
    shape.lineTo(pts[i].x, pts[i].y);
  }
  shape.closePath();

  if (innerHoleRadius !== null && innerHoleRadius > 0) {
    const hole = new THREE.Path();
    const octPts = createOctagonVertices(innerHoleRadius, true);
    hole.moveTo(octPts[0].x, octPts[0].y);
    for (let i = 1; i < octPts.length; i += 1) {
      hole.lineTo(octPts[i].x, octPts[i].y);
    }
    hole.closePath();
    shape.holes.push(hole);
  }

  return shape;
}

function createOctagonRingShape(outerRadius: number, innerRadius: number): THREE.Shape {
  const outer = new THREE.Shape();
  const outerPts = createOctagonVertices(outerRadius, false);
  outer.moveTo(outerPts[0].x, outerPts[0].y);
  for (let i = 1; i < outerPts.length; i += 1) {
    outer.lineTo(outerPts[i].x, outerPts[i].y);
  }
  outer.closePath();

  const inner = new THREE.Path();
  const innerPts = createOctagonVertices(innerRadius, true);
  inner.moveTo(innerPts[0].x, innerPts[0].y);
  for (let i = 1; i < innerPts.length; i += 1) {
    inner.lineTo(innerPts[i].x, innerPts[i].y);
  }
  inner.closePath();
  outer.holes.push(inner);

  return outer;
}

function traceStarContour(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfSidePx: number
) {
  const pts = createEightPointStarVertices(halfSidePx);
  ctx.beginPath();
  ctx.moveTo(cx + pts[0].x, cy - pts[0].y);
  for (let i = 1; i < pts.length; i += 1) {
    ctx.lineTo(cx + pts[i].x, cy - pts[i].y);
  }
  ctx.closePath();
}

function traceOctagon(ctx: CanvasRenderingContext2D, cx: number, cy: number, radiusPx: number) {
  const pts = createOctagonVertices(radiusPx, false);
  ctx.beginPath();
  ctx.moveTo(cx + pts[0].x, cy - pts[0].y);
  for (let i = 1; i < pts.length; i += 1) {
    ctx.lineTo(cx + pts[i].x, cy - pts[i].y);
  }
  ctx.closePath();
}

/**
 * Generates bespoke procedural engraved top-face textures for each architectural layer:
 * - Plate 0 (01 Advisory): Governance symmetry compass around the central octagonal aperture
 * - Plate 1 (02 Research): Structured analysis coordinate matrix & empirical nodes
 * - Plate 2 (03 Training & Education): Radiating nested squares & capability growth rays
 */
function createPlateEngravedTextures(
  spec: PlateLayerSpec,
  maxAnisotropy: number
): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  patternMaskMap: THREE.CanvasTexture;
  uvScale: number;
  maxRadius: number;
} {
  const size = 512;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = spec.halfSide * Math.SQRT2;
  // Map star radius [-maxRadius, +maxRadius] cleanly onto [0, 1] UV space centered at (0.5, 0.5)
  const uvScale = 0.5 / maxRadius;
  const pxPerUnit = (size * 0.5) / maxRadius;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = size;
  maskCanvas.height = size;
  const mctx = maskCanvas.getContext('2d');

  const drawLayerMotif = (
    targetCtx: CanvasRenderingContext2D,
    primaryStroke: string,
    secondaryStroke: string,
    nodeFill: string,
    primaryWidth: number,
    secondaryWidth: number
  ) => {
    const outerHalfPx = spec.halfSide * pxPerUnit;

    // Shared crisp architectural inset border following the 8-pointed star
    targetCtx.strokeStyle = primaryStroke;
    targetCtx.lineWidth = primaryWidth;
    traceStarContour(targetCtx, cx, cy, outerHalfPx * 0.89);
    targetCtx.stroke();

    if (spec.plateIndex === 0) {
      // 01 Advisory: Governance balance axes & concentric octagonal compass around aperture
      const holePx = (spec.innerHoleRadius ?? 0.29) * pxPerUnit;

      targetCtx.strokeStyle = secondaryStroke;
      targetCtx.lineWidth = secondaryWidth;
      for (let i = 0; i < 8; i += 1) {
        const ang = (i * Math.PI) / 4;
        const innerR = holePx * 1.12;
        const outerR = outerHalfPx * Math.SQRT2 * 0.86;
        targetCtx.beginPath();
        targetCtx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
        targetCtx.lineTo(cx + Math.cos(ang) * outerR, cy + Math.sin(ang) * outerR);
        targetCtx.stroke();
      }

      // Concentric octagonal symmetry frames & calibrated astrolabe ring
      targetCtx.strokeStyle = primaryStroke;
      targetCtx.lineWidth = primaryWidth;
      traceOctagon(targetCtx, cx, cy, holePx * 1.32);
      targetCtx.stroke();

      traceOctagon(targetCtx, cx, cy, outerHalfPx * 0.84);
      targetCtx.stroke();

      // Subtle compass degree ring with 16 fine calibration ticks
      const ringR = (holePx * 1.32 + outerHalfPx * 0.84) * 0.5;
      targetCtx.strokeStyle = secondaryStroke;
      targetCtx.lineWidth = secondaryWidth;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, ringR, 0, Math.PI * 2);
      targetCtx.stroke();

      targetCtx.strokeStyle = primaryStroke;
      targetCtx.lineWidth = primaryWidth * 0.85;
      for (let i = 0; i < 16; i += 1) {
        const ang = (i * Math.PI) / 8;
        const tickLen = i % 2 === 0 ? 11 : 6;
        targetCtx.beginPath();
        targetCtx.moveTo(cx + Math.cos(ang) * (ringR - tickLen * 0.5), cy + Math.sin(ang) * (ringR - tickLen * 0.5));
        targetCtx.lineTo(cx + Math.cos(ang) * (ringR + tickLen * 0.5), cy + Math.sin(ang) * (ringR + tickLen * 0.5));
        targetCtx.stroke();
      }
    } else if (spec.plateIndex === 1) {
      // 02 Research: Structured evidence grid, concentric analytical rings & data nodes
      const gridStep = 34;
      targetCtx.strokeStyle = secondaryStroke;
      targetCtx.lineWidth = secondaryWidth;
      for (let offset = -size / 2; offset <= size / 2; offset += gridStep) {
        targetCtx.beginPath();
        targetCtx.moveTo(cx + offset, 18);
        targetCtx.lineTo(cx + offset, size - 18);
        targetCtx.stroke();

        targetCtx.beginPath();
        targetCtx.moveTo(18, cy + offset);
        targetCtx.lineTo(size - 18, cy + offset);
        targetCtx.stroke();
      }

      // Diagonal methodological axes
      for (let i = 0; i < 4; i += 1) {
        const ang = Math.PI / 4 + (i * Math.PI) / 2;
        const r = outerHalfPx * Math.SQRT2 * 0.86;
        targetCtx.beginPath();
        targetCtx.moveTo(cx, cy);
        targetCtx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
        targetCtx.stroke();
      }

      // Concentric analytical rings & rotated square frame
      targetCtx.strokeStyle = primaryStroke;
      targetCtx.lineWidth = primaryWidth;
      for (const rFactor of [0.32, 0.62]) {
        targetCtx.beginPath();
        targetCtx.arc(cx, cy, outerHalfPx * rFactor, 0, Math.PI * 2);
        targetCtx.stroke();
      }

      traceStarContour(targetCtx, cx, cy, outerHalfPx * 0.62);
      targetCtx.stroke();

      // Subtle empirical node markers at key intersections
      targetCtx.fillStyle = nodeFill;
      for (let i = 0; i < 8; i += 1) {
        const ang = (i * Math.PI) / 4;
        for (const rFactor of [0.32, 0.62]) {
          const nx = cx + Math.cos(ang) * outerHalfPx * rFactor;
          const ny = cy + Math.sin(ang) * outerHalfPx * rFactor;
          targetCtx.beginPath();
          targetCtx.arc(nx, ny, primaryWidth * 1.45, 0, Math.PI * 2);
          targetCtx.fill();
        }
      }
    } else {
      // 03 Training & Education: Radiating growth geometry & nested Rub el Hizb squares
      targetCtx.strokeStyle = secondaryStroke;
      targetCtx.lineWidth = secondaryWidth;
      for (let i = 0; i < 16; i += 1) {
        const ang = (i * Math.PI) / 8;
        const maxR = i % 2 === 0 ? outerHalfPx * Math.SQRT2 * 0.87 : outerHalfPx * 0.92;
        targetCtx.beginPath();
        targetCtx.moveTo(cx + Math.cos(ang) * 28, cy + Math.sin(ang) * 28);
        targetCtx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
        targetCtx.stroke();
      }

      // Nested rotated square pairs evoking structured capability expansion
      targetCtx.strokeStyle = primaryStroke;
      targetCtx.lineWidth = primaryWidth;
      for (const sFactor of [0.34, 0.58, 0.78]) {
        const half = outerHalfPx * sFactor;
        targetCtx.strokeRect(cx - half, cy - half, half * 2, half * 2);
        targetCtx.save();
        targetCtx.translate(cx, cy);
        targetCtx.rotate(Math.PI / 4);
        targetCtx.strokeRect(-half, -half, half * 2, half * 2);
        targetCtx.restore();
      }

      // Outer chevron ticks near star tips
      targetCtx.fillStyle = nodeFill;
      for (let i = 0; i < 8; i += 1) {
        const ang = (i * Math.PI) / 4;
        const r = outerHalfPx * Math.SQRT2 * 0.78;
        targetCtx.beginPath();
        targetCtx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, primaryWidth * 1.2, 0, Math.PI * 2);
        targetCtx.fill();
      }
    }
  };

  if (ctx && bctx && mctx) {
    ctx.fillStyle = '#091E3A';
    ctx.fillRect(0, 0, size, size);

    bctx.fillStyle = '#D4D4D4';
    bctx.fillRect(0, 0, size, size);

    mctx.fillStyle = '#000000';
    mctx.fillRect(0, 0, size, size);

    // Subtle matte micro-tooth grain
    for (let i = 0; i < 2400; i += 1) {
      const gx = (i * 73) % size;
      const gy = (i * 137) % size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.012)' : 'rgba(0,0,0,0.036)';
      ctx.fillRect(gx, gy, 2, 2);
      bctx.fillStyle = i % 2 === 0 ? '#DFDFDF' : '#C8C8C8';
      bctx.fillRect(gx, gy, 2, 2);
    }

    drawLayerMotif(
      ctx,
      'rgba(138, 109, 29, 0.48)',
      'rgba(148, 163, 184, 0.16)',
      'rgba(138, 109, 29, 0.58)',
      1.85,
      1.15
    );
    drawLayerMotif(bctx, '#525252', '#909090', '#484848', 2.0, 1.2);
    drawLayerMotif(mctx, '#FFFFFF', '#9A9A9A', '#FFFFFF', 2.8, 1.5);
  }

  const configureUvMap = (tex: THREE.CanvasTexture, isSrgb: boolean) => {
    if (isSrgb) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(uvScale, uvScale);
    tex.offset.set(0.5, 0.5);
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  return {
    colorMap: configureUvMap(new THREE.CanvasTexture(colorCanvas), true),
    bumpMap: configureUvMap(new THREE.CanvasTexture(bumpCanvas), false),
    patternMaskMap: configureUvMap(new THREE.CanvasTexture(maskCanvas), false),
    uvScale,
    maxRadius,
  };
}

function createSymmetricalShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.49
    );
    grad.addColorStop(0, 'rgba(11, 37, 69, 0.16)');
    grad.addColorStop(0.45, 'rgba(11, 37, 69, 0.075)');
    grad.addColorStop(0.75, 'rgba(11, 37, 69, 0.02)');
    grad.addColorStop(1, 'rgba(11, 37, 69, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function InteractiveStarStackCanvas({
  highlightedPlates,
  selectedPlate,
  hasInteracted,
  onUserInteract,
  onSelectPlate,
  onHoverPlate,
}: InteractiveStarStackCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);

  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [inViewport, setInViewport] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [webglSupported, setWebglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 440,
    height: 330,
  });

  // Direct DOM refs for 60–120fps compositor-only tag & leader-line updates (zero React setState in rAF)
  const tagButtonRefs = useRef<Array<HTMLButtonElement | null>>([null, null, null]);
  const leaderPolylineRefs = useRef<Array<SVGPolylineElement | null>>([null, null, null]);
  const leaderDotRefs = useRef<Array<SVGCircleElement | null>>([null, null, null]);
  const smoothedTagsRef = useRef<PlateTagCoord[]>([
    { anchorX: 312, anchorY: 108, tagY: 108 },
    { anchorX: 326, anchorY: 158, tagY: 158 },
    { anchorX: 340, anchorY: 208, tagY: 208 },
  ]);

  // Ensure first-entry slide-together animation only plays once per page session
  const introPlayedRef = useRef<boolean>(false);

  // Synced refs for demand-driven WebGL loop without resetting scene on prop changes
  const highlightedPlatesRef = useRef<ServicePlateIndex[]>(highlightedPlates);
  const hasInteractedRef = useRef<boolean>(hasInteracted);
  const inViewportRef = useRef<boolean>(inViewport);
  const callbacksRef = useRef({
    onUserInteract,
    onSelectPlate,
    onHoverPlate,
  });

  highlightedPlatesRef.current = highlightedPlates;
  hasInteractedRef.current = hasInteracted;
  inViewportRef.current = inViewport;
  callbacksRef.current = { onUserInteract, onSelectPlate, onHoverPlate };

  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true);
      setInViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting;
        setInViewport(visible);
        if (visible) {
          setHasEnteredView(true);
        }
      },
      { threshold: 0.06 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const highlightedKey = highlightedPlates.join(',');
  useEffect(() => {
    requestRenderRef.current?.();
  }, [highlightedKey, hasInteracted, inViewport]);

  const shouldUseStaticFallback = !webglSupported || prefersReducedMotion || !hasEnteredView;

  useEffect(() => {
    if (shouldUseStaticFallback) {
      requestRenderRef.current = null;
      return;
    }

    const mount = canvasMountRef.current;
    const container = containerRef.current;
    if (!mount || !container) return;

    const isSoftwareGl = isSoftwareWebGLRenderer();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglSupported(false);
      return;
    }

    // Transparent canvas so the 3D star sits directly on the page background
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.cursor = 'grab';
    mount.appendChild(renderer.domElement);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebglSupported(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 210);
    setStageSize({ width, height });

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    const initialCam = computeCameraTarget(highlightedPlatesRef.current.length > 0, width < 380);
    let currentCamY = initialCam.y;
    let currentCamZ = initialCam.z;
    camera.position.set(0, currentCamY, currentCamZ);
    camera.lookAt(0, -0.02, 0);
    renderer.setSize(width, height, false);

    // Soft architectural lighting preserving deep #0B2545 navy faces and muted #8A6D1D edges
    const hemiLight = new THREE.HemisphereLight('#D8E2EE', '#94A3B8', 0.34);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#F8FAFC', 0.62);
    keyLight.position.set(3.2, 5.5, 4.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#CBD5E1', 0.24);
    fillLight.position.set(-4.0, 2.8, 3.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#DFD0AC', 0.22);
    rimLight.position.set(-1.5, 2.2, -4.4);
    scene.add(rimLight);

    // Desktop-only soft pointer light caught by gold #8A6D1D bevel edges
    const cursorLight = new THREE.PointLight('#F5E4B8', 0, 4.8, 1.45);
    cursorLight.position.set(0, 1.05, 1.55);
    scene.add(cursorLight);

    const pointerLightTargetPos = new THREE.Vector3(0, 1.05, 1.55);
    let pointerLightActive = false;

    // Symmetrical soft radial shadow centered directly beneath the stepped astrolabe
    const blobTex = createSymmetricalShadowTexture();
    const blobGeo = new THREE.PlaneGeometry(3.85, 3.85);
    blobGeo.rotateX(-Math.PI / 2);
    const blobMat = new THREE.MeshBasicMaterial({
      map: blobTex,
      transparent: true,
      depthWrite: false,
    });
    const blobMesh = new THREE.Mesh(blobGeo, blobMat);
    blobMesh.position.set(0, -0.8, 0);
    scene.add(blobMesh);

    const starRoot = new THREE.Group();
    starRoot.position.set(0, 0.06, 0);
    starRoot.rotation.y = 0.24;
    scene.add(starRoot);

    const disposableGeometries: THREE.BufferGeometry[] = [blobGeo];
    const disposableMaterials: THREE.Material[] = [blobMat];
    const disposableTextures: THREE.Texture[] = [blobTex];

    // Unified Central Gold Axis Spine running vertically through all three layers
    const axisCoreGeo = new THREE.CylinderGeometry(0.021, 0.021, 1, 20);
    const axisCoreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8A6D1D'),
      roughness: 0.54,
      metalness: 0.38,
      envMapIntensity: 0.22,
    });
    const axisCoreMesh = new THREE.Mesh(axisCoreGeo, axisCoreMat);
    starRoot.add(axisCoreMesh);

    // Top finial & lower base collar on the central axis spine
    const axisTopCapGeo = new THREE.CylinderGeometry(0.011, 0.032, 0.046, 8);
    const axisBaseCollarGeo = new THREE.CylinderGeometry(0.042, 0.052, 0.03, 8);
    const axisCapMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8A6D1D'),
      roughness: 0.52,
      metalness: 0.4,
      envMapIntensity: 0.24,
    });
    const axisTopCapMesh = new THREE.Mesh(axisTopCapGeo, axisCapMat);
    const axisBaseCollarMesh = new THREE.Mesh(axisBaseCollarGeo, axisCapMat);
    starRoot.add(axisTopCapMesh);
    starRoot.add(axisBaseCollarMesh);

    // Dynamic illuminated gold link sleeve highlighting active plate connections along the spine
    const axisLinkGeo = new THREE.CylinderGeometry(0.033, 0.033, 1, 20);
    const axisLinkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#967721'),
      emissive: new THREE.Color('#6E5514'),
      emissiveIntensity: 0,
      roughness: 0.44,
      metalness: 0.46,
      envMapIntensity: 0.28,
      transparent: true,
      opacity: 0,
    });
    const axisLinkMesh = new THREE.Mesh(axisLinkGeo, axisLinkMat);
    axisLinkMesh.visible = false;
    starRoot.add(axisLinkMesh);

    // Pair of subtle gold link collars capping the illuminated spine segment
    const axisRingGeo = new THREE.TorusGeometry(0.048, 0.0085, 12, 24);
    axisRingGeo.rotateX(Math.PI / 2);
    const axisRingTop = new THREE.Mesh(axisRingGeo, axisLinkMat);
    const axisRingBottom = new THREE.Mesh(axisRingGeo, axisLinkMat);
    axisRingTop.visible = false;
    axisRingBottom.visible = false;
    starRoot.add(axisRingTop);
    starRoot.add(axisRingBottom);

    // Center bushing collar on Plate 1 (middle) where spine passes through the solid core
    const centerBushingGeo = new THREE.CylinderGeometry(0.064, 0.078, 0.022, 8);

    disposableGeometries.push(
      axisCoreGeo,
      axisTopCapGeo,
      axisBaseCollarGeo,
      axisLinkGeo,
      axisRingGeo,
      centerBushingGeo
    );
    disposableMaterials.push(axisCoreMat, axisCapMat, axisLinkMat);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    interface TraceUniforms {
      uPatternMask: { value: THREE.Texture };
      uTraceProgress: { value: number };
      uPatternGlow: { value: number };
      uGoldColor: { value: THREE.Color };
      uUvScale: { value: number };
      uMaxRadius: { value: number };
    }

    interface PlateNode {
      plateIndex: ServicePlateIndex;
      spec: PlateLayerSpec;
      group: THREE.Group;
      pickTargets: THREE.Mesh[];
      faceMat: THREE.MeshStandardMaterial;
      sideMat: THREE.MeshStandardMaterial;
      edgeMat: THREE.MeshStandardMaterial;
      traceUniforms: TraceUniforms;
      currentY: number;
      velocityY: number;
      currentTwistY: number;
      currentEnv: number;
      currentEmissive: number;
      currentMetalness: number;
      currentRoughness: number;
      traceProgress: number;
      patternGlow: number;
    }

    // First-entry slide-together state (< 1s once per session)
    const INITIAL_ENTRY_SPREAD = 0.34;
    const ENTRY_DURATION_SEC = 0.78;
    let introProgress = introPlayedRef.current ? 1 : 0;
    const restY = computePlateTargetY(highlightedPlatesRef.current);

    const plateNodes: PlateNode[] = SERVICE_PLATES.map((meta, idx) => {
      const spec = PLATE_LAYER_SPECS[idx];
      const { colorMap, bumpMap, patternMaskMap, uvScale, maxRadius } =
        createPlateEngravedTextures(spec, maxAnisotropy);
      disposableTextures.push(colorMap, bumpMap, patternMaskMap);

      const traceUniforms: TraceUniforms = {
        uPatternMask: { value: patternMaskMap },
        uTraceProgress: { value: highlightedPlatesRef.current.includes(meta.plateIndex) ? 1 : 0 },
        uPatternGlow: { value: highlightedPlatesRef.current.includes(meta.plateIndex) ? 1 : 0 },
        uGoldColor: { value: GOLD_TRACE_COLOR },
        uUvScale: { value: uvScale },
        uMaxRadius: { value: maxRadius },
      };

      const faceMat = new THREE.MeshStandardMaterial({
        color: REST_FACE_COLOR.clone(),
        map: colorMap,
        bumpMap,
        bumpScale: 0.013,
        roughness: 0.9,
        metalness: 0.02,
        envMapIntensity: 0.16,
      });

      // Self-tracing #8A6D1D engraved geometry shader extension (preserving Three.js PBR lighting)
      faceMat.customProgramCacheKey = () => 'inq-star-trace-v2';
      faceMat.onBeforeCompile = (shader) => {
        shader.uniforms.uPatternMask = traceUniforms.uPatternMask;
        shader.uniforms.uTraceProgress = traceUniforms.uTraceProgress;
        shader.uniforms.uPatternGlow = traceUniforms.uPatternGlow;
        shader.uniforms.uGoldColor = traceUniforms.uGoldColor;
        shader.uniforms.uUvScale = traceUniforms.uUvScale;
        shader.uniforms.uMaxRadius = traceUniforms.uMaxRadius;

        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uUvScale;
            varying vec2 vPatternUv;
            varying vec3 vLocalStarXZ;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            vPatternUv = uv * uUvScale + vec2(0.5);
            vLocalStarXZ = position;`
          );

        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform sampler2D uPatternMask;
            uniform float uTraceProgress;
            uniform float uPatternGlow;
            uniform vec3 uGoldColor;
            uniform float uMaxRadius;
            varying vec2 vPatternUv;
            varying vec3 vLocalStarXZ;`
          )
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
            float inqLineMask = texture2D(uPatternMask, vPatternUv).r;
            float inqDistNorm = clamp(length(vLocalStarXZ.xz) / max(uMaxRadius, 0.001), 0.0, 1.0);
            float inqAng = atan(vLocalStarXZ.z, vLocalStarXZ.x);
            float inqStarSym = 0.5 + 0.5 * cos(inqAng * 8.0);
            float inqOrder = clamp(inqDistNorm * 0.78 + (1.0 - inqStarSym) * 0.16, 0.0, 0.96);
            float inqTraced = (1.0 - smoothstep(uTraceProgress - 0.04, uTraceProgress + 0.02, inqOrder)) * step(0.005, uTraceProgress);
            float inqTraceStrength = clamp(inqLineMask * inqTraced * uPatternGlow, 0.0, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, uGoldColor * 1.5, inqTraceStrength * 0.96);`
          )
          .replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
            float inqLineMaskEm = texture2D(uPatternMask, vPatternUv).r;
            float inqDistNormEm = clamp(length(vLocalStarXZ.xz) / max(uMaxRadius, 0.001), 0.0, 1.0);
            float inqAngEm = atan(vLocalStarXZ.z, vLocalStarXZ.x);
            float inqStarSymEm = 0.5 + 0.5 * cos(inqAngEm * 8.0);
            float inqOrderEm = clamp(inqDistNormEm * 0.78 + (1.0 - inqStarSymEm) * 0.16, 0.0, 0.96);
            float inqTracedEm = (1.0 - smoothstep(uTraceProgress - 0.04, uTraceProgress + 0.02, inqOrderEm)) * step(0.005, uTraceProgress);
            float inqHeadEm = smoothstep(uTraceProgress - 0.12, uTraceProgress - 0.01, inqOrderEm)
              * (1.0 - smoothstep(uTraceProgress - 0.01, uTraceProgress + 0.02, inqOrderEm))
              * step(0.01, uTraceProgress)
              * (1.0 - smoothstep(0.95, 1.0, uTraceProgress));
            totalEmissiveRadiance += uGoldColor * (clamp(inqLineMaskEm * inqTracedEm * uPatternGlow, 0.0, 1.0) * 0.95 + inqLineMaskEm * inqHeadEm * uPatternGlow * 0.85);`
          );
      };

      const sideMat = new THREE.MeshStandardMaterial({
        color: REST_SIDE_COLOR.clone(),
        roughness: 0.86,
        metalness: 0.04,
        envMapIntensity: 0.14,
      });

      const edgeMat = new THREE.MeshStandardMaterial({
        color: REST_EDGE_COLOR.clone(),
        roughness: 0.46,
        metalness: 0.44,
        emissive: ACTIVE_EMISSIVE.clone(),
        emissiveIntensity: 0,
        envMapIntensity: 0.26,
      });

      disposableMaterials.push(faceMat, sideMat, edgeMat);

      // Build plate main body centered around y = 0 ([-depth/2, +depth/2])
      const starShape = createStarShape(spec.halfSide, spec.innerHoleRadius);
      const plateGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: spec.depth,
        bevelEnabled: false,
        curveSegments: 1,
      });
      plateGeo.rotateX(-Math.PI / 2);
      plateGeo.translate(0, -spec.depth / 2, 0);
      plateGeo.computeVertexNormals();
      disposableGeometries.push(plateGeo);

      // Crisp thin muted-gold upper bevel rim sitting cleanly beneath top face
      const rimDepth = 0.013;
      const rimGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: rimDepth,
        bevelEnabled: true,
        bevelThickness: 0.007,
        bevelSize: 0.012,
        bevelSegments: 1,
        curveSegments: 1,
      });
      rimGeo.rotateX(-Math.PI / 2);
      rimGeo.translate(0, spec.depth / 2 - rimDepth - 0.01, 0);
      rimGeo.computeVertexNormals();
      disposableGeometries.push(rimGeo);

      const startSpread = introProgress < 1 ? (1 - idx) * INITIAL_ENTRY_SPREAD : 0;
      const group = new THREE.Group();
      group.position.y = restY[idx] + startSpread;

      const pickTargets: THREE.Mesh[] = [];

      const bodyMesh = new THREE.Mesh(plateGeo, [faceMat, sideMat]);
      bodyMesh.userData.plateIndex = meta.plateIndex;
      group.add(bodyMesh);
      pickTargets.push(bodyMesh);

      const rimMesh = new THREE.Mesh(rimGeo, edgeMat);
      rimMesh.userData.plateIndex = meta.plateIndex;
      group.add(rimMesh);
      pickTargets.push(rimMesh);

      // Layer-specific architectural details
      if (spec.innerHoleRadius !== null) {
        // Plate 0 (Advisory): Thin brushed-gold inner bezel lining the central octagonal aperture
        const bezelShape = createOctagonRingShape(
          spec.innerHoleRadius + 0.022,
          spec.innerHoleRadius - 0.004
        );
        const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
          depth: spec.depth + 0.006,
          bevelEnabled: true,
          bevelThickness: 0.004,
          bevelSize: 0.004,
          bevelSegments: 1,
          curveSegments: 1,
        });
        bezelGeo.rotateX(-Math.PI / 2);
        bezelGeo.translate(0, -(spec.depth + 0.006) / 2, 0);
        bezelGeo.computeVertexNormals();
        disposableGeometries.push(bezelGeo);

        const bezelMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#8A6D1D'),
          roughness: 0.58,
          metalness: 0.34,
          envMapIntensity: 0.18,
        });
        disposableMaterials.push(bezelMat);

        const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
        bezelMesh.userData.plateIndex = meta.plateIndex;
        group.add(bezelMesh);
        pickTargets.push(bezelMesh);
      } else if (spec.plateIndex === 1) {
        // Plate 1 (Research): Subtle gold octagonal bushing collar where the spine enters the solid core
        const bushingMesh = new THREE.Mesh(centerBushingGeo, edgeMat);
        bushingMesh.position.y = spec.depth / 2 + 0.006;
        bushingMesh.userData.plateIndex = meta.plateIndex;
        group.add(bushingMesh);
        pickTargets.push(bushingMesh);
      }

      if (spec.plinthHalfSide !== null && spec.plinthDepth > 0) {
        // Plate 2 (Training & Education): Stepped architectural lower foundation plinth
        const plinthShape = createStarShape(spec.plinthHalfSide, null);
        const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
          depth: spec.plinthDepth,
          bevelEnabled: false,
          curveSegments: 1,
        });
        plinthGeo.rotateX(-Math.PI / 2);
        plinthGeo.translate(0, -spec.depth / 2 - spec.plinthDepth, 0);
        plinthGeo.computeVertexNormals();
        disposableGeometries.push(plinthGeo);

        const plinthMesh = new THREE.Mesh(plinthGeo, sideMat);
        plinthMesh.userData.plateIndex = meta.plateIndex;
        group.add(plinthMesh);
        pickTargets.push(plinthMesh);

        // Subtle muted-gold hairline accent along the stepped plinth shoulder
        const plinthRimGeo = new THREE.ExtrudeGeometry(plinthShape, {
          depth: 0.008,
          bevelEnabled: true,
          bevelThickness: 0.004,
          bevelSize: 0.009,
          bevelSegments: 1,
          curveSegments: 1,
        });
        plinthRimGeo.rotateX(-Math.PI / 2);
        plinthRimGeo.translate(0, -spec.depth / 2 - 0.011, 0);
        plinthRimGeo.computeVertexNormals();
        disposableGeometries.push(plinthRimGeo);

        const plinthRimMesh = new THREE.Mesh(plinthRimGeo, edgeMat);
        plinthRimMesh.userData.plateIndex = meta.plateIndex;
        group.add(plinthRimMesh);
        pickTargets.push(plinthRimMesh);
      }

      starRoot.add(group);

      const initiallyHighlighted = highlightedPlatesRef.current.includes(meta.plateIndex);
      return {
        plateIndex: meta.plateIndex,
        spec,
        group,
        pickTargets,
        faceMat,
        sideMat,
        edgeMat,
        traceUniforms,
        currentY: restY[idx] + startSpread,
        velocityY: 0,
        currentTwistY: 0,
        currentEnv: 0.26,
        currentEmissive: 0,
        currentMetalness: 0.44,
        currentRoughness: 0.46,
        traceProgress: initiallyHighlighted ? 1 : 0,
        patternGlow: initiallyHighlighted ? 1 : 0,
      };
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTickMs = performance.now();
    let wasPausedOutOfView = false;

    const IDLE_ROTATION_SPEED = 0.28; // Calm, hypnotic sculptural turn (rad/s)
    let idlePhase = 0;
    let idleMotionWeight = 1;
    let currentYaw = 0.24;
    let angularVelocity = IDLE_ROTATION_SPEED;
    let pendingDragDeltaRad = 0;
    let currentPitchOffset = 0;
    let targetDragPitch = 0;
    let hoverParallaxX = 0;
    let hoverParallaxY = 0;
    let currentParallaxX = 0;
    let currentParallaxY = 0;
    let currentIdlePitch = 0;
    let currentIdleRoll = 0;
    let currentFloatY = 0;
    let currentAxisLinkOpacity = 0;
    let currentAxisLinkEmissive = 0;
    let currentAxisLinkCenterY = 0;
    let currentAxisLinkLength = 0.2;
    let isDragging = false;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let pointerMovedMax = 0;
    let touchIntent: 'none' | 'horizontal' | 'vertical' = 'none';

    let cachedRect = container.getBoundingClientRect();
    let cachedWidth = Math.max(container.clientWidth, 280);
    let cachedHeight = Math.max(container.clientHeight, 210);

    const refreshCachedRect = () => {
      cachedRect = container.getBoundingClientRect();
      cachedWidth = Math.max(container.clientWidth, 1);
      cachedHeight = Math.max(container.clientHeight, 1);
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const pickMeshes = plateNodes.flatMap((p) => p.pickTargets);
    let lastHoverCheckMs = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        timerId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    };

    const updateProjectedTags = (deltaSec: number, instant = false) => {
      const cw = cachedWidth;
      const ch = cachedHeight;
      if (cw <= 0 || ch <= 0) return;

      starRoot.updateMatrixWorld(true);
      const rawAnchors: Array<{ x: number; y: number }> = [];

      for (let i = 0; i < plateNodes.length; i += 1) {
        const node = plateNodes[i];
        _projVec.set(
          starRoot.position.x + node.spec.anchorRadius,
          starRoot.position.y + node.currentY + 0.02,
          0.12
        );
        _projVec.project(camera);
        const rawX = Math.max(cw * 0.52, Math.min(cw - 44, ((_projVec.x + 1) / 2) * cw));
        const rawY = ((-_projVec.y + 1) / 2) * ch;
        rawAnchors.push({ x: rawX, y: rawY });
      }

      const resolved = resolvePlateTagPositions(rawAnchors, ch, 32, 22);
      const smoothed = smoothedTagsRef.current;
      const tagEdgeX = cw - 34;

      for (let i = 0; i < resolved.length; i += 1) {
        const target = resolved[i];
        const prev = smoothed[i] ?? target;
        const anchorX = instant
          ? target.anchorX
          : THREE.MathUtils.damp(prev.anchorX, target.anchorX, 18, deltaSec);
        const anchorY = instant
          ? target.anchorY
          : THREE.MathUtils.damp(prev.anchorY, target.anchorY, 18, deltaSec);
        const tagY = instant
          ? target.tagY
          : THREE.MathUtils.damp(prev.tagY, target.tagY, 18, deltaSec);

        smoothed[i] = { anchorX, anchorY, tagY };

        const elbowX = Math.max(anchorX + 6, tagEdgeX - 10);
        const poly = leaderPolylineRefs.current[i];
        if (poly) {
          poly.setAttribute(
            'points',
            `${anchorX.toFixed(2)},${anchorY.toFixed(2)} ${elbowX.toFixed(2)},${tagY.toFixed(2)} ${tagEdgeX.toFixed(2)},${tagY.toFixed(2)}`
          );
        }
        const dot = leaderDotRefs.current[i];
        if (dot) {
          dot.setAttribute('cx', anchorX.toFixed(2));
          dot.setAttribute('cy', anchorY.toFixed(2));
        }
        const btn = tagButtonRefs.current[i];
        if (btn) {
          btn.style.transform = `translate3d(0, ${tagY.toFixed(2)}px, 0) translateY(-50%)`;
        }
      }
    };

    const stepSimulation = (deltaSec: number): boolean => {
      const highlighted = highlightedPlatesRef.current;
      const hasHighlights = highlighted.length > 0;
      const targetsY = computePlateTargetY(highlighted);

      let needsMoreFrames = true;

      // Advance one-time slide-together entry animation (< 1s)
      let introSpreadFactor = 0;
      if (introProgress < 1) {
        introProgress = Math.min(1, introProgress + deltaSec / ENTRY_DURATION_SEC);
        introSpreadFactor = 1 - easeOutCubic(introProgress);
        if (introProgress >= 1) {
          introPlayedRef.current = true;
        }
      }

      // Smoothly blend idle sculptural motion weight instead of abruptly snapping on drag
      idleMotionWeight = THREE.MathUtils.damp(
        idleMotionWeight,
        isDragging ? 0.15 : 1.0,
        5.5,
        deltaSec
      );
      idlePhase += deltaSec * (0.25 + 0.75 * idleMotionWeight);

      // Silky 360-degree rotation with inertial coasting on drag release (no snap-back)
      const rotStep = stepInertialRotation(
        currentYaw,
        angularVelocity,
        isDragging,
        pendingDragDeltaRad,
        IDLE_ROTATION_SPEED,
        deltaSec
      );
      currentYaw = rotStep.yaw;
      angularVelocity = rotStep.angularVelocity;
      pendingDragDeltaRad = 0;

      // Subtle damped hover parallax & bounded vertical drag tilt
      if (!isDragging) {
        targetDragPitch = 0;
      }
      currentPitchOffset = THREE.MathUtils.damp(
        currentPitchOffset,
        targetDragPitch,
        isDragging ? 14 : 5.5,
        deltaSec
      );
      currentParallaxX = THREE.MathUtils.damp(currentParallaxX, hoverParallaxX, 5.0, deltaSec);
      currentParallaxY = THREE.MathUtils.damp(currentParallaxY, hoverParallaxY, 5.0, deltaSec);

      const targetIdlePitch = Math.sin(idlePhase * 0.9) * 0.065 * idleMotionWeight;
      const targetIdleRoll = Math.cos(idlePhase * 0.68) * 0.036 * idleMotionWeight;
      const targetFloatY = Math.sin(idlePhase * 1.15) * 0.036 * idleMotionWeight;
      currentIdlePitch = THREE.MathUtils.damp(currentIdlePitch, targetIdlePitch, 6.0, deltaSec);
      currentIdleRoll = THREE.MathUtils.damp(currentIdleRoll, targetIdleRoll, 6.0, deltaSec);
      currentFloatY = THREE.MathUtils.damp(currentFloatY, targetFloatY, 6.0, deltaSec);

      // Smooth top-down inspection tilt when any plate is active
      const camTarget = computeCameraTarget(hasHighlights, cachedWidth < 380);
      currentCamY = THREE.MathUtils.damp(currentCamY, camTarget.y, 5.8, deltaSec);
      currentCamZ = THREE.MathUtils.damp(currentCamZ, camTarget.z, 5.8, deltaSec);
      camera.position.set(currentParallaxX * 0.14, currentCamY, currentCamZ);
      camera.lookAt(0, -0.02, 0);

      // Desktop-only soft cursor light (disabled on < 1024px)
      const isDesktopNow = typeof window !== 'undefined' && window.innerWidth >= 1024;
      const targetCursorIntensity = isDesktopNow && pointerLightActive ? 2.8 : 0;
      cursorLight.position.x = THREE.MathUtils.damp(
        cursorLight.position.x,
        pointerLightTargetPos.x,
        12,
        deltaSec
      );
      cursorLight.position.y = THREE.MathUtils.damp(
        cursorLight.position.y,
        pointerLightTargetPos.y,
        12,
        deltaSec
      );
      cursorLight.position.z = THREE.MathUtils.damp(
        cursorLight.position.z,
        pointerLightTargetPos.z,
        12,
        deltaSec
      );
      cursorLight.intensity = THREE.MathUtils.damp(
        cursorLight.intensity,
        targetCursorIntensity,
        10,
        deltaSec
      );

      starRoot.position.y = 0.06 + currentFloatY;
      starRoot.rotation.set(
        currentIdlePitch + currentPitchOffset + currentParallaxY * 0.055,
        currentYaw,
        currentIdleRoll - currentParallaxX * 0.045
      );

      const shadowScale = 1 - currentFloatY * 0.35;
      blobMesh.scale.set(shadowScale, 1, shadowScale);

      for (let i = 0; i < plateNodes.length; i += 1) {
        const node = plateNodes[i];
        const isTargetActive = highlighted.includes(node.plateIndex);
        const isTargetDimmed = hasHighlights && !isTargetActive;

        const idleWaveOffsetY =
          Math.sin(idlePhase * 1.3 - i * 0.95) * 0.034 * idleMotionWeight;
        const targetTwistY =
          Math.sin(idlePhase * 0.85 + i * 1.15) * 0.125 * idleMotionWeight;
        const introOffsetY = (1 - i) * INITIAL_ENTRY_SPREAD * introSpreadFactor;

        const targetY = targetsY[i] + idleWaveOffsetY + introOffsetY;
        const targetFace = isTargetDimmed ? DIM_FACE_COLOR : REST_FACE_COLOR;
        const targetSide = isTargetDimmed ? DIM_SIDE_COLOR : REST_SIDE_COLOR;
        const targetEdge = isTargetActive
          ? ACTIVE_EDGE_COLOR
          : isTargetDimmed
            ? DIM_EDGE_COLOR
            : REST_EDGE_COLOR;
        const targetFaceEnv = isTargetDimmed ? 0.08 : 0.16;
        const targetEdgeEnv = isTargetDimmed ? 0.14 : isTargetActive ? 0.36 : 0.26;
        const targetEmissive = isTargetActive ? 0.13 : 0;
        const targetMetalness = isTargetDimmed ? 0.22 : isTargetActive ? 0.5 : 0.44;
        const targetRoughness = isTargetDimmed ? 0.72 : isTargetActive ? 0.4 : 0.46;
        const targetGlow = isTargetActive ? 1 : 0;

        // Second-order critically damped spring for tactile, weighty vertical separation
        const springY = stepSpringScalar(
          node.currentY,
          node.velocityY,
          targetY,
          130,
          19,
          deltaSec
        );
        node.currentY = springY.value;
        node.velocityY = springY.velocity;

        const factor = 1 - Math.exp(-8.5 * deltaSec);
        node.currentTwistY = THREE.MathUtils.damp(
          node.currentTwistY,
          targetTwistY,
          7.5,
          deltaSec
        );
        node.currentEnv = THREE.MathUtils.damp(node.currentEnv, targetEdgeEnv, 8.5, deltaSec);
        node.currentEmissive = THREE.MathUtils.damp(
          node.currentEmissive,
          targetEmissive,
          8.5,
          deltaSec
        );
        node.currentMetalness = THREE.MathUtils.damp(
          node.currentMetalness,
          targetMetalness,
          8.5,
          deltaSec
        );
        node.currentRoughness = THREE.MathUtils.damp(
          node.currentRoughness,
          targetRoughness,
          8.5,
          deltaSec
        );

        // 0.8s engraved geometry self-tracing progression
        node.traceProgress = stepTraceProgress(
          node.traceProgress,
          isTargetActive,
          deltaSec,
          false,
          0.8
        );
        node.patternGlow = THREE.MathUtils.damp(node.patternGlow, targetGlow, 9.5, deltaSec);

        node.faceMat.color.lerp(targetFace, factor);
        node.sideMat.color.lerp(targetSide, factor);
        node.edgeMat.color.lerp(targetEdge, factor);
        node.faceMat.envMapIntensity = THREE.MathUtils.damp(
          node.faceMat.envMapIntensity,
          targetFaceEnv,
          8.5,
          deltaSec
        );

        node.traceUniforms.uTraceProgress.value = node.traceProgress;
        node.traceUniforms.uPatternGlow.value = node.patternGlow;

        node.group.position.y = node.currentY;
        node.group.rotation.y = node.currentTwistY;
        node.edgeMat.envMapIntensity = node.currentEnv;
        node.edgeMat.emissiveIntensity = node.currentEmissive;
        node.edgeMat.metalness = node.currentMetalness;
        node.edgeMat.roughness = node.currentRoughness;
      }

      // Update Central Gold Axis Spine so it always spans smoothly from bottom plinth to top finial
      const topFinialY = plateNodes[0].currentY + 0.075;
      const bottomBaseY = plateNodes[2].currentY - 0.135;
      const spineLength = Math.max(0.4, topFinialY - bottomBaseY);
      axisCoreMesh.position.y = (topFinialY + bottomBaseY) / 2;
      axisCoreMesh.scale.set(1, spineLength, 1);
      axisTopCapMesh.position.y = topFinialY + 0.015;
      axisBaseCollarMesh.position.y = bottomBaseY;

      // Update illuminated gold link segment connecting highlighted plates along the spine
      const currentPlateYs: [number, number, number] = [
        plateNodes[0].currentY,
        plateNodes[1].currentY,
        plateNodes[2].currentY,
      ];
      const axisSpan = computeActiveAxisSpan(highlighted, currentPlateYs);
      const targetLinkOpacity = axisSpan.active ? (axisSpan.isMultiLink ? 0.96 : 0.76) : 0;
      const targetLinkEmissive = axisSpan.active ? (axisSpan.isMultiLink ? 0.52 : 0.34) : 0;
      const targetLinkCenterY = axisSpan.active ? axisSpan.centerY : currentAxisLinkCenterY;
      const targetLinkLength = axisSpan.active ? axisSpan.length : currentAxisLinkLength;

      currentAxisLinkOpacity = THREE.MathUtils.damp(
        currentAxisLinkOpacity,
        targetLinkOpacity,
        9.5,
        deltaSec
      );
      currentAxisLinkEmissive = THREE.MathUtils.damp(
        currentAxisLinkEmissive,
        targetLinkEmissive,
        9.5,
        deltaSec
      );
      currentAxisLinkCenterY = THREE.MathUtils.damp(
        currentAxisLinkCenterY,
        targetLinkCenterY,
        10.5,
        deltaSec
      );
      currentAxisLinkLength = THREE.MathUtils.damp(
        currentAxisLinkLength,
        targetLinkLength,
        10.5,
        deltaSec
      );

      const showLink = currentAxisLinkOpacity > 0.02;
      axisLinkMesh.visible = showLink;
      axisLinkMat.opacity = currentAxisLinkOpacity;
      axisLinkMat.emissiveIntensity = currentAxisLinkEmissive;
      axisLinkMesh.position.y = currentAxisLinkCenterY;
      axisLinkMesh.scale.set(1, Math.max(0.08, currentAxisLinkLength), 1);

      const showPairRings = showLink && axisSpan.isMultiLink;
      axisRingTop.visible = showPairRings;
      axisRingBottom.visible = showPairRings;
      if (showPairRings) {
        axisRingTop.position.y = currentAxisLinkCenterY + currentAxisLinkLength / 2;
        axisRingBottom.position.y = currentAxisLinkCenterY - currentAxisLinkLength / 2;
      }

      return needsMoreFrames;
    };

    const requestRender = () => {
      if (disposed || !inViewportRef.current) {
        wasPausedOutOfView = true;
        return;
      }
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame((nowMs) => {
        if (disposed) return;
        renderDirty = false;
        if (wasPausedOutOfView) {
          wasPausedOutOfView = false;
          lastTickMs = nowMs;
        }
        const rawDeltaSec = (nowMs - lastTickMs) / 1000;
        const deltaSec = Math.min(Math.max(rawDeltaSec, 0.001), 0.04);
        lastTickMs = nowMs;

        const keepGoing = stepSimulation(deltaSec);
        renderer.render(scene, camera);
        updateProjectedTags(deltaSec, false);

        const finishFrame = () => {
          renderBusy = false;
          if (!disposed && inViewportRef.current && (renderDirty || keepGoing)) {
            requestRender();
          } else if (!inViewportRef.current) {
            wasPausedOutOfView = true;
          }
        };

        if (isSoftwareGl) {
          afterDraw(finishFrame);
        } else {
          finishFrame();
        }
      });
    };

    requestRenderRef.current = requestRender;
    lastTickMs = performance.now();
    stepSimulation(0.016);
    renderer.render(scene, camera);
    updateProjectedTags(0.016, true);
    requestRender();

    const onVisibilityChange = () => {
      if (!document.hidden) {
        lastTickMs = performance.now();
        requestRender();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const pickPlateAt = (clientX: number, clientY: number): ServicePlateIndex | null => {
      const rect = cachedRect;
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickMeshes, false);
      if (hits.length === 0) return null;
      const idx = hits[0].object.userData.plateIndex;
      return idx === 0 || idx === 1 || idx === 2 ? idx : null;
    };

    const onContainerPointerMove = (event: PointerEvent) => {
      if (
        event.pointerType === 'mouse' &&
        typeof window !== 'undefined' &&
        window.innerWidth >= 1024
      ) {
        const rect = cachedRect;
        if (rect.width > 0 && rect.height > 0) {
          const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
          const ny = Math.max(-1, Math.min(1, -((event.clientY - rect.top) / rect.height) * 2 + 1));
          hoverParallaxX = nx;
          hoverParallaxY = ny;
          pointerLightTargetPos.set(
            Math.max(-1.6, Math.min(1.6, nx * 1.45)),
            Math.max(0.2, Math.min(1.65, 0.72 + ny * 0.55)),
            1.42
          );
          pointerLightActive = true;
          requestRender();
        }
      } else {
        pointerLightActive = false;
        hoverParallaxX = 0;
        hoverParallaxY = 0;
      }
    };

    const onContainerPointerLeave = () => {
      pointerLightActive = false;
      hoverParallaxX = 0;
      hoverParallaxY = 0;
      requestRender();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      refreshCachedRect();
      isDragging = true;
      pointerDownX = event.clientX;
      pointerDownY = event.clientY;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      pointerMovedMax = 0;
      touchIntent = event.pointerType === 'mouse' ? 'horizontal' : 'none';
      callbacksRef.current.onUserInteract();
      if (event.pointerType === 'mouse') {
        renderer.domElement.style.cursor = 'grabbing';
      }
      requestRender();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (isDragging) {
        const totalDx = event.clientX - pointerDownX;
        const totalDy = event.clientY - pointerDownY;
        const dist = Math.hypot(totalDx, totalDy);
        if (dist > pointerMovedMax) pointerMovedMax = dist;

        const stepDx = event.clientX - lastPointerX;
        const stepDy = event.clientY - lastPointerY;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;

        if (touchIntent === 'none' && dist > 6) {
          touchIntent = Math.abs(totalDx) >= Math.abs(totalDy) ? 'horizontal' : 'vertical';
        }

        if (touchIntent === 'vertical') {
          isDragging = false;
          targetDragPitch = 0;
          requestRender();
          return;
        }

        if (touchIntent === 'horizontal') {
          const baseWidth = Math.max(cachedRect.width, 220);
          pendingDragDeltaRad += (stepDx / baseWidth) * Math.PI * 1.45;
          targetDragPitch = clampPitchTilt(targetDragPitch + (stepDy / baseWidth) * 0.75);
          requestRender();
        }
        return;
      }

      if (event.pointerType === 'mouse') {
        const now = performance.now();
        if (now - lastHoverCheckMs < 48) return;
        lastHoverCheckMs = now;
        const hit = pickPlateAt(event.clientX, event.clientY);
        renderer.domElement.style.cursor = hit !== null ? 'pointer' : 'grab';
        callbacksRef.current.onHoverPlate(hit);
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!isDragging) return;
      const wasTap = pointerMovedMax < 6;
      isDragging = false;
      targetDragPitch = 0;
      touchIntent = 'none';
      if (event.pointerType === 'mouse') {
        renderer.domElement.style.cursor = 'grab';
      }

      if (wasTap) {
        refreshCachedRect();
        const hit = pickPlateAt(event.clientX, event.clientY);
        if (hit !== null) {
          callbacksRef.current.onUserInteract();
          callbacksRef.current.onSelectPlate(hit);
        }
      }
      requestRender();
    };

    const onPointerCancel = () => {
      isDragging = false;
      targetDragPitch = 0;
      touchIntent = 'none';
      renderer.domElement.style.cursor = 'grab';
      requestRender();
    };

    const onPointerLeave = () => {
      if (!isDragging) {
        callbacksRef.current.onHoverPlate(null);
      }
    };

    const onWindowScrollOrResize = () => {
      refreshCachedRect();
    };

    const canvasEl = renderer.domElement;
    container.addEventListener('pointermove', onContainerPointerMove, { passive: true });
    container.addEventListener('pointerleave', onContainerPointerLeave);
    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });
    window.addEventListener('scroll', onWindowScrollOrResize, { passive: true });
    window.addEventListener('resize', onWindowScrollOrResize, { passive: true });
    canvasEl.addEventListener('pointerleave', onPointerLeave);

    let lastW = Math.round(width);
    let lastH = Math.round(height);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const rect = entries[0]?.contentRect;
            if (!rect || rect.width <= 0 || rect.height <= 0) return;
            const nw = Math.round(rect.width);
            const nh = Math.round(rect.height);
            refreshCachedRect();
            if (nw === lastW && nh === lastH) return;
            lastW = nw;
            lastH = nh;
            setStageSize({ width: nw, height: nh });
            camera.aspect = rect.width / rect.height;
            const camResized = computeCameraTarget(
              highlightedPlatesRef.current.length > 0,
              rect.width < 380
            );
            currentCamY = camResized.y;
            currentCamZ = camResized.z;
            camera.position.set(0, currentCamY, currentCamZ);
            camera.lookAt(0, -0.02, 0);
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(
              isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
            );
            renderer.setSize(rect.width, rect.height, false);
            renderer.render(scene, camera);
            updateProjectedTags(0.016, true);
          })
        : null;
    resizeObserver?.observe(container);

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      container.removeEventListener('pointermove', onContainerPointerMove);
      container.removeEventListener('pointerleave', onContainerPointerLeave);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('scroll', onWindowScrollOrResize);
      window.removeEventListener('resize', onWindowScrollOrResize);
      canvasEl.removeEventListener('pointerleave', onPointerLeave);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);

      for (const geo of disposableGeometries) geo.dispose();
      for (const mat of disposableMaterials) mat.dispose();
      for (const tex of disposableTextures) tex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === mount) {
        mount.removeChild(canvasEl);
      }
    };
  }, [shouldUseStaticFallback]);

  const hasAnyHighlight = highlightedPlates.length > 0;

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[4/3] overflow-hidden bg-transparent"
    >
      {shouldUseStaticFallback ? (
        <StaticStackedStar
          highlightedPlates={highlightedPlates}
          selectedPlate={selectedPlate}
          onSelectPlate={(idx) => {
            onUserInteract();
            onSelectPlate(idx);
          }}
          onHoverPlate={onHoverPlate}
          reducedMotion={prefersReducedMotion}
        />
      ) : (
        <>
          <div ref={canvasMountRef} aria-hidden="true" className="w-full h-full" />

          {/* Thin SVG leader lines updated imperatively for zero-jank 60–120fps tracking */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
            className="pointer-events-none absolute inset-0 z-10 w-full h-full"
          >
            {SERVICE_PLATES.map((meta, idx) => {
              const coord = smoothedTagsRef.current[idx] ?? {
                anchorX: 312,
                anchorY: 108 + idx * 50,
                tagY: 108 + idx * 50,
              };
              const isActive = highlightedPlates.includes(meta.plateIndex);
              const isDimmed = hasAnyHighlight && !isActive;
              const tagEdgeX = stageSize.width - 34;
              const elbowX = Math.max(coord.anchorX + 6, tagEdgeX - 10);

              return (
                <g key={`leader-${meta.cardIndex}`}>
                  <polyline
                    ref={(el) => {
                      leaderPolylineRefs.current[idx] = el;
                    }}
                    points={`${coord.anchorX},${coord.anchorY} ${elbowX},${coord.tagY} ${tagEdgeX},${coord.tagY}`}
                    fill="none"
                    stroke={isDimmed ? '#94A3B8' : '#8A6D1D'}
                    strokeOpacity={isActive ? 1 : isDimmed ? 0.35 : 0.62}
                    strokeWidth={isActive ? 1.5 : 1}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    ref={(el) => {
                      leaderDotRefs.current[idx] = el;
                    }}
                    cx={coord.anchorX}
                    cy={coord.anchorY}
                    r={isActive ? 2.5 : 1.9}
                    fill={isDimmed ? '#94A3B8' : '#8A6D1D'}
                    fillOpacity={isActive ? 1 : isDimmed ? 0.45 : 0.72}
                  />
                </g>
              );
            })}
          </svg>

          {/* Small HTML tags "01", "02", "03" positioned via GPU-composited translate3d */}
          {SERVICE_PLATES.map((meta, idx) => {
            const coord = smoothedTagsRef.current[idx] ?? {
              anchorX: 312,
              anchorY: 108 + idx * 50,
              tagY: 108 + idx * 50,
            };
            const isActive = highlightedPlates.includes(meta.plateIndex);
            const isSelected = selectedPlate === meta.plateIndex || isActive;

            return (
              <button
                key={meta.cardIndex}
                ref={(el) => {
                  tagButtonRefs.current[idx] = el;
                }}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${meta.cardIndex} ${meta.title}: highlight plate in 3D diagram`}
                onClick={() => {
                  onUserInteract();
                  onSelectPlate(meta.plateIndex);
                }}
                onMouseEnter={() => {
                  onUserInteract();
                  onHoverPlate(meta.plateIndex);
                }}
                onMouseLeave={() => onHoverPlate(null)}
                onFocus={() => {
                  onUserInteract();
                  onHoverPlate(meta.plateIndex);
                }}
                onBlur={() => onHoverPlate(null)}
                style={{
                  right: '2px',
                  top: '0px',
                  transform: `translate3d(0, ${coord.tagY}px, 0) translateY(-50%)`,
                }}
                className={`absolute z-20 will-change-transform inline-flex items-center justify-center rounded-[4px] border px-2 py-1 text-xs font-semibold tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#0B2545] focus-visible:outline-offset-2 ${
                  isActive
                    ? 'border-[#8A6D1D] bg-[#8A6D1D] text-white shadow-sm'
                    : 'border-[#CBD5E1] bg-white/95 text-[#8A6D1D] hover:border-[#8A6D1D]'
                }`}
              >
                {meta.cardIndex}
              </button>
            );
          })}
        </>
      )}
    </div>
  );
}
