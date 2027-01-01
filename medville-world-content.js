// MedVille World 6.0 Step 3: Unified World Content & Interaction Graph
// Single mapping layer linking 3D objectId -> modelId / locationId / existing MEDVILLE_VOCAB_DB IDs / NPCs / SRS.
// NEVER duplicates vocabulary definitions or audio files.
(function (global) {
  function norm(s) {
    return String(s || '').trim().toLowerCase();
  }

  function findVocabIds(term) {
    const db = global.MEDVILLE_VOCAB_DB;
    if (!db || !term) return [];
    const ids = [];
    const q = norm(term);
    if (typeof db.findByTerm === 'function') {
      const hit = db.findByTerm(term);
      if (hit && hit.id) ids.push(hit.id);
    }
    if (!ids.length && Array.isArray(db.entries)) {
      db.entries.forEach((v) => {
        if (!v || !v.word) return;
        const w = norm(v.word);
        if (w === q || q.includes(w) && w.length >= 5) {
          if (ids.length < 3 && !ids.includes(v.id)) ids.push(v.id);
        }
      });
    }
    return ids;
  }

  function buildIndex() {
    const data = global.MEDVILLE_DATA || {};
    const reg = global.MEDVILLE_MODEL_REGISTRY || null;
    const world = global.MEDVILLE_WORLD || {};
    const encounters = world.npcEncounters || {};
    const entries = [];
    const byObjectId = {};

    const pushEntry = (e) => {
      if (!e || !e.objectId || byObjectId[e.objectId]) return;
      byObjectId[e.objectId] = e;
      entries.push(e);
    };

    // 1. All 10 department interior objects (46+ items)
    Object.entries(data.rooms || {}).forEach(([roomId, room]) => {
      (room.items || []).forEach((it) => {
        const mdl = reg && reg.getByObjectId ? reg.getByObjectId(it.id) : null;
        const hasNpc = !!encounters[it.id] || it.kind === 'npc';
        const interactionType = hasNpc
          ? 'npc'
          : (it.kind === 'poster' ? 'poster' : 'vocabulary');
        const vocabIds = findVocabIds(it.en);
        pushEntry({
          objectId: it.id,
          label: it.label || it.en,
          term: it.en || '',
          modelId: mdl ? mdl.id : null,
          locationId: roomId,
          vocabIds,
          interactionType,
          npcId: hasNpc ? it.id : null,
          audioEnabled: true,
          srsEnabled: vocabIds.length > 0
        });
      });
    });

    // 2. Modular architectural & portal objects (World 5.0 / 6.0 prototype)
    const portals = [
      { objectId: 'room-exit', label: 'Exit to Plaza', term: 'hospital exit', modelId: 'mdl-door-auto', locationId: 'er', targetLocationId: 'town', interactionType: 'portal', audioEnabled: false, srsEnabled: false },
      { objectId: 'er-corridor-ward', label: 'Ward Corridor', term: 'corridor', modelId: 'mdl-corridor-module', locationId: 'er', targetLocationId: 'ward', interactionType: 'portal', audioEnabled: false, srsEnabled: false },
      { objectId: 'bld-hospital-entrance', label: 'Hospital Entrance', term: 'hospital entrance', modelId: 'mdl-hospital-entrance', locationId: 'town', targetLocationId: 'er', interactionType: 'portal', audioEnabled: false, srsEnabled: false },
      { objectId: 'env-hospital-sign', label: 'Hospital Sign', term: 'hospital sign', modelId: 'mdl-hospital-sign', locationId: 'town', interactionType: 'vocabulary', audioEnabled: false, srsEnabled: false },
      { objectId: 'prop-reception-desk', label: 'Reception Desk', term: 'reception desk', modelId: 'mdl-reception-desk', locationId: 'er', interactionType: 'vocabulary', audioEnabled: false, srsEnabled: false },
      { objectId: 'town-ambulance', label: 'Ambulance', term: 'ambulance', modelId: 'mdl-ambulance', locationId: 'town', interactionType: 'vocabulary', audioEnabled: true, srsEnabled: true }
    ];
    portals.forEach((p) => {
      pushEntry(Object.assign({ vocabIds: findVocabIds(p.term), npcId: null }, p));
    });

    return { entries, byObjectId };
  }

  let cache = null;
  function ensure() {
    if (!cache) cache = buildIndex();
    return cache;
  }

  global.MEDVILLE_WORLD_CONTENT = {
    rebuild: () => { cache = buildIndex(); return cache.entries.length; },
    listAll: () => ensure().entries.slice(),
    getByObjectId: (id) => ensure().byObjectId[id] || null,
    getForLocation: (locId) => ensure().entries.filter((e) => e.locationId === locId),
    getForVocab: (vocabId) => ensure().entries.filter((e) => Array.isArray(e.vocabIds) && e.vocabIds.includes(vocabId)),
    getStats: () => {
      const all = ensure().entries;
      return {
        totalObjects: all.length,
        withModel: all.filter((e) => !!e.modelId).length,
        withVocabLink: all.filter((e) => e.vocabIds.length > 0).length,
        npcObjects: all.filter((e) => e.interactionType === 'npc').length,
        portals: all.filter((e) => e.interactionType === 'portal').length,
        locations: Array.from(new Set(all.map((e) => e.locationId))).length
      };
    }
  };
})(window);
