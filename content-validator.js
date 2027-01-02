// MedVille World 3.0 — Phase 3.5 Task 4: Full Multi-Domain Content Validator
// Run via: node content-validator.js
// IMPORTANT: Structural validation passing (Errors: 0) does NOT mean medical content is Approved.

const fs = require('fs');
const path = require('path');

global.window = global;
const root = __dirname;
eval(fs.readFileSync(path.join(root, 'data.js'), 'utf8') + '; global.MEDVILLE_DATA = MEDVILLE_DATA;');
eval(fs.readFileSync(path.join(root, 'medverse-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'medical-taxonomy.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-01.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-02.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-03.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-04.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-05.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-06.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-07.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-08.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-09.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-10.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-11.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-sources.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'medical-roots-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'medical-reading-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'clinical-communication-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'clinical-rotations-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'medville-world-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'medville-world-content.js'), 'utf8'));

const tax = global.MEDVILLE_TAXONOMY;
const db = global.MEDVILLE_VOCAB_DB;
const rootsData = global.MEDVILLE_ROOTS_DATA;
const readings = global.MEDVILLE_READINGS;
const comms = global.MEDVILLE_COMM_SCENARIOS;
const legacy = global.MEDVILLE_DATA;
const world = global.MEDVILLE_WORLD;

const validCats = new Set(tax.categories.map((c) => c.id));
const validDiffs = new Set(tax.difficulties);
const validStatuses = new Set(tax.reviewStatuses);
const allRoomItemIds = new Set(Object.values(legacy.rooms).flatMap((r) => r.items.map((i) => i.id)));

const errors = [];
const warnings = [];
const reviewCounts = { draft: 0, language_reviewed: 0, medical_reviewed: 0, approved: 0 };

// 1. Vocabulary DB
const seenVocabIds = new Set();
db.entries.forEach((e, i) => {
  const tag = `[VOCAB #${i} ${e.id || 'NO_ID'}]`;
  if (!e.id || !/^med-[a-z0-9-]+$/.test(e.id)) errors.push(`${tag} invalid ID format`);
  if (seenVocabIds.has(e.id)) errors.push(`${tag} duplicate ID`);
  seenVocabIds.add(e.id);
  if (!e.word || !e.word.trim()) errors.push(`${tag} empty word`);
  if (!Array.isArray(e.meanings) || !e.meanings.length || !e.meanings[0].chinese || !e.meanings[0].definition) {
    errors.push(`${tag} missing chinese or definition`);
  }
  if (!Array.isArray(e.category) || e.category.length === 0) errors.push(`${tag} empty category`);
  else e.category.forEach((c) => { if (!validCats.has(c)) errors.push(`${tag} invalid category "${c}"`); });
  if (!validDiffs.has(e.difficulty)) errors.push(`${tag} invalid difficulty "${e.difficulty}"`);
  const rs = e.reviewStatus || 'draft';
  if (!validStatuses.has(rs)) errors.push(`${tag} invalid reviewStatus "${rs}"`);
  else reviewCounts[rs] = (reviewCounts[rs] || 0) + 1;
  if (!e.source || e.source.length === 0) warnings.push(`${tag} source pending review`);
  (e.relatedWords || []).forEach((rid) => { if (!db.byId[rid]) warnings.push(`${tag} unresolved relatedWord "${rid}"`); });
});

// 2. Medical Roots & Exercises
const seenRootIds = new Set();
rootsData.roots.forEach((r) => {
  if (seenRootIds.has(r.id)) errors.push(`[ROOT ${r.id}] duplicate ID`);
  seenRootIds.add(r.id);
  (r.linkedVocabIds || []).forEach((vid) => { if (!db.byId[vid]) errors.push(`[ROOT ${r.id}] missing vocab ref "${vid}"`); });
});
rootsData.exercises.forEach((ex, i) => {
  if (!seenRootIds.has(ex.rootId)) errors.push(`[ROOT_EX #${i}] missing rootId "${ex.rootId}"`);
  if (ex.ans < 0 || ex.ans >= ex.opts.length) errors.push(`[ROOT_EX #${i}] invalid ans index`);
});

// 3. Graded Readings
const seenReadIds = new Set();
readings.forEach((rd) => {
  if (seenReadIds.has(rd.id)) errors.push(`[READING ${rd.id}] duplicate ID`);
  seenReadIds.add(rd.id);
  (rd.keyVocabIds || []).forEach((vid) => { if (!db.byId[vid]) errors.push(`[READING ${rd.id}] missing vocab ref "${vid}"`); });
  if (rd.ans < 0 || rd.ans >= rd.opts.length) errors.push(`[READING ${rd.id}] invalid ans index`);
});

// 4. Clinical Communication, Role Play & NPC Cross-Refs
const seenCommIds = new Set();
comms.forEach((c) => {
  if (seenCommIds.has(c.id)) errors.push(`[COMM ${c.id}] duplicate ID`);
  seenCommIds.add(c.id);
  if (!allRoomItemIds.has(c.npcId)) errors.push(`[COMM ${c.id}] missing npcId "${c.npcId}"`);
  (c.keyVocabIds || []).forEach((vid) => { if (!db.byId[vid]) errors.push(`[COMM ${c.id}] missing vocab ref "${vid}"`); });
  if (!c.practice || c.practice.ans < 0 || c.practice.ans >= c.practice.opts.length) errors.push(`[COMM ${c.id}] invalid ans index`);
  if (!c.roleplay) {
    errors.push(`[COMM ${c.id}] missing roleplay definition`);
  } else {
    if (!c.roleplay.npcPrompt || !c.roleplay.task || !c.roleplay.modelReply || !c.roleplay.npcFollowup) {
      errors.push(`[COMM ${c.id}] incomplete roleplay text fields`);
    }
    if (!Array.isArray(c.roleplay.keywords) || c.roleplay.keywords.length === 0) {
      errors.push(`[COMM ${c.id}] empty roleplay keywords`);
    }
  }
});

Object.keys(world.npcProfiles).forEach((id) => {
  if (!allRoomItemIds.has(id)) errors.push(`[NPC_PROFILE ${id}] missing in data.js rooms`);
});

// 5. Academy Courses (12 Units)
const courses = Array.isArray(global.MEDVERSE_DATA.courses) ? global.MEDVERSE_DATA.courses : [];
const validRooms = new Set(['town', ...Object.keys(legacy.rooms)]);
const seenCourseIds = new Set();
courses.forEach((u, i) => {
  if (!u.id || seenCourseIds.has(u.id)) errors.push(`[COURSE #${i} ${u.id || 'NO_ID'}] missing or duplicate ID`);
  seenCourseIds.add(u.id);
  if (!u.title) errors.push(`[COURSE ${u.id}] missing title`);
  if (u.scene && !validRooms.has(u.scene)) warnings.push(`[COURSE ${u.id}] unmapped scene "${u.scene}"`);
});

// 6. Clinical Cases / Simulations
const simCases = Array.isArray(global.MEDVERSE_DATA.simulations) ? global.MEDVERSE_DATA.simulations : [];
const seenCaseIds = new Set();
simCases.forEach((sc, i) => {
  if (!sc.id || seenCaseIds.has(sc.id)) errors.push(`[SIM #${i} ${sc.id || 'NO_ID'}] missing or duplicate ID`);
  seenCaseIds.add(sc.id);
  if (!Array.isArray(sc.stages) || sc.stages.length === 0) errors.push(`[SIM ${sc.id}] missing stages`);
});

// 7. All 9 Clinical Encounters (ER + 8 Department NPC Encounters)
const allEncounters = [];
if (world.erEncounter) allEncounters.push(world.erEncounter);
if (world.npcEncounters) Object.values(world.npcEncounters).forEach((e) => { if (e) allEncounters.push(e); });
const seenStageIds = new Set();
const seenEncNpcs = new Set();
allEncounters.forEach((enc) => {
  const tag = `[ENCOUNTER ${enc.npcId || 'NO_NPC'}]`;
  if (!enc.npcId || !allRoomItemIds.has(enc.npcId)) errors.push(`${tag} npcId missing in data.js rooms`);
  if (seenEncNpcs.has(enc.npcId)) errors.push(`${tag} duplicate encounter for npcId`);
  seenEncNpcs.add(enc.npcId);
  if (enc.nextRoom && !validRooms.has(enc.nextRoom)) errors.push(`${tag} invalid nextRoom "${enc.nextRoom}"`);
  if (!Array.isArray(enc.stages) || enc.stages.length === 0) errors.push(`${tag} empty stages`);
  else {
    enc.stages.forEach((st) => {
      if (!st.id || seenStageIds.has(st.id)) errors.push(`${tag} missing or duplicate stage ID "${st.id}"`);
      seenStageIds.add(st.id);
      if (!st.patientLine || !st.prompt) errors.push(`${tag} stage "${st.id}" missing patientLine or prompt`);
      if (!Array.isArray(st.options) || st.options.length < 2) {
        errors.push(`${tag} stage "${st.id}" must have >= 2 options`);
      } else {
        const okCount = st.options.filter((o) => o && o.ok === true).length;
        if (okCount !== 1) errors.push(`${tag} stage "${st.id}" must have exactly 1 correct option (found ${okCount})`);
        st.options.forEach((o, oi) => {
          if (!o || !o.text || !o.fb) errors.push(`${tag} stage "${st.id}" option #${oi} missing text or fb`);
        });
      }
    });
  }
});

// 8. Audio Manifest & MP3 File Verification
eval(fs.readFileSync(path.join(root, 'audioManifest.js'), 'utf8') + '; global.MEDVILLE_AUDIO = MEDVILLE_AUDIO;');
const audioMap = global.MEDVILLE_AUDIO || {};
const audioEntries = Object.entries(audioMap);
const fileToKeys = new Map();
let audioMissing = 0;
let audioBytes = 0;
audioEntries.forEach(([key, rel]) => {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    errors.push(`[AUDIO "${key}"] missing file "${rel}"`);
    audioMissing++;
    return;
  }
  const sz = fs.statSync(full).size;
  if (sz === 0) {
    errors.push(`[AUDIO "${key}"] empty 0-byte file "${rel}"`);
    audioMissing++;
    return;
  }
  audioBytes += sz;
  if (!fileToKeys.has(rel)) fileToKeys.set(rel, []);
  fileToKeys.get(rel).push(key);
});
let dupAudioFiles = 0;
fileToKeys.forEach((keys, rel) => {
  if (keys.length > 1) {
    dupAudioFiles++;
    warnings.push(`[AUDIO ${rel}] shared by ${keys.length} keys: ${keys.join(' | ')}`);
  }
});
const vocabMissingAudio = db.entries.filter((e) => !audioMap[e.word.trim().toLowerCase()]).length;
if (vocabMissingAudio > 0) warnings.push(`[AUDIO] ${vocabMissingAudio} vocab terms missing direct local MP3`);

// 9. State Schema & Persistence Integrity Check
const appSrc = fs.readFileSync(path.join(root, 'medverse-app.js'), 'utf8');
const requiredStateTokens = [
  'CURRENT_SCHEMA_VERSION = 3',
  'completedRolePlays',
  'completedCommunication',
  'completedEncounters',
  'xpRewardLedger',
  'awardOnce',
  'validateStateShape'
];
requiredStateTokens.forEach((tok) => {
  if (!appSrc.includes(tok)) errors.push(`[STATE] medverse-app.js missing required token "${tok}"`);
});

// 10. Clinical Rotations Validation (Phase 4.6 Task 4)
const rotations = Array.isArray(global.MEDVILLE_ROTATIONS) ? global.MEDVILLE_ROTATIONS : [];
const seenRotIds = new Set();
const allReadIds = new Set(readings.map((r) => r.id));
rotations.forEach((rot, i) => {
  const tag = `[ROTATION #${i} ${rot.id || 'NO_ID'}]`;
  if (!rot.id || seenRotIds.has(rot.id)) errors.push(`${tag} missing or duplicate ID`);
  seenRotIds.add(rot.id);
  (rot.vocabIds || []).forEach((vid) => { if (!db.byId[vid]) warnings.push(`${tag} unresolved vocabId "${vid}"`); });
  (rot.courseIds || []).forEach((cid) => { if (!seenCourseIds.has(cid)) errors.push(`${tag} invalid courseId "${cid}"`); });
  (rot.readingIds || []).forEach((rid) => { if (!allReadIds.has(rid)) errors.push(`${tag} invalid readingId "${rid}"`); });
  (rot.commIds || []).forEach((cid) => { if (!seenCommIds.has(cid)) errors.push(`${tag} invalid commId "${cid}"`); });
  (rot.scenes || []).forEach((sid) => { if (!validRooms.has(sid)) errors.push(`${tag} invalid scene "${sid}"`); });
  (rot.encounterNpcIds || []).forEach((nid) => { if (!seenEncNpcs.has(nid)) errors.push(`${tag} invalid encounterNpcId "${nid}"`); });
});

// 11. World Content Explicit Object -> Vocab Validation (Phase 5)
const worldContent = global.MEDVILLE_WORLD_CONTENT;
if (worldContent && worldContent.EXPLICIT_OBJECT_VOCAB_MAP) {
  Object.entries(worldContent.EXPLICIT_OBJECT_VOCAB_MAP).forEach(([objId, vids]) => {
    (vids || []).forEach((vid) => {
      if (!db.byId[vid]) errors.push(`[WORLD_CONTENT ${objId}] invalid vocabId "${vid}"`);
    });
  });
}

console.log('=== MedVille Multi-Domain Content Validator (Phase 4.6) ===');
console.log(`Vocab: ${db.entries.length} (missing MP3: ${vocabMissingAudio}) | Roots: ${rootsData.roots.length} (${rootsData.exercises.length} ex) | Readings: ${readings.length} graded + ${global.MEDVERSE_DATA.readings.length} classic`);
console.log(`Comms: ${comms.length} (with Role Play) | Courses: ${courses.length} | Sim Cases: ${simCases.length} | NPCs: ${Object.keys(world.npcProfiles).length} | Encounters: ${allEncounters.length} (${seenStageIds.size} stages) | Rotations: ${rotations.length}`);
console.log(`Audio: ${audioEntries.length} mappings | Missing/empty: ${audioMissing} | Shared files: ${dupAudioFiles} | Size: ${(audioBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`Structural Errors: ${errors.length} | Warnings (pending review / future refs): ${warnings.length}`);
console.log(`Medical Review Status (Vocab):`, reviewCounts);
console.log('NOTE: Structural pass (Errors: 0) does NOT equal formal medical approval.');
if (errors.length) {
  console.error('ERRORS:', errors);
  process.exit(1);
}
console.log('VALIDATION PASSED');
