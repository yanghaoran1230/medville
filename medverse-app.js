// MedVille World 2.0 / MEDVERSE — Unified Application Engine
// Pure static JS (zero build step) · Honest evaluation · Clean real initial state

(function () {
  const DATA = window.MEDVERSE_DATA;
  const WORLD = window.MEDVILLE_WORLD;
  const LEGACY = window.MEDVILLE_DATA || { rooms: {}, quests: [] };
  const STORAGE_KEY = 'medville_world_v2';
  const BACKUP_KEY = 'medville_world_v2_backup';
  const LEGACY_KEYS = ['medverse_state_v1'];
  const CURRENT_SCHEMA_VERSION = 3;

  // Clean real initial state — ZERO fake demo data!
  const defaultState = {
    schemaVersion: 3,
    onboarded: false,
    uiLang: 'zh',            // 'zh' | 'en' (website basic UI language)
    langMode: 'guided',      // 'immersion' | 'guided' | 'bilingual'
    accent: 'US',            // 'US' | 'UK'
    labelMode: 'show',       // 'show' | 'hover' | 'hide'
    role: 'Medical Student',
    activeRoute: 'world',    // world | learn | practice | library | progress
    learnSubTab: 'academy',  // academy | anatomy
    practiceSubTab: 'guided',// guided | voice
    libraryTab: 'dictionary',
    vhRoom: 'town',
    vhLeftTab: 'shift',      // shift | map | bag
    leftCollapsed: false,
    rightCollapsed: false,
    welcomeDismissed: false,
    bulletinLevel: 'intermediate',
    bulletinRead: false,
    vhFoundIds: [],
    completedStorySteps: [],
    completedSideMissions: [],
    inventory: [],
    xp: 0,
    activeSeconds: 0,        // REAL idle-aware active learning time!
    sessionSeconds: 0,       // total visible page session time
    savedVocab: [],
    learnedVocab: [],
    practicedVocab: [],
    retainedVocab: [],
    erActionsDone: [],
    erEncounterDone: [],
    completedRolePlays: [],
    completedCommunication: [],
    completedEncounters: [],
    xpRewardLedger: [],
    unitQuizPassed: {},
    unitDrafts: {},
    abbrFilter: 'ALL',
    readingFilter: 'all',
    srsData: {},
    completedUnits: [],
    organsVisited: [],
    clinicalRotationProgress: {},
    practiceHistory: [],     // honest completed checklists
    readingsDone: [],
    learningEvents: [],      // unified learning event log (Phase 2)
    rootProgress: {},        // { rootId: 'learned' | 'practiced' | 'mastered' }
    anatomyQuizBest: 0,
    srsReviewedToday: 0,
    roomsVisited: ['town'],
    dictQuery: '',
    dictSpecialty: 'ALL',
    dictLevel: 'ALL',
    selectedUnitId: null,
    selectedOrganId: 'heart',
    simCaseId: 'sim_robert',
    simStageIdx: 0,
    simTranscript: [],
    simChecklist: [],
    simDone: false
  };

  let state = loadState();
  let vhInitialized = false;
  let activeAudio = null;
  let srsIdx = 0;
  let srsFlipped = false;
  let srsShowAll = false;
  let currentSubHidden = false;
  let currentZhShown = false;
  let activeRecognition = null;
  let isRecording = false;
  let currentRightItem = null;
  let erEncStageIdx = 0;
  let erEncLastFeedback = null;

  function backupRaw(rawStr, reason) {
    if (!rawStr) return;
    try {
      localStorage.setItem(BACKUP_KEY, JSON.stringify({
        reason: reason || 'auto',
        backedUpAt: new Date().toISOString(),
        raw: rawStr
      }));
    } catch {}
  }

  function validateStateShape(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, error: 'Root payload must be a JSON object.' };
    }
    const arrayKeys = [
      'vhFoundIds', 'completedStorySteps', 'completedSideMissions', 'inventory',
      'savedVocab', 'learnedVocab', 'practicedVocab', 'retainedVocab',
      'erActionsDone', 'erEncounterDone', 'completedRolePlays', 'completedCommunication',
      'completedEncounters', 'xpRewardLedger', 'completedUnits', 'organsVisited', 'practiceHistory',
      'readingsDone', 'roomsVisited', 'learningEvents'
    ];
    for (const k of arrayKeys) {
      if (obj[k] !== undefined && !Array.isArray(obj[k])) {
        return { ok: false, error: `Field "${k}" must be an array.` };
      }
    }
    const numKeys = ['xp', 'activeSeconds', 'sessionSeconds', 'srsReviewedToday'];
    for (const k of numKeys) {
      if (obj[k] !== undefined && (typeof obj[k] !== 'number' || !Number.isFinite(obj[k]) || obj[k] < 0)) {
        return { ok: false, error: `Field "${k}" must be a non-negative number.` };
      }
    }
    if (obj.srsData !== undefined && (typeof obj.srsData !== 'object' || obj.srsData === null || Array.isArray(obj.srsData))) {
      return { ok: false, error: 'Field "srsData" must be an object.' };
    }
    return { ok: true };
  }

  function migrateState(parsed) {
    const base = JSON.parse(JSON.stringify(defaultState));
    // Preserve ALL existing and unknown legacy fields
    const merged = Object.assign({}, base, parsed);
    // Ensure required collections stay valid
    if (!Array.isArray(merged.savedVocab)) merged.savedVocab = [];
    if (!Array.isArray(merged.completedUnits)) merged.completedUnits = [];
    if (!Array.isArray(merged.readingsDone)) merged.readingsDone = [];
    if (!Array.isArray(merged.practiceHistory) || (merged.practiceHistory.length === 0 && Array.isArray(merged.simReports) && merged.simReports.length > 0)) {
      merged.practiceHistory = Array.isArray(merged.simReports) ? merged.simReports : [];
    }
    if (!merged.srsData || typeof merged.srsData !== 'object' || Array.isArray(merged.srsData)) {
      merged.srsData = {};
    }
    if (!Array.isArray(merged.completedRolePlays)) merged.completedRolePlays = [];
    if (!Array.isArray(merged.completedCommunication)) merged.completedCommunication = [];
    if (!Array.isArray(merged.completedEncounters)) merged.completedEncounters = [];
    if (!Array.isArray(merged.xpRewardLedger)) merged.xpRewardLedger = [];
    if (!merged.clinicalRotationProgress || typeof merged.clinicalRotationProgress !== 'object' || Array.isArray(merged.clinicalRotationProgress)) {
      merged.clinicalRotationProgress = {};
    }
    // Lossless recovery of persistent completion records from legacy arrays / event log
    const encSet = new Set([...merged.completedEncounters, ...(Array.isArray(merged.erEncounterDone) ? merged.erEncounterDone : [])]);
    const rpSet = new Set(merged.completedRolePlays);
    const commSet = new Set(merged.completedCommunication);
    const ledgerSet = new Set(merged.xpRewardLedger);
    encSet.forEach((id) => ledgerSet.add(`encounter:${id}`));
    if (Array.isArray(merged.learningEvents)) {
      merged.learningEvents.forEach((ev) => {
        if (!ev || typeof ev !== 'object') return;
        const et = ev.eventType || ev.type || '';
        const cid = String(ev.contentId || ev.targetId || '');
        if (!cid) return;
        if (et === 'communication_roleplay_completed') {
          const cleanId = cid.replace(/_rp$/, '');
          rpSet.add(cleanId);
          ledgerSet.add(`roleplay:${cleanId}`);
        } else if (et === 'communication_practiced') {
          commSet.add(cid);
          ledgerSet.add(`comm:${cid}`);
        } else if (et === 'er_encounter_step_completed') {
          encSet.add(cid);
          ledgerSet.add(`encounter:${cid}`);
        }
      });
    }
    merged.completedEncounters = Array.from(encSet);
    merged.erEncounterDone = Array.from(new Set([...(Array.isArray(merged.erEncounterDone) ? merged.erEncounterDone : []), ...encSet]));
    merged.completedRolePlays = Array.from(rpSet);
    merged.completedCommunication = Array.from(commSet);
    merged.xpRewardLedger = Array.from(ledgerSet);
    if (typeof merged.xp !== 'number' || !Number.isFinite(merged.xp) || merged.xp < 0) merged.xp = 0;
    if (typeof merged.activeSeconds !== 'number' || !Number.isFinite(merged.activeSeconds) || merged.activeSeconds < 0) merged.activeSeconds = 0;
    merged.schemaVersion = CURRENT_SCHEMA_VERSION;
    return merged;
  }

  function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (!parsed.schemaVersion || parsed.schemaVersion < CURRENT_SCHEMA_VERSION) {
          backupRaw(raw, 'pre-migration');
          const migrated = migrateState(parsed);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          return migrated;
        }
        const check = validateStateShape(parsed);
        if (!check.ok) throw new Error(check.error);
        return migrateState(parsed);
      } catch {
        // Attempt recovery from backup without deleting original raw data
        try {
          const bkRaw = localStorage.getItem(BACKUP_KEY);
          if (bkRaw) {
            const bk = JSON.parse(bkRaw);
            const recovered = migrateState(JSON.parse(bk.raw));
            return recovered;
          }
        } catch {}
        return JSON.parse(JSON.stringify(defaultState));
      }
    }

    // Safe non-destructive migration from legacy keys (never removes legacy key!)
    for (const legacyKey of LEGACY_KEYS) {
      const legacyRaw = localStorage.getItem(legacyKey);
      if (!legacyRaw) continue;
      try {
        backupRaw(legacyRaw, `pre-migrate-${legacyKey}`);
        const old = JSON.parse(legacyRaw);
        return migrateState(old);
      } catch {
        // Keep legacy data untouched and fall back cleanly
      }
    }
    return JSON.parse(JSON.stringify(defaultState));
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    const xpEl = document.getElementById('globalXp');
    if (xpEl) xpEl.textContent = state.xp;
    const accEl = document.getElementById('btnGlobalAccent');
    if (accEl) accEl.textContent = state.accent;
    const uiBtn = document.getElementById('btnUiLang');
    if (uiBtn) uiBtn.textContent = state.uiLang === 'zh' ? '中文' : 'EN';
    const modeSel = document.getElementById('selLangMode');
    if (modeSel) modeSel.value = state.langMode;
  }

  function t(key) {
    const dict = WORLD.i18n[state.uiLang] || WORLD.i18n.zh;
    return dict[key] || WORLD.i18n.en[key] || key;
  }

  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    const isZh = state.uiLang === 'zh';
    const selMode = document.getElementById('selLangMode');
    if (selMode) {
      const labels = isZh
        ? { guided: '新手引导 (Guided)', immersion: '全英沉浸 (Immersion)', bilingual: '中英双语 (Bilingual)' }
        : { guided: 'Guided', immersion: 'Immersion', bilingual: 'Bilingual' };
      Array.from(selMode.options).forEach((opt) => {
        if (labels[opt.value]) opt.textContent = labels[opt.value];
      });
    }
    const ambBtn = document.getElementById('vhBtnAmbient');
    if (ambBtn) ambBtn.textContent = isZh ? '👂 偷听对话' : '👂 Ambient';
    const pqBtn = document.getElementById('vhBtnPlayQuest');
    if (pqBtn) pqBtn.textContent = isZh ? '🔊 听任务' : '🔊 Hear Task';
    const hintBtn = document.getElementById('vhBtnHint');
    if (hintBtn) hintBtn.textContent = isZh ? '💡 提示' : '💡 Hint';
    const timeBtn = document.getElementById('vhBtnTime');
    if (timeBtn) timeBtn.textContent = '☀️ ' + t('day');
    const camBtn = document.getElementById('vhBtnCam');
    if (camBtn) camBtn.textContent = '🎥 ' + t('orbit');
    const getAudioCountStr = () => (typeof MEDVILLE_AUDIO !== 'undefined' ? Object.keys(MEDVILLE_AUDIO).length : 0).toLocaleString();
    const accBtn = document.getElementById('btnGlobalAccent');
    if (accBtn) {
      accBtn.textContent = state.accent || 'US';
      accBtn.title = state.accent === 'UK'
        ? (isZh ? `当前英音（浏览器语音，切回 US 可用 ${getAudioCountStr()} 条微软神经 MP3）` : `UK accent (browser TTS; switch to US for ${getAudioCountStr()} neural MP3s)`)
        : (isZh ? `当前美音（${getAudioCountStr()} 条微软神经 MP3）` : `US accent (${getAudioCountStr()} local neural MP3s)`);
    }
    const lblBtn = document.getElementById('vhBtnLabels');
    if (lblBtn) {
      lblBtn.textContent = state.labelMode === 'show' ? t('labelsShow') : state.labelMode === 'hover' ? t('labelsHover') : t('labelsHide');
    }
    const layer = document.getElementById('labelLayer');
    if (layer) {
      layer.classList.toggle('labels-hidden', state.labelMode === 'hide');
      layer.classList.toggle('labels-hover', state.labelMode === 'hover');
    }
    const zhBtn = document.getElementById('wwLangZh');
    const enBtn = document.getElementById('wwLangEn');
    if (zhBtn && enBtn) {
      zhBtn.classList.toggle('active', state.uiLang === 'zh');
      enBtn.classList.toggle('active', state.uiLang === 'en');
    }
    saveState();
  }

  // Idle-aware active learning timer (pauses after 60s inactivity or background tab!)
  let lastActivityAt = Date.now();
  let liveSessionSeconds = 0; // Tab-lifetime session counter (never drifts to hundreds of minutes across reloads)
  ['pointerdown', 'keydown', 'touchstart', 'scroll', 'pointermove'].forEach((ev) => {
    window.addEventListener(ev, () => { lastActivityAt = Date.now(); }, { passive: true });
  });
  setInterval(() => {
    const isVisible = document.visibilityState === 'visible';
    const isIdle = (Date.now() - lastActivityAt) > 60000;
    const isActive = isVisible && !isIdle;
    if (isVisible) liveSessionSeconds += 1;
    if (isActive) {
      state.activeSeconds += 1;
      if (state.activeSeconds % 15 === 0) saveState();
    }
    const timerEl = document.getElementById('liveStudyTime');
    if (timerEl) timerEl.textContent = `${Math.floor(state.activeSeconds / 60)}m ${state.activeSeconds % 60}s`;
    const sessEl = document.getElementById('liveSessionTime');
    if (sessEl) sessEl.textContent = `Session: ${Math.floor(liveSessionSeconds / 60)}m ${liveSessionSeconds % 60}s`;
    const statusEl = document.getElementById('liveTimerStatus');
    if (statusEl) statusEl.textContent = isActive ? 'Active learning' : 'Paused (idle)';
  }, 1000);

  function addXp(amount, label) {
    state.xp += amount;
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

  /* ==================== Audio Engine (Honest US/UK Separation + Local Neural MP3 -> Smart English Voice TTS) ==================== */
  let cachedVoices = [];
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    const refreshVoices = () => { try { cachedVoices = window.speechSynthesis.getVoices() || []; } catch {} };
    refreshVoices();
    if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    }
  }

  function pickBestEnglishVoice(targetLang) {
    if (!window.speechSynthesis) return null;
    const voices = cachedVoices.length ? cachedVoices : (window.speechSynthesis.getVoices() || []);
    if (!voices.length) return null;
    const wantUk = targetLang === 'en-GB';
    const isChinese = (v) => /^zh/i.test(v.lang || '') || /chinese|mandarin|cantonese|huihui|yaoyao|kangkang|xiaoxiao|yunxi/i.test(v.name || '');
    const isEnglish = (v) => /^en([-_]|$)/i.test(v.lang || '') && !isChinese(v);
    const enVoices = voices.filter(isEnglish);
    if (!enVoices.length) return null;

    const score = (v) => {
      const name = String(v.name || '').toLowerCase();
      const lang = String(v.lang || '').toLowerCase();
      let s = 0;
      if (wantUk && lang.includes('gb')) s += 40;
      else if (!wantUk && lang.includes('us')) s += 40;
      else if (lang.includes('en')) s += 10;
      // Strongly prefer natural/neural voices over legacy robotic SAPI voices
      if (name.includes('natural') || name.includes('neural')) s += 50;
      if (name.includes('online')) s += 30;
      if (name.includes('google us english') && !wantUk) s += 35;
      if (name.includes('google uk english') && wantUk) s += 35;
      if (name.includes('aria') || name.includes('jenny') || name.includes('andrew') || name.includes('guy') || name.includes('samantha') || name.includes('daniel') || name.includes('sonia') || name.includes('libby')) s += 20;
      if (name.includes('zira') || name.includes('david') || name.includes('mark')) s += 5;
      return s;
    };
    return enVoices.sort((a, b) => score(b) - score(a))[0] || null;
  }

  function sanitizeEnglishForTts(text) {
    return String(text || '')
      .replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g, ' ')
      .replace(/(\d+)\s*[–—-]\s*(\d+)/g, '$1 to $2')
      .replace(/(\d+(?:\.\d+)?)\s*°\s*C/gi, '$1 degrees Celsius')
      .replace(/\bng\/L\b/gi, 'nanograms per liter')
      .replace(/\bmmHg\b/gi, 'millimeters of mercury')
      .replace(/[…]+/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeAudioKey(text) {
    return String(text || '').replace(/^[“”"'\s]+|[“”"'\s]+$/g, '').trim().toLowerCase();
  }

  function resolveAudioSource(text, forceAccent = null) {
    const key = normalizeAudioKey(text);
    const rawAcc = forceAccent || state.accent || 'US';
    const wantUk = rawAcc === 'UK' || rawAcc === 'en-GB';
    const manifest = (typeof MEDVILLE_AUDIO !== 'undefined') ? MEDVILLE_AUDIO : {};
    const ukManifest = (typeof MEDVILLE_AUDIO_UK !== 'undefined') ? MEDVILLE_AUDIO_UK : {};
    if (wantUk) {
      if (ukManifest[key]) return { src: ukManifest[key], voice: 'en-GB', type: 'neural' };
      return { src: null, voice: 'en-GB', type: 'tts-fallback' };
    }
    if (manifest[key]) return { src: manifest[key], voice: 'en-US', type: 'neural' };
    return { src: null, voice: 'en-US', type: 'tts-fallback' };
  }

  let seqStopToken = 0;
  function stopAllAudio() {
    seqStopToken += 1;
    if (activeAudio) { try { activeAudio.pause(); } catch {} activeAudio = null; }
    if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch {}
  }

  function speak(text, rate = 1.0, forceAccent = null, allowManifestOverride = false, onEnd = null) {
    if (!text) { if (onEnd) onEnd(); return; }
    if (activeAudio) { try { activeAudio.pause(); } catch {} activeAudio = null; }
    if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch {}

    const key = normalizeAudioKey(text);
    const manifest = (typeof MEDVILLE_AUDIO !== 'undefined') ? MEDVILLE_AUDIO : {};
    // When global accent is US (default) or override is requested, ALWAYS prefer local Microsoft Neural MP3
    // even if an NPC profile is tagged en-GB, so zero dialogues fall back to robotic/Chinese OS TTS!
    const preferLocalNeural = allowManifestOverride || (state.accent !== 'UK');
    const resolved = (preferLocalNeural && manifest[key])
      ? { src: manifest[key], voice: forceAccent || 'en-US', type: 'neural' }
      : resolveAudioSource(text, forceAccent);
    if (resolved.src) {
      const audio = new Audio(resolved.src);
      audio.playbackRate = rate;
      activeAudio = audio;
      audio.onended = () => { if (onEnd) onEnd(); };
      audio.onerror = () => {
        toast(state.uiLang === 'zh' ? '音频文件加载失败，已切换至浏览器英文语音。' : 'Audio file unavailable — using browser English voice.');
        fallbackTts(text, rate, resolved.voice, onEnd);
      };
      audio.play().catch(() => {
        toast(state.uiLang === 'zh' ? '播放被拦截，已切换至浏览器英文语音。' : 'Autoplay blocked — using browser English voice.');
        fallbackTts(text, rate, resolved.voice, onEnd);
      });
      return;
    }
    fallbackTts(text, rate, resolved.voice, onEnd);
  }

  function playSequence(texts, rate = 1.0, forceAccent = null) {
    stopAllAudio();
    const token = seqStopToken;
    const list = (texts || []).filter(Boolean);
    const next = (idx) => {
      if (token !== seqStopToken || idx >= list.length) return;
      speak(list[idx], rate, forceAccent, false, () => next(idx + 1));
    };
    next(0);
  }

  function fallbackTts(text, rate = 1.0, forceAccent = null, onEnd = null) {
    if (!window.speechSynthesis) {
      toast(state.uiLang === 'zh' ? '当前浏览器不支持语音朗读。' : 'Audio unavailable in this browser.');
      if (onEnd) onEnd();
      return;
    }
    const clean = sanitizeEnglishForTts(text);
    if (!clean) { if (onEnd) onEnd(); return; }
    const u = new SpeechSynthesisUtterance(clean);
    const acc = forceAccent || (state.accent === 'UK' ? 'en-GB' : 'en-US');
    const lang = acc === 'UK' ? 'en-GB' : acc === 'US' ? 'en-US' : acc;
    u.lang = lang;
    // Explicitly pick a real English voice (prefer Natural/Neural) so Chinese OS voices never read digits in Chinese!
    const enVoice = pickBestEnglishVoice(lang);
    if (enVoice) {
      u.voice = enVoice;
      u.lang = enVoice.lang;
    }
    u.rate = rate;
    u.onend = () => { if (onEnd) onEnd(); };
    u.onerror = () => {
      toast(state.uiLang === 'zh' ? '浏览器语音播放失败（建议切回 US 使用神经 MP3）。' : 'Browser voice playback failed.');
      if (onEnd) onEnd();
    };
    window.speechSynthesis.speak(u);
  }

  function awardOnce(rewardKey, amount, label) {
    if (!Array.isArray(state.xpRewardLedger)) state.xpRewardLedger = [];
    if (state.xpRewardLedger.includes(rewardKey)) {
      saveState();
      return false;
    }
    state.xpRewardLedger.push(rewardKey);
    addXp(amount, label);
    return true;
  }

  function logLearningEvent(eventType, contentId, module, result = 'completed', duration = 0) {
    if (!Array.isArray(state.learningEvents)) state.learningEvents = [];
    state.learningEvents.push({
      eventId: 'ev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      eventType,
      contentId: String(contentId || ''),
      module: module || 'world',
      result,
      timestamp: Date.now(),
      duration: Math.max(0, Math.round(duration || 0))
    });
    if (state.learningEvents.length > 500) {
      state.learningEvents = state.learningEvents.slice(-500);
    }
  }

  function getVocabMasteryCounts() {
    const counts = { New: 0, Learning: 0, Reviewing: 0, Mastered: 0 };
    state.savedVocab.forEach((w) => {
      const rec = state.srsData[w];
      if (!rec || rec.reps === 0) {
        if (state.learnedVocab.includes(w)) counts.Learning++;
        else counts.New++;
      } else if (rec.reps >= 2 && rec.intervalDays >= 6) {
        counts.Mastered++;
      } else if (rec.reps >= 1) {
        counts.Reviewing++;
      } else {
        counts.Learning++;
      }
    });
    return counts;
  }

  function localDateKey(d) {
    const dt = d instanceof Date ? d : new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getRecentActivityDays(days = 7) {
    const out = [];
    const now = new Date();
    const events = Array.isArray(state.learningEvents) ? state.learningEvents : [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = localDateKey(d);
      const count = events.filter((e) => localDateKey(e.timestamp) === key).length;
      out.push({ key, label: key.slice(5), count });
    }
    return out;
  }

  function getStreakDays() {
    const events = Array.isArray(state.learningEvents) ? state.learningEvents : [];
    if (!events.length) return 0;
    const daySet = new Set(events.map((e) => localDateKey(e.timestamp)));
    let streak = 0;
    const now = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      if (daySet.has(localDateKey(d))) streak++;
      else if (i === 0) continue;
      else break;
    }
    return streak;
  }

  function toggleSaveVocab(word) {
    const clean = (word || '').trim();
    if (!clean) return;
    const idx = state.savedVocab.indexOf(clean);
    if (idx === -1) {
      state.savedVocab.push(clean);
      state.srsData[clean] = { intervalDays: 0, ease: 2.5, reps: 0, nextDue: Date.now() };
      logLearningEvent('vocabulary_saved', clean, state.activeRoute || 'library', 'saved');
      addXp(3, `Saved “${clean}”`);
    } else {
      state.savedVocab.splice(idx, 1);
      saveState();
      toast(`Removed “${clean}”`);
    }
  }

  /* ==================== Global Clickable Word & Phrase Engine ==================== */
  const SORTED_PHRASES = Object.keys(WORLD.phraseLexicon).sort((a, b) => b.length - a.length);

  function tokenizeSentence(text) {
    if (!text) return '';
    let remaining = String(text);
    const out = [];
    while (remaining.length > 0) {
      const lower = remaining.toLowerCase();
      let matchedPhrase = null;
      for (const p of SORTED_PHRASES) {
        if (lower.startsWith(p)) {
          const after = remaining[p.length];
          if (!after || /[\s.,!?;:’'"\)\]\-]/.test(after)) {
            matchedPhrase = remaining.slice(0, p.length);
            break;
          }
        }
      }
      if (matchedPhrase) {
        const isMulti = matchedPhrase.includes(' ') || matchedPhrase.includes('-');
        out.push(`<span class="${isMulti ? 'tok-phrase' : 'tok-word'}" data-tok="${esc(matchedPhrase.toLowerCase())}">${esc(matchedPhrase)}</span>`);
        remaining = remaining.slice(matchedPhrase.length);
        continue;
      }
      const wordMatch = remaining.match(/^([A-Za-z0-9’'-]+)/);
      if (wordMatch) {
        const w = wordMatch[1];
        out.push(`<span class="tok-word" data-tok="${esc(w.toLowerCase())}">${esc(w)}</span>`);
        remaining = remaining.slice(w.length);
        continue;
      }
      out.push(esc(remaining[0]));
      remaining = remaining.slice(1);
    }
    return out.join('');
  }

  function lemmatize(word) {
    const w = (word || '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, '');
    const map = {
      "i've": 'have', "i'm": 'am', "it's": 'is', "don't": 'do', "doesn't": 'do', "didn't": 'do',
      "can't": 'can', "won't": 'will', "you're": 'you', "we're": 'we', "that's": 'that',
      "let's": 'let', having: 'have', taking: 'take', making: 'make', giving: 'give',
      patients: 'patient', pillows: 'pillow', allergies: 'allergy', hives: 'hives',
      contractions: 'contraction', elevated: 'elevated', breathing: 'breathe',
      diagnosed: 'diagnosis', diagnosing: 'diagnosis', hypertensive: 'hypertension',
      sweats: 'sweating', sweated: 'sweating', doctors: 'doctor', pills: 'pill',
      results: 'result', pains: 'pain', acute: 'acute', chronic: 'chronic'
    };
    if (map[w]) return map[w];
    if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
    if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
    if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
    if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) return w.slice(0, -1);
    return w;
  }

  function resolveVocabEntry(rawKey) {
    if (!rawKey) return null;
    if (window.MEDVILLE_VOCAB_DB && typeof window.MEDVILLE_VOCAB_DB.findByTerm === 'function') {
      const hit = window.MEDVILLE_VOCAB_DB.findByTerm(rawKey);
      if (hit) {
        return {
          id: hit.id,
          word: hit.word,
          ipa: hit.pronunciation ? hit.pronunciation.us : '',
          ipaUk: hit.pronunciation ? (hit.pronunciation.uk || hit.pronunciation.us) : '',
          pos: hit.pos,
          zh: hit.meanings && hit.meanings[0] ? hit.meanings[0].chinese : '',
          definition: hit.meanings && hit.meanings[0] ? hit.meanings[0].definition : '',
          root: (hit.wordParts || []).map((p) => `${p.part}${p.meaning ? ' (' + p.meaning + ')' : ''}`).join(' + '),
          collocations: Array.isArray(hit.collocations) ? hit.collocations : [],
          example: hit.examples && hit.examples[0] ? hit.examples[0].sentence : '',
          exampleZh: hit.examples && hit.examples[0] ? hit.examples[0].translation : '',
          related: hit.relatedLabels || [],
          category: hit.category || [],
          scenes: (hit.links && Array.isArray(hit.links.scenes)) ? hit.links.scenes : [],
          source: Array.isArray(hit.source) ? hit.source : [],
          reviewStatus: hit.reviewStatus || 'draft'
        };
      }
    }
    const k = String(rawKey).trim().toLowerCase();
    return DATA.vocabulary.find((v) => v.word.toLowerCase() === k) || null;
  }

  let lastGlossText = '';
  let lastGlossAudioUrl = null;
  function showZhGloss(en, zh, sentEn = '', sentZh = '') {
    const dock = document.getElementById('zhGlossDock');
    if (!dock || !en) return;
    lastGlossText = String(sentEn || en).trim();
    lastGlossAudioUrl = null;
    const enEl = document.getElementById('zgEn');
    const zhEl = document.getElementById('zgZh');
    const sEl = document.getElementById('zgSent');
    const linkEl = document.getElementById('zgOnlineLink');
    if (enEl) enEl.textContent = String(en);
    if (zhEl) zhEl.textContent = String(zh || '点击右侧「🌐 英汉」查看权威中文释义');
    if (linkEl) {
      const q = encodeURIComponent(String(en).trim().slice(0, 80));
      linkEl.href = `https://www.youdao.com/result?word=${q}&lang=en`;
    }
    if (sEl) {
      if (sentEn && sentZh && String(sentZh).trim() !== String(zh || '').trim()) {
        sEl.innerHTML = `<div style="color:var(--navy);font-weight:600;cursor:pointer" id="zgWholeSent">${esc(sentEn)}</div><div style="margin-top:2px">${esc(sentZh)}</div>`;
        sEl.classList.remove('hidden');
      } else if (sentEn) {
        sEl.innerHTML = `<div style="color:var(--navy);font-weight:600;cursor:pointer" id="zgWholeSent">${esc(sentEn)}</div>`;
        sEl.classList.remove('hidden');
      } else {
        sEl.classList.add('hidden');
      }
    }
    dock.classList.remove('hidden');
  }

  async function lookupAnyWordOnline(rawQuery) {
    const q = String(rawQuery || '').trim();
    if (!q) return;
    const isChineseInput = /[\u4e00-\u9fff]/.test(q);
    const isSentence = /\s+/.test(q) && q.split(/\s+/).length >= 2;
    const low = q.toLowerCase();
    const lemma = lemmatize(low);
    const vocab = resolveVocabEntry(low) || resolveVocabEntry(lemma);
    const lex = WORLD.phraseLexicon[low] || WORLD.phraseLexicon[lemma];
    const basic = window.MEDVILLE_BASIC_LEXICON ? window.MEDVILLE_BASIC_LEXICON.lookup(low) : null;
    if (!isChineseInput && vocab) {
      showZhGloss(vocab.word, vocab.zh, vocab.example || '', vocab.exampleZh || '');
      return;
    }
    if (!isChineseInput && lex) {
      showZhGloss(q, lex.zh, '', lex.def || '');
      return;
    }
    if (!isChineseInput && !isSentence && basic) {
      showZhGloss(q, `${basic.zh}（基础高频词 · 原形 ${basic.base}）`);
      return;
    }
    // Live free translation for WHOLE SENTENCES or Chinese-to-English queries (MyMemory API)
    if (isSentence || isChineseInput) {
      const pair = isChineseInput ? 'zh-CN|en' : 'en|zh-CN';
      showZhGloss(q, '⏳ 正在联网翻译整句…');
      try {
        const resp = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${pair}`);
        if (!resp.ok) throw new Error('translate_err');
        const data = await resp.json();
        const trans = data && data.responseData && data.responseData.translatedText ? data.responseData.translatedText : '';
        if (!trans) throw new Error('empty');
        showZhGloss(isChineseInput ? trans : q, isChineseInput ? `中文原句：${q}` : trans);
        lastGlossText = isChineseInput ? trans : q;
      } catch {
        showZhGloss(q, '联网翻译暂时不可用，请点击「🌐 英汉」查看权威翻译');
      }
      return;
    }
    // Live free online dictionary lookup (dictionaryapi.dev) for single English words
    const rootHint = window.MEDVILLE_BASIC_LEXICON ? window.MEDVILLE_BASIC_LEXICON.guessRoot(low) : null;
    showZhGloss(q, rootHint ? `⏳ 在线查询中…（${rootHint}）` : '⏳ 正在联网查询权威词典…');
    try {
      const [dictResp, trResp] = await Promise.allSettled([
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(low)}`),
        fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|zh-CN`)
      ]);
      let zhText = '';
      if (trResp.status === 'fulfilled' && trResp.value.ok) {
        const td = await trResp.value.json();
        zhText = td?.responseData?.translatedText || '';
      }
      let phon = '', def = '', pos = '', audio = null;
      if (dictResp.status === 'fulfilled' && dictResp.value.ok) {
        const dd = await dictResp.value.json();
        const first = Array.isArray(dd) ? dd[0] : null;
        phon = (first && first.phonetic) || ((first?.phonetics || []).find((p) => p.text)?.text) || '';
        audio = ((first?.phonetics || []).find((p) => p.audio)?.audio) || null;
        const meaning = (first?.meanings || [])[0];
        def = (meaning?.definitions || [])[0]?.definition || '';
        pos = meaning?.partOfSpeech || '';
      }
      lastGlossAudioUrl = audio;
      showZhGloss(
        `${q}${phon ? ' ' + phon : ''}`,
        zhText || (rootHint ? `词根提示：${rootHint}` : '点「🌐 英汉」查看权威中文释义'),
        def ? `[${pos}] ${def}` : '',
        ''
      );
      lastGlossText = q;
      lastGlossAudioUrl = audio;
    } catch {
      showZhGloss(q, rootHint ? `词根提示：${rootHint}（点「🌐 英汉」看中文）` : '未在本地词典命中，点「🌐 英汉」立即查询中文释义');
    }
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('#dictFab')) {
      const dock = document.getElementById('zhGlossDock');
      if (!dock) return;
      dock.classList.toggle('hidden');
      if (!dock.classList.contains('hidden')) {
        setTimeout(() => document.getElementById('zgSearchInput')?.focus(), 60);
      }
    } else if (e.target.closest('#zgClose')) {
      document.getElementById('zhGlossDock')?.classList.add('hidden');
    } else if (e.target.closest('#zgPlay')) {
      if (lastGlossAudioUrl) {
        new Audio(lastGlossAudioUrl).play().catch(() => speak(lastGlossText, 1.0));
      } else if (lastGlossText) {
        speak(lastGlossText, 1.0);
      }
    } else if (e.target.closest('#zgSlow')) {
      if (lastGlossText) speak(lastGlossText, 0.75);
    } else if (e.target.closest('#zgSearchBtn')) {
      lookupAnyWordOnline(document.getElementById('zgSearchInput')?.value || '');
    } else if (e.target.closest('#zgWholeSent')) {
      if (lastGlossText) speak(lastGlossText, 1.0);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('wordPop')?.classList.add('hidden');
      document.getElementById('bulletinModal')?.classList.add('hidden');
      document.getElementById('zhGlossDock')?.classList.add('hidden');
      return;
    }
    if (e.key === 'Enter' && e.target && e.target.id === 'zgSearchInput') {
      lookupAnyWordOnline(e.target.value || '');
    }
  });

  function openWordPopup(rawTok) {
    const pop = document.getElementById('wordPop');
    if (!pop) return;
    const key = rawTok.trim().toLowerCase();
    const lemma = lemmatize(key);
    const lex = WORLD.phraseLexicon[key] || WORLD.phraseLexicon[lemma];
    const vocab = resolveVocabEntry(key) || resolveVocabEntry(lemma);
    const basicHit = (!vocab && !lex && window.MEDVILLE_BASIC_LEXICON) ? window.MEDVILLE_BASIC_LEXICON.lookup(key) : null;
    const rootHint = (!vocab && !lex && !basicHit && window.MEDVILLE_BASIC_LEXICON) ? window.MEDVILLE_BASIC_LEXICON.guessRoot(key) : null;
    const isMatched = !!(lex || vocab || basicHit);
    const word = vocab ? vocab.word : rawTok;
    const zh = vocab ? vocab.zh : (lex ? lex.zh : (basicHit ? basicHit.zh : (rootHint ? `词根提示：${rootHint}` : '正在在线查询中文释义…')));
    const pos = vocab ? vocab.pos : (lex ? lex.pos : (basicHit ? '基础高频词' : (rootHint ? '词根推测' : '扩展词汇')));
    const def = vocab ? vocab.definition : (lex ? lex.def : (basicHit ? `高频日常/问诊基础词（原形：${basicHit.base}）` : (rootHint ? `${rootHint}。点击朗读记住发音！` : `自动联网查询 “${rawTok}” 的中文释义，也可点击「朗读」跟读或点「在线查」查看完整词典。`)));
    const rel = vocab ? vocab.related : (lex ? lex.rel : []);
    const reg = (lex && lex.register) ? lex.register : (vocab ? 'clinical' : '');
    const saved = state.savedVocab.includes(word);
    if (isMatched && !state.learnedVocab.includes(word)) state.learnedVocab.push(word);
    // Keep floating dictionary modal CLOSED on casual word clicks (only open on explicit 🔍 查词 or 译 整句释义!)
    const graph = (window.MEDVILLE_LINKER && window.MEDVILLE_LINKER.getLinksForVocab) ? window.MEDVILLE_LINKER.getLinksForVocab(word) : null;
    const srsRec = state.srsData[word];
    const masteryBadge = !saved ? '' : (!srsRec || srsRec.reps === 0 ? 'NEW' : (srsRec.reps >= 2 && srsRec.intervalDays >= 6 ? 'MASTERED' : 'REVIEWING'));

    const linkChips = [];
    if (graph) {
      graph.roots.forEach((r) => linkChips.push(`<button class="chip" data-wp-go="library" data-wp-tab="roots">🧩 ${esc(r.part)}</button>`));
      graph.courses.forEach((u) => linkChips.push(`<button class="chip" data-wp-go="learn" data-wp-sub="academy" data-wp-unit="${esc(u.id)}">🎓 ${esc(u.code)}</button>`));
      graph.organs.forEach((o) => linkChips.push(`<button class="chip" data-wp-go="learn" data-wp-sub="anatomy" data-wp-organ="${esc(o.id)}">🫀 ${esc(o.name)}</button>`));
      graph.readings.forEach((rd) => linkChips.push(`<button class="chip" data-wp-go="library" data-wp-tab="reading">📖 ${esc(rd.title)}</button>`));
      graph.comms.forEach((c) => linkChips.push(`<button class="chip" data-wp-go="practice" data-wp-sub="comm">💬 ${esc(c.title)}</button>`));
      graph.cases.forEach((cs) => linkChips.push(`<button class="chip" data-wp-go="library" data-wp-tab="cases">🗂 ${esc(cs.title)}</button>`));
      graph.scenes.forEach((sc) => linkChips.push(`<button class="chip" data-wp-go="world" data-wp-room="${esc(sc)}">🏥 ${esc(sc.toUpperCase())}</button>`));
    }

    pop.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
        <div>
          <div class="mv-kicker">${esc(pos)}${reg ? ' · ' + esc(reg) : ''}${masteryBadge ? ' · ' + masteryBadge : ''}</div>
          <h3 style="color:var(--navy);font-size:18px">${esc(word)}</h3>
          ${lemma && lemma !== key && isMatched ? `<div class="sm muted">${state.uiLang === 'zh' ? '词形原形：' : 'Base form: '}${esc(lemma)}</div>` : ''}
          ${vocab && vocab.ipa ? `<div class="sm muted">${esc(vocab.ipa)}</div>` : ''}
          ${(() => {
            const stressMap = {
              dyspnea: 'dysp-<strong>NE</strong>-a',
              hypertension: 'hy-per-<strong>TEN</strong>-sion',
              hypotension: 'hy-po-<strong>TEN</strong>-sion',
              tachycardia: 'tach-y-<strong>CAR</strong>-di-a',
              bradycardia: 'brad-y-<strong>CAR</strong>-di-a',
              abdomen: 'ab-<strong>DO</strong>-men',
              edema: 'e-<strong>DE</strong>-ma',
              orthopnea: 'or-thop-<strong>NE</strong>-a',
              diuretic: 'di-u-<strong>RET</strong>-ic',
              anesthesia: 'an-es-<strong>THE</strong>-sia',
              anesthesiologist: 'an-es-the-si-<strong>OL</strong>-o-gist',
              stethoscope: '<strong>STETH</strong>-o-scope',
              troponin: 'tro-<strong>PO</strong>-nin',
              urticaria: 'ur-ti-<strong>CA</strong>-ri-a',
              diaphoresis: 'di-a-pho-<strong>RE</strong>-sis',
              capnography: 'cap-<strong>NOG</strong>-ra-phy',
              penicillin: 'pen-i-<strong>CIL</strong>-lin',
              acetaminophen: 'a-cet-a-<strong>MIN</strong>-o-phen',
              ibuprofen: 'i-bu-<strong>PRO</strong>-fen'
            };
            const sk = stressMap[key] || stressMap[lemma];
            return sk ? `<div class="sm" style="color:var(--teal);margin-top:2px">🗣️ 怎么读：${sk}</div>` : '';
          })()}
        </div>
        <button class="mv-btn-ghost sm" id="wpClose">✕</button>
      </div>
      <p style="margin-top:8px;font-size:13.5px"><strong id="wpZhLive">${esc(zh)}</strong></p>
      <p class="sm muted" style="margin-top:4px">${esc(def)}</p>
      ${(() => {
        const pairs = {
          dyspnea: ['short of breath (气短)', 'dyspnea (呼吸困难)'],
          'short of breath': ['short of breath (气短)', 'dyspnea (呼吸困难)'],
          hypertension: ['high blood pressure (高血压)', 'hypertension'],
          tachycardia: ['fast heart rate (心跳快)', 'tachycardia'],
          bradycardia: ['slow heart rate (心跳慢)', 'bradycardia'],
          diuretic: ['water pill (利尿药)', 'diuretic'],
          abdomen: ['belly / stomach (肚子)', 'abdomen (腹部)'],
          belly: ['belly (肚子)', 'abdomen (腹部)'],
          urticaria: ['hives (荨麻疹/风团)', 'urticaria'],
          hives: ['hives (荨麻疹/风团)', 'urticaria'],
          edema: ['swelling (水肿)', 'edema'],
          diaphoresis: ['sweating (出汗)', 'diaphoresis'],
          'heart attack': ['heart attack (心脏病发作)', 'myocardial infarction']
        };
        const pair = pairs[key] || pairs[lemma];
        return pair ? `<div style="margin-top:6px;padding:6px 8px;border-radius:8px;background:var(--ice);font-size:12px"><div>🗣️ 患者常说：<strong>${esc(pair[0])}</strong></div><div>🩺 病历写法：<strong>${esc(pair[1])}</strong></div></div>` : '';
      })()}
      ${vocab && vocab.root ? `<p class="sm" style="margin-top:4px"><em>${state.uiLang === 'zh' ? '构词：' : 'Formation: '}</em>${esc(vocab.root)}</p>` : ''}
      ${vocab && Array.isArray(vocab.source) && vocab.source.length ? `<div style="margin-top:6px;padding:5px 8px;border-radius:8px;border:1px solid var(--border);font-size:11.5px;color:var(--muted)">📎 ${state.uiLang === 'zh' ? '参考来源（草稿待临床审校）：' : 'Ref (draft, pending clinical review): '}${vocab.source.map((ref) => `<a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--teal-dark);font-weight:600;text-decoration:underline">${esc(ref.institution)}</a>`).join(' · ')}</div>` : ''}
      ${rel && rel.length ? `<div class="chip-wrap" style="margin-top:8px">${rel.slice(0, 4).map((r) => `<span class="chip">${esc(r)}</span>`).join('')}</div>` : ''}
      ${linkChips.length ? `<div style="margin-top:8px;border-top:1px solid var(--border);padding-top:8px"><div class="mv-kicker" style="margin-bottom:4px">${state.uiLang === 'zh' ? '关联模块' : 'LINKED MODULES'}</div><div class="chip-wrap">${linkChips.join('')}</div></div>` : ''}
      <div class="vc-actions" style="margin-top:10px">
        <button class="mv-btn-primary sm" id="wpListen">🔊 ${t('listen')}</button>
        <button class="mv-btn-secondary sm" id="wpSlow">🐢 ${t('slow')}</button>
        <button class="mv-btn-ghost sm" id="wpOpenDict">🔍 ${state.uiLang === 'zh' ? '在线查' : 'Search'}</button>
        <button class="mv-btn-ghost sm" id="wpSave">${saved ? '✓ ' + t('saved') : '＋ ' + t('save')}</button>
      </div>
    `;
    pop.classList.remove('hidden');
    pop.querySelectorAll('[data-wp-go]').forEach((b) => b.addEventListener('click', () => {
      pop.classList.add('hidden');
      if (b.dataset.wpOrgan) state.selectedOrganId = b.dataset.wpOrgan;
      navigate(b.dataset.wpGo, { tab: b.dataset.wpTab, sub: b.dataset.wpSub, unitId: b.dataset.wpUnit, room: b.dataset.wpRoom });
    }));
    document.getElementById('wpClose').addEventListener('click', () => pop.classList.add('hidden'));
    document.getElementById('wpOpenDict')?.addEventListener('click', () => {
      pop.classList.add('hidden');
      const inp = document.getElementById('zgSearchInput');
      if (inp) inp.value = word;
      lookupAnyWordOnline(word);
    });
    document.getElementById('wpListen').addEventListener('click', () => speak(word, 1));
    document.getElementById('wpSlow').addEventListener('click', () => speak(word, 0.75));
    document.getElementById('wpSave').addEventListener('click', () => { toggleSaveVocab(word); openWordPopup(rawTok); });
    // Auto-resolve any genuinely rare word online inside #wordPop so users never hit a dead end
    if (!isMatched && !rootHint) {
      const zhEl = document.getElementById('wpZhLive');
      fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|zh-CN`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const tr = d && d.responseData && d.responseData.translatedText;
          if (zhEl && tr) zhEl.textContent = tr;
          else if (zhEl) zhEl.textContent = `${word}（可点击下方「在线查」查看详细词典）`;
        })
        .catch(() => {
          if (zhEl) zhEl.textContent = `${word}（离线状态 · 可听发音或点击「在线查」）`;
        });
    }
  }

  document.addEventListener('click', (e) => {
    const tok = e.target.closest('[data-tok]');
    if (tok) { e.stopPropagation(); openWordPopup(tok.dataset.tok); }
  });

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

    const footer = document.getElementById('mvFooter');
    if (footer) footer.classList.toggle('hidden', route === 'world');

    if (route === 'world') enterWorld(opts.room);
    if (route === 'learn') { if (opts.sub) state.learnSubTab = opts.sub; if (opts.unitId) state.selectedUnitId = opts.unitId; renderLearn(); }
    if (route === 'practice') { if (opts.sub) state.practiceSubTab = opts.sub; if (opts.simId) selectSimCase(opts.simId); renderPractice(); }
    if (route === 'library') { if (opts.tab) state.libraryTab = opts.tab; renderLibrary(); }
    if (route === 'progress') renderProgress();

    applyI18n();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ==================== 1. WORLD 2.0 (Homepage + 3-Area Collapsible 3D World) ==================== */
  function currentStoryStep() {
    return WORLD.mainStoryline.steps.find((s) => !state.completedStorySteps.includes(s.id)) || WORLD.mainStoryline.steps[0];
  }

  function showRoomCyclesPreview(roomId) {
    const PREVIEW_IDS = new Set(['town', 'er', 'corridor', 'pharmacy', 'or', 'apartment', 'ward', 'lab', 'anesthesia', 'peds', 'obgyn', 'cafe', 'academic']);
    if (!PREVIEW_IDS.has(roomId)) return;
    const stage = document.querySelector('.vh-center');
    if (!stage) return;
    let el = document.getElementById('roomPreviewFlash');
    if (!el) {
      el = document.createElement('div');
      el.id = 'roomPreviewFlash';
      stage.appendChild(el);
    }
    const loc = DATA.campusLocations.find((x) => x.id === roomId);
    const title = loc ? `${loc.name}${state.langMode !== 'immersion' && loc.zh ? ' · ' + loc.zh : ''}` : roomId.toUpperCase();
    el.innerHTML = `<img src="assets/scene_previews/${roomId}.jpg" alt="${esc(title)}" /><div class="rpf-badge">Blender 5.3.1 Cycles 实景 · ${esc(title)}</div>`;
    el.classList.remove('fade-out', 'hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => {
      el.classList.add('fade-out');
      el._t2 = setTimeout(() => el.classList.add('hidden'), 450);
    }, 850);
  }

  function enterWorld(roomId) {
    if (roomId) state.vhRoom = roomId;
    if (!state.roomsVisited.includes(state.vhRoom)) state.roomsVisited.push(state.vhRoom);
    updateRailCollapseUI();
    renderWorldLeft();
    renderWorldRightEmpty();
    if (roomId) showRoomCyclesPreview(state.vhRoom);

    const welcome = document.getElementById('worldWelcome');
    if (welcome) welcome.classList.toggle('hidden', state.welcomeDismissed || state.vhRoom !== 'town');

    const container = document.getElementById('world3d');
    const labels = document.getElementById('labelLayer');
    if (!vhInitialized && window.MedVille3D && container) {
      try {
        window.MedVille3D.init(container, labels, { onSelect: handleWorldSelect });
        vhInitialized = true;
      } catch (err) {
        console.error('3D init error:', err);
        state.vhNon3D = true;
      }
    }
    setTimeout(() => {
      if (window.MedVille3D) {
        window.MedVille3D.resize();
        window.MedVille3D.setLangMode(state.langMode);
        window.MedVille3D.setView(state.vhRoom || 'town', state.vhFoundIds, currentStoryStep());
      }
      renderWorldFallback();
    }, 60);
  }

  function updateRailCollapseUI() {
    const layout = document.getElementById('vhLayout');
    if (!layout) return;
    layout.classList.toggle('left-collapsed', state.leftCollapsed);
    layout.classList.toggle('right-collapsed', state.rightCollapsed);
    document.getElementById('btnExpandLeft').classList.toggle('hidden', !state.leftCollapsed);
    document.getElementById('btnExpandRight').classList.toggle('hidden', !state.rightCollapsed);
    setTimeout(() => { if (window.MedVille3D) window.MedVille3D.resize(); }, 220);
  }

  function renderWorldLeft() {
    const loc = DATA.campusLocations.find((l) => l.id === state.vhRoom) || DATA.campusLocations[0];
    document.getElementById('vhSceneTitle').textContent = state.langMode === 'immersion' ? loc.name : (state.uiLang === 'zh' ? `${loc.name} · ${loc.zh}` : loc.name);

    document.querySelectorAll('#vhLeftTabs .rt-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.lt === state.vhLeftTab);
    });

    const body = document.getElementById('vhLeftBody');
    if (!body) return;

    if (state.vhLeftTab === 'shift') {
      const steps = WORLD.mainStoryline.steps;
      const doneCount = state.completedStorySteps.length;
      body.innerHTML = `
        <div class="mission-block">
          <div class="mv-kicker">${t('storylineLabel')} · ${doneCount}/${steps.length}</div>
          <div style="font-size:12.5px;font-weight:700;color:var(--navy);margin:3px 0">${state.uiLang === 'zh' && state.langMode !== 'immersion' ? esc(WORLD.mainStoryline.titleZh) : esc(WORLD.mainStoryline.title)}</div>
          ${steps.map((s) => {
            const done = state.completedStorySteps.includes(s.id);
            const isCur = currentStoryStep().id === s.id && !done;
            return `
              <button class="mission-item ${done ? 'done' : ''} ${isCur ? 'active' : ''}" data-go-room="${s.room}">
                <span>${done ? '✅' : isCur ? '🎯' : '○'}</span>
                <div><strong>${esc(s.title)}</strong>${state.langMode !== 'immersion' ? `<span>${esc(s.zh)}</span>` : ''}</div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="mission-block">
          <div class="mv-kicker">${t('sideLabel')}</div>
          ${WORLD.sideMissions.map((m) => {
            const done = state.completedSideMissions.includes(m.id);
            return `
              <button class="mission-item ${done ? 'done' : ''}" data-go-room="${m.room}">
                <span>${done ? '✅' : '📌'}</span>
                <div><strong>${esc(m.title)}</strong><span>${esc(m.dept)}</span></div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="mission-block">
          <div class="mv-kicker">${t('dailyLabel')}</div>
          ${WORLD.dailyActivities.map((d) => {
            const cur = d.kind === 'objects' ? state.vhFoundIds.length
              : d.kind === 'bulletin' ? (state.bulletinRead ? 1 : 0)
              : d.kind === 'room_cafe' ? (state.roomsVisited.includes('cafe') ? 1 : 0)
              : state.srsReviewedToday;
            const ok = cur >= d.goal;
            return `<div class="mission-item ${ok ? 'done' : ''}"><span>${ok ? '✅' : '•'}</span><div><strong>${esc(d.title)}</strong><span>${Math.min(cur, d.goal)}/${d.goal}</span></div></div>`;
          }).join('')}
        </div>
      `;
      body.querySelectorAll('[data-go-room]').forEach((b) => {
        b.addEventListener('click', () => enterWorld(b.dataset.goRoom));
      });
      return;
    }

    if (state.vhLeftTab === 'map') {
      const PREVIEW_IDS = new Set(['town', 'er', 'corridor', 'pharmacy', 'or', 'apartment', 'ward', 'lab', 'anesthesia', 'peds', 'obgyn', 'cafe', 'academic']);
      body.innerHTML = DATA.campusLocations.map((l) => {
        const hasPreview = PREVIEW_IDS.has(l.id);
        return `
        <button class="vh-loc-btn ${hasPreview ? 'has-preview' : ''} ${l.id === state.vhRoom ? 'active' : ''}" data-loc="${l.id}">
          ${hasPreview ? `<img class="vh-loc-thumb" src="assets/scene_previews/${l.id}.jpg" alt="${esc(l.name)}" loading="lazy" />` : `<span class="loc-ic">${l.icon}</span>`}
          <div class="vh-loc-meta"><strong>${esc(l.name)}</strong>${state.langMode !== 'immersion' ? `<span>${esc(l.zh)}</span>` : ''}</div>
        </button>`;
      }).join('');
      body.querySelectorAll('[data-loc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = DATA.campusLocations.find((x) => x.id === btn.dataset.loc);
          if (!item) return;
          if (item.type === 'route') { navigate('learn', { sub: item.id === 'anatomy' ? 'anatomy' : 'academy' }); if (item.id === 'library') navigate('library'); return; }
          enterWorld(item.id);
        });
      });
      return;
    }

    // Inventory tab
    const defs = WORLD.inventoryDefs;
    body.innerHTML = `
      <div class="mv-kicker">${t('inventoryLabel')} (${state.inventory.length}/${Object.keys(defs).length})</div>
      ${Object.entries(defs).map(([id, item]) => {
        const has = state.inventory.includes(id);
        return `
          <div class="inv-card ${has ? '' : 'locked'}">
            <span class="ic">${item.icon}</span>
            <div>
              <strong>${esc(item.name)}${state.langMode !== 'immersion' ? ' · ' + esc(item.zh) : ''}</strong>
              <p>${has ? esc(item.desc) : (state.uiLang === 'zh' ? '完成主线任务即可收集' : 'Complete storyline step to collect')}</p>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  function renderWorldFallback() {
    const fb = document.getElementById('vhFallback');
    if (!fb) return;
    fb.classList.toggle('hidden', !state.vhNon3D);
    // Hide 3D-only camera controls & bottom bar while in 2D list mode
    const bottomBar = document.querySelector('.vh-stage-bottom');
    if (bottomBar) bottomBar.style.display = state.vhNon3D ? 'none' : '';
    ['vhBtnTime', 'vhBtnCam'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.style.display = state.vhNon3D ? 'none' : '';
    });
    if (!state.vhNon3D) return;
    const allRooms = (typeof MEDVILLE_DATA !== 'undefined' && MEDVILLE_DATA.rooms) ? MEDVILLE_DATA.rooms : ((LEGACY && LEGACY.rooms) || {});
    const room = allRooms[state.vhRoom];
    const items = room && room.items ? room.items : [];
    fb.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
        <div>
          <div class="mv-kicker">ACCESSIBLE 2D MODE · 无障碍列表</div>
          <h2 style="color:var(--navy);margin:4px 0">${room ? esc((room.en ? room.en + ' · ' : '') + (room.name || room.id)) : 'Medical Campus Plaza · 医学园区广场'}</h2>
        </div>
        ${room ? `<button class="mv-btn-secondary sm" id="fbBackPlaza">← ${state.uiLang === 'zh' ? '返回广场' : 'Back to Plaza'}</button>` : ''}
      </div>
      <div class="vh-fallback-grid">
        ${room ? items.map((it) => `
          <button class="card vocab-mini" data-fb-item="${esc(it.id)}">
            <strong>${esc(it.icon ? it.icon + ' ' : '')}${esc(it.en || it.label || it.id)}</strong>
            ${state.langMode !== 'immersion' ? `<span>${esc(it.label || it.zh || '')}</span>` : ''}
          </button>
        `).join('') + (state.vhRoom === 'er' || state.vhRoom === 'peds' ? `
          <button class="card vocab-mini" data-fb-eyetest="snellen-chart">
            <strong>👁️ Snellen Eye Chart</strong>
            ${state.langMode !== 'immersion' ? `<span>Snellen 视力表 · 点击测视力</span>` : ''}
          </button>
        ` : '') : DATA.campusLocations.filter((l) => l.type === '3d' && l.id !== 'town').map((l) => `
          <button class="card vocab-mini" data-fb-room="${l.id}">
            <strong>${l.icon} ${esc(l.zh || l.name)}</strong>
            <span>${esc(l.name)} · ${esc(l.desc)}</span>
          </button>
        `).join('')}
      </div>
    `;
    const backBtn = document.getElementById('fbBackPlaza');
    if (backBtn) backBtn.addEventListener('click', () => enterWorld('town'));
    fb.querySelectorAll('[data-fb-room]').forEach((b) => b.addEventListener('click', () => enterWorld(b.dataset.fbRoom)));
    fb.querySelectorAll('[data-fb-item]').forEach((b) => {
      b.addEventListener('click', () => {
        const it = items.find((x) => x.id === b.dataset.fbItem);
        if (it) handleWorldSelect({ type: 'item', item: it });
      });
    });
    fb.querySelectorAll('[data-fb-eyetest]').forEach((b) => {
      b.addEventListener('click', () => handleWorldSelect({
        type: 'eyetest',
        id: b.dataset.fbEyetest,
        item: {
          id: 'snellen-chart',
          en: 'Snellen Eye Chart',
          label: 'Snellen 视力表',
          zh: 'Snellen 视力表',
          ipa: '/ˈsnɛlən aɪ tʃɑːrt/',
          def: 'Standard wall chart used to measure visual acuity (e.g., 20/20 vision) during physical exams.',
          example: 'Please cover your left eye and read the lowest line you can see on the Snellen chart.'
        }
      }));
    });
  }

  let worldMode = 'explore';
  let findItState = { active: false, roomId: null, queue: [], idx: 0, score: 0, byEar: false, limit: 0, revealed: false, feedback: null };

  function syncFindItLabelMask() {
    const layer = document.getElementById('labelLayer');
    if (!layer) return;
    const hideForBlind = (worldMode === 'findit' && findItState.active && findItState.byEar && !findItState.revealed);
    layer.classList.toggle('labels-hidden', hideForBlind || state.labelMode === 'hide');
    const lblBtn = document.getElementById('vhBtnLabels');
    if (lblBtn) {
      if (hideForBlind) {
        lblBtn.textContent = state.uiLang === 'zh' ? '标签: 盲测隐藏' : 'Labels: Blind';
      } else {
        const lblText = state.uiLang === 'zh'
          ? { show: '常显', hover: '悬停', hide: '隐藏' }[state.labelMode]
          : { show: 'On', hover: 'Hover', hide: 'Off' }[state.labelMode];
        lblBtn.textContent = `${t('labels')}: ${lblText || (state.uiLang === 'zh' ? '常显' : 'On')}`;
      }
    }
  }

  function setWorldMode(mode) {
    worldMode = mode || 'explore';
    document.querySelectorAll('#vhModeTabs .vm-btn').forEach((b) => b.classList.toggle('active', b.dataset.wmode === worldMode));
    if (worldMode === 'findit') {
      startFindIt(state.vhRoom, findItState.byEar, findItState.limit || 0);
    } else if (worldMode === 'mission') {
      syncFindItLabelMask();
      renderMissionCard();
    } else if (currentRightItem) {
      syncFindItLabelMask();
      renderObjectOrNpcCard(currentRightItem);
    } else {
      syncFindItLabelMask();
      renderWorldRightEmpty();
    }
  }

  function startFindIt(roomId, byEar = false, limit = 0) {
    const rooms = (typeof MEDVILLE_DATA !== 'undefined' && MEDVILLE_DATA.rooms) ? MEDVILLE_DATA.rooms : {};
    const room = rooms[roomId];
    let pool = room && Array.isArray(room.items) ? room.items.slice() : [];
    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    if (limit > 0 && pool.length > limit) pool = pool.slice(0, limit);
    findItState = { active: pool.length > 0, roomId, queue: pool, idx: 0, score: 0, byEar: !!byEar, limit, revealed: false, feedback: null };
    syncFindItLabelMask();
    renderFindItCard();
    if (pool.length > 0 && findItState.byEar) {
      setTimeout(() => speak(pool[0].en || pool[0].label, 1.0), 180);
    }
  }

  function renderFindItCard() {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    if (!findItState.queue.length) {
      body.innerHTML = `
        <div class="vc-layer">
          <label>🎧 ${state.uiLang === 'zh' ? '寻物测验 (Find it)' : 'Find the Object'}</label>
          <p class="sm muted">${state.uiLang === 'zh' ? '你目前在室外广场，请先进入任意科室（如急诊科 / 学生公寓 / 住院病房），即可开始听音寻物挑战！' : 'Enter any department (ER, Student Apartment, Ward) to start a Find the Object quiz!'}</p>
          <div class="vc-actions" style="margin-top:8px">
            <button class="mv-btn-primary sm" id="fiGoEr">🚑 ${state.uiLang === 'zh' ? '去急诊科挑战' : 'Go to ER'}</button>
            <button class="mv-btn-secondary sm" id="fiGoApt">🏠 ${state.uiLang === 'zh' ? '去学生公寓' : 'Apartment'}</button>
          </div>
        </div>`;
      const goEr = document.getElementById('fiGoEr');
      const goApt = document.getElementById('fiGoApt');
      if (goEr) goEr.addEventListener('click', () => { enterWorld('er'); setTimeout(() => startFindIt('er', findItState.byEar), 120); });
      if (goApt) goApt.addEventListener('click', () => { enterWorld('apartment'); setTimeout(() => startFindIt('apartment', findItState.byEar), 120); });
      return;
    }
    const done = !findItState.active;
    const target = findItState.queue[Math.min(findItState.idx, findItState.queue.length - 1)];
    const hideText = findItState.byEar && !findItState.revealed && !done;
    body.innerHTML = `
      <div class="vc-layer">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <label style="margin:0">🎧 ${state.uiLang === 'zh' ? '临床寻物测验' : 'Find the Object'}</label>
          <span class="badge teal">${Math.min(findItState.idx, findItState.queue.length)}/${findItState.queue.length} · ${findItState.score}✓</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <span class="sm muted">${state.uiLang === 'zh' ? '纯听音盲测 (By ear)' : 'By ear (audio only)'}</span>
          <button class="chip ${findItState.byEar ? 'active' : ''}" id="fiToggleEar">${findItState.byEar ? 'ON' : 'OFF'}</button>
        </div>
        <div style="display:flex;gap:6px;margin-top:6px">
          <button class="chip ${findItState.limit === 5 ? 'active' : ''}" id="fiLim5">${state.uiLang === 'zh' ? '5 词快速练' : '5 Quick'}</button>
          <button class="chip ${!findItState.limit ? 'active' : ''}" id="fiLimAll">${state.uiLang === 'zh' ? '全部' : 'All'}</button>
        </div>
        ${done ? `
          <div class="findit-target">
            <div style="font-size:24px">🎉</div>
            <strong>${state.uiLang === 'zh' ? '本房间寻物完成！' : 'Room complete!'}</strong>
            <p class="sm muted" style="margin-top:4px">${state.uiLang === 'zh' ? `得分：${findItState.score} / ${findItState.queue.length}` : `Score: ${findItState.score} / ${findItState.queue.length}`}</p>
          </div>
          <button class="mv-btn-primary sm" id="fiRestart" style="width:100%">↻ ${state.uiLang === 'zh' ? '再来一轮' : 'Play Again'}</button>
        ` : `
          <div class="findit-target">
            <div class="sm muted">${state.uiLang === 'zh' ? '请在 3D 场景中点击：' : 'Find & click in 3D:'}</div>
            <strong style="font-size:17px;color:var(--navy);display:block;margin-top:4px">
              ${hideText ? '🎧 ··· (先听发音再找)' : esc(target.en)}
            </strong>
            ${!hideText && state.langMode !== 'immersion' ? `<div class="sm muted" style="margin-top:2px">${esc(target.label || target.zh || '')}</div>` : ''}
          </div>
          <div class="vc-actions">
            <button class="mv-btn-primary sm" id="fiListen">🔊 朗读</button>
            <button class="mv-btn-secondary sm" id="fiSlow">0.75×</button>
            <button class="mv-btn-ghost sm" id="fiHint">💡 ${state.uiLang === 'zh' ? '看提示' : 'Hint'}</button>
          </div>
          ${findItState.feedback ? `<p class="sm" style="margin-top:8px;color:${findItState.feedback.ok ? 'var(--success)' : '#9a3412'}">${esc(findItState.feedback.msg)}</p>` : ''}
        `}
      </div>`;
    document.getElementById('fiToggleEar')?.addEventListener('click', () => {
      findItState.byEar = !findItState.byEar;
      findItState.revealed = false;
      syncFindItLabelMask();
      renderFindItCard();
      if (findItState.byEar && !done) speak(target.en || target.label, 1.0);
    });
    document.getElementById('fiListen')?.addEventListener('click', () => speak(target.en || target.label, 1.0));
    document.getElementById('fiSlow')?.addEventListener('click', () => speak(target.en || target.label, 0.75));
    document.getElementById('fiLim5')?.addEventListener('click', () => startFindIt(state.vhRoom, findItState.byEar, 5));
    document.getElementById('fiLimAll')?.addEventListener('click', () => startFindIt(state.vhRoom, findItState.byEar, 0));
    document.getElementById('fiHint')?.addEventListener('click', () => {
      findItState.revealed = true;
      syncFindItLabelMask();
      renderFindItCard();
      if (window.MedVille3D && window.MedVille3D.focusItem && target && target.id) {
        window.MedVille3D.focusItem(target.id);
      }
    });
    document.getElementById('fiRestart')?.addEventListener('click', () => startFindIt(state.vhRoom, findItState.byEar, findItState.limit));
  }

  let vitalsState = { hr: 98, sys: 148, dia: 92, spo2: 94, temp: 37.0 };

  let vitalsQuiz = { active: false, idx: 0, msg: '' };
  const VITALS_CHALLENGES = [
    { prompt: '把监护仪调到「低氧报警」：血氧 SpO₂ ≤ 89%，且心率 HR ≥ 115 bpm', check: (v) => v.spo2 <= 89 && v.hr >= 115, hint: '提示：拖低 SpO₂ 或点「低氧」预设' },
    { prompt: '模拟「脓毒症高热休克」：体温 ≥ 39.0°C 且收缩压 SBP < 90 mmHg', check: (v) => v.temp >= 39.0 && v.sys < 90, hint: '提示：点「高热」预设或调高体温、调低收缩压' },
    { prompt: '恢复为「正常生命体征」：HR 60–90、SBP < 130、SpO₂ ≥ 97%、Temp < 37.3', check: (v) => v.hr >= 60 && v.hr <= 90 && v.sys < 130 && v.spo2 >= 97 && v.temp < 37.3, hint: '提示：点「正常」预设即可验证' }
  ];

  function openVitalsWorkshop() {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    if (state.rightCollapsed) { state.rightCollapsed = false; updateRailCollapseUI(); }
    const render = () => {
      const v = vitalsState;
      const isCrit = v.hr < 45 || v.hr > 130 || v.sys < 90 || v.sys >= 180 || v.spo2 < 90 || v.temp >= 39.5;
      const isWarn = !isCrit && (v.hr < 60 || v.hr > 100 || v.sys >= 140 || v.spo2 < 95 || v.temp >= 37.8);
      const stCls = isCrit ? 'critical' : isWarn ? 'warning' : 'normal';
      const stTxt = isCrit ? (state.uiLang === 'zh' ? '危急值 Critical' : 'Critical')
        : isWarn ? (state.uiLang === 'zh' ? '预警 Warning' : 'Warning')
        : (state.uiLang === 'zh' ? '正常 Normal' : 'Normal');
      const sentence = `Heart rate is ${v.hr} beats per minute, blood pressure is ${v.sys} over ${v.dia} millimeters of mercury, oxygen saturation is ${v.spo2} percent, and temperature is ${v.temp.toFixed(1)} degrees Celsius.`;
      if (window.MedVille3D && window.MedVille3D.setVitals) {
        window.MedVille3D.setVitals({ hr: v.hr, sys: v.sys, dia: v.dia, spo2: v.spo2 });
      }
      const ch = vitalsQuiz.active ? VITALS_CHALLENGES[vitalsQuiz.idx] : null;
      body.innerHTML = `
        <div class="vc-layer">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <label style="margin:0">📈 ${state.uiLang === 'zh' ? '体征播报工坊' : 'Vitals Reader'}</label>
            <span class="vitals-status ${stCls}">${stTxt}</span>
          </div>
          ${ch ? `
            <div style="margin:8px 0;padding:8px 10px;border-radius:8px;background:var(--ice);border:1px solid var(--border);font-size:12px">
              <strong>🎯 你的回合 (${vitalsQuiz.idx + 1}/${VITALS_CHALLENGES.length})：</strong>${esc(ch.prompt)}
              ${vitalsQuiz.msg ? `<div style="margin-top:4px;font-weight:600;color:var(--teal-dark)">${esc(vitalsQuiz.msg)}</div>` : ''}
            </div>
          ` : ''}
          <div class="chip-wrap" style="margin:8px 0">
            <button class="chip" data-vp="normal">${state.uiLang === 'zh' ? '正常' : 'Normal'}</button>
            <button class="chip" data-vp="chen">Mr. Chen</button>
            <button class="chip" data-vp="hypoxia">${state.uiLang === 'zh' ? '低氧' : 'Hypoxia'}</button>
            <button class="chip" data-vp="sepsis">${state.uiLang === 'zh' ? '高热' : 'Fever'}</button>
          </div>
          <div class="vitals-row"><label><span>HR (心率)</span><strong>${v.hr} bpm</strong></label><input type="range" id="vrHr" min="40" max="180" value="${v.hr}"></div>
          <div class="vitals-row"><label><span>SBP (收缩压)</span><strong>${v.sys} mmHg</strong></label><input type="range" id="vrSys" min="70" max="220" value="${v.sys}"></div>
          <div class="vitals-row"><label><span>DBP (舒张压)</span><strong>${v.dia} mmHg</strong></label><input type="range" id="vrDia" min="40" max="130" value="${v.dia}"></div>
          <div class="vitals-row"><label><span>SpO₂ (血氧)</span><strong>${v.spo2}%</strong></label><input type="range" id="vrSpo2" min="75" max="100" value="${v.spo2}"></div>
          <div class="vitals-row"><label><span>Temp (体温)</span><strong>${v.temp.toFixed(1)}°C</strong></label><input type="range" id="vrTemp" min="35" max="41" step="0.1" value="${v.temp}"></div>
          <div class="findit-target" style="text-align:left;font-size:12.5px;line-height:1.55">
            ${esc(sentence)}
          </div>
          <div class="vc-actions">
            <button class="mv-btn-primary sm" id="vrSpeak">🔊 ${state.uiLang === 'zh' ? '朗读' : 'Read'}</button>
            <button class="mv-btn-secondary sm" id="vrSlow">0.75×</button>
            <button class="mv-btn-secondary sm" id="vrQuiz">${vitalsQuiz.active ? '✅ 提交核验' : '🎯 挑战模式'}</button>
            <button class="mv-btn-ghost sm" id="vrBack">← ${state.uiLang === 'zh' ? '返回' : 'Back'}</button>
          </div>
        </div>`;
      const bindRange = (id, key, isFloat = false) => {
        document.getElementById(id)?.addEventListener('input', (e) => {
          vitalsState[key] = isFloat ? parseFloat(e.target.value) : parseInt(e.target.value, 10);
          render();
        });
      };
      bindRange('vrHr', 'hr');
      bindRange('vrSys', 'sys');
      bindRange('vrDia', 'dia');
      bindRange('vrSpo2', 'spo2');
      bindRange('vrTemp', 'temp', true);
      body.querySelectorAll('[data-vp]').forEach((b) => b.addEventListener('click', () => {
        const presets = {
          normal: { hr: 76, sys: 118, dia: 76, spo2: 99, temp: 36.7 },
          chen: { hr: 98, sys: 148, dia: 92, spo2: 94, temp: 37.0 },
          hypoxia: { hr: 122, sys: 132, dia: 84, spo2: 86, temp: 37.2 },
          sepsis: { hr: 134, sys: 86, dia: 54, spo2: 91, temp: 39.6 }
        };
        vitalsState = Object.assign({}, presets[b.dataset.vp] || presets.chen);
        render();
      }));
      document.getElementById('vrQuiz')?.addEventListener('click', () => {
        if (!vitalsQuiz.active) {
          vitalsQuiz = { active: true, idx: 0, msg: '' };
          render();
          return;
        }
        const cur = VITALS_CHALLENGES[vitalsQuiz.idx];
        if (cur && cur.check(vitalsState)) {
          awardOnce(`workshop:vitals:${vitalsQuiz.idx}`, 5, `Vitals Challenge ${vitalsQuiz.idx + 1}`);
          if (vitalsQuiz.idx + 1 < VITALS_CHALLENGES.length) {
            vitalsQuiz = { active: true, idx: vitalsQuiz.idx + 1, msg: '✅ 达标！已进入下一题' };
          } else {
            vitalsQuiz = { active: false, idx: 0, msg: '' };
            toast('🎉 体征播报挑战全部通关！');
          }
        } else {
          vitalsQuiz.msg = `💡 还没达标 — ${cur ? cur.hint : ''}`;
        }
        render();
      });
      document.getElementById('vrSpeak')?.addEventListener('click', () => speak(sentence, 1.0));
      document.getElementById('vrSlow')?.addEventListener('click', () => speak(sentence, 0.75));
      document.getElementById('vrBack')?.addEventListener('click', () => {
        if (currentRightItem) renderObjectOrNpcCard(currentRightItem);
        else renderWorldRightEmpty();
      });
    };
    render();
  }

  let opqrstState = { score: 7, onset: 'sudden', quality: 'heavy pressure', region: 'chest', rad: 'left arm' };
  let opqrstQuiz = { active: false, idx: 0, msg: '' };
  const OPQRST_CHALLENGES = [
    { quote: '“It started all of a sudden like a heavy rock on my chest, spreading down my left arm.”', check: (o) => o.onset === 'sudden' && o.quality === 'heavy pressure' && o.rad === 'left arm', hint: '提示：sudden + heavy pressure + left arm' },
    { quote: '“It feels like a burning sensation spreading to my jaw, slowly getting worse.”', check: (o) => o.onset === 'gradual' && o.quality === 'burning' && o.rad === 'jaw', hint: '提示：gradual + burning + jaw' },
    { quote: '“It’s a sharp pain in my chest that stays in one spot — doesn’t spread anywhere.”', check: (o) => o.quality === 'sharp' && o.rad === 'no radiation', hint: '提示：sharp + no radiation' }
  ];

  function openOpqrstWorkshop() {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    if (state.rightCollapsed) { state.rightCollapsed = false; updateRailCollapseUI(); }
    const faces = ['😊', '🙂', '🙂', '😐', '😕', '😟', '😣', '😖', '😫', '😭', '😱'];
    const sevLabel = (n) => n === 0 ? '无痛 No pain' : n <= 3 ? '轻度 Mild' : n <= 6 ? '中度 Moderate' : '重度 Severe';
    const render = () => {
      const o = opqrstState;
      const line = `The patient reports ${o.onset} ${o.quality} pain in the ${o.region}, radiating to the ${o.rad}, rated ${o.score} out of 10.`;
      const stCls = o.score >= 7 ? 'critical' : o.score >= 4 ? 'warning' : 'normal';
      const ch = opqrstQuiz.active ? OPQRST_CHALLENGES[opqrstQuiz.idx] : null;
      body.innerHTML = `
        <div class="vc-layer">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <label style="margin:0">🩹 疼痛与 OPQRST 工坊</label>
            <span class="vitals-status ${stCls}">${faces[o.score]} ${o.score}/10 · ${sevLabel(o.score)}</span>
          </div>
          ${ch ? `
            <div style="margin:8px 0;padding:8px 10px;border-radius:8px;background:var(--ice);border:1px solid var(--border);font-size:12px">
              <strong>🎯 患者原话 (${opqrstQuiz.idx + 1}/${OPQRST_CHALLENGES.length})：</strong>${esc(ch.quote)}
              ${opqrstQuiz.msg ? `<div style="margin-top:4px;font-weight:600;color:var(--teal-dark)">${esc(opqrstQuiz.msg)}</div>` : ''}
            </div>
          ` : ''}
          <div class="vitals-row" style="margin-top:8px">
            <label><span>S · 疼痛评分 (0–10)</span><strong>${o.score}</strong></label>
            <input type="range" id="opScore" min="0" max="10" value="${o.score}">
          </div>
          <div class="sm muted" style="margin:6px 0 3px">O · 起病速度 (Onset)</div>
          <div class="chip-wrap">${[['sudden','突然'],['gradual','逐渐'],['intermittent','间歇']].map(([k,z])=>`<button class="chip ${o.onset===k?'active':''}" data-op-on="${k}">${k} (${z})</button>`).join('')}</div>
          <div class="sm muted" style="margin:8px 0 3px">Q · 疼痛性质 (Quality)</div>
          <div class="chip-wrap">${[['heavy pressure','压榨感'],['sharp','刺痛'],['burning','烧灼感'],['dull aching','钝痛']].map(([k,z])=>`<button class="chip ${o.quality===k?'active':''}" data-op-q="${k}">${k} (${z})</button>`).join('')}</div>
          <div class="sm muted" style="margin:8px 0 3px">R · 放射部位 (Radiation)</div>
          <div class="chip-wrap">${[['left arm','左臂'],['jaw','下颌'],['back','后背'],['no radiation','无放射']].map(([k,z])=>`<button class="chip ${o.rad===k?'active':''}" data-op-r="${k}">${k} (${z})</button>`).join('')}</div>
          <div class="findit-target" style="text-align:left;font-size:12.5px;line-height:1.55;margin-top:10px">${esc(line)}</div>
          <div class="vc-actions">
            <button class="mv-btn-primary sm" id="opSpeak">🔊 朗读</button>
            <button class="mv-btn-secondary sm" id="opSlow">0.75×</button>
            <button class="mv-btn-secondary sm" id="opQuiz">${opqrstQuiz.active ? '✅ 提交核验' : '🎯 挑战模式'}</button>
            <button class="mv-btn-ghost sm" id="opBack">← 返回</button>
          </div>
        </div>`;
      document.getElementById('opScore')?.addEventListener('input', (e) => { opqrstState.score = parseInt(e.target.value, 10); render(); });
      body.querySelectorAll('[data-op-on]').forEach((b) => b.addEventListener('click', () => { opqrstState.onset = b.dataset.opOn; render(); }));
      body.querySelectorAll('[data-op-q]').forEach((b) => b.addEventListener('click', () => { opqrstState.quality = b.dataset.opQ; render(); }));
      body.querySelectorAll('[data-op-r]').forEach((b) => b.addEventListener('click', () => { opqrstState.rad = b.dataset.opR; render(); }));
      document.getElementById('opQuiz')?.addEventListener('click', () => {
        if (!opqrstQuiz.active) {
          opqrstQuiz = { active: true, idx: 0, msg: '' };
          render();
          return;
        }
        const cur = OPQRST_CHALLENGES[opqrstQuiz.idx];
        if (cur && cur.check(opqrstState)) {
          awardOnce(`workshop:opqrst:${opqrstQuiz.idx}`, 5, `OPQRST Challenge ${opqrstQuiz.idx + 1}`);
          if (opqrstQuiz.idx + 1 < OPQRST_CHALLENGES.length) {
            opqrstQuiz = { active: true, idx: opqrstQuiz.idx + 1, msg: '✅ 匹配正确！已进入下一题' };
          } else {
            opqrstQuiz = { active: false, idx: 0, msg: '' };
            toast('🎉 OPQRST 问诊挑战全部通关！');
          }
        } else {
          opqrstQuiz.msg = `💡 再对照原话试试 — ${cur ? cur.hint : ''}`;
        }
        render();
      });
      document.getElementById('opSpeak')?.addEventListener('click', () => { speak(line, 1.0); awardOnce('workshop:opqrst', 5, 'Completed OPQRST Workshop'); });
      document.getElementById('opSlow')?.addEventListener('click', () => speak(line, 0.75));
      document.getElementById('opBack')?.addEventListener('click', () => {
        if (currentRightItem) renderObjectOrNpcCard(currentRightItem);
        else renderWorldRightEmpty();
      });
    };
    render();
  }

  let dosingState = { drug: 'ibuprofen', kg: 16, checked: false, safePick: null };

  function openDosingWorkshop() {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    if (state.rightCollapsed) { state.rightCollapsed = false; updateRailCollapseUI(); }
    const render = () => {
      const d = dosingState;
      const isIbu = d.drug === 'ibuprofen';
      const mgPerKg = isIbu ? 10 : 15;
      const concMg = isIbu ? 100 : 160; // per 5 mL teaching example
      const doseMg = d.kg * mgPerKg;
      const volMl = (doseMg / concMg) * 5;
      const drugName = isIbu ? 'ibuprofen' : 'acetaminophen';
      const sentence = `For a child weighing ${d.kg} kilograms, a ${mgPerKg} milligrams per kilogram teaching dose of ${drugName} equals ${doseMg} milligrams, or ${volMl.toFixed(1)} milliliters.`;
      body.innerHTML = `
        <div class="vc-layer">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <label style="margin:0">💊 安全剂量与防错工坊</label>
            <span class="badge teal">教学演示</span>
          </div>
          <div class="chip-wrap" style="margin:8px 0">
            <button class="chip ${isIbu?'active':''}" data-ds-drug="ibuprofen">Ibuprofen (10 mg/kg)</button>
            <button class="chip ${!isIbu?'active':''}" data-ds-drug="acetaminophen">Acetaminophen (15 mg/kg)</button>
          </div>
          <div class="vitals-row">
            <label><span>儿童体重 (Weight)</span><strong>${d.kg} kg</strong></label>
            <input type="range" id="dsKg" min="6" max="40" value="${d.kg}">
          </div>
          <div class="findit-target" style="text-align:left;font-size:12.5px;line-height:1.55">
            <strong>单次教学示例剂量：${doseMg} mg（约 ${volMl.toFixed(1)} mL）</strong>
            <div class="sm muted" style="margin-top:4px">${esc(sentence)}</div>
          </div>
          <div class="vc-actions">
            <button class="mv-btn-primary sm" id="dsSpeak">🔊 朗读</button>
            <button class="mv-btn-secondary sm" id="dsSlow">0.75×</button>
            <button class="mv-btn-ghost sm" id="dsBack">← 返回</button>
          </div>
          <div style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--border)">
            <div class="sm" style="font-weight:700;color:var(--navy);margin-bottom:5px">⚠️ 防错小测：哪种医嘱写法安全？</div>
            <div class="chip-wrap">
              <button class="chip ${d.safePick==='bad'?'active':''}" data-ds-chk="bad">6 U insulin QD</button>
              <button class="chip ${d.safePick==='good'?'active':''}" data-ds-chk="good">6 units insulin daily</button>
            </div>
            ${d.safePick === 'good' ? `<p class="sm" style="color:var(--success);margin-top:5px">✅ 正确！写全称 units / daily 可防止十倍剂量错误。</p>` : ''}
            ${d.safePick === 'bad' ? `<p class="sm" style="color:#9a3412;margin-top:5px">💡 危险缩写：U 易误看成 0，QD 易与 QOD 混淆！</p>` : ''}
          </div>
          <p class="sm muted" style="margin-top:8px;font-size:11px">教学声明：仅用于医学英语换算练习，不构成临床处方建议。</p>
        </div>`;
      document.getElementById('dsKg')?.addEventListener('input', (e) => { dosingState.kg = parseInt(e.target.value, 10); render(); });
      body.querySelectorAll('[data-ds-drug]').forEach((b) => b.addEventListener('click', () => { dosingState.drug = b.dataset.dsDrug; render(); }));
      body.querySelectorAll('[data-ds-chk]').forEach((b) => b.addEventListener('click', () => {
        dosingState.safePick = b.dataset.dsChk;
        if (dosingState.safePick === 'good') awardOnce('workshop:dosing', 5, 'Safe Dosing Check Passed');
        render();
      }));
      document.getElementById('dsSpeak')?.addEventListener('click', () => speak(sentence, 1.0));
      document.getElementById('dsSlow')?.addEventListener('click', () => speak(sentence, 0.75));
      document.getElementById('dsBack')?.addEventListener('click', () => {
        if (currentRightItem) renderObjectOrNpcCard(currentRightItem);
        else renderWorldRightEmpty();
      });
    };
    render();
  }

  let timeShiftState = { hour: 8, freq: 'every 6 hours', step: 0, okMsg: '' };

  function openTimeShiftWorkshop() {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    if (state.rightCollapsed) { state.rightCollapsed = false; updateRailCollapseUI(); }
    const challenges = [
      { prompt: '把查房时钟拨到早上 8 点 (8:00 AM morning rounds)', targetHour: 8 },
      { prompt: '把晚间交班拨到下午 6 点 (6:00 PM evening handover)', targetHour: 18 },
      { prompt: '把夜班巡视拨到凌晨 2 点 (2:00 AM night check)', targetHour: 2 }
    ];
    const getPeriod = (h) => {
      if (h >= 6 && h < 12) return { lbl: '早班 Morning', bg: '#fef3c7', icon: '🌅' };
      if (h >= 12 && h < 17) return { lbl: '午班 Afternoon', bg: '#e0f2fe', icon: '☀️' };
      if (h >= 17 && h < 21) return { lbl: '晚班 Evening', bg: '#ffedd5', icon: '🌇' };
      return { lbl: '夜班 Night', bg: '#e2e8f0', icon: '🌙' };
    };
    const render = () => {
      const ts = timeShiftState;
      const p = getPeriod(ts.hour);
      const hr12 = ts.hour % 12 === 0 ? 12 : ts.hour % 12;
      const ampm = ts.hour < 12 ? 'AM' : 'PM';
      const curCh = challenges[ts.step % challenges.length];
      const sentence = `Scheduled for ${hr12}:00 ${ampm} (${p.lbl.split(' ')[1]}), repeat ${ts.freq}.`;
      body.innerHTML = `
        <div class="vc-layer">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <label style="margin:0">⏰ 查房时间与频次工坊</label>
            <span class="badge" style="background:${p.bg};color:var(--navy)">${p.icon} ${p.lbl}</span>
          </div>
          <div class="findit-target" style="margin:8px 0;background:${p.bg}">
            <div style="font-size:26px;font-weight:800;color:var(--navy)">${String(ts.hour).padStart(2,'0')}:00 <span style="font-size:14px">(${hr12} ${ampm})</span></div>
          </div>
          <div class="vitals-row">
            <label><span>拖动时间 (0–23 时)</span><strong>${ts.hour}:00</strong></label>
            <input type="range" id="tsHour" min="0" max="23" value="${ts.hour}">
          </div>
          <div class="sm muted" style="margin:6px 0 3px">医嘱时间频次表达</div>
          <div class="chip-wrap">
            ${[['on admission','入院时'],['post-op day 2','术后第2天'],['every 6 hours','每6小时'],['twice daily','每日两次']].map(([k,z])=>`<button class="chip ${ts.freq===k?'active':''}" data-ts-f="${k}">${k} (${z})</button>`).join('')}
          </div>
          <div class="findit-target" style="text-align:left;font-size:12.5px;margin-top:8px">${esc(sentence)}</div>
          <div class="vc-actions">
            <button class="mv-btn-primary sm" id="tsSpeak">🔊 朗读</button>
            <button class="mv-btn-ghost sm" id="tsBack">← 返回</button>
          </div>
          <div style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--border)">
            <div class="sm" style="font-weight:700;color:var(--navy)">🎯 Your turn · 小挑战 ${ts.step + 1}/${challenges.length}</div>
            <p class="sm muted" style="margin:4px 0">${curCh.prompt}</p>
            <button class="mv-btn-secondary sm" id="tsCheck" style="width:100%">检查时间 ✓</button>
            ${ts.okMsg ? `<p class="sm" style="margin-top:5px;color:${ts.okMsg.startsWith('✅')?'var(--success)':'#9a3412'}">${ts.okMsg}</p>` : ''}
          </div>
        </div>`;
      document.getElementById('tsHour')?.addEventListener('input', (e) => { timeShiftState.hour = parseInt(e.target.value, 10); render(); });
      body.querySelectorAll('[data-ts-f]').forEach((b) => b.addEventListener('click', () => { timeShiftState.freq = b.dataset.tsF; render(); }));
      document.getElementById('tsSpeak')?.addEventListener('click', () => speak(sentence, 1.0));
      document.getElementById('tsCheck')?.addEventListener('click', () => {
        if (timeShiftState.hour === curCh.targetHour) {
          timeShiftState.okMsg = `✅ 太棒了！时间设定正确！`;
          awardOnce(`workshop:time:${ts.step}`, 5, 'Clinical Time Challenge');
          timeShiftState.step = (timeShiftState.step + 1) % challenges.length;
        } else {
          timeShiftState.okMsg = `💡 现在是 ${ts.hour}:00，目标需要 ${curCh.targetHour}:00 哦！`;
        }
        render();
      });
      document.getElementById('tsBack')?.addEventListener('click', () => {
        if (currentRightItem) renderObjectOrNpcCard(currentRightItem);
        else renderWorldRightEmpty();
      });
    };
    render();
  }

  function openAvatarCustomizer() {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    if (state.rightCollapsed) { state.rightCollapsed = false; updateRailCollapseUI(); }
    const av = state.avatarStyle || { coat: 0xffffff, scrubs: 0x3d9da5, hair: 0x252120 };
    const apply = () => {
      state.avatarStyle = Object.assign({}, av);
      saveState();
      if (window.MedVille3D && window.MedVille3D.updateAvatar) window.MedVille3D.updateAvatar(av);
    };
    const render = () => {
      body.innerHTML = `
        <div class="vc-layer">
          <label>👔 3D 医护工装定制</label>
          <div class="sm muted" style="margin:6px 0 4px">刷手服配色 (Scrubs / 科室色)</div>
          <div class="chip-wrap">
            ${[[0x3d9da5,'医疗青'],[0x2e6a8e,'内科蓝'],[0x2e7a5e,'外科绿'],[0xb84a3e,'急诊红'],[0xd98643,'儿科暖橙']].map(([c,n])=>`<button class="chip ${av.scrubs===c?'active':''}" data-av-s="${c}">${n}</button>`).join('')}
          </div>
          <div class="sm muted" style="margin:10px 0 4px">外搭 (White Coat / 外套)</div>
          <div class="chip-wrap">
            ${[[0xffffff,'经典白大褂'],[0xf4efe6,'暖象牙白'],[0x17394b,'深蓝值班服']].map(([c,n])=>`<button class="chip ${av.coat===c?'active':''}" data-av-c="${c}">${n}</button>`).join('')}
          </div>
          <div class="sm muted" style="margin:10px 0 4px">发色 (Hair)</div>
          <div class="chip-wrap">
            ${[[0x252120,'乌黑'],[0x4a3122,'深棕'],[0x8a6240,'浅棕'],[0x9ba3a6,'银灰']].map(([c,n])=>`<button class="chip ${av.hair===c?'active':''}" data-av-h="${c}">${n}</button>`).join('')}
          </div>
          <div class="vc-actions" style="margin-top:12px">
            <button class="mv-btn-primary sm" id="avWave">👋 招手预览</button>
            <button class="mv-btn-ghost sm" id="avBack">← 返回</button>
          </div>
        </div>`;
      body.querySelectorAll('[data-av-s]').forEach((b) => b.addEventListener('click', () => { av.scrubs = parseInt(b.dataset.avS, 10); apply(); render(); }));
      body.querySelectorAll('[data-av-c]').forEach((b) => b.addEventListener('click', () => { av.coat = parseInt(b.dataset.avC, 10); apply(); render(); }));
      body.querySelectorAll('[data-av-h]').forEach((b) => b.addEventListener('click', () => { av.hair = parseInt(b.dataset.avH, 10); apply(); render(); }));
      document.getElementById('avWave')?.addEventListener('click', () => toast('已实时更新你的 3D 医护角色外观！'));
      document.getElementById('avBack')?.addEventListener('click', () => {
        if (currentRightItem) renderObjectOrNpcCard(currentRightItem);
        else renderWorldRightEmpty();
      });
    };
    render();
  }

  function renderMissionCard() {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    const step = currentStoryStep();
    const inTargetRoom = (state.vhRoom === step.room);
    body.innerHTML = `
      <div class="vc-layer">
        <label>🎯 ${state.uiLang === 'zh' ? '今日主线任务' : "Today's Mission"}</label>
        <p style="font-weight:700;color:var(--navy);margin-top:4px">${esc(state.uiLang === 'zh' ? step.zh : step.title)}</p>
        <p class="sm muted" style="margin-top:4px">${esc(step.hint || '')}</p>
        <div class="vc-actions" style="margin-top:10px">
          <button class="mv-btn-primary sm" id="msGoRoom">${inTargetRoom ? (state.uiLang === 'zh' ? '🎯 高亮本房间目标' : '🎯 Highlight Target') : (state.uiLang === 'zh' ? '→ 前往目标科室' : '→ Go to Room')}</button>
          <button class="mv-btn-secondary sm" id="msBackExplore">${state.uiLang === 'zh' ? '返回探索' : 'Explore'}</button>
        </div>
      </div>`;
    document.getElementById('msGoRoom')?.addEventListener('click', () => {
      if (inTargetRoom && window.MedVille3D && window.MedVille3D.focusItem && step.target) {
        window.MedVille3D.focusItem(step.target);
      } else {
        enterWorld(step.room || 'er');
      }
    });
    document.getElementById('msBackExplore')?.addEventListener('click', () => setWorldMode('explore'));
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('#vhModeTabs .vm-btn');
    if (btn && btn.dataset.wmode) setWorldMode(btn.dataset.wmode);
  });

  function renderWorldRightEmpty() {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    body.innerHTML = `
      <h3 style="color:var(--navy);font-size:16px">${t('interactionTitle')}</h3>
      <p class="sm muted" style="margin-top:6px">${t('interactionDesc')}</p>
      <div class="vc-layer" style="margin-top:14px">
        <label>${state.uiLang === 'zh' ? '试试点击句子里的单词' : 'Try Clicking a Phrase'}</label>
        <p style="line-height:1.8">${tokenizeSentence("I've been having severe chest pain and feel short of breath.")}</p>
      </div>
      <div class="vc-layer" style="margin-top:12px">
        <label>${state.uiLang === 'zh' ? '新手小贴士' : 'Campus Tip'}</label>
        <p class="sm muted">${state.uiLang === 'zh' ? '进入急诊科后，点击患者 Mr. Chen、监护仪或过敏腕带即可推动主线并收集物品。' : 'Enter the Emergency Department and click Mr. Chen, the monitor, or the allergy band to advance the storyline.'}</p>
      </div>
    `;
  }

  function handleWorldSelect(entry) {
    if (!entry) return;
    if (entry.type === 'exit' || entry.id === 'room-exit') {
      enterWorld('town');
      return;
    }
    if (entry.type === 'building') {
      const targetRoom = entry.roomId || entry.id;
      if (targetRoom) {
        state.welcomeDismissed = true;
        enterWorld(targetRoom);
      }
      return;
    }

    const item = entry.item || entry.data || entry;
    if (item && item.id === 'er-monitor') {
      setTimeout(() => {
        const box = document.getElementById('rcErResult')?.parentNode;
        if (box && !document.getElementById('btnOpenVitalsWs')) {
          const wb = document.createElement('button');
          wb.id = 'btnOpenVitalsWs';
          wb.className = 'mv-btn-secondary sm';
          wb.style.width = '100%';
          wb.style.marginTop = '6px';
          wb.textContent = state.uiLang === 'zh' ? '📈 打开体征播报工坊 (Vitals Reader)' : '📈 Open Vitals Reader Workshop';
          wb.addEventListener('click', openVitalsWorkshop);
          box.appendChild(wb);
        }
      }, 60);
    }
    if (item && (item.id === 'apt-bed' || item.id === 'er-onset')) {
      setTimeout(() => {
        const box = document.getElementById('vhRightBody');
        if (box && !document.getElementById('btnOpenTimeWs')) {
          const wb = document.createElement('button');
          wb.id = 'btnOpenTimeWs';
          wb.className = 'mv-btn-primary sm';
          wb.style.width = '100%';
          wb.style.marginTop = '8px';
          wb.textContent = state.uiLang === 'zh' ? '⏰ 打开查房时间与频次工坊 (Time & Shift)' : '⏰ Open Clinical Time & Shift Workshop';
          wb.addEventListener('click', openTimeShiftWorkshop);
          box.appendChild(wb);
        }
      }, 60);
    }
    if (item && (item.id === 'pd-poster' || item.id === 'ph-poster' || item.id === 'ph-pharmacist')) {
      setTimeout(() => {
        const box = document.getElementById('vhRightBody');
        if (box && !document.getElementById('btnOpenDosingWs')) {
          const wb = document.createElement('button');
          wb.id = 'btnOpenDosingWs';
          wb.className = 'mv-btn-primary sm';
          wb.style.width = '100%';
          wb.style.marginTop = '8px';
          wb.textContent = state.uiLang === 'zh' ? '💊 打开安全剂量与防错工坊 (Safe Dosing)' : '💊 Open Safe Dosing Workshop';
          wb.addEventListener('click', openDosingWorkshop);
          box.appendChild(wb);
        }
      }, 60);
    }
    if (item && item.id === 'er-painchart') {
      setTimeout(() => {
        const box = document.getElementById('vhRightBody');
        if (box && !document.getElementById('btnOpenOpqrstWs')) {
          const wb = document.createElement('button');
          wb.id = 'btnOpenOpqrstWs';
          wb.className = 'mv-btn-primary sm';
          wb.style.width = '100%';
          wb.style.marginTop = '8px';
          wb.textContent = state.uiLang === 'zh' ? '🩹 打开疼痛与 OPQRST 问诊工坊' : '🩹 Open Pain & OPQRST Workshop';
          wb.addEventListener('click', openOpqrstWorkshop);
          box.appendChild(wb);
        }
      }, 60);
    }

    // Phase 2 P1: Find-the-Object quiz interception (supports By-ear blind listening!)
    if (worldMode === 'findit' && findItState.active && findItState.roomId === state.vhRoom && item && item.id) {
      const target = findItState.queue[findItState.idx];
      if (target) {
        if (item.id === target.id) {
          findItState.score += 1;
          findItState.revealed = false;
          findItState.feedback = { ok: true, msg: state.uiLang === 'zh' ? `✅ 找对了！${target.en}（${target.label || target.zh}） +5 XP` : `✅ You found it! ${target.en} +5 XP` };
          addXp(5, `Find it: ${target.en}`);
          logLearningEvent('findit_correct', target.id, 'world', 'correct');
          findItState.idx += 1;
          if (findItState.idx >= findItState.queue.length) {
            findItState.active = false;
            toast(state.uiLang === 'zh' ? `🎉 寻物挑战完成！得分 ${findItState.score}/${findItState.queue.length}` : `🎉 Complete! Score ${findItState.score}/${findItState.queue.length}`);
          } else {
            const nxt = findItState.queue[findItState.idx];
            setTimeout(() => speak(nxt.en || nxt.label, 1.0), 420);
          }
        } else {
          // Phase B: Auto-queue missed Find-it target into SM-2 SRS review queue
          const missedWord = target.en || target.label;
          if (missedWord) {
            if (!state.savedVocab.includes(missedWord)) state.savedVocab.push(missedWord);
            state.srsData[missedWord] = { intervalDays: 0, ease: 2.5, reps: 0, nextDue: Date.now() };
            saveState();
          }
          logLearningEvent('findit_miss', target.id, 'world', 'wrong');
          findItState.feedback = {
            ok: false,
            msg: state.uiLang === 'zh'
              ? `💡 不是这个 — 你点的是「${item.en || item.label}」（${item.label || item.zh || ''}）。已将目标词自动加入待复习队列！`
              : `💡 Not that one — you clicked "${item.en || item.label}". Added target to your SRS review queue!`
          };
        }
        renderFindItCard();
        return;
      }
    }
    if (!currentRightItem || (item && currentRightItem.id !== item.id)) {
      erEncStageIdx = 0;
      erEncLastFeedback = null;
    }
    currentRightItem = item;
    if (window.MedVille3D && window.MedVille3D.playCharacterAnimation && item && item.id) {
      window.MedVille3D.playCharacterAnimation(item.id, 'Wave');
    }
    if (state.autoSpeakOnClick !== false && worldMode === 'explore' && item && item.en) {
      speak(item.en, 1.0);
    }
    // Keep the centered Dictionary Modal quiet on 3D object clicks (Right Learning Card already displays full details!)
    currentSubHidden = false;
    currentZhShown = (state.langMode === 'bilingual');

    // Deduplicated XP for discovering new object
    if (item && item.id && !state.vhFoundIds.includes(item.id)) {
      state.vhFoundIds.push(item.id);
      logLearningEvent('world_object_discovered', item.id, 'world', 'discovered');
      addXp(2, `Discovered ${item.en || item.label || item.id}`);
    }

    // Advance coherent main storyline with prerequisite check (no skipping ahead!)
    const steps = WORLD.mainStoryline.steps;
    const stepIdx = steps.findIndex((s) => s.target === item.id);
    if (stepIdx !== -1) {
      const s = steps[stepIdx];
      if (!state.completedStorySteps.includes(s.id)) {
        const prevDone = stepIdx === 0 || state.completedStorySteps.includes(steps[stepIdx - 1].id);
        if (!prevDone) {
          toast(state.uiLang === 'zh' ? `先去完成上一步：${steps[stepIdx - 1].zh || steps[stepIdx - 1].title}` : `Complete previous step first: ${steps[stepIdx - 1].title}`);
        } else {
          state.completedStorySteps.push(s.id);
          addXp(10, `Storyline: ${s.title}`);
          if (s.giveItem && !state.inventory.includes(s.giveItem)) {
            state.inventory.push(s.giveItem);
            toast(`🎒 Collected: ${WORLD.inventoryDefs[s.giveItem].name}`);
          }
        }
      }
    }
    WORLD.sideMissions.forEach((m) => {
      if (m.target === item.id && !state.completedSideMissions.includes(m.id)) {
        state.completedSideMissions.push(m.id);
        addXp(10, `Mission: ${m.title}`);
      }
    });

    if (state.rightCollapsed) { state.rightCollapsed = false; updateRailCollapseUI(); }
    if (window.MedVille3D && item && item.id) window.MedVille3D.focusItem(item.id);
    renderWorldLeft();
    renderObjectOrNpcCard(item);
    if (window.MedVille3D) window.MedVille3D.refreshState(state.vhFoundIds, currentStoryStep());
  }

  function renderObjectOrNpcCard(item) {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    const npc = WORLD.npcProfiles[item.id];
    const term = item.en || item.term || item.label || item.name || 'Clinical Item';
    const zh = item.label || item.zh || '';
    const line = (npc && npc.ambient) ? npc.ambient.replace(/[“”]/g, '') : (item.say || item.prompt || item.example || '');
    const saved = state.savedVocab.includes(term);
    const accent = npc ? npc.accent : null;

    const showZhAlways = state.langMode === 'bilingual' || currentZhShown;
    const erAct = WORLD.erObjectActions && WORLD.erObjectActions[item.id];
    const erDone = erAct && state.erActionsDone.includes(item.id);
    const enc = (WORLD.npcEncounters && WORLD.npcEncounters[item.id]) || (WORLD.erEncounter && WORLD.erEncounter.npcId === item.id ? WORLD.erEncounter : null);
    const encDoneList = Array.isArray(state.erEncounterDone) ? state.erEncounterDone : [];
    const curEncIdx = (enc && enc.npcId === (currentRightItem && currentRightItem.id)) ? Math.min(Math.max(erEncStageIdx, 0), enc.stages.length - 1) : 0;
    const encStage = enc ? enc.stages[curEncIdx] : null;
    const encCompletedHere = enc ? enc.stages.filter((st) => encDoneList.includes(st.id)).length : 0;
    const encAllDone = enc ? encCompletedHere === enc.stages.length : false;

    body.innerHTML = `
      <div class="vc-head">
        <div class="mv-kicker">${npc ? (state.uiLang === 'zh' ? '人物 · NPC' : 'CHARACTER · NPC') : (erAct ? (state.uiLang === 'zh' ? `${({ INTERACTIVE: '互动', CORE: '核心', STANDARD: '标准', ESSENTIAL: '必备' }[String(erAct.tier || '').toUpperCase()] || '')}核心物品` : `${erAct.tier} OBJECT`) : (state.uiLang === 'zh' ? '可探索物品' : 'DISCOVERABLE OBJECT'))}</div>
        <div class="vc-word">${esc(npc ? npc.name : term)}</div>
        <div class="vc-meta">${esc(npc ? `${npc.role} · Age ${npc.age}` : (item.ipa || state.vhRoom.toUpperCase()))}</div>
      </div>

      ${npc ? `
        <div class="vc-layer">
          <label>Profile & Voice</label>
          <p class="sm">${esc(npc.personality)} · <strong>${esc(npc.accent === 'en-GB' ? 'British English' : 'American English')}</strong></p>
          <p class="sm muted" style="margin-top:4px">${esc(npc.bg)}</p>
        </div>
      ` : ''}

      <div class="vc-layer">
        <label>${state.uiLang === 'zh' ? '1 · 认识词条' : '1 · Recognition'}</label>
        <p><strong>${esc(term)}</strong> ${showZhAlways && zh ? `· ${esc(zh)}` : ''}</p>
      </div>

      ${enc && encStage ? `
        <div class="enc-box" id="encBox">
          <div class="enc-head">
            <span class="mv-kicker" style="margin:0">🩺 ${state.uiLang === 'zh' ? enc.titleZh : enc.title}</span>
            <span class="badge teal">${encCompletedHere}/${enc.stages.length}</span>
          </div>
          <div class="enc-dots">
            ${enc.stages.map((st, idx) => `<button class="enc-dot ${encDoneList.includes(st.id) ? 'done' : ''} ${idx === curEncIdx ? 'active' : ''}" data-enc-dot="${idx}" title="${esc(st.step + '. ' + st.label)}"></button>`).join('')}
          </div>
          <p class="sm" style="font-weight:700;color:var(--navy)">${encStage.step}. ${esc(state.uiLang === 'zh' ? encStage.labelZh : encStage.label)}</p>
          <p class="sm" style="margin-top:5px;line-height:1.65;background:#fff;padding:7px 9px;border-radius:8px;border:1px solid #d5e8ea">
            ${tokenizeSentence(encStage.patientLine)}
          </p>
          <div class="vc-actions" style="margin-top:6px">
            <button class="mv-btn-secondary sm" id="encPlayLine">🔊 ${t('listen')}</button>
            <button class="mv-btn-ghost sm" id="encSlowLine">0.75×</button>
            ${curEncIdx < enc.stages.length - 1 ? `<button class="mv-btn-ghost sm" id="encNextStage">Next →</button>` : ''}
          </div>
          <p class="sm muted" style="margin-top:6px">${esc(encStage.prompt)}</p>
          <div>
            ${encStage.options.map((op, oi) => {
              const cls = erEncLastFeedback && erEncLastFeedback.stageId === encStage.id && erEncLastFeedback.optIdx === oi
                ? (op.ok ? 'correct' : 'wrong') : '';
              return `<button class="enc-opt ${cls}" data-enc-opt="${oi}">${esc(op.text)}</button>`;
            }).join('')}
          </div>
          ${erEncLastFeedback && erEncLastFeedback.stageId === encStage.id ? `
            <p class="sm" style="margin-top:6px;color:${erEncLastFeedback.ok ? 'var(--success)' : '#9a3412'}">
              ${erEncLastFeedback.ok ? '✅ ' : '💡 '}${esc(erEncLastFeedback.fb)}
            </p>
          ` : ''}
          ${encAllDone ? `
            <div class="vc-actions" style="margin-top:8px;padding-top:8px;border-top:1px dashed #b7d7db">
              <button class="mv-btn-primary sm" id="encGoNextRoom">${esc(enc.nextLabel || '→ Radiology & Lab (Read-back)')}</button>
              <button class="mv-btn-ghost sm" id="encReplay">↺ Replay</button>
            </div>
          ` : ''}
        </div>
      ` : ''}

      ${erAct ? `
        <div class="vc-layer" style="background:var(--ice);border:1px solid #b7d7db">
          <label>${state.uiLang === 'zh' ? '互动操作' : 'Interactive Action'} ${erDone ? '· ✅' : ''}</label>
          <button class="mv-btn-primary sm" id="rcErAction" style="width:100%;margin-top:4px">${esc(erAct.actionLabel)}</button>
          <p class="sm ${erDone ? '' : 'hidden'}" id="rcErResult" style="margin-top:6px;color:var(--navy)">${esc(erAct.actionResult)}</p>
        </div>
      ` : ''}

      ${line ? `
        <div class="vc-layer">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <label style="margin:0">${state.uiLang === 'zh' ? '2 · 场景例句（点击整句按钮看翻译）' : '2 · Dialogue (Click any word!)'}</label>
            <button type="button" class="chip" id="rcShowWholeSent" style="font-size:11px;padding:2px 8px;white-space:nowrap;flex-shrink:0">译 整句</button>
          </div>
          ${currentSubHidden ? `<p class="sm muted"><em>${state.uiLang === 'zh' ? '字幕已隐藏 — 先盲听试试！' : 'Subtitles hidden — listen first!'}</em></p>` : `<p style="line-height:1.75">${tokenizeSentence(line)}</p>`}
          ${showZhAlways && item.tip ? `<p class="sm muted" style="margin-top:6px">${esc(item.tip)}</p>` : ''}
        </div>
      ` : ''}

      <div class="vc-layer">
        <label>${state.uiLang === 'zh' ? '3 · 发音与倍速' : '3 · Audio Controls'}</label>
        <div class="vc-actions" style="margin-top:4px">
          <button class="mv-btn-primary sm" id="rcPlay">🔊 朗读</button>
          <button class="mv-btn-secondary sm" id="rcSlow">0.75×</button>
          <button class="mv-btn-secondary sm" id="rcFast">1.15×</button>
        </div>
        <div class="vc-actions">
          <button class="mv-btn-ghost sm" id="rcToggleSub">${currentSubHidden ? t('showSub') : t('hideSub')}</button>
          <button class="mv-btn-ghost sm" id="rcToggleZh">${showZhAlways ? t('hideZh') : t('showZh')}</button>
        </div>
      </div>

      ${erAct ? `
        <div class="vc-layer">
          <label>${state.uiLang === 'zh' ? '4 · 开口表达与反馈（支持点词块拼句）' : '4 · Produce & Feedback'}</label>
          <p class="sm muted">${esc(erAct.producePrompt)}</p>
          ${(() => {
            const raw = String(erAct.produceModel || '').replace(/[“”"]/g, '').trim();
            const words = raw.split(/\s+/).filter(Boolean);
            const chunks = [];
            for (let i = 0; i < words.length; i += 2) chunks.push(words.slice(i, i + 2).join(' '));
            return chunks.length ? `<div class="chip-wrap" style="margin-top:6px" id="rcChunkBar">${chunks.map((c) => `<button type="button" class="chip" data-add-chunk="${esc(c)}">＋ ${esc(c)}</button>`).join('')}</div>` : '';
          })()}
          <input id="rcProduceInput" type="text" placeholder="${state.uiLang === 'zh' ? '点上方词块拼句，或直接输入英文...' : 'Tap chunks above or type your English line...'}" style="width:100%;margin-top:6px;padding:7px 9px;border:1px solid var(--border);border-radius:8px;font-size:12.5px" />
          <div class="vc-actions">
            <button class="mv-btn-primary sm" id="rcProduceCheck">${state.uiLang === 'zh' ? '检查表达' : 'Check Expression'}</button>
            <button class="mv-btn-ghost sm" id="rcSave">${saved ? '✓ ' + t('saved') : '＋ ' + t('save')}</button>
          </div>
          <div id="rcProduceFb" class="sm" style="margin-top:6px"></div>
        </div>
      ` : `
        <div class="vc-layer">
          <label>${state.uiLang === 'zh' ? '4 · 练习、跟读对比与收藏' : '4 · Practice, Shadow & Save'}</label>
          <div class="vc-actions" style="margin-top:4px;flex-wrap:wrap">
            <button class="mv-btn-ghost sm" id="rcSelfRec">🎤 ${state.uiLang === 'zh' ? '录自己跟读' : 'Record Me'}</button>
            <button class="mv-btn-ghost sm hidden" id="rcSelfPlay">▶ ${state.uiLang === 'zh' ? '听我的录音' : 'Play Mine'}</button>
            <button class="mv-btn-ghost sm" id="rcSave">${saved ? '✓ ' + t('saved') : '＋ ' + t('save')}</button>
            <button class="mv-btn-secondary sm" id="rcPractice">${state.uiLang === 'zh' ? '去病例练习 →' : 'Practice Case →'}</button>
          </div>
          <div id="rcRecNote" class="sm muted" style="margin-top:4px"></div>
        </div>
      `}
    `;

    document.getElementById('rcPlay').addEventListener('click', () => {
      if (!state.learnedVocab.includes(term)) state.learnedVocab.push(term);
      speak(line || term, 1.0, accent);
      if (window.MedVille3D && window.MedVille3D.playCharacterAnimation && item && item.id) {
        window.MedVille3D.playCharacterAnimation(item.id, 'Talk');
      }
    });
    document.getElementById('rcSlow').addEventListener('click', () => speak(line || term, 0.75, accent));
    // Phase B: Pure client-side MediaRecorder self-record & replay (zero upload, zero fake AI score)
    const recBtn = document.getElementById('rcSelfRec');
    const playMineBtn = document.getElementById('rcSelfPlay');
    const recNote = document.getElementById('rcRecNote');
    let localRec = null;
    let localRecChunks = [];
    let localRecUrl = null;
    recBtn?.addEventListener('click', async () => {
      if (localRec && localRec.state === 'recording') {
        localRec.stop();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
        if (recNote) recNote.textContent = state.uiLang === 'zh' ? '当前浏览器不支持录音对比，请使用新版 Chrome / Edge / Safari。' : 'Self-recording is unavailable in this browser.';
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        localRecChunks = [];
        localRec = new MediaRecorder(stream);
        localRec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) localRecChunks.push(ev.data); };
        localRec.onstop = () => {
          stream.getTracks().forEach((tr) => tr.stop());
          if (localRecUrl) URL.revokeObjectURL(localRecUrl);
          localRecUrl = URL.createObjectURL(new Blob(localRecChunks, { type: localRec.mimeType || 'audio/webm' }));
          playMineBtn?.classList.remove('hidden');
          if (recBtn) recBtn.textContent = state.uiLang === 'zh' ? '🎤 重新录音' : '🎤 Re-record';
          if (recNote) recNote.textContent = state.uiLang === 'zh' ? '已录制（仅存本机浏览器，未上传）：点击上方「听我的录音」对比原声' : 'Recorded locally (not uploaded). Compare with native audio.';
        };
        localRec.start();
        if (recBtn) recBtn.textContent = state.uiLang === 'zh' ? '⏹ 停止录音' : '⏹ Stop';
        if (recNote) recNote.textContent = state.uiLang === 'zh' ? '正在录音… 读完请点「停止录音」' : 'Recording… tap Stop when done.';
      } catch {
        if (recNote) recNote.textContent = state.uiLang === 'zh' ? '未取得麦克风权限，请在浏览器设置中允许后重试。' : 'Microphone permission denied.';
      }
    });
    playMineBtn?.addEventListener('click', () => {
      if (localRecUrl) new Audio(localRecUrl).play().catch(() => {});
    });
    document.getElementById('rcFast').addEventListener('click', () => speak(line || term, 1.15, accent));
    document.getElementById('rcToggleSub').addEventListener('click', () => { currentSubHidden = !currentSubHidden; renderObjectOrNpcCard(item); });
    document.getElementById('rcToggleZh').addEventListener('click', () => { currentZhShown = !showZhAlways; renderObjectOrNpcCard(item); });
    document.getElementById('rcSave').addEventListener('click', () => { toggleSaveVocab(term); renderObjectOrNpcCard(item); });
    const pb = document.getElementById('rcPractice');
    if (pb) pb.addEventListener('click', () => navigate('practice'));
    const actBtn = document.getElementById('rcErAction');
    if (actBtn) actBtn.addEventListener('click', () => {
      if (!state.erActionsDone.includes(item.id)) {
        state.erActionsDone.push(item.id);
        logLearningEvent('er_action_completed', item.id, 'world', 'completed');
        addXp(4, erAct.actionLabel);
      }
      const res = document.getElementById('rcErResult');
      if (res) res.classList.remove('hidden');
      speak(erAct.actionResult, 1.0);
    });
    body.querySelectorAll('[data-add-chunk]').forEach((cb) => {
      cb.addEventListener('click', () => {
        const inp = document.getElementById('rcProduceInput');
        if (!inp) return;
        inp.value = (inp.value.trim() ? inp.value.trim() + ' ' : '') + cb.dataset.addChunk;
        cb.classList.add('active');
        inp.focus();
      });
    });
    const wholeBtn = document.getElementById('rcShowWholeSent');
    if (wholeBtn) {
      wholeBtn.addEventListener('click', () => {
        const sentZh = (item.dialogue && item.dialogue.zh) || item.exampleZh || item.tip || item.zh || '';
        showZhGloss(item.en || item.label || 'Sentence', sentZh, line, sentZh);
      });
    }
    const chkBtn = document.getElementById('rcProduceCheck');
    if (chkBtn) chkBtn.addEventListener('click', () => {
      const val = (document.getElementById('rcProduceInput').value || '').trim().toLowerCase();
      const hits = erAct.produceKeywords.filter((k) => val.includes(k)).length;
      const fb = document.getElementById('rcProduceFb');
      if (!val) { fb.textContent = `Model: “${erAct.produceModel}”`; fb.style.color = 'var(--muted)'; return; }
      if (hits >= 2) {
        fb.style.color = 'var(--success)';
        fb.textContent = `✅ Clear! Model: “${erAct.produceModel}”`;
        if (!state.practicedVocab.includes(term)) {
          state.practicedVocab.push(term);
          logLearningEvent('expression_practiced', term, 'world', 'correct');
          addXp(5, 'Expression Practiced');
        }
      } else {
        fb.style.color = 'var(--warn)';
        fb.textContent = state.uiLang === 'zh' ? `💡 很棒的尝试！参考地道说法：“${erAct.produceModel}”` : `💡 Good try! Compare with model: “${erAct.produceModel}”`;
      }
    });

    // Phase 4 / 4B: Wire Multi-Department Clinical Encounter (ER, Lab, Pharmacy, Pediatrics)
    if (enc && encStage) {
      const targetNpcId = enc.npcId;
      const encPlay = document.getElementById('encPlayLine');
      if (encPlay) encPlay.addEventListener('click', () => speak(encStage.patientLine, 1.0, (targetNpcId === 'er-patient' && encStage.step === 5) ? 'en-US' : accent, true));
      const encSlow = document.getElementById('encSlowLine');
      if (encSlow) encSlow.addEventListener('click', () => speak(encStage.patientLine, 0.75, (targetNpcId === 'er-patient' && encStage.step === 5) ? 'en-US' : accent, true));
      const encNext = document.getElementById('encNextStage');
      if (encNext) encNext.addEventListener('click', () => {
        erEncStageIdx = Math.min(curEncIdx + 1, enc.stages.length - 1);
        erEncLastFeedback = null;
        renderObjectOrNpcCard(item);
      });
      body.querySelectorAll('[data-enc-dot]').forEach((b) => {
        b.addEventListener('click', () => {
          erEncStageIdx = parseInt(b.dataset.encDot, 10) || 0;
          erEncLastFeedback = null;
          renderObjectOrNpcCard(item);
        });
      });
      body.querySelectorAll('[data-enc-opt]').forEach((b) => {
        b.addEventListener('click', () => {
          const oi = parseInt(b.dataset.encOpt, 10);
          const opt = encStage.options[oi];
          if (!opt) return;
          erEncLastFeedback = { stageId: encStage.id, optIdx: oi, ok: opt.ok, fb: opt.fb };
          if (opt.ok) {
            if (!Array.isArray(state.erEncounterDone)) state.erEncounterDone = [];
            if (!Array.isArray(state.completedEncounters)) state.completedEncounters = [];
            const isNew = !state.completedEncounters.includes(encStage.id);
            if (!state.erEncounterDone.includes(encStage.id)) state.erEncounterDone.push(encStage.id);
            if (isNew) state.completedEncounters.push(encStage.id);
            logLearningEvent('er_encounter_step_completed', encStage.id, 'world', 'correct');
            awardOnce(`encounter:${encStage.id}`, 8, `Encounter: ${encStage.label}`);
            if (curEncIdx < enc.stages.length - 1) {
              setTimeout(() => {
                if (currentRightItem && currentRightItem.id === targetNpcId) {
                  erEncStageIdx = Math.min(curEncIdx + 1, enc.stages.length - 1);
                  erEncLastFeedback = null;
                  renderObjectOrNpcCard(item);
                }
              }, 900);
            }
          } else {
            logLearningEvent('er_encounter_step_attempted', encStage.id, 'world', 'retry');
          }
          renderObjectOrNpcCard(item);
        });
      });
      const goNext = document.getElementById('encGoNextRoom');
      if (goNext) goNext.addEventListener('click', () => {
        erEncStageIdx = 0;
        erEncLastFeedback = null;
        enterWorld(enc.nextRoom || 'lab');
      });
      const replay = document.getElementById('encReplay');
      if (replay) replay.addEventListener('click', () => {
        erEncStageIdx = 0;
        erEncLastFeedback = null;
        renderObjectOrNpcCard(item);
      });
    }
  }

  /* ==================== 2. LEARN (Clinical Rotations + Academy + 3D Anatomy Lab) ==================== */
  function getRotationStatus(rot) {
    const db = window.MEDVILLE_VOCAB_DB;
    const savedLower = new Set((state.savedVocab || []).map((w) => String(w).toLowerCase()));
    const learnedLower = new Set((state.learnedVocab || []).map((w) => String(w).toLowerCase()));
    const vocabDone = (rot.vocabIds || []).filter((vid) => {
      const e = db && db.byId[vid];
      return e && (savedLower.has(e.word.toLowerCase()) || learnedLower.has(e.word.toLowerCase()));
    }).length;
    const readingsDone = (rot.readingIds || []).filter((rid) => (state.readingsDone || []).includes(rid)).length;
    const commDone = (rot.commIds || []).filter((cid) => (state.completedCommunication || []).includes(cid) || (state.completedRolePlays || []).includes(cid)).length;
    const encWorld = window.MEDVILLE_WORLD || {};
    const encStages = [];
    (rot.encounterNpcIds || []).forEach((nid) => {
      const e = (encWorld.npcEncounters && encWorld.npcEncounters[nid]) || (encWorld.erEncounter && encWorld.erEncounter.npcId === nid ? encWorld.erEncounter : null);
      if (e && Array.isArray(e.stages)) encStages.push(...e.stages.map((s) => s.id));
    });
    const encDoneSet = new Set([...(state.completedEncounters || []), ...(state.erEncounterDone || [])]);
    const encDone = encStages.filter((id) => encDoneSet.has(id)).length;
    const totalChecks = (rot.vocabIds || []).length + (rot.readingIds || []).length + (rot.commIds || []).length + encStages.length;
    const doneChecks = vocabDone + readingsDone + commDone + encDone;
    const pct = totalChecks > 0 ? Math.round((doneChecks / totalChecks) * 100) : 0;
    return { vocabDone, vocabTotal: (rot.vocabIds || []).length, readingsDone, readingsTotal: (rot.readingIds || []).length, commDone, commTotal: (rot.commIds || []).length, encDone, encTotal: encStages.length, pct, doneChecks, totalChecks };
  }

  function renderRotationsInsideLearn() {
    const body = document.getElementById('learnBody');
    const rots = Array.isArray(window.MEDVILLE_ROTATIONS) ? window.MEDVILLE_ROTATIONS : [];
    const db = window.MEDVILLE_VOCAB_DB;
    body.innerHTML = `
      <div class="grid-2">
        ${rots.map((rot) => {
          const st = getRotationStatus(rot);
          const vChips = (rot.vocabIds || []).map((vid) => {
            const e = db && db.byId[vid];
            return e ? `<button class="chip" data-tok="${esc(e.word.toLowerCase())}">🔍 ${esc(e.word)}</button>` : '';
          }).filter(Boolean).join('');
          return `<div class="card" style="${rot.flagship ? 'border:1.5px solid var(--teal);' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div><span class="badge ${rot.flagship ? 'teal' : ''}">${esc(rot.code)}${rot.flagship ? ' · FLAGSHIP' : ''}</span></div>
              <span class="badge teal">${st.pct}% · ${st.doneChecks}/${st.totalChecks}</span>
            </div>
            <h3 style="color:var(--navy);margin-top:8px">${esc(rot.title)}${state.uiLang === 'zh' ? ' · ' + esc(rot.zh) : ''}</h3>
            <p class="sm muted" style="margin-top:4px">${esc(rot.notice)}</p>
            <div class="score-track" style="margin-top:8px"><div class="score-fill" style="width:${st.pct}%"></div></div>
            <div class="skill-box" style="margin-top:10px">
              <h4>Learning Objectives</h4>
              <ul class="sm" style="padding-left:16px;margin-top:4px;line-height:1.6">
                ${rot.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}
              </ul>
            </div>
            <div class="skill-box">
              <h4>Required Vocabulary (${st.vocabDone}/${st.vocabTotal})</h4>
              <div class="chip-wrap" style="margin-top:6px">${vChips}</div>
            </div>
            <div class="sm muted" style="margin-top:8px">
              📖 Reading: <strong>${st.readingsDone}/${st.readingsTotal}</strong> ·
              💬 Comm/RP: <strong>${st.commDone}/${st.commTotal}</strong> ·
              🩺 Encounters: <strong>${st.encDone}/${st.encTotal}</strong>
            </div>
            <div class="vc-actions" style="margin-top:10px;flex-wrap:wrap">
              <button class="mv-btn-primary sm" data-rot-scene="${esc(rot.scenes[0] || 'er')}" data-rot-id="${esc(rot.id)}">Enter 3D Scene →</button>
              <button class="mv-btn-secondary sm" data-rot-comm="${esc(rot.id)}">Role Play</button>
              <button class="mv-btn-ghost sm" data-rot-read="${esc(rot.id)}">Reading</button>
              <button class="mv-btn-ghost sm" data-rot-srs="${esc(rot.id)}">SRS Review</button>
            </div>
            <p class="sm muted" style="margin-top:8px;border-top:1px dashed var(--border);padding-top:6px"><strong>Debrief:</strong> ${esc(rot.debrief)}</p>
          </div>`;
        }).join('')}
      </div>
    `;
    body.querySelectorAll('[data-rot-scene]').forEach((b) => b.addEventListener('click', () => {
      const rid = b.dataset.rotId;
      if (!state.clinicalRotationProgress) state.clinicalRotationProgress = {};
      if (!state.clinicalRotationProgress[rid]) state.clinicalRotationProgress[rid] = { startedAt: new Date().toISOString(), completedSteps: [], currentStep: '3d-explore' };
      logLearningEvent('rotation_started', rid, 'learn', 'started');
      saveState();
      navigate('world', { room: b.dataset.rotScene });
    }));
    body.querySelectorAll('[data-rot-comm]').forEach((b) => b.addEventListener('click', () => navigate('practice', { sub: 'comm' })));
    body.querySelectorAll('[data-rot-read]').forEach((b) => b.addEventListener('click', () => navigate('library', { tab: 'reading' })));
    body.querySelectorAll('[data-rot-srs]').forEach((b) => b.addEventListener('click', () => navigate('progress')));
    body.querySelectorAll('[data-tok]').forEach((b) => b.addEventListener('click', () => openWordPopup(b.dataset.tok)));
  }

  function renderLearn() {
    const el = document.getElementById('view-learn');
    const tab = state.learnSubTab || 'academy';
    el.innerHTML = `
      <div class="mv-page">
        <div class="mv-page-head">
          <div>
            <div class="mv-kicker">${state.uiLang === 'zh' ? '系统医学英语课程' : 'SYSTEMATIC LEARNING'}</div>
            <h1>${state.uiLang === 'zh' ? '临床轮转、课程与 3D 解剖' : 'Rotations, Academy & Anatomy Lab'}</h1>
            <p>${state.uiLang === 'zh' ? `6 条临床轮转学习路径、${DATA.courses.length} 个系统课程单元与交互式分层人体解剖实验室。` : `6 guided clinical rotation paths, ${DATA.courses.length} systematic units, and an interactive layered 3D body atlas.`}</p>
          </div>
          <div class="tabs" style="border:none;margin:0;padding:0">
            <button class="tab-btn ${tab === 'rotations' ? 'active' : ''}" data-lsub="rotations">🩺 ${state.uiLang === 'zh' ? '临床轮转 (6)' : 'Clinical Rotations (6)'}</button>
            <button class="tab-btn ${tab === 'academy' ? 'active' : ''}" data-lsub="academy">${t('learnSubAcademy')}</button>
            <button class="tab-btn ${tab === 'anatomy' ? 'active' : ''}" data-lsub="anatomy">${t('learnSubAnatomy')}</button>
          </div>
        </div>
        <div id="learnBody"></div>
      </div>
    `;
    el.querySelectorAll('[data-lsub]').forEach((b) => {
      b.addEventListener('click', () => { state.learnSubTab = b.dataset.lsub; renderLearn(); });
    });
    if (tab === 'anatomy') renderAnatomyInsideLearn();
    else if (tab === 'rotations') renderRotationsInsideLearn();
    else renderAcademyInsideLearn();
  }

  function renderAcademyInsideLearn() {
    const body = document.getElementById('learnBody');
    const selected = DATA.courses.find((u) => u.id === state.selectedUnitId);
    if (selected) {
      const done = state.completedUnits.includes(selected.id);
      const quizOk = !!state.unitQuizPassed[selected.id];
      const draftVal = state.unitDrafts[selected.id] || '';
      body.innerHTML = `
        <div class="card">
          <div class="mv-page-head" style="margin-bottom:10px">
            <div>
              <button class="mv-btn-ghost sm" id="uBack">← ${state.uiLang === 'zh' ? `返回 ${DATA.courses.length} 单元` : 'All Units'}</button>
              <h2 style="color:var(--navy);margin-top:8px">${selected.code}: ${esc(selected.title)}</h2>
              <p class="muted sm">${state.langMode !== 'immersion' ? esc(selected.zh) + ' · ' : ''}${selected.level} · ${selected.minutes} min</p>
            </div>
            <div class="mv-head-actions">
              <button class="mv-btn-secondary sm" id="uScene">Open 3D Scene</button>
              <button class="mv-btn-primary sm" id="uDone" ${done || quizOk ? '' : 'title="Pass the Quick Check quiz first"'}>${done ? '✓ Completed' : (quizOk ? 'Complete Unit (+10 XP)' : '🔒 Pass Quiz First')}</button>
            </div>
          </div>
          <div class="grid-2">
            <div class="skill-box"><h4>Vocabulary</h4><div class="chip-wrap">${selected.vocab.map((w) => `<button class="chip" data-tok="${esc(w.toLowerCase())}">🔍 ${esc(w)}</button>`).join('')}</div></div>
            <div class="skill-box"><h4>${state.uiLang === 'zh' ? '听力训练 (Listening)' : 'Listening'}</h4><p>${tokenizeSentence(selected.listening)}</p><button class="mv-btn-primary sm" style="margin-top:6px" data-say="${esc(selected.listening)}">🔊 ${t('listen')}</button></div>
            <div class="skill-box"><h4>${state.uiLang === 'zh' ? '口语跟读 (Speaking)' : 'Speaking (Shadowing)'}</h4><p>${tokenizeSentence(selected.speaking)}</p><button class="mv-btn-secondary sm" style="margin-top:6px" data-say="${esc(selected.speaking)}">🔊 ${state.uiLang === 'zh' ? '听示范' : 'Model'}</button></div>
            <div class="skill-box"><h4>Reading</h4><p class="sm">${tokenizeSentence(selected.reading)}</p></div>
            <div class="skill-box">
              <h4>Writing (Saved Locally)</h4>
              <p class="sm">${esc(selected.writing)}</p>
              <textarea id="uWriteBox" rows="2" placeholder="Draft your clinical sentence here..." style="width:100%;margin-top:6px;padding:7px;border:1px solid var(--border);border-radius:8px">${esc(draftVal)}</textarea>
              <button class="mv-btn-ghost sm" id="uSaveDraft" style="margin-top:6px">Save Draft</button>
              <span class="sm muted" id="uDraftMsg" style="margin-left:8px">${draftVal ? '✓ Saved' : ''}</span>
            </div>
            <div class="skill-box"><h4>Quick Check ${quizOk ? '· ✅ Passed' : ''}</h4><p class="sm"><strong>${esc(selected.quiz.q)}</strong></p>${selected.quiz.opts.map((o, i) => `<button class="dlg-opt" data-uq="${i}">${esc(o)}</button>`).join('')}<div id="uqFb" class="sm" style="margin-top:6px"></div></div>
          </div>
        </div>
      `;
      document.getElementById('uBack').addEventListener('click', () => { state.selectedUnitId = null; renderAcademyInsideLearn(); });
      document.getElementById('uScene').addEventListener('click', () => navigate('world', { room: selected.scene }));
      document.getElementById('uSaveDraft').addEventListener('click', () => {
        const val = (document.getElementById('uWriteBox').value || '').trim();
        state.unitDrafts[selected.id] = val;
        saveState();
        document.getElementById('uDraftMsg').textContent = val ? '✓ Saved' : 'Empty';
        if (val) toast('Writing draft saved locally');
      });
      document.getElementById('uDone').addEventListener('click', () => {
        if (!state.unitQuizPassed[selected.id]) {
          toast('Please answer the Quick Check quiz correctly first.');
          return;
        }
        if (!state.completedUnits.includes(selected.id)) {
          state.completedUnits.push(selected.id);
          logLearningEvent('course_completed', selected.id, 'academy', 'completed');
          addXp(10, `Completed ${selected.code}`);
          renderAcademyInsideLearn();
        }
      });
      body.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.say)));
      body.querySelectorAll('[data-uq]').forEach((b) => b.addEventListener('click', () => {
        const ok = +b.dataset.uq === selected.quiz.ans;
        const fb = document.getElementById('uqFb');
        fb.style.color = ok ? 'var(--success)' : 'var(--danger)';
        fb.textContent = ok ? '✓ Correct! You can now mark this unit complete.' : 'Try another option.';
        if (ok) {
          state.unitQuizPassed[selected.id] = true;
          saveState();
          renderAcademyInsideLearn();
        }
      }));
      return;
    }

    body.innerHTML = `<div class="grid-3">${DATA.courses.map((u) => {
      const done = state.completedUnits.includes(u.id);
      return `<button class="card" style="text-align:left;${done ? 'border-color:var(--success)' : ''}" data-unit="${u.id}">
        <div style="display:flex;justify-content:space-between"><span class="mv-kicker">${u.code} · ${u.level}</span>${done ? '<span class="badge ok">✓</span>' : `<span class="muted sm">${u.minutes}m</span>`}</div>
        <h3 style="color:var(--navy);font-size:15.5px;margin-top:6px">${esc(u.title)}</h3>
        ${state.langMode !== 'immersion' ? `<p class="sm muted">${esc(u.zh)}</p>` : ''}
      </button>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-unit]').forEach((b) => b.addEventListener('click', () => { state.selectedUnitId = b.dataset.unit; renderAcademyInsideLearn(); }));
  }

  function renderAnatomyInsideLearn() {
    const body = document.getElementById('learnBody');
    body.innerHTML = `
      <div class="an-grid">
        <div class="card">
          <h3 style="color:var(--navy);font-size:15px">System Layers (7)</h3>
          <p class="sm muted" style="margin-top:2px">7 conceptual procedural layers</p>
          <div class="an-layer-list" id="anLayers"></div>
          <div class="mv-kicker" style="margin:14px 0 6px">ORGANS (7)</div>
          <div class="chip-wrap" id="anChips"></div>
          <button class="mv-btn-secondary sm" style="width:100%;margin-top:12px" id="anReset">Reset View</button>
          <button class="mv-btn-primary sm" style="width:100%;margin-top:8px" id="anQuizBtn">Anatomy Quiz (${DATA.anatomyQuiz.length})</button>
        </div>
        <div class="card an-stage">
          <div id="anatomy3d"></div>
          <div class="an-stage-tip">Drag to orbit · Scroll to zoom · Click organs</div>
        </div>
        <div class="card" id="anDetail"></div>
      </div>
      <div class="card hidden" id="anQuizBox" style="margin-top:16px"></div>
    `;
    const layers = document.getElementById('anLayers');
    layers.innerHTML = DATA.anatomySystems.map((s) => `<label class="an-layer-toggle"><span><span class="an-layer-dot" style="background:${s.color}"></span>${esc(s.name)}</span><input type="checkbox" checked data-layer="${s.id}" /></label>`).join('');
    layers.querySelectorAll('[data-layer]').forEach((cb) => cb.addEventListener('change', () => { if (window.Anatomy3D) window.Anatomy3D.setLayerVisible(cb.dataset.layer, cb.checked); }));

    const chips = document.getElementById('anChips');
    chips.innerHTML = Object.keys(DATA.organs).map((id) => `<button class="chip ${id === state.selectedOrganId ? 'active' : ''}" data-organ="${id}">${esc(DATA.organs[id].name)}</button>`).join('');
    chips.querySelectorAll('[data-organ]').forEach((b) => b.addEventListener('click', () => selectOrgan(b.dataset.organ)));

    document.getElementById('anReset').addEventListener('click', () => { if (window.Anatomy3D) window.Anatomy3D.resetCamera(); });
    document.getElementById('anQuizBtn').addEventListener('click', openAnatomyQuizInLearn);

    const container = document.getElementById('anatomy3d');
    setTimeout(() => {
      if (window.Anatomy3D && container) {
        window.Anatomy3D.init(container, selectOrgan);
        window.Anatomy3D.resize();
        window.Anatomy3D.focusOrgan(state.selectedOrganId);
      }
      renderOrganDetail(state.selectedOrganId);
    }, 50);
  }

  function selectOrgan(id) {
    state.selectedOrganId = id;
    if (!state.organsVisited.includes(id)) {
      state.organsVisited.push(id);
      addXp(3, `Explored ${DATA.organs[id].name}`);
    }
    if (window.Anatomy3D) window.Anatomy3D.focusOrgan(id);
    document.querySelectorAll('#anChips [data-organ]').forEach((b) => {
      b.classList.toggle('active', b.dataset.organ === id);
    });
    renderOrganDetail(id);
  }

  function openAnatomyQuizInLearn() {
    const box = document.getElementById('anQuizBox');
    if (!box) return;
    box.classList.remove('hidden');
    let idx = 0, correct = 0;
    const renderQ = () => {
      if (idx >= DATA.anatomyQuiz.length) {
        state.anatomyQuizBest = Math.max(state.anatomyQuizBest || 0, correct);
        logLearningEvent('anatomy_quiz_completed', 'anatomy_quiz', 'library', `${correct}/${DATA.anatomyQuiz.length}`);
        box.innerHTML = `<h3 style="color:var(--navy)">Anatomy Quiz Complete</h3><p class="sm" style="margin:6px 0">Score: <strong>${correct} / ${DATA.anatomyQuiz.length}</strong> (Best: ${state.anatomyQuizBest}/${DATA.anatomyQuiz.length})</p><button class="mv-btn-primary sm" id="aqClose">Close</button>`;
        if (correct > 0) addXp(correct * 3, 'Anatomy Quiz');
        document.getElementById('aqClose').addEventListener('click', () => box.classList.add('hidden'));
        return;
      }
      const q = DATA.anatomyQuiz[idx];
      box.innerHTML = `<div class="mv-kicker">ANATOMY QUIZ · ${idx + 1}/${DATA.anatomyQuiz.length}</div><h3 style="color:var(--navy);margin:6px 0">${esc(q.q)}</h3>${q.opts.map((o, i) => `<button class="dlg-opt" data-aq="${i}">${esc(o)}</button>`).join('')}<div id="aqFb" class="sm" style="margin-top:6px"></div>`;
      box.querySelectorAll('[data-aq]').forEach((b) => {
        b.addEventListener('click', () => {
          const ok = +b.dataset.aq === q.ans;
          if (ok) correct++;
          const fb = document.getElementById('aqFb');
          fb.style.color = ok ? 'var(--success)' : 'var(--danger)';
          fb.textContent = (ok ? '✓ Correct! ' : 'Not quite. ') + q.exp;
          setTimeout(() => { idx++; renderQ(); }, 1000);
        });
      });
    };
    renderQ();
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function renderOrganDetail(id) {
    const el = document.getElementById('anDetail');
    const o = DATA.organs[id] || DATA.organs.heart;
    if (!el) return;
    el.innerHTML = `
      <div class="mv-kicker">${esc(o.system)} SYSTEM</div>
      <h2 style="color:var(--navy);margin:2px 0">${esc(o.name)}${state.langMode !== 'immersion' ? ' · ' + esc(o.zh) : ''}</h2>
      <div class="sm muted">${esc(o.ipa)}</div>
      <div class="vc-actions" style="margin:8px 0">
        <button class="mv-btn-primary sm" id="anSay">🔊 ${t('listen')}</button>
        <button class="mv-btn-ghost sm" id="anSave">＋ ${t('save')}</button>
      </div>
      <p class="sm">${esc(o.definition)}</p>
      <div class="mv-kicker" style="margin-top:10px">SUBSTRUCTURES</div>
      ${o.structures.map((s) => `<div class="an-struct-item"><strong>${esc(s.name)}</strong>${state.langMode !== 'immersion' ? ` · <span class="sm muted">${esc(s.zh)}</span>` : ''}<p class="sm muted">${esc(s.note)}</p></div>`).join('')}
      <p class="sm muted" style="margin-top:10px"><em>Note: Conceptual procedural 3D model for language learning, not a clinical-grade atlas.</em></p>
    `;
    document.getElementById('anSay').addEventListener('click', () => speak(o.name));
    document.getElementById('anSave').addEventListener('click', () => toggleSaveVocab(o.name));
  }

  /* ==================== 3. PRACTICE (Honest Split: Guided Script + Real Voice Recognition) ==================== */
  function selectSimCase(caseId) {
    state.simCaseId = caseId;
    state.simStageIdx = 0;
    state.simChecklist = [];
    state.simDone = false;
    const c = DATA.simulations.find((s) => s.id === caseId) || DATA.simulations[0];
    state.simTranscript = [{ role: 'patient', text: c.stages[0].patient }];
  }

  function renderPractice() {
    const el = document.getElementById('view-practice');
    const c = DATA.simulations.find((s) => s.id === state.simCaseId) || DATA.simulations[0];
    if (!state.simTranscript.length) selectSimCase(c.id);
    const stage = c.stages[state.simStageIdx];
    const isVoice = state.practiceSubTab === 'voice';
    const isComm = state.practiceSubTab === 'comm';
    const isReg = state.practiceSubTab === 'register';
    const isSbar = state.practiceSubTab === 'sbar';

    el.innerHTML = `
      <div class="mv-page">
        <div class="mv-page-head">
          <div>
            <div class="mv-kicker">${state.uiLang === 'zh' ? '临床模拟练习' : 'HONEST CLINICAL PRACTICE'}</div>
            <h1>${state.uiLang === 'zh' ? '病例对话与口语练习' : 'Clinical & Speech Practice'}</h1>
            <p class="sm muted">${t('practiceNote')}</p>
          </div>
          <div class="tabs" style="border:none;margin:0;padding:0;flex-wrap:wrap">
            <button class="tab-btn ${!isVoice && !isComm && !isReg && !isSbar ? 'active' : ''}" data-psub="guided">${t('practiceGuided')}</button>
            <button class="tab-btn ${isVoice ? 'active' : ''}" data-psub="voice">${t('practiceVoice')}</button>
            <button class="tab-btn ${isComm ? 'active' : ''}" data-psub="comm">${state.uiLang === 'zh' ? '临床沟通 (8)' : 'Communication (8)'}</button>
            <button class="tab-btn ${isReg ? 'active' : ''}" data-psub="register">${state.uiLang === 'zh' ? '⇄ 口述↔病历 (15)' : 'Register Bridge (15)'}</button>
            <button class="tab-btn ${isSbar ? 'active' : ''}" data-psub="sbar">${state.uiLang === 'zh' ? '📝 SBAR 交班写作' : 'SBAR Writer'}</button>
          </div>
        </div>
        ${isComm ? renderCommScenarios() : isReg ? renderRegisterBridge() : isSbar ? renderSbarWriter() : `
        <div class="sim-layout">
          <div class="card">
            <div class="mv-kicker" style="margin-bottom:8px">${state.uiLang === 'zh' ? '固定教学病例' : 'FIXED CASES'}</div>
            ${DATA.simulations.map((s) => `
              <button class="vocab-mini" style="margin-bottom:7px;${s.id === c.id ? 'border-color:var(--teal);background:var(--ice)' : ''}" data-scase="${s.id}">
                <strong>${esc(s.code)} — ${esc(s.name)}</strong>
                <span>${esc(s.dept)} · ${esc(s.chiefComplaint)}</span>
              </button>
            `).join('')}
            <div style="border-top:1px solid var(--border);margin-top:10px;padding-top:10px">
              <div class="mv-kicker">${state.uiLang === 'zh' ? '固定病例信息' : 'CASE FACTS (FIXED)'}</div>
              <ul class="sm muted" style="margin:6px 0 0 16px">${c.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
              <button class="mv-btn-ghost sm" style="width:100%;margin-top:10px" id="pRestart">${state.uiLang === 'zh' ? '↺ 重新开始' : '↺ Restart'}</button>
            </div>
          </div>

          <div class="card">
            <div class="sim-stages">
              ${DATA.simStages.map((st, i) => `<span class="sim-stage-dot ${i < state.simStageIdx ? 'done' : i === state.simStageIdx && !state.simDone ? 'active' : ''}">${st.label}</span>`).join('')}
            </div>

            ${state.simDone ? `
              <div class="skill-box">
                <h4>Consultation Checklist Complete</h4>
                <p style="margin:6px 0"><strong>${esc(c.name)}</strong> — ${state.simChecklist.filter((x) => x.matched).length} / ${c.stages.length} stages used clear patient-friendly language.</p>
                <p class="sm muted">We do <strong>not</strong> show fabricated AI scores for pronunciation/grammar without a real speech evaluation server. Review each stage comparison below:</p>
                ${state.simChecklist.map((x, i) => `
                  <div class="an-struct-item">
                    <strong>Stage ${i + 1}: ${x.matched ? '✅ Clear' : '💡 Suggested upgrade'}</strong>
                    <p class="sm">You: “${esc(x.user)}”</p>
                    <p class="sm" style="color:var(--success)">Model: “${esc(x.model)}”</p>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div style="min-height:200px;margin-bottom:12px">
                ${state.simTranscript.map((m) => `
                  <div class="sim-bubble ${m.role}">
                    ${m.role === 'patient' ? `<strong>${esc(c.name)}:</strong> ${tokenizeSentence(m.text)} <button class="mv-btn-ghost sm" style="margin-left:6px;padding:1px 6px" data-psay="${esc(m.text)}">🔊</button>`
                      : m.role === 'coach' ? `<strong>${state.uiLang === 'zh' ? '反馈：' : 'Feedback:'}</strong> ${esc(m.text)}`
                      : `<strong>${state.uiLang === 'zh' ? '你：' : 'You:'}</strong> ${esc(m.text)}`}
                  </div>
                `).join('')}
              </div>
              <p class="sm" style="color:var(--teal-dark);font-weight:600;margin-bottom:6px">${state.uiLang === 'zh' ? '本步目标：' : 'Step goal: '}${esc(stage.prompt)}</p>

              ${!isVoice ? stage.options.map((opt, idx) => `<button class="dlg-opt" data-popt="${idx}">${esc(opt.text)}</button>`).join('') : `
                <div class="sim-input-row">
                  <button class="mv-btn-secondary sm mic-btn ${isRecording ? 'recording' : ''}" id="btnMic">${isRecording ? '⏹ Stop' : '🎤 Speak'}</button>
                  <input id="pFreeInput" type="text" placeholder="Speak with mic or type your English question..." />
                  <button class="mv-btn-primary sm" id="pFreeSend">Send</button>
                </div>
                <p class="sm muted" style="margin-top:6px">Model phrase hint: <button class="chip" id="pHint">${esc(stage.options[0].text)}</button></p>
              `}
            `}
          </div>
        </div>`}
      </div>
    `;

    el.querySelectorAll('[data-psub]').forEach((b) => b.addEventListener('click', () => { state.practiceSubTab = b.dataset.psub; renderPractice(); }));
    if (isComm) { bindCommEvents(el); return; }
    if (isReg) { bindRegisterBridgeEvents(el); return; }
    if (isSbar) { bindSbarWriterEvents(el); return; }
    el.querySelectorAll('[data-scase]').forEach((b) => b.addEventListener('click', () => { selectSimCase(b.dataset.scase); renderPractice(); }));
    document.getElementById('pRestart').addEventListener('click', () => { selectSimCase(c.id); renderPractice(); });
    el.querySelectorAll('[data-psay]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.psay)));
    el.querySelectorAll('[data-popt]').forEach((b) => {
      b.addEventListener('click', () => {
        const opt = stage.options[+b.dataset.popt];
        advancePractice(c, opt.text, opt.tag === 'best', opt.coach, stage.options[0].text);
      });
    });

    const sendBtn = document.getElementById('pFreeSend');
    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        const val = (document.getElementById('pFreeInput').value || '').trim();
        if (!val) return;
        const hits = stage.keywords.filter((k) => val.toLowerCase().includes(k)).length;
        const matched = hits >= 2;
        advancePractice(c, val, matched, matched ? 'Key concepts detected in your question.' : `Consider phrasing it like: “${stage.options[0].text}”`, stage.options[0].text);
      });
    }
    const hintBtn = document.getElementById('pHint');
    if (hintBtn) hintBtn.addEventListener('click', () => { const inp = document.getElementById('pFreeInput'); if (inp) inp.value = stage.options[0].text; });
    const micBtn = document.getElementById('btnMic');
    if (micBtn) micBtn.addEventListener('click', toggleSpeechRecognition);
  }

  const REGISTER_BRIDGE_ITEMS = [
    { id: 'rb1', dir: 'p2c', dept: '急诊科 ER', prompt: '“It feels like a heavy weight is sitting on my chest and I’m drenched in cold sweat.”', zh: '患者原话：“胸口像压了块重石头，直冒冷汗。”', opts: ['Substernal crushing chest pain with diaphoresis.', 'Mild upper abdominal burning after meals.', 'Localized sharp chest wall tenderness.'], ans: 0, note: '压榨性胸痛 = substernal crushing chest pain；大汗淋漓 = diaphoresis。' },
    { id: 'rb2', dir: 'p2c', dept: '心内科 Ward', prompt: '“I need to sleep propped up on three pillows or I feel like I can’t breathe.”', zh: '患者原话：“我必须垫三个枕头才能睡，否则喘不过气。”', opts: ['Orthopnea (three-pillow).', 'Postural dizziness upon standing.', 'Intermittent nocturnal cough.'], ans: 0, note: '端坐呼吸 = orthopnea；常提示心衰肺淤血。' },
    { id: 'rb3', dir: 'p2c', dept: '心内科 Ward', prompt: '“Both of my ankles are really puffy, and my finger leaves a dent when I press.”', zh: '患者原话：“两边脚踝肿得很厉害，按下去一个坑。”', opts: ['Bilateral pitting pedal edema.', 'Localized calf erythema.', 'Generalized urticaria.'], ans: 0, note: '双侧凹陷性水肿 = bilateral pitting edema。' },
    { id: 'rb4', dir: 'p2c', dept: '急诊科 ER', prompt: '“My heart feels like it’s racing and skipping beats.”', zh: '患者原话：“感觉心跳飞快，还老漏跳。”', opts: ['Palpitations.', 'Hemoptysis.', 'Dysphagia.'], ans: 0, note: '心悸 = palpitations。' },
    { id: 'rb5', dir: 'p2c', dept: '呼吸/急诊', prompt: '“I’m short of breath just walking to the bathroom.”', zh: '患者原话：“走去卫生间都气喘吁吁。”', opts: ['Exertional dyspnea.', 'Rest tremor.', 'Nocturia.'], ans: 0, note: '劳力性呼吸困难 = exertional dyspnea。' },
    { id: 'rb6', dir: 'p2c', dept: '消化科', prompt: '“My stool looked black and sticky like tar yesterday.”', zh: '患者原话：“昨天大便发黑发黏，像柏油一样。”', opts: ['Melena.', 'Hematochezia.', 'Steatorrhea.'], ans: 0, note: '黑便/柏油便 = melena（提示上消化道出血可能）。' },
    { id: 'rb7', dir: 'p2c', dept: '呼吸科', prompt: '“I coughed up bright red blood this morning.”', zh: '患者原话：“今天早上咳出鲜红色血痰。”', opts: ['Hemoptysis.', 'Hematemesis.', 'Epistaxis.'], ans: 0, note: '咯血 = hemoptysis；呕血 = hematemesis；鼻出血 = epistaxis。' },
    { id: 'rb8', dir: 'p2c', dept: '急诊/神经', prompt: '“Everything went dark and I passed out for a few seconds.”', zh: '患者原话：“眼前一黑，昏过去了几秒钟。”', opts: ['Brief episode of syncope.', 'Persistent vertigo.', 'Generalized tonic seizure.'], ans: 0, note: '晕厥 = syncope。' },
    { id: 'rb9', dir: 'c2p', dept: '药房 Pharmacy', prompt: 'Chart note: “Take furosemide 40 mg PO once daily.”', zh: '如何用大白话向患者解释？', opts: ['Take one water pill by mouth every morning to help clear extra fluid.', 'Take this pill under your tongue only when chest pain starts.', 'Take this antibiotic until the fever stops.'], ans: 0, note: 'furosemide 利尿药常向患者通俗解释为 water pill（排水药）。' },
    { id: 'rb10', dir: 'c2p', dept: '药房 Pharmacy', prompt: 'Chart note: “Hold warfarin if active bleeding or INR > 4.0.”', zh: '如何向患者解释红旗征？', opts: ['This blood thinner stops clots, so call us right away for unusual bleeding or dark stools.', 'This pill lowers your blood pressure immediately.', 'Stop taking it whenever you feel slightly tired.'], ans: 0, note: 'anticoagulant = blood thinner；务必交代异常出血警示。' },
    { id: 'rb11', dir: 'c2p', dept: '检验科 Lab', prompt: 'Chart note: “Mild leukocytosis; rule out bacterial pneumonia.”', zh: '如何向患者解释化验单？', opts: ['Your white blood cells are slightly high, so we want to check for a lung infection.', 'Your red blood cells are very low and you need a transfusion today.', 'Your heart enzyme is dangerously high.'], ans: 0, note: 'leukocytosis = white blood cells slightly high（通俗解释降低焦虑）。' },
    { id: 'rb12', dir: 'c2p', dept: '儿科 Pediatrics', prompt: 'Chart note: “Assess for signs of dehydration and poor PO intake.”', zh: '如何询问家长？', opts: ['How many wet diapers has your baby had, and is she drinking fluids well?', 'Has your child had a high-sensitivity troponin test?', 'Does your child have bilateral pitting edema?'], ans: 0, note: '评估婴幼儿脱水，用 wet diapers（尿湿尿布数）最直观。' },
    { id: 'rb13', dir: 'c2p', dept: '妇产科 OB/GYN', prompt: 'Chart note: “Return immediately for rupture of membranes or decreased fetal movement.”', zh: '如何向孕妇交代即刻就诊指征？', opts: ['Come right back if your water breaks or if you notice the baby moving less.', 'Come back only if you develop a mild headache next month.', 'Wait at home for 48 hours after bleeding starts.'], ans: 0, note: 'ROM = water breaks（破水）；decreased fetal movement = baby moving less。' },
    { id: 'rb14', dir: 'c2p', dept: '手术室 OR', prompt: 'Chart note: “NPO after midnight prior to general anesthesia.”', zh: '如何术前向患者交代禁食禁饮？', opts: ['Please do not eat or drink anything after midnight so your stomach is empty for anesthesia.', 'Only avoid spicy foods before surgery.', 'Drink plenty of milk right before coming in.'], ans: 0, note: 'NPO = do not eat or drink anything（务必确保患者真听懂）。' },
    { id: 'rb15', dir: 'p2c', dept: '皮肤/过敏', prompt: '“Raised, itchy red welts popped up all over my arms right after taking the pill.”', zh: '患者原话：“吃药后胳膊上马上起了一片发痒的红包。”', opts: ['Acute urticaria following medication exposure.', 'Chronic atopic dermatitis.', 'Stage II pressure ulcer.'], ans: 0, note: '风团/荨麻疹 = hives（口语）↔ urticaria（病历）。' }
  ];
  const regBridgePicked = {};

  function renderRegisterBridge() {
    const isZh = state.uiLang === 'zh';
    const solved = REGISTER_BRIDGE_ITEMS.filter((x) => regBridgePicked[x.id] === x.ans).length;
    return `
      <div class="card" style="margin-bottom:14px">
        <div class="mv-kicker">${isZh ? '语域转换训练 · REGISTER BRIDGE' : 'REGISTER BRIDGE'}</div>
        <h2 style="color:var(--navy);margin:4px 0">${isZh ? '听懂患者大白话 ↔ 写出规范病历词' : 'Plain Language ↔ Clinical Charting'}</h2>
        <p class="sm muted">${isZh ? `共 ${REGISTER_BRIDGE_ITEMS.length} 组高频急诊/内科/药房/儿科/妇产对照 · 当前本次已答对 ${solved}/${REGISTER_BRIDGE_ITEMS.length} 题` : `${REGISTER_BRIDGE_ITEMS.length} bidirectional pairs · ${solved} solved this session`}</p>
      </div>
      <div class="grid-2">
        ${REGISTER_BRIDGE_ITEMS.map((item) => {
          const pick = regBridgePicked[item.id];
          const isP2C = item.dir === 'p2c';
          return `<div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
              <span class="badge ${isP2C ? 'teal' : 'amber'}">${isP2C ? (isZh ? '患者口述 → 病历专业' : 'Patient → Chart') : (isZh ? '病历医嘱 → 通俗解释' : 'Chart → Patient')}</span>
              <span class="sm muted">${esc(item.dept)}</span>
            </div>
            <p style="font-size:13.5px;font-weight:600;color:var(--navy);line-height:1.5">${esc(item.prompt)}</p>
            <p class="sm muted" style="margin:4px 0 8px">${esc(item.zh)} <button class="mv-btn-ghost sm" style="padding:1px 6px" data-rb-say="${esc(item.prompt.replace(/^[“"]|[”"]$/g,''))}">🔊</button></p>
            ${item.opts.map((opt, idx) => {
              const cls = pick === undefined ? '' : (idx === item.ans ? 'correct' : (idx === pick ? 'wrong' : ''));
              return `<button class="enc-opt ${cls}" data-rb-id="${item.id}" data-rb-idx="${idx}">${esc(opt)}</button>`;
            }).join('')}
            ${pick !== undefined ? `<p class="sm" style="margin-top:8px;color:${pick === item.ans ? 'var(--success)' : '#9a3412'}">${pick === item.ans ? '✅ ' : '💡 '}${esc(item.note)}</p>` : ''}
          </div>`;
        }).join('')}
      </div>
    `;
  }

  function bindRegisterBridgeEvents(el) {
    el.querySelectorAll('[data-rb-say]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.rbSay, 1.0)));
    el.querySelectorAll('[data-rb-id]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.rbId;
      const idx = parseInt(b.dataset.rbIdx, 10);
      const item = REGISTER_BRIDGE_ITEMS.find((x) => x.id === id);
      if (!item) return;
      regBridgePicked[id] = idx;
      if (idx === item.ans) awardOnce(`register:${id}`, 5, `Register Bridge: ${item.dept}`);
      renderPractice();
    }));
  }

  let sbarChecked = false;
  function renderSbarWriter() {
    const isZh = state.uiLang === 'zh';
    if (!state.sbarDraft || typeof state.sbarDraft !== 'object') {
      state.sbarDraft = { s: '', b: '', a: '', r: '' };
    }
    const d = state.sbarDraft;
    const slots = [
      { k: 's', label: 'S · Situation（当前情况）', ph: 'Who & main problem: e.g., This is Dr. Lin calling about Mr. Chen in ER Bay 3, who presents with acute chest pain.', chips: ['This is calling about', 'presents with', 'acute chest pain', 'ER Bay 3'] },
      { k: 'b', label: 'B · Background（病史与过敏）', ph: 'History & allergies: e.g., 62-year-old male with hypertension, known penicillin allergy, onset 45 minutes ago.', chips: ['hypertension', 'allergy to penicillin', 'no known drug allergies', 'onset 45 minutes ago'] },
      { k: 'a', label: 'A · Assessment（生命体征与评估）', ph: 'Vitals & impression: e.g., HR 98, BP 148/92, SpO2 94% on room air. Concerned for possible ACS.', chips: ['HR 98, BP 148/92', 'SpO2 94%', 'alert and oriented', 'rule out ACS'] },
      { k: 'r', label: 'R · Recommendation（明确建议与复述）', ph: 'Action request: e.g., I recommend an urgent ECG, troponin lab, and bedside review within 10 minutes. Can you read back?', chips: ['recommend an urgent ECG', 'draw troponin', 'bedside review', 'please read back'] }
    ];
    const checks = [
      { ok: /mr\.?\s*chen|patient|bay|year-old|calling|presents with|chest pain|short/i.test(d.s), text: isZh ? 'S：说明患者身份/位置与主诉' : 'S: Patient identity/location & chief complaint' },
      { ok: /allerg|penicillin|nkda|hypertens|history|onset|ago|takes|meds/i.test(d.b), text: isZh ? 'B：交代过敏史、既往史或发病时间' : 'B: Allergy, history or onset time' },
      { ok: /hr|bp|spo2|temp|vitals|alert|acs|concern|rule out|\d{2,3}\/\d{2,3}/i.test(d.a), text: isZh ? 'A：包含生命体征或初步临床判断' : 'A: Vital signs or clinical impression' },
      { ok: /recommend|ecg|troponin|review|come|order|oxygen|read back|repeat/i.test(d.r), text: isZh ? 'R：给出可执行建议或闭环复述请求' : 'R: Actionable request or read-back' }
    ];
    const passCount = checks.filter((c) => c.ok).length;
    const fullText = [d.s, d.b, d.a, d.r].filter(Boolean).join(' ');
    return `
      <div class="card" style="margin-bottom:14px">
        <div class="mv-kicker">${isZh ? '结构化临床写作 · SBAR CHECKLIST' : 'STRUCTURED HANDOVER WRITER'}</div>
        <h2 style="color:var(--navy);margin:4px 0">${isZh ? 'SBAR 交班写作槽位与要素自检器' : 'SBAR Handover Slots & Checklist'}</h2>
        <p class="sm muted">${isZh ? '不再面对空白文本框：点击推荐临床搭配词块一键插入。自检器基于关键词核对四要素（非 AI 评分），草稿自动保存本机。' : 'Tap clinical phrase chips to build your SBAR note. Keyword checklist only (no fake AI score). Drafts auto-save locally.'}</p>
      </div>
      <div class="grid-2">
        <div class="card">
          ${slots.map((sl) => `
            <div style="margin-bottom:12px">
              <label style="display:block;font-weight:700;font-size:12.5px;color:var(--navy);margin-bottom:4px">${esc(sl.label)}</label>
              <div class="chip-wrap" style="margin-bottom:5px">${sl.chips.map((ch) => `<button type="button" class="chip" data-sbar-chip="${sl.k}" data-sbar-txt="${esc(ch)}">＋ ${esc(ch)}</button>`).join('')}</div>
              <textarea id="sbar_${sl.k}" rows="2" placeholder="${esc(sl.ph)}" style="width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:12.5px;background:var(--surface);color:var(--text)">${esc(d[sl.k] || '')}</textarea>
            </div>
          `).join('')}
          <div class="vc-actions" style="flex-wrap:wrap">
            <button class="mv-btn-primary sm" id="sbarCheckBtn">✅ ${isZh ? '检查四要素' : 'Check 4 Elements'}</button>
            <button class="mv-btn-secondary sm" id="sbarReadBtn">🔊 ${isZh ? '朗读全文' : 'Read Note'}</button>
            <button class="mv-btn-ghost sm" id="sbarFillModel">${isZh ? '填入范文参考' : 'Load Model'}</button>
            <button class="mv-btn-ghost sm" id="sbarClearBtn">${isZh ? '清空' : 'Clear'}</button>
          </div>
        </div>
        <div class="card">
          <div class="mv-kicker" style="margin-bottom:8px">${isZh ? '结构完整性自检' : 'CHECKLIST RESULT'} (${passCount}/4)</div>
          ${checks.map((c) => `<div class="an-struct-item" style="border-left:3px solid ${c.ok ? 'var(--success)' : 'var(--border)'}"><strong>${c.ok ? '✅' : '⬜'} ${esc(c.text)}</strong></div>`).join('')}
          ${sbarChecked ? `<p class="sm" style="margin-top:10px;color:${passCount === 4 ? 'var(--success)' : '#9a3412'}">${passCount === 4 ? (isZh ? '🎉 四要素齐全！一份清晰安全的 SBAR 交班已完成。' : '🎉 All 4 SBAR elements present!') : (isZh ? '💡 还有缺项，试试点左侧推荐词块补全后再检查。' : '💡 Missing element(s) — tap chips to complete.')}</p>` : ''}
          ${fullText ? `<div class="skill-box" style="margin-top:12px"><h4>${isZh ? '实时预览' : 'Preview'}</h4><p class="sm" style="line-height:1.55">${esc(fullText)}</p></div>` : ''}
        </div>
      </div>
    `;
  }

  function bindSbarWriterEvents(el) {
    ['s', 'b', 'a', 'r'].forEach((k) => {
      document.getElementById(`sbar_${k}`)?.addEventListener('input', (e) => {
        if (!state.sbarDraft) state.sbarDraft = { s: '', b: '', a: '', r: '' };
        state.sbarDraft[k] = e.target.value;
        saveState();
      });
    });
    el.querySelectorAll('[data-sbar-chip]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.sbarChip;
      const txt = b.dataset.sbarTxt;
      if (!state.sbarDraft) state.sbarDraft = { s: '', b: '', a: '', r: '' };
      state.sbarDraft[k] = (state.sbarDraft[k] ? state.sbarDraft[k].trim() + ' ' : '') + txt;
      saveState();
      renderPractice();
    }));
    document.getElementById('sbarCheckBtn')?.addEventListener('click', () => {
      sbarChecked = true;
      const d = state.sbarDraft || { s: '', b: '', a: '', r: '' };
      const allOk =
        /mr\.?\s*chen|patient|bay|year-old|calling|presents with|chest pain|short/i.test(d.s) &&
        /allerg|penicillin|nkda|hypertens|history|onset|ago|takes|meds/i.test(d.b) &&
        /hr|bp|spo2|temp|vitals|alert|acs|concern|rule out|\d{2,3}\/\d{2,3}/i.test(d.a) &&
        /recommend|ecg|troponin|review|come|order|oxygen|read back|repeat/i.test(d.r);
      if (allOk) awardOnce('sbar:checklist_pass', 10, 'Completed SBAR Handover Checklist');
      renderPractice();
    });
    document.getElementById('sbarReadBtn')?.addEventListener('click', () => {
      const d = state.sbarDraft || { s: '', b: '', a: '', r: '' };
      const full = [d.s, d.b, d.a, d.r].filter(Boolean).join('. ');
      if (full) speak(full, 1.0);
    });
    document.getElementById('sbarFillModel')?.addEventListener('click', () => {
      state.sbarDraft = {
        s: 'This is Dr. Lin calling about Mr. Chen in ER Bay 3, who presents with acute chest pain.',
        b: 'He is a 62-year-old male with hypertension and a known allergy to penicillin; onset 45 minutes ago.',
        a: 'Vitals are HR 98, BP 148/92, SpO2 94%. He is alert and oriented, and I am concerned to rule out ACS.',
        r: 'I recommend an urgent ECG, draw troponin, and bedside review within 10 minutes. Could you please read back?'
      };
      sbarChecked = true;
      saveState();
      renderPractice();
    });
    document.getElementById('sbarClearBtn')?.addEventListener('click', () => {
      state.sbarDraft = { s: '', b: '', a: '', r: '' };
      sbarChecked = false;
      saveState();
      renderPractice();
    });
  }

  function renderCommScenarios() {
    const list = Array.isArray(window.MEDVILLE_COMM_SCENARIOS) ? window.MEDVILLE_COMM_SCENARIOS : [];
    const npcProfiles = (window.MEDVILLE_WORLD && window.MEDVILLE_WORLD.npcProfiles) || {};
    return `<div class="grid-2">${list.map((sc) => {
      const npc = npcProfiles[sc.npcId];
      const rp = sc.roleplay;
      const chips = (sc.keyVocabIds || []).map((vid) => {
        const ve = window.MEDVILLE_VOCAB_DB && window.MEDVILLE_VOCAB_DB.byId[vid];
        return ve ? `<button class="chip" data-tok="${esc(ve.word.toLowerCase())}">🔍 ${esc(ve.word)}</button>` : '';
      }).filter(Boolean).join('');
      return `<div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <span class="badge teal">${esc(sc.scene.toUpperCase())}</span>
            ${npc ? `<span class="badge" style="background:var(--ice);color:var(--navy)">👤 ${esc(npc.name)} · ${npc.accent === 'en-GB' ? 'UK' : 'US'}</span>` : ''}
          </div>
          <button class="mv-btn-ghost sm" data-comm-scene="${esc(sc.scene)}">Visit 3D Scene</button>
        </div>
        <h3 style="color:var(--navy);margin-top:8px">${esc(sc.title)}${state.langMode !== 'immersion' ? ' · ' + esc(sc.zh) : ''}</h3>
        <p class="sm muted" style="margin-top:4px">${esc(sc.goal)}</p>
        ${chips ? `<div class="chip-wrap" style="margin-top:8px">${chips}</div>` : ''}
        <div class="skill-box">
          <h4>Dialogue Learning</h4>
          ${sc.dialogue.map((d) => `<p class="sm" style="margin-top:4px"><strong>${esc(d.sp)}:</strong> ${tokenizeSentence(d.en)} <button class="mv-btn-ghost sm" style="padding:1px 6px" data-csay="${esc(d.en)}" data-cacc="${esc(npc ? npc.accent : '')}">🔊</button>${state.langMode !== 'immersion' ? `<br><span class="muted">${esc(d.zh)}</span>` : ''}</p>`).join('')}
        </div>
        ${rp ? `
          <div class="skill-box" style="background:linear-gradient(180deg,#eef7f8 0%,#f9fcfc 100%);border:1px solid #b7d7db">
            <h4>🎭 NPC Role Play (Interactive)</h4>
            <p class="sm" style="margin-top:4px;background:#fff;padding:7px 9px;border-radius:8px;border:1px solid #d5e8ea">
              <strong>${esc(npc ? npc.name : 'NPC')}:</strong> ${tokenizeSentence(rp.npcPrompt)}
              <button class="mv-btn-ghost sm" style="padding:1px 6px" data-csay="${esc(rp.npcPrompt)}" data-cacc="${esc(npc ? npc.accent : '')}">🔊</button>
            </p>
            <p class="sm muted" style="margin-top:5px"><strong>Your task:</strong> ${esc(rp.task)}</p>
            <textarea id="rp-in-${sc.id}" rows="2" placeholder="Type your English clinical reply here..." style="width:100%;margin-top:5px;padding:7px 9px;border:1px solid var(--border);border-radius:8px;font-size:12.5px;font-family:inherit;resize:vertical"></textarea>
            <div class="vc-actions" style="margin-top:5px">
              <button class="mv-btn-primary sm" data-rp-check="${sc.id}">${state.uiLang === 'zh' ? '检查关键要点' : 'Check Key Concepts'}</button>
              <button class="mv-btn-ghost sm" data-csay="${esc(rp.modelReply)}" data-cacc="${esc(npc ? npc.accent : '')}">🔊 ${state.uiLang === 'zh' ? '听参考回答' : 'Model Answer'}</button>
            </div>
            <div id="rp-fb-${sc.id}" class="sm" style="margin-top:6px"></div>
          </div>
        ` : ''}
        <div class="skill-box">
          <h4>Clinical Response</h4>
          <p class="sm"><strong>${esc(sc.practice.prompt)}</strong></p>
          ${sc.practice.opts.map((o, i) => `<button class="dlg-opt" data-cq="${sc.id}" data-ci="${i}" data-ca="${sc.practice.ans}" data-cexp="${esc(sc.practice.exp)}">${esc(o)}</button>`).join('')}
          <div id="cfb-${sc.id}" class="sm" style="margin-top:6px"></div>
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  function bindCommEvents(el) {
    const list = Array.isArray(window.MEDVILLE_COMM_SCENARIOS) ? window.MEDVILLE_COMM_SCENARIOS : [];
    const npcProfiles = (window.MEDVILLE_WORLD && window.MEDVILLE_WORLD.npcProfiles) || {};
    el.querySelectorAll('[data-comm-scene]').forEach((b) => b.addEventListener('click', () => navigate('world', { room: b.dataset.commScene })));
    el.querySelectorAll('[data-csay]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.csay, 1.0, b.dataset.cacc || null)));
    el.querySelectorAll('[data-rp-check]').forEach((b) => b.addEventListener('click', () => {
      const sc = list.find((x) => x.id === b.dataset.rpCheck);
      if (!sc || !sc.roleplay) return;
      const rp = sc.roleplay;
      const npc = npcProfiles[sc.npcId];
      const inp = document.getElementById(`rp-in-${sc.id}`);
      const fb = document.getElementById(`rp-fb-${sc.id}`);
      const val = ((inp && inp.value) || '').trim().toLowerCase();
      if (!val) {
        fb.style.color = 'var(--muted)';
        fb.innerHTML = `💡 Model reply: “${esc(rp.modelReply)}”`;
        return;
      }
      const matched = rp.keywords.filter((k) => val.includes(k));
      const missing = rp.keywords.filter((k) => !val.includes(k));
      const ok = matched.length >= 2;
      fb.style.color = ok ? 'var(--success)' : '#9a3412';
      fb.innerHTML = `
        <div><strong>${ok ? '✅ Clear clinical reply!' : '💡 Good try — add a few key concepts:'}</strong>
          <span class="muted"> (matched ${matched.length}/${rp.keywords.length} target concepts — honest keyword check, not AI scoring)</span>
        </div>
        ${matched.length ? `<div class="sm" style="margin-top:3px">✓ Covered: ${matched.map((k) => `<span class="badge" style="background:#dcfce7;color:#14532d;margin-right:3px">${esc(k)}</span>`).join('')}</div>` : ''}
        ${!ok && missing.length ? `<div class="sm" style="margin-top:3px">Try including: ${missing.slice(0, 4).map((k) => `<span class="badge" style="background:#ffedd5;color:#9a3412;margin-right:3px">${esc(k)}</span>`).join('')}</div>` : ''}
        ${ok ? `<div style="margin-top:6px;padding:7px 9px;background:#fff;border-radius:8px;border:1px solid #bbf7d0;color:var(--navy)"><strong>${esc(npc ? npc.name : 'NPC')}:</strong> ${esc(rp.npcFollowup)}</div>` : ''}
        <div class="muted" style="margin-top:4px">Model: “${esc(rp.modelReply)}”</div>
      `;
      if (ok) {
        if (!Array.isArray(state.completedRolePlays)) state.completedRolePlays = [];
        if (!state.completedRolePlays.includes(sc.id)) state.completedRolePlays.push(sc.id);
        logLearningEvent('communication_roleplay_completed', sc.id, 'practice', 'correct');
        awardOnce(`roleplay:${sc.id}`, 5, `Role Play: ${sc.title}`);
      } else {
        logLearningEvent('communication_attempted', sc.id, 'practice', 'retry');
        saveState();
      }
    }));
    el.querySelectorAll('[data-cq]').forEach((b) => b.addEventListener('click', () => {
      const ok = +b.dataset.ci === +b.dataset.ca;
      const fb = document.getElementById(`cfb-${b.dataset.cq}`);
      fb.style.color = ok ? 'var(--success)' : 'var(--danger)';
      fb.textContent = (ok ? '✓ Correct! ' : 'Not quite. ') + (b.dataset.cexp || '');
      if (ok) {
        if (!Array.isArray(state.completedCommunication)) state.completedCommunication = [];
        if (!state.completedCommunication.includes(b.dataset.cq)) state.completedCommunication.push(b.dataset.cq);
        logLearningEvent('communication_practiced', b.dataset.cq, 'practice', 'correct');
        awardOnce(`comm:${b.dataset.cq}`, 4, 'Communication Practice');
      } else {
        logLearningEvent('communication_attempted', b.dataset.cq, 'practice', 'retry');
        saveState();
      }
    }));
  }

  function toggleSpeechRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast('SpeechRecognition is not supported in this browser — type your response instead.'); return; }
    if (isRecording && activeRecognition) { activeRecognition.stop(); isRecording = false; renderPractice(); return; }
    const rec = new SR();
    rec.lang = state.accent === 'UK' ? 'en-GB' : 'en-US';
    rec.interimResults = false;
    activeRecognition = rec;
    isRecording = true;
    renderPractice();
    rec.onresult = (ev) => {
      const text = ev.results[0][0].transcript;
      const inp = document.getElementById('pFreeInput');
      if (inp) inp.value = text;
      toast('Voice captured! Click Send to check concepts.');
    };
    rec.onerror = () => toast('Microphone error — check browser permission.');
    rec.onend = () => { isRecording = false; activeRecognition = null; const btn = document.getElementById('btnMic'); if (btn) { btn.classList.remove('recording'); btn.textContent = '🎤 Speak'; } };
    rec.start();
  }

  function advancePractice(c, userText, matched, coach, modelText) {
    state.simTranscript.push({ role: 'user', text: userText });
    state.simTranscript.push({ role: 'coach', text: coach });
    state.simChecklist.push({ user: userText, matched, model: modelText });
    state.simStageIdx++;
    if (state.simStageIdx >= c.stages.length) {
      state.simDone = true;
      const clearedCount = state.simChecklist.filter((x) => x.matched).length;
      state.practiceHistory.unshift({
        caseName: `${c.code} — ${c.name}`,
        date: new Date().toLocaleDateString(),
        cleared: clearedCount,
        total: c.stages.length
      });
      logLearningEvent('clinical_simulation_completed', c.id, 'practice', `${clearedCount}/${c.stages.length}`);
      addXp(20, 'Completed Practice Case');
    } else {
      const next = c.stages[state.simStageIdx].patient;
      state.simTranscript.push({ role: 'patient', text: next });
      speak(next);
    }
    renderPractice();
  }

  /* ==================== 4. LIBRARY (Unified Searchable Reference) ==================== */
  function renderLibrary() {
    const el = document.getElementById('view-library');
    const isZh = state.uiLang === 'zh';
    const tabs = [
      ['dictionary', isZh ? '医学词典' : 'Dictionary'],
      ['roots', isZh ? '词根词缀' : 'Word Roots'],
      ['expressions', isZh ? '常用表达' : 'Phrasebook'],
      ['grammar', isZh ? '医学语法' : 'Grammar'],
      ['abbreviations', isZh ? '缩写规范' : 'Abbreviations'],
      ['cases', isZh ? '病例库 (10)' : 'Cases (10)'],
      ['reading', isZh ? '分级阅读' : 'Reading Room']
    ];
    let body = '';
    if (state.libraryTab === 'dictionary') {
      const q = state.dictQuery.toLowerCase().trim();
      const sourceEntries = (window.MEDVILLE_VOCAB_DB && Array.isArray(window.MEDVILLE_VOCAB_DB.entries))
        ? window.MEDVILLE_VOCAB_DB.entries.map((e) => ({
            word: e.word,
            ipa: e.pronunciation ? e.pronunciation.us : '',
            pos: e.pos,
            level: e.cefr || 'B1',
            specialty: (e.category || []).join(', '),
            uk: e.pronunciation ? e.pronunciation.ukSpelling : e.word,
            us: e.pronunciation ? e.pronunciation.usSpelling : e.word,
            zh: e.meanings && e.meanings[0] ? e.meanings[0].chinese : '',
            definition: e.meanings && e.meanings[0] ? e.meanings[0].definition : '',
            root: (e.wordParts || []).map((p) => `${p.part}${p.meaning ? ' (' + p.meaning + ')' : ''}`).join(' + '),
            collocations: e.collocations || [],
            example: e.examples && e.examples[0] ? e.examples[0].sentence : '',
            exampleZh: e.examples && e.examples[0] ? e.examples[0].translation : '',
            related: e.relatedLabels || [],
            synonyms: e.synonyms || [],
            polysemy: e.polysemy || null,
            source: Array.isArray(e.source) ? e.source : [],
            reviewStatus: e.reviewStatus || 'draft',
            scene: (e.links && e.links.scenes && e.links.scenes[0]) ? e.links.scenes[0] : 'er'
          }))
        : DATA.vocabulary;
      const sourcedTotal = sourceEntries.filter((v) => Array.isArray(v.source) && v.source.length > 0).length;
      const list = sourceEntries.filter((v) => {
        if (state.dictOnlySourced && !(Array.isArray(v.source) && v.source.length > 0)) return false;
        return !q || [v.word, v.zh, v.definition, v.root, v.specialty, v.uk, v.us, (v.collocations || []).join(' '), (v.synonyms || []).join(' '), (v.related || []).join(' ')].join(' ').toLowerCase().includes(q);
      });
      body = `
        <div class="search-bar"><input id="dictSearch" value="${esc(state.dictQuery)}" placeholder="Search ${sourceEntries.length} terms: English, 中文, root, UK/US spelling, synonym, category..." /></div>
        <div class="dict-filter-bar">
          <div class="dict-filter-pills">
            <button class="dict-filter-pill ${!state.dictOnlySourced ? 'active' : ''}" id="dictFilterAll">${state.uiLang === 'zh' ? '全部词条' : 'All'} (${sourceEntries.length})</button>
            <button class="dict-filter-pill ${state.dictOnlySourced ? 'active' : ''}" id="dictFilterSourced">✓ ${state.uiLang === 'zh' ? '已核验权威来源' : 'Verified Sources'} (${sourcedTotal})</button>
          </div>
          <p class="sm muted" style="margin:0">${state.uiLang === 'zh' ? '当前显示' : 'Showing'} <strong>${list.length}</strong> / ${sourceEntries.length}</p>
        </div>
        <div class="grid-2">${list.map((v) => {
          const saved = state.savedVocab.includes(v.word);
          return `<div class="card">
            <div style="display:flex;justify-content:space-between;gap:8px"><h3 style="color:var(--navy)">${esc(v.word)}</h3><span class="badge teal">${v.level}</span></div>
            <div class="sm muted">${esc(v.ipa)} · ${esc(v.pos)} · ${esc(v.specialty)}${v.uk !== v.us ? ` · UK: ${esc(v.uk)} / US: ${esc(v.us)}` : ''}</div>
            <p style="margin-top:6px;font-size:13.5px"><strong>${esc(v.zh)}</strong></p>
            <p class="sm muted">${esc(v.definition)}</p>
            ${v.root ? `<p class="sm" style="margin-top:5px"><strong>Formation:</strong> ${esc(v.root)}</p>` : ''}
            ${v.collocations && v.collocations.length ? `<div class="chip-wrap" style="margin-top:6px">${v.collocations.slice(0, 4).map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>` : ''}
            ${v.example ? `<p class="sm" style="margin-top:6px;color:var(--navy)"><em>“${esc(v.example)}”</em>${state.langMode !== 'immersion' && v.exampleZh ? `<br><span class="muted">${esc(v.exampleZh)}</span>` : ''}</p>` : ''}
            ${v.related && v.related.length ? `<p class="sm muted" style="margin-top:4px"><strong>Related:</strong> ${v.related.map(esc).join(' · ')}</p>` : ''}
            ${v.polysemy ? `<div class="skill-box"><h4>Polysemy</h4>${v.polysemy.slice(0, 3).map((p) => `<p class="sm"><strong>${esc(p.ctx)}:</strong> ${esc(p.meaning)}</p>`).join('')}</div>` : ''}
            ${Array.isArray(v.source) && v.source.length ? `
              <div class="ev-box">
                <div class="ev-head">
                  <span class="ev-badge">✓ ${state.uiLang === 'zh' ? '循证来源已核验 · 草稿待医师终审' : 'Source Verified · Draft'}</span>
                  ${v.source[0].verifiedDate ? `<span class="ev-date">HTTP 200 · ${esc(v.source[0].verifiedDate)}</span>` : ''}
                </div>
                <div class="ev-links">
                  ${v.source.map((ref) => `<a class="ev-link" href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">↗ ${esc(ref.institution)} · ${esc(ref.title)}</a>`).join('')}
                </div>
              </div>` : ''}
            <div class="vc-actions">
              <button class="mv-btn-primary sm" data-say="${esc(v.word)}">🔊 ${t('listen')}</button>
              <button class="mv-btn-ghost sm" data-save="${esc(v.word)}">${saved ? '✓ ' + t('saved') : '＋ ' + t('save')}</button>
              <button class="mv-btn-secondary sm" data-cscene="${v.scene && v.scene.includes('Pharmacy') ? 'pharmacy' : v.scene && v.scene.includes('Ward') ? 'ward' : v.scene && v.scene.includes('Lab') ? 'lab' : 'er'}">Open Scene</button>
            </div>
          </div>`;
        }).join('')}</div>
        <div class="card" style="margin-top:18px;overflow-x:auto"><h3 style="color:var(--navy);margin-bottom:8px">UK vs US Medical Terms</h3>
          <table class="mv-table"><thead><tr><th>UK</th><th>US</th><th>中文</th></tr></thead><tbody>${DATA.ukUsDiffs.map((d) => `<tr><td>${esc(d.uk)}</td><td>${esc(d.us)}</td><td>${esc(d.zh)}</td></tr>`).join('')}</tbody></table>
        </div>
      `;
    } else if (state.libraryTab === 'roots') {
      const rData = window.MEDVILLE_ROOTS_DATA;
      const roots = rData ? rData.roots : DATA.wordParts;
      const exercises = rData ? rData.exercises : [];
      const rp = state.rootProgress || {};
      body = `
        <div class="card" style="margin-bottom:16px">
          <div class="mv-kicker">WORD ROOTS LAB · 词根拼装工坊</div>
          <h3 style="color:var(--navy);margin:2px 0 8px">🧩 点选前缀/词根 + 后缀，实时拼出医学单词！</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
            <div>
              <div class="sm muted" style="margin-bottom:4px">1. 选择前缀 / 词根</div>
              <div class="chip-wrap" id="rootLabPrefixes">
                ${[['hyper-','高/过度'],['hypo-','低/不足'],['brady-','慢'],['tachy-','快'],['dys-','困难/异常'],['nephr/o','肾'],['cardi/o','心'],['hepat/o','肝']].map(([p, zh]) => `<button class="chip ${p === (window._rlPre || 'hyper-') ? 'active' : ''}" data-rl-pre="${p}">${p} <small>(${zh})</small></button>`).join('')}
              </div>
            </div>
            <div>
              <div class="sm muted" style="margin-bottom:4px">2. 选择后缀</div>
              <div class="chip-wrap" id="rootLabSuffixes">
                ${[['-tension','张力/血压'],['-glycemia','血糖'],['-cardia','心率/心'],['-pnea','呼吸'],['-logy','学科'],['-ectomy','切除术'],['-itis','炎症'],['-pathy','病变']].map(([s, zh]) => `<button class="chip ${s === (window._rlSuf || '-tension') ? 'active' : ''}" data-rl-suf="${s}">${s} <small>(${zh})</small></button>`).join('')}
              </div>
            </div>
          </div>
          <div id="rootLabResult" class="findit-target" style="margin-top:12px"></div>
        </div>
        <div class="card" style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <div class="mv-kicker">INTERACTIVE WORD FORMATION</div>
              <h3 style="color:var(--navy)">4 Practice Modes (Recognition · Decomposition · Prediction · Formation)</h3>
            </div>
            <button class="mv-btn-primary sm" id="btnStartRootQuiz">Start Roots Practice (${exercises.length})</button>
          </div>
          <div id="rootQuizBox" class="hidden" style="margin-top:12px"></div>
        </div>
        <div class="grid-2">${roots.map((wp) => {
          const st = wp.id ? rp[wp.id] : null;
          const exList = wp.examples || wp.words || [];
          return `<div class="card" style="border-top:4px solid ${wp.color}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <h3 style="color:var(--navy)">${esc(wp.part)}</h3>
              <span class="badge ${st === 'mastered' ? 'ok' : st ? 'teal' : ''}">${esc(st ? st.toUpperCase() : (wp.kind || wp.type || 'root'))}</span>
            </div>
            <p class="sm" style="margin-top:4px"><strong>${esc(wp.meaning)}${wp.zh ? ' · ' + esc(wp.zh) : ''}</strong></p>
            ${wp.origin ? `<p class="sm muted" style="margin-top:2px">Origin: ${esc(wp.origin)}</p>` : ''}
            ${wp.explanation ? `<p class="sm muted" style="margin-top:4px">${esc(wp.explanation)}</p>` : ''}
            <div class="chip-wrap" style="margin-top:8px">${exList.map((w) => {
              const clean = w.split(' (')[0];
              return `<button class="chip" data-tok="${esc(clean.toLowerCase())}">🔍 ${esc(w)}</button>`;
            }).join('')}</div>
            ${wp.id ? `<div class="vc-actions" style="margin-top:8px">
              <button class="mv-btn-ghost sm" data-root-learn="${esc(wp.id)}">${st === 'learned' || st === 'mastered' ? '✓ Learned' : 'Mark Learned (+2 XP)'}</button>
            </div>` : ''}
          </div>`;
        }).join('')}</div>
      `;
    } else if (state.libraryTab === 'expressions') {
      body = `<div class="grid-2">${DATA.expressions.map((cat) => `<div class="card"><h3 style="color:var(--navy);margin-bottom:8px">${esc(cat.cat)}</h3>${cat.items.map((it) => `<div class="skill-box"><div style="display:flex;justify-content:space-between;gap:8px"><div><p>${tokenizeSentence(it.en)}</p><p class="sm muted">${esc(it.zh)}</p></div><button class="mv-btn-ghost sm" data-say="${esc(it.en)}">🔊</button></div></div>`).join('')}</div>`).join('')}</div>`;
    } else if (state.libraryTab === 'grammar') {
      body = `<div class="grid-2">${DATA.grammar.map((g) => `<div class="card"><span class="badge teal">${esc(g.tense)}</span><h3 style="color:var(--navy);margin-top:6px">${esc(g.use)}</h3><p class="sm" style="color:var(--success);margin-top:6px">✓ ${esc(g.ex)}</p><p class="sm" style="color:var(--danger);text-decoration:line-through">✗ ${esc(g.wrong)}</p><p class="sm muted" style="margin-top:6px">${esc(g.tip)}</p></div>`).join('')}</div>`;
    } else if (state.libraryTab === 'abbreviations') {
      const f = state.abbrFilter || 'ALL';
      const rows = DATA.abbreviations.filter((a) => {
        const isHigh = a.note.includes('⚠️');
        return f === 'ALL' || (f === 'HIGH' && isHigh) || (f === 'COMMON' && !isHigh);
      });
      body = `
        <div class="chip-wrap" style="margin-bottom:12px">
          ${[['ALL', 'All'], ['COMMON', 'Common'], ['HIGH', '⚠️ High-Risk (Do Not Use)']].map(([k, lbl]) => `<button class="chip ${f === k ? 'active' : ''}" data-af="${k}">${lbl}</button>`).join('')}
        </div>
        <div class="card" style="overflow-x:auto"><table class="mv-table"><thead><tr><th>Abbr</th><th>Full</th><th>中文</th><th>Context / Safety</th></tr></thead><tbody>${rows.map((a) => `<tr><td><strong>${esc(a.abbr)}</strong></td><td>${esc(a.full)}</td><td>${esc(a.zh)}</td><td class="sm muted">${esc(a.note)}</td></tr>`).join('')}</tbody></table></div>`;
    } else if (state.libraryTab === 'cases') {
      body = `<div class="grid-2">${DATA.cases.map((cs) => `<div class="card"><span class="badge teal">${esc(cs.dept)}</span><h3 style="color:var(--navy);margin-top:6px">${esc(cs.title)} · ${esc(cs.zh)}</h3><p class="sm muted">${esc(cs.complaint)}</p><div class="vc-actions"><button class="mv-btn-secondary sm" data-cscene="${cs.scene}">Visit 3D Scene</button>${cs.sim ? `<button class="mv-btn-primary sm" data-csim="${cs.sim}">Practice</button>` : ''}</div></div>`).join('')}</div>`;
    } else {
      const f = state.readingFilter || 'all';
      const graded = Array.isArray(window.MEDVILLE_READINGS) ? window.MEDVILLE_READINGS : [];
      const classic = (DATA.readings || []).map((r) => Object.assign({}, r, { level: 'classic', minutes: 3, translation: r.zh, keyVocabIds: [], exp: '' }));
      const allReads = [...graded, ...classic];
      const shown = f === 'all' ? allReads : allReads.filter((r) => r.level === f);
      body = `
        <div class="chip-wrap" style="margin-bottom:12px">
          ${[['all', `All (${allReads.length})`], ['beginner', 'Beginner (4)'], ['intermediate', 'Intermediate (4)'], ['advanced', 'Advanced (4)'], ['classic', `Classic (${classic.length})`]].map(([k, lbl]) => `<button class="chip ${f === k ? 'active' : ''}" data-rf="${k}">${lbl}</button>`).join('')}
        </div>
        ${shown.map((r) => {
          const done = state.readingsDone.includes(r.id);
          const vocabChips = (r.keyVocabIds || []).map((vid) => {
            const ve = window.MEDVILLE_VOCAB_DB && window.MEDVILLE_VOCAB_DB.byId[vid];
            return ve ? `<button class="chip" data-tok="${esc(ve.word.toLowerCase())}">🔍 ${esc(ve.word)}</button>` : '';
          }).filter(Boolean).join('');
          return `<div class="card" style="margin-bottom:14px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="mv-kicker">${esc((r.section || r.level).toUpperCase())} · ${r.minutes || 3} min${done ? ' · ✅ Completed' : ''}</div>
              <span class="badge ${done ? 'ok' : 'teal'}">${esc(r.level)}</span>
            </div>
            <h3 style="color:var(--navy);margin:4px 0">${esc(r.title)}${state.langMode !== 'immersion' && r.zh ? ' · ' + esc(r.zh) : ''}</h3>
            <p class="sm muted">${esc(r.source || '')}</p>
            <p style="line-height:1.75;margin-top:8px">${tokenizeSentence(r.text)}</p>
            ${state.langMode !== 'immersion' && r.translation ? `<p class="sm muted" style="margin-top:8px;padding:8px 10px;background:var(--gray-bg);border-radius:8px">${esc(r.translation)}</p>` : ''}
            ${vocabChips ? `<div class="skill-box"><h4>Reading Vocabulary Extraction</h4><div class="chip-wrap">${vocabChips}</div></div>` : ''}
            ${r.sentenceNote ? `<p class="sm muted" style="margin-top:8px"><strong>Sentence Tip:</strong> ${esc(r.sentenceNote)}</p>` : ''}
            <div class="vc-actions"><button class="mv-btn-primary sm" data-say="${esc(r.text)}">🔊 ${t('listen')}</button><button class="mv-btn-ghost sm" data-say="${esc(r.text)}" data-slow="1">0.75×</button></div>
            <div class="skill-box">
              <h4>Comprehension Check</h4>
              <p class="sm"><strong>${esc(r.q)}</strong></p>
              ${r.opts.map((o, i) => `<button class="dlg-opt" data-rq="${r.id}" data-ri="${i}" data-ra="${r.ans}" data-rexp="${esc(r.exp || '')}">${esc(o)}</button>`).join('')}
              <div id="rfb-${r.id}" class="sm" style="margin-top:6px">${done ? '<span style="color:var(--success)">✓ Completed</span>' : ''}</div>
            </div>
          </div>`;
        }).join('')}
      `;
    }

    el.innerHTML = `<div class="mv-page"><div class="mv-page-head"><div><div class="mv-kicker">${state.uiLang === 'zh' ? '统一医学知识库' : 'UNIFIED REFERENCE'}</div><h1>${state.uiLang === 'zh' ? '医学词库与文献' : 'Medical Library'}</h1></div></div><div class="tabs">${tabs.map(([id, lbl]) => `<button class="tab-btn ${state.libraryTab === id ? 'active' : ''}" data-ltab="${id}">${lbl}</button>`).join('')}</div>${body}</div>`;

    el.querySelectorAll('[data-ltab]').forEach((b) => b.addEventListener('click', () => { state.libraryTab = b.dataset.ltab; renderLibrary(); }));
    el.querySelectorAll('[data-af]').forEach((b) => b.addEventListener('click', () => { state.abbrFilter = b.dataset.af; renderLibrary(); }));
    el.querySelectorAll('[data-rf]').forEach((b) => b.addEventListener('click', () => { state.readingFilter = b.dataset.rf; renderLibrary(); }));
    // Interactive Word Roots Lab event wiring
    const rlRes = document.getElementById('rootLabResult');
    if (rlRes) {
      const combos = {
        'hyper-+-tension': { word: 'Hypertension', zh: '高血压', desc: 'hyper-(高) + -tension(张力/血压)' },
        'hypo-+-tension': { word: 'Hypotension', zh: '低血压', desc: 'hypo-(低) + -tension(张力/血压)' },
        'hyper-+-glycemia': { word: 'Hyperglycemia', zh: '高血糖', desc: 'hyper-(高) + -glycemia(血糖)' },
        'hypo-+-glycemia': { word: 'Hypoglycemia', zh: '低血糖', desc: 'hypo-(低) + -glycemia(血糖)' },
        'brady-+-cardia': { word: 'Bradycardia', zh: '心动过缓', desc: 'brady-(慢) + -cardia(心)' },
        'tachy-+-cardia': { word: 'Tachycardia', zh: '心动过速', desc: 'tachy-(快) + -cardia(心)' },
        'dys-+-pnea': { word: 'Dyspnea', zh: '呼吸困难', desc: 'dys-(困难) + -pnea(呼吸)' },
        'tachy-+-pnea': { word: 'Tachypnea', zh: '呼吸急促', desc: 'tachy-(快) + -pnea(呼吸)' },
        'nephr/o+-logy': { word: 'Nephrology', zh: '肾脏病学', desc: 'nephr/o(肾) + -logy(学科)' },
        'nephr/o+-ectomy': { word: 'Nephrectomy', zh: '肾切除术', desc: 'nephr/o(肾) + -ectomy(切除)' },
        'nephr/o+-pathy': { word: 'Nephropathy', zh: '肾病', desc: 'nephr/o(肾) + -pathy(病变)' },
        'cardi/o+-logy': { word: 'Cardiology', zh: '心脏病学', desc: 'cardi/o(心) + -logy(学科)' },
        'cardi/o+-pathy': { word: 'Cardiomyopathy', zh: '心肌病变', desc: 'cardi/o(心) + -pathy(病变)' },
        'hepat/o+-itis': { word: 'Hepatitis', zh: '肝炎', desc: 'hepat/o(肝) + -itis(炎症)' },
        'hepat/o+-logy': { word: 'Hepatology', zh: '肝病学', desc: 'hepat/o(肝) + -logy(学科)' }
      };
      const updateRl = () => {
        const pre = window._rlPre || 'hyper-';
        const suf = window._rlSuf || '-tension';
        const hit = combos[`${pre}+${suf}`];
        if (hit) {
          rlRes.innerHTML = `<div style="font-size:18px;font-weight:800;color:var(--navy)">✅ ${hit.word} · ${hit.zh}</div>
            <div class="sm muted" style="margin:4px 0 8px">${hit.desc}</div>
            <div class="vc-actions" style="justify-content:center">
              <button class="mv-btn-primary sm" id="rlSpeak">🔊 朗读</button>
              <button class="mv-btn-secondary sm" id="rlSave">＋ 加入复习</button>
            </div>`;
          document.getElementById('rlSpeak')?.addEventListener('click', () => speak(hit.word, 1.0));
          document.getElementById('rlSave')?.addEventListener('click', () => { toggleSaveVocab(hit.word.toLowerCase()); toast(`已加入复习：${hit.word}`); });
        } else {
          rlRes.innerHTML = `<div class="sm muted">🧩 <strong>${pre}</strong> + <strong>${suf}</strong> 暂无常见标准医学组合 — 试试 <code>hyper- + -tension</code>、<code>tachy- + -cardia</code>、<code>nephr/o + -ectomy</code> 或 <code>hepat/o + -itis</code>！</div>`;
        }
      };
      el.querySelectorAll('[data-rl-pre]').forEach((b) => b.addEventListener('click', () => {
        window._rlPre = b.dataset.rlPre;
        el.querySelectorAll('[data-rl-pre]').forEach((x) => x.classList.toggle('active', x === b));
        updateRl();
      }));
      el.querySelectorAll('[data-rl-suf]').forEach((b) => b.addEventListener('click', () => {
        window._rlSuf = b.dataset.rlSuf;
        el.querySelectorAll('[data-rl-suf]').forEach((x) => x.classList.toggle('active', x === b));
        updateRl();
      }));
      updateRl();
    }

    el.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.say, b.dataset.slow ? 0.75 : 1.0)));
    el.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', () => { toggleSaveVocab(b.dataset.save); renderLibrary(); }));
    el.querySelectorAll('[data-cscene]').forEach((b) => b.addEventListener('click', () => navigate('world', { room: b.dataset.cscene })));
    el.querySelectorAll('[data-csim]').forEach((b) => b.addEventListener('click', () => navigate('practice', { simId: b.dataset.csim })));
    el.querySelectorAll('[data-rq]').forEach((b) => b.addEventListener('click', () => {
      const ok = +b.dataset.ri === +b.dataset.ra;
      const fb = document.getElementById(`rfb-${b.dataset.rq}`);
      fb.style.color = ok ? 'var(--success)' : 'var(--danger)';
      fb.textContent = (ok ? '✓ Correct! ' : 'Try again. ') + (b.dataset.rexp || '');
      if (ok && !state.readingsDone.includes(b.dataset.rq)) {
        state.readingsDone.push(b.dataset.rq);
        logLearningEvent('reading_completed', b.dataset.rq, 'library', 'correct');
        addXp(10, 'Reading Completed');
      }
    }));
    el.querySelectorAll('[data-root-learn]').forEach((b) => b.addEventListener('click', () => {
      const rid = b.dataset.rootLearn;
      if (!state.rootProgress) state.rootProgress = {};
      if (!state.rootProgress[rid]) {
        state.rootProgress[rid] = 'learned';
        logLearningEvent('root_learned', rid, 'library', 'learned');
        addXp(2, 'Root Learned');
      }
      renderLibrary();
    }));
    const rqBtn = document.getElementById('btnStartRootQuiz');
    if (rqBtn && window.MEDVILLE_ROOTS_DATA) {
      rqBtn.addEventListener('click', () => {
        const box = document.getElementById('rootQuizBox');
        const list = window.MEDVILLE_ROOTS_DATA.exercises;
        let idx = 0, score = 0;
        box.classList.remove('hidden');
        const renderQ = () => {
          if (idx >= list.length) {
            box.innerHTML = `<div class="skill-box"><h4>Roots Practice Complete</h4><p class="sm">Score: <strong>${score} / ${list.length}</strong></p><button class="mv-btn-primary sm" style="margin-top:6px" id="rqClose">Close</button></div>`;
            document.getElementById('rqClose').addEventListener('click', () => { box.classList.add('hidden'); renderLibrary(); });
            return;
          }
          const q = list[idx];
          box.innerHTML = `<div class="skill-box"><div class="mv-kicker">${esc(q.modeLabel)} · ${idx + 1}/${list.length}</div><p class="sm" style="margin:6px 0"><strong>${esc(q.q)}</strong></p>${q.opts.map((o, i) => `<button class="dlg-opt" data-rootq="${i}">${esc(o)}</button>`).join('')}<div id="rootQfb" class="sm" style="margin-top:6px"></div></div>`;
          box.querySelectorAll('[data-rootq]').forEach((ob) => ob.addEventListener('click', () => {
            const ok = +ob.dataset.rootq === q.ans;
            if (!state.rootProgress) state.rootProgress = {};
            if (ok) {
              score++;
              state.rootProgress[q.rootId] = 'mastered';
              logLearningEvent('root_mastered', q.rootId, 'library', 'correct');
            } else {
              if (state.rootProgress[q.rootId] !== 'mastered') state.rootProgress[q.rootId] = 'practiced';
              logLearningEvent('root_practiced', q.rootId, 'library', 'retry');
            }
            saveState();
            const fb = document.getElementById('rootQfb');
            fb.style.color = ok ? 'var(--success)' : 'var(--danger)';
            fb.textContent = (ok ? '✓ Correct! ' : 'Not quite. ') + q.exp;
            setTimeout(() => { idx++; renderQ(); }, 1050);
          }));
        };
        renderQ();
      });
    }
    const ds = document.getElementById('dictSearch');
    if (ds) ds.addEventListener('input', () => { state.dictQuery = ds.value; renderLibrary(); const n = document.getElementById('dictSearch'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } });
    document.getElementById('dictFilterAll')?.addEventListener('click', () => { state.dictOnlySourced = false; renderLibrary(); });
    document.getElementById('dictFilterSourced')?.addEventListener('click', () => { state.dictOnlySourced = true; renderLibrary(); });
  }

  /* ==================== 5. PROGRESS (Clean Real Data + Real Timer + SM-2 SRS) ==================== */
  function renderProgress() {
    const el = document.getElementById('view-progress');
    const mins = Math.floor(state.activeSeconds / 60);
    const secs = state.activeSeconds % 60;
    const sMins = Math.floor(liveSessionSeconds / 60);
    const sSecs = liveSessionSeconds % 60;
    const pct = Math.min(100, Math.round((mins / 20) * 100));
    const dueWords = state.savedVocab.filter((w) => !state.srsData[w] || (state.srsData[w].nextDue || 0) <= Date.now());
    const dueCount = dueWords.length;
    const queue = srsShowAll ? state.savedVocab : dueWords;
    const currentWord = queue.length ? queue[srsIdx % queue.length] : null;
    const curSrs = currentWord ? (state.srsData[currentWord] || { intervalDays: 0, ease: 2.5, reps: 0 }) : null;
    const cardData = currentWord ? resolveVocabEntry(currentWord) : null;
    const mastery = getVocabMasteryCounts();
    const activityDays = getRecentActivityDays(7);
    const maxDay = Math.max(1, ...activityDays.map((d) => d.count));
    const streak = getStreakDays();
    const nextUnit = DATA.courses.find((u) => !state.completedUnits.includes(u.id)) || DATA.courses[0];
    const recentEvents = (state.learningEvents || []).slice(-6).reverse();
    const cStats = (window.MEDVILLE_LINKER && window.MEDVILLE_LINKER.getContentStats) ? window.MEDVILLE_LINKER.getContentStats(state) : null;

    el.innerHTML = `
      <div class="mv-page">
        <div class="mv-page-head">
          <div>
            <div class="mv-kicker">${state.uiLang === 'zh' ? '真实学习数据' : 'REAL LEARNING DATA'}</div>
            <h1>${state.uiLang === 'zh' ? '学习进度与复习' : 'My Progress & Review'}</h1>
            <p class="sm muted">${state.uiLang === 'zh' ? '所有数据来自你的真实操作，无预设演示记录。' : 'All stats reflect your actual session—zero pre-seeded demo data.'}</p>
          </div>
          <div class="mv-head-actions">
            <button class="mv-btn-secondary sm" id="btnExport">Export JSON</button>
            <button class="mv-btn-secondary sm" id="btnImport">Import JSON</button>
            <input type="file" id="importFileInput" accept=".json,application/json" class="hidden" />
            <button class="mv-btn-ghost sm" id="btnReset">Reset</button>
          </div>
        </div>

        <div class="grid-3" style="margin-bottom:16px">
          <div class="card"><div class="mv-kicker">${t('realStudyTime')}</div><h2 id="liveStudyTime" style="color:var(--navy);margin:6px 0">${mins}m ${secs}s</h2><p class="sm muted"><span id="liveTimerStatus">Active learning</span> · <span id="liveSessionTime">Session: ${sMins}m ${sSecs}s</span></p><div class="score-track" style="margin-top:6px"><div class="score-fill" style="width:${pct}%"></div></div></div>
          <div class="card"><div class="mv-kicker">${state.uiLang === 'zh' ? '连续学习与事件' : 'STREAK & EVENTS'}</div><h2 style="color:var(--navy);margin:6px 0">${streak}d · ${(state.learningEvents || []).length}</h2><p class="sm muted">Units: ${state.completedUnits.length}/${DATA.courses.length} · Anatomy Quiz Best: ${state.anatomyQuizBest || 0}/${DATA.anatomyQuiz.length}</p></div>
          <div class="card"><div class="mv-kicker">${state.uiLang === 'zh' ? '词汇掌握分布' : 'VOCABULARY MASTERY'}</div><p class="sm" style="margin-top:8px;color:var(--navy)"><strong>${mastery.New}</strong> New · <strong>${mastery.Learning}</strong> Learning<br><strong>${mastery.Reviewing}</strong> Reviewing · <strong>${mastery.Mastered}</strong> Mastered</p></div>
        </div>

        ${(() => {
          const ranks = [
            { title: 'Pre-Med', zh: '医学生', min: 0, icon: '📘' },
            { title: 'Clerk', zh: '见习医', min: 50, icon: '🩺' },
            { title: 'Intern', zh: '实习医', min: 120, icon: '🩻' },
            { title: 'Resident', zh: '住院医', min: 220, icon: '🏥' },
            { title: 'Fellow', zh: '专科进修', min: 360, icon: '🔬' },
            { title: 'Attending', zh: '主治医师', min: 540, icon: '⚕️' },
            { title: 'Consultant', zh: '主任医师', min: 760, icon: '🌟' },
            { title: 'Chief Mentor', zh: '首席导师', min: 1050, icon: '👑' }
          ];
          let curIdx = 0;
          ranks.forEach((r, i) => { if (state.xp >= r.min) curIdx = i; });
          const cur = ranks[curIdx];
          const nxt = ranks[curIdx + 1] || null;
          const rPct = nxt ? Math.min(100, Math.round(((state.xp - cur.min) / (nxt.min - cur.min)) * 100)) : 100;
          return `
            <div class="card" style="margin-bottom:16px">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
                <div>
                  <div class="mv-kicker">PHYSICIAN CAREER LADDER · 医护晋升阶梯</div>
                  <h3 style="color:var(--navy);margin-top:2px">${cur.icon} ${cur.zh} (${cur.title}) · Lv.${curIdx + 1}/8</h3>
                </div>
                <span class="badge teal">${nxt ? `距下一级还差 ${nxt.min - state.xp} XP → ${nxt.zh}` : '已达最高头衔！'}</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${rPct}%"></div></div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
                ${ranks.map((r, i) => `<span class="badge ${i <= curIdx ? 'teal' : ''}" style="opacity:${i <= curIdx ? 1 : 0.45}">${r.icon} ${r.zh} (${r.min})</span>`).join('')}
              </div>
            </div>`;
        })()}

        <div class="card" style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <div>
              <div class="mv-kicker">${state.uiLang === 'zh' ? '每日 5 分钟热身 · QUICK SHIFT WARM-UP' : '5-MINUTE SHIFT WARM-UP'}</div>
              <h3 style="color:var(--navy);margin-top:2px">⏱️ ${state.uiLang === 'zh' ? '今日 5 分钟晨交班热身（不用选择，按顺序点）' : 'Today’s 5-Min Shift Warm-Up'}</h3>
            </div>
            <button class="mv-btn-primary sm" id="btnStartWarmup">🚀 ${state.uiLang === 'zh' ? '一键开始热身' : 'Start Warm-Up'}</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px">
            <button class="vocab-mini" data-warmup-step="findit"><strong>1 · 🎧 听音寻物 (1 min)</strong><span>${state.uiLang === 'zh' ? 'ER 快速练 5 词' : 'ER 5-item By ear'}</span></button>
            <button class="vocab-mini" data-warmup-step="srs"><strong>2 · 🔁 闪卡复习 (2 min)</strong><span>${dueCount} ${state.uiLang === 'zh' ? '张待复习' : 'due cards'}</span></button>
            <button class="vocab-mini" data-warmup-step="register"><strong>3 · ⇄ 口述↔病历 (1 min)</strong><span>${state.uiLang === 'zh' ? '练 2 组语域转换' : '2 Register Bridge pairs'}</span></button>
            <button class="vocab-mini" data-warmup-step="sbar"><strong>4 · 📝 SBAR 交班 (1 min)</strong><span>${state.uiLang === 'zh' ? '四要素自检收尾' : '4-element checklist'}</span></button>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom:16px">
          <div class="card">
            <h3 style="color:var(--navy);margin-bottom:10px">${state.uiLang === 'zh' ? '今日推荐学习计划（自适应）' : 'Daily Learning Plan (Adaptive)'}</h3>
            ${(() => {
              const items = [];
              if (dueCount > 0) items.push(`<button class="mission-item" data-plan-go="progress" style="width:100%"><span>🔁</span><div><strong>Review due vocabulary</strong><span>${dueCount} due now · ${state.srsReviewedToday || 0} reviewed today</span></div></button>`);
              if (cStats && cStats.rolePlayDone < cStats.rolePlayTotal) items.push(`<button class="mission-item" data-plan-go="practice" data-plan-sub="comm" style="width:100%"><span>🎭</span><div><strong>Priority: NPC Role Play</strong><span>${cStats.rolePlayDone}/${cStats.rolePlayTotal} completed · ${cStats.commDone}/${cStats.commTotal} practiced</span></div></button>`);
              if (cStats && cStats.encDone < cStats.encTotal) items.push(`<button class="mission-item" data-plan-go="world" style="width:100%"><span>🩺</span><div><strong>Clinical Encounters (3D Hospital)</strong><span>${cStats.encDone}/${cStats.encTotal} stages completed</span></div></button>`);
              items.push(`<button class="mission-item" data-plan-unit="${nextUnit.id}" style="width:100%"><span>🎓</span><div><strong>Next Academy Unit: ${esc(nextUnit.code)}</strong><span>${esc(nextUnit.title)}</span></div></button>`);
              if (cStats && cStats.readingsDone < cStats.readingsTotal) items.push(`<button class="mission-item" data-plan-go="library" data-plan-tab="reading" style="width:100%"><span>📖</span><div><strong>Graded Medical Reading</strong><span>${cStats.readingsDone}/${cStats.readingsTotal} completed</span></div></button>`);
              if (dueCount === 0) items.push(`<button class="mission-item" data-plan-go="progress" style="width:100%"><span>✅</span><div><strong>SRS Queue Clear</strong><span>${state.savedVocab.length} saved · ${state.srsReviewedToday || 0} reviewed today</span></div></button>`);
              return items.slice(0, 4).join('');
            })()}
          </div>

          <div class="card">
            <h3 style="color:var(--navy);margin-bottom:10px">${state.uiLang === 'zh' ? '近 7 天真实学习记录' : '7-Day Learning Activity (Real Events)'}</h3>
            <div class="act-chart">
              ${activityDays.map((d) => `
                <div class="act-col">
                  <div class="act-bar-wrap"><div class="act-bar" style="height:${Math.round((d.count / maxDay) * 100)}%" title="${d.count} events"></div></div>
                  <span class="act-num">${d.count}</span>
                  <span class="act-lbl">${d.label}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap">
              <h3 style="color:var(--navy)">SM-2 Spaced Repetition (${state.savedVocab.length} · Due: ${dueCount})</h3>
              ${state.savedVocab.length > 0 && dueCount === 0 ? `<button class="mv-btn-ghost sm" id="srsToggleAll">${srsShowAll ? 'Due Only' : 'Review Ahead'}</button>` : ''}
            </div>
            ${currentWord ? `
              <div class="flashcard" id="srsCard">
                <div class="mv-kicker">${srsFlipped ? 'DEFINITION' : 'TAP TO FLIP'}</div>
                <h2 style="margin:10px 0">${esc(currentWord)}</h2>
                ${cardData && cardData.ipa ? `<div class="sm muted">${esc(cardData.ipa)}${cardData.ipaUk && cardData.ipaUk !== cardData.ipa ? ' · UK ' + esc(cardData.ipaUk) : ''}</div>` : ''}
                <div class="sm muted">Interval: ${curSrs.intervalDays === 0 ? '10m' : curSrs.intervalDays + 'd'} · Ease: ${curSrs.ease} · Reps: ${curSrs.reps}</div>
                ${srsFlipped ? `
                  <p style="margin-top:8px"><strong>${esc(cardData ? cardData.zh : 'Saved term')}</strong></p>
                  <p class="sm muted" style="margin-top:4px">${esc(cardData ? cardData.definition : '')}</p>
                  ${cardData && cardData.root ? `<p class="sm" style="margin-top:6px"><em>Formation:</em> ${esc(cardData.root)}</p>` : ''}
                  ${cardData && cardData.collocations && cardData.collocations.length ? `<div class="chip-wrap" style="margin-top:6px;justify-content:center">${cardData.collocations.slice(0, 3).map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>` : ''}
                  ${cardData && cardData.example ? `<p class="sm" style="margin-top:6px;color:var(--navy)"><em>“${esc(cardData.example)}”</em>${state.langMode !== 'immersion' && cardData.exampleZh ? `<br><span class="muted">${esc(cardData.exampleZh)}</span>` : ''}</p>` : ''}
                ` : ''}
              </div>
              <div style="display:flex;gap:6px;justify-content:center;margin-top:10px;flex-wrap:wrap">
                <button class="mv-btn-ghost sm" data-srs="again">Again (10m)</button>
                <button class="mv-btn-ghost sm" data-srs="hard">Hard</button>
                <button class="mv-btn-secondary sm" data-srs="good">Good</button>
                <button class="mv-btn-primary sm" data-srs="easy">Easy (+5 XP)</button>
              </div>
            ` : `<p class="sm muted">${state.savedVocab.length > 0 ? '🎉 All due cards reviewed! Click “Review Ahead” to practice early.' : t('progressEmpty')}</p>`}
          </div>

          <div class="card">
            <h3 style="color:var(--navy);margin-bottom:10px">Practice History</h3>
            ${state.practiceHistory.length ? state.practiceHistory.slice(0, 5).map((r) => `
              <div class="skill-box" style="display:flex;justify-content:space-between;align-items:center">
                <div><strong>${esc(r.caseName)}</strong><p class="sm muted">${esc(r.date)}</p></div>
                <span class="badge teal">${r.cleared}/${r.total}</span>
              </div>
            `).join('') : `<p class="sm muted">${t('progressEmpty')}</p>`}
          </div>
        </div>

        <div class="card" style="margin-top:16px">
          <h3 style="color:var(--navy);margin-bottom:10px">Achievements</h3>
          <div class="grid-3">
            ${DATA.achievements.map((a) => {
              const unlocked = a.req(state);
              return `<div class="ach-card ${unlocked ? 'unlocked' : ''}"><span class="ic">${a.icon}</span><div><strong style="font-size:13px;color:var(--navy)">${esc(a.name)}</strong><p class="sm muted">${esc(a.zh)}</p></div></div>`;
            }).join('')}
          </div>
        </div>

        ${cStats ? `
        <div class="grid-3" style="margin-bottom:16px">
          <div class="card"><div class="mv-kicker">${state.uiLang === 'zh' ? '词库与间隔复习' : 'UNIFIED VOCAB & SRS'}</div><h2 style="color:var(--navy);margin:4px 0">${cStats.vocabSaved} / ${cStats.vocabTotal}</h2><p class="sm muted">${state.uiLang === 'zh' ? `已收藏 · ${dueCount} 待复习 · 今日已复习 ${state.srsReviewedToday || 0}` : `Saved · ${dueCount} due · ${state.srsReviewedToday || 0} reviewed today`}</p></div>
          <div class="card"><div class="mv-kicker">${state.uiLang === 'zh' ? '词根与分级阅读' : 'MEDICAL ROOTS & READING'}</div><h2 style="color:var(--navy);margin:4px 0">${cStats.rootsMastered}/${cStats.rootsTotal} · ${cStats.readingsDone}/${cStats.readingsTotal}</h2><p class="sm muted">${state.uiLang === 'zh' ? `词根（已学${cStats.rootsLearned}/已练${cStats.rootsPracticed}/掌握${cStats.rootsMastered}）· 阅读篇数` : `Roots (${cStats.rootsLearned}L/${cStats.rootsPracticed}P/${cStats.rootsMastered}M) · Passages`}</p></div>
          <div class="card"><div class="mv-kicker">${state.uiLang === 'zh' ? '沟通、角色扮演与接诊' : 'COMM, ROLE PLAY & ENCOUNTERS'}</div><h2 style="color:var(--teal-dark);margin:4px 0">${cStats.commDone}/${cStats.commTotal} · ${cStats.rolePlayDone}/${cStats.rolePlayTotal}</h2><p class="sm muted">${state.uiLang === 'zh' ? `选择题 · 角色扮演 · 接诊：${cStats.encDone}/${cStats.encTotal}` : `MCQ · Role Play · Encounters: ${cStats.encDone}/${cStats.encTotal}`}</p></div>
        </div>
        ${Array.isArray(window.MEDVILLE_ROTATIONS) ? `
          <div class="card" style="margin-bottom:16px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
              <h3 style="color:var(--navy)">🩺 Clinical Rotations (6)</h3>
              <button class="mv-btn-ghost sm" data-plan-go="learn" data-plan-sub="rotations">Open Rotations →</button>
            </div>
            <div class="grid-3">
              ${window.MEDVILLE_ROTATIONS.map((rot) => {
                const st = getRotationStatus(rot);
                return `<div class="skill-box" style="margin:0"><strong class="sm" style="color:var(--navy)">${esc(rot.title)}</strong><div class="score-track" style="margin:5px 0"><div class="score-fill" style="width:${st.pct}%"></div></div><span class="sm muted">${st.pct}% (${st.doneChecks}/${st.totalChecks})</span></div>`;
              }).join('')}
            </div>
          </div>
        ` : ''}` : ''}

        <div class="card" style="margin-top:16px">
          <h3 style="color:var(--navy);margin-bottom:10px">Recent Learning Events</h3>
          ${recentEvents.length ? recentEvents.map((e) => `
            <div class="skill-box" style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;margin-top:6px">
              <span class="sm"><strong>${esc(e.eventType)}</strong> · ${esc(e.contentId)} <span class="muted">(${esc(e.module)})</span></span>
              <span class="badge">${esc(e.result)}</span>
            </div>
          `).join('') : `<p class="sm muted">${t('progressEmpty')}</p>`}
        </div>
      </div>
    `;

    el.querySelectorAll('[data-plan-go]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.planGo, { tab: b.dataset.planTab, sub: b.dataset.planSub })));
    document.getElementById('btnStartWarmup')?.addEventListener('click', () => {
      navigate('world', { room: 'er' });
      setWorldMode('findit');
      startFindIt('er', true, 5);
    });
    el.querySelectorAll('[data-warmup-step]').forEach((b) => b.addEventListener('click', () => {
      const s = b.dataset.warmupStep;
      if (s === 'findit') {
        navigate('world', { room: 'er' });
        setWorldMode('findit');
        startFindIt('er', true, 5);
      } else if (s === 'srs') {
        document.getElementById('srsCard')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (s === 'register') {
        navigate('practice', { sub: 'register' });
      } else if (s === 'sbar') {
        navigate('practice', { sub: 'sbar' });
      }
    }));
    el.querySelectorAll('[data-plan-unit]').forEach((b) => b.addEventListener('click', () => navigate('learn', { sub: 'academy', unitId: b.dataset.planUnit })));

    const sc = document.getElementById('srsCard');
    if (sc) sc.addEventListener('click', () => { srsFlipped = !srsFlipped; renderProgress(); });
    const srsToggle = document.getElementById('srsToggleAll');
    if (srsToggle) srsToggle.addEventListener('click', () => { srsShowAll = !srsShowAll; srsIdx = 0; srsFlipped = false; renderProgress(); });
    el.querySelectorAll('[data-srs]').forEach((b) => b.addEventListener('click', () => {
      const w = currentWord;
      if (!w) return;
      const qMap = { again: 1, hard: 3, good: 4, easy: 5 };
      const q = qMap[b.dataset.srs] || 4;
      const rec = state.srsData[w] || { intervalDays: 0, ease: 2.5, reps: 0, nextDue: Date.now() };
      if (q < 3) {
        rec.reps = 0; rec.intervalDays = 0; rec.ease = Math.max(1.3, +(rec.ease - 0.2).toFixed(2));
        rec.nextDue = Date.now() + 10 * 60 * 1000;
      } else {
        if (q === 3) {
          rec.intervalDays = Math.max(1, Math.round((rec.intervalDays || 1) * 1.2));
          rec.ease = Math.max(1.3, +(rec.ease - 0.15).toFixed(2));
        } else if (q === 4) {
          rec.intervalDays = rec.reps === 0 ? 1 : rec.reps === 1 ? 6 : Math.round((rec.intervalDays || 1) * rec.ease);
          rec.reps += 1;
        } else {
          rec.intervalDays = rec.reps === 0 ? 4 : Math.round((rec.intervalDays || 1) * rec.ease * 1.3);
          rec.reps += 1; rec.ease = +(rec.ease + 0.15).toFixed(2);
          if (!state.retainedVocab.includes(w)) state.retainedVocab.push(w);
        }
        rec.nextDue = Date.now() + rec.intervalDays * 86400000;
      }
      rec.lastReviewed = Date.now();
      state.srsData[w] = rec;
      logLearningEvent('vocabulary_reviewed', w, 'progress', q < 3 ? 'again' : q === 3 ? 'hard' : q === 4 ? 'good' : 'easy');
      srsIdx++; srsFlipped = false; state.srsReviewedToday++;
      if (q === 5) addXp(5, `Next review in ${rec.intervalDays}d`);
      else { saveState(); toast(`Scheduled next review in ${q < 3 ? '10m' : rec.intervalDays + 'd'}`); }
      renderProgress();
    }));
    document.getElementById('btnExport').addEventListener('click', () => {
      const payload = Object.assign({}, state, {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        app: 'MedVille',
        exportedAt: new Date().toISOString()
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
      a.download = `medville-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      toast('JSON backup exported');
    });
    document.getElementById('btnImport').addEventListener('click', () => {
      document.getElementById('importFileInput').click();
    });
    document.getElementById('importFileInput').addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          const check = validateStateShape(parsed);
          if (!check.ok) throw new Error(check.error);

          const previewXp = typeof parsed.xp === 'number' ? parsed.xp : 0;
          const previewVocab = Array.isArray(parsed.savedVocab) ? parsed.savedVocab.length : 0;
          const previewDate = parsed.exportedAt ? `\nExported: ${parsed.exportedAt}` : '';
          const ok = confirm(
            `Restore this MedVille backup?\n\n` +
            `XP: ${previewXp} · Saved terms: ${previewVocab}${previewDate}\n\n` +
            `Your current data will be automatically backed up to local storage first.`
          );
          if (!ok) return;

          const currentRaw = localStorage.getItem(STORAGE_KEY);
          if (currentRaw) backupRaw(currentRaw, 'pre-import');

          const nextState = migrateState(parsed);
          const postCheck = validateStateShape(nextState);
          if (!postCheck.ok) throw new Error(postCheck.error);

          state = nextState;
          saveState();
          renderProgress();
          toast('Progress restored from JSON backup');
        } catch (err) {
          toast(`Import failed: ${err && err.message ? err.message : 'Invalid JSON backup file.'}`);
        }
      };
      reader.readAsText(file);
    });
    document.getElementById('btnReset').addEventListener('click', () => {
      if (!confirm('Reset all local progress?')) return;
      localStorage.removeItem(STORAGE_KEY);
      state = JSON.parse(JSON.stringify(defaultState));
      saveState(); renderProgress();
    });
  }

  /* ==================== Ambient Overheard Dialogue (World 2.1) ==================== */
  function openAmbientDialogue() {
    const body = document.getElementById('vhRightBody');
    if (!body) return;
    const ambIdx = state.vhRoom === 'ward' ? 1 : (state.vhRoom === 'apartment' ? 2 : 0);
    const amb = WORLD.ambientDialogues[ambIdx] || WORLD.ambientDialogues[0];
    if (state.rightCollapsed) { state.rightCollapsed = false; updateRailCollapseUI(); }
    body.innerHTML = `
      <div class="vc-head">
        <div class="mv-kicker">${state.uiLang === 'zh' ? '偷听现场对话' : 'AMBIENT CONVERSATION'}</div>
        <div class="vc-word">${esc(amb.loc)}</div>
        <div class="vc-meta">${amb.speakers.map(esc).join(' & ')}</div>
      </div>
      ${amb.lines.map((l, i) => `
        <div class="vc-layer">
          <label>${esc(l.sp)}</label>
          <p style="line-height:1.7">${tokenizeSentence(l.text)}</p>
          <button class="mv-btn-ghost sm" style="margin-top:6px" data-amb-say="${i}">🔊 ${state.uiLang === 'zh' ? '朗读本句' : 'Listen'}</button>
        </div>
      `).join('')}
      <div class="vc-actions" style="margin-top:10px">
        <button class="mv-btn-primary sm" id="ambPlayAll">▶ ${state.uiLang === 'zh' ? '连播对话' : 'Play Both'}</button>
        <button class="mv-btn-ghost sm" id="ambSlow">${state.uiLang === 'zh' ? '0.75× 慢速' : '0.75× Slow'}</button>
      </div>
    `;
    body.querySelectorAll('[data-amb-say]').forEach((b) => {
      b.addEventListener('click', () => speak(amb.lines[+b.dataset.ambSay].text, 1.0));
    });
    document.getElementById('ambPlayAll').addEventListener('click', () => playSequence(amb.lines.map((l) => l.text), 1.0));
    document.getElementById('ambSlow').addEventListener('click', () => playSequence(amb.lines.map((l) => l.text), 0.75));
  }

  /* ==================== Bulletin & Onboarding Modals ==================== */
  function openBulletin() {
    state.bulletinRead = true; saveState();
    const modal = document.getElementById('bulletinModal');
    const b = WORLD.bulletin;
    document.getElementById('blTopic').textContent = b.topic;
    document.getElementById('blSub').textContent = `${b.date} · ${b.topicZh}`;
    document.getElementById('blNotice').textContent = b.notice;
    const renderLevel = () => {
      document.getElementById('blLevelBtns').innerHTML = ['beginner', 'intermediate', 'advanced'].map((lv) =>
        `<button class="chip ${state.bulletinLevel === lv ? 'active' : ''}" data-bl="${lv}">${lv.toUpperCase()}</button>`
      ).join('');
      document.getElementById('blBody').innerHTML = tokenizeSentence(b.levels[state.bulletinLevel]);
      document.querySelectorAll('[data-bl]').forEach((btn) => btn.addEventListener('click', () => { state.bulletinLevel = btn.dataset.bl; renderLevel(); }));
    };
    renderLevel();
    modal.classList.remove('hidden');
  }

  function showOnboardingIfNeeded() {
    if (state.onboarded) return;
    const modal = document.getElementById('onboardingModal');
    const roles = ['Medical Student', 'Doctor', 'Nurse', 'Pharmacist', 'Researcher'];
    const modes = [['guided', 'Guided'], ['immersion', 'Immersion'], ['bilingual', 'Bilingual']];
    document.getElementById('obRoles').innerHTML = roles.map((r) => `<button class="chip ${state.role === r ? 'active' : ''}" data-obr="${r}">${r}</button>`).join('');
    document.getElementById('obModes').innerHTML = modes.map(([id, l]) => `<button class="chip ${state.langMode === id ? 'active' : ''}" data-obm="${id}">${l}</button>`).join('');
    modal.querySelectorAll('.ob-lang').forEach((b) => {
      b.classList.toggle('active', b.dataset.val === state.uiLang);
      b.addEventListener('click', () => { state.uiLang = b.dataset.val; applyI18n(); modal.querySelectorAll('.ob-lang').forEach((x) => x.classList.toggle('active', x.dataset.val === state.uiLang)); });
    });
    modal.querySelectorAll('[data-obr]').forEach((b) => b.addEventListener('click', () => { state.role = b.dataset.obr; modal.querySelectorAll('[data-obr]').forEach((x) => x.classList.toggle('active', x.dataset.obr === state.role)); }));
    modal.querySelectorAll('[data-obm]').forEach((b) => b.addEventListener('click', () => { state.langMode = b.dataset.obm; applyI18n(); modal.querySelectorAll('[data-obm]').forEach((x) => x.classList.toggle('active', x.dataset.obm === state.langMode)); }));
    modal.classList.remove('hidden');
  }

  /* ==================== Init ==================== */
  function init() {
    applyI18n();

    document.querySelectorAll('[data-route]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.route)));
    document.getElementById('btnMobileNav').addEventListener('click', () => document.getElementById('mvLinks').classList.toggle('open'));
    document.getElementById('btnUiLang').addEventListener('click', () => {
      state.uiLang = state.uiLang === 'zh' ? 'en' : 'zh';
      applyI18n();
      if (state.activeRoute === 'world') renderWorldLeft();
      if (state.activeRoute === 'learn') renderLearn();
      if (state.activeRoute === 'practice') renderPractice();
      if (state.activeRoute === 'library') renderLibrary();
      if (state.activeRoute === 'progress') renderProgress();
    });
    document.getElementById('selLangMode').addEventListener('change', (e) => {
      state.langMode = e.target.value;
      if (state.langMode === 'immersion') state.labelMode = 'hover';
      if (window.MedVille3D) window.MedVille3D.setLangMode(state.langMode);
      applyI18n();
      if (state.activeRoute === 'world') { renderWorldLeft(); if (currentRightItem) renderObjectOrNpcCard(currentRightItem); }
      if (state.activeRoute === 'learn') renderLearn();
      if (state.activeRoute === 'practice') renderPractice();
      if (state.activeRoute === 'library') renderLibrary();
      if (state.activeRoute === 'progress') renderProgress();
    });
    const themes = ['clinic', 'night', 'library', 'autumn'];
    const themeNames = { clinic: '明亮诊所', night: '夜班护站', library: '医学图书馆', autumn: '秋日校园' };
    const fonts = ['normal', 'large', 'xlarge'];
    const fontNames = { normal: '标准', large: '大字', xlarge: '特大字' };
    const applyPrefs = () => {
      document.documentElement.dataset.theme = state.theme || 'clinic';
      document.documentElement.dataset.font = state.fontSize || 'normal';
      const fb = document.getElementById('btnFontToggle');
      if (fb) fb.textContent = state.fontSize === 'xlarge' ? 'A++' : state.fontSize === 'large' ? 'A+' : 'A';
    };
    applyPrefs();
    document.getElementById('btnThemeToggle')?.addEventListener('click', () => {
      const idx = (themes.indexOf(state.theme || 'clinic') + 1) % themes.length;
      state.theme = themes[idx];
      applyPrefs();
      saveState();
      toast(`🎨 主题：${themeNames[state.theme]}`);
    });
    document.getElementById('btnFontToggle')?.addEventListener('click', () => {
      const idx = (fonts.indexOf(state.fontSize || 'normal') + 1) % fonts.length;
      state.fontSize = fonts[idx];
      applyPrefs();
      saveState();
      toast(`🔤 字号：${fontNames[state.fontSize]}`);
    });

    document.getElementById('btnGlobalAccent').addEventListener('click', () => {
      state.accent = state.accent === 'US' ? 'UK' : 'US';
      applyI18n();
      const cnt = (typeof MEDVILLE_AUDIO !== 'undefined' ? Object.keys(MEDVILLE_AUDIO).length : 0).toLocaleString();
      toast(
        state.accent === 'US'
          ? (state.uiLang === 'zh' ? `已切换美音 US（使用 ${cnt} 条本地微软神经 MP3，发音最自然）` : `Accent: US (${cnt} local neural MP3s)`)
          : (state.uiLang === 'zh' ? '已切换英音 UK（浏览器英音朗读；如觉机械可切回 US）' : 'Accent: UK (browser en-GB TTS)')
      );
    });

    // World controls
    document.querySelectorAll('#vhLeftTabs .rt-btn').forEach((b) => b.addEventListener('click', () => { state.vhLeftTab = b.dataset.lt; renderWorldLeft(); }));
    document.getElementById('btnCollapseLeft').addEventListener('click', () => { state.leftCollapsed = true; updateRailCollapseUI(); });
    document.getElementById('btnExpandLeft').addEventListener('click', () => { state.leftCollapsed = false; updateRailCollapseUI(); });
    document.getElementById('btnCollapseRight').addEventListener('click', () => { state.rightCollapsed = true; updateRailCollapseUI(); });
    document.getElementById('btnExpandRight').addEventListener('click', () => { state.rightCollapsed = false; updateRailCollapseUI(); });
    document.getElementById('vhBtnPlaza').addEventListener('click', () => enterWorld('town'));
    document.getElementById('vhBtnNon3D').addEventListener('click', () => { state.vhNon3D = !state.vhNon3D; document.getElementById('vhBtnNon3D').textContent = state.vhNon3D ? t('view3d') : t('non3d'); renderWorldFallback(); });
    document.getElementById('vhBtnLabels').addEventListener('click', () => {
      state.labelMode = state.labelMode === 'show' ? 'hover' : state.labelMode === 'hover' ? 'hide' : 'show';
      applyI18n();
    });
    document.getElementById('vhBtnTime').addEventListener('click', () => {
      if (!window.MedVille3D) return;
      const m = window.MedVille3D.setTimeOfDay();
      document.getElementById('vhBtnTime').textContent = m === 'day' ? '☀️ ' + t('day') : m === 'sunset' ? '🌅 ' + t('sunset') : '🌙 ' + t('night');
    });
    document.getElementById('vhBtnCam').addEventListener('click', () => {
      if (!window.MedVille3D) return;
      const cm = window.MedVille3D.toggleCameraMode();
      document.getElementById('vhBtnCam').textContent = cm === 'top' ? '🗺 ' + t('top') : cm === 'follow' ? '🚶 ' + t('follow') : '🎥 ' + t('orbit');
    });
    document.getElementById('vhBtnQuality')?.addEventListener('click', () => {
      if (!window.MedVille3D || !window.MedVille3D.setQuality) return;
      const q = window.MedVille3D.setQuality();
      state.quality = q;
      saveState();
      const map = { detailed: '✨ 精细', light: '🔋 省电', auto: '⚡ 自动' };
      document.getElementById('vhBtnQuality').textContent = map[q] || '✨ 精细';
      toast(`画质已切换为：${q === 'detailed' ? '精细 (2048 软阴影)' : q === 'light' ? '省电 (关闭阴影，低耗流畅)' : '自动适配'}`);
    });
    const autoSpeakBtn = document.getElementById('vhBtnAutoSpeak');
    const syncAutoSpeak = () => {
      if (autoSpeakBtn) autoSpeakBtn.textContent = state.autoSpeakOnClick === false ? '🔇 点读: 关' : '🔊 点读: 开';
    };
    syncAutoSpeak();
    autoSpeakBtn?.addEventListener('click', () => {
      state.autoSpeakOnClick = (state.autoSpeakOnClick === false);
      syncAutoSpeak();
      saveState();
      toast(state.autoSpeakOnClick ? '已开启：点击 3D 物品自动朗读' : '已开启静音浏览（点击物品不自动发声）');
    });
    document.getElementById('vhBtnAvatar')?.addEventListener('click', openAvatarCustomizer);
    document.getElementById('vhBtnPlayQuest').addEventListener('click', () => {
      const step = currentStoryStep();
      const rooms = (typeof MEDVILLE_DATA !== 'undefined' && MEDVILLE_DATA.rooms) ? MEDVILLE_DATA.rooms : {};
      const targetItem = (rooms[step.room]?.items || []).find((i) => i.id === step.target);
      const phrase = (targetItem && (targetItem.line || targetItem.en)) || step.title;
      speak(phrase, 1.0);
    });
    document.getElementById('vhBtnHint').addEventListener('click', () => toast(currentStoryStep().hint));

    // Welcome card buttons (including direct 中文 / English toggle!)
    document.getElementById('btnCloseWelcome').addEventListener('click', () => { state.welcomeDismissed = true; document.getElementById('worldWelcome').classList.add('hidden'); saveState(); });
    document.getElementById('btnEnterER').addEventListener('click', () => { state.welcomeDismissed = true; enterWorld('er'); });
    document.getElementById('wwLangZh').addEventListener('click', () => { state.uiLang = 'zh'; applyI18n(); renderWorldLeft(); });
    document.getElementById('wwLangEn').addEventListener('click', () => { state.uiLang = 'en'; applyI18n(); renderWorldLeft(); });
    document.getElementById('vhBtnBulletin').addEventListener('click', openBulletin);
    document.getElementById('vhBtnAmbient').addEventListener('click', openAmbientDialogue);
    document.getElementById('btnOpenBulletinCard').addEventListener('click', openBulletin);
    document.getElementById('btnCloseBulletin').addEventListener('click', () => document.getElementById('bulletinModal').classList.add('hidden'));

    // Onboarding
    document.getElementById('btnObSkip').addEventListener('click', () => { state.onboarded = true; saveState(); document.getElementById('onboardingModal').classList.add('hidden'); });
    document.getElementById('btnObStart').addEventListener('click', () => { state.onboarded = true; saveState(); document.getElementById('onboardingModal').classList.add('hidden'); enterWorld('er'); });

    // Start directly inside the 3D World!
    enterWorld(state.vhRoom || 'town');
    const landing = document.getElementById('mvLanding');
    const mlAudioCount = document.getElementById('mlAudioCount');
    if (mlAudioCount && typeof MEDVILLE_AUDIO === 'object' && MEDVILLE_AUDIO) {
      mlAudioCount.textContent = `🎧 ${Object.keys(MEDVILLE_AUDIO).length.toLocaleString()} 条微软神经语音`;
    }
    if (landing && !state.landingDismissed) {
      landing.classList.remove('hidden');
      document.getElementById('mlEnterTown')?.addEventListener('click', () => {
        state.landingDismissed = true; saveState();
        landing.classList.add('hidden');
        enterWorld('town');
        showOnboardingIfNeeded();
      });
      document.getElementById('mlEnterEr')?.addEventListener('click', () => {
        state.landingDismissed = true; saveState();
        landing.classList.add('hidden');
        enterWorld('er');
        showOnboardingIfNeeded();
      });
    } else {
      showOnboardingIfNeeded();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
