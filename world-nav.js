// MedVille World 6.0 Step 2: Lightweight Collision & Navigation Engine (Circle-vs-AABB + Slide)
// Keeps zero external physics dependencies for fast GitHub Pages & mobile performance.
(function (global) {
  function makeBox(id, cx, cz, w, d) {
    return {
      id: id || 'collider',
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2
    };
  }

  // Exact spatial colliders aligned to scene3d.js buildTown() and buildRoom()
  const ZONE_COLLIDERS = {
    town: [
      makeBox('fountain', 0, 0, 5.2, 5.2),
      makeBox('ambulance', -5.8, -6.2, 2.5, 4.4),
      makeBox('bld-er', -10.5, -8.8, 5.9, 4.7),
      makeBox('bld-lab', 0, -9.2, 5.9, 4.7),
      makeBox('bld-pharmacy', 10.5, -8.8, 5.7, 4.7),
      makeBox('bld-or', -14.4, -3.0, 4.7, 5.2),
      makeBox('bld-anesthesia', -14.4, 3.2, 4.5, 5.2),
      makeBox('bld-peds', 14.4, -3.0, 4.5, 5.1),
      makeBox('bld-obgyn', 14.4, 3.2, 4.5, 5.1),
      makeBox('bld-ward', -10.5, 8.8, 6.0, 4.7),
      makeBox('bld-cafe', 0, 9.2, 5.6, 4.5),
      makeBox('bld-academic', 10.5, 8.8, 5.9, 4.7),
      makeBox('plaza-sign', 3.2, -5.6, 2.1, 0.8),
      makeBox('bench-w', -5.4, 0, 1.0, 2.4),
      makeBox('bench-e', 5.4, 0, 1.0, 2.4)
    ],
    er: [
      makeBox('er-desk', -0.4, -4.25, 3.0, 1.1),
      makeBox('er-bed', 0, 0, 2.6, 3.7),
      makeBox('er-badge', -4.5, -1.55, 1.2, 1.0),
      makeBox('er-cart', 4.5, -2.5, 1.4, 1.0)
    ],
    ward: [
      makeBox('ward-bed', -2.2, -1.2, 2.6, 3.7)
    ],
    apartment: [
      makeBox('apt-bed', -3.0, -1.8, 2.6, 2.4),
      makeBox('apt-desk', 2.8, -2.5, 2.0, 1.2)
    ]
  };

  function getBounds(mode) {
    if (mode === 'town') return { minX: -18, maxX: 18, minZ: -14, maxZ: 14 };
    return { minX: -5.4, maxX: 5.4, minZ: -4.1, maxZ: 4.1 };
  }

  function getColliders(mode) {
    return ZONE_COLLIDERS[mode] || [];
  }

  // Push a circle (x, z, r) cleanly outside an AABB along the minimum penetration axis (enables smooth wall sliding)
  function resolveCircleBox(x, z, r, box) {
    const closestX = Math.max(box.minX, Math.min(x, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
    const dx = x - closestX;
    const dz = z - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq >= r * r) return { x, z, hit: false };

    if (distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const push = r - dist;
      return { x: x + (dx / dist) * push, z: z + (dz / dist) * push, hit: true };
    }
    // Center is inside box: push out along nearest edge
    const penL = Math.abs(x - box.minX);
    const penR = Math.abs(box.maxX - x);
    const penT = Math.abs(z - box.minZ);
    const penB = Math.abs(box.maxZ - z);
    const minPen = Math.min(penL, penR, penT, penB);
    if (minPen === penL) return { x: box.minX - r, z, hit: true };
    if (minPen === penR) return { x: box.maxX + r, z, hit: true };
    if (minPen === penT) return { x, z: box.minZ - r, hit: true };
    return { x, z: box.maxZ + r, hit: true };
  }

  function resolveMove(nextX, nextZ, mode, radius = 0.48) {
    const b = getBounds(mode);
    let x = Math.max(b.minX, Math.min(b.maxX, nextX));
    let z = Math.max(b.minZ, Math.min(b.maxZ, nextZ));
    const cols = getColliders(mode);
    let collided = false;
    // Two solver iterations keep corners clean without jitter
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < cols.length; i++) {
        const res = resolveCircleBox(x, z, radius, cols[i]);
        if (res.hit) {
          x = res.x;
          z = res.z;
          collided = true;
        }
      }
      x = Math.max(b.minX, Math.min(b.maxX, x));
      z = Math.max(b.minZ, Math.min(b.maxZ, z));
    }
    return { x, z, collided };
  }

  function isPointBlocked(x, z, mode, radius = 0.45) {
    return resolveMove(x, z, mode, radius).collided;
  }

  global.MEDVILLE_NAV = {
    makeBox,
    getBounds,
    getColliders,
    resolveMove,
    isPointBlocked,
    zoneCount: () => Object.keys(ZONE_COLLIDERS).length
  };
})(window);
