/**
 * MedVille Online — 简化版实时多人位置同步协议客户端 (Clean-room implementation)
 * 设计参考：
 * - 5 Hz 上报 (SEND_MS = 200ms) + 250ms 渲染插值延迟 (INTERP_DELAY_MS = 250ms)
 * - 厘米级整数坐标 (x/z * 100) + 整数角度 (degrees) 精简 JSON 帧
 * - 每位远端玩家最多保留 6 个采样点进行平滑位置/朝向插值
 * - 无自由聊天框，仅支持预设医学短语/动作广播 (emote)
 * - 内置指数退避重连 + 离线演练模式 (demoMode)
 */
(function (global) {
  'use strict';

  const SEND_MS = 200;
  const INTERP_DELAY_MS = 250;
  const PING_MS = 25000;
  const MAX_SAMPLES = 6;
  const RETRY_SECONDS = [2, 5, 15, 30, 60, 120];
  const PI = Math.PI;

  const PRESET_EMOTES = {
    wave:    { icon: '👋', en: 'On shift!',      zh: '值班中！' },
    consult: { icon: '🩺', en: 'Need consult',   zh: '请求会诊' },
    roger:   { icon: '✅', en: 'Copy that',      zh: '收到！' },
    coffee:  { icon: '☕', en: 'Coffee break',   zh: '喝口咖啡' }
  };

  function normAngle(a) {
    return Math.atan2(Math.sin(a), Math.cos(a));
  }

  function lerpAngle(a, b, t) {
    return a + normAngle(b - a) * t;
  }

  function toDegrees(rad) {
    return ((Math.round((rad * 180) / PI) % 360) + 360) % 360;
  }

  function createClient(opts = {}) {
    const players = new Map(); // id -> { id, name, role, color, samples: [{t,x,z,r}], emote, emoteUntil }
    const listeners = new Set();

    let socket = null;
    let status = 'idle'; // idle | connecting | open | demo | waiting | closed
    let myId = null;
    let roomCopy = 1;
    let retries = 0;
    let sendTimer = null;
    let pingTimer = null;
    let retryTimer = null;
    let demoTimer = null;
    let lastSentKey = '';
    let currentUrl = opts.wsUrl || defaultWsUrl();
    let currentPlace = opts.place || 'town';
    let myName = opts.name || `Dr.${Math.floor(100 + Math.random() * 899)}`;

    function defaultWsUrl() {
      const proto = global.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = global.location.host || '127.0.0.1:8787';
      return `${proto}//${host}/ws`;
    }

    function emit() {
      const snap = getSnapshot();
      for (const fn of listeners) {
        try { fn(snap); } catch (_) {}
      }
    }

    function pushSample(player, x, z, r, now) {
      const samples = player.samples;
      const last = samples[samples.length - 1];
      if (last && now - last.t > 2 * SEND_MS) {
        // 补插保持点防止长时间停顿后突然瞬移
        samples.push({ t: now - SEND_MS, x: last.x, z: last.z, r: last.r });
      }
      samples.push({ t: now, x, z, r });
      while (samples.length > MAX_SAMPLES) samples.shift();
    }

    function addOrUpdatePlayer(p, now) {
      if (!p || typeof p.id !== 'string' || p.id === myId) return;
      const x = Number(p.x) / 100;
      const z = Number(p.z) / 100;
      const r = (Number(p.r) || 0) * (PI / 180);
      if (!Number.isFinite(x) || !Number.isFinite(z)) return;
      let rec = players.get(p.id);
      if (!rec) {
        rec = {
          id: p.id,
          name: String(p.n || p.id).slice(0, 20),
          role: String(p.role || 'Resident'),
          color: p.color || 0x2b7a78,
          samples: [],
          emote: null,
          emoteUntil: 0
        };
        players.set(p.id, rec);
      }
      pushSample(rec, x, z, r, now);
    }

    function handleMessage(raw) {
      if (raw === 'pong' || typeof raw !== 'string') return;
      let m;
      try { m = JSON.parse(raw); } catch (_) { return; }
      if (!m || typeof m !== 'object') return;
      const now = performance.now();

      if (m.t === 'w') {
        myId = m.id;
        roomCopy = Number(m.copy) || 1;
        status = 'open';
        retries = 0;
        players.clear();
        if (Array.isArray(m.p)) {
          for (const p of m.p) addOrUpdatePlayer(p, now);
        }
        startLoops();
        emit();
      } else if (m.t === 'j') {
        addOrUpdatePlayer(m.p, now);
        emit();
      } else if (m.t === 'm') {
        addOrUpdatePlayer(m, now);
      } else if (m.t === 'd' && Array.isArray(m.p)) {
        for (const item of m.p) addOrUpdatePlayer(item, now);
      } else if (m.t === 'l' && typeof m.id === 'string') {
        players.delete(m.id);
        emit();
      } else if (m.t === 'e' && typeof m.id === 'string' && PRESET_EMOTES[m.k]) {
        const rec = players.get(m.id);
        if (rec) {
          rec.emote = m.k;
          rec.emoteUntil = now + 3500;
          emit();
        }
      }
    }

    function sendSelf(force = false) {
      if (!socket || socket.readyState !== WebSocket.OPEN) return;
      const pos = opts.getLocalTransform ? opts.getLocalTransform() : null;
      if (!pos) return;
      const x = Math.round(pos.x * 100);
      const z = Math.round(pos.z * 100);
      const r = toDegrees(pos.yaw || 0);
      const key = `${x}:${z}:${r}`;
      if (!force && key === lastSentKey) return;
      lastSentKey = key;
      try {
        socket.send(JSON.stringify({ t: 'm', x, z, r }));
      } catch (_) {}
    }

    function startLoops() {
      stopLoops();
      sendSelf(true);
      sendTimer = global.setInterval(() => sendSelf(false), SEND_MS);
      pingTimer = global.setInterval(() => {
        try { if (socket && socket.readyState === WebSocket.OPEN) socket.send('ping'); } catch (_) {}
      }, PING_MS);
    }

    function stopLoops() {
      if (sendTimer) { global.clearInterval(sendTimer); sendTimer = null; }
      if (pingTimer) { global.clearInterval(pingTimer); pingTimer = null; }
      if (retryTimer) { global.clearTimeout(retryTimer); retryTimer = null; }
    }

    function stopDemo() {
      if (demoTimer) { global.clearInterval(demoTimer); demoTimer = null; }
    }

    function disconnect() {
      stopLoops();
      stopDemo();
      if (socket) {
        socket.onopen = socket.onmessage = socket.onclose = socket.onerror = null;
        try { socket.close(1000); } catch (_) {}
        socket = null;
      }
      myId = null;
      players.clear();
      status = 'idle';
      emit();
    }

    function connect(url) {
      disconnect();
      if (url) currentUrl = url;
      status = 'connecting';
      emit();
      const target = `${currentUrl}?place=${encodeURIComponent(currentPlace)}&n=${encodeURIComponent(myName)}&copy=${roomCopy}`;
      try {
        const ws = new WebSocket(target);
        socket = ws;
        ws.onmessage = (ev) => handleMessage(ev.data);
        ws.onclose = () => {
          if (socket !== ws) return;
          stopLoops();
          socket = null;
          players.clear();
          if (retries < RETRY_SECONDS.length) {
            status = 'waiting';
            const delay = RETRY_SECONDS[retries++];
            retryTimer = global.setTimeout(() => connect(currentUrl), delay * 1000);
          } else {
            status = 'closed';
          }
          emit();
        };
        ws.onerror = () => {
          // 由 onclose 统一触发退避重连
        };
      } catch (_) {
        status = 'closed';
        emit();
      }
    }

    function startDemo() {
      disconnect();
      status = 'demo';
      myId = 'local-self';
      const now = performance.now();
      const bots = [
        { id: 'bot-maya',  n: 'Dr.Maya',  role: 'Attending', color: 0x0f766e, phase: 0.4, radius: 7.5 },
        { id: 'bot-leo',   n: 'Nurse.Leo', role: 'RN · ER',  color: 0x2563eb, phase: 3.1, radius: 9.2 }
      ];
      for (const b of bots) {
        addOrUpdatePlayer({
          id: b.id, n: b.n, role: b.role, color: b.color,
          x: Math.round(Math.cos(b.phase) * b.radius * 100),
          z: Math.round(Math.sin(b.phase) * b.radius * 100),
          r: toDegrees(-b.phase)
        }, now);
      }
      let tick = 0;
      demoTimer = global.setInterval(() => {
        tick++;
        const t = performance.now();
        for (const b of bots) {
          const ang = b.phase + tick * 0.045;
          const x = Math.cos(ang) * b.radius;
          const z = Math.sin(ang) * b.radius;
          const yaw = Math.atan2(-Math.sin(ang), Math.cos(ang));
          addOrUpdatePlayer({
            id: b.id, n: b.n, role: b.role, color: b.color,
            x: Math.round(x * 100),
            z: Math.round(z * 100),
            r: toDegrees(yaw)
          }, t);
        }
        if (tick % 35 === 0) {
          const pick = bots[tick % bots.length];
          const keys = Object.keys(PRESET_EMOTES);
          const rec = players.get(pick.id);
          if (rec) {
            rec.emote = keys[tick % keys.length];
            rec.emoteUntil = t + 3200;
          }
        }
        emit();
      }, SEND_MS);
      emit();
    }

    function sendEmote(key) {
      if (!PRESET_EMOTES[key]) return false;
      if (status === 'open' && socket && socket.readyState === WebSocket.OPEN) {
        try { socket.send(JSON.stringify({ t: 'e', k: key })); return true; } catch (_) {}
      }
      if (status === 'demo') {
        const now = performance.now();
        for (const rec of players.values()) {
          rec.emote = 'roger';
          rec.emoteUntil = now + 2600;
        }
        emit();
        return true;
      }
      return false;
    }

    function setPlace(place) {
      if (place === currentPlace) return;
      currentPlace = place || 'town';
      if (status === 'open') connect(currentUrl);
    }

    /**
     * 按 RENDER_TIME = now - INTERP_DELAY_MS 对远端玩家采样窗口做平滑插值
     */
    function getInterpolatedPlayers(now = performance.now()) {
      const renderTime = now - INTERP_DELAY_MS;
      const out = [];
      for (const rec of players.values()) {
        const s = rec.samples;
        if (!s.length) continue;
        let x = s[s.length - 1].x;
        let z = s[s.length - 1].z;
        let r = s[s.length - 1].r;
        if (s.length >= 2 && renderTime <= s[s.length - 1].t) {
          let a = s[0], b = s[1];
          for (let i = 1; i < s.length; i++) {
            if (s[i].t >= renderTime) { a = s[i - 1]; b = s[i]; break; }
            a = s[i - 1]; b = s[i];
          }
          const span = Math.max(1, b.t - a.t);
          const t = Math.min(1, Math.max(0, (renderTime - a.t) / span));
          x = a.x + (b.x - a.x) * t;
          z = a.z + (b.z - a.z) * t;
          r = lerpAngle(a.r, b.r, t);
        }
        const emote = rec.emote && rec.emoteUntil > now ? PRESET_EMOTES[rec.emote] : null;
        out.push({ id: rec.id, name: rec.name, role: rec.role, color: rec.color, x, z, yaw: r, emote });
      }
      return out;
    }

    function getSnapshot() {
      return {
        status,
        url: currentUrl,
        place: currentPlace,
        copy: roomCopy,
        myId,
        playerCount: players.size + (myId ? 1 : 0),
        remoteCount: players.size
      };
    }

    return {
      SEND_MS,
      INTERP_DELAY_MS,
      MAX_SAMPLES,
      PRESET_EMOTES,
      connect,
      startDemo,
      disconnect,
      sendEmote,
      setPlace,
      getInterpolatedPlayers,
      getSnapshot,
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); }
    };
  }

  global.MedVilleOnline = {
    SEND_MS,
    INTERP_DELAY_MS,
    MAX_SAMPLES,
    PRESET_EMOTES,
    createClient
  };
})(window);
