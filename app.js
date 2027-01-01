// 默医镇 · MedVille 3D 业务控制器
// 连接 Three.js 3D 场景 (scene3d.js) 与 Web Speech / Web Audio / 对话点查 / 图鉴 / 口袋 / SRS 翻卡

(function () {
  const STORAGE_KEY = 'medville_3d_state_v1';

  const defaultState = {
    xp: 0,
    dailyMin: 1,
    dailyGoal: 15,
    accent: 'en-US',
    mode: 'quest',
    currentView: 'town',
    foundIds: [],
    questIndex: 0,
    inventory: [],
    avatar: { coat: 0xffffff, scrubs: 0x1e5b5b, hair: 0x2e231d },
    deck: [
      { word: 'dyspnea', ipa: '/dɪspˈniːə/', zh: '呼吸困难 / 气短', plain: 'shortness of breath', example: 'Are you feeling short of breath?' }
    ],
    pocketUnread: false
  };

  let state = loadState();
  let activeItem = null;
  let activeFindTarget = null;
  let deckIdx = 0;
  let deckFlipped = false;
  let catalogFilter = 'all';
  let activeTokenEntry = null;
  let audioCtx = null;
  let toastTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Object.assign({}, defaultState, JSON.parse(raw));
    } catch (e) {}
    return Object.assign({}, defaultState);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getAllItems() {
    const out = [];
    Object.values(MEDVILLE_DATA.rooms).forEach((room) => {
      room.items.forEach((it) => out.push({ ...it, roomId: room.id, roomName: room.name }));
    });
    return out;
  }

  function getCurrentQuest() {
    if (state.mode !== 'quest' || state.questIndex >= MEDVILLE_DATA.quests.length) return null;
    return MEDVILLE_DATA.quests[state.questIndex];
  }

  let activeAudioEl = null;

  function normAudioKey(text) {
    return String(text || '').replace(/[“”"']/g, '').replace(/[（(][^）)]*[）)]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  /* ---------- 真实发音：本地高质量 MP3 优先，动态聊天走 Web Speech 兜底 ---------- */
  function speak(text, rate = 1.0) {
    if (!text) return;
    if (activeAudioEl) {
      try { activeAudioEl.pause(); activeAudioEl = null; } catch (e) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const key = normAudioKey(text);
    const localSrc = typeof MEDVILLE_AUDIO !== 'undefined' ? MEDVILLE_AUDIO[key] : null;
    if (localSrc) {
      try {
        const a = new Audio(localSrc);
        a.playbackRate = rate;
        activeAudioEl = a;
        a.play().catch(() => fallbackSpeech(text, rate));
        return;
      } catch (e) {}
    }
    fallbackSpeech(text, rate);
  }

  function fallbackSpeech(text, rate = 1.0) {
    if ('speechSynthesis' in window) {
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = state.accent;
        u.rate = rate;
        const voices = window.speechSynthesis.getVoices() || [];
        const wantUk = state.accent === 'en-GB';
        const match =
          voices.find((v) => /natural|neural|online/i.test(v.name) && v.lang.toLowerCase().startsWith(wantUk ? 'en-gb' : 'en-us')) ||
          voices.find((v) => /google|samantha|aria|jenny|ava|sonia/i.test(v.name) && v.lang.toLowerCase().startsWith('en')) ||
          voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(wantUk ? 'en-gb' : 'en-us'));
        if (match) u.voice = match;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  function playChime(type) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const notes =
        type === 'ok' ? [587.33, 880] :
        type === 'win' ? [523.25, 659.25, 783.99, 1046.5] :
        type === 'bad' ? [293.66, 220] : [660];
      let t = audioCtx.currentTime;
      notes.forEach((freq) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.1, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + (type === 'win' ? 0.2 : 0.12));
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
        t += type === 'win' ? 0.085 : 0.065;
      });
    } catch (e) {}
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function addXp(n) {
    state.xp += n;
    saveState();
    renderHud();
  }

  function markFound(item) {
    if (!state.foundIds.includes(item.id)) {
      state.foundIds.push(item.id);
      addXp(10);
      showToast(`已点亮图鉴：${item.label} (+10 XP)`);
    }
    if (item.giveItem && !state.inventory.some((x) => x.id === item.giveItem.id)) {
      state.inventory.push(item.giveItem);
      state.pocketUnread = true;
      showToast(`已装入口袋：${item.giveItem.name}`);
    }
    saveState();
    renderHud();
  }

  function saveToDeck(card) {
    if (state.deck.some((d) => d.word.toLowerCase() === card.word.toLowerCase())) {
      showToast('该词条已在复习卡中');
      return;
    }
    state.deck.unshift(card);
    saveState();
    renderHud();
    playChime('ok');
    showToast(`已加入复习卡：${card.word}`);
  }

  function renderHud() {
    const total = getAllItems().length;
    document.getElementById('hudXp').textContent = state.xp;
    document.getElementById('hudDaily').textContent = `${state.dailyMin}/${state.dailyGoal}m`;
    document.getElementById('hudFound').textContent = `${state.foundIds.length}/${total}`;
    document.getElementById('hudDeck').textContent = state.deck.length;
    document.getElementById('hudPocket').textContent = state.inventory.length;
    const accEl = document.getElementById('accentLabel');
    if (accEl) accEl.textContent = state.accent === 'en-US' ? 'US' : 'UK';
    document.getElementById('pocketDot').classList.toggle('hidden', !state.pocketUnread);
    document.querySelectorAll('#modeSwitch .mp-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === state.mode);
    });
  }

  function renderDock() {
    const box = document.getElementById('drawerRooms');
    if (!box) return;
    box.innerHTML = '';

    const plazaRow = document.createElement('div');
    plazaRow.className = 'dr-room' + (state.currentView === 'town' ? ' active' : '');
    plazaRow.innerHTML = `<div><div class="dr-room-name">🏥 3D 医院广场</div><div class="dr-room-sub">户外全景 · 9 栋大楼</div></div><div class="dr-room-cnt">总览</div>`;
    plazaRow.onclick = () => { document.getElementById('menuDrawer').classList.add('hidden'); enterView('town'); };
    box.appendChild(plazaRow);

    Object.values(MEDVILLE_DATA.rooms).forEach((room) => {
      const found = room.items.filter((i) => state.foundIds.includes(i.id)).length;
      const row = document.createElement('div');
      row.className = 'dr-room' + (state.currentView === room.id ? ' active' : '');
      row.innerHTML = `<div><div class="dr-room-name">${room.name}</div><div class="dr-room-sub">${room.en}</div></div><div class="dr-room-cnt">${found}/${room.items.length}</div>`;
      row.onclick = () => { document.getElementById('menuDrawer').classList.add('hidden'); enterView(room.id); };
      box.appendChild(row);
    });
  }

  function updateContextPill() {
    const pill = document.getElementById('contextPill');
    if (!pill) return;
    const q = getCurrentQuest();
    if (!q) { pill.classList.add('hidden'); return; }
    if (state.currentView === 'town') {
      const rName = MEDVILLE_DATA.rooms[q.room].name;
      document.getElementById('cpIcon').textContent = '🚪';
      document.getElementById('cpText').textContent = `进入 ${rName}`;
      pill.onclick = () => enterView(q.room);
      pill.classList.remove('hidden');
      return;
    }
    if (q.room === state.currentView) {
      const targetItem = MEDVILLE_DATA.rooms[q.room].items.find((x) => x.id === q.target);
      if (targetItem) {
        document.getElementById('cpIcon').textContent = targetItem.kind === 'npc' ? '💬' : targetItem.icon;
        document.getElementById('cpText').textContent = targetItem.kind === 'npc' ? `与 ${targetItem.label} 对话` : `查看 ${targetItem.label}`;
        pill.onclick = () => onSelect3D({ type: 'item', item: targetItem });
        pill.classList.remove('hidden');
        return;
      }
    }
    pill.classList.add('hidden');
  }

  function pickNewFindTarget() {
    const pool = state.currentView === 'town' ? getAllItems() : MEDVILLE_DATA.rooms[state.currentView].items;
    activeFindTarget = pool[Math.floor(Math.random() * pool.length)];
  }

  function renderObjective() {
    const badge = document.getElementById('objBadge');
    const en = document.getElementById('objEn');
    const zh = document.getElementById('objZh');
    const hintText = document.getElementById('objHintText');
    hintText.classList.add('hidden');

    if (state.mode === 'find') {
      if (!activeFindTarget) pickNewFindTarget();
      badge.textContent = '找物品挑战';
      en.textContent = `Find: ${activeFindTarget.en}`;
      zh.textContent = `请在场景里找到「${activeFindTarget.label}」并点击它！`;
      hintText.textContent = `提示：${activeFindTarget.plain}`;
      return;
    }

    if (state.mode === 'explore') {
      badge.textContent = '自由探索';
      en.textContent = state.currentView === 'town' ? 'Click any building to enter' : 'Click any 3D object or NPC';
      zh.textContent = state.currentView === 'town' ? '用 WASD 在广场散步，或直接点击任意大楼进去学习。' : '拖拽旋转视角，点任意器械/墙贴/患者即可发声收集。';
      hintText.textContent = '点底部「俯视图」可切换到上帝视角。';
      return;
    }

    if (state.questIndex >= MEDVILLE_DATA.quests.length) {
      badge.textContent = `已通关 ${MEDVILLE_DATA.quests.length}/${MEDVILLE_DATA.quests.length}`;
      en.textContent = 'Full shift complete — MedVille unlocked!';
      zh.textContent = '恭喜完成全院 6 大科室第一天值班！';
      hintText.textContent = '试试切换「找物品」挑战寻物。';
      return;
    }

    const q = MEDVILLE_DATA.quests[state.questIndex];
    badge.textContent = `值班任务 ${q.step}/${MEDVILLE_DATA.quests.length}`;
    en.textContent = q.title;
    zh.textContent = state.currentView === 'town' && q.room !== 'town'
      ? `请点击金色箭头指向的「${MEDVILLE_DATA.rooms[q.room].name}」进入！`
      : q.zh;
    hintText.textContent = q.hint;
  }

  function enterView(viewId) {
    state.currentView = viewId;
    activeFindTarget = null;
    saveState();
    MedVille3D.setView(viewId, state.foundIds, getCurrentQuest());
    renderDock();
    renderObjective();
    renderHud();
    updateContextPill();
    playChime('tap');
  }

  /* ---------- 3D 世界点击回调 ---------- */
  function onSelect3D(entry) {
    if (entry.type === 'building') {
      enterView(entry.id);
      return;
    }
    if (entry.type === 'exit') {
      enterView('town');
      return;
    }
    if (entry.type === 'eyetest') {
      gameTab = 'eyetest';
      openGames();
      return;
    }

    const item = entry.item;
    speak(item.en, 1.0);

    if (state.mode === 'find' && activeFindTarget) {
      if (item.id === activeFindTarget.id) {
        playChime('ok');
        addXp(15);
        markFound(item);
        showToast(`找对了！${item.en} (+15 XP)`);
        pickNewFindTarget();
        renderObjective();
        renderDock();
        MedVille3D.refreshState(state.foundIds, getCurrentQuest());
        return;
      } else {
        playChime('bad');
        showToast(`这是 ${item.label}，再找找 ${activeFindTarget.en}`);
        return;
      }
    }

    markFound(item);

    if (state.questIndex < MEDVILLE_DATA.quests.length) {
      const q = MEDVILLE_DATA.quests[state.questIndex];
      if (q.target === item.id) {
        state.questIndex += 1;
        addXp(25);
        playChime('win');
        showToast(`完成任务 ${q.step}/${MEDVILLE_DATA.quests.length}！(+25 XP)`);
        saveState();
      } else {
        playChime('tap');
      }
    } else {
      playChime('tap');
    }

    // 药房物理托盘 & 实时 3D POS 联动！
    if (state.currentView === 'pharmacy' && MedVille3D.updatePharmacyTray) {
      const hasAllergy = state.inventory.some((x) => x.id === 'inv-allergy');
      const count = Math.min(4, state.inventory.length + (item.id === 'ph-poster' ? 2 : 1));
      MedVille3D.updatePharmacyTray(count, hasAllergy);
    }
    renderDock();
    renderObjective();
    updateContextPill();
    MedVille3D.refreshState(state.foundIds, getCurrentQuest());

    activeItem = item;
    document.getElementById('itemKind').textContent =
      item.kind === 'npc' ? '可对话 NPC' : item.kind === 'poster' ? '墙面参照海报' : '3D 器械图鉴';
    document.getElementById('itemEmoji').textContent = item.icon;
    document.getElementById('itemEn').textContent = item.en;
    document.getElementById('itemIpa').textContent = item.ipa;
    document.getElementById('itemZh').textContent = item.zh;
    document.getElementById('itemPlain').textContent = item.plain;
    document.getElementById('itemRoot').textContent = item.root;
    document.getElementById('itemExample').textContent = item.example;
    document.getElementById('itemExampleZh').textContent = item.exampleZh;
    document.getElementById('btnOpenPoster').classList.toggle('hidden', !item.posterType);
    document.getElementById('btnStartTalk').classList.toggle('hidden', !item.dialogue);
    openModal('itemModal');
  }

  /* ---------- 逐词/短语点查对话 ---------- */
  function renderTokenizedInto(container, sentence) {
    container.innerHTML = '';
    const keys = Object.keys(MEDVILLE_DATA.lexicon).sort((a, b) => b.length - a.length);
    const escaped = keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
    let last = 0, m;
    while ((m = regex.exec(sentence)) !== null) {
      if (m.index > last) container.appendChild(document.createTextNode(sentence.slice(last, m.index)));
      const raw = m[0];
      const info = MEDVILLE_DATA.lexicon[raw.toLowerCase()];
      const span = document.createElement('span');
      span.className = 'tok known';
      span.textContent = raw;
      span.onclick = (e) => {
        e.stopPropagation();
        activeTokenEntry = { word: raw, ...info };
        document.getElementById('tpWord').textContent = raw;
        document.getElementById('tpIpa').textContent = `${info.ipa} · 临床：${info.clinical}`;
        document.getElementById('tpZh').textContent = info.zh;
        document.getElementById('tpNote').textContent = info.note;
        document.getElementById('tokenPopover').classList.remove('hidden');
        speak(raw, 1.0);
      };
      container.appendChild(span);
      last = regex.lastIndex;
    }
    if (last < sentence.length) container.appendChild(document.createTextNode(sentence.slice(last)));
  }

  function tokenizeSentence(sentence) {
    renderTokenizedInto(document.getElementById('talkTokens'), sentence);
  }

  function openDialogue(item) {
    const d = item.dialogue;
    document.getElementById('talkSpeaker').textContent = d.speaker;
    document.getElementById('talkVitals').textContent = d.vitals;
    document.getElementById('talkZh').textContent = d.zh;
    tokenizeSentence(d.line);
    const fb = document.getElementById('talkFeedback');
    fb.classList.add('hidden');
    const choicesEl = document.getElementById('talkChoices');
    choicesEl.innerHTML = '';
    d.choices.forEach((ch) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn serif';
      btn.textContent = ch.text;
      btn.onclick = () => {
        btn.classList.add(ch.ok ? 'ok' : 'bad');
        playChime(ch.ok ? 'ok' : 'bad');
        if (ch.ok) addXp(15);
        speak(ch.reply.replace(/[“”"]/g, ''), 1.0);
        document.getElementById('fbReply').textContent = ch.reply;
        document.getElementById('fbTip').textContent = ch.tip;
        fb.classList.remove('hidden');
      };
      choicesEl.appendChild(btn);
    });
    closeModal('itemModal');
    openModal('talkModal');
    renderQuickChat(item);
    speak(d.line, 1.0);
  }

  /* ---------- 升级版：多角色上下文智能聊天 + 实时术语/安全纠偏教练 ---------- */
  const JARGON_COACH = [
    ['dyspnea', 'shortness of breath'],
    ['diaphoresis', 'sweating'],
    ['syncope', 'fainting'],
    ['urticaria', 'hives'],
    ['hematuria', 'blood in the urine'],
    ['pruritus', 'itching'],
    ['edema', 'swelling'],
    ['anticoagulant', 'blood thinner'],
    ['diuretic', 'water pill'],
    ['analgesic', 'pain killer'],
    ['orthopnea', 'needing extra pillows']
  ];
  const sessionChecks = {};

  function replyAsNpc(item, userText) {
    const q = userText.toLowerCase();
    const id = item.id;
    const isPatient = id === 'er-patient';
    if (!sessionChecks[id]) sessionChecks[id] = new Set();

    let coach = [];
    // 1. 检测是否对患者说了生硬术语
    if (isPatient) {
      JARGON_COACH.forEach(([jargon, plain]) => {
        if (q.includes(jargon)) {
          coach.push(`面对患者建议把 "${jargon}" 换成大白话 "${plain}"`);
        }
      });
    }
    // 2. 检测高危禁用缩写
    if (/\b(qd|qod|iu|ms)\b/i.test(userText) || /\b\d+\s*u\b/i.test(userText)) {
      coach.push('⚠ 检测到高危禁用缩写（U / IU / QD / QOD / MS），请写全 units / daily');
    }
    // 3. 检测礼貌共情词
    const polite = /\b(please|could you|thank|understand|sorry|help|safe|gently)\b/i.test(userText);
    if (polite) coach.push('✓ 语气礼貌共情，加分！');

    let reply = '';
    if (/slow|repeat|again|pardon|sorry/.test(q)) {
      reply = item.dialogue.line;
      sessionChecks[id].add('复述确认');
      speak(reply, 0.78);
      return { reply, tip: coach.concat('已放慢复述原句（沟通修复加分）').join(' · ') };
    }
    if (/allerg/.test(q)) {
      sessionChecks[id].add('过敏史');
      reply = isPatient
        ? 'Yes, I am allergic to penicillin—it gives me hives and itchy skin.'
        : 'Allergies checked: Mr. Chen has a documented penicillin allergy (urticaria). Always verify before giving antibiotics or contrast dye.';
    } else if (/pain|hurt|where|scale|severe/.test(q)) {
      sessionChecks[id].add('疼痛评估');
      reply = isPatient
        ? 'It is about an 8 out of 10—heavy squeezing right behind my breastbone, spreading to my left arm.'
        : 'Document pain using OPQRST (onset, provocation, quality, radiation, severity 0–10, timing).';
    } else if (/onset|when|start|how long/.test(q)) {
      sessionChecks[id].add('发病时间');
      reply = isPatient
        ? 'It started about 40 minutes ago while I was climbing the stairs.'
        : 'Exact onset time is crucial—record it clearly in your SBAR handover.';
    } else if (/med|drug|pill|dose|unit|weight|take/.test(q)) {
      sessionChecks[id].add('用药核查');
      reply = id === 'pd-drmaya'
        ? 'Always calculate pediatric doses strictly by body weight in mg/kg.'
        : isPatient
          ? 'I take amlodipine 5 mg once a day for blood pressure. No blood thinners.'
          : 'Write units and daily in full—never abbreviate U or QD.';
    } else if (/plain|simple|mean|understand/.test(q)) {
      sessionChecks[id].add('通俗解释');
      reply = isPatient
        ? 'Thank you for keeping it simple! So it feels like pressure in my chest and short of breath.'
        : `In plain English, think of "${item.en}" as: "${item.plain}".`;
    } else if (/next|step|plan|do|sbar/.test(q)) {
      sessionChecks[id].add('下一步计划');
      reply = 'Next step: confirm vitals, read back any critical lab values, and give a crisp 60-second SBAR handover.';
    } else if (/how are|feel|tired|coffee|shift/.test(q)) {
      reply = id === 'cf-barista'
        ? 'Doing great! Enjoy a hot coffee after that long shift!'
        : isPatient
          ? 'Still pretty nervous, Doctor, but I feel safer now that you are here.'
          : 'All good on this end—thanks for checking in!';
    } else if (/hello|hi|hey/.test(q)) {
      reply = `Hi Doctor! Good to see you in ${MEDVILLE_DATA.rooms[state.currentView]?.name || 'MedVille'}. What would you like to ask about this case?`;
    } else if (id === 'ac-reviewer') {
      reply = 'That is a helpful point. Please make sure you clearly specify the page and line number in your revision letter.';
    } else {
      reply = isPatient
        ? 'I see, Doctor. Could you ask me about my pain, allergies, or when it started?'
        : `Good question. Remember to verify key facts aloud (${Array.from(sessionChecks[id]).join(' / ') || 'allergies, vitals, meds'}).`;
    }

    const doneStr = sessionChecks[id].size ? `已覆盖要点：${Array.from(sessionChecks[id]).join('、')}` : '';
    const tip = [doneStr, ...coach].filter(Boolean).join(' · ');
    speak(reply, 1.0);
    return { reply, tip };
  }

  function renderQuickChat(item) {
    const chips = document.getElementById('quickChatChips');
    const log = document.getElementById('chatLog');
    const input = document.getElementById('freeChatInput');
    log.innerHTML = '';
    input.value = '';
    chips.innerHTML = '';

    const send = (msg) => {
      const clean = (msg || '').trim();
      if (!clean) return;
      const u = document.createElement('div');
      u.className = 'chat-msg user serif';
      u.textContent = clean;
      log.appendChild(u);

      const { reply, tip } = replyAsNpc(item, clean);
      const n = document.createElement('div');
      n.className = 'chat-msg npc serif';
      const replySpan = document.createElement('span');
      renderTokenizedInto(replySpan, reply);
      n.appendChild(replySpan);

      const replayBtn = document.createElement('button');
      replayBtn.className = 'mini-btn';
      replayBtn.style.marginLeft = '8px';
      replayBtn.textContent = '🔊';
      replayBtn.onclick = () => speak(reply, 1.0);
      n.appendChild(replayBtn);

      if (tip) {
        const tipDiv = document.createElement('div');
        tipDiv.style.cssText = 'font-size:11px;color:#2c6e53;margin-top:4px;font-family:sans-serif';
        tipDiv.textContent = `· ${tip}`;
        n.appendChild(tipDiv);
      }
      log.appendChild(n);
      log.scrollTop = log.scrollHeight;
      const modalCard = log.closest('.modal-card');
      if (modalCard) modalCard.scrollTop = modalCard.scrollHeight;
      addXp(5);
      playChime('tap');
      input.value = '';
    };

    MEDVILLE_DATA.quickChatChips.forEach((txt) => {
      const b = document.createElement('button');
      b.className = 'q-chip serif';
      b.textContent = txt;
      b.onclick = () => send(txt);
      chips.appendChild(b);
    });
    document.getElementById('btnFreeChatSend').onclick = () => send(input.value);
    input.onkeydown = (e) => { if (e.key === 'Enter') send(input.value); };
  }

  function openPoster(type) {
    const p = MEDVILLE_DATA.posters[type];
    if (!p) return;
    document.getElementById('posterTitle').textContent = p.title;
    document.getElementById('posterSub').textContent = p.sub;
    const rows = document.getElementById('posterRows');
    rows.innerHTML = '';
    p.rows.forEach((r) => {
      const div = document.createElement('div');
      div.className = 'poster-row' + (r.danger ? ' danger' : '');
      div.innerHTML = `<div class="poster-k">${r.k}</div><div><div class="serif" style="font-weight:600">${r.label}</div><div style="font-size:12.5px;color:#545d58;margin-top:2px">${r.zh}</div></div>`;
      div.onclick = () => speak(r.label, 1.0);
      rows.appendChild(div);
    });
    document.getElementById('btnPosterSpeak').onclick = () => speak(p.sample, 1.0);
    closeModal('itemModal');
    openModal('posterModal');
  }

  function openPocket() {
    state.pocketUnread = false;
    saveState();
    renderHud();
    const list = document.getElementById('pocketList');
    if (!state.inventory.length) {
      list.innerHTML = '<div style="padding:20px;text-align:center;color:#838b86;font-size:13px">口袋还是空的。去点击急诊患者、监护仪或过敏腕带收集线索吧！</div>';
    } else {
      list.innerHTML = '';
      state.inventory.forEach((it) => {
        const div = document.createElement('div');
        div.className = 'pocket-item';
        div.innerHTML = `<div style="font-size:26px">${it.icon}</div><div style="flex:1"><div style="font-weight:700;font-size:14px">${it.name} <span style="font-size:11px;color:#1e5b5b;margin-left:6px">${it.text}</span></div><div class="serif" style="font-size:13px;color:#545d58;margin-top:4px">${it.en}</div></div><button class="mini-btn">🔊</button>`;
        div.querySelector('button').onclick = () => speak(it.en, 1.0);
        list.appendChild(div);
      });
    }
    openModal('pocketModal');
  }

  function renderCatalog() {
    const q = (document.getElementById('catalogSearch').value || '').trim().toLowerCase();
    const all = getAllItems().filter((it) => {
      const isFound = state.foundIds.includes(it.id);
      if (catalogFilter === 'found' && !isFound) return false;
      if (catalogFilter === 'todo' && isFound) return false;
      if (!q) return true;
      return it.en.toLowerCase().includes(q) || it.zh.includes(q) || it.label.includes(q) || it.roomName.includes(q);
    });
    const grid = document.getElementById('catalogGrid');
    grid.innerHTML = '';
    all.forEach((it) => {
      const isFound = state.foundIds.includes(it.id);
      const card = document.createElement('div');
      card.className = 'cat-card' + (isFound ? ' found' : '');
      card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:22px">${it.icon}</span><span style="font-size:10px;color:${isFound ? '#2c6e53' : '#838b86'}">${isFound ? '已发现' : '未发现'}</span></div><div class="serif" style="font-weight:600;margin-top:6px;font-size:15px">${it.en}</div><div style="font-size:12px;color:#545d58">${it.zh}</div><div style="font-size:11px;color:#838b86;margin-top:4px">${it.roomName} · 点击进入</div>`;
      card.onclick = () => {
        closeModal('catalogModal');
        enterView(it.roomId);
        speak(it.en, 1.0);
      };
      grid.appendChild(card);
    });
  }

  function renderDeck() {
    const tag = document.getElementById('deckCountTag');
    const body = document.getElementById('deckBody');
    if (!state.deck.length) {
      tag.textContent = '复习卡片 0 / 0';
      body.innerHTML = '<div style="padding:24px;text-align:center;color:#838b86">暂无卡片。</div>';
      return;
    }
    if (deckIdx >= state.deck.length) deckIdx = 0;
    const c = state.deck[deckIdx];
    tag.textContent = `复习卡片 ${deckIdx + 1} / ${state.deck.length}`;
    body.innerHTML = `<div class="srs-face"><div class="srs-word serif">${c.word}</div><div style="color:#838b86;font-size:13px;margin-top:4px">${c.ipa || ''}</div><button class="mini-btn" id="deckSpeakBtn" style="margin-top:12px">🔊 听发音</button>${deckFlipped ? `<div style="height:1px;background:#e3dcd0;margin:18px 0"></div><div style="font-size:18px;font-weight:700;color:#1e5b5b">${c.zh}</div><div style="font-size:13px;color:#545d58;margin-top:6px">口语对照：<span class="serif">${c.plain || '-'}</span></div><div class="serif" style="font-size:14px;margin-top:10px;color:#1f2421">${c.example || ''}</div>` : ''}</div><div class="modal-actions" style="justify-content:center">${!deckFlipped ? '<button class="btn-primary" id="deckFlipBtn">翻看释义与例句</button>' : '<button class="btn-secondary" id="deckHardBtn">再记一次</button><button class="btn-primary" id="deckEasyBtn">已掌握 →</button>'}</div>`;
    document.getElementById('deckSpeakBtn').onclick = () => speak(c.word, 1.0);
    if (!deckFlipped) {
      document.getElementById('deckFlipBtn').onclick = () => { deckFlipped = true; renderDeck(); };
    } else {
      document.getElementById('deckHardBtn').onclick = () => { deckIdx = (deckIdx + 1) % state.deck.length; deckFlipped = false; renderDeck(); speak(state.deck[deckIdx].word, 1.0); };
      document.getElementById('deckEasyBtn').onclick = () => { addXp(5); playChime('ok'); deckIdx = (deckIdx + 1) % state.deck.length; deckFlipped = false; renderDeck(); speak(state.deck[deckIdx].word, 1.0); };
    }
  }

  function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
  function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

  /* ---------- 初始化与事件绑定 ---------- */
  MedVille3D.init(
    document.getElementById('world3d'),
    document.getElementById('labelLayer'),
    { onSelect: onSelect3D }
  );
  if (state.avatar) MedVille3D.updateAvatar(state.avatar);

  // 每分钟累计活跃学习时长
  setInterval(() => {
    state.dailyMin += 1;
    saveState();
    renderHud();
  }, 60000);

  // 3D 角色换装面板
  function renderSwatches() {
    const build = (elId, key, list) => {
      const box = document.getElementById(elId);
      box.innerHTML = '';
      list.forEach((opt) => {
        const hexCss = '#' + opt.hex.toString(16).padStart(6, '0');
        const btn = document.createElement('button');
        btn.className = 'swatch-btn' + (state.avatar[key] === opt.hex ? ' active' : '');
        btn.innerHTML = `<span class="swatch-dot" style="background:${hexCss}"></span>${opt.name}`;
        btn.onclick = () => {
          state.avatar[key] = opt.hex;
          MedVille3D.updateAvatar(state.avatar);
          saveState();
          renderSwatches();
          playChime('tap');
        };
        box.appendChild(btn);
      });
    };
    build('swatchScrubs', 'scrubs', MEDVILLE_DATA.avatarOptions.scrubs);
    build('swatchCoats', 'coats', MEDVILLE_DATA.avatarOptions.coats);
    build('swatchHair', 'hair', MEDVILLE_DATA.avatarOptions.hair);
  }

  /* ---------- 临床英语小游戏（拼句 / 听写 / 术语快译） ---------- */
  let gameTab = 'builder';
  let gIdx = 0;
  let gChosen = [];
  let gPool = [];

  function openGames() {
    renderGame();
    openModal('gamesModal');
  }

  function renderGame() {
    document.querySelectorAll('#gameTabs .mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.g === gameTab));
    const body = document.getElementById('gameBody');

    if (gameTab === 'builder') {
      const list = MEDVILLE_DATA.miniGames.builder;
      const cur = list[gIdx % list.length];
      if (!gPool.length) {
        gPool = [...cur.tiles, ...cur.distractors]
          .map((t, i) => ({ id: 'gt' + i, text: t, used: false }))
          .sort((a, b) => (a.text.length % 3) - (b.text.length % 3));
        gChosen = [];
      }
      body.innerHTML = `
        <div class="game-box">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="badge-soft">${cur.label} · 问诊拼句</span>
            <button class="mini-btn" id="gPlayBtn">🔊 听目标句</button>
          </div>
          <div style="font-size:17px;font-weight:600;margin-top:10px">${cur.zh}</div>
          <div class="tile-zone" id="gChosenZone">${gChosen.length ? '' : '<span style="color:#838b86;font-size:13px">点击下方词块拼出句子</span>'}</div>
          <div class="tile-pool" id="gPoolZone"></div>
          <div class="modal-actions">
            <button class="btn-primary" id="gCheckBtn">核对并朗读</button>
            <button class="btn-outline" id="gNextBtn">下一题 →</button>
          </div>
          <div id="gResult" style="margin-top:10px;font-size:13px"></div>
        </div>
      `;
      const cz = document.getElementById('gChosenZone');
      gChosen.forEach((it) => {
        const b = document.createElement('button');
        b.className = 'g-tile chosen'; b.textContent = it.text;
        b.onclick = () => {
          gChosen = gChosen.filter((x) => x.id !== it.id);
          gPool = gPool.map((x) => x.id === it.id ? { ...x, used: false } : x);
          renderGame();
        };
        cz.appendChild(b);
      });
      const pz = document.getElementById('gPoolZone');
      gPool.forEach((it) => {
        const b = document.createElement('button');
        b.className = 'g-tile' + (it.used ? ' used' : ''); b.textContent = it.text;
        b.onclick = () => {
          if (it.used) return;
          gPool = gPool.map((x) => x.id === it.id ? { ...x, used: true } : x);
          gChosen.push(it);
          renderGame();
        };
        pz.appendChild(b);
      });
      document.getElementById('gPlayBtn').onclick = () => speak(cur.answer, 1.0);
      document.getElementById('gCheckBtn').onclick = () => {
        const built = gChosen.map((x) => x.text).join(' ').trim().toLowerCase();
        const ok = built === cur.answer.toLowerCase();
        playChime(ok ? 'ok' : 'bad');
        speak(cur.answer, 1.0);
        if (ok) addXp(15);
        document.getElementById('gResult').innerHTML = ok
          ? `<span style="color:#2c6e53;font-weight:600">✓ 完全正确！(+15 XP)</span>`
          : `<span style="color:#b44437">参考句：<span class="serif">${cur.answer}</span></span>`;
      };
      document.getElementById('gNextBtn').onclick = () => { gIdx += 1; gPool = []; renderGame(); };
      return;
    }

    if (gameTab === 'dictation') {
      const list = MEDVILLE_DATA.miniGames.dictation;
      const cur = list[gIdx % list.length];
      body.innerHTML = `
        <div class="game-box">
          <span class="badge-soft">${cur.label} · 短句听写</span>
          <div style="font-size:13px;color:#545d58;margin-top:8px">提示：${cur.hint}</div>
          <div class="modal-actions" style="margin-top:12px">
            <button class="btn-primary" id="dPlay">🔊 正常播放</button>
            <button class="btn-secondary" id="dSlow">0.75x 慢速</button>
          </div>
          <input class="search-input serif" id="dInput" style="width:100%;margin-top:12px" placeholder="听完输入完整英文句子..." />
          <div class="modal-actions">
            <button class="btn-primary" id="dCheck">核对答案</button>
            <button class="btn-outline" id="dNext">下一题 →</button>
          </div>
          <div id="dResult" style="margin-top:10px;font-size:13px"></div>
        </div>
      `;
      document.getElementById('dPlay').onclick = () => speak(cur.text, 1.0);
      document.getElementById('dSlow').onclick = () => speak(cur.text, 0.78);
      document.getElementById('dCheck').onclick = () => {
        const val = (document.getElementById('dInput').value || '').trim().toLowerCase().replace(/[.?!,]/g, '');
        const tgt = cur.text.toLowerCase().replace(/[.?!,]/g, '');
        const ok = val === tgt;
        playChime(ok ? 'ok' : 'bad');
        if (ok) addXp(15);
        document.getElementById('dResult').innerHTML = ok
          ? `<span style="color:#2c6e53;font-weight:600">✓ 听写满分！(+15 XP)</span>`
          : `<span style="color:#b44437">标准原句：<span class="serif">${cur.text}</span></span>`;
      };
      document.getElementById('dNext').onclick = () => { gIdx += 1; renderGame(); };
      speak(cur.text, 1.0);
      return;
    }

    // 视力表测验 (Snellen Eye Test — 致敬 Murmur Falls 诊室互动！)
    if (gameTab === 'eyetest') {
      const letters = ['E', 'F', 'P', 'T', 'O', 'Z', 'L', 'D', 'C'];
      const target = letters[gIdx % letters.length];
      body.innerHTML = `
        <div class="game-box" style="text-align:center">
          <span class="badge-soft">Snellen 视力表测验 · 20/200 → 20/30</span>
          <div style="font-size:13px;color:#545d58;margin:10px 0">听发音，在视力表上指认听到的字母！</div>
          <button class="btn-primary" id="eyePlay">🔊 朗读字母</button>
          <div style="background:#fff;border:3px solid #1e5b5b;border-radius:12px;padding:16px;margin:14px auto;max-width:260px">
            <div id="eyeGrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px"></div>
          </div>
          <div id="eyeResult" style="font-size:13px"></div>
          <div class="modal-actions" style="justify-content:center"><button class="btn-outline" id="eyeNext">下一个字母 →</button></div>
        </div>
      `;
      const grid = document.getElementById('eyeGrid');
      letters.forEach((lt) => {
        const b = document.createElement('button');
        b.className = 'g-tile serif';
        b.style.fontSize = '24px';
        b.style.fontWeight = '700';
        b.textContent = lt;
        b.onclick = () => {
          const ok = lt === target;
          playChime(ok ? 'ok' : 'bad');
          if (ok) addXp(10);
          document.getElementById('eyeResult').innerHTML = ok
            ? `<span style="color:#2c6e53;font-weight:700">✓ 正确！就是字母 ${target} (+10 XP)</span>`
            : `<span style="color:#b44437">听起来像 ${lt}，再听一次试试！</span>`;
        };
        grid.appendChild(b);
      });
      document.getElementById('eyePlay').onclick = () => speak(target, 0.85);
      document.getElementById('eyeNext').onclick = () => { gIdx += 1; renderGame(); };
      speak(target, 0.85);
      return;
    }

    // 处方扫雷 (ISMP 安全医嘱审核挑战)
    if (gameTab === 'ismp') {
      const list = MEDVILLE_DATA.miniGames.ismpQuiz;
      const cur = list[gIdx % list.length];
      body.innerHTML = `
        <div class="game-box">
          <span class="badge-soft">ISMP 处方安全扫雷 · 扮演临床药师</span>
          <div class="serif" style="font-size:24px;font-weight:700;margin:16px 0;padding:16px;background:#fff;border:2px dashed #cdc3b3;border-radius:12px;text-align:center">${cur.order}</div>
          <div class="modal-actions" style="justify-content:center">
            <button class="btn-primary" id="iSafe">✓ 安全可发药</button>
            <button class="btn-secondary" id="iUnsafe" style="background:#faecea;color:#b44437;border-color:#e6b8b2">⚠ 拦截高危缩写</button>
          </div>
          <div id="iResult" style="margin-top:12px;font-size:13px;line-height:1.5"></div>
          <div class="modal-actions" style="justify-content:center"><button class="btn-outline" id="iNext">下一张处方 →</button></div>
        </div>
      `;
      const check = (pickSafe) => {
        const ok = pickSafe === cur.safe;
        playChime(ok ? 'ok' : 'bad');
        if (ok) addXp(15);
        document.getElementById('iResult').innerHTML =
          `<div style="font-weight:700;color:${ok ? '#2c6e53' : '#b44437'}">${ok ? '✓ 判断准确！(+15 XP)' : '· 注意安全规范：'}</div>` +
          `<div>规范写法：<span class="serif" style="font-weight:600">${cur.fix}</span></div>` +
          `<div style="color:#545d58">${cur.why}</div>`;
      };
      document.getElementById('iSafe').onclick = () => check(true);
      document.getElementById('iUnsafe').onclick = () => check(false);
      document.getElementById('iNext').onclick = () => { gIdx += 1; renderGame(); };
      return;
    }

    // 术语 ↔ 大白话快译
    const list = MEDVILLE_DATA.miniGames.match;
    const cur = list[gIdx % list.length];
    const others = list.filter((x) => x.plain !== cur.plain).slice(0, 3).map((x) => x.plain);
    const opts = [cur.plain, ...others].sort((a, b) => a.length - b.length);
    body.innerHTML = `
      <div class="game-box">
        <span class="badge-soft">术语 → 患者大白话快译</span>
        <div class="serif" style="font-size:28px;font-weight:600;margin:14px 0 4px">${cur.clinical}</div>
        <div style="font-size:13px;color:#545d58;margin-bottom:12px">${cur.zh} <button class="mini-btn" id="mSpeak">🔊</button></div>
        <div class="choices-list" id="mOpts"></div>
        <div class="modal-actions"><button class="btn-outline" id="mNext">下一题 →</button></div>
      </div>
    `;
    document.getElementById('mSpeak').onclick = () => speak(cur.clinical, 1.0);
    const box = document.getElementById('mOpts');
    opts.forEach((o) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn serif';
      btn.textContent = o;
      btn.onclick = () => {
        const ok = o === cur.plain;
        btn.classList.add(ok ? 'ok' : 'bad');
        playChime(ok ? 'ok' : 'bad');
        speak(cur.plain, 1.0);
        if (ok) { addXp(10); showToast('翻译准确！(+10 XP)'); }
      };
      box.appendChild(btn);
    });
    document.getElementById('mNext').onclick = () => { gIdx += 1; renderGame(); };
  }

  document.getElementById('btnGames').onclick = openGames;
  document.querySelectorAll('#gameTabs .mode-btn').forEach((b) => {
    b.onclick = () => { gameTab = b.dataset.g; gPool = []; renderGame(); };
  });

  document.getElementById('btnAvatar').onclick = () => {
    renderSwatches();
    openModal('avatarModal');
  };

  document.getElementById('btnSettings').onclick = () => {
    document.querySelectorAll('#goalButtons .f-pill').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.goal) === state.dailyGoal);
      b.onclick = () => {
        state.dailyGoal = Number(b.dataset.goal);
        saveState();
        renderHud();
        document.querySelectorAll('#goalButtons .f-pill').forEach((x) => x.classList.toggle('active', x === b));
      };
    });
    openModal('settingsModal');
  };

  document.getElementById('btnExportJson').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'medville_progress.json';
    a.click();
    showToast('已导出进度备份 medville_progress.json');
  };

  document.getElementById('btnImportJson').onclick = () => {
    const raw = prompt('粘贴备份的 JSON 内容：');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      state = Object.assign({}, defaultState, parsed);
      saveState();
      if (state.avatar) MedVille3D.updateAvatar(state.avatar);
      enterView(state.currentView);
      showToast('已恢复进度备份');
      closeModal('settingsModal');
    } catch (e) {
      showToast('JSON 格式有误');
    }
  };

  document.getElementById('btnResetProgress').onclick = () => {
    if (confirm('确定重置全部学习进度吗？')) {
      localStorage.removeItem(STORAGE_KEY);
      state = Object.assign({}, defaultState);
      enterView('town');
      closeModal('settingsModal');
      showToast('进度已重置');
    }
  };

  document.getElementById('btnHomeMap').onclick = () => enterView('town');
  document.getElementById('btnMenu').onclick = () => { renderDock(); document.getElementById('menuDrawer').classList.remove('hidden'); };
  document.getElementById('btnCloseMenu').onclick = () => document.getElementById('menuDrawer').classList.add('hidden');
  document.getElementById('menuDrawer').onclick = (e) => { if (e.target.id === 'menuDrawer') e.target.classList.add('hidden'); };

  document.getElementById('btnToggleQuest').onclick = () => {
    const body = document.getElementById('qpBody');
    const hidden = body.classList.toggle('hidden');
    document.getElementById('qpCaret').textContent = hidden ? '▸' : '▾';
  };

  // 快捷临床礼貌短语（Emotes）+ 玩家头顶说话气泡
  const EMOTES = [
    'Hi, I am Dr. Lin!',
    'Please wait here.',
    'Any allergies?',
    'Take a deep breath.',
    'Could you repeat that?',
    'We will help you right away.'
  ];
  let bubbleTimer = null;
  function showPlayerBubble(txt) {
    const b = document.getElementById('playerBubble');
    b.textContent = txt;
    b.classList.remove('hidden');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => b.classList.add('hidden'), 2600);
  }
  const emGrid = document.getElementById('emoteGrid');
  EMOTES.forEach((txt) => {
    const btn = document.createElement('button');
    btn.className = 'em-btn serif';
    btn.textContent = txt;
    btn.onclick = () => {
      speak(txt, 1.0);
      showPlayerBubble(txt);
      document.getElementById('emotePopover').classList.add('hidden');
      addXp(2);
    };
    emGrid.appendChild(btn);
  });
  document.getElementById('btnEmotes').onclick = () => {
    document.getElementById('emotePopover').classList.toggle('hidden');
  };
  document.getElementById('btnQuickDeck').onclick = () => {
    deckFlipped = false; renderDeck(); openModal('deckModal');
    if (state.deck[deckIdx]) speak(state.deck[deckIdx].word, 1.0);
  };

  document.getElementById('btnTimeOfDay').onclick = () => {
    const m = MedVille3D.setTimeOfDay();
    const icon = m === 'day' ? '☀️' : m === 'sunset' ? '🌅' : '🌙';
    const label = m === 'day' ? '晴昼模式' : m === 'sunset' ? '黄昏模式' : '夜班模式';
    document.getElementById('btnTimeOfDay').textContent = icon;
    showToast(`已切换：${label}`);
  };

  document.getElementById('btnToggleCam').onclick = () => {
    const cam = MedVille3D.toggleCameraMode();
    showToast(cam === 'top' ? '已切换：俯视图' : (cam === 'follow' ? '已切换：跟随漫游' : '已切换：自由视角'));
  };

  document.querySelectorAll('#modeSwitch .mp-btn').forEach((btn) => {
    btn.onclick = () => {
      state.mode = btn.dataset.mode;
      if (state.mode === 'find') pickNewFindTarget();
      saveState();
      MedVille3D.refreshState(state.foundIds, getCurrentQuest());
      renderObjective();
      renderHud();
      updateContextPill();
      playChime('tap');
    };
  });

  document.getElementById('btnAccent').onclick = () => {
    state.accent = state.accent === 'en-US' ? 'en-GB' : 'en-US';
    saveState();
    renderHud();
    showToast(state.accent === 'en-US' ? '已切换美式发音 (US)' : '已切换英式发音 (UK)');
  };

  document.getElementById('btnObjAudio').onclick = () => speak(document.getElementById('objEn').textContent, 1.0);
  document.getElementById('btnObjHint').onclick = () => document.getElementById('objHintText').classList.toggle('hidden');

  document.getElementById('btnPocket').onclick = openPocket;
  document.getElementById('btnCatalog').onclick = () => { renderCatalog(); openModal('catalogModal'); };
  document.getElementById('catalogSearch').oninput = renderCatalog;
  document.querySelectorAll('.f-pill').forEach((p) => {
    p.onclick = () => {
      document.querySelectorAll('.f-pill').forEach((x) => x.classList.remove('active'));
      p.classList.add('active');
      catalogFilter = p.dataset.f;
      renderCatalog();
    };
  });

  document.getElementById('btnDeck').onclick = () => {
    deckFlipped = false; renderDeck(); openModal('deckModal');
    if (state.deck[deckIdx]) speak(state.deck[deckIdx].word, 1.0);
  };

  document.getElementById('btnItemSpeak').onclick = () => activeItem && speak(activeItem.en, 1.0);
  document.getElementById('btnItemSpeakSlow').onclick = () => activeItem && speak(activeItem.example || activeItem.en, 0.75);
  document.getElementById('btnItemSave').onclick = () => activeItem && saveToDeck({
    word: activeItem.en, ipa: activeItem.ipa, zh: activeItem.zh, plain: activeItem.plain, example: activeItem.example
  });
  document.getElementById('btnOpenPoster').onclick = () => activeItem && openPoster(activeItem.posterType);
  document.getElementById('btnStartTalk').onclick = () => activeItem && openDialogue(activeItem);

  document.getElementById('btnTalkSpeak').onclick = () => activeItem && speak(activeItem.dialogue.line, 1.0);
  document.getElementById('btnTalkSlow').onclick = () => activeItem && speak(activeItem.dialogue.line, 0.75);

  document.getElementById('tpSpeak').onclick = () => activeTokenEntry && speak(activeTokenEntry.word, 1.0);
  document.getElementById('tpSave').onclick = () => activeTokenEntry && saveToDeck({
    word: activeTokenEntry.word, ipa: activeTokenEntry.ipa, zh: activeTokenEntry.zh, plain: activeTokenEntry.plain, example: activeTokenEntry.note
  });
  document.getElementById('tpClose').onclick = () => document.getElementById('tokenPopover').classList.add('hidden');

  document.querySelectorAll('[data-close]').forEach((btn) => { btn.onclick = () => closeModal(btn.dataset.close); });
  document.querySelectorAll('.modal-mask').forEach((mask) => { mask.onclick = (e) => { if (e.target === mask) mask.classList.add('hidden'); }; });

  // 首帧进入 3D 医院小镇广场！
  enterView(state.currentView);
})();
