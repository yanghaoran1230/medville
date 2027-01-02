/**
 * MedVille FSRS — 简化版间隔重复调度引擎 (Clean-room implementation)
 * 基于 FSRS 核心数学模型：记忆留存率 R(t, S)、稳定性 S、难度 D、四档评分。
 * 默认纯本地 localStorage 持久化（含 try/catch 兜底），可选同步至后端 API。
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'medville:fsrs:cards:v1';
  const ALGO_VERSION = 'medville-fsrs-1.0';
  const DAY_MS = 86400 * 1000;

  const DEFAULT_PARAMS = {
    requestRetention: 0.9,
    maximumInterval: 36500,
    factor: 19 / 81,
    decay: -0.5,
    // 初次学习稳定性 (天)：Again / Hard / Good / Easy
    initialStability: { again: 0.4, hard: 1.2, good: 3.0, easy: 7.0 },
    initialDifficulty: { again: 7.2, hard: 6.0, good: 5.0, easy: 3.2 }
  };

  // State: 0=New, 1=Learning, 2=Review, 3=Relearning
  const STATE = { NEW: 0, LEARNING: 1, REVIEW: 2, RELEARNING: 3 };
  const RATINGS = ['again', 'hard', 'good', 'easy'];

  function makeRequestId() {
    try {
      if (global.crypto && typeof global.crypto.randomUUID === 'function') {
        return global.crypto.randomUUID();
      }
    } catch (_) {}
    return `mv_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }

  function safeRead() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function safeWrite(store) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
        return true;
      }
    } catch (_) {}
    return false;
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  /**
   * 幂律遗忘曲线 R(t, S) = (1 + factor * t / S)^decay
   */
  function retrievability(elapsedDays, stability) {
    if (!Number.isFinite(stability) || stability <= 0) return 0;
    const t = Math.max(0, elapsedDays || 0);
    return Math.pow(1 + DEFAULT_PARAMS.factor * (t / stability), DEFAULT_PARAMS.decay);
  }

  /**
   * 由目标留存率与稳定性反解下次复习间隔 (天)
   */
  function nextIntervalDays(stability, retention = DEFAULT_PARAMS.requestRetention) {
    if (!Number.isFinite(stability) || stability <= 0) return 0;
    const raw = (stability / DEFAULT_PARAMS.factor) * (Math.pow(retention, 1 / DEFAULT_PARAMS.decay) - 1);
    return clamp(Math.round(raw), 1, DEFAULT_PARAMS.maximumInterval);
  }

  function createEmptyCard(cardId, meta = {}, now = Date.now()) {
    return {
      cardId: String(cardId),
      term: meta.term || String(cardId),
      zh: meta.zh || '',
      zone: meta.zone || 'town',
      addedAt: now,
      dueAt: now,
      stability: 0,
      difficulty: 0,
      elapsedDays: 0,
      scheduledDays: 0,
      learningSteps: 0,
      reps: 0,
      lapses: 0,
      state: STATE.NEW,
      version: 1,
      algorithmVersion: ALGO_VERSION,
      lastRating: null,
      lastReviewedAt: null
    };
  }

  function schedule(card, rating, now = Date.now()) {
    if (!RATINGS.includes(rating)) throw new Error(`Invalid rating: ${rating}`);
    const next = Object.assign({}, card);
    const elapsedDays = card.lastReviewedAt
      ? Math.max(0, (now - card.lastReviewedAt) / DAY_MS)
      : 0;
    const r = card.state === STATE.NEW ? 0 : retrievability(elapsedDays, card.stability);

    next.elapsedDays = Number(elapsedDays.toFixed(3));
    next.lastReviewedAt = now;
    next.lastRating = rating;
    next.reps = (card.reps || 0) + 1;
    next.version = (card.version || 1) + 1;
    next.algorithmVersion = ALGO_VERSION;

    if (card.state === STATE.NEW || card.stability <= 0) {
      next.stability = DEFAULT_PARAMS.initialStability[rating];
      next.difficulty = DEFAULT_PARAMS.initialDifficulty[rating];
      if (rating === 'again') {
        next.state = STATE.LEARNING;
        next.lapses = (card.lapses || 0) + 1;
        next.scheduledDays = 0;
        next.dueAt = now + 10 * 60 * 1000; // 10 分钟后复现
      } else if (rating === 'hard') {
        next.state = STATE.LEARNING;
        next.scheduledDays = 1;
        next.dueAt = now + DAY_MS;
      } else {
        next.state = STATE.REVIEW;
        next.scheduledDays = nextIntervalDays(next.stability);
        next.dueAt = now + next.scheduledDays * DAY_MS;
      }
      return { card: next, retrievability: r };
    }

    // 难度更新 (向 5.0 均值回归)
    const deltaD = rating === 'again' ? 1.2 : rating === 'hard' ? 0.5 : rating === 'good' ? -0.15 : -0.8;
    const rawD = (card.difficulty || 5) + deltaD;
    next.difficulty = Number(clamp(0.9 * rawD + 0.1 * 5.0, 1.0, 10.0).toFixed(3));

    if (rating === 'again') {
      next.lapses = (card.lapses || 0) + 1;
      next.state = STATE.RELEARNING;
      next.stability = Number(Math.max(0.5, card.stability * 0.35).toFixed(3));
      next.scheduledDays = 0;
      next.dueAt = now + 10 * 60 * 1000;
    } else {
      const hardPenalty = rating === 'hard' ? 0.78 : 1.0;
      const easyBonus = rating === 'easy' ? 1.38 : 1.0;
      // 回忆成功时的稳定性增长（越接近遗忘边缘回忆成功，记忆加固越强）
      const growth =
        1 +
        0.55 *
          (11 - next.difficulty) *
          Math.pow(Math.max(0.5, card.stability), -0.18) *
          (Math.exp(0.9 * (1 - r)) - 0.15) *
          hardPenalty *
          easyBonus;
      next.stability = Number(clamp(card.stability * Math.max(1.05, growth), 0.5, DEFAULT_PARAMS.maximumInterval).toFixed(3));
      next.state = STATE.REVIEW;
      next.scheduledDays = nextIntervalDays(next.stability);
      next.dueAt = now + next.scheduledDays * DAY_MS;
    }

    return { card: next, retrievability: Number(r.toFixed(3)) };
  }

  function ensureSeedCards(store) {
    if (Object.keys(store).length > 0) return store;
    const seeds = [
      { id: 'triage', term: 'Triage', zh: '急诊分诊', zone: 'er' },
      { id: 'auscultation', term: 'Auscultation', zh: '听诊', zone: 'er' },
      { id: 'dyspnea', term: 'Dyspnea', zh: '呼吸困难', zone: 'ward' },
      { id: 'prescription', term: 'Prescription', zh: '处方', zone: 'pharmacy' },
      { id: 'allergy', term: 'Allergy', zh: '过敏', zone: 'pharmacy' },
      { id: 'radiograph', term: 'Radiograph', zh: 'X线摄片', zone: 'lab' },
      { id: 'stethoscope', term: 'Stethoscope', zh: '听诊器', zone: 'town' },
      { id: 'vitals', term: 'Vital signs', zh: '生命体征', zone: 'ward' }
    ];
    const now = Date.now();
    for (const s of seeds) {
      store[s.id] = createEmptyCard(s.id, s, now);
    }
    safeWrite(store);
    return store;
  }

  function getAllCards() {
    const store = ensureSeedCards(safeRead());
    return Object.values(store);
  }

  function getDueCards(now = Date.now()) {
    return getAllCards()
      .filter((c) => (c.dueAt || 0) <= now)
      .sort((a, b) => (a.dueAt || 0) - (b.dueAt || 0));
  }

  function upsertCard(cardId, meta = {}) {
    const store = ensureSeedCards(safeRead());
    if (!store[cardId]) {
      store[cardId] = createEmptyCard(cardId, meta);
      safeWrite(store);
    }
    return store[cardId];
  }

  function previewRatings(cardId, now = Date.now()) {
    const store = ensureSeedCards(safeRead());
    const card = store[cardId] || createEmptyCard(cardId);
    const out = {};
    for (const rating of RATINGS) {
      const res = schedule(card, rating, now);
      out[rating] = {
        scheduledDays: res.card.scheduledDays,
        label: res.card.scheduledDays === 0 ? '10分钟' : `${res.card.scheduledDays}天`,
        stability: res.card.stability,
        difficulty: res.card.difficulty
      };
    }
    return out;
  }

  /**
   * 提交评分并持久化。如果配置了 remoteEndpoint，则附带幂等 requestId 异步上报。
   */
  function review(cardId, rating, opts = {}) {
    const now = opts.now || Date.now();
    const store = ensureSeedCards(safeRead());
    const prev = store[cardId] || createEmptyCard(cardId, opts.meta || {}, now);
    const res = schedule(prev, rating, now);
    store[cardId] = res.card;
    safeWrite(store);

    const requestId = makeRequestId();
    if (opts.remoteEndpoint && typeof global.fetch === 'function') {
      try {
        global.fetch(opts.remoteEndpoint, {
          method: 'POST',
          credentials: 'include',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requestId, cardId, rating, card: res.card })
        }).catch(() => {});
      } catch (_) {}
    }

    return { requestId, card: res.card, retrievability: res.retrievability };
  }

  function getStats(now = Date.now()) {
    const cards = getAllCards();
    const due = cards.filter((c) => (c.dueAt || 0) <= now).length;
    const reviewing = cards.filter((c) => c.state === STATE.REVIEW).length;
    const avgR = cards.length
      ? cards.reduce((sum, c) => {
          if (c.state === STATE.NEW || !c.lastReviewedAt) return sum;
          return sum + retrievability((now - c.lastReviewedAt) / DAY_MS, c.stability);
        }, 0) / Math.max(1, cards.filter((c) => c.lastReviewedAt).length)
      : 0;
    return {
      algorithmVersion: ALGO_VERSION,
      requestRetention: DEFAULT_PARAMS.requestRetention,
      total: cards.length,
      due,
      reviewing,
      avgRetrievability: Number((avgR * 100).toFixed(1))
    };
  }

  global.MedVilleFSRS = {
    ALGO_VERSION,
    DEFAULT_PARAMS,
    STATE,
    RATINGS,
    retrievability,
    nextIntervalDays,
    getAllCards,
    getDueCards,
    upsertCard,
    previewRatings,
    review,
    getStats
  };
})(window);
