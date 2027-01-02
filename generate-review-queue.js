// MedVille Phase 6: Medical Evidence Review Queue Generator
// Run via: node generate-review-queue.js
// Generates docs/PHASE_6_REVIEW_QUEUE.md prioritizing core clinical terms linked to 3D scenes & rotations.
// HONESTY RULE: Never fabricate URLs or mark terms approved without real clinician review.

const fs = require('fs');
const path = require('path');

global.window = global;
const root = __dirname;
const load = (rel) => eval(fs.readFileSync(path.join(root, rel), 'utf8'));

eval(fs.readFileSync(path.join(root, 'data.js'), 'utf8') + '; global.MEDVILLE_DATA = MEDVILLE_DATA;');
load('medverse-data.js');
load('medical-taxonomy.js');
load('vocabulary-data.js');
for (let i = 1; i <= 11; i++) load(`vocabulary-batch-${String(i).padStart(2, '0')}.js`);
load('vocabulary-sources.js');
load('medville-world-data.js');
load('assets/models/model-manifest.js');
load('medville-world-content.js');
load('clinical-rotations-data.js');

const db = global.MEDVILLE_VOCAB_DB;
const worldContent = global.MEDVILLE_WORLD_CONTENT;
const rotations = global.MEDVILLE_ROTATIONS || [];

const statusCounts = { draft: 0, language_reviewed: 0, medical_reviewed: 0, approved: 0 };
db.entries.forEach((e) => {
  const rs = e.reviewStatus || 'draft';
  statusCounts[rs] = (statusCounts[rs] || 0) + 1;
});

// Priority scoring: 3D-linked object vocab first, then clinical rotation vocab
const sceneLinked = new Set();
const sceneMap = {};
worldContent.listAll().forEach((o) => {
  (o.vocabIds || []).forEach((vid) => {
    sceneLinked.add(vid);
    if (!sceneMap[vid]) sceneMap[vid] = [];
    sceneMap[vid].push(o.objectId);
  });
});

const rotLinked = new Set();
rotations.forEach((r) => (r.vocabIds || []).forEach((vid) => rotLinked.add(vid)));

const ranked = db.entries
  .filter((e) => (e.reviewStatus || 'draft') === 'draft')
  .map((e) => ({
    entry: e,
    score: (sceneLinked.has(e.id) ? 100 : 0) + (rotLinked.has(e.id) ? 40 : 0) + (e.difficulty === 'B1' ? 10 : e.difficulty === 'B2' ? 8 : 5),
    objects: sceneMap[e.id] || []
  }))
  .sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));

const top = ranked.slice(0, 50);

const lines = [
  '# MedVille Phase 6 — 医学内容循证审核队列 (`PHASE_6_REVIEW_QUEUE.md`)',
  '',
  `**生成时间**：${new Date().toISOString()}`,
  `**当前状态统计（全库 ${db.entries.length} 词）**：\`draft: ${statusCounts.draft}\` · \`language_reviewed: ${statusCounts.language_reviewed}\` · \`medical_reviewed: ${statusCounts.medical_reviewed}\` · \`approved: ${statusCounts.approved}\``,
  '',
  '> **诚实声明**：本队列仅用于排定人工审核优先级，**不包含任何伪造引用 URL 或虚假审核结论**。',
  '> 所有词条在获得真实语言审核与具备资质的临床审核并填入权威来源 URL 前，必须继续保持 `reviewStatus: "draft"`。',
  '',
  '## 推荐权威核验机构',
  '- 患者沟通与通俗解释：**NHS**、**MedlinePlus**、**Mayo Clinic**',
  '- 用药安全与高危缩写：**ISMP**、**FDA**、**WHO**',
  '- 临床指南与急危重症：**AHA**、**NICE**、**CDC**、**ACOG**、**AAP**',
  '',
  '## 优先审核清单（Top 50：3D 场景直连 & 临床轮转核心词）',
  '',
  '| # | ID | 英文词条 | 难度 | 关联 3D 对象 | 当前状态 | 待填来源 URL / 审核人 |',
  '|---:|---|---|---|---|---|---|'
];

top.forEach((item, idx) => {
  const e = item.entry;
  const objs = item.objects.length ? item.objects.join(', ') : '—';
  const refCell = Array.isArray(e.source) && e.source.length
    ? `[${e.source[0].institution}](${e.source[0].url}) (${e.source[0].verifiedDate})`
    : '_待人工核验填入_';
  lines.push(`| ${idx + 1} | \`${e.id}\` | ${e.word} | ${e.difficulty || '—'} | ${objs} | \`${e.reviewStatus || 'draft'}\` | ${refCell} |`);
});

lines.push('');
const outPath = path.join(root, 'docs', 'PHASE_6_REVIEW_QUEUE.md');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`=== MedVille Phase 6 Review Queue Generator ===`);
console.log(`Total vocab: ${db.entries.length} | Still draft: ${statusCounts.draft} | Scene-linked: ${sceneLinked.size}`);
console.log(`Wrote Top ${top.length} priority terms to ${outPath}`);
