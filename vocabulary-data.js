// MedVille World 3.0 — Phase 3 Task 1: Unified Medical Vocabulary Database
// Migrates all 24 existing MEDVERSE_DATA.vocabulary terms to the stable med-<slug> schema.
// Preserves backward compatibility with legacy string-keyed localStorage (savedVocab/srsData).

(function (global) {
  function toSlug(str) {
    return 'med-' + String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function mapCefrToDiff(cefr) {
    const m = { A1: 'beginner', A2: 'elementary', B1: 'intermediate', B2: 'intermediate', C1: 'advanced', C2: 'advanced' };
    return m[cefr] || 'intermediate';
  }

  function mapSpecialtyToCategories(spec) {
    const s = String(spec || '').toLowerCase();
    const out = new Set();
    if (s.includes('anatomy')) out.add('anatomy');
    if (s.includes('physio')) out.add('physiology');
    if (s.includes('patho')) out.add('pathology');
    if (s.includes('pharmac')) out.add('pharmacology');
    if (s.includes('emergency') || s.includes('critical')) out.add('emergency-medicine');
    if (s.includes('nurs')) out.add('nursing');
    if (s.includes('skill') || s.includes('procedure')) out.add('clinical-procedures');
    if (s.includes('communication')) out.add('clinical-communication');
    if (s.includes('lab') || s.includes('radiology')) out.add('medical-diagnostics');
    if (s.includes('pulmon') || s.includes('cardio') || s.includes('derm') || s.includes('allergy') || s.includes('neuro') || s.includes('nephro') || s.includes('pediatric') || s.includes('ob/gyn') || s.includes('internal') || s.includes('general')) {
      out.add('clinical-symptoms');
    }
    if (out.size === 0) out.add('clinical-symptoms');
    return Array.from(out);
  }

  const legacyList = (global.MEDVERSE_DATA && Array.isArray(global.MEDVERSE_DATA.vocabulary))
    ? global.MEDVERSE_DATA.vocabulary
    : [];

  const entries = legacyList.map((v) => ({
    id: toSlug(v.word),
    word: v.word,
    aliases: Array.from(new Set([
      v.word.toLowerCase(),
      v.uk ? v.uk.toLowerCase() : '',
      v.us ? v.us.toLowerCase() : ''
    ].filter(Boolean))),
    pos: v.pos || 'noun',
    pronunciation: {
      us: v.ipa || '',
      uk: v.ipa || '',
      ukSpelling: v.uk || v.word,
      usSpelling: v.us || v.word
    },
    meanings: [
      {
        chinese: v.zh,
        definition: v.definition
      }
    ],
    category: mapSpecialtyToCategories(v.specialty),
    difficulty: mapCefrToDiff(v.level),
    cefr: v.level || 'B1',
    specialty: v.specialty || '',
    wordParts: v.root ? [{ part: v.root, meaning: 'morphological note' }] : [],
    collocations: Array.isArray(v.collocations) ? v.collocations : [],
    examples: v.example ? [{ sentence: v.example, translation: v.exampleZh || '' }] : [],
    relatedWords: Array.isArray(v.related) ? v.related.map((r) => toSlug(r)) : [],
    relatedLabels: Array.isArray(v.related) ? v.related : [],
    synonyms: Array.isArray(v.synonyms) ? v.synonyms : [],
    polysemy: v.polysemy || null,
    links: {
      scenes: v.scene ? [v.scene] : [],
      courses: [],
      cases: [],
      organs: []
    },
    audio: { uk: null, us: null },
    source: [],
    reviewStatus: 'draft',
    reviewedAt: null
  }));

  const byId = Object.create(null);
  const byAlias = Object.create(null);
  entries.forEach((e) => {
    byId[e.id] = e;
    e.aliases.forEach((a) => { byAlias[a] = e; });
  });

  function findByTerm(raw) {
    if (!raw) return null;
    const key = String(raw).trim().toLowerCase();
    return byId[key] || byId[toSlug(key)] || byAlias[key] || null;
  }

  global.MEDVILLE_VOCAB_DB = {
    schemaVersion: '1.0.0',
    entries,
    byId,
    findByTerm,
    toSlug
  };
})(window);
