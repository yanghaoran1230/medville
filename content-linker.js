// MedVille World 3.0 — Phase 3 Task 6: Cross-Module Content Linker
// Dynamically resolves real links across Vocab DB (74), Roots (10), Readings (15), and Comm Scenarios (8).

(function (global) {
  function getLinksForVocab(rawTermOrId) {
    const db = global.MEDVILLE_VOCAB_DB;
    const entry = db && db.findByTerm ? db.findByTerm(rawTermOrId) : null;
    const id = entry ? entry.id : null;
    const out = { entry, roots: [], readings: [], comms: [], scenes: [] };
    if (!id) return out;

    const roots = (global.MEDVILLE_ROOTS_DATA && global.MEDVILLE_ROOTS_DATA.roots) || [];
    out.roots = roots.filter((r) => Array.isArray(r.linkedVocabIds) && r.linkedVocabIds.includes(id));

    const readings = Array.isArray(global.MEDVILLE_READINGS) ? global.MEDVILLE_READINGS : [];
    out.readings = readings.filter((rd) => Array.isArray(rd.keyVocabIds) && rd.keyVocabIds.includes(id));

    const comms = Array.isArray(global.MEDVILLE_COMM_SCENARIOS) ? global.MEDVILLE_COMM_SCENARIOS : [];
    out.comms = comms.filter((c) => Array.isArray(c.keyVocabIds) && c.keyVocabIds.includes(id));

    if (entry.links && Array.isArray(entry.links.scenes)) {
      out.scenes = entry.links.scenes;
    }
    return out;
  }

  function getContentStats(state) {
    const dbTotal = (global.MEDVILLE_VOCAB_DB && global.MEDVILLE_VOCAB_DB.entries.length) || 24;
    const rootsTotal = (global.MEDVILLE_ROOTS_DATA && global.MEDVILLE_ROOTS_DATA.roots.length) || 10;
    const readingsTotal = ((global.MEDVILLE_READINGS || []).length) + ((global.MEDVERSE_DATA && global.MEDVERSE_DATA.readings.length) || 0);
    const commTotal = (global.MEDVILLE_COMM_SCENARIOS || []).length;

    const rootsDone = Object.keys(state.rootProgress || {}).length;
    const readingsDone = (state.readingsDone || []).length;
    const commIds = new Set((state.learningEvents || []).filter((e) => e.eventType === 'communication_practiced').map((e) => e.contentId));
    return {
      vocabSaved: (state.savedVocab || []).length,
      vocabTotal: dbTotal,
      rootsDone,
      rootsTotal,
      readingsDone,
      readingsTotal,
      commDone: commIds.size,
      commTotal
    };
  }

  global.MEDVILLE_LINKER = { getLinksForVocab, getContentStats };
})(window);
