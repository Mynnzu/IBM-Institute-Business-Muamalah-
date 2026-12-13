import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_DRAG_YAW_RAD,
  MAX_INTERACTIVE_PITCH_RAD,
  PLATE_LAYER_SPECS,
  clampDragYaw,
  clampLabelToBox,
  clampPitchTilt,
  computeActiveAxisSpan,
  computeCameraTarget,
  computePlateTargetY,
  createEightPointStarVertices,
  createOctagonVertices,
  findScrollCenteredCardIndex,
  resolvePlateTagPositions,
  stepInertialRotation,
  stepSpringScalar,
  stepTraceProgress,
} from './starStackGeometry';

test('createEightPointStarVertices forms an exact 16-point Rub el Hizb star motif', () => {
  const pts = createEightPointStarVertices(1.0);
  assert.equal(pts.length, 16);

  // Outer tip at angle 0 (index 0) should be at radius sqrt(2)
  assert.ok(Math.abs(pts[0].x - Math.SQRT2) < 1e-6);
  assert.ok(Math.abs(pts[0].y) < 1e-6);

  // Notch at 22.5 deg (index 1) has smaller radius than adjacent tips
  const tipR = Math.hypot(pts[0].x, pts[0].y);
  const notchR = Math.hypot(pts[1].x, pts[1].y);
  assert.ok(notchR < tipR);
  assert.ok(Math.abs(notchR - Math.sqrt(4 - 2 * Math.SQRT2)) < 1e-6);
});

test('PLATE_LAYER_SPECS forms a stepped architectural pyramid with top aperture and bottom plinth', () => {
  assert.equal(PLATE_LAYER_SPECS.length, 3);
  assert.ok(PLATE_LAYER_SPECS[0].halfSide < PLATE_LAYER_SPECS[1].halfSide);
  assert.ok(PLATE_LAYER_SPECS[1].halfSide < PLATE_LAYER_SPECS[2].halfSide);
  assert.ok(PLATE_LAYER_SPECS[0].innerHoleRadius !== null && PLATE_LAYER_SPECS[0].innerHoleRadius > 0);
  assert.equal(PLATE_LAYER_SPECS[1].innerHoleRadius, null);
  assert.ok(
    PLATE_LAYER_SPECS[2].plinthHalfSide !== null &&
      PLATE_LAYER_SPECS[2].plinthHalfSide > PLATE_LAYER_SPECS[2].halfSide
  );
  assert.ok(PLATE_LAYER_SPECS[0].anchorRadius < PLATE_LAYER_SPECS[1].anchorRadius);
  assert.ok(PLATE_LAYER_SPECS[1].anchorRadius < PLATE_LAYER_SPECS[2].anchorRadius);
});

test('createOctagonVertices produces 8 equidistant vertices and reverses winding for holes', () => {
  const ccw = createOctagonVertices(0.3, false);
  const cw = createOctagonVertices(0.3, true);
  assert.equal(ccw.length, 8);
  assert.equal(cw.length, 8);
  for (const p of ccw) {
    assert.ok(Math.abs(Math.hypot(p.x, p.y) - 0.3) < 1e-6);
  }
  // Signed area should be positive for CCW and negative for CW
  const signedArea = (pts: Array<{ x: number; y: number }>) =>
    pts.reduce((acc, p, i) => {
      const next = pts[(i + 1) % pts.length];
      return acc + (p.x * next.y - next.x * p.y);
    }, 0) / 2;
  assert.ok(signedArea(ccw) > 0);
  assert.ok(signedArea(cw) < 0);
});

test('computeActiveAxisSpan connects multi-plate audience pairs and collars single selections', () => {
  const ys = computePlateTargetY([0, 2]);
  const idleSpan = computeActiveAxisSpan([], ys);
  assert.equal(idleSpan.active, false);

  const pairSpan = computeActiveAxisSpan([0, 2], ys);
  assert.equal(pairSpan.active, true);
  assert.equal(pairSpan.isMultiLink, true);
  assert.ok(Math.abs(pairSpan.maxY - ys[0]) < 1e-6);
  assert.ok(Math.abs(pairSpan.minY - ys[2]) < 1e-6);
  assert.ok(pairSpan.length > 0.8);

  const singleSpan = computeActiveAxisSpan([1], computePlateTargetY(1));
  assert.equal(singleSpan.active, true);
  assert.equal(singleSpan.isMultiLink, false);
  assert.ok(singleSpan.length > 0.2);
});

test('computeCameraTarget tilts higher and slightly closer when a plate is highlighted', () => {
  const rest = computeCameraTarget(false, false);
  const active = computeCameraTarget(true, false);
  assert.ok(active.y > rest.y);
  assert.ok(active.z < rest.z);
  const compact = computeCameraTarget(false, true);
  assert.ok(compact.z > rest.z);
});

