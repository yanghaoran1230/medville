/**
 * MedVille Arch Panel — 联机同步 & FSRS 复习迷你悬浮面板
 * 将 MedVilleOnline (WebSocket + 插值) 与 MedVilleFSRS (间隔重复) 无侵入接入现有 3D 舞台。
 */
(function (global) {
  'use strict';

  function injectStyles() {
    if (document.getElementById('mv-arch-style')) return;
    const style = document.createElement('style');
    style.id = 'mv-arch-style';
    style.textContent = `
      .mv-arch-dock {
        position: absolute; left: 12px; bottom: 64px; z-index: 28;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: #f8fafc; pointer-events: auto;
      }
      .mv-arch-pill {
        display: inline-flex; align-items: center; gap: 8px;
        background: rgba(15, 23, 42, 0.84); backdrop-filter: blur(8px);
        border: 1px solid rgba(148, 163, 184, 0.28); border-radius: 999px;
        padding: 6px 12px; font-size: 12px; cursor: pointer; color: #f8fafc;
        box-shadow: 0 6px 18px rgba(0,0,0,0.28);
      }
      .mv-arch-dot { width: 8px; height: 8px; border-radius: 50%; background: #94a3b8; }
      .mv-arch-dot.live { background: #22c55e; }
      .mv-arch-dot.demo { background: #38bdf8; }
      .mv-arch-card {
        margin-bottom: 8px; width: 286px;
        background: rgba(15, 23, 42, 0.92); backdrop-filter: blur(10px);
        border: 1px solid rgba(148, 163, 184, 0.3); border-radius: 14px;
        padding: 12px; font-size: 12px; box-shadow: 0 12px 28px rgba(0,0,0,0.38);
      }
      .mv-arch-card.hidden { display: none; }
      .mv-arch-row { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 8px; }
      .mv-arch-btns { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; }
      .mv-arch-btn {
        background: rgba(51, 65, 85, 0.9); color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.28); border-radius: 8px;
        padding: 5px 8px; font-size: 11px; cursor: pointer;
      }
      .mv-arch-btn:hover { background: rgba(15, 118, 110, 0.9); }
      .mv-arch-btn.primary { background: #0f766e; border-color: #14b8a6; }
      .mv-arch-fsrs-box {
        margin-top: 8px; padding-top: 8px;
        border-top: 1px solid rgba(148, 163, 184, 0.2);
      }
      .mv-arch-term { font-size: 16px; font-weight: 700; color: #5eead4; margin: 4px 0 2px; }
      .mv-arch-muted { color: #cbd5e1; font-size: 11px; }
    `;
    document.head.appendChild(style);
  }

  function boot() {
    if (!global.MedVilleOnline || !global.MedVilleFSRS) return;
    const host = document.querySelector('.vh-center') || document.body;
    injectStyles();

    const online = global.MedVilleOnline.createClient({
      place: 'town',
      getLocalTransform: () =>
        global.MedVille3D && typeof global.MedVille3D.getPlayerTransform === 'function'
          ? global.MedVille3D.getPlayerTransform()
          : null
    });

    const dock = document.createElement('div');
    dock.className = 'mv-arch-dock';
    dock.innerHTML = `
      <div class="mv-arch-card hidden" id="mvArchCard">
        <div class="mv-arch-row">
          <strong>🌐 联机 & FSRS 架构面板</strong>
          <button class="mv-arch-btn" id="mvArchClose">收起</button>
        </div>
        <div class="mv-arch-muted" id="mvArchOnlineText">状态：演练模式（点击可切换真实 WS）</div>
        <div class="mv-arch-btns">
          <button class="mv-arch-btn primary" id="mvArchDemoBtn">演练模式</button>
          <button class="mv-arch-btn" id="mvArchWsBtn">连接本地 WS</button>
        </div>
        <div class="mv-arch-muted">预设动作（无自由聊天框）：</div>
        <div class="mv-arch-btns" id="mvArchEmotes"></div>
        <div class="mv-arch-fsrs-box">
          <div class="mv-arch-row" style="margin-bottom:4px">
            <strong>🧠 FSRS 间隔重复</strong>
            <span class="mv-arch-muted" id="mvArchFsrsStat"></span>
          </div>
          <div id="mvArchFsrsCard"></div>
        </div>
      </div>
      <button class="mv-arch-pill" id="mvArchToggle" title="打开联机同步与 FSRS 面板">
        <span class="mv-arch-dot demo" id="mvArchDot"></span>
        <span id="mvArchPillText">联机 · FSRS</span>
      </button>
    `;
    host.appendChild(dock);

    const card = dock.querySelector('#mvArchCard');
    const dot = dock.querySelector('#mvArchDot');
    const pillText = dock.querySelector('#mvArchPillText');
    const onlineText = dock.querySelector('#mvArchOnlineText');
    const demoBtn = dock.querySelector('#mvArchDemoBtn');
    const wsBtn = dock.querySelector('#mvArchWsBtn');
    const emotesBox = dock.querySelector('#mvArchEmotes');
    const fsrsStat = dock.querySelector('#mvArchFsrsStat');
    const fsrsCard = dock.querySelector('#mvArchFsrsCard');

    dock.querySelector('#mvArchToggle').addEventListener('click', () => {
      card.classList.toggle('hidden');
      renderFsrs();
    });
    dock.querySelector('#mvArchClose').addEventListener('click', () => card.classList.add('hidden'));
    demoBtn.addEventListener('click', () => online.startDemo());
    wsBtn.addEventListener('click', () => online.connect('ws://127.0.0.1:8787/ws'));

    Object.entries(global.MedVilleOnline.PRESET_EMOTES).forEach(([key, info]) => {
      const b = document.createElement('button');
      b.className = 'mv-arch-btn';
      b.textContent = `${info.icon} ${info.zh}`;
      b.addEventListener('click', () => online.sendEmote(key));
      emotesBox.appendChild(b);
    });

    function renderOnline(snap) {
      const isLive = snap.status === 'open' || snap.status === 'connecting' || snap.status === 'waiting';
      demoBtn.classList.toggle('primary', snap.status === 'demo');
      wsBtn.classList.toggle('primary', isLive);
      dot.className = 'mv-arch-dot ' + (snap.status === 'open' ? 'live' : snap.status === 'demo' ? 'demo' : '');
      const st = global.MedVilleFSRS.getStats();
      const label =
        snap.status === 'open' ? `WS 在线 ${snap.playerCount} 人` :
        snap.status === 'demo' ? `演练 ${snap.remoteCount} 人` :
        snap.status === 'connecting' ? 'WS 连接中...' :
        snap.status === 'waiting' ? 'WS 重连等待' : '离线';
      pillText.textContent = `${label} · 待复习 ${st.due}`;
      onlineText.textContent = `状态：${label} | 房间：${snap.place}#${snap.copy} | 采样缓冲：${global.MedVilleOnline.INTERP_DELAY_MS}ms`;
    }

    function renderFsrs() {
      const st = global.MedVilleFSRS.getStats();
      fsrsStat.textContent = `待复习 ${st.due}/${st.total} · R≈${st.avgRetrievability}%`;
      const due = global.MedVilleFSRS.getDueCards();
      if (!due.length) {
        fsrsCard.innerHTML = `<div class="mv-arch-muted">🎉 今日待复习卡片已清空！</div>`;
        return;
      }
      const c = due[0];
      const preview = global.MedVilleFSRS.previewRatings(c.cardId);
      fsrsCard.innerHTML = `
        <div class="mv-arch-term">${c.term}</div>
        <div class="mv-arch-muted">${c.zh} · 稳定性 S=${c.stability}d · 难度 D=${c.difficulty || 0}</div>
        <div class="mv-arch-btns">
          <button class="mv-arch-btn" data-r="again">忘记 (${preview.again.label})</button>
          <button class="mv-arch-btn" data-r="hard">困难 (${preview.hard.label})</button>
          <button class="mv-arch-btn primary" data-r="good">记住 (${preview.good.label})</button>
          <button class="mv-arch-btn" data-r="easy">轻松 (${preview.easy.label})</button>
        </div>
      `;
      fsrsCard.querySelectorAll('button[data-r]').forEach((btn) => {
        btn.addEventListener('click', () => {
          global.MedVilleFSRS.review(c.cardId, btn.dataset.r);
          renderFsrs();
          renderOnline(online.getSnapshot());
        });
      });
    }

    online.subscribe(renderOnline);
    online.startDemo(); // 默认启动平滑插值演练模式，无需额外开服务端即可看到效果
    renderFsrs();

    // 帧循环同步远端玩家到 Three.js 场景
    function tick() {
      if (global.MedVille3D && typeof global.MedVille3D.syncRemotePlayers === 'function') {
        global.MedVille3D.syncRemotePlayers(online.getInterpolatedPlayers());
      }
      global.requestAnimationFrame(tick);
    }
    global.requestAnimationFrame(tick);

    global.MedVilleArch = { online, fsrs: global.MedVilleFSRS };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
