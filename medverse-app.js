// MEDVERSE — Unified SPA Router, State Engine & Module Renderers
// Pure static JS — zero build step required; GitHub Pages ready.

(function () {
  const DATA = window.MEDVERSE_DATA;
  const LEGACY = window.MEDVILLE_DATA || { rooms: {}, quests: [] };
  const STORAGE_KEY = 'medverse_state_v1';

  const defaultState = {
    xp: 0,
    accent: 'US',
    activeRoute: 'home',
    vhRoom: 'town',
    vhQuestIdx: 0,
    vhFoundIds: [],
    vhNon3D: false,
    savedVocab: ['Dyspnea', 'Discharge'], // Seeded with 2 demo cards for immediate SRS review
    srsData: {}, // { word: { intervalDays, ease, reps, nextDue } }
    completedUnits: [],
    organsVisited: ['heart'],
    simReports: [],
    readingsDone: [],
    dailyMinutes: 8,
    generalCefr: 'B2',
    medicalCefr: 'B1',
    libraryTab: 'dictionary',
    dictQuery: '',
    dictSpecialty: 'ALL',
    dictLevel: 'ALL',
    selectedUnitId: null,
    selectedOrganId: 'heart',
    simCaseId: 'sim_robert',
    simMode: 'guided', // guided | semi | free
    simStageIdx: 0,
    simTranscript: [],
    simScores: [],
    simFinishedReport: null
  };

  let state = loadState();
  let vhInitialized = false;
  let anatomyInitialized = false;
  let activeAudio = null;
  let srsReviewIdx = 0;
  let srsFlipped = false;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      return Object.assign(JSON.parse(JSON.stringify(defaultState)), JSON.parse(raw));
    } catch {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    const xpEl = document.getElementById('globalXp');
    if (xpEl) xpEl.textContent = state.xp;
    const accEl = document.getElementById('btnGlobalAccent');
    if (accEl) accEl.textContent = state.accent;
  }

  function addXp(amount, label) {
    state.xp += amount;
    state.dailyMinutes = Math.min(60, state.dailyMinutes + 1);
    saveState();
    if (label) toast(`+${amount} XP · ${label}`);
  }

  function toast(msg) {
    const el = document.getElementById('mvToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ==================== Audio Engine (Neural MP3 -> Web Speech) ==================== */
  function speak(text, rate = 1) {
    if (!text) return;
    if (activeAudio) { try { activeAudio.pause(); } catch {} activeAudio = null; }
    if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch {}

    const key = text.trim().toLowerCase();
    const manifest = (typeof MEDVILLE_AUDIO !== 'undefined') ? MEDVILLE_AUDIO : {};
    if (manifest[key]) {
      const audio = new Audio(manifest[key]);
      audio.playbackRate = rate;
      activeAudio = audio;
      audio.play().catch(() => fallbackTts(text, rate));
      return;
    }
    fallbackTts(text, rate);
  }

  function fallbackTts(text, rate = 1) {
    if (!window.speechSynthesis) { toast('Audio playback unavailable in this browser.'); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = state.accent === 'UK' ? 'en-GB' : 'en-US';
    u.rate = rate;
    window.speechSynthesis.speak(u);
  }

  function toggleSaveVocab(word) {
    const idx = state.savedVocab.indexOf(word);
    if (idx === -1) {
      state.savedVocab.push(word);
      state.srsData[word] = { intervalDays: 1, ease: 2.5, reps: 0, nextDue: Date.now() };
      addXp(5, `Saved “${word}”`);
    } else {
      state.savedVocab.splice(idx, 1);
      saveState();
      toast(`Removed “${word}” from review deck`);
    }
  }

  /* ==================== Router ==================== */
  function navigate(route, opts = {}) {
    state.activeRoute = route;
    saveState();

    document.querySelectorAll('.mv-view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(`view-${route}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.mv-link').forEach((b) => {
      b.classList.toggle('active', b.dataset.route === route);
    });
    document.getElementById('mvLinks').classList.remove('open');

    // Footer hidden only in full-height Virtual Hospital mode for maximum 3D space
    const footer = document.getElementById('mvFooter');
    if (footer) footer.classList.toggle('hidden', route === 'hospital');

    if (route === 'home') renderHome();
    if (route === 'hospital') enterVirtualHospital(opts.room);
    if (route === 'academy') { if (opts.unitId) state.selectedUnitId = opts.unitId; renderAcademy(); }
    if (route === 'anatomy') enterAnatomyLab(opts.organId);
    if (route === 'simulation') { if (opts.simId) selectSimCase(opts.simId); renderSimulation(); }
    if (route === 'library') { if (opts.tab) state.libraryTab = opts.tab; renderLibrary(); }
    if (route === 'learning') renderLearning();

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ==================== 1. HOME (5 Bands) ==================== */
  function renderHome() {
    const el = document.getElementById('view-home');
    const modules = [
      { route: 'hospital', num: '01', icon: '🏥', title: 'Virtual Hospital', desc: 'Explore the 3D medical campus, click real equipment for vocabulary cards, and talk with clinical NPCs.' },
      { route: 'academy', num: '02', icon: '🎓', title: 'Medical Academy', desc: '12 systematic clinical communication units covering Vocabulary, Listening, Speaking, Reading, Writing & Review.' },
      { route: 'anatomy', num: '03', icon: '🫀', title: 'Anatomy Lab', desc: 'Interactive 3D layered human body with beating heart, breathing lungs, substructures, audio, and quiz.' },
      { route: 'simulation', num: '04', icon: '🩺', title: 'AI Clinical Simulation', desc: 'Fixed-case standardized patients with 3 difficulty levels, 6-stage consultations, and scored reports.' },
      { route: 'library', num: '05', icon: '📚', title: 'Medical Library', desc: 'Dictionary (with polysemy & UK/US), word roots network, expressions, grammar, abbreviations, cases & IMRaD reading.' },
      { route: 'learning', num: '06', icon: '📈', title: 'My Learning', desc: 'Daily goals, SM-2 spaced-repetition flashcards, simulation history, dual CEFR tracks, and achievements.' }
    ];
    const featured = [
      { icon: '🚑', title: 'Emergency Department', desc: 'Chest pain triage, vital signs & allergy check', action: () => navigate('hospital', { room: 'er' }) },
      { icon: '🛏️', title: 'Inpatient Ward', desc: 'Ward rounds, orthopnea & SBAR handover', action: () => navigate('hospital', { room: 'ward' }) },
      { icon: '🔬', title: 'Radiology & Lab', desc: 'Critical troponin values & CT consolidation', action: () => navigate('hospital', { room: 'lab' }) },
      { icon: '🫀', title: '3D Anatomy Lab', desc: 'Heart, Aorta, Left Ventricle & Lungs explorer', action: () => navigate('anatomy', { organId: 'heart' }) }
    ];

    el.innerHTML = `
      <div class="hero">
        <div class="hero-inner">
          <div>
            <span class="hero-kicker">MEDVERSE · IMMERSIVE MEDICAL ENGLISH</span>
            <h1>${esc(DATA.brand.heroTitle)}</h1>
            <p>${esc(DATA.brand.heroSubtitle)}</p>
            <div class="hero-cta">
              <button class="mv-btn-primary" data-go="hospital">Enter Virtual Hospital →</button>
              <button class="mv-btn-secondary" data-go="academy">Explore Medical English</button>
            </div>
          </div>
          <div class="hero-visual">
            <div class="hero-visual-grid">
              <button class="hv-tile" data-go="hospital" data-room="er"><div class="icon">🚑</div><strong>Emergency Dept.</strong><span>3D Triage & Vocab</span></button>
              <button class="hv-tile" data-go="anatomy"><div class="icon">🫀</div><strong>3D Anatomy Lab</strong><span>Layered Organs</span></button>
              <button class="hv-tile" data-go="simulation"><div class="icon">🩺</div><strong>Patient 001</strong><span>6-Stage AI Sim</span></button>
              <button class="hv-tile" data-go="library"><div class="icon">📖</div><strong>Word Roots</strong><span>Cardio-, -itis, -ectomy</span></button>
            </div>
          </div>
        </div>
      </div>

      <section class="home-section">
        <div class="home-sec-head">
          <div>
            <div class="mv-kicker">PLATFORM ARCHITECTURE</div>
            <h2>Six Interconnected Learning Modules</h2>
          </div>
        </div>
        <div class="modules-grid">
          ${modules.map((m) => `
            <button class="card mod-card" data-go="${m.route}">
              <div class="mod-top"><span class="mod-num">${m.num}</span><span class="mod-icon">${m.icon}</span></div>
              <h3>${esc(m.title)}</h3>
              <p>${esc(m.desc)}</p>
              <span class="mod-link">Open module →</span>
            </button>
          `).join('')}
        </div>
      </section>

      <section class="home-section">
        <div class="home-sec-head">
          <div>
            <div class="mv-kicker">RECOMMENDED ROUTE</div>
            <h2>From Beginner to Clinical Communication</h2>
          </div>
        </div>
        <div class="path-grid">
          ${DATA.learningPath.map((p) => `
            <button class="card path-card" data-go="${p.route}">
              <div class="step">STEP ${p.step}</div>
              <h4>${esc(p.title)} · ${esc(p.zh)}</h4>
              <p>${esc(p.desc)}</p>
            </button>
          `).join('')}
        </div>
      </section>

      <section class="home-section">
        <div class="home-sec-head">
          <div>
            <div class="mv-kicker">FEATURED SCENARIOS</div>
            <h2>Step Directly Into Clinical Environments</h2>
          </div>
        </div>
        <div class="scene-grid">
          ${featured.map((f, i) => `
            <button class="scene-card" data-featured="${i}">
              <div class="scene-card-banner"><span>${f.icon}</span><span class="badge">3D</span></div>
              <div class="scene-card-body"><h4>${esc(f.title)}</h4><p>${esc(f.desc)}</p></div>
            </button>
          `).join('')}
        </div>
      </section>

      <section class="home-section">
        <div class="home-sec-head">
          <div>
            <div class="mv-kicker">YOUR SNAPSHOT</div>
            <h2>Learning Progress & Milestones</h2>
          </div>
          <button class="mv-btn-ghost" data-go="learning">Open My Learning →</button>
        </div>
        <div class="stat-row">
          <div class="card stat-card"><strong>${state.xp}</strong><span>Total XP Earned</span></div>
          <div class="card stat-card"><strong>${state.savedVocab.length}</strong><span>Saved Medical Terms</span></div>
          <div class="card stat-card"><strong>${state.completedUnits.length}/${DATA.courses.length}</strong><span>Academy Units Completed</span></div>
          <div class="card stat-card"><strong>${state.simReports.length}</strong><span>AI Simulation Reports</span></div>
        </div>
      </section>
    `;

    el.querySelectorAll('[data-go]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.go, { room: btn.dataset.room }));
    });
    el.querySelectorAll('[data-featured]').forEach((btn) => {
      btn.addEventListener('click', () => featured[+btn.dataset.featured].action());
    });
  }

  /* ==================== 2. VIRTUAL HOSPITAL (5-Zone + MedVille3D) ==================== */
  function enterVirtualHospital(roomId) {
    if (roomId) state.vhRoom = roomId;
    renderVhLeft();
    renderVhQuickRight();

    const container = document.getElementById('world3d');
    const labels = document.getElementById('labelLayer');
    if (!vhInitialized && window.MedVille3D && container) {
      try {
        window.MedVille3D.init(container, labels, {
          onSelect: handleVhSelect
        });
        vhInitialized = true;
      } catch (err) {
        console.error('3D init error, enabling 2D fallback:', err);
        state.vhNon3D = true;
      }
    }
    setTimeout(() => {
      if (window.MedVille3D) {
        const quests = LEGACY.quests || [];
        const q = quests[state.vhQuestIdx % (quests.length || 1)] || null;
        window.MedVille3D.resize();
        window.MedVille3D.setView(state.vhRoom || 'town', state.vhFoundIds || [], q);
      }
      renderVhFallback();
    }, 60);
  }

  function renderVhLeft() {
    const loc = DATA.campusLocations.find((l) => l.id === state.vhRoom) || DATA.campusLocations[0];
    const titleEl = document.getElementById('vhSceneTitle');
    if (titleEl) titleEl.textContent = loc.name;

    const quests = LEGACY.quests || [];
    const q = quests[state.vhQuestIdx % (quests.length || 1)];
    const qBox = document.getElementById('vhQuestBox');
    if (qBox && q) {
      qBox.innerHTML = `
        <div class="mv-kicker">TASK ${q.step}/${quests.length}</div>
        <div class="q-en">${esc(q.title)}</div>
        <div class="q-zh">${esc(q.zh)}</div>
        <div class="vh-quest-hint hidden" id="vhQuestHint">${esc(q.hint || '')}</div>
      `;
    }

    const listEl = document.getElementById('vhLocList');
    if (listEl) {
      listEl.innerHTML = DATA.campusLocations.map((l) => `
        <button class="vh-loc-btn ${l.id === state.vhRoom ? 'active' : ''}" data-loc="${l.id}">
          <span class="loc-ic">${l.icon}</span>
          <div><strong>${esc(l.name)}</strong><span>${esc(l.zh)}</span></div>
        </button>
      `).join('');
      listEl.querySelectorAll('.vh-loc-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = DATA.campusLocations.find((x) => x.id === btn.dataset.loc);
          if (!item) return;
          if (item.type === 'route') { navigate(item.route); return; }
          state.vhRoom = item.id;
          const quests = LEGACY.quests || [];
          const q = quests[state.vhQuestIdx % (quests.length || 1)] || null;
          if (window.MedVille3D && !state.vhNon3D) window.MedVille3D.setView(item.id, state.vhFoundIds || [], q);
          renderVhLeft();
          renderVhFallback();
        });
      });
    }
  }

  function renderVhFallback() {
    const fb = document.getElementById('vhFallback');
    if (!fb) return;
    fb.classList.toggle('hidden', !state.vhNon3D);
    if (!state.vhNon3D) return;
    const room = LEGACY.rooms && LEGACY.rooms[state.vhRoom];
    const items = room && room.items ? room.items : [];
    fb.innerHTML = `
      <div class="mv-kicker">ACCESSIBLE 2D MODE</div>
      <h2 style="color:var(--navy);margin:4px 0">${room ? esc(room.name || room.id) : 'Medical Campus Plaza'}</h2>
      <p class="muted sm">Browse all departments and interactive learning items without WebGL 3D.</p>
      <div class="vh-fallback-grid">
        ${room ? items.map((it) => `
          <button class="card vocab-mini" data-fb-item="${esc(it.id)}">
            <strong>${esc(it.label || it.en || it.id)}</strong>
            <span>${esc(it.zh || it.kind || 'Inspect item')}</span>
          </button>
        `).join('') : DATA.campusLocations.filter((l) => l.type === '3d' && l.id !== 'town').map((l) => `
          <button class="card vocab-mini" data-fb-room="${l.id}">
            <strong>${l.icon} ${esc(l.name)}</strong>
            <span>${esc(l.desc)}</span>
          </button>
        `).join('')}
      </div>
    `;
    fb.querySelectorAll('[data-fb-room]').forEach((b) => {
      b.addEventListener('click', () => { state.vhRoom = b.dataset.fbRoom; renderVhLeft(); renderVhFallback(); });
    });
    fb.querySelectorAll('[data-fb-item]').forEach((b) => {
      b.addEventListener('click', () => {
        const it = items.find((x) => x.id === b.dataset.fbItem);
        if (it) handleVhSelect({ type: 'item', data: it });
      });
    });
  }

  function renderVhQuickRight() {
    const quick = document.getElementById('vhQuickCards');
    if (!quick) return;
    quick.innerHTML = DATA.vocabulary.slice(0, 4).map((v) => `
      <button class="vocab-mini" data-qvocab="${esc(v.word)}">
        <strong>${esc(v.word)}</strong>
        <span>${esc(v.ipa)} · ${esc(v.zh)}</span>
      </button>
    `).join('');
    quick.querySelectorAll('[data-qvocab]').forEach((b) => {
      b.addEventListener('click', () => showVocabInRight(b.dataset.qvocab));
    });
  }

  function handleVhSelect(entry) {
    if (!entry) return;
    if (entry.type === 'building') {
      const targetRoom = entry.roomId || entry.id;
      if (targetRoom) {
        state.vhRoom = targetRoom;
        const quests = LEGACY.quests || [];
        const q = quests[state.vhQuestIdx % (quests.length || 1)] || null;
        if (window.MedVille3D) window.MedVille3D.setView(targetRoom, state.vhFoundIds || [], q);
        renderVhLeft();
        renderVhFallback();
      }
      return;
    }
    const item = entry.item || entry.data || entry;
    if (item && item.id && !(state.vhFoundIds || []).includes(item.id)) {
      if (!Array.isArray(state.vhFoundIds)) state.vhFoundIds = [];
      state.vhFoundIds.push(item.id);
    }
    const right = document.getElementById('vhRight');
    if (!right) return;

    const term = item.term || item.label || item.en || item.name || 'Clinical Item';
    // Check if there is a rich MEDVERSE vocab card matching this item
    const matched = DATA.vocabulary.find((v) =>
      term.toLowerCase().includes(v.word.toLowerCase()) || v.word.toLowerCase().includes(term.toLowerCase())
    );
    if (matched) { showVocabInRight(matched.word); return; }

    const isNpc = item.kind === 'npc' || !!item.dialogue;
    const line = item.prompt || item.say || item.line || item.tip || item.zh || 'Tap Listen to hear natural clinical pronunciation.';
    const saved = state.savedVocab.includes(term);

    right.innerHTML = `
      <div class="vc-head">
        <div class="mv-kicker">${isNpc ? 'CLINICAL NPC' : '3D OBJECT CARD'}</div>
        <div class="vc-word">${esc(term)}</div>
        <div class="vc-meta">${esc(item.role || state.vhRoom.toUpperCase())} ${item.ipa ? '· ' + esc(item.ipa) : ''}</div>
      </div>
      <div class="vc-sec"><label>Meaning / Context</label><p>${esc(item.zh || item.meaning || line)}</p></div>
      ${item.note ? `<div class="vc-sec"><label>Clinical Note</label><p>${esc(item.note)}</p></div>` : ''}
      ${item.example ? `<div class="vc-sec"><label>Example</label><p>“${esc(item.example)}”</p></div>` : ''}
      <div class="vc-actions">
        <button class="mv-btn-primary sm" id="vhSpeakTerm">🔊 Listen</button>
        <button class="mv-btn-secondary sm" id="vhSlowTerm">🐢 Slow</button>
        <button class="mv-btn-ghost sm" id="vhSaveTerm">${saved ? '✓ Saved' : '＋ Save'}</button>
      </div>
      ${isNpc ? `
        <div class="vc-sec" style="margin-top:16px">
          <label>Quick Practice</label>
          <p class="sm muted">${esc(line)}</p>
          <button class="dlg-opt" id="vhJumpSim">Launch Full AI Standardized Patient Simulation →</button>
        </div>
      ` : ''}
    `;
    addXp(5);
    document.getElementById('vhSpeakTerm').addEventListener('click', () => speak(item.say || term, 1));
    document.getElementById('vhSlowTerm').addEventListener('click', () => speak(item.say || term, 0.78));
    document.getElementById('vhSaveTerm').addEventListener('click', () => { toggleSaveVocab(term); handleVhSelect(entry); });
    const simBtn = document.getElementById('vhJumpSim');
    if (simBtn) simBtn.addEventListener('click', () => navigate('simulation'));
  }

  function showVocabInRight(word) {
    const v = DATA.vocabulary.find((x) => x.word.toLowerCase() === word.toLowerCase());
    const right = document.getElementById('vhRight');
    if (!v || !right) return;
    const saved = state.savedVocab.includes(v.word);
    right.innerHTML = `
      <div class="vc-head">
        <div class="mv-kicker">MEDICAL VOCABULARY CARD</div>
        <div class="vc-word">${esc(v.word)}</div>
        <div class="vc-meta">${esc(v.ipa)} · ${esc(v.pos)} · <span class="badge teal">${v.level}</span></div>
      </div>
      <div class="vc-sec"><label>中文释义</label><p>${esc(v.zh)}</p></div>
      <div class="vc-sec"><label>Definition</label><p>${esc(v.definition)}</p></div>
      <div class="vc-sec"><label>Word Root</label><p>${esc(v.root)}</p></div>
      <div class="vc-sec"><label>Clinical Example</label><p>“${esc(v.example)}”<br><span class="muted sm">${esc(v.exampleZh)}</span></p></div>
      <div class="vc-sec"><label>Common Collocations</label><div class="chip-wrap">${v.collocations.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div></div>
      ${v.polysemy ? `<div class="vc-sec"><label>Polysemy · 一词多义</label>${v.polysemy.map((p) => `<p class="sm"><strong>${esc(p.ctx)}:</strong> ${esc(p.meaning)}</p>`).join('')}</div>` : ''}
      <div class="vc-sec"><label>Related Terms</label><p class="sm">${v.related.map(esc).join(' · ')}</p></div>
      <div class="vc-actions">
        <button class="mv-btn-primary sm" id="vcPlay">🔊 Listen</button>
        <button class="mv-btn-secondary sm" id="vcPlayEx">▶ Example</button>
        <button class="mv-btn-ghost sm" id="vcSave">${saved ? '✓ Saved' : '＋ Save'}</button>
      </div>
      <div class="vc-sec" style="margin-top:12px"><span class="muted sm">Source: ${esc(v.scene)} · ${esc(v.specialty)}</span></div>
    `;
    document.getElementById('vcPlay').addEventListener('click', () => speak(v.word));
    document.getElementById('vcPlayEx').addEventListener('click', () => speak(v.example));
    document.getElementById('vcSave').addEventListener('click', () => { toggleSaveVocab(v.word); showVocabInRight(v.word); });
  }

  /* ==================== 3. MEDICAL ACADEMY (12 Units × 7 Parts) ==================== */
  function renderAcademy() {
    const el = document.getElementById('view-academy');
    const selected = DATA.courses.find((u) => u.id === state.selectedUnitId);

    el.innerHTML = `
      <div class="mv-page">
        <div class="mv-page-head">
          <div>
            <div class="mv-kicker">STRUCTURED CURRICULUM</div>
            <h1>Medical Academy</h1>
            <p>12 clinical communication units integrating Vocabulary, Listening, Speaking, Reading, Writing, Simulation & Review.</p>
          </div>
          <span class="badge teal">${state.completedUnits.length} / ${DATA.courses.length} Completed</span>
        </div>

        ${selected ? renderUnitDetail(selected) : `
          <div class="grid-3">
            ${DATA.courses.map((u) => {
              const done = state.completedUnits.includes(u.id);
              return `
                <button class="card unit-card ${done ? 'done' : ''}" data-unit="${u.id}">
                  <div class="mod-top">
                    <span class="mod-num">${u.code} · ${u.level}</span>
                    ${done ? '<span class="badge ok">✓ Done</span>' : `<span class="muted sm">${u.minutes} min</span>`}
                  </div>
                  <h3 style="font-size:16px;color:var(--navy)">${esc(u.title)}</h3>
                  <p class="sm muted">${esc(u.zh)}</p>
                  <div class="chip-wrap" style="margin-top:6px">${u.vocab.map((w) => `<span class="chip">${esc(w)}</span>`).join('')}</div>
                </button>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    el.querySelectorAll('[data-unit]').forEach((b) => {
      b.addEventListener('click', () => { state.selectedUnitId = b.dataset.unit; renderAcademy(); });
    });
    const backBtn = document.getElementById('unitBack');
    if (backBtn) backBtn.addEventListener('click', () => { state.selectedUnitId = null; renderAcademy(); });
    if (selected) bindUnitDetailEvents(selected);
  }

  function renderUnitDetail(u) {
    const done = state.completedUnits.includes(u.id);
    return `
      <div class="card">
        <div class="mv-page-head" style="margin-bottom:14px">
          <div>
            <button class="mv-btn-ghost sm" id="unitBack">← All 12 Units</button>
            <h2 style="color:var(--navy);margin-top:10px">${u.code}: ${esc(u.title)}</h2>
            <p class="muted">${esc(u.zh)} · Level ${u.level} · ${u.minutes} min</p>
          </div>
          <div class="mv-head-actions">
            <button class="mv-btn-secondary sm" id="unitEnter3D">Enter Scene (${u.scene.toUpperCase()})</button>
            <button class="mv-btn-primary sm" id="unitMarkDone">${done ? '✓ Completed' : 'Mark Complete (+25 XP)'}</button>
          </div>
        </div>

        <div class="grid-2">
          <div class="skill-box">
            <h4>1. Vocabulary</h4>
            <div class="chip-wrap">${u.vocab.map((w) => `<button class="chip" data-speak="${esc(w)}">🔊 ${esc(w)}</button>`).join('')}</div>
          </div>
          <div class="skill-box">
            <h4>2. Listening</h4>
            <p class="sm">“${esc(u.listening)}”</p>
            <div style="margin-top:8px;display:flex;gap:6px">
              <button class="mv-btn-primary sm" data-speak="${esc(u.listening)}">🔊 Play</button>
              <button class="mv-btn-ghost sm" data-slow="${esc(u.listening)}">0.8× Slow</button>
            </div>
          </div>
          <div class="skill-box">
            <h4>3. Speaking (Shadowing)</h4>
            <p class="sm">Repeat aloud clearly: <strong>“${esc(u.speaking)}”</strong></p>
            <button class="mv-btn-secondary sm" style="margin-top:8px" data-speak="${esc(u.speaking)}">🔊 Hear Model</button>
          </div>
          <div class="skill-box">
            <h4>4. Reading</h4>
            <p class="sm">${esc(u.reading)}</p>
          </div>
          <div class="skill-box">
            <h4>5. Writing Practice</h4>
            <p class="sm">${esc(u.writing)}</p>
            <textarea rows="2" placeholder="Draft your clinical sentence here..." style="width:100%;margin-top:8px;padding:8px;border:1px solid var(--border);border-radius:8px"></textarea>
          </div>
          <div class="skill-box">
            <h4>6. Review Check</h4>
            <p class="sm"><strong>${esc(u.quiz.q)}</strong></p>
            <div style="margin-top:6px">
              ${u.quiz.opts.map((o, i) => `<button class="dlg-opt" data-uquiz="${i}">${esc(o)}</button>`).join('')}
            </div>
            <div id="unitQuizFeedback" class="sm" style="margin-top:6px"></div>
          </div>
        </div>
      </div>
    `;
  }

  function bindUnitDetailEvents(u) {
    document.getElementById('unitEnter3D').addEventListener('click', () => navigate('hospital', { room: u.scene }));
    document.getElementById('unitMarkDone').addEventListener('click', () => {
      if (!state.completedUnits.includes(u.id)) {
        state.completedUnits.push(u.id);
        addXp(25, `Completed ${u.code}`);
        renderAcademy();
      }
    });
    document.querySelectorAll('#view-academy [data-speak]').forEach((b) => {
      b.addEventListener('click', () => speak(b.dataset.speak, 1));
    });
    document.querySelectorAll('#view-academy [data-slow]').forEach((b) => {
      b.addEventListener('click', () => speak(b.dataset.slow, 0.78));
    });
    document.querySelectorAll('[data-uquiz]').forEach((b) => {
      b.addEventListener('click', () => {
        const ok = +b.dataset.uquiz === u.quiz.ans;
        const fb = document.getElementById('unitQuizFeedback');
        fb.style.color = ok ? 'var(--success)' : 'var(--danger)';
        fb.textContent = ok ? '✓ Correct! Natural, clinically safe expression.' : 'Not quite — try the option that is polite, plain, and specific.';
        if (ok) addXp(10, 'Unit Quiz Correct');
      });
    });
  }

  /* ==================== 4. ANATOMY LAB (3D Layered Human Body) ==================== */
  function enterAnatomyLab(organId) {
    if (organId) state.selectedOrganId = organId;
    renderAnatomyLayerControls();
    renderAnatomyDetail(state.selectedOrganId);

    const container = document.getElementById('anatomy3d');
    if (window.Anatomy3D && container) {
      setTimeout(() => {
        window.Anatomy3D.init(container, (clickedId) => {
          state.selectedOrganId = clickedId;
          if (!state.organsVisited.includes(clickedId)) {
            state.organsVisited.push(clickedId);
            addXp(10, `Explored ${DATA.organs[clickedId].name}`);
          }
          renderAnatomyDetail(clickedId);
        });
        window.Anatomy3D.resize();
        window.Anatomy3D.focusOrgan(state.selectedOrganId);
        anatomyInitialized = true;
      }, 40);
    }
  }

  function renderAnatomyLayerControls() {
    const list = document.getElementById('anatomyLayerList');
    if (list) {
      list.innerHTML = DATA.anatomySystems.map((s) => `
        <label class="an-layer-toggle">
          <span><span class="an-layer-dot" style="background:${s.color}"></span>${esc(s.name)}</span>
          <input type="checkbox" checked data-layer="${s.id}" />
        </label>
      `).join('');
      list.querySelectorAll('[data-layer]').forEach((cb) => {
        cb.addEventListener('change', () => {
          if (window.Anatomy3D) window.Anatomy3D.setLayerVisible(cb.dataset.layer, cb.checked);
        });
      });
    }
    const chips = document.getElementById('anatomyOrganChips');
    if (chips) {
      chips.innerHTML = Object.keys(DATA.organs).map((id) => `
        <button class="chip ${id === state.selectedOrganId ? 'active' : ''}" data-organ="${id}">${esc(DATA.organs[id].name)}</button>
      `).join('');
      chips.querySelectorAll('[data-organ]').forEach((b) => {
        b.addEventListener('click', () => {
          state.selectedOrganId = b.dataset.organ;
          if (!state.organsVisited.includes(b.dataset.organ)) {
            state.organsVisited.push(b.dataset.organ);
            addXp(10, `Explored ${DATA.organs[b.dataset.organ].name}`);
          }
          if (window.Anatomy3D) window.Anatomy3D.focusOrgan(b.dataset.organ);
          renderAnatomyLayerControls();
          renderAnatomyDetail(b.dataset.organ);
        });
      });
    }
  }

  function renderAnatomyDetail(organId) {
    const o = DATA.organs[organId] || DATA.organs.heart;
    const el = document.getElementById('anatomyDetail');
    if (!el) return;
    el.innerHTML = `
      <div class="vc-head">
        <div class="mv-kicker">${esc(o.system.toUpperCase())} SYSTEM</div>
        <div class="vc-word">${esc(o.name)} · ${esc(o.zh)}</div>
        <div class="vc-meta">${esc(o.ipa)}</div>
      </div>
      <div class="vc-actions" style="margin-top:0;margin-bottom:10px">
        <button class="mv-btn-primary sm" id="anSpeak">🔊 Listen</button>
        <button class="mv-btn-ghost sm" id="anSave">＋ Save Term</button>
      </div>
      <div class="vc-sec"><label>Definition</label><p>${esc(o.definition)}</p></div>
      <div class="vc-sec"><label>Physiology</label><p>${esc(o.physiology)}</p></div>
      <div class="vc-sec">
        <label>Key Substructures</label>
        ${o.structures.map((s) => `
          <div class="an-struct-item">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>${esc(s.name)} · ${esc(s.zh)}</strong>
              <button class="mv-btn-ghost sm" data-an-say="${esc(s.name)}">🔊</button>
            </div>
            <p>${esc(s.note)}</p>
          </div>
        `).join('')}
      </div>
      <div class="vc-sec"><label>Related Conditions</label><div class="chip-wrap">${o.diseases.map((d) => `<span class="chip">${esc(d)}</span>`).join('')}</div></div>
      <div class="vc-actions">
        <button class="mv-btn-secondary sm" id="anGoCourse">Open Linked Unit</button>
        <button class="mv-btn-ghost sm" id="anGoScene">Visit in 3D Hospital</button>
      </div>
    `;
    document.getElementById('anSpeak').addEventListener('click', () => speak(o.name));
    document.getElementById('anSave').addEventListener('click', () => toggleSaveVocab(o.name));
    document.getElementById('anGoCourse').addEventListener('click', () => navigate('academy', { unitId: o.linkedCourse }));
    document.getElementById('anGoScene').addEventListener('click', () => navigate('hospital', { room: o.linkedScene }));
    el.querySelectorAll('[data-an-say]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.anSay)));
  }

  function openAnatomyQuiz() {
    const box = document.getElementById('anatomyQuizBox');
    box.classList.remove('hidden');
    let idx = 0, correct = 0;
    const renderQ = () => {
      if (idx >= DATA.anatomyQuiz.length) {
        box.innerHTML = `
          <h3>Anatomy Quiz Complete!</h3>
          <p style="margin:8px 0">Score: <strong>${correct} / ${DATA.anatomyQuiz.length}</strong></p>
          <button class="mv-btn-primary sm" id="aqClose">Close</button>
        `;
        addXp(correct * 8, 'Anatomy Quiz');
        document.getElementById('aqClose').addEventListener('click', () => box.classList.add('hidden'));
        return;
      }
      const q = DATA.anatomyQuiz[idx];
      box.innerHTML = `
        <div class="mv-kicker">ANATOMY QUIZ · ${idx + 1}/${DATA.anatomyQuiz.length}</div>
        <h3 style="margin:6px 0 12px;color:var(--navy)">${esc(q.q)}</h3>
        ${q.opts.map((o, i) => `<button class="dlg-opt" data-aq="${i}">${esc(o)}</button>`).join('')}
        <div id="aqFb" class="sm" style="margin-top:8px"></div>
      `;
      box.querySelectorAll('[data-aq]').forEach((b) => {
        b.addEventListener('click', () => {
          const ok = +b.dataset.aq === q.ans;
          if (ok) correct++;
          const fb = document.getElementById('aqFb');
          fb.style.color = ok ? 'var(--success)' : 'var(--danger)';
          fb.textContent = (ok ? '✓ Correct! ' : 'Not quite. ') + q.exp;
          setTimeout(() => { idx++; renderQ(); }, 1050);
        });
      });
    };
    renderQ();
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ==================== 5. AI CLINICAL SIMULATION (Fixed-Case, 3 Levels, 6 Stages) ==================== */
  function selectSimCase(caseId) {
    state.simCaseId = caseId;
    state.simStageIdx = 0;
    state.simScores = [];
    state.simFinishedReport = null;
    const c = DATA.simulations.find((s) => s.id === caseId) || DATA.simulations[0];
    state.simTranscript = [{ role: 'patient', text: c.stages[0].patient }];
  }

  function renderSimulation() {
    const el = document.getElementById('view-simulation');
    const c = DATA.simulations.find((s) => s.id === state.simCaseId) || DATA.simulations[0];
    if (state.simTranscript.length === 0) selectSimCase(c.id);
    const stage = c.stages[state.simStageIdx];

    el.innerHTML = `
      <div class="mv-page">
        <div class="mv-page-head">
          <div>
            <div class="mv-kicker">STANDARDIZED PATIENT SIMULATION</div>
            <h1>AI Clinical Simulation</h1>
            <p>Controlled virtual cases with fixed facts, 3 difficulty modes, 6-stage history taking, and structured language feedback reports.</p>
          </div>
          <div class="chip-wrap">
            ${['guided', 'semi', 'free'].map((m) => `
              <button class="chip ${state.simMode === m ? 'active' : ''}" data-sim-mode="${m}">
                ${m === 'guided' ? 'Level 1: Guided' : m === 'semi' ? 'Level 2: Semi-open' : 'Level 3: Free'}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="sim-layout">
          <div class="card">
            <div class="mv-kicker" style="margin-bottom:8px">CASE SELECTION</div>
            ${DATA.simulations.map((s) => `
              <button class="vocab-mini" style="width:100%;margin-bottom:8px;${s.id === c.id ? 'border-color:var(--teal);background:var(--ice)' : ''}" data-sim-case="${s.id}">
                <strong>${esc(s.code)} — ${esc(s.name)}</strong>
                <span>${esc(s.dept)} · ${esc(s.chiefComplaint)}</span>
              </button>
            `).join('')}

            <div style="border-top:1px solid var(--border);margin-top:12px;padding-top:12px">
              <div class="mv-kicker">CASE BRIEF</div>
              <p class="sm" style="margin-top:4px"><strong>${esc(c.age)}yo ${esc(c.sex)}</strong> · ${esc(c.persona)}</p>
              <p class="sm muted" style="margin-top:4px">${esc(c.summary)}</p>
              ${state.simMode !== 'free' ? `
                <ul class="sm" style="margin:8px 0 0 16px;color:var(--muted)">
                  ${c.facts.map((f) => `<li>${esc(f)}</li>`).join('')}
                </ul>
              ` : '<p class="sm muted" style="margin-top:6px">Free mode: gather all case facts through your own questions.</p>'}
              <button class="mv-btn-ghost sm" style="margin-top:12px;width:100%" id="simRestart">↺ Restart Consultation</button>
            </div>
          </div>

          <div class="card">
            <div class="sim-stages">
              ${DATA.simStages.map((st, i) => `
                <span class="sim-stage-dot ${i < state.simStageIdx ? 'done' : i === state.simStageIdx && !state.simFinishedReport ? 'active' : ''}">${st.label}</span>
              `).join('')}
            </div>

            ${state.simFinishedReport ? renderSimReport(state.simFinishedReport) : `
              <div id="simChat" style="min-height:220px;margin-bottom:14px">
                ${state.simTranscript.map((m) => `
                  <div class="sim-bubble ${m.role}">
                    ${m.role === 'patient' ? `<strong>${esc(c.name)}:</strong> ` : m.role === 'coach' ? '<strong>Language Coach:</strong> ' : '<strong>You:</strong> '}
                    ${esc(m.text)}
                    ${m.role === 'patient' ? `<button class="mv-btn-ghost sm" style="margin-left:8px;padding:2px 7px" data-sim-say="${esc(m.text)}">🔊</button>` : ''}
                  </div>
                `).join('')}
              </div>

              ${state.simMode !== 'free' ? `<p class="sm" style="color:var(--teal-dark);font-weight:600;margin-bottom:6px">Goal: ${esc(stage.prompt)}</p>` : ''}

              ${state.simMode === 'guided' ? stage.options.map((opt, idx) => `
                <button class="dlg-opt" data-sim-opt="${idx}">${esc(opt.text)}</button>
              `).join('') : `
                <div class="sim-input-row">
                  <input id="simFreeInput" type="text" placeholder="Type your clinical question or response in English..." />
                  <button class="mv-btn-primary" id="simFreeSend">Send</button>
                </div>
                ${state.simMode === 'semi' ? `
                  <div style="margin-top:8px">
                    <span class="muted sm">Suggested phrase: </span>
                    <button class="chip" id="simUseHint">${esc(stage.options[0].text)}</button>
                  </div>
                ` : ''}
              `}
            `}
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll('[data-sim-mode]').forEach((b) => {
      b.addEventListener('click', () => { state.simMode = b.dataset.simMode; renderSimulation(); });
    });
    el.querySelectorAll('[data-sim-case]').forEach((b) => {
      b.addEventListener('click', () => { selectSimCase(b.dataset.simCase); renderSimulation(); });
    });
    document.getElementById('simRestart').addEventListener('click', () => { selectSimCase(c.id); renderSimulation(); });
    el.querySelectorAll('[data-sim-say]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.simSay)));

    el.querySelectorAll('[data-sim-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        const opt = stage.options[+b.dataset.simOpt];
        advanceSim(c, opt.text, opt.score, opt.coach, opt.text !== stage.options[0].text ? stage.options[0].text : null);
      });
    });

    const freeSend = document.getElementById('simFreeSend');
    if (freeSend) {
      freeSend.addEventListener('click', () => {
        const val = (document.getElementById('simFreeInput').value || '').trim();
        if (!val) return;
        const lower = val.toLowerCase();
        const hits = stage.keywords.filter((k) => lower.includes(k)).length;
        const score = Math.min(20, 10 + hits * 4);
        const coach = hits >= 2
          ? 'Strong, natural clinical question covering the target information.'
          : `Good attempt! Consider including a key phrase like: “${stage.options[0].text}”`;
        advanceSim(c, val, score, coach, hits < 2 ? stage.options[0].text : null);
      });
    }
    const hintBtn = document.getElementById('simUseHint');
    if (hintBtn) hintBtn.addEventListener('click', () => {
      document.getElementById('simFreeInput').value = stage.options[0].text;
    });
  }

  function advanceSim(c, userText, score, coach, betterExpr) {
    state.simTranscript.push({ role: 'user', text: userText });
    state.simTranscript.push({ role: 'coach', text: coach });
    state.simScores.push({ score, original: userText, better: betterExpr });
    state.simStageIdx++;

    if (state.simStageIdx >= c.stages.length) {
      const avg = Math.round((state.simScores.reduce((a, b) => a + b.score, 0) / (c.stages.length * 20)) * 100);
      const report = {
        caseName: `${c.code} — ${c.name}`,
        date: new Date().toLocaleDateString(),
        overall: avg,
        metrics: {
          Vocabulary: Math.min(100, avg + 3),
          Grammar: Math.min(100, Math.max(55, avg - 2)),
          Fluency: Math.min(100, Math.max(55, avg - 4)),
          Pronunciation: Math.min(100, avg + 1),
          Clarity: Math.min(100, avg + 2),
          Communication: avg
        },
        coaching: state.simScores.filter((s) => s.better).slice(0, 2),
        sampleFix: state.simScores.find((s) => s.better) || {
          original: 'You have pain in chest?',
          better: 'Are you experiencing any chest pain?'
        }
      };
      state.simFinishedReport = report;
      state.simReports.unshift(report);
      addXp(30, 'Completed AI Simulation');
    } else {
      const nextText = c.stages[state.simStageIdx].patient;
      state.simTranscript.push({ role: 'patient', text: nextText });
      speak(nextText);
    }
    renderSimulation();
  }

  function renderSimReport(r) {
    return `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-bottom:1px solid var(--border);padding-bottom:14px;margin-bottom:14px">
          <div>
            <div class="mv-kicker">CLINICAL COMMUNICATION REPORT</div>
            <h2 style="color:var(--navy)">${esc(r.caseName)}</h2>
            <p class="sm muted">Date: ${esc(r.date)} · Language evaluation only (not clinical diagnosis competence).</p>
          </div>
          <div style="text-align:right">
            <div style="font-size:38px;font-weight:800;color:var(--teal-dark);line-height:1">${r.overall}</div>
            <div class="sm muted">Language Score / 100</div>
          </div>
        </div>
        <div class="grid-2">
          <div>
            <h4 style="color:var(--navy);margin-bottom:8px">6-Dimension Breakdown</h4>
            ${Object.entries(r.metrics).map(([k, v]) => `
              <div class="score-bar">
                <div class="score-bar-head"><span>${k}</span><strong>${v}</strong></div>
                <div class="score-track"><div class="score-fill" style="width:${v}%"></div></div>
              </div>
            `).join('')}
          </div>
          <div>
            <h4 style="color:var(--navy);margin-bottom:8px">Expression Coaching</h4>
            <div class="skill-box">
              <h4>Original</h4>
              <p class="sm">“${esc(r.sampleFix.original)}”</p>
              <h4 style="margin-top:8px">Recommended</h4>
              <p class="sm" style="color:var(--success)"><strong>“${esc(r.sampleFix.better)}”</strong></p>
            </div>
            <div class="skill-box">
              <h4>Next Recommendations</h4>
              <p class="sm">Review related terms in Medical Library, practice Present Perfect in Grammar, and retry in Level 3 Free Mode.</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== 6. MEDICAL LIBRARY ==================== */
  function renderLibrary() {
    const el = document.getElementById('view-library');
    const tabs = [
      ['dictionary', 'Dictionary & UK/US'],
      ['roots', 'Word Roots'],
      ['expressions', 'Clinical Expressions'],
      ['grammar', 'Medical Grammar'],
      ['abbreviations', 'Abbreviations'],
      ['cases', 'Case Library (10)'],
      ['reading', 'Reading Room']
    ];

    let body = '';
    if (state.libraryTab === 'dictionary') body = renderDictTab();
    if (state.libraryTab === 'roots') body = renderRootsTab();
    if (state.libraryTab === 'expressions') body = renderExprTab();
    if (state.libraryTab === 'grammar') body = renderGrammarTab();
    if (state.libraryTab === 'abbreviations') body = renderAbbrTab();
    if (state.libraryTab === 'cases') body = renderCasesTab();
    if (state.libraryTab === 'reading') body = renderReadingTab();

    el.innerHTML = `
      <div class="mv-page">
        <div class="mv-page-head">
          <div>
            <div class="mv-kicker">KNOWLEDGE GRAPH & REFERENCE</div>
            <h1>Medical Library</h1>
            <p>Searchable medical dictionary with polysemy, UK/US comparison, word-root networks, functional expressions, cases, and IMRaD reading.</p>
          </div>
        </div>
        <div class="tabs">
          ${tabs.map(([id, lbl]) => `<button class="tab-btn ${state.libraryTab === id ? 'active' : ''}" data-ltab="${id}">${lbl}</button>`).join('')}
        </div>
        <div id="libContent">${body}</div>
      </div>
    `;

    el.querySelectorAll('[data-ltab]').forEach((b) => {
      b.addEventListener('click', () => { state.libraryTab = b.dataset.ltab; renderLibrary(); });
    });
    bindLibraryEvents();
  }

  function renderDictTab() {
    const specialties = ['ALL', ...new Set(DATA.vocabulary.map((v) => v.specialty))];
    const q = state.dictQuery.toLowerCase().trim();
    const list = DATA.vocabulary.filter((v) => {
      const okQ = !q || [v.word, v.zh, v.definition, v.root, v.specialty].join(' ').toLowerCase().includes(q);
      const okS = state.dictSpecialty === 'ALL' || v.specialty === state.dictSpecialty;
      const okL = state.dictLevel === 'ALL' || v.level === state.dictLevel;
      return okQ && okS && okL;
    });

    return `
      <div class="search-bar">
        <input id="dictSearch" value="${esc(state.dictQuery)}" placeholder="Search English, 中文, root, or specialty..." />
        <select id="dictSpec">${specialties.map((s) => `<option ${state.dictSpecialty === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
        <select id="dictLvl">${['ALL', 'A2', 'B1', 'B2', 'C1'].map((l) => `<option ${state.dictLevel === l ? 'selected' : ''}>${l}</option>`).join('')}</select>
      </div>
      <div class="grid-2">
        ${list.map((v) => {
          const saved = state.savedVocab.includes(v.word);
          return `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                <div>
                  <h3 style="color:var(--navy)">${esc(v.word)}</h3>
                  <div class="sm muted">${esc(v.ipa)} · ${esc(v.pos)} · ${esc(v.specialty)}</div>
                </div>
                <span class="badge teal">${v.level}</span>
              </div>
              <p style="margin-top:8px;font-size:13.5px"><strong>${esc(v.zh)}</strong></p>
              <p class="sm muted" style="margin-top:4px">${esc(v.definition)}</p>
              <p class="sm" style="margin-top:6px"><em>Root:</em> ${esc(v.root)}</p>
              ${v.uk !== v.us ? `<p class="sm" style="margin-top:4px">UK: <strong>${esc(v.uk)}</strong> / US: <strong>${esc(v.us)}</strong></p>` : ''}
              ${v.polysemy ? `<div class="skill-box"><h4>Polysemy</h4>${v.polysemy.slice(0, 3).map((p) => `<p class="sm"><strong>${esc(p.ctx)}:</strong> ${esc(p.meaning)}</p>`).join('')}</div>` : ''}
              <div class="vc-actions">
                <button class="mv-btn-primary sm" data-speak="${esc(v.word)}">🔊 Listen</button>
                <button class="mv-btn-ghost sm" data-save-word="${esc(v.word)}">${saved ? '✓ Saved' : '＋ Save'}</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card" style="margin-top:22px">
        <h3 style="color:var(--navy);margin-bottom:10px">British (UK) vs American (US) Medical Terms</h3>
        <div style="overflow-x:auto">
          <table class="mv-table">
            <thead><tr><th>UK English</th><th>US English</th><th>中文</th></tr></thead>
            <tbody>
              ${DATA.ukUsDiffs.map((d) => `<tr><td>${esc(d.uk)}</td><td>${esc(d.us)}</td><td>${esc(d.zh)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderRootsTab() {
    return `
      <div class="grid-2">
        ${DATA.wordParts.map((wp) => `
          <div class="card" style="border-top:4px solid ${wp.color}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <h3 style="color:var(--navy);font-size:20px">${esc(wp.part)}</h3>
              <span class="badge">${esc(wp.type)}</span>
            </div>
            <p class="sm muted" style="margin:4px 0 10px">${esc(wp.meaning)}</p>
            <div class="chip-wrap">${wp.words.map((w) => `<button class="chip" data-speak="${esc(w.split(' (')[0])}">🔊 ${esc(w)}</button>`).join('')}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderExprTab() {
    return `
      <div class="grid-2">
        ${DATA.expressions.map((cat) => `
          <div class="card">
            <h3 style="color:var(--navy);margin-bottom:10px">${esc(cat.cat)}</h3>
            ${cat.items.map((it) => `
              <div class="skill-box">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
                  <div>
                    <strong style="font-size:13.5px;color:var(--navy)">${esc(it.en)}</strong>
                    <p class="sm muted">${esc(it.zh)}</p>
                  </div>
                  <button class="mv-btn-ghost sm" data-speak="${esc(it.en)}">🔊</button>
                </div>
              </div>
            `).join('')}
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderGrammarTab() {
    return `
      <div class="grid-2">
        ${DATA.grammar.map((g) => `
          <div class="card">
            <span class="badge teal">${esc(g.tense)}</span>
            <h3 style="color:var(--navy);margin-top:8px">${esc(g.use)}</h3>
            <p class="sm" style="margin-top:8px;color:var(--success)"><strong>✓ ${esc(g.ex)}</strong></p>
            <p class="sm" style="margin-top:4px;color:var(--danger);text-decoration:line-through">✗ ${esc(g.wrong)}</p>
            <p class="sm muted" style="margin-top:8px">${esc(g.tip)}</p>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderAbbrTab() {
    return `
      <div class="card" style="overflow-x:auto">
        <table class="mv-table">
          <thead><tr><th>Abbreviation</th><th>Full Form</th><th>中文</th><th>Context / Ambiguity Note</th></tr></thead>
          <tbody>
            ${DATA.abbreviations.map((a) => `
              <tr>
                <td><strong>${esc(a.abbr)}</strong></td>
                <td>${esc(a.full)}</td>
                <td>${esc(a.zh)}</td>
                <td class="sm muted">${esc(a.note)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderCasesTab() {
    return `
      <div class="grid-2">
        ${DATA.cases.map((cs) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="badge teal">${esc(cs.dept)}</span>
              <span class="badge">${esc(cs.level)}</span>
            </div>
            <h3 style="color:var(--navy);margin-top:8px">${esc(cs.title)} · ${esc(cs.zh)}</h3>
            <p class="sm muted" style="margin-top:4px">${esc(cs.complaint)}</p>
            <div class="chip-wrap" style="margin-top:10px">${cs.keywords.map((k) => `<span class="chip">${esc(k)}</span>`).join('')}</div>
            <div class="vc-actions">
              <button class="mv-btn-secondary sm" data-case-scene="${cs.scene}">Visit Scene</button>
              ${cs.sim ? `<button class="mv-btn-primary sm" data-case-sim="${cs.sim}">Launch AI Sim</button>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderReadingTab() {
    return DATA.readings.map((r) => {
      const done = state.readingsDone.includes(r.id);
      return `
        <div class="card" style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px">
            <div>
              <div class="mv-kicker">${esc(r.section)}</div>
              <h3 style="color:var(--navy);margin-top:4px">${esc(r.title)}</h3>
              <p class="sm muted">${esc(r.zh)} · Source: ${esc(r.source)}</p>
            </div>
            <button class="mv-btn-primary sm" data-speak="${esc(r.text)}">🔊 Listen</button>
          </div>
          <p style="margin-top:12px;font-size:14.5px;line-height:1.7">${esc(r.text)}</p>
          <div class="skill-box">
            <h4>Key Vocabulary</h4>
            <div class="chip-wrap">${r.highlights.map((h) => `<span class="chip"><strong>${esc(h.term)}</strong> · ${esc(h.zh)}</span>`).join('')}</div>
          </div>
          <p class="sm muted" style="margin-top:8px"><strong>Grammar / Structure Note:</strong> ${esc(r.sentenceNote)}</p>
          <div class="skill-box">
            <h4>Comprehension Check</h4>
            <p class="sm"><strong>${esc(r.q)}</strong></p>
            ${r.opts.map((o, i) => `<button class="dlg-opt" data-rq="${r.id}" data-ri="${i}" data-ra="${r.ans}">${esc(o)}</button>`).join('')}
            <div id="rfb-${r.id}" class="sm" style="margin-top:6px">${done ? '<span style="color:var(--success)">✓ Completed</span>' : ''}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function bindLibraryEvents() {
    const s = document.getElementById('dictSearch');
    if (s) s.addEventListener('input', () => { state.dictQuery = s.value; renderLibrary(); const n = document.getElementById('dictSearch'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } });
    const sp = document.getElementById('dictSpec');
    if (sp) sp.addEventListener('change', () => { state.dictSpecialty = sp.value; renderLibrary(); });
    const lv = document.getElementById('dictLvl');
    if (lv) lv.addEventListener('change', () => { state.dictLevel = lv.value; renderLibrary(); });

    document.querySelectorAll('#libContent [data-speak]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.speak)));
    document.querySelectorAll('[data-save-word]').forEach((b) => b.addEventListener('click', () => { toggleSaveVocab(b.dataset.saveWord); renderLibrary(); }));
    document.querySelectorAll('[data-case-scene]').forEach((b) => b.addEventListener('click', () => navigate('hospital', { room: b.dataset.caseScene })));
    document.querySelectorAll('[data-case-sim]').forEach((b) => b.addEventListener('click', () => navigate('simulation', { simId: b.dataset.caseSim })));
    document.querySelectorAll('[data-rq]').forEach((b) => {
      b.addEventListener('click', () => {
        const ok = +b.dataset.ri === +b.dataset.ra;
        const fb = document.getElementById(`rfb-${b.dataset.rq}`);
        fb.style.color = ok ? 'var(--success)' : 'var(--danger)';
        fb.textContent = ok ? '✓ Correct!' : 'Try again — re-read the key sentence carefully.';
        if (ok && !state.readingsDone.includes(b.dataset.rq)) {
          state.readingsDone.push(b.dataset.rq);
          addXp(15, 'Reading Completed');
        }
      });
    });
  }

  /* ==================== 7. MY LEARNING (SRS, Goals, Achievements, Backup) ==================== */
  function renderLearning() {
    const el = document.getElementById('view-learning');
    const pct = Math.min(100, Math.round((state.dailyMinutes / 30) * 100));
    const currentWord = state.savedVocab[srsReviewIdx % (state.savedVocab.length || 1)];
    const cardData = currentWord ? DATA.vocabulary.find((v) => v.word.toLowerCase() === currentWord.toLowerCase()) : null;

    el.innerHTML = `
      <div class="mv-page">
        <div class="mv-page-head">
          <div>
            <div class="mv-kicker">PERSONAL PROGRESS</div>
            <h1>My Learning</h1>
            <p>Track daily goals, review saved terms with SM-2 spaced repetition, monitor dual CEFR tracks, and back up your progress.</p>
          </div>
          <div class="mv-head-actions">
            <button class="mv-btn-secondary sm" id="btnExport">Export JSON</button>
            <button class="mv-btn-ghost sm" id="btnReset">Reset Data</button>
          </div>
        </div>

        <div class="grid-3" style="margin-bottom:18px">
          <div class="card">
            <div class="mv-kicker">TODAY'S GOAL</div>
            <h2 style="color:var(--navy);margin:6px 0">${state.dailyMinutes} / 30 min</h2>
            <div class="score-track"><div class="score-fill" style="width:${pct}%"></div></div>
            <p class="sm muted" style="margin-top:8px">Vocabulary · Listening · Dialogue · Reading</p>
          </div>
          <div class="card">
            <div class="mv-kicker">GENERAL ENGLISH</div>
            <h2 style="color:var(--navy);margin:6px 0">${state.generalCefr}</h2>
            <p class="sm muted">Everyday fluency reference (CEFR A1–C2)</p>
          </div>
          <div class="card">
            <div class="mv-kicker">MEDICAL ENGLISH</div>
            <h2 style="color:var(--teal-dark);margin:6px 0">${state.medicalCefr}</h2>
            <p class="sm muted">Clinical terminology & consultation proficiency</p>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom:18px">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
              <h3 style="color:var(--navy)">SM-2 Spaced Repetition (${state.savedVocab.length})</h3>
              ${currentWord ? `<button class="mv-btn-ghost sm" id="srsPlay">🔊 Pronounce</button>` : ''}
            </div>
            ${currentWord ? `
              <div class="flashcard" id="srsCard">
                <div class="mv-kicker">${srsFlipped ? 'DEFINITION & EXAMPLE' : 'TAP TO REVEAL'}</div>
                <h2 style="margin:12px 0">${esc(currentWord)}</h2>
                ${srsFlipped ? `
                  <p style="font-size:15px"><strong>${esc(cardData ? cardData.zh : 'Saved medical term')}</strong></p>
                  <p class="sm muted" style="margin-top:6px">${esc(cardData ? cardData.definition : 'Practice using this term in a clinical sentence.')}</p>
                  ${cardData ? `<p class="sm" style="margin-top:6px"><em>“${esc(cardData.example)}”</em></p>` : ''}
                ` : '<p class="sm muted">Click this card to flip</p>'}
              </div>
              <div style="display:flex;gap:8px;margin-top:12px;justify-content:center">
                <button class="mv-btn-ghost sm" data-srs="again">Again (1d)</button>
                <button class="mv-btn-secondary sm" data-srs="good">Good (3d)</button>
                <button class="mv-btn-primary sm" data-srs="easy">Easy (7d)</button>
              </div>
            ` : '<p class="sm muted">No saved terms yet. Save words from the Virtual Hospital or Medical Library to start reviewing.</p>'}
          </div>

          <div class="card">
            <h3 style="color:var(--navy);margin-bottom:10px">Recent AI Simulation Reports</h3>
            ${state.simReports.length ? state.simReports.slice(0, 4).map((r) => `
              <div class="skill-box" style="display:flex;justify-content:space-between;align-items:center">
                <div><strong>${esc(r.caseName)}</strong><p class="sm muted">${esc(r.date)}</p></div>
                <span class="badge teal">${r.overall} / 100</span>
              </div>
            `).join('') : '<p class="sm muted">No completed simulations yet. <button class="mv-btn-ghost sm" id="goSimEmpty">Start Patient 001 →</button></p>'}
          </div>
        </div>

        <div class="card">
          <h3 style="color:var(--navy);margin-bottom:12px">Achievements</h3>
          <div class="grid-3">
            ${DATA.achievements.map((a) => {
              const unlocked = a.req(state);
              return `
                <div class="ach-card ${unlocked ? 'unlocked' : ''}">
                  <span class="ic">${a.icon}</span>
                  <div>
                    <strong style="font-size:13.5px;color:var(--navy)">${esc(a.name)}</strong>
                    <p class="sm muted">${esc(a.zh)}</p>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const srsCard = document.getElementById('srsCard');
    if (srsCard) srsCard.addEventListener('click', () => { srsFlipped = !srsFlipped; renderLearning(); });
    const srsPlay = document.getElementById('srsPlay');
    if (srsPlay) srsPlay.addEventListener('click', () => speak(currentWord));
    el.querySelectorAll('[data-srs]').forEach((b) => {
      b.addEventListener('click', () => {
        srsReviewIdx++; srsFlipped = false;
        addXp(b.dataset.srs === 'easy' ? 5 : 3, 'SRS Review');
        renderLearning();
      });
    });
    const goSimEmpty = document.getElementById('goSimEmpty');
    if (goSimEmpty) goSimEmpty.addEventListener('click', () => navigate('simulation'));
    document.getElementById('btnExport').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'medverse-progress.json';
      a.click();
      toast('Exported progress backup JSON');
    });
    document.getElementById('btnReset').addEventListener('click', () => {
      if (!confirm('Reset all local MEDVERSE learning progress?')) return;
      localStorage.removeItem(STORAGE_KEY);
      state = JSON.parse(JSON.stringify(defaultState));
      saveState();
      renderLearning();
      toast('Progress reset');
    });
  }

  /* ==================== Wire Global Controls ==================== */
  function init() {
    saveState();

    document.querySelectorAll('[data-route]').forEach((b) => {
      b.addEventListener('click', () => navigate(b.dataset.route));
    });
    document.getElementById('btnMobileNav').addEventListener('click', () => {
      document.getElementById('mvLinks').classList.toggle('open');
    });
    document.getElementById('btnGlobalAccent').addEventListener('click', () => {
      state.accent = state.accent === 'US' ? 'UK' : 'US';
      saveState();
      toast(`Audio accent set to ${state.accent}`);
    });

    // Virtual Hospital toolbar buttons
    document.getElementById('vhBtnPlaza').addEventListener('click', () => {
      state.vhRoom = 'town';
      const quests = LEGACY.quests || [];
      const q = quests[state.vhQuestIdx % (quests.length || 1)] || null;
      if (window.MedVille3D && !state.vhNon3D) window.MedVille3D.setView('town', state.vhFoundIds || [], q);
      renderVhLeft(); renderVhFallback();
    });
    document.getElementById('vhBtnNon3D').addEventListener('click', () => {
      state.vhNon3D = !state.vhNon3D;
      document.getElementById('vhBtnNon3D').textContent = state.vhNon3D ? '3D View' : '2D List';
      renderVhFallback();
    });
    document.getElementById('vhBtnTime').addEventListener('click', () => {
      if (!window.MedVille3D) return;
      const mode = window.MedVille3D.setTimeOfDay();
      document.getElementById('vhBtnTime').textContent = mode === 'day' ? '☀️ Day' : mode === 'sunset' ? '🌅 Sunset' : '🌙 Night';
    });
    document.getElementById('vhBtnCam').addEventListener('click', () => {
      if (!window.MedVille3D) return;
      const cm = window.MedVille3D.toggleCameraMode();
      document.getElementById('vhBtnCam').textContent = cm === 'top' ? '🗺 Top' : cm === 'follow' ? '🚶 Follow' : '🎥 Orbit';
    });
    document.getElementById('vhBtnPlayQuest').addEventListener('click', () => {
      const q = (LEGACY.quests || [])[state.vhQuestIdx];
      if (q) speak(q.title);
    });
    document.getElementById('vhBtnHint').addEventListener('click', () => {
      const h = document.getElementById('vhQuestHint');
      if (h) h.classList.toggle('hidden');
    });

    // Anatomy toolbar buttons
    document.getElementById('btnAnatomyReset').addEventListener('click', () => {
      if (window.Anatomy3D) window.Anatomy3D.resetCamera();
    });
    document.getElementById('btnAnatomyQuiz').addEventListener('click', openAnatomyQuiz);

    // Start on Home
    renderHome();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
