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
eval(fs.readFileSync(path.join(root, 'medical-roots-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'medical-reading-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'clinical-communication-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'medville-world-data.js'), 'utf8'));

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

// 4. Clinical Communication & NPC Cross-Refs
const seenCommIds = new Set();
comms.forEach((c) => {
  if (seenCommIds.has(c.id)) errors.push(`[COMM ${c.id}] duplicate ID`);
  seenCommIds.add(c.id);
  if (!allRoomItemIds.has(c.npcId)) errors.push(`[COMM ${c.id}] missing npcId "${c.npcId}"`);
  (c.keyVocabIds || []).forEach((vid) => { if (!db.byId[vid]) errors.push(`[COMM ${c.id}] missing vocab ref "${vid}"`); });
  if (c.practice.ans < 0 || c.practice.ans >= c.practice.opts.length) errors.push(`[COMM ${c.id}] invalid ans index`);
});

Object.keys(world.npcProfiles).forEach((id) => {
  if (!allRoomItemIds.has(id)) errors.push(`[NPC_PROFILE ${id}] missing in data.js rooms`);
});

console.log('=== MedVille Multi-Domain Content Validator ===');
console.log(`Vocab: ${db.entries.length} | Roots: ${rootsData.roots.length} (${rootsData.exercises.length} ex) | Readings: ${readings.length} graded + ${global.MEDVERSE_DATA.readings.length} classic | Comms: ${comms.length} | NPCs: ${Object.keys(world.npcProfiles).length}`);
console.log(`Structural Errors: ${errors.length} | Warnings (pending review / future refs): ${warnings.length}`);
console.log(`Medical Review Status (Vocab):`, reviewCounts);
console.log('NOTE: Structural pass (Errors: 0) does NOT equal formal medical approval.');
if (errors.length) {
  console.error('ERRORS:', errors);
  process.exit(1);
}
console.log('VALIDATION PASSED');
