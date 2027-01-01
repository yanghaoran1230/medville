// 默医镇 · MedVille 3D — 高品质建筑级低多边形 WebGL 引擎 (v3)
// 深度对标 Murmur Falls 审美：
// - ACESFilmic 电影级暖阳色调 + 天空渐变穹顶 + 2048 柔影
// - 程序化高清 PBR 纹理：石板广场、屋顶瓦片、条纹遮阳篷、玻璃窗格、招牌、木地板、瓷砖、ECG 波形、胸片
// - 9 栋精细医院建筑 + 咖啡露天遮阳伞座 + 救护车 + 停机坪 + 喷泉水波 + 路灯长椅花坛 + 漂浮云朵
// - 手机点击地面行走（Tap-to-Move）+ 双指缩放 + 单指旋转 + WASD 键盘行走 + 实时 3D 角色换装

(function (global) {
  let scene, camera, renderer, raycaster, mouse;
  let containerEl, labelLayerEl;
  let activeGroup = null;
  let groundMesh = null;
  let moveRing = null;
  let playerGroup = null;
  let questArrow = null;

  let interactables = [];
  let animatedItems = [];
  let npcs = [];
  let ecgCanvasCtx = null;
  let ecgTexture = null;
  let ecgPhase = 0;

  let currentMode = 'town';
  let cameraMode = 'orbit';
  let callbacks = {};
  let hoveredEntry = null;
  let avatarStyle = { coat: 0xffffff, scrubs: 0x1e5b5b, hair: 0x2e231d };

  let camYaw = 0.56;
  let camPitch = 0.48;
  let camDist = 36;
  let camTarget = new THREE.Vector3(0, 1.8, 0);
  let targetCamPos = new THREE.Vector3();

  let isDragging = false;
  let dragMoved = false;
  let lastX = 0, lastY = 0;
  let lastPinchDist = null;
  const keys = {};
  let playerPos = new THREE.Vector3(0, 0, 3.2);
  let moveTarget = null;
  let walkCycle = 0;
  let moveRingLife = 0;
  const clock = new THREE.Clock();

  /* ==================== 程序化高清纹理工厂 ==================== */
  function makeSkyDomeTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#7ab0cf');
    g.addColorStop(0.38, '#b8dceb');
    g.addColorStop(0.62, '#f2ead9');
    g.addColorStop(1.0, '#e3d9c3');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 512);
    return new THREE.CanvasTexture(c);
  }

  function makeGrassTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#92b87e';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,248,210,0.12)' : 'rgba(62,102,52,0.12)';
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 6, 3 + Math.random() * 5);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(9, 9);
    return t;
  }

  function makeCobbleTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dfd5c3';
    ctx.fillRect(0, 0, 256, 256);
    const colors = ['#ece4d5', '#e4dac7', '#dfd4bf', '#f0e9db'];
    for (let y = 0; y < 256; y += 32) {
      const offset = (y / 32) % 2 === 0 ? 0 : 16;
      for (let x = -16; x < 256; x += 32) {
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.fillRect(x + offset + 2, y + 2, 28, 28);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 5);
    return t;
  }

  function makeAwningStripeTexture(hexA, hexB = '#faf7f0') {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 128; x += 16) {
      ctx.fillStyle = (x / 16) % 2 === 0 ? hexA : hexB;
      ctx.fillRect(x, 0, 16, 64);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeSignTexture(text, bgHex, fgHex = '#ffffff') {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = fgHex;
    ctx.font = 'bold 28px Georgia, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 34);
    return new THREE.CanvasTexture(c);
  }

  function makeWindowTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 128, 128);
    g.addColorStop(0, '#c8e6f2');
    g.addColorStop(0.55, '#8ec0d4');
    g.addColorStop(1, '#fff1cf');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    // 窗格木框
    ctx.strokeStyle = '#f8f4eb';
    ctx.lineWidth = 10;
    ctx.strokeRect(4, 4, 120, 120);
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 128); ctx.moveTo(0, 64); ctx.lineTo(128, 64); ctx.stroke();
    return new THREE.CanvasTexture(c);
  }

  function makeTileTexture(baseHex, lineHex, repeats = 6) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 3;
    for (let x = 0; x < 256; x += 64) {
      for (let y = 0; y < 256; y += 64) {
        ctx.strokeRect(x + 1, y + 1, 62, 62);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeats, repeats);
    return t;
  }

  function makeWoodTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const planks = ['#d8bc93', '#d0b38a', '#e0c59c', '#caa97f'];
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = planks[(y / 32) % planks.length];
      ctx.fillRect(0, y, 256, 30);
      ctx.fillStyle = 'rgba(105,72,40,0.2)';
      ctx.fillRect(0, y + 30, 256, 2);
      const join = ((y / 32) * 73) % 220 + 18;
      ctx.fillRect(join, y, 2, 30);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 4);
    return t;
  }

  function makeHelipadTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5a6668';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(128, 128, 96, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 124px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('H', 128, 134);
    return new THREE.CanvasTexture(c);
  }

  function makePosterTexture(title, lines, accent = '#1e5b5b', bg = '#faf7f0') {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 320;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = accent; ctx.lineWidth = 12; ctx.strokeRect(8, 8, 496, 304);
    ctx.fillStyle = accent; ctx.fillRect(14, 14, 484, 58);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px Georgia, sans-serif'; ctx.fillText(title, 28, 52);
    ctx.fillStyle = '#1f2421'; ctx.font = '24px sans-serif';
    lines.forEach((ln, i) => ctx.fillText(ln, 30, 114 + i * 44));
    return new THREE.CanvasTexture(c);
  }

  function makeXrayTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#18242a'; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#92aeb8';
    ctx.beginPath(); ctx.ellipse(88, 128, 44, 72, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(168, 128, 44, 72, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(225,245,255,0.48)'; ctx.lineWidth = 5;
    for (let y = 78; y < 185; y += 22) { ctx.beginPath(); ctx.arc(128, y, 78, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    ctx.fillStyle = 'rgba(245,252,255,0.78)'; ctx.beginPath(); ctx.arc(92, 162, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5ef29e'; ctx.font = 'bold 16px monospace'; ctx.fillText('RLL CONSOL.', 16, 238);
    return new THREE.CanvasTexture(c);
  }

  function createEcgTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 160;
    ecgCanvasCtx = c.getContext('2d');
    ecgTexture = new THREE.CanvasTexture(c);
    updateEcgCanvas();
    return ecgTexture;
  }

  function updateEcgCanvas() {
    if (!ecgCanvasCtx) return;
    const ctx = ecgCanvasCtx;
    ctx.fillStyle = '#0c1b1a'; ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = 'rgba(72,180,140,0.16)'; ctx.lineWidth = 1;
    for (let x = 0; x < 256; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 160); ctx.stroke(); }
    for (let y = 0; y < 160; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
    ctx.fillStyle = '#6cf0aa'; ctx.font = 'bold 18px monospace'; ctx.fillText('HR 104', 12, 24);
    ctx.fillStyle = '#58c7f3'; ctx.fillText('SpO2 94%', 110, 24);
    ctx.fillStyle = '#ffd166'; ctx.font = '14px monospace'; ctx.fillText('BP 152/94', 12, 146);
    ctx.strokeStyle = '#5ef29e'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = 0; x < 256; x += 2) {
      const p = ((x + ecgPhase) % 64) / 64;
      let y = 86;
      if (p > 0.18 && p < 0.26) y -= 8 * Math.sin(((p - 0.18) / 0.08) * Math.PI);
      else if (p > 0.34 && p < 0.38) y += 10;
      else if (p >= 0.38 && p < 0.43) y -= 42;
      else if (p >= 0.43 && p < 0.48) y += 16;
      else if (p > 0.56 && p < 0.7) y -= 12 * Math.sin(((p - 0.56) / 0.14) * Math.PI);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ecgTexture.needsUpdate = true;
  }

  function mat(color, roughness = 0.72, metalness = 0.04) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  function addBox(parent, w, h, d, x, y, z, color, shadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'object' ? color : mat(color));
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // 更圆润精致的 3D 医生 / 护士 / 患者小人
  function makeCharacter(opts = {}) {
    const g = new THREE.Group();
    const skin = opts.skin || 0xf2c9a8;
    const coat = opts.coat !== undefined ? opts.coat : 0xffffff;
    const scrubs = opts.scrubs !== undefined ? opts.scrubs : 0x1e5b5b;
    const hair = opts.hair !== undefined ? opts.hair : 0x3b2f2a;

    // 鞋子
    addBox(g, 0.22, 0.12, 0.3, -0.15, 0.06, 0.04, 0x353b3a);
    addBox(g, 0.22, 0.12, 0.3, 0.15, 0.06, 0.04, 0x353b3a);
    // 裤腿
    const legL = addBox(g, 0.2, 0.48, 0.2, -0.15, 0.34, 0, scrubs);
    const legR = addBox(g, 0.2, 0.48, 0.2, 0.15, 0.34, 0, scrubs);
    // 白大褂躯干
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.78, 10), mat(coat, 0.75));
    body.position.set(0, 0.94, 0); body.scale.set(1.06, 1, 0.65); body.castShadow = true; g.add(body);
    // 内搭手术服 V 领
    const collar = addBox(g, 0.22, 0.42, 0.36, 0, 1.0, 0.05, scrubs, false);
    // 胸牌细节
    addBox(g, 0.12, 0.15, 0.04, 0.16, 1.08, 0.23, 0xd49424, false);
    // 听诊器
    if (opts.hasSteth) {
      const st = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 20, Math.PI * 1.2), mat(0x283030, 0.4, 0.3));
      st.position.set(0, 1.24, 0.16); st.rotation.z = Math.PI * 0.9; g.add(st);
    }
    // 手臂
    const armL = addBox(g, 0.17, 0.58, 0.17, -0.4, 0.94, 0, coat);
    const armR = addBox(g, 0.17, 0.58, 0.17, 0.4, 0.94, 0, coat);
    // 圆润头部
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), mat(skin, 0.6));
    head.position.set(0, 1.56, 0); head.castShadow = true; g.add(head);
    // 头发穹顶
    const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), mat(hair, 0.78));
    hairM.position.set(0, 1.6, -0.02); hairM.castShadow = true; g.add(hairM);
    // 眼睛
    const eyeGeo = new THREE.SphereGeometry(0.032, 8, 8);
    const eyeMat = mat(0x222222, 0.3);
    const eL = new THREE.Mesh(eyeGeo, eyeMat); eL.position.set(-0.09, 1.56, 0.24); g.add(eL);
    const eR = new THREE.Mesh(eyeGeo, eyeMat); eR.position.set(0.09, 1.56, 0.24); g.add(eR);

    if (opts.isPlayer) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.52, 0.68, 36),
        new THREE.MeshBasicMaterial({ color: 0xe6a82e, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; g.add(ring);
    }

    g.userData = { legL, legR, armL, armR, body, collar, hairM };
    return g;
  }

  function updateAvatar(style) {
    avatarStyle = Object.assign({}, avatarStyle, style);
    if (!playerGroup) return;
    const u = playerGroup.userData;
    u.body.material.color.setHex(avatarStyle.coat);
    u.armL.material.color.setHex(avatarStyle.coat);
    u.armR.material.color.setHex(avatarStyle.coat);
    u.legL.material.color.setHex(avatarStyle.scrubs);
    u.legR.material.color.setHex(avatarStyle.scrubs);
    u.collar.material.color.setHex(avatarStyle.scrubs);
    u.hairM.material.color.setHex(avatarStyle.hair);
  }

  function makeTree(x, z, scale = 1, pine = false) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 1.2, 8), mat(0x7c5a3c, 0.9));
    trunk.position.y = 0.6; trunk.castShadow = true; g.add(trunk);
    if (pine) {
      [ [1.05, 1.8, 1.8, 0x477b54], [0.78, 1.4, 2.7, 0x5c966a], [0.48, 0.95, 3.4, 0x72ad7e] ].forEach(([r, h, y, col]) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), mat(col, 0.88));
        cone.position.y = y; cone.castShadow = true; g.add(cone);
      });
    } else {
      [ [0, 1.75, 0, 0.98, 0x5c9163], [0.45, 2.2, 0.25, 0.66, 0x72ab77], [-0.42, 2.05, -0.22, 0.62, 0x4e8056] ].forEach(([lx, ly, lz, r, col]) => {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat(col, 0.86));
        puff.position.set(lx, ly, lz); puff.castShadow = true; g.add(puff);
      });
    }
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    animatedItems.push({ obj: g, type: 'sway', offset: Math.random() * 6 });
    return g;
  }

  function makeFlowerBed(x, z, w, d) {
    const g = new THREE.Group();
    addBox(g, w, 0.28, d, 0, 0.14, 0, 0xc9beac);
    addBox(g, w - 0.24, 0.24, d - 0.24, 0, 0.2, 0, 0x6b5340, false);
    const cols = [0xe8836b, 0xf4c95d, 0xf7efe4, 0xd87a90];
    for (let i = 0; i < 9; i++) {
      const f = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), mat(cols[i % cols.length], 0.8));
      f.position.set(-w / 2 + 0.45 + (i % 3) * (w / 3 - 0.15), 0.42, -d / 2 + 0.45 + Math.floor(i / 3) * (d / 3 - 0.1));
      g.add(f);
    }
    g.position.set(x, 0, z);
    return g;
  }

  function makePatioUmbrella(x, z, colorHex = 0xd49424) {
    const g = new THREE.Group();
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 16), mat(0xf6efe2));
    table.position.y = 0.72; table.castShadow = true; g.add(table);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 8), mat(0x5b4634));
    leg.position.y = 1.2; g.add(leg);
    const dome = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.55, 10), mat(colorHex, 0.78));
    dome.position.y = 2.4; dome.castShadow = true; g.add(dome);
    g.position.set(x, 0, z);
    return g;
  }

  function makeLamp(x, z) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 3.1, 8), mat(0x3a4745, 0.4, 0.4));
    pole.position.y = 1.55; pole.castShadow = true; g.add(pole);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfff5cc, emissive: 0xffd166, emissiveIntensity: 0.78 }));
    globe.position.y = 3.2; g.add(globe);
    g.position.set(x, 0, z);
    return g;
  }

  function makeBench(x, z, rotY = 0) {
    const g = new THREE.Group();
    addBox(g, 1.9, 0.12, 0.58, 0, 0.46, 0, 0xa87c52);
    addBox(g, 1.9, 0.5, 0.1, 0, 0.76, -0.25, 0x996e46);
    addBox(g, 0.1, 0.45, 0.52, -0.78, 0.22, 0, 0x3b4846);
    addBox(g, 0.1, 0.45, 0.52, 0.78, 0.22, 0, 0x3b4846);
    g.position.set(x, 0, z); g.rotation.y = rotY;
    return g;
  }

  function makeCloud(x, y, z) {
    const g = new THREE.Group();
    const cMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, transparent: true, opacity: 0.9 });
    [[-0.85, 0, 0, 0.78], [0, 0.26, 0, 1.12], [0.95, 0, 0.1, 0.75]].forEach(([cx, cy, cz, r]) => {
      const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), cMat);
      p.position.set(cx, cy, cz); g.add(p);
    });
    g.position.set(x, y, z);
    animatedItems.push({ obj: g, type: 'cloud', speed: 0.35 + Math.random() * 0.25 });
    return g;
  }

  function makePlantPot(x, z) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.24, 0.52, 12), mat(0xc47d59, 0.85));
    pot.position.y = 0.26; pot.castShadow = true; g.add(pot);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 1), mat(0x4f8c64, 0.84));
    bush.position.y = 0.82; bush.castShadow = true; g.add(bush);
    g.position.set(x, 0, z);
    return g;
  }

  function makeQuestArrow() {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: 0xf4b429, emissive: 0xd48e15, emissiveIntensity: 0.5, roughness: 0.3 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.68, 4), m);
    cone.rotation.x = Math.PI; g.add(cone);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.24), m);
    stem.position.y = 0.5; g.add(stem);
    g.visible = false;
    return g;
  }

  function makeMoveRing() {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.26, 0.46, 32),
      new THREE.MeshBasicMaterial({ color: 0x1e5b5b, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    ring.visible = false;
    return ring;
  }

  function registerInteractable(mesh, entry) {
    mesh.traverse((child) => { if (child.isMesh) child.userData.interactEntry = entry; });
    const lbl = document.createElement('div');
    lbl.className = 'label-3d' + (entry.found ? ' found' : '') + (entry.isTarget ? ' target' : '');
    lbl.innerHTML = `<span class="l3-zh">${entry.labelText}</span>${entry.subText ? `<span class="l3-en">${entry.subText}</span>` : ''}`;
    lbl.onclick = (e) => { e.stopPropagation(); if (callbacks.onSelect) callbacks.onSelect(entry); };
    labelLayerEl.appendChild(lbl);
    entry.labelEl = lbl;
    entry.mesh = mesh;
    interactables.push(entry);
  }

  function clearWorld() {
    if (activeGroup) { scene.remove(activeGroup); activeGroup = null; }
    interactables = []; animatedItems = []; npcs = [];
    groundMesh = null; moveTarget = null;
    if (labelLayerEl) labelLayerEl.innerHTML = '';
  }

  /* ==================== 1. 建筑级 3D 医院大世界广场 ==================== */
  function buildTown(foundIds, questInfo) {
    clearWorld();
    scene.fog = new THREE.Fog(0xdbeaf0, 44, 96);
    activeGroup = new THREE.Group();

    // 天空渐变穹顶
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(72, 24, 16),
      new THREE.MeshBasicMaterial({ map: makeSkyDomeTexture(), side: THREE.BackSide })
    );
    activeGroup.add(sky);

    // 质感草坪大地
    const lawn = new THREE.Mesh(
      new THREE.CylinderGeometry(40, 40, 0.6, 56),
      new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 0.94 })
    );
    lawn.position.y = -0.32;
    lawn.receiveShadow = true;
    activeGroup.add(lawn);
    groundMesh = lawn;

    // 石板拼接中央广场
    const cobble = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.16, 20),
      new THREE.MeshStandardMaterial({ map: makeCobbleTexture(), roughness: 0.88 })
    );
    cobble.position.set(0, 0.01, 0);
    cobble.receiveShadow = true;
    activeGroup.add(cobble);

    // 十字步道
    addBox(activeGroup, 4.4, 0.17, 30, 0, 0.02, 0, 0xe8dfd0, false);
    addBox(activeGroup, 32, 0.17, 4.2, 0, 0.02, 0, 0xe8dfd0, false);

    // 多层石雕中央喷泉
    const fBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 0.56, 28), mat(0xdfd6c7, 0.78));
    fBase.position.y = 0.28; fBase.receiveShadow = true; fBase.castShadow = true; activeGroup.add(fBase);
    const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.1, 28), mat(0x63b7cc, 0.16, 0.2));
    fWater.position.y = 0.55; activeGroup.add(fWater);
    const fSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.44, 1.35, 16), mat(0xede7db));
    fSpire.position.y = 1.0; fSpire.castShadow = true; activeGroup.add(fSpire);
    const fBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.5, 0.22, 16), mat(0xede7db));
    fBowl.position.y = 1.25; activeGroup.add(fBowl);
    const fJet = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), new THREE.MeshStandardMaterial({ color: 0xc2f5ff, transparent: true, opacity: 0.82 }));
    fJet.position.y = 1.85; activeGroup.add(fJet);
    animatedItems.push({ obj: fJet, type: 'pulse', offset: 0 });

    // 停机坪
    const heli = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.9, 0.14, 28), new THREE.MeshStandardMaterial({ map: makeHelipadTexture(), roughness: 0.9 }));
    heli.position.set(-20.0, 0.07, -6.2); heli.receiveShadow = true; activeGroup.add(heli);

    // 花坛 & 咖啡露天遮阳伞区
    activeGroup.add(makeFlowerBed(-5.6, -3.5, 2.4, 1.4));
    activeGroup.add(makeFlowerBed(5.6, -3.5, 2.4, 1.4));
    activeGroup.add(makePatioUmbrella(-3.6, 5.4, 0xd49424));
    activeGroup.add(makePatioUmbrella(3.6, 5.4, 0x1e5b5b));

    const winTex = makeWindowTexture();
    const winMat = new THREE.MeshBasicMaterial({ map: winTex });

    // 9 栋建筑级精致医院大楼（带石基、条纹雨棚、招牌、玻璃格窗、台阶、屋顶十字）
    const buildings = [
      { id: 'er', name: '急诊抢救室', sign: 'EMERGENCY', x: -10.5, z: -8.8, w: 5.5, h: 4.2, d: 4.3, wall: 0xf7efe4, roof: 0xb44437 },
      { id: 'lab', name: '检验与影像室', sign: 'LAB & CT', x: 0, z: -9.2, w: 5.5, h: 4.0, d: 4.3, wall: 0xeef3f6, roof: 0x3b6e8a },
      { id: 'pharmacy', name: '分诊与药房', sign: 'PHARMACY', x: 10.5, z: -8.8, w: 5.3, h: 3.9, d: 4.3, wall: 0xebf3ef, roof: 0x2c6e53 },
      { id: 'or', name: '手术室', sign: 'SURGERY OR', x: -14.4, z: 0, w: 4.8, h: 4.4, d: 5.4, wall: 0xe8eff2, roof: 0x2e6478 },
      { id: 'peds', name: '儿科诊室', sign: 'PEDIATRICS', x: 14.4, z: -3.0, w: 4.7, h: 3.7, d: 4.1, wall: 0xfbf2e8, roof: 0xd98643 },
      { id: 'obgyn', name: '妇产科', sign: 'OB / GYN', x: 14.4, z: 3.2, w: 4.7, h: 3.8, d: 4.1, wall: 0xfaeff0, roof: 0xb85f6d },
      { id: 'ward', name: '心内科病房', sign: 'CARDIOLOGY', x: -10.5, z: 8.8, w: 5.6, h: 5.4, d: 4.3, wall: 0xf4ede3, roof: 0x1e5b5b },
      { id: 'cafe', name: '医生咖啡厅', sign: 'CAFE LOUNGE', x: 0, z: 9.2, w: 5.2, h: 3.5, d: 4.1, wall: 0xf9efe2, roof: 0xb57c3a },
      { id: 'academic', name: '学术会议厅', sign: 'ACADEMIC', x: 10.5, z: 8.8, w: 5.5, h: 4.6, d: 4.3, wall: 0xedf0f4, roof: 0x455f78 }
    ];

    buildings.forEach((b) => {
      const bg = new THREE.Group();
      bg.position.set(b.x, 0, b.z);
      if (b.x < -12) bg.rotation.y = Math.PI / 2;
      else if (b.x > 12) bg.rotation.y = -Math.PI / 2;
      else if (b.z > 0) bg.rotation.y = Math.PI;

      const roofHexStr = '#' + b.roof.toString(16).padStart(6, '0');
      // 石材台基
      addBox(bg, b.w + 0.3, 0.28, b.d + 0.3, 0, 0.14, 0, 0xd8cfc0, false);
      // 墙体
      addBox(bg, b.w, b.h, b.d, 0, b.h / 2 + 0.14, 0, b.wall);
      // 阶梯式屋顶 + 檐口
      addBox(bg, b.w + 0.5, 0.45, b.d + 0.5, 0, b.h + 0.35, 0, b.roof);
      addBox(bg, b.w - 0.6, 0.35, b.d - 0.6, 0, b.h + 0.72, 0, 0xe8e0d2);
      // 屋顶立体十字标志
      addBox(bg, 0.9, 0.26, 0.18, 0, b.h + 1.25, b.d * 0.3, b.roof, false);
      addBox(bg, 0.26, 0.9, 0.18, 0, b.h + 1.25, b.d * 0.3, b.roof, false);
      // 门面招牌
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.6, 0.12),
        [mat(b.roof), mat(b.roof), mat(b.roof), mat(b.roof), new THREE.MeshBasicMaterial({ map: makeSignTexture(b.sign, roofHexStr) }), mat(b.roof)]
      );
      signBoard.position.set(0, 2.75, b.d / 2 + 0.12);
      bg.add(signBoard);
      // 条纹遮阳篷
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(2.9, 0.18, 1.15),
        new THREE.MeshStandardMaterial({ map: makeAwningStripeTexture(roofHexStr), roughness: 0.8 })
      );
      awning.position.set(0, 2.22, b.d / 2 + 0.56);
      awning.rotation.x = 0.22;
      awning.castShadow = true;
      bg.add(awning);
      // 双扇玻璃门 + 台阶
      addBox(bg, 1.5, 1.98, 0.14, 0, 1.12, b.d / 2 + 0.04, 0x3b4d4c);
      addBox(bg, 0.56, 1.5, 0.16, -0.34, 1.12, b.d / 2 + 0.05, 0x9bd0e0, false);
      addBox(bg, 0.56, 1.5, 0.16, 0.34, 1.12, b.d / 2 + 0.05, 0x9bd0e0, false);
      addBox(bg, 2.3, 0.16, 0.85, 0, 0.08, b.d / 2 + 0.42, 0xd8cfc0, false);
      // 格栅窗户
      [-1.75, 1.75].forEach((wx) => {
        const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.12, 0.1), winMat);
        wPane.position.set(wx, 2.25, b.d / 2 + 0.04); bg.add(wPane);
        addBox(bg, 1.24, 0.12, 0.22, wx, 1.66, b.d / 2 + 0.08, 0xffffff, false);
      });
      if (b.h > 4.8) {
        [-1.75, 0, 1.75].forEach((wx) => {
          const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.96, 0.1), winMat);
          wPane.position.set(wx, 4.15, b.d / 2 + 0.04); bg.add(wPane);
        });
      }

      activeGroup.add(bg);
      const roomItems = MEDVILLE_DATA.rooms[b.id].items;
      const done = roomItems.filter((it) => foundIds.includes(it.id)).length;
      registerInteractable(bg, {
        type: 'building',
        id: b.id,
        labelText: b.name,
        subText: `${done}/${roomItems.length} · 点击进入`,
        found: done === roomItems.length,
        isTarget: questInfo && questInfo.room === b.id,
        yOffset: b.h + 2.2
      });
    });

    // 精致救护车（车头+红蓝警灯+红十字+大灯）
    const amb = new THREE.Group();
    amb.position.set(-5.8, 0, -6.2);
    addBox(amb, 1.75, 1.32, 2.4, 0, 0.92, -0.45, 0xffffff);
    addBox(amb, 1.7, 1.0, 0.95, 0, 0.78, 1.15, 0xf2f4f5);
    addBox(amb, 1.78, 0.22, 3.3, 0, 0.72, 0, 0xc2483b, false);
    addBox(amb, 1.46, 0.56, 0.1, 0, 1.18, 1.56, 0x7ab7cc, false);
    addBox(amb, 0.34, 0.16, 0.08, -0.58, 0.58, 1.64, 0xfff3b0, false);
    addBox(amb, 0.34, 0.16, 0.08, 0.58, 0.58, 1.64, 0xfff3b0, false);
    addBox(amb, 0.08, 0.54, 0.18, 0.89, 1.08, -0.45, 0xc2483b, false);
    addBox(amb, 0.08, 0.18, 0.54, 0.89, 1.08, -0.45, 0xc2483b, false);
    const beaconR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff3b30, emissiveIntensity: 1.2 }));
    beaconR.position.set(-0.24, 1.68, 0.55); amb.add(beaconR);
    const beaconB = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), new THREE.MeshStandardMaterial({ color: 0x0a84ff, emissive: 0x0a84ff, emissiveIntensity: 1.2 }));
    beaconB.position.set(0.24, 1.68, 0.55); amb.add(beaconB);
    [-0.8, 0.8].forEach((wx) => {
      [-1.05, 1.0].forEach((wz) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 14), mat(0x282d2b));
        wheel.rotation.z = Math.PI / 2; wheel.position.set(wx, 0.3, wz); amb.add(wheel);
      });
    });
    activeGroup.add(amb);
    animatedItems.push({ obj: beaconR, type: 'blink', offset: 0 });
    animatedItems.push({ obj: beaconB, type: 'blink', offset: 3.14 });

    // 路灯 + 长椅 + 混合橡树与松树 + 云朵
    [[-4.2, -3.5], [4.2, -3.5], [-4.2, 3.5], [4.2, 3.5]].forEach(([lx, lz]) => activeGroup.add(makeLamp(lx, lz)));
    activeGroup.add(makeBench(-5.4, 0, Math.PI / 2));
    activeGroup.add(makeBench(5.4, 0, -Math.PI / 2));
    [[-16, -13, true], [16, -13, false], [-18, 11, false], [18, 11, true], [-5, -15, false], [5, -15, true], [-5, 15, true], [5, 15, false]].forEach(([tx, tz, p], i) => {
      activeGroup.add(makeTree(tx, tz, 1.0 + (i % 3) * 0.16, p));
    });
    activeGroup.add(makeCloud(-14, 17, -18));
    activeGroup.add(makeCloud(8, 19, -22));
    activeGroup.add(makeCloud(16, 18, 8));

    // 巡逻 NPC
    const n1 = makeCharacter({ coat: 0xffffff, scrubs: 0x3b8566, hasSteth: true });
    n1.position.set(-5, 0, -1.8); activeGroup.add(n1);
    npcs.push({ mesh: n1, axis: 'x', min: -6.5, max: 6.5, speed: 1.4, dir: 1, phase: 0 });
    const n2 = makeCharacter({ coat: 0x5c8fa1, scrubs: 0x2c4866 });
    n2.position.set(2.8, 0, -3); activeGroup.add(n2);
    npcs.push({ mesh: n2, axis: 'z', min: -4.2, max: 4.2, speed: 1.15, dir: 1, phase: 1.4 });
    const n3 = makeCharacter({ coat: 0xffffff, scrubs: 0xc46b5e });
    n3.position.set(5, 0, 2.2); activeGroup.add(n3);
    npcs.push({ mesh: n3, axis: 'x', min: -6, max: 6, speed: 1.25, dir: -1, phase: 2.8 });

    // 玩家可控 3D 医生
    playerGroup = makeCharacter({ isPlayer: true, ...avatarStyle, hasSteth: true });
    playerPos.set(0, 0, 3.2);
    playerGroup.position.copy(playerPos);
    activeGroup.add(playerGroup);

    moveRing = makeMoveRing(); activeGroup.add(moveRing);
    questArrow = makeQuestArrow(); activeGroup.add(questArrow);
    updateQuestArrowPosition();

    scene.add(activeGroup);

    camTarget.set(0, 2.0, 0);
    camYaw = 0.54;
    camPitch = cameraMode === 'top' ? 1.22 : 0.49;
    camDist = cameraMode === 'top' ? 41 : 38.5;
  }

  /* ==================== 2. 9 间精细 3D 剖面房间 ==================== */
  function buildRoom(roomId, foundIds, questInfo) {
    clearWorld();
    const room = MEDVILLE_DATA.rooms[roomId];
    scene.fog = new THREE.Fog(0xefe9dd, 26, 56);
    activeGroup = new THREE.Group();

    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(48, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xf0e9dc, side: THREE.BackSide })
    );
    activeGroup.add(sky);

    const W = 12.8, D = 10.0;
    const floorTex =
      roomId === 'ward' || roomId === 'cafe' ? makeWoodTexture() :
      roomId === 'pharmacy' ? makeTileTexture('#ebf3ef', 'rgba(44,110,83,0.16)', 5) :
      roomId === 'lab' || roomId === 'or' ? makeTileTexture('#e6f0f3', 'rgba(46,100,120,0.16)', 5) :
      roomId === 'peds' ? makeTileTexture('#fbf3e7', 'rgba(217,134,67,0.14)', 5) :
      roomId === 'obgyn' ? makeTileTexture('#f9eff0', 'rgba(184,95,109,0.14)', 5) :
      roomId === 'academic' ? makeTileTexture('#e9edf2', 'rgba(30,91,91,0.12)', 5) :
      makeTileTexture('#f2ece1', 'rgba(150,136,112,0.18)', 5);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(W, 0.28, D),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.84 })
    );
    floor.position.y = -0.14;
    floor.receiveShadow = true;
    activeGroup.add(floor);
    groundMesh = floor;

    const wallColor = roomId === 'pharmacy' ? 0xe5efe9 : roomId === 'cafe' ? 0xf6e9d7 : roomId === 'lab' || roomId === 'or' ? 0xe2ebf0 : roomId === 'peds' ? 0xfcf2e5 : roomId === 'obgyn' ? 0xf8ebec : roomId === 'academic' ? 0xe4e8ed : 0xf4ede1;
    addBox(activeGroup, W, 3.9, 0.3, 0, 1.95, -D / 2, wallColor);
    addBox(activeGroup, 0.3, 3.9, D, -W / 2, 1.95, 0, wallColor);
    addBox(activeGroup, W, 0.22, 0.36, 0, 0.11, -D / 2 + 0.03, 0xcabfaa, false);
    addBox(activeGroup, 0.36, 0.22, D, -W / 2 + 0.03, 0.11, 0, 0xcabfaa, false);
    // 顶部木质收口线
    addBox(activeGroup, W + 0.1, 0.12, 0.36, 0, 3.94, -D / 2, 0xb8aa92, false);
    addBox(activeGroup, 0.36, 0.12, D + 0.1, -W / 2, 3.94, 0, 0xb8aa92, false);

    // 阳光格子窗 + JAN 2027 墙面日历
    const winMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.85, 2.6), new THREE.MeshBasicMaterial({ map: makeWindowTexture() }));
    winMesh.position.set(-W / 2 + 0.04, 2.25, 0.9);
    activeGroup.add(winMesh);

    const calTex = makePosterTexture('JAN 2027', ['M  T  W  T  F  S', ' 4  5  6  7  8  9', '11 12 13 14 15 16'], '#b44437', '#ffffff');
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.08), [mat(0xe0d8c8), mat(0xe0d8c8), mat(0xe0d8c8), mat(0xe0d8c8), new THREE.MeshBasicMaterial({ map: calTex }), mat(0xe0d8c8)]);
    cal.position.set(-3.9, 2.45, -D / 2 + 0.22);
    activeGroup.add(cal);

    activeGroup.add(makePlantPot(W / 2 - 0.85, -D / 2 + 0.85));
    activeGroup.add(makePlantPot(-W / 2 + 0.85, D / 2 - 0.85));
    addBox(activeGroup, 5.0, 0.04, 3.8, 0, 0.02, 0.5, roomId === 'cafe' ? 0xe5d3bc : 0xe3e9e8, false);

    const buildProp = (item) => {
      const g = new THREE.Group();
      const id = item.id;

      if (id === 'er-patient' || id === 'wd-pillows') {
        addBox(g, 2.35, 0.48, 3.45, 0, 0.38, 0, 0xe8edf0);
        addBox(g, 2.15, 0.28, 3.25, 0, 0.68, 0, 0xffffff);
        addBox(g, 2.38, 1.15, 0.14, 0, 0.72, -1.7, 0xbfd0d6);
        addBox(g, 0.08, 0.48, 2.45, -1.1, 0.82, 0, 0xbac7cd);
        addBox(g, 0.08, 0.48, 2.45, 1.1, 0.82, 0, 0xbac7cd);
        const pCount = id === 'wd-pillows' ? 3 : 1;
        for (let i = 0; i < pCount; i++) addBox(g, 1.22, 0.22, 0.68, 0, 0.88 + i * 0.16, -1.1 + i * 0.12, 0xfaf7f0);
        if (id === 'er-patient') {
          addBox(g, 2.02, 0.28, 1.85, 0, 0.9, 0.55, 0x5c8fa1);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mat(0xf0c7a5));
          head.position.set(0, 1.1, -0.92); head.castShadow = true; g.add(head);
          animatedItems.push({ obj: head, type: 'breathe', offset: 0 });
        }
        g.position.set(id === 'er-patient' ? 0 : -3.4, 0, id === 'er-patient' ? -0.4 : -0.6);
        return { mesh: g, yOffset: 2.35 };
      }

      if (id === 'er-monitor') {
        addBox(g, 0.92, 0.14, 0.82, 0, 0.07, 0, 0x455052);
        addBox(g, 0.14, 1.48, 0.14, 0, 0.8, 0, 0xb8c2c4);
        addBox(g, 1.32, 0.94, 0.35, 0, 1.78, 0, 0xeef2f3);
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.74), new THREE.MeshBasicMaterial({ map: createEcgTexture() }));
        scr.position.set(0, 1.78, 0.19); g.add(scr);
        g.position.set(2.5, 0, -1.6);
        return { mesh: g, yOffset: 2.8 };
      }

      if (id === 'er-iv') {
        addBox(g, 0.65, 0.1, 0.65, 0, 0.05, 0, 0xb8c2c4);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.35, 8), mat(0xcfd8da));
        pole.position.y = 1.22; g.add(pole);
        addBox(g, 0.82, 0.06, 0.06, 0, 2.36, 0, 0xb8c2c4);
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.52, 0.14), new THREE.MeshStandardMaterial({ color: 0xc2e7f5, transparent: true, opacity: 0.85 }));
        bag.position.set(-0.28, 2.0, 0); g.add(bag);
        g.position.set(2.3, 0, 2.0);
        return { mesh: g, yOffset: 2.8 };
      }

      if (id === 'er-badge') {
        addBox(g, 1.12, 2.55, 0.85, 0, 1.28, 0, 0xd8d1c2);
        addBox(g, 0.38, 0.5, 0.08, 0, 1.65, 0.45, 0x1e5b5b);
        addBox(g, 0.24, 0.12, 0.09, 0, 1.76, 0.46, 0xfaf7f0, false);
        g.position.set(-4.8, 0, -3.2);
        return { mesh: g, yOffset: 3.05 };
      }

      if (item.kind === 'poster') {
        const cfg = {
          'er-painchart': ['0-10 PAIN SCALE', ['0   No pain', '1-3 Mild pain', '4-6 Moderate', '7-10 Severe pain'], '#d49424'],
          'lab-poster': ['CRITICAL VALUES', ['TnI  > 14 ng/L', 'K+   <2.8 / >6.0', 'Glu  < 2.8 mmol/L', 'Lac  > 4.0 mmol/L'], '#3b6e8a'],
          'ph-poster': ['ISMP SAFE ORDERS', ['✗ U / IU → units', '✗ QD / QOD → daily', '✗ MS → full name', '✗ 1.0 mg → 1 mg'], '#b44437'],
          'wd-sbar': ['SBAR HANDOVER', ['S  Situation', 'B  Background', 'A  Assessment', 'R  Recommendation'], '#1e5b5b'],
          'or-poster': ['WHO TIME OUT', ['1  Patient Identity', '2  Procedure & Site', '3  Allergy & Abx', 'Speak up for safety'], '#2e6478'],
          'pd-poster': ['FEVER RED FLAGS', ['Poor fluid intake', 'Fast / hard breath', 'Hard to wake up', 'Weight-based dose'], '#d98643'],
          'ob-poster': ['OB/GYN WARNINGS', ['Water broke (ROM)', 'Regular contractions', 'Bleeding / less move', 'Call labor triage'], '#b85f6d'],
          'cf-spikes': ['SPIKES GUIDE', ['S  Setting up', 'P  Perception', 'I  Invitation', 'K/E/S Plain + Empathy'], '#b57c3a'],
          'ac-imrad': ['IMRaD PAPER WALL', ['I  Background / Gap', 'M  Methods (Past)', 'R  Results (HR / P)', 'D  Discussion / Reply'], '#455f78']
        }[id] || ['CLINICAL GUIDE', ['Tap to read'], '#1e5b5b'];
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(3.25, 1.95, 0.14),
          [mat(0xdfd7c8), mat(0xdfd7c8), mat(0xdfd7c8), mat(0xdfd7c8), new THREE.MeshBasicMaterial({ map: makePosterTexture(cfg[0], cfg[1], cfg[2]) }), mat(0xdfd7c8)]
        );
        board.position.y = 2.38; g.add(board);
        g.position.set(0, 0, -D / 2 + 0.24);
        return { mesh: g, yOffset: 3.72 };
      }

      if (id === 'lab-ct') {
        addBox(g, 2.25, 0.58, 2.5, 0, 0.29, 0.65, 0xe8edf0);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.35, 16, 32), mat(0xf7f9fa, 0.32));
        ring.position.set(0, 1.4, -0.3); ring.castShadow = true; g.add(ring);
        const glow = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.04, 8, 28), new THREE.MeshBasicMaterial({ color: 0x45c4e8 }));
        glow.position.set(0, 1.4, -0.1); g.add(glow);
        g.position.set(-3.4, 0, -0.6);
        return { mesh: g, yOffset: 2.9 };
      }

      if (id === 'lab-xray') {
        addBox(g, 1.95, 1.95, 0.18, 0, 1.78, 0, 0xe0e6ea);
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 1.68), new THREE.MeshBasicMaterial({ map: makeXrayTexture() }));
        scr.position.set(0, 1.78, 0.1); g.add(scr);
        g.position.set(3.4, 0, -D / 2 + 0.45);
        return { mesh: g, yOffset: 3.15 };
      }

      if (id === 'lab-tubes') {
        addBox(g, 1.32, 0.85, 0.92, 0, 0.42, 0, 0xe8edf0);
        [-0.35, -0.1, 0.15, 0.38].forEach((tx, idx) => {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.44, 10), mat([0x9b5de5, 0x3b8566, 0xe63946, 0x457b9d][idx]));
          tube.position.set(tx, 1.06, 0); g.add(tube);
        });
        g.position.set(3.5, 0, 1.2);
        return { mesh: g, yOffset: 1.85 };
      }

      if (id === 'or-table') {
        addBox(g, 1.32, 0.72, 2.85, 0, 0.36, 0, 0x3b6e8a);
        addBox(g, 1.28, 0.22, 2.78, 0, 0.82, 0, 0x5da2bd);
        g.position.set(-2.6, 0, 0.2);
        return { mesh: g, yOffset: 1.85 };
      }

      if (id === 'or-lamp') {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.25, 10), mat(0xcfd8da));
        stem.position.y = 3.22; g.add(stem);
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.18, 0.28, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8dc, emissiveIntensity: 0.78 }));
        dome.position.y = 2.6; g.add(dome);
        g.position.set(-2.6, 0, 0.2);
        return { mesh: g, yOffset: 3.6 };
      }

      if (id === 'or-tray') {
        addBox(g, 1.32, 0.88, 0.92, 0, 0.44, 0, 0xb8c2c4);
        addBox(g, 1.02, 0.08, 0.72, 0, 0.94, 0, 0x4b87a6);
        g.position.set(3.2, 0, 0.4);
        return { mesh: g, yOffset: 1.75 };
      }

      if (id === 'pd-bear') {
        addBox(g, 1.05, 0.65, 1.05, 0, 0.32, 0, 0xf2e2cb);
        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), mat(0xc48b5c));
        belly.position.y = 0.92; g.add(belly);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mat(0xc48b5c));
        head.position.y = 1.42; g.add(head);
        g.position.set(-3.2, 0, 0.4);
        return { mesh: g, yOffset: 2.1 };
      }

      if (id === 'pd-oto') {
        addBox(g, 1.22, 0.88, 0.92, 0, 0.44, 0, 0xe8dfd0);
        addBox(g, 0.28, 0.56, 0.24, 0, 1.15, 0, 0x2e6478);
        g.position.set(3.3, 0, 0.2);
        return { mesh: g, yOffset: 1.9 };
      }

      if (id === 'ob-ctg') {
        addBox(g, 0.96, 0.14, 0.86, 0, 0.07, 0, 0xb85f6d);
        addBox(g, 0.14, 1.38, 0.14, 0, 0.76, 0, 0xcfd8da);
        addBox(g, 1.28, 0.92, 0.32, 0, 1.7, 0, 0xfff5f6);
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.7), new THREE.MeshBasicMaterial({ map: createEcgTexture() }));
        scr.position.set(0, 1.7, 0.18); g.add(scr);
        g.position.set(3.1, 0, -0.4);
        return { mesh: g, yOffset: 2.68 };
      }

      if (id === 'cf-espresso') {
        addBox(g, 1.85, 0.92, 1.02, 0, 0.46, 0, 0x9c7248);
        addBox(g, 0.92, 0.68, 0.66, 0, 1.24, 0, 0x3c4342, 0.4);
        addBox(g, 0.22, 0.22, 0.22, -0.22, 1.02, 0.42, 0xffffff, false);
        addBox(g, 0.22, 0.22, 0.22, 0.22, 1.02, 0.42, 0xeee5d5, false);
        g.position.set(-3.4, 0, -0.4);
        return { mesh: g, yOffset: 2.05 };
      }

      if (id === 'cf-board') {
        const tex = makePosterTexture('SHIFT SWAP', ['Fri PM -> Available', 'Sat AM -> Need cover', 'Coffee at 10:00'], '#b57c3a', '#fffaf0');
        const b = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.55, 0.12), [mat(0x8c633b), mat(0x8c633b), mat(0x8c633b), mat(0x8c633b), new THREE.MeshBasicMaterial({ map: tex }), mat(0x8c633b)]);
        b.position.y = 1.62; g.add(b);
        g.position.set(3.6, 0, -0.6);
        return { mesh: g, yOffset: 2.75 };
      }

      if (id === 'er-clock') {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 24), mat(0x455052));
        rim.rotation.x = Math.PI / 2; rim.position.y = 2.55; g.add(rim);
        const face = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.13, 24), mat(0xffffff));
        face.rotation.x = Math.PI / 2; face.position.y = 2.55; g.add(face);
        const hand = addBox(g, 0.04, 0.28, 0.04, 0, 2.66, 0.09, 0xb44437, false);
        animatedItems.push({ obj: hand, type: 'spin', offset: 0 });
        g.position.set(3.5, 0, -D / 2 + 0.26);
        return { mesh: g, yOffset: 3.3 };
      }

      if (id === 'er-oxygen') {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.52, 16), mat(0x2e6f56));
        tank.position.y = 0.76; tank.castShadow = true; g.add(tank);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.24, 0.26, 12), mat(0xcfd8da));
        cap.position.y = 1.64; g.add(cap);
        g.position.set(4.1, 0, 0.5);
        return { mesh: g, yOffset: 2.2 };
      }

      if (id === 'er-allergy') {
        addBox(g, 0.9, 0.8, 0.8, 0, 0.4, 0, 0xe8e2d7);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 12, 24), mat(0xc93b2f));
        band.rotation.x = Math.PI / 2; band.position.y = 0.94; g.add(band);
        g.position.set(-2.3, 0, 2.0);
        return { mesh: g, yOffset: 1.55 };
      }

      if (id === 'er-steth') {
        addBox(g, 1.1, 0.82, 0.8, 0, 0.41, 0, 0xd9c2a3);
        const st = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 24), mat(0x1e5b5b));
        st.rotation.x = Math.PI / 2; st.position.y = 0.88; g.add(st);
        g.position.set(-4.3, 0, -0.3);
        return { mesh: g, yOffset: 1.45 };
      }

      if (item.kind === 'npc') {
        const coat = id === 'ph-pharmacist' || id === 'lab-drwu' ? 0xffffff : id === 'wd-nurse' || id === 'ob-elena' ? 0x5d9ab0 : id === 'cf-barista' ? 0x6c4c34 : id === 'or-drpark' ? 0x2e6478 : id === 'pd-drmaya' ? 0xd98643 : 0x506173;
        const npc = makeCharacter({ coat, scrubs: 0x1e5b5b, hasSteth: id !== 'cf-barista' });
        g.add(npc);
        if (id === 'ph-pharmacist' || id === 'cf-barista') addBox(g, 3.5, 1.0, 0.98, 0, 0.5, 0.98, id === 'cf-barista' ? 0xa37850 : 0xdcc5a4);
        g.position.set(0, 0, -0.8);
        return { mesh: g, yOffset: 2.38 };
      }

      const preset = {
        'ph-thin': [-3.6, -1.0, 0xb44437],
        'ph-diuretic': [-3.4, 1.8, 0x3b8566],
        'ph-insulin': [3.4, -1.0, 0x457b9d],
        'ph-cuff': [3.5, 1.8, 0xd49424],
        'wd-ankles': [3.2, -0.8, 0xe8c3a5],
        'wd-echo': [-3.2, 2.0, 0x4a6978],
        'wd-scale': [3.2, 2.0, 0x9aa9ac],
        'ac-mic': [-3.2, 0.6, 0x806046],
        'ac-poster': [3.2, -0.4, 0x1e5b5b]
      }[id] || [0, 0, 0x1e5b5b];

      if (id === 'ac-poster') {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.65, 0.12), [mat(0xdad3c6), mat(0xdad3c6), mat(0xdad3c6), mat(0xdad3c6), new THREE.MeshBasicMaterial({ map: makePosterTexture('POSTER PITCH', ['HR 0.66', '95% CI 0.51–0.85', 'P = 0.001'], '#1e5b5b', '#ffffff') }), mat(0xdad3c6)]);
        panel.position.y = 1.62; g.add(panel);
        g.position.set(preset[0], 0, preset[1]);
        return { mesh: g, yOffset: 3.35 };
      }

      addBox(g, 1.42, id === 'wd-scale' ? 0.18 : 0.9, 1.02, 0, id === 'wd-scale' ? 0.09 : 0.45, 0, 0xe8dfd0);
      if (id !== 'wd-scale') addBox(g, 0.68, 0.48, 0.52, 0, 1.12, 0, preset[2]);
      if (id === 'wd-echo') addBox(g, 1.12, 0.74, 0.16, 0, 1.48, 0, 0x243b4a);
      g.position.set(preset[0], 0, preset[1]);
      return { mesh: g, yOffset: id === 'wd-echo' ? 2.25 : 1.85 };
    };

    room.items.forEach((item) => {
      const built = buildProp(item);
      activeGroup.add(built.mesh);
      registerInteractable(built.mesh, {
        type: 'item',
        id: item.id,
        item,
        labelText: item.label,
        subText: item.en,
        found: foundIds.includes(item.id),
        isTarget: questInfo && questInfo.room === roomId && questInfo.target === item.id,
        yOffset: built.yOffset
      });
    });

    playerGroup = makeCharacter({ isPlayer: true, ...avatarStyle, hasSteth: true });
    playerPos.set(0, 0, 3.2);
    playerGroup.position.copy(playerPos);
    activeGroup.add(playerGroup);

    moveRing = makeMoveRing(); activeGroup.add(moveRing);
    questArrow = makeQuestArrow(); activeGroup.add(questArrow);
    updateQuestArrowPosition();

    scene.add(activeGroup);

    camTarget.set(0, 1.5, -0.3);
    camYaw = 0.52;
    camPitch = cameraMode === 'top' ? 1.18 : 0.5;
    camDist = cameraMode === 'top' ? 19.5 : 17.8;
  }

  function updateQuestArrowPosition() {
    if (!questArrow) return;
    const t = interactables.find((x) => x.isTarget);
    if (!t) { questArrow.visible = false; return; }
    questArrow.visible = true;
    const p = t.mesh.position;
    questArrow.position.set(p.x, (t.yOffset || 2.5) + 0.5, p.z);
  }

  function refreshState(foundIds, questInfo) {
    interactables.forEach((entry) => {
      if (entry.type === 'building') {
        const roomItems = MEDVILLE_DATA.rooms[entry.id].items;
        const done = roomItems.filter((it) => foundIds.includes(it.id)).length;
        entry.found = done === roomItems.length;
        entry.isTarget = questInfo && questInfo.room === entry.id;
        entry.subText = `${done}/${roomItems.length} · 点击进入`;
      } else {
        entry.found = foundIds.includes(entry.id);
        entry.isTarget = questInfo && questInfo.room === currentMode && questInfo.target === entry.id;
      }
      if (entry.labelEl) {
        entry.labelEl.className = 'label-3d' + (entry.found ? ' found' : '') + (entry.isTarget ? ' target' : '');
        entry.labelEl.innerHTML = `<span class="l3-zh">${entry.labelText}</span>${entry.subText ? `<span class="l3-en">${entry.subText}</span>` : ''}`;
      }
    });
    updateQuestArrowPosition();
  }

  function setView(mode, foundIds, questInfo) {
    currentMode = mode;
    if (mode === 'town') buildTown(foundIds, questInfo);
    else buildRoom(mode, foundIds, questInfo);
  }

  function toggleCameraMode() {
    cameraMode = cameraMode === 'top' ? 'orbit' : 'top';
    camPitch = cameraMode === 'top' ? 1.2 : 0.49;
    camDist = currentMode === 'town' ? (cameraMode === 'top' ? 41 : 38.5) : (cameraMode === 'top' ? 19.5 : 17.8);
    return cameraMode;
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (playerGroup) {
      let moved = false;
      const moveVec = new THREE.Vector3();
      const speed = currentMode === 'town' ? 6.8 : 4.6;

      let mx = 0, mz = 0;
      if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

      if (mx !== 0 || mz !== 0) {
        moveTarget = null;
        const forward = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
        const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
        moveVec.addScaledVector(forward, -mz).addScaledVector(right, mx).normalize();
        moved = true;
      } else if (moveTarget) {
        const delta = new THREE.Vector3().subVectors(moveTarget, playerPos);
        delta.y = 0;
        if (delta.length() > 0.24) { moveVec.copy(delta).normalize(); moved = true; }
        else moveTarget = null;
      }

      if (moved) {
        playerPos.addScaledVector(moveVec, speed * dt);
        const bx = currentMode === 'town' ? 18 : 5.4;
        const bz = currentMode === 'town' ? 14 : 4.1;
        playerPos.x = Math.max(-bx, Math.min(bx, playerPos.x));
        playerPos.z = Math.max(-bz, Math.min(bz, playerPos.z));
        playerGroup.position.copy(playerPos);
        playerGroup.rotation.y = Math.atan2(moveVec.x, moveVec.z);

        walkCycle += dt * 11;
        const swing = Math.sin(walkCycle) * 0.55;
        playerGroup.userData.legL.rotation.x = swing;
        playerGroup.userData.legR.rotation.x = -swing;
        playerGroup.userData.armL.rotation.x = -swing * 0.8;
        playerGroup.userData.armR.rotation.x = swing * 0.8;
      } else {
        playerGroup.userData.legL.rotation.x *= 0.85;
        playerGroup.userData.legR.rotation.x *= 0.85;
        playerGroup.userData.armL.rotation.x *= 0.85;
        playerGroup.userData.armR.rotation.x *= 0.85;
      }
    }

    if (moveRing && moveRingLife > 0) {
      moveRingLife -= dt * 1.4;
      moveRing.scale.setScalar(0.8 + (1 - Math.max(0, moveRingLife)) * 1.45);
      moveRing.material.opacity = Math.max(0, moveRingLife);
      if (moveRingLife <= 0) moveRing.visible = false;
    }

    npcs.forEach((n) => {
      n.phase += dt * 8;
      n.mesh.position[n.axis] += n.speed * n.dir * dt;
      if (n.mesh.position[n.axis] > n.max) n.dir = -1;
      if (n.mesh.position[n.axis] < n.min) n.dir = 1;
      n.mesh.rotation.y = n.axis === 'x' ? (n.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (n.dir > 0 ? 0 : Math.PI);
      const sw = Math.sin(n.phase) * 0.4;
      n.mesh.userData.legL.rotation.x = sw;
      n.mesh.userData.legR.rotation.x = -sw;
    });

    animatedItems.forEach((a) => {
      if (a.type === 'sway') a.obj.rotation.z = Math.sin(t * 1.4 + a.offset) * 0.03;
      else if (a.type === 'blink') a.obj.material.emissiveIntensity = Math.sin(t * 7 + a.offset) > 0 ? 1.8 : 0.12;
      else if (a.type === 'pulse') a.obj.scale.setScalar(0.86 + Math.sin(t * 4.5) * 0.22);
      else if (a.type === 'breathe') a.obj.position.y = 1.1 + Math.sin(t * 2.2) * 0.025;
      else if (a.type === 'spin') a.obj.rotation.z = -t * 0.5;
      else if (a.type === 'cloud') { a.obj.position.x += a.speed * dt; if (a.obj.position.x > 28) a.obj.position.x = -28; }
    });

    if (questArrow && questArrow.visible) {
      questArrow.position.y += Math.sin(t * 4.8) * 0.008;
      questArrow.rotation.y = t * 1.6;
    }

    if ((currentMode === 'er' || currentMode === 'obgyn') && ecgCanvasCtx) {
      ecgPhase = (ecgPhase + dt * 62) % 64;
      updateEcgCanvas();
    }

    targetCamPos.set(
      camTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
      camTarget.y + Math.sin(camPitch) * camDist,
      camTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
    );
    camera.position.lerp(targetCamPos, 0.14);
    camera.lookAt(camTarget);

    renderer.render(scene, camera);
    projectLabels();
  }

  function projectLabels() {
    if (!containerEl) return;
    const w = containerEl.clientWidth;
    const h = containerEl.clientHeight;
    const v = new THREE.Vector3();
    interactables.forEach((entry) => {
      if (!entry.labelEl) return;
      v.copy(entry.mesh.position);
      v.y += entry.yOffset || 2.0;
      v.project(camera);
      if (v.z > 1) { entry.labelEl.style.display = 'none'; return; }
      entry.labelEl.style.display = 'flex';
      entry.labelEl.style.left = `${(v.x * 0.5 + 0.5) * w}px`;
      entry.labelEl.style.top = `${(-v.y * 0.5 + 0.5) * h}px`;
    });
  }

  function hitInteractable(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const meshes = [];
    interactables.forEach((e) => e.mesh.traverse((c) => { if (c.isMesh) meshes.push(c); }));
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) return hits[0].object.userData.interactEntry || null;
    return null;
  }

  function hitGround(clientX, clientY) {
    if (!groundMesh) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(groundMesh, false);
    if (hits.length > 0) return hits[0].point;
    return null;
  }

  function handleTapAt(clientX, clientY) {
    const hit = hitInteractable(clientX, clientY);
    if (hit && callbacks.onSelect) { callbacks.onSelect(hit); return; }
    const pt = hitGround(clientX, clientY);
    if (pt && moveRing) {
      moveTarget = pt.clone();
      moveRing.position.set(pt.x, 0.08, pt.z);
      moveRing.visible = true;
      moveRingLife = 1.0;
    }
  }

  function onResize() {
    if (!containerEl || !renderer) return;
    const w = containerEl.clientWidth;
    const h = containerEl.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function init(container, labelLayer, cbs) {
    containerEl = container;
    labelLayerEl = labelLayer;
    callbacks = cbs || {};

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(44, container.clientWidth / container.clientHeight, 0.1, 160);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.ACESFilmicToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
    }
    container.appendChild(renderer.domElement);

    // 电影感暖阳三点照明
    scene.add(new THREE.HemisphereLight(0xf6fbff, 0xd8c4a0, 0.92));
    const sun = new THREE.DirectionalLight(0xfff4db, 1.05);
    sun.position.set(18, 30, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2; sun.shadow.camera.far = 75;
    sun.shadow.camera.left = -28; sun.shadow.camera.right = 28;
    sun.shadow.camera.top = 28; sun.shadow.camera.bottom = -28;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xcfe8f5, 0.32);
    fill.position.set(-18, 12, -16);
    scene.add(fill);

    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.addEventListener('pointerdown', (e) => { isDragging = true; dragMoved = false; lastX = e.clientX; lastY = e.clientY; });
    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        const dx = e.clientX - lastX; const dy = e.clientY - lastY;
        if (Math.hypot(dx, dy) > 6) dragMoved = true;
        if (dragMoved) {
          camYaw -= dx * 0.006;
          camPitch = Math.max(0.24, Math.min(1.38, camPitch + dy * 0.005));
        }
        lastX = e.clientX; lastY = e.clientY;
      } else {
        const hit = hitInteractable(e.clientX, e.clientY);
        dom.style.cursor = hit ? 'pointer' : 'crosshair';
        if (hoveredEntry !== hit) {
          if (hoveredEntry && hoveredEntry.labelEl) hoveredEntry.labelEl.classList.remove('hovered');
          hoveredEntry = hit;
          if (hoveredEntry && hoveredEntry.labelEl) hoveredEntry.labelEl.classList.add('hovered');
        }
      }
    });
    window.addEventListener('pointerup', (e) => {
      if (isDragging && !dragMoved && e.target === dom) handleTapAt(e.clientX, e.clientY);
      isDragging = false;
    });
    dom.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (lastPinchDist !== null) camDist = Math.max(7.5, Math.min(48, camDist - (d - lastPinchDist) * 0.06));
        lastPinchDist = d;
      }
    }, { passive: true });
    dom.addEventListener('touchend', () => { lastPinchDist = null; }, { passive: true });
    dom.addEventListener('wheel', (e) => { e.preventDefault(); camDist = Math.max(7.5, Math.min(48, camDist + e.deltaY * 0.012)); }, { passive: false });
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    window.addEventListener('resize', onResize);

    animate();
  }

  global.MedVille3D = { init, setView, refreshState, toggleCameraMode, updateAvatar };
})(window);
