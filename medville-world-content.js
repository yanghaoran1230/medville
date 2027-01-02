// MedVille World 6.0 / Phase 5: Unified World Content & Interaction Graph
// Explicit, curated objectId -> vocabIds mapping (NO fuzzy substring guessing!).
// Fixes false-positive matches such as "appointment" -> "med-ointment".
// NEVER duplicates vocabulary definitions or audio files.
(function (global) {
  function norm(s) {
    return String(s || '').trim().toLowerCase();
  }

  // Curated explicit teaching links: every ID is validated by content-validator.js
  const EXPLICIT_OBJECT_VOCAB_MAP = {
    // Emergency Department (er)
    'er-badge': [],
    'er-painchart': ['med-pain-scale'],
    'er-clock': ['med-onset'],
    'er-patient': ['med-chest-pain'],
    'er-monitor': ['med-cardiac-monitor'],
    'er-oxygen': ['med-oxygen-mask'],
    'er-allergy': ['med-allergy'],
    'er-steth': ['med-stethoscope'],
    'er-iv': ['med-infusion-pump'],
    // Radiology & Lab (lab)
    'lab-poster': [],
    'lab-drwu': ['med-critical-value'],
    'lab-ct': ['med-ct-chest'],
    'lab-xray': ['med-consolidation'],
    'lab-tubes': [],
    // Pharmacy (pharmacy)
    'ph-poster': ['med-alert'],
    'ph-pharmacist': [],
    'ph-thin': ['med-anticoagulant'],
    'ph-insulin': ['med-insulin'],
    'ph-diuretic': ['med-diuretic'],
    'ph-cuff': ['med-blood-pressure'],
    // Inpatient Ward (ward)
    'wd-sbar': ['med-sbar', 'med-handover'],
    'wd-nurse': [],
    'wd-pillows': ['med-orthopnea'],
    'wd-ankles': ['med-edema'],
    'wd-echo': ['med-ejection-fraction'],
    'wd-scale': [],
    // Operating Room (or)
    'or-poster': ['med-timeout'],
    'or-drpark': ['med-anesthesiologist'],
    'or-table': [],
    'or-lamp': [],
    'or-tray': ['med-tray'],
    // Anesthesia Suite (anesthesia)
    'an-poster': ['med-airway'],
    'an-drliu': ['med-anesthesiologist'],
    'an-machine': ['med-anesthesia'],
    'an-airway': ['med-airway'],
    'an-capno': [],
    // Pediatrics (peds)
    'pd-poster': ['med-fever', 'med-red-flag'],
    'pd-drmaya': ['med-pediatrics'],
    'pd-bear': [],
    'pd-oto': ['med-otoscope'],
    // OB/GYN (obgyn)
    'ob-poster': [],
    'ob-elena': ['med-midwife'],
    'ob-ctg': ['med-fetal-heart-rate'],
    // Clinician Lounge (cafe)
    'cf-spikes': ['med-spikes-protocol'],
    'cf-barista': [],
    'cf-espresso': [],
    'cf-board': [],
    // Academic Hall (academic)
    'ac-imrad': [],
    'ac-reviewer': ['med-peer-review'],
    'ac-mic': [],
    'ac-poster': ['med-hazard-ratio'],
    // Student Apartment (apartment)
    'apt-bed': [],
    'apt-desk': [],
    'apt-phone': [], // Explicitly unmapped (previously false-matched "ointment"!)
    'apt-kit': [],
    // Plaza & Portals
    'town-ambulance': ['med-ambulance'],
    'room-exit': [],
    'er-corridor-ward': [],
    'bld-hospital-entrance': [],
    'env-hospital-sign': [],
    'prop-reception-desk': []
  };

  // Strict lookup only: explicit map first, then exact word equality fallback (never substring!)
  function resolveVocabIds(objectId, term) {
    const db = global.MEDVILLE_VOCAB_DB;
    if (!db) return [];
    if (Object.prototype.hasOwnProperty.call(EXPLICIT_OBJECT_VOCAB_MAP, objectId)) {
      return EXPLICIT_OBJECT_VOCAB_MAP[objectId].filter((id) => !!(db.byId && db.byId[id]));
    }
    if (!term) return [];
    const q = norm(term);
    if (typeof db.findByTerm === 'function') {
      const hit = db.findByTerm(term);
      if (hit && hit.id && norm(hit.word) === q) return [hit.id];
    }
    if (Array.isArray(db.entries)) {
      const exact = db.entries.find((v) => v && v.word && norm(v.word) === q);
      if (exact && exact.id) return [exact.id];
    }
    return [];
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

    // 1. All 11 interior scenes (55 items)
    Object.entries(data.rooms || {}).forEach(([roomId, room]) => {
      (room.items || []).forEach((it) => {
        const mdl = reg && reg.getByObjectId ? reg.getByObjectId(it.id) : null;
        const hasNpc = !!encounters[it.id] || it.kind === 'npc';
        const interactionType = hasNpc
          ? 'npc'
          : (it.kind === 'poster' ? 'poster' : 'vocabulary');
        const vocabIds = resolveVocabIds(it.id, it.en);
        pushEntry({
          objectId: it.id,
          label: it.label || it.en,
          term: it.en || '',
          modelId: mdl ? mdl.id : null,
          locationId: roomId,
          vocabIds,
          mappingMode: Object.prototype.hasOwnProperty.call(EXPLICIT_OBJECT_VOCAB_MAP, it.id) ? 'explicit' : 'exact',
          interactionType,
          npcId: hasNpc ? it.id : null,
          audioEnabled: true,
          srsEnabled: vocabIds.length > 0
        });
      });
    });

    // 2. Modular architectural & portal objects (World 5.0 / 6.0)
    const portals = [
      { objectId: 'room-exit', label: 'Exit to Plaza', term: 'hospital exit', modelId: 'mdl-door-auto', locationId: 'er', targetLocationId: 'town', interactionType: 'portal', audioEnabled: false, srsEnabled: false },
      { objectId: 'er-corridor-ward', label: 'Ward Corridor', term: 'corridor', modelId: 'mdl-corridor-module', locationId: 'er', targetLocationId: 'ward', interactionType: 'portal', audioEnabled: false, srsEnabled: false },
      { objectId: 'bld-hospital-entrance', label: 'Hospital Entrance', term: 'hospital entrance', modelId: 'mdl-hospital-entrance', locationId: 'town', targetLocationId: 'er', interactionType: 'portal', audioEnabled: false, srsEnabled: false },
      { objectId: 'env-hospital-sign', label: 'Hospital Sign', term: 'hospital sign', modelId: 'mdl-hospital-sign', locationId: 'town', interactionType: 'vocabulary', audioEnabled: false, srsEnabled: false },
      { objectId: 'prop-reception-desk', label: 'Reception Desk', term: 'reception desk', modelId: 'mdl-reception-desk', locationId: 'er', interactionType: 'vocabulary', audioEnabled: false, srsEnabled: false },
      { objectId: 'town-ambulance', label: 'Ambulance', term: 'ambulance', modelId: 'mdl-ambulance', locationId: 'town', interactionType: 'vocabulary', audioEnabled: true, srsEnabled: true }
    ];
    portals.forEach((p) => {
      const vocabIds = resolveVocabIds(p.objectId, p.term);
      pushEntry(Object.assign({
        vocabIds,
        mappingMode: Object.prototype.hasOwnProperty.call(EXPLICIT_OBJECT_VOCAB_MAP, p.objectId) ? 'explicit' : 'exact',
        npcId: null
      }, p));
    });

    return { entries, byObjectId };
  }

  let cache = null;
  function ensure() {
    if (!cache) cache = buildIndex();
    return cache;
  }

  global.MEDVILLE_WORLD_CONTENT = {
    EXPLICIT_OBJECT_VOCAB_MAP,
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
        explicitMapped: all.filter((e) => e.mappingMode === 'explicit').length,
        npcObjects: all.filter((e) => e.interactionType === 'npc').length,
        portals: all.filter((e) => e.interactionType === 'portal').length,
        locations: Array.from(new Set(all.map((e) => e.locationId))).length
      };
    }
  };
})(window);