test('computePlateTargetY lifts single or multi-plate selections without overlapping adjacent plates', () => {
  const rest = computePlateTargetY(null);
  assert.ok(rest[0] > rest[1] && rest[1] > rest[2]);

  const plateThickness = 0.15;
  for (const active of [0, 1, 2] as const) {
    const ys = computePlateTargetY(active);
    assert.ok(ys[0] - ys[1] >= plateThickness + 0.14);
    assert.ok(ys[1] - ys[2] >= plateThickness + 0.14);
    assert.ok(ys[active] > rest[active]);
  }

  const corpYs = computePlateTargetY([0, 2]);
  assert.ok(corpYs[0] > rest[0]);
  assert.ok(corpYs[2] > rest[2]);
  assert.ok(corpYs[0] - corpYs[1] >= plateThickness + 0.14);
  assert.ok(corpYs[1] - corpYs[2] >= plateThickness + 0.14);
});

test('findScrollCenteredCardIndex picks the card crossing screen middle and clears outside bounds', () => {
  const cards = [
    { index: 0 as const, top: 100, bottom: 320 },
    { index: 1 as const, top: 344, bottom: 564 },
    { index: 2 as const, top: 588, bottom: 808 },
  ];
  assert.equal(findScrollCenteredCardIndex(cards, 900), 1); // midY = 450
  assert.equal(
    findScrollCenteredCardIndex(
      cards.map((c) => ({ ...c, top: c.top + 600, bottom: c.bottom + 600 })),
      900
    ),
    null
  );
});

test('stepTraceProgress advances over ~0.8s and snaps immediately when instant is true', () => {
  const half = stepTraceProgress(0, true, 0.4, false, 0.8);
  assert.ok(Math.abs(half - 0.5) < 1e-6);
  assert.equal(stepTraceProgress(half, true, 0.5, false, 0.8), 1);
  assert.equal(stepTraceProgress(0, true, 0.016, true, 0.8), 1);
  assert.equal(stepTraceProgress(0.7, false, 0.016, true, 0.8), 0);
});

test('clampDragYaw limits horizontal rotation cleanly within +-30 degrees', () => {
  assert.equal(clampDragYaw(0), 0);
  assert.equal(clampDragYaw(1.5), MAX_DRAG_YAW_RAD);
  assert.equal(clampDragYaw(-1.5), -MAX_DRAG_YAW_RAD);
  assert.ok(Math.abs(MAX_DRAG_YAW_RAD - Math.PI / 6) < 1e-6);
});

test('clampLabelToBox keeps projected HTML labels cleanly inside the 3D viewport box', () => {
  const clamped = clampLabelToBox(420, -10, 380, 285);
  assert.ok(clamped.left < 380);
  assert.ok(clamped.top > 0);
});

test('resolvePlateTagPositions separates compressed plate anchors without overlap', () => {
  const resolved = resolvePlateTagPositions(
    [
      { x: 280, y: 120 },
      { x: 280, y: 126 },
      { x: 280, y: 132 },
    ],
    285,
    34,
    22
  );
  assert.equal(resolved.length, 3);
  assert.ok(resolved[1].tagY - resolved[0].tagY >= 34);
  assert.ok(resolved[2].tagY - resolved[1].tagY >= 34);
  assert.ok(resolved[0].tagY >= 22 && resolved[2].tagY <= 285 - 22);
});

test('stepSpringScalar glides smoothly to target without diverging across varied frame rates', () => {
  let state = { value: 0, velocity: 0 };
  for (let i = 0; i < 120; i += 1) {
    state = stepSpringScalar(state.value, state.velocity, 0.64, 130, 19, 1 / 60);
  }
  assert.ok(Math.abs(state.value - 0.64) < 0.002);
  assert.ok(Math.abs(state.velocity) < 0.01);

  // Zero delta returns unchanged state
  const unchanged = stepSpringScalar(0.2, 0.5, 0.64, 130, 19, 0);
  assert.equal(unchanged.value, 0.2);
  assert.equal(unchanged.velocity, 0.5);
});

test('stepInertialRotation tracks drag velocity and smoothly coasts back to calm idle speed without snapping back', () => {
  const dragged = stepInertialRotation(0.2, 0.28, true, 0.08, 0.28, 0.016);
  assert.ok(dragged.yaw > 0.25);
  assert.ok(dragged.angularVelocity > 0.5);

  // After release, yaw continues forward with momentum rather than snapping backward
  const coast1 = stepInertialRotation(dragged.yaw, dragged.angularVelocity, false, 0, 0.28, 0.016);
  assert.ok(coast1.yaw > dragged.yaw);
  assert.ok(coast1.angularVelocity < dragged.angularVelocity);

  // After several seconds of coasting, velocity settles smoothly to idleSpeed
  let state = coast1;
  for (let i = 0; i < 180; i += 1) {
    state = stepInertialRotation(state.yaw, state.angularVelocity, false, 0, 0.28, 1 / 60);
  }
  assert.ok(Math.abs(state.angularVelocity - 0.28) < 0.02);
});

test('clampPitchTilt constrains interactive pitch within comfortable viewing range', () => {
  assert.equal(clampPitchTilt(0), 0);
  assert.equal(clampPitchTilt(1.0), MAX_INTERACTIVE_PITCH_RAD);
  assert.equal(clampPitchTilt(-1.0), -MAX_INTERACTIVE_PITCH_RAD);
});

