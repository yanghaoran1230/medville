// MedVille World 6.0 — Auto-Generated Asset & Feature Inventory
// Run via: node generate-inventory.js
// Generates docs/PROJECT_INVENTORY.json directly from live disk files & JS data globals.
// IMPORTANT: Counts reflect structural/asset existence, NOT formal medical approval.

const fs = require('fs');
const path = require('path');

global.window = global;
const root = __dirname;

const load = (rel) => eval(fs.readFileSync(path.join(root, rel), 'utf8'));

eval(fs.readFileSync(path.join(root, 'data.js'), 'utf8') + '; global.MEDVILLE_DATA = MEDVILLE_DATA;');
eval(fs.readFileSync(path.join(root, 'audioManifest.js'), 'utf8') + '; global.MEDVILLE_AUDIO = MEDVILLE_AUDIO;');
load('medverse-data.js');
load('medical-taxonomy.js');
load('vocabulary-data.js');
for (let i = 1; i <= 11; i++) {
  load(`vocabulary-batch-${String(i).padStart(2, '0')}.js`);
}
load('vocabulary-sources.js');
load('basic-lexicon.js');
load('medical-roots-data.js');
load('medical-reading-data.js');
load('clinical-communication-data.js');
load('clinical-rotations-data.js');
load('medville-world-data.js');
load('medville-world-content.js');
load('world-nav.js');
load('world-zones.js');
load('assets/models/model-manifest.js');

const glbDir = path.join(root, 'assets/models');
const glbFiles = fs.readdirSync(glbDir).filter((f) => f.endsWith('.glb')).sort();
const glbTotalBytes = glbFiles.reduce((s, f) => s + fs.statSync(path.join(glbDir, f)).size, 0);

const audioDir = path.join(root, 'assets/audio');
const mp3Files = fs.readdirSync(audioDir).filter((f) => f.endsWith('.mp3')).sort();
const mp3TotalBytes = mp3Files.reduce((s, f) => s + fs.statSync(path.join(audioDir, f)).size, 0);

const manifestModels = Array.isArray(global.MEDVILLE_MODEL_MANIFEST) ? global.MEDVILLE_MODEL_MANIFEST : [];
const audioMap = global.MEDVILLE_AUDIO || {};
const audioManifestCount = Object.keys(audioMap).length;
const vocabEntries = global.MEDVILLE_VOCAB_DB?.entries || [];
const basicCount = typeof global.MEDVILLE_BASIC_LEXICON?.count === 'function' ? global.MEDVILLE_BASIC_LEXICON.count() : 0;

const reviewCounts = { draft: 0, language_reviewed: 0, medical_reviewed: 0, approved: 0 };
vocabEntries.forEach((e) => {
  const rs = e.reviewStatus || 'draft';
  reviewCounts[rs] = (reviewCounts[rs] || 0) + 1;
});

const legacyRooms = global.MEDVILLE_DATA?.rooms || {};
const roomNames = Object.keys(legacyRooms);
const roomObjectCounts = {};
let totalRoomObjects = 0;
roomNames.forEach((r) => {
  const count = (legacyRooms[r].items || []).length;
  roomObjectCounts[r] = count;
  totalRoomObjects += count;
});

const world = global.MEDVILLE_WORLD || {};
const allEncounters = [];
if (world.erEncounter) allEncounters.push(world.erEncounter);
if (world.npcEncounters) Object.values(world.npcEncounters).forEach((e) => { if (e) allEncounters.push(e); });
const totalEncounterStages = allEncounters.reduce((s, e) => s + ((e.stages || []).length), 0);

const allZoneIds = ['town', ...roomNames];
const navColliders = global.MEDVILLE_NAV?.getColliders
  ? allZoneIds.filter((z) => (global.MEDVILLE_NAV.getColliders(z) || []).length > 0)
  : [];
const zonePortals = typeof global.MEDVILLE_ZONES?.listPortals === 'function' ? global.MEDVILLE_ZONES.listPortals() : [];
const worldContentStats = typeof global.MEDVILLE_WORLD_CONTENT?.getStats === 'function' ? global.MEDVILLE_WORLD_CONTENT.getStats() : {};

