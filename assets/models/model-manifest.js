// MedVille World 3.0 — Phase 4.6 Task 5: 3D GLB Asset Registry (Pilot Assets)
// Actual .glb files are produced separately in Blender and placed in assets/models/.
// While status === 'pending_blender_asset' or a file is missing, scene3d.js safely falls back to procedural geometry.

window.MEDVILLE_MODEL_MANIFEST = [
  {
    id: 'mdl-ambulance',
    file: 'ambulance.glb',
    targetScene: 'town',
    targetObjectId: 'town-ambulance',
    category: 'exterior-vehicle',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-ambulance',
    loadingPriority: 'high',
    referenceDimensionsM: { length: 5.8, width: 2.2, height: 2.6 },
    targetBudgetMb: 1.5,
    actualSizeKb: 234,
    status: 'blender_exported'
  },
  {
    id: 'mdl-hospital-bed',
    file: 'hospital_bed.glb',
    targetScene: 'er',
    sharedScenes: ['ward'],
    targetObjectId: 'er-patient',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-hospital-bed',
    loadingPriority: 'high',
    referenceDimensionsM: { length: 2.1, width: 1.0, height: 1.0 },
    targetBudgetMb: 1.0,
    actualSizeKb: 157,
    status: 'blender_exported'
  },
  {
    id: 'mdl-ct-scanner',
    file: 'ct_scanner.glb',
    targetScene: 'lab',
    targetObjectId: 'lab-ct',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-ct-scanner',
    loadingPriority: 'medium',
    referenceDimensionsM: { length: 2.8, width: 2.2, height: 2.1 },
    targetBudgetMb: 1.5,
    actualSizeKb: 213,
    status: 'blender_exported'
  }
];
