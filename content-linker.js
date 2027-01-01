// MedVille World 3.0 — Phase 3.5 Task 2: Unified Cross-Module Knowledge Graph Linker
// Dynamically resolves genuine links across Vocab DB (74), Roots (10), Readings (15),
// Communication Scenarios (8), Academy Courses (12), Cases (10), Organs (7), and 3D Scenes.
// Never invents links without real ID / keyword evidence.

(function (global) {
  function normSceneId(raw) {
    const s = String(raw || '').toLowerCase();
    if (s.includes('emergency') || s === 'er') return 'er';
    if (s.includes('ward') || s.includes('inpatient')) return 'ward';
    if (s.includes('pharmacy')) return 'pharmacy';
    if (s.includes('lab') || s.includes('radiology')) return 'lab';
    if (s.includes('operating') || s === 'or') return 'or';
    if (s.includes('pediatric') || s === 'peds') return 'peds';
    if (s.includes('ob') || s.includes('gyn')) return 'obgyn';
    if (s.includes('cafe') || s.includes('lounge')) return 'cafe';
    if (s.includes('academic')) return 'academic';
    return null;
  }

  function getLinksForVocab(rawTermOrId) {
    const db = global.MEDVILLE_VOCAB_DB;
    const entry = db && db.findByTerm ? db.findByTerm(rawTermOrId) : null;
    const id = entry ? entry.id : null;
    const out = { entry, roots: [], readings: [], comms: [], courses: [], cases: [], organs: [], scenes: [] };
    if (!id) return out;

    const wLower = entry.word.toLowerCase();
    const aliases = (entry.aliases || []).map((a) => a.toLowerCase());
    const matchTerm = (txt) => {
      const k = String(txt || '').toLowerCase();
      return k === wLower || aliases.includes(k);
    };

    const roots = (global.MEDVILLE_ROOTS_DATA && global.MEDVILLE_ROOTS_DATA.roots) || [];
    out.roots = roots.filter((r) => Array.isArray(r.linkedVocabIds) && r.linkedVocabIds.includes(id));

    const readings = Array.isArray(global.MEDVILLE_READINGS) ? global.MEDVILLE_READINGS : [];
    out.readings = readings.filter((rd) => Array.isArray(rd.keyVocabIds) && rd.keyVocabIds.includes(id));

    const comms = Array.isArray(global.MEDVILLE_COMM_SCENARIOS) ? global.MEDVILLE_COMM_SCENARIOS : [];
    out.comms = comms.filter((c) => Array.isArray(c.keyVocabIds) && c.keyVocabIds.includes(id));

    const courses = (global.MEDVERSE_DATA && Array.isArray(global.MEDVERSE_DATA.courses)) ? global.MEDVERSE_DATA.courses : [];
    out.courses = courses.filter((u) =>
      (entry.links && Array.isArray(entry.links.courses) && entry.links.courses.includes(u.id))
      || (Array.isArray(u.vocab) && u.vocab.some(matchTerm))
    );

    const cases = (global.MEDVERSE_DATA && Array.isArray(global.MEDVERSE_DATA.cases)) ? global.MEDVERSE_DATA.cases : [];
    out.cases = cases.filter((cs) =>
      (entry.links && Array.isArray(entry.links.cases) && entry.links.cases.includes(cs.id))
      || (Array.isArray(cs.keywords) && cs.keywords.some(matchTerm))
    );

    const organs = (global.MEDVERSE_DATA && global.MEDVERSE_DATA.organs) ? global.MEDVERSE_DATA.organs : {};
    out.organs = Object.entries(organs)
      .filter(([oid, o]) =>
        (entry.links && Array.isArray(entry.links.organs) && entry.links.organs.includes(oid))
        || matchTerm(o.name)
        || (Array.isArray(o.structures) && o.structures.some((st) => matchTerm(st.name)))
      )
      .map(([oid, o]) => ({ id: oid, name: o.name, zh: o.zh }));

    const sceneSet = new Set();
    if (entry.links && Array.isArray(entry.links.scenes)) {
      entry.links.scenes.forEach((sc) => { const nid = normSceneId(sc); if (nid) sceneSet.add(nid); });
    }
    out.courses.forEach((u) => { const nid = normSceneId(u.scene); if (nid) sceneSet.add(nid); });
    out.cases.forEach((cs) => { const nid = normSceneId(cs.scene); if (nid) sceneSet.add(nid); });
    out.scenes = Array.from(sceneSet);

    return out;
  }

  function getContentStats(state) {
    const dbTotal = (global.MEDVILLE_VOCAB_DB && global.MEDVILLE_VOCAB_DB.entries.length) || 24;
    const rootsTotal = (global.MEDVILLE_ROOTS_DATA && global.MEDVILLE_ROOTS_DATA.roots.length) || 10;
    const readingsTotal = ((global.MEDVILLE_READINGS || []).length) + ((global.MEDVERSE_DATA && global.MEDVERSE_DATA.readings.length) || 0);
    const commTotal = (global.MEDVILLE_COMM_SCENARIOS || []).length;

    const rp = state.rootProgress || {};
    const rootsLearned = Object.values(rp).filter((v) => v === 'learned' || v === 'practiced' || v === 'mastered').length;
    const rootsPracticed = Object.values(rp).filter((v) => v === 'practiced' || v === 'mastered').length;
    const rootsMastered = Object.values(rp).filter((v) => v === 'mastered').length;
    const readingsDone = (state.readingsDone || []).length;
    const commSet = new Set([
      ...(Array.isArray(state.completedCommunication) ? state.completedCommunication : []),
      ...(state.learningEvents || []).filter((e) => e.eventType === 'communication_practiced').map((e) => e.contentId)
    ]);
    const rolePlaySet = new Set([
      ...(Array.isArray(state.completedRolePlays) ? state.completedRolePlays : []),
      ...(state.learningEvents || []).filter((e) => e.eventType === 'communication_roleplay_completed').map((e) => String(e.contentId || '').replace(/_rp$/, ''))
    ]);
    const encWorld = global.MEDVILLE_WORLD || {};
    const encAllStages = [];
    if (encWorld.erEncounter && Array.isArray(encWorld.erEncounter.stages)) {
      encAllStages.push(...encWorld.erEncounter.stages.map((s) => s.id));
    }
    if (encWorld.npcEncounters) {
      Object.values(encWorld.npcEncounters).forEach((enc) => {
        if (enc && Array.isArray(enc.stages)) encAllStages.push(...enc.stages.map((s) => s.id));
      });
    }
    const encDoneSet = new Set([
      ...(Array.isArray(state.completedEncounters) ? state.completedEncounters : []),
      ...(Array.isArray(state.erEncounterDone) ? state.erEncounterDone : [])
    ]);
    return {
      vocabSaved: (state.savedVocab || []).length,
      vocabTotal: dbTotal,
      rootsDone: rootsMastered,
      rootsLearned,
      rootsPracticed,
      rootsMastered,
      rootsTotal,
      readingsDone,
      readingsTotal,
      commDone: commSet.size,
      commTotal,
      rolePlayDone: rolePlaySet.size,
      rolePlayTotal: commTotal,
      encDone: encDoneSet.size,
      encTotal: encAllStages.length
    };
  }

  global.MEDVILLE_LINKER = { getLinksForVocab, getContentStats, normSceneId };
})(window);