const inventory = {
  generatedAt: new Date().toISOString(),
  models: {
    glbFilesOnDisk: glbFiles.length,
    manifestEntries: manifestModels.length,
    totalMb: Number((glbTotalBytes / 1024 / 1024).toFixed(2))
  },
  audio: {
    mp3FilesOnDisk: mp3Files.length,
    manifestEntries: audioManifestCount,
    totalMb: Number((mp3TotalBytes / 1024 / 1024).toFixed(2)),
    vocabMissingDirectMp3: vocabEntries.filter((e) => !audioMap[e.word.trim().toLowerCase()]).length
  },
  vocabulary: {
    medicalTerms: vocabEntries.length,
    basicLexiconTerms: basicCount,
    combinedTotal: vocabEntries.length + basicCount,
    reviewStatus: reviewCounts
  },
  world: {
    campusLocations: (world.campusLocations || []).length,
    rooms: roomNames.length,
    roomObjectCounts,
    totalRoomObjects,
    npcProfiles: Object.keys(world.npcProfiles || {}).length,
    encounters: allEncounters.length,
    encounterStages: totalEncounterStages,
    colliderCoveredRooms: navColliders,
    colliderMissingRooms: allZoneIds.filter((r) => !navColliders.includes(r)),
    portals: zonePortals.length,
    worldContentLinks: worldContentStats
  },
  curriculum: {
    courseUnits: (global.MEDVERSE_DATA?.courses || []).length,
    gradedReadings: (global.MEDVILLE_READINGS || []).length,
    classicReadings: (global.MEDVERSE_DATA?.readings || []).length,
    commScenarios: (global.MEDVILLE_COMM_SCENARIOS || []).length,
    clinicalRotations: (global.MEDVILLE_ROTATIONS || []).length,
    wordRoots: (global.MEDVILLE_ROOTS_DATA?.roots || []).length,
    rootExercises: (global.MEDVILLE_ROOTS_DATA?.exercises || []).length,
    simCases: (global.MEDVERSE_DATA?.simulations || []).length,
    anatomySystems: (global.MEDVERSE_DATA?.anatomySystems || []).length,
    anatomyOrgans: (global.MEDVERSE_DATA?.organs || []).length,
    anatomyQuizQuestions: (global.MEDVERSE_DATA?.anatomyQuiz || []).length
  },
  note: 'Auto-generated from live repository state. Structural counts do not imply formal clinical review or approval.'
};

const outPath = path.join(root, 'docs', 'PROJECT_INVENTORY.json');
fs.writeFileSync(outPath, JSON.stringify(inventory, null, 2) + '\n', 'utf8');
console.log('=== MedVille Auto-Generated Project Inventory ===');
console.log(`GLB: ${inventory.models.glbFilesOnDisk} files (${inventory.models.manifestEntries} manifest, ${inventory.models.totalMb} MB)`);
console.log(`Audio: ${inventory.audio.mp3FilesOnDisk} MP3s (${inventory.audio.manifestEntries} manifest, ${inventory.audio.totalMb} MB, vocab missing: ${inventory.audio.vocabMissingDirectMp3})`);
console.log(`Vocab: ${inventory.vocabulary.medicalTerms} medical + ${inventory.vocabulary.basicLexiconTerms} basic = ${inventory.vocabulary.combinedTotal} | Review:`, inventory.vocabulary.reviewStatus);
console.log(`World: ${inventory.world.rooms} rooms (${inventory.world.totalRoomObjects} items) | ${inventory.world.npcProfiles} NPCs | ${inventory.world.encounters} encounters (${inventory.world.encounterStages} stages) | ${inventory.world.portals} portals`);
console.log(`Colliders covered (${inventory.world.colliderCoveredRooms.length}): ${inventory.world.colliderCoveredRooms.join(', ')}`);
console.log(`Colliders missing (${inventory.world.colliderMissingRooms.length}): ${inventory.world.colliderMissingRooms.join(', ')}`);
console.log(`Curriculum: ${inventory.curriculum.courseUnits} units | ${inventory.curriculum.gradedReadings}+${inventory.curriculum.classicReadings} readings | ${inventory.curriculum.commScenarios} comms | ${inventory.curriculum.clinicalRotations} rotations | ${inventory.curriculum.simCases} sims`);
console.log(`Wrote ${outPath}`);
