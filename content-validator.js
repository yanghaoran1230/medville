// MedVille World 3.0 — Phase 3 Task 1: Vocabulary Content Validator
// Run via: node content-validator.js

const fs = require('fs');
const path = require('path');

global.window = global;
const root = __dirname;
eval(fs.readFileSync(path.join(root, 'medverse-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'medical-taxonomy.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-data.js'), 'utf8'));
eval(fs.readFileSync(path.join(root, 'vocabulary-batch-01.js'), 'utf8'));

const tax = global.MEDVILLE_TAXONOMY;
const db = global.MEDVILLE_VOCAB_DB;
const validCats = new Set(tax.categories.map((c) => c.id));
const validDiffs = new Set(tax.difficulties);

const seenIds = new Set();
const errors = [];
const warnings = [];

db.entries.forEach((e, i) => {
  const tag = `[#${i} ${e.id || 'NO_ID'}]`;
  if (!e.id || !/^med-[a-z0-9-]+$/.test(e.id)) errors.push(`${tag} invalid ID format`);
  if (seenIds.has(e.id)) errors.push(`${tag} duplicate ID`);
  seenIds.add(e.id);

  if (!e.word || !e.word.trim()) errors.push(`${tag} empty word`);
  if (!Array.isArray(e.meanings) || !e.meanings.length || !e.meanings[0].chinese || !e.meanings[0].definition) {
    errors.push(`${tag} missing chinese or definition`);
  }
  if (!Array.isArray(e.category) || e.category.length === 0) {
    errors.push(`${tag} empty category array`);
  } else {
    e.category.forEach((c) => { if (!validCats.has(c)) errors.push(`${tag} invalid category "${c}"`); });
  }
  if (!validDiffs.has(e.difficulty)) errors.push(`${tag} invalid difficulty "${e.difficulty}"`);
  if (!Array.isArray(e.examples) || e.examples.length === 0) warnings.push(`${tag} missing example sentence`);
  if (!e.source || e.source.length === 0) warnings.push(`${tag} source pending review`);

  (e.relatedWords || []).forEach((relId) => {
    if (!db.byId[relId]) warnings.push(`${tag} unresolved relatedWord ref "${relId}" (planned for future batch)`);
  });
});

console.log(`Validated ${db.entries.length} vocabulary entries (schema ${db.schemaVersion})`);
console.log(`Errors: ${errors.length}, Warnings: ${warnings.length}`);
if (errors.length) {
  console.error('ERRORS:', errors);
  process.exit(1);
}
console.log('Task 1 lookup check:');
console.log('  findByTerm("Dyspnea") ->', db.findByTerm('Dyspnea')?.id);
console.log('  findByTerm("dyspnoea") ->', db.findByTerm('dyspnoea')?.id);
console.log('  findByTerm("med-dyspnea") ->', db.findByTerm('med-dyspnea')?.id);
console.log('VALIDATION PASSED');
