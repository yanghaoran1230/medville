// MedVille World 6.0 Step 4: DoorPortal & Zone Transition Registry
// Enables walk-through transitions between connected zones while keeping 2D map fast-travel intact.
(function (global) {
  const DOOR_PORTALS = [
    // Outdoor Medical Campus Plaza -> Interiors
    { id: 'portal-town-main-er', from: 'town', to: 'er', x: 0, z: -6.2, radius: 1.45, label: '进入急诊大厅 · Enter ER' },
    { id: 'portal-town-er', from: 'town', to: 'er', x: -10.5, z: -6.2, radius: 1.5, label: '进入急诊科 · Enter ER' },
    { id: 'portal-town-pharmacy', from: 'town', to: 'pharmacy', x: 10.5, z: -6.2, radius: 1.5, label: '进入药房 · Enter Pharmacy' },
    { id: 'portal-town-cafe', from: 'town', to: 'cafe', x: 0, z: 6.4, radius: 1.5, label: '进入咖啡厅 · Enter Cafe' },
    { id: 'portal-town-ward', from: 'town', to: 'ward', x: -10.5, z: 6.2, radius: 1.5, label: '进入住院病房 · Enter Ward' },
    { id: 'portal-town-apartment', from: 'town', to: 'apartment', x: 5.8, z: 6.2, radius: 1.5, label: '回到学生公寓 · Student Apartment' },
    // ER Interior -> Plaza / East Corridor -> Ward
    { id: 'portal-er-exit', from: 'er', to: 'town', x: -5.2, z: -2.9, radius: 1.25, label: '出门回广场 · Exit to Plaza' },
    { id: 'portal-er-ward', from: 'er', to: 'ward', x: 5.2, z: -0.6, radius: 1.35, label: '穿过病房走廊 · Ward Corridor' },
    // Ward Interior -> Plaza
    { id: 'portal-ward-exit', from: 'ward', to: 'town', x: -5.2, z: -2.9, radius: 1.25, label: '出门回广场 · Exit to Plaza' },
    // Student Apartment -> Plaza
    { id: 'portal-apt-exit', from: 'apartment', to: 'town', x: -5.2, z: -2.9, radius: 1.25, label: '出门去医院 · Go to Plaza' }
  ];

  function getPortalsForZone(zoneId) {
    return DOOR_PORTALS.filter((p) => p.from === zoneId);
  }

  function checkPortal(zoneId, x, z) {
    const list = getPortalsForZone(zoneId);
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const dx = x - p.x;
      const dz = z - p.z;
      if (dx * dx + dz * dz <= p.radius * p.radius) return p;
    }
    return null;
  }

  global.MEDVILLE_ZONES = {
    listPortals: () => DOOR_PORTALS.slice(),
    getPortalsForZone,
    checkPortal,
    count: () => DOOR_PORTALS.length
  };
})(window);
