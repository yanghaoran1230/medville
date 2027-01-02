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
  },
  {
    id: 'mdl-cardiac-monitor',
    file: 'cardiac_monitor.glb',
    targetScene: 'er',
    targetObjectId: 'er-monitor',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-cardiac-monitor',
    loadingPriority: 'high',
    referenceDimensionsM: { length: 0.45, width: 1.36, height: 2.38 },
    targetBudgetMb: 0.5,
    actualSizeKb: 131,
    status: 'blender_exported'
  },
  {
    id: 'mdl-iv-stand',
    file: 'iv_stand.glb',
    targetScene: 'er',
    targetObjectId: 'er-iv',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-iv-stand',
    loadingPriority: 'medium',
    referenceDimensionsM: { length: 0.84, width: 0.84, height: 2.42 },
    targetBudgetMb: 0.5,
    actualSizeKb: 117,
    status: 'blender_exported'
  },
  {
    id: 'mdl-oxygen-tank',
    file: 'oxygen_tank.glb',
    targetScene: 'er',
    targetObjectId: 'er-oxygen',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-oxygen-tank',
    loadingPriority: 'medium',
    referenceDimensionsM: { length: 0.64, width: 0.64, height: 1.82 },
    targetBudgetMb: 0.5,
    actualSizeKb: 79,
    status: 'blender_exported'
  },
  {
    id: 'mdl-operating-table',
    file: 'operating_table.glb',
    targetScene: 'or',
    targetObjectId: 'or-table',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-operating-table',
    loadingPriority: 'medium',
    referenceDimensionsM: { length: 2.75, width: 1.9, height: 0.97 },
    targetBudgetMb: 0.5,
    actualSizeKb: 107,
    status: 'blender_exported'
  },
  {
    id: 'mdl-surgical-lamp',
    file: 'surgical_lamp.glb',
    targetScene: 'or',
    targetObjectId: 'or-lamp',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-surgical-lamp',
    loadingPriority: 'medium',
    referenceDimensionsM: { length: 2.24, width: 2.24, height: 1.6 },
    targetBudgetMb: 0.5,
    actualSizeKb: 59,
    status: 'blender_exported'
  },
  {
    id: 'mdl-coffee-machine',
    file: 'coffee_machine.glb',
    targetScene: 'cafe',
    targetObjectId: 'cf-espresso',
    category: 'interior-prop',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-coffee-machine',
    loadingPriority: 'low',
    referenceDimensionsM: { length: 1.06, width: 1.92, height: 1.75 },
    targetBudgetMb: 0.5,
    actualSizeKb: 94,
    status: 'blender_exported'
  },
  {
    id: 'mdl-instrument-cart',
    file: 'instrument_cart.glb',
    targetScene: 'or',
    targetObjectId: 'or-tray',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-instrument-cart',
    loadingPriority: 'medium',
    referenceDimensionsM: { length: 0.9, width: 1.36, height: 1.0 },
    targetBudgetMb: 0.5,
    actualSizeKb: 96,
    status: 'blender_exported'
  },
  {
    id: 'mdl-ctg-monitor',
    file: 'ctg_monitor.glb',
    targetScene: 'obgyn',
    targetObjectId: 'ob-ctg',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-ctg-monitor',
    loadingPriority: 'medium',
    referenceDimensionsM: { length: 0.44, width: 1.3, height: 2.34 },
    targetBudgetMb: 0.5,
    actualSizeKb: 127,
    status: 'blender_exported'
  },
  {
    id: 'mdl-otoscope-station',
    file: 'otoscope_station.glb',
    targetScene: 'peds',
    targetObjectId: 'pd-oto',
    category: 'medical-equipment',
    scale: 1.0,
    positionOffset: { x: 0, y: 0, z: 0 },
    rotationOffset: { x: 0, y: 0, z: 0 },
    fallbackObjectId: 'procedural-otoscope-station',
    loadingPriority: 'medium',
    referenceDimensionsM: { length: 0.94, width: 1.28, height: 1.50 },
    targetBudgetMb: 0.5,
    actualSizeKb: 70,
    status: 'blender_exported'
  },
  { id: 'mdl-blood-draw', file: 'blood_draw_station.glb', targetScene: 'lab', targetObjectId: 'lab-tubes', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-lab-tubes', loadingPriority: 'medium', actualSizeKb: 108, status: 'blender_exported' },
  { id: 'mdl-allergy-cart', file: 'allergy_cart.glb', targetScene: 'er', targetObjectId: 'er-allergy', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-er-allergy', loadingPriority: 'medium', actualSizeKb: 86, status: 'blender_exported' },
  { id: 'mdl-teddy-bench', file: 'teddy_bench.glb', targetScene: 'peds', targetObjectId: 'pd-bear', category: 'interior-prop', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-pd-bear', loadingPriority: 'low', actualSizeKb: 163, status: 'blender_exported' },
  { id: 'mdl-badge-kiosk', file: 'badge_kiosk.glb', targetScene: 'er', targetObjectId: 'er-badge', category: 'interior-prop', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-er-badge', loadingPriority: 'high', actualSizeKb: 62, status: 'blender_exported' },
  { id: 'mdl-ultrasound-cart', file: 'ultrasound_cart.glb', targetScene: 'ward', targetObjectId: 'wd-echo', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-wd-echo', loadingPriority: 'medium', actualSizeKb: 75, status: 'blender_exported' },
  { id: 'mdl-clinical-scale', file: 'clinical_scale.glb', targetScene: 'ward', targetObjectId: 'wd-scale', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-wd-scale', loadingPriority: 'medium', actualSizeKb: 39, status: 'blender_exported' },
  { id: 'mdl-doctor-avatar', file: 'doctor_avatar.glb', targetScene: 'lab', sharedScenes: ['pharmacy', 'or', 'anesthesia', 'peds'], targetObjectId: 'lab-drwu', category: 'character', scale: 1.08, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-character', loadingPriority: 'high', actualSizeKb: 288, animations: ['Idle', 'Walk', 'Talk', 'Wave', 'Listen', 'Point', 'Sit', 'Examine'], status: 'blender_rigged' },
  { id: 'mdl-nurse-avatar', file: 'nurse_avatar.glb', targetScene: 'ward', sharedScenes: ['obgyn'], targetObjectId: 'wd-nurse', category: 'character', scale: 1.08, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-character', loadingPriority: 'high', actualSizeKb: 292, animations: ['Idle', 'Walk', 'Talk', 'Wave', 'Listen', 'Point', 'Sit', 'Examine'], status: 'blender_rigged' },
  { id: 'mdl-tree-oak', file: 'tree_oak.glb', targetScene: 'town', targetObjectId: 'town-oak', category: 'exterior-prop', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-tree', loadingPriority: 'low', actualSizeKb: 42, status: 'blender_exported' },
  { id: 'mdl-anesthesia-machine', file: 'anesthesia_machine.glb', targetScene: 'anesthesia', targetObjectId: 'an-machine', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-an-machine', loadingPriority: 'high', actualSizeKb: 107, status: 'blender_exported' },
  { id: 'mdl-airway-cart', file: 'airway_cart.glb', targetScene: 'anesthesia', targetObjectId: 'an-airway', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-an-airway', loadingPriority: 'high', actualSizeKb: 112, status: 'blender_exported' },
  { id: 'mdl-academic-podium', file: 'academic_podium.glb', targetScene: 'academic', targetObjectId: 'ac-mic', category: 'interior-prop', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-ac-mic', loadingPriority: 'low', actualSizeKb: 46, status: 'blender_exported' },
  // World 5.0 Task 4: Modular Hospital Architecture Kit (Blender 4.2.9 LTS)
  { id: 'mdl-wall-module', file: 'wall_module.glb', targetScene: 'prototype', sharedScenes: ['town', 'er', 'ward'], targetObjectId: 'mod-wall-4m', category: 'architecture-module', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-wall', loadingPriority: 'high', referenceDimensionsM: { length: 4.0, width: 0.2, height: 3.4 }, targetBudgetMb: 0.04, actualSizeKb: 23, status: 'blender_exported' },
  { id: 'mdl-floor-module', file: 'floor_module.glb', targetScene: 'prototype', sharedScenes: ['town', 'er', 'ward'], targetObjectId: 'mod-floor-4m', category: 'architecture-module', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-floor', loadingPriority: 'high', referenceDimensionsM: { length: 4.0, width: 4.0, height: 0.15 }, targetBudgetMb: 0.04, actualSizeKb: 10, status: 'blender_exported' },
  { id: 'mdl-ceiling-module', file: 'ceiling_module.glb', targetScene: 'prototype', targetObjectId: 'mod-ceiling-4m', category: 'architecture-module', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-ceiling', loadingPriority: 'medium', referenceDimensionsM: { length: 4.0, width: 4.0, height: 0.12 }, targetBudgetMb: 0.04, actualSizeKb: 8, status: 'blender_exported' },
  { id: 'mdl-window-module', file: 'window_module.glb', targetScene: 'prototype', sharedScenes: ['town'], targetObjectId: 'mod-window-4m', category: 'architecture-module', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-window', loadingPriority: 'high', referenceDimensionsM: { length: 4.0, width: 0.24, height: 3.4 }, targetBudgetMb: 0.04, actualSizeKb: 36, status: 'blender_exported' },
  { id: 'mdl-door-auto', file: 'door_auto.glb', targetScene: 'prototype', sharedScenes: ['town'], targetObjectId: 'mod-door-auto', category: 'architecture-module', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-door', loadingPriority: 'high', referenceDimensionsM: { length: 2.8, width: 0.28, height: 2.6 }, targetBudgetMb: 0.18, actualSizeKb: 49, status: 'blender_exported' },
  { id: 'mdl-corridor-module', file: 'corridor_module.glb', targetScene: 'prototype', targetObjectId: 'mod-corridor-4m', category: 'architecture-module', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-corridor', loadingPriority: 'high', referenceDimensionsM: { length: 4.0, width: 3.2, height: 3.4 }, targetBudgetMb: 0.18, actualSizeKb: 35, status: 'blender_exported' },
  { id: 'mdl-hospital-entrance', file: 'hospital_entrance.glb', targetScene: 'prototype', sharedScenes: ['town'], targetObjectId: 'bld-hospital-entrance', category: 'architecture-building', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-entrance', loadingPriority: 'high', referenceDimensionsM: { length: 6.48, width: 4.2, height: 4.64 }, targetBudgetMb: 0.18, actualSizeKb: 55, status: 'blender_exported' },
  { id: 'mdl-reception-desk', file: 'reception_desk.glb', targetScene: 'prototype', sharedScenes: ['er'], targetObjectId: 'prop-reception-desk', category: 'interior-prop', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-reception', loadingPriority: 'high', referenceDimensionsM: { length: 3.24, width: 0.94, height: 1.48 }, targetBudgetMb: 0.16, actualSizeKb: 61, status: 'blender_exported' },
  { id: 'mdl-hospital-sign', file: 'hospital_sign.glb', targetScene: 'prototype', sharedScenes: ['town'], targetObjectId: 'env-hospital-sign', category: 'exterior-prop', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-sign', loadingPriority: 'medium', referenceDimensionsM: { length: 2.2, width: 0.56, height: 2.65 }, targetBudgetMb: 0.16, actualSizeKb: 29, status: 'blender_exported' },
  { id: 'mdl-study-desk', file: 'study_desk.glb', targetScene: 'apartment', targetObjectId: 'apt-desk', category: 'interior-prop', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-apt-desk', loadingPriority: 'high', actualSizeKb: 99, status: 'blender_exported' },
  { id: 'mdl-apartment-bed', file: 'apartment_bed.glb', targetScene: 'apartment', targetObjectId: 'apt-bed', category: 'interior-prop', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-apt-bed', loadingPriority: 'high', actualSizeKb: 54, status: 'blender_exported' },
  // Round 02 Photorealistic ER Bay 3 Hero Assets (dual-reviewed: Photorealism 62/100, Arch 70/100, 0 P0 blockers)
  { id: 'mdl-er-stretcher-r2', file: 'er_stretcher_r2.glb', targetScene: 'er', targetObjectId: 'er-stretcher-r2', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-hospital-bed', loadingPriority: 'high', actualSizeKb: 124, status: 'blender_exported' },
  { id: 'mdl-er-monitor-r2', file: 'er_monitor_r2.glb', targetScene: 'er', targetObjectId: 'er-monitor-r2', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-cardiac-monitor', loadingPriority: 'high', actualSizeKb: 61, status: 'blender_exported' },
  { id: 'mdl-er-cart-r2', file: 'er_cart_r2.glb', targetScene: 'er', targetObjectId: 'er-cart-r2', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-allergy-cart', loadingPriority: 'medium', actualSizeKb: 31, status: 'blender_exported' },
  { id: 'mdl-nurse-station-r2', file: 'nurse_station_r2.glb', targetScene: 'corridor', targetObjectId: 'nurse-station-r2', category: 'interior-millwork', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-reception-desk', loadingPriority: 'medium', actualSizeKb: 589, status: 'blender_exported' },
  { id: 'mdl-pharmacy-island-r2', file: 'pharmacy_island_r2.glb', targetScene: 'pharmacy', targetObjectId: 'pharmacy-island-r2', category: 'interior-millwork', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-pharmacy-counter', loadingPriority: 'medium', actualSizeKb: 304, status: 'blender_exported' },
  { id: 'mdl-or-table-r1', file: 'or_table_r1.glb', targetScene: 'or', targetObjectId: 'or-table-r1', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-operating-table', loadingPriority: 'high', actualSizeKb: 71, status: 'blender_exported' },
  { id: 'mdl-apt-sofa-r1', file: 'apt_sofa_r1.glb', targetScene: 'apartment', targetObjectId: 'apt-sofa-r1', category: 'furniture', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-sofa', loadingPriority: 'medium', actualSizeKb: 311, status: 'blender_exported' },
  { id: 'mdl-anesthesia-machine-r1', file: 'anesthesia_machine_r1.glb', targetScene: 'anesthesia', targetObjectId: 'an-machine', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-an-machine', loadingPriority: 'high', actualSizeKb: 223, status: 'blender_exported' },
  { id: 'mdl-airway-cart-r1', file: 'airway_cart_r1.glb', targetScene: 'anesthesia', targetObjectId: 'an-airway', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-an-airway', loadingPriority: 'high', actualSizeKb: 133, status: 'blender_exported' },
  { id: 'mdl-ultrasound-cart-r1', file: 'ultrasound_cart_r1.glb', targetScene: 'ward', sharedScenes: ['obgyn'], targetObjectId: 'wd-echo', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-wd-echo', loadingPriority: 'medium', actualSizeKb: 218, status: 'blender_exported' },
  { id: 'mdl-ctg-monitor-r1', file: 'ctg_monitor_r1.glb', targetScene: 'obgyn', targetObjectId: 'ob-ctg', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-ctg-monitor', loadingPriority: 'medium', actualSizeKb: 170, status: 'blender_exported' },
  { id: 'mdl-clinical-scale-r1', file: 'clinical_scale_r1.glb', targetScene: 'ward', sharedScenes: ['peds'], targetObjectId: 'wd-scale', category: 'medical-equipment', scale: 1.0, positionOffset: { x: 0, y: 0, z: 0 }, rotationOffset: { x: 0, y: 0, z: 0 }, fallbackObjectId: 'procedural-wd-scale', loadingPriority: 'medium', actualSizeKb: 51, status: 'blender_exported' }
];

// World 5.0 Task 2: Unified runtime manifest lookup API (single source of truth)
(function (global) {
  const list = global.MEDVILLE_MODEL_MANIFEST || [];
  const byId = {};
  const byFile = {};
  const byObjectId = {};
  list.forEach((m) => {
    if (!m || !m.id) return;
    byId[m.id] = m;
    if (m.file) byFile[m.file] = m;
    if (m.targetObjectId) byObjectId[m.targetObjectId] = m;
  });

  global.MEDVILLE_MODEL_REGISTRY = {
    listAll: () => list.slice(),
    getById: (id) => byId[id] || null,
    getByFile: (file) => byFile[file] || null,
    getByObjectId: (objId) => byObjectId[objId] || null,
    getForScene: (sceneId) => list.filter((m) => m.targetScene === sceneId || (Array.isArray(m.sharedScenes) && m.sharedScenes.includes(sceneId))),
    count: () => list.length
  };
})(window);
