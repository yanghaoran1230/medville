// 默医镇 · MedVille 3D — v4 建筑级沉浸式大世界引擎
// 深度对标并超越 Murmur Falls 的空间丰富度：
// - 远山环抱地形 + 人行道马路牙子 + 斑马线 + 矮墙灌木 + 飞翔白鸟 + 飘动医院旗帜
// - 坡屋顶 / 屋檐挑出 / 窗台花箱 / 空调外机 / 露天咖啡桌椅 / 自行车停放处 / 红蓝救护车
// - 室内全部升级为「真实有人味」的剖面空间：斜射阳光光束、窗帘、护墙板腰线、挂灯、
//   药房满架药瓶、可滑动 CT 检查床、无影灯悬臂与柔光锥、学术阶梯座椅、病床万向轮与床头柜
// - 三视角切换：自由旋转 (Orbit) / 俯视图 (Dollhouse) / 跟随漫游 (Follow)

(function (global) {
  let scene, camera, renderer, raycaster, mouse;
  let hemiLight, sunLight, fillLight;
  let timeOfDay = 'day'; // day | sunset | night
  let containerEl, labelLayerEl;
  let activeGroup = null;
  let groundMesh = null;
  let moveRing = null;
  let playerGroup = null;
  let questArrow = null;

  let interactables = [];
  let animatedItems = [];
  const zoneCache = new Map();
  let activeZoneKey = null;
  let zoneCacheHits = 0;
  let zoneCacheMisses = 0;
  const npcLogicalStates = new Map();
  const NATIVE_GLB_CLIPS = new Set(['Idle', 'Talk', 'Walk', 'Wave', 'Listen', 'Point', 'Sit', 'Examine']);
  const NPC_STATE_MACHINE = {
    Idle:    { baseClip: 'Idle',    mode: 'native_clip', tiltX: 0, yOffset: 0, swayAmp: 0, nodAmp: 0 },
    Walk:    { baseClip: 'Walk',    mode: 'native_clip', tiltX: 0, yOffset: 0, swayAmp: 0, nodAmp: 0 },
    Talk:    { baseClip: 'Talk',    mode: 'native_clip', tiltX: 0, yOffset: 0, swayAmp: 0, nodAmp: 0 },
    Wave:    { baseClip: 'Wave',    mode: 'native_clip', tiltX: 0, yOffset: 0, swayAmp: 0, nodAmp: 0 },
    Listen:  { baseClip: 'Listen',  mode: 'native_clip', tiltX: 0, yOffset: 0, swayAmp: 0, nodAmp: 0 },
    Point:   { baseClip: 'Point',   mode: 'native_clip', tiltX: 0, yOffset: 0, swayAmp: 0, nodAmp: 0 },
    Sit:     { baseClip: 'Sit',     mode: 'native_clip', tiltX: 0, yOffset: 0, swayAmp: 0, nodAmp: 0 },
    Examine: { baseClip: 'Examine', mode: 'native_clip', tiltX: 0, yOffset: 0, swayAmp: 0, nodAmp: 0 }
  };
  let mixers = [];
  let npcs = [];
  let ecgCanvasCtx = null;
  let liveVitals = { hr: 98, sys: 148, dia: 92, spo2: 94 };

  function setVitals(v) {
    if (!v) return;
    liveVitals = Object.assign({}, liveVitals, v);
    updateEcgCanvas();
  }
  let ecgTexture = null;
  let ecgPhase = 0;
  let posCanvasCtx = null;
  let posTexture = null;
  let pharmacyTrayGroup = null;

  let currentMode = 'town';
  let cameraMode = 'orbit'; // 'orbit' | 'top' | 'follow'
  let langMode = 'guided'; // 'immersion' | 'guided' | 'bilingual'
  const BLDG_EN = {
    er: 'Emergency Dept.', lab: 'Radiology & Lab', pharmacy: 'Hospital Pharmacy',
    or: 'Operating Theatre', peds: 'Pediatrics Clinic', obgyn: 'OB/GYN Suite',
    ward: 'Inpatient Ward', cafe: 'Clinician Lounge', academic: 'Academic Hall'
  };
  let callbacks = {};
  let hoveredEntry = null;
  let avatarStyle = { coat: 0xffffff, scrubs: 0x1e5b5b, hair: 0x2e231d };

  let camYaw = 0.54;
  let camPitch = 0.48;
  let camDist = 37;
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
    const c = document.createElement('canvas'); c.width = 64; c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#6ba4c9');
    g.addColorStop(0.36, '#b4daea');
    g.addColorStop(0.60, '#f4ebd7');
    g.addColorStop(1.0, '#dfd4bd');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 512);
    return new THREE.CanvasTexture(c);
  }

  function makeGrassTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8fb67a'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,248,208,0.14)' : 'rgba(58,98,48,0.12)';
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 6, 3 + Math.random() * 5);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10);
    return t;
  }

  function makeCobbleTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dad0bc'; ctx.fillRect(0, 0, 256, 256);
    const cols = ['#ede5d5', '#e4dac7', '#dfd4bf', '#f1eadc'];
    for (let y = 0; y < 256; y += 32) {
      const off = (y / 32) % 2 === 0 ? 0 : 16;
      for (let x = -16; x < 256; x += 32) {
        ctx.fillStyle = cols[Math.floor(Math.random() * cols.length)];
        ctx.fillRect(x + off + 2, y + 2, 28, 28);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 5);
    return t;
  }

  function makeAwningStripeTexture(hexA, hexB = '#faf7f0') {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 128; x += 16) {
      ctx.fillStyle = (x / 16) % 2 === 0 ? hexA : hexB;
      ctx.fillRect(x, 0, 16, 64);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeRoofShingleTexture(hex) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hex; ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < 128; y += 16) {
      ctx.fillRect(0, y + 13, 128, 3);
      const off = (y / 16) % 2 === 0 ? 0 : 12;
      for (let x = -12; x < 128; x += 24) ctx.fillRect(x + off, y, 2, 14);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
    return t;
  }

  function makeSignTexture(text, bgHex, fgHex = '#ffffff') {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = fgHex; ctx.font = 'bold 28px Georgia, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 128, 34);
    return new THREE.CanvasTexture(c);
  }

  function makeWindowTexture() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 128, 128);
    g.addColorStop(0, '#c8e8f5'); g.addColorStop(0.5, '#8ac0d6'); g.addColorStop(1, '#fff0cc');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#f8f4eb'; ctx.lineWidth = 10; ctx.strokeRect(4, 4, 120, 120);
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 128); ctx.moveTo(0, 64); ctx.lineTo(128, 64); ctx.stroke();
    return new THREE.CanvasTexture(c);
  }

  function makeTileTexture(baseHex, lineHex, repeats = 6) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = lineHex; ctx.lineWidth = 3;
    for (let x = 0; x < 256; x += 64) for (let y = 0; y < 256; y += 64) ctx.strokeRect(x + 1, y + 1, 62, 62);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeats, repeats);
    return t;
  }

  function makeWoodTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const planks = ['#d8bc93', '#d0b38a', '#e0c59c', '#caa97f'];
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = planks[(y / 32) % planks.length]; ctx.fillRect(0, y, 256, 30);
      ctx.fillStyle = 'rgba(105,72,40,0.2)'; ctx.fillRect(0, y + 30, 256, 2);
      ctx.fillRect(((y / 32) * 73) % 220 + 18, y, 2, 30);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4);
    return t;
  }

  function makeHelipadTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5a6668'; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(128, 128, 96, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 124px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('H', 128, 134);
    return new THREE.CanvasTexture(c);
  }

  function setTimeOfDay(mode) {
    timeOfDay = mode || (timeOfDay === 'day' ? 'sunset' : timeOfDay === 'sunset' ? 'night' : 'day');
    if (!hemiLight || !sunLight || !fillLight) return timeOfDay;
    if (timeOfDay === 'day') {
      hemiLight.color.setHex(0xf2f6fa); hemiLight.groundColor.setHex(0x4a3f34); hemiLight.intensity = 0.42;
      sunLight.color.setHex(0xffebd0); sunLight.intensity = 1.58;
      fillLight.color.setHex(0xa8d4f0); fillLight.intensity = 0.44;
      if (scene.fog) scene.fog.color.setHex(currentMode === 'town' ? 0xdbeaf0 : 0x111a21);
      if (renderer) renderer.toneMappingExposure = 1.04;
    } else if (timeOfDay === 'sunset') {
      hemiLight.color.setHex(0xffd7b5); hemiLight.groundColor.setHex(0x8c644d); hemiLight.intensity = 0.72;
      sunLight.color.setHex(0xffa96b); sunLight.intensity = 1.15;
      fillLight.intensity = 0.28;
      if (scene.fog) scene.fog.color.setHex(0xe8c7b0);
      if (renderer) renderer.toneMappingExposure = 0.92;
    } else {
      hemiLight.color.setHex(0x4b6a82); hemiLight.groundColor.setHex(0x212c30); hemiLight.intensity = 0.58;
      sunLight.color.setHex(0x8cb5d6); sunLight.intensity = 0.55;
      fillLight.intensity = 0.26;
      if (scene.fog) scene.fog.color.setHex(0x1e2c33);
      if (renderer) renderer.toneMappingExposure = 0.86;
    }
    return timeOfDay;
  }

  function makeSlatTexture() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#c4a47c'; ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 12) {
      ctx.fillStyle = '#9c7d56'; ctx.fillRect(x, 0, 3, 128);
      ctx.fillStyle = '#d4b892'; ctx.fillRect(x + 3, 0, 4, 128);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1);
    return t;
  }

  function makeSnellenTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 384;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 384);
    ctx.strokeStyle = '#1e5b5b'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 248, 376);
    ctx.fillStyle = '#1f2421'; ctx.textAlign = 'center';
    [
      ['E', 72, 82], ['F P', 48, 142], ['T O Z', 36, 194],
      ['L P E D', 28, 240], ['P E C F D', 22, 282], ['E D F C Z P', 16, 320]
    ].forEach(([txt, sz, y]) => {
      ctx.font = `bold ${sz}px Georgia, serif`; ctx.fillText(txt, 128, y);
    });
    ctx.fillStyle = '#2c6e53'; ctx.fillRect(36, 156, 184, 5);
    ctx.fillStyle = '#b44437'; ctx.fillRect(36, 254, 184, 5);
    return new THREE.CanvasTexture(c);
  }

  function createPosTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 170;
    posCanvasCtx = c.getContext('2d');
    posTexture = new THREE.CanvasTexture(c);
    updatePosScreen({ items: [], total: '0.00', allergy: 'CHECK ALLERGY' });
    return posTexture;
  }

  function updatePosScreen(info) {
    if (!posCanvasCtx || !posTexture) return;
    const ctx = posCanvasCtx;
    ctx.fillStyle = '#122120'; ctx.fillRect(0, 0, 256, 170);
    ctx.fillStyle = '#1e5b5b'; ctx.fillRect(0, 0, 256, 30);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px monospace'; ctx.fillText('MEDVILLE POS / MAR', 10, 20);
    ctx.fillStyle = (info.allergy || '').includes('SAFE') ? '#6cf0aa' : '#ffd166';
    ctx.font = 'bold 12px monospace'; ctx.fillText(info.allergy || 'CHECK ALLERGY', 10, 50);
    ctx.fillStyle = '#dce8e6'; ctx.font = '12px monospace';
    (info.items || []).slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 10, 74 + i * 20));
    ctx.fillStyle = '#58c7f3'; ctx.font = 'bold 20px monospace';
    ctx.fillText('TOTAL $' + (info.total || '0.00'), 10, 152);
    posTexture.needsUpdate = true;
  }

  function updatePharmacyTray(count, allergySafe) {
    if (pharmacyTrayGroup) {
      while (pharmacyTrayGroup.children.length > 0) pharmacyTrayGroup.remove(pharmacyTrayGroup.children[0]);
      addBox(pharmacyTrayGroup, 1.35, 0.08, 0.78, 0, 0.04, 0, 0x2c6e53, false);
      if (count >= 1) addBox(pharmacyTrayGroup, 0.42, 0.03, 0.52, -0.36, 0.1, 0, 0xffffff, false);
      if (count >= 2) addBox(pharmacyTrayGroup, 0.28, 0.03, 0.18, -0.36, 0.12, 0.22, 0x5aa3a1, false);
      if (count >= 3) addBox(pharmacyTrayGroup, 0.28, 0.34, 0.24, 0.06, 0.25, -0.05, 0x457b9d);
      if (count >= 4) addBox(pharmacyTrayGroup, 0.24, 0.28, 0.24, 0.38, 0.22, 0.04, 0xb44437);
    }
    const items = [];
    if (count >= 1) items.push('1. Rx Sheet Verified');
    if (count >= 3) items.push('2. Atorvastatin  $9.99');
    if (count >= 4) items.push('3. Acetaminophen $5.49');
    const total = count >= 4 ? '15.48' : count >= 3 ? '9.99' : '0.00';
    updatePosScreen({
      items, total,
      allergy: allergySafe ? 'ALLERGY SAFE: NO PEN.' : 'CHECK ALLERGY FLAG'
    });
  }

  function makeFireExtinguisher(x, z) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.78, 12), mat(0xc0392b, 0.45, 0.2));
    body.position.y = 0.45; body.castShadow = true; g.add(body);
    addBox(g, 0.12, 0.16, 0.2, 0, 0.9, 0.06, 0x222625, false);
    g.position.set(x, 0, z);
    return g;
  }

  function makePendantLamp(x, y, z) {
    const g = new THREE.Group();
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), mat(0x2d3332));
    cord.position.y = y + 0.65; g.add(cord);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffd166, emissiveIntensity: 1.0 })
    );
    bulb.position.y = y; g.add(bulb);
    // 真实暖色点光源光晕洒在吧台/托盘上！
    const glow = new THREE.PointLight(0xffd79a, 0.55, 7.5);
    glow.position.set(0, y - 0.15, 0);
    g.add(glow);
    g.position.set(x, 0, z);
    return g;
  }

  function makeArchStudioBackdropTexture() {
    const c = document.createElement('canvas'); c.width = 16; c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#1e2c36');
    g.addColorStop(0.45, '#131d25');
    g.addColorStop(1.0, '#0b1116');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 16, 256);
    return new THREE.CanvasTexture(c);
  }

  function createStudioEnvMap(rendererRef) {
    try {
      const pmrem = new THREE.PMREMGenerator(rendererRef);
      const envScene = new THREE.Scene();
      // High-contrast ArchViz studio base so metals, glass & varnished wood catch crisp speculars
      envScene.background = new THREE.Color(0x1b242c);
      const ceilingSoftbox = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 18),
        new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
      );
      ceilingSoftbox.position.set(0, 11, 0); ceilingSoftbox.rotation.x = Math.PI / 2;
      envScene.add(ceilingSoftbox);
      const warmKey = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 14),
        new THREE.MeshBasicMaterial({ color: 0xffe9c7, side: THREE.DoubleSide })
      );
      warmKey.position.set(12, 5, 9); warmKey.lookAt(0, 0, 0);
      envScene.add(warmKey);
      const coolWindow = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 12),
        new THREE.MeshBasicMaterial({ color: 0xbce0f7, side: THREE.DoubleSide })
      );
      coolWindow.position.set(-13, 4, -5); coolWindow.lookAt(0, 0, 0);
      envScene.add(coolWindow);
      const rimStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(26, 4),
        new THREE.MeshBasicMaterial({ color: 0xdff2ff, side: THREE.DoubleSide })
      );
      rimStrip.position.set(0, 7, -14); rimStrip.lookAt(0, 0, 0);
      envScene.add(rimStrip);
      const floorCard = new THREE.Mesh(
        new THREE.PlaneGeometry(36, 36),
        new THREE.MeshBasicMaterial({ color: 0x4c3f32, side: THREE.DoubleSide })
      );
      floorCard.position.set(0, -10, 0); floorCard.rotation.x = Math.PI / 2;
      envScene.add(floorCard);
      const tex = pmrem.fromScene(envScene, 0.035).texture;
      pmrem.dispose();
      return tex;
    } catch (e) {
      return null;
    }
  }

  function makePosterTexture(title, lines, accent = '#1e5b5b', bg = '#faf7f0') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 320;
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
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#18242a'; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#92aeb8';
    ctx.beginPath(); ctx.ellipse(88, 128, 44, 72, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(168, 128, 44, 72, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(225,245,255,0.48)'; ctx.lineWidth = 5;
    for (let y = 78; y < 185; y += 22) { ctx.beginPath(); ctx.arc(128, y, 78, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    ctx.fillStyle = 'rgba(245,252,255,0.8)'; ctx.beginPath(); ctx.arc(92, 162, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5ef29e'; ctx.font = 'bold 16px monospace'; ctx.fillText('RLL CONSOL.', 16, 238);
    return new THREE.CanvasTexture(c);
  }

  function createEcgTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160;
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
    ctx.fillStyle = liveVitals.hr > 120 || liveVitals.hr < 50 ? '#ff6b6b' : '#6cf0aa';
    ctx.font = 'bold 18px monospace'; ctx.fillText(`HR ${liveVitals.hr}`, 12, 24);
    ctx.fillStyle = liveVitals.spo2 < 92 ? '#ff6b6b' : '#58c7f3';
    ctx.fillText(`SpO2 ${liveVitals.spo2}%`, 110, 24);
    ctx.fillStyle = (liveVitals.sys >= 160 || liveVitals.sys < 90) ? '#ff6b6b' : '#ffd166';
    ctx.font = '14px monospace'; ctx.fillText(`BP ${liveVitals.sys}/${liveVitals.dia}`, 12, 146);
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

  /* ==================== 精细复用资产 ==================== */
  function makeCharacter(opts = {}) {
    const g = new THREE.Group();
    const skin = opts.skin || 0xf2c9a8;
    const coat = opts.coat !== undefined ? opts.coat : 0xffffff;
    const scrubs = opts.scrubs !== undefined ? opts.scrubs : 0x1e5b5b;
    const hair = opts.hair !== undefined ? opts.hair : 0x3b2f2a;

    addBox(g, 0.22, 0.12, 0.32, -0.15, 0.06, 0.04, 0x353b3a);
    addBox(g, 0.22, 0.12, 0.32, 0.15, 0.06, 0.04, 0x353b3a);
    const legL = addBox(g, 0.2, 0.48, 0.2, -0.15, 0.34, 0, scrubs);
    const legR = addBox(g, 0.2, 0.48, 0.2, 0.15, 0.34, 0, scrubs);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.8, 12), mat(coat, 0.74));
    body.position.set(0, 0.94, 0); body.scale.set(1.06, 1, 0.65); body.castShadow = true; g.add(body);
    const collar = addBox(g, 0.22, 0.42, 0.36, 0, 1.0, 0.05, scrubs, false);
    addBox(g, 0.12, 0.16, 0.04, 0.16, 1.08, 0.23, 0xd49424, false);
    if (opts.hasSteth) {
      const st = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 20, Math.PI * 1.2), mat(0x283030, 0.38, 0.3));
      st.position.set(0, 1.24, 0.16); st.rotation.z = Math.PI * 0.9; g.add(st);
    }
    const armL = addBox(g, 0.17, 0.58, 0.17, -0.4, 0.94, 0, coat);
    const armR = addBox(g, 0.17, 0.58, 0.17, 0.4, 0.94, 0, coat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), mat(skin, 0.58));
    head.position.set(0, 1.56, 0); head.castShadow = true; g.add(head);
    const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), mat(hair, 0.78));
    hairM.position.set(0, 1.6, -0.02); hairM.castShadow = true; g.add(hairM);
    const eGeo = new THREE.SphereGeometry(0.032, 8, 8), eMat = mat(0x222222, 0.3);
    const eL = new THREE.Mesh(eGeo, eMat); eL.position.set(-0.09, 1.56, 0.24); g.add(eL);
    const eR = new THREE.Mesh(eGeo, eMat); eR.position.set(0.09, 1.56, 0.24); g.add(eR);

    if (opts.isPlayer) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.52, 0.68, 36),
        new THREE.MeshBasicMaterial({ color: 0xe6a82e, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.userData.keepOnGlbReplace = true; g.add(ring);
    }
    g.userData = { legL, legR, armL, armR, body, collar, hairM };
    return g;
  }

  function updateAvatar(style) {
    avatarStyle = Object.assign({}, avatarStyle, style);
    if (!playerGroup) return;
    const u = playerGroup.userData;
    if (u.body && u.body.material) u.body.material.color.setHex(avatarStyle.coat);
    if (u.armL && u.armL.material) u.armL.material.color.setHex(avatarStyle.coat);
    if (u.armR && u.armR.material) u.armR.material.color.setHex(avatarStyle.coat);
    if (u.legL && u.legL.material) u.legL.material.color.setHex(avatarStyle.scrubs);
    if (u.legR && u.legR.material) u.legR.material.color.setHex(avatarStyle.scrubs);
    if (u.collar && u.collar.material) u.collar.material.color.setHex(avatarStyle.scrubs);
    if (u.hairM && u.hairM.material) u.hairM.material.color.setHex(avatarStyle.hair);
    // Also tint rigged GLB avatar materials when loaded
    playerGroup.traverse((c) => {
      if (!c.isMesh || !c.material) return;
      const mats = Array.isArray(c.material) ? c.material : [c.material];
      mats.forEach((m) => {
        if (!m || !m.name || !m.color) return;
        if (m.name.includes('Coat')) m.color.setHex(avatarStyle.coat);
        else if (m.name.includes('Scrubs')) m.color.setHex(avatarStyle.scrubs);
        else if (m.name.includes('Hair')) m.color.setHex(avatarStyle.hair);
      });
    });
  }

  function makeBicycle(x, z, rotY = 0, color = 0x1e5b5b) {
    const g = new THREE.Group();
    const wheelGeo = new THREE.TorusGeometry(0.32, 0.045, 8, 18);
    const wMat = mat(0x2b302e, 0.7);
    const w1 = new THREE.Mesh(wheelGeo, wMat); w1.position.set(-0.5, 0.34, 0); g.add(w1);
    const w2 = new THREE.Mesh(wheelGeo, wMat); w2.position.set(0.5, 0.34, 0); g.add(w2);
    addBox(g, 0.96, 0.07, 0.07, 0, 0.56, 0, color);
    addBox(g, 0.07, 0.5, 0.07, -0.35, 0.62, 0, color);
    addBox(g, 0.07, 0.44, 0.07, 0.38, 0.62, 0, color);
    addBox(g, 0.08, 0.08, 0.46, 0.38, 0.88, 0, 0x3b4442);
    addBox(g, 0.24, 0.07, 0.14, -0.35, 0.88, 0, 0x7c5434);
    g.position.set(x, 0, z); g.rotation.y = rotY;
    return g;
  }

  function makeTree(x, z, scale = 1, pine = false) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 1.2, 8), mat(0x7c5a3c, 0.9));
    trunk.position.y = 0.6; trunk.castShadow = true; g.add(trunk);
    if (pine) {
      [[1.05, 1.8, 1.8, 0x477b54], [0.78, 1.4, 2.7, 0x5c966a], [0.48, 0.95, 3.4, 0x72ad7e]].forEach(([r, h, y, col]) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), mat(col, 0.88));
        cone.position.y = y; cone.castShadow = true; g.add(cone);
      });
    } else {
      const oakVis = new THREE.Group();
      g.userData.visualGroup = oakVis;
      g.add(oakVis);
      [[0, 1.75, 0, 0.98, 0x5c9163], [0.45, 2.2, 0.25, 0.66, 0x72ab77], [-0.42, 2.05, -0.22, 0.62, 0x4e8056]].forEach(([lx, ly, lz, r, col]) => {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat(col, 0.86));
        puff.position.set(lx, ly, lz); puff.castShadow = true; oakVis.add(puff);
      });
      trunk.userData.keepOnGlbReplace = false;
      loadModelById('mdl-tree-oak', g, { scale: 1.0 });
    }
    g.position.set(x, 0, z); g.scale.setScalar(scale);
    animatedItems.push({ obj: g, type: 'sway', offset: Math.random() * 6 });
    return g;
  }

  function makeHedge(x, z, w, d) {
    const h = addBox(activeGroup, w, 0.68, d, x, 0.34, z, 0x518358);
    h.castShadow = true;
    return h;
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

  function makePatioSet(x, z, colorHex = 0xd49424) {
    const g = new THREE.Group();
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 16), mat(0xf6efe2));
    table.position.y = 0.72; table.castShadow = true; g.add(table);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 8), mat(0x5b4634));
    leg.position.y = 1.2; g.add(leg);
    const dome = new THREE.Mesh(new THREE.ConeGeometry(1.42, 0.55, 10), mat(colorHex, 0.78));
    dome.position.y = 2.4; dome.castShadow = true; g.add(dome);
    // 配对两把咖啡小木椅
    [-1.02, 1.02].forEach((cx) => {
      addBox(g, 0.42, 0.08, 0.42, cx, 0.44, 0, 0x9c7248);
      addBox(g, 0.08, 0.44, 0.08, cx, 0.22, 0, 0x5b4634);
    });
    g.position.set(x, 0, z);
    return g;
  }

  function makeLamp(x, z) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 3.1, 8), mat(0x3a4745, 0.4, 0.4));
    pole.position.y = 1.55; pole.castShadow = true; g.add(pole);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfff5cc, emissive: 0xffd166, emissiveIntensity: 0.85 }));
    globe.position.y = 3.2; g.add(globe);
    const lampLight = new THREE.PointLight(0xffd28a, 0.35, 8.5);
    lampLight.position.y = 3.1; g.add(lampLight);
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

  function makeFlagPole(x, z) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 6.2, 8), mat(0xcfd8da, 0.3, 0.6));
    pole.position.y = 3.1; g.add(pole);
    const flag = addBox(g, 1.8, 0.95, 0.05, 0.92, 5.5, 0, 0x1e5b5b, false);
    addBox(g, 0.5, 0.14, 0.07, 0.92, 5.5, 0, 0xffffff, false);
    addBox(g, 0.14, 0.5, 0.07, 0.92, 5.5, 0, 0xffffff, false);
    g.position.set(x, 0, z);
    animatedItems.push({ obj: flag, type: 'sway', offset: 1.2 });
    return g;
  }

  function makeCloud(x, y, z) {
    const g = new THREE.Group();
    const cMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, transparent: true, opacity: 0.9 });
    [[-0.9, 0, 0, 0.8], [0, 0.28, 0, 1.15], [0.95, 0, 0.1, 0.76]].forEach(([cx, cy, cz, r]) => {
      const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), cMat);
      p.position.set(cx, cy, cz); g.add(p);
    });
    g.position.set(x, y, z);
    animatedItems.push({ obj: g, type: 'cloud', speed: 0.35 + Math.random() * 0.25 });
    return g;
  }

  function makeBird(x, y, z) {
    const g = new THREE.Group();
    const bMat = mat(0xffffff, 0.7);
    const wL = addBox(g, 0.55, 0.05, 0.16, -0.28, 0, 0, bMat, false);
    const wR = addBox(g, 0.55, 0.05, 0.16, 0.28, 0, 0, bMat, false);
    g.position.set(x, y, z);
    animatedItems.push({ obj: g, wL, wR, type: 'bird', angle: Math.random() * 6.28, radius: 13 + Math.random() * 6, height: y });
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
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; ring.visible = false;
    return ring;
  }

  function formatLabelHtml(entry) {
    const enTitle = entry.type === 'building'
      ? (BLDG_EN[entry.id] || entry.labelText)
      : (entry.subText || entry.labelText);
    const zhTitle = entry.labelText || enTitle;
    if (langMode === 'immersion') {
      return `<span class="l3-zh">${enTitle}</span>`;
    }
    // Keep Chinese-first consistent across plaza & all 11 rooms (guided & bilingual)
    return `<span class="l3-zh">${zhTitle}</span>${enTitle && enTitle !== zhTitle ? `<span class="l3-en">${enTitle}</span>` : ''}`;
  }

  function setLangMode(mode) {
    langMode = mode || 'guided';
    interactables.forEach((entry) => {
      if (entry.labelEl) entry.labelEl.innerHTML = formatLabelHtml(entry);
    });
  }

  function focusItem(id) {
    const found = interactables.find((e) => e.id === id);
    if (!found || !found.mesh) return;
    const p = new THREE.Vector3();
    found.mesh.getWorldPosition(p);
    camTarget.set(p.x, Math.max(1.2, p.y + 0.6), p.z);
    camDist = Math.min(camDist, currentMode === 'town' ? 20 : 10.5);
  }

  function registerInteractable(mesh, entry) {
    mesh.traverse((child) => { if (child.isMesh) child.userData.interactEntry = entry; });
    const lbl = document.createElement('div');
    lbl.className = 'label-3d' + (entry.found ? ' found' : '') + (entry.isTarget ? ' target' : '');
    lbl.innerHTML = formatLabelHtml(entry);
    lbl.onclick = (e) => { e.stopPropagation(); if (callbacks.onSelect) callbacks.onSelect(entry); };
    labelLayerEl.appendChild(lbl);
    entry.labelEl = lbl; entry.mesh = mesh;
    interactables.push(entry);
  }

  function saveActiveZoneState() {
    if (!activeZoneKey || !activeGroup) return;
    interactables.forEach((entry) => {
      if (entry.labelEl) entry.labelEl.style.display = 'none';
    });
    activeGroup.visible = false;
    zoneCache.set(activeZoneKey, {
      group: activeGroup,
      interactables,
      animatedItems,
      npcs,
      mixers,
      groundMesh,
      fog: scene ? scene.fog : null,
      pharmacyTrayGroup,
      camYaw,
      camPitch,
      camDist,
      targetX: camTarget ? camTarget.x : 0,
      targetZ: camTarget ? camTarget.z : 0,
      playerPos: playerGroup ? playerGroup.position.clone() : null
    });
  }

  function restoreZoneState(zoneKey) {
    const cached = zoneCache.get(zoneKey);
    if (!cached) return false;
    activeGroup = cached.group;
    interactables = cached.interactables;
    animatedItems = cached.animatedItems;
    npcs = cached.npcs;
    mixers = cached.mixers;
    groundMesh = cached.groundMesh;
    pharmacyTrayGroup = cached.pharmacyTrayGroup;
    if (scene) scene.fog = cached.fog;
    activeGroup.visible = true;
    interactables.forEach((entry) => {
      if (entry.labelEl) entry.labelEl.style.display = '';
    });
    camYaw = cached.camYaw;
    camPitch = cached.camPitch;
    camDist = cached.camDist;
    if (camTarget) camTarget.set(cached.targetX || 0, 0, cached.targetZ || 0);
    if (playerGroup && cached.playerPos) playerGroup.position.copy(cached.playerPos);
    moveTarget = null;
    activeZoneKey = zoneKey;
    return true;
  }

  function clearWorld() {
    // Only hide & detach working pointers for the outgoing zone; keep cached zones alive in scene!
    if (activeZoneKey && activeGroup) {
      saveActiveZoneState();
    } else if (activeGroup) {
      activeGroup.visible = false;
      if (labelLayerEl) labelLayerEl.innerHTML = '';
    }
    activeGroup = null;
    interactables = []; animatedItems = []; npcs = [];
    mixers = [];
    groundMesh = null; moveTarget = null;
    pharmacyTrayGroup = null;
  }

  /* ==================== 1. v4 建筑级 3D 医院大世界广场 ==================== */
  function buildTown(foundIds, questInfo) {
    clearWorld();
    scene.fog = new THREE.Fog(0xdbeaf0, 75, 160);
    activeGroup = new THREE.Group();

    // 天空渐变穹顶
    activeGroup.add(new THREE.Mesh(
      new THREE.SphereGeometry(85, 24, 16),
      new THREE.MeshBasicMaterial({ map: makeSkyDomeTexture(), side: THREE.BackSide })
    ));

    // 远山环抱地形（消除悬浮岛感）
    const hillAngles = [0.2, 0.9, 1.7, 2.5, 3.3, 4.1, 4.9, 5.7];
    hillAngles.forEach((ang, i) => {
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(14 + (i % 3) * 4, 14, 10),
        mat(i % 2 === 0 ? 0x89ae78 : 0x7ea46d, 0.96)
      );
      hill.position.set(Math.cos(ang) * 46, -6.5, Math.sin(ang) * 44);
      hill.scale.set(1.6, 0.72, 1.2);
      activeGroup.add(hill);
    });

    // Invisible raycast ground plane keeps click-to-walk active over the Blender campus plaza
    const walkPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(88, 88),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    walkPlane.rotation.x = -Math.PI / 2; walkPlane.position.y = 0.02;
    activeGroup.add(walkPlane);
    groundMesh = walkPlane;

    // Load real Blender 5.3.1 Hospital Campus Plaza (matches the map thumbnail!)
    const townShellVis = new THREE.Group();
    townShellVis.name = 'ProceduralTownShell';
    activeGroup.add(townShellVis);
    const townShellHost = new THREE.Group();
    townShellHost.name = 'BlenderCampusPlazaHost';
    townShellHost.userData.visualGroup = townShellVis;
    activeGroup.add(townShellHost);
    loadModelById('mdl-campus-plaza-r2', townShellHost, { scale: 1.0 });

    // 草坪大地 (fallback hidden when campus_plaza_r2.glb loads)
    const lawn = new THREE.Mesh(
      new THREE.CylinderGeometry(42, 42, 0.6, 56),
      new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 0.94 })
    );
    lawn.position.y = -0.32; lawn.receiveShadow = true;
    townShellVis.add(lawn);

    // 石板中央广场 + 马路牙子边框 (fallback hidden when campus_plaza_r2.glb loads)
    const cobble = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.16, 20),
      new THREE.MeshStandardMaterial({ map: makeCobbleTexture(), roughness: 0.88 })
    );
    cobble.position.set(0, 0.01, 0); cobble.receiveShadow = true;
    townShellVis.add(cobble);

    // 十字步道 + 白色斑马线
    addBox(townShellVis, 4.4, 0.17, 30, 0, 0.02, 0, 0xe8dfd0, false);
    addBox(townShellVis, 32, 0.17, 4.2, 0, 0.02, 0, 0xe8dfd0, false);
    for (let z = -1.4; z <= 1.4; z += 0.7) {
      addBox(townShellVis, 1.1, 0.19, 0.34, -4.6, 0.025, z, 0xfaf7f0, false);
      addBox(townShellVis, 1.1, 0.19, 0.34, 4.6, 0.025, z, 0xfaf7f0, false);
    }

    // 多层石雕喷泉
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

    // 直升机停机坪 + 旗杆 + 自行车停放 + 花坛 + 露天咖啡座
    const heli = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.9, 0.14, 28), new THREE.MeshStandardMaterial({ map: makeHelipadTexture(), roughness: 0.9 }));
    heli.position.set(-20.2, 0.07, -6.2); heli.receiveShadow = true; activeGroup.add(heli);
    activeGroup.add(makeFlagPole(-3.6, -5.8));
    activeGroup.add(makeBicycle(3.6, 7.6, 0.2, 0x1e5b5b));
    activeGroup.add(makeBicycle(4.4, 7.6, 0.2, 0xb44437));
    // 斑马线旁庭院石柱 (bollards)
    [[-3.8, -1.8], [-3.8, 1.8], [3.8, -1.8], [3.8, 1.8]].forEach(([bx, bz]) => {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.62, 10), mat(0x4a5554, 0.4, 0.3));
      bollard.position.set(bx, 0.31, bz); bollard.castShadow = true; activeGroup.add(bollard);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10), mat(0xe6a82e));
      cap.position.set(bx, 0.62, bz); activeGroup.add(cap);
    });
    // 柔和阳光漂浮微尘粒子（营造温暖空气感）
    const moteGeo = new THREE.BufferGeometry();
    const motePos = [];
    for (let i = 0; i < 42; i++) {
      motePos.push((Math.random() - 0.5) * 28, 1.5 + Math.random() * 6.5, (Math.random() - 0.5) * 20);
    }
    moteGeo.setAttribute('position', new THREE.Float32BufferAttribute(motePos, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: 0xfff3c4, size: 0.18, transparent: true, opacity: 0.55 })
    );
    activeGroup.add(motes);
    animatedItems.push({ obj: motes, type: 'sway', offset: 0.6 });
    activeGroup.add(makeFlowerBed(-5.6, -3.5, 2.4, 1.4));
    activeGroup.add(makeFlowerBed(5.6, -3.5, 2.4, 1.4));
    activeGroup.add(makePatioSet(-3.8, 5.4, 0xd49424));
    activeGroup.add(makePatioSet(3.8, 5.4, 0x1e5b5b));

    // 修剪树篱围合庭院
    makeHedge(-16, -11.5, 8, 1.1);
    makeHedge(16, -11.5, 8, 1.1);
    makeHedge(-16, 11.5, 8, 1.1);
    makeHedge(16, 11.5, 8, 1.1);

    const winMat = new THREE.MeshBasicMaterial({ map: makeWindowTexture() });

    // Mapped DIRECTLY onto the REAL architectural wings & entrances of Blender campus_plaza_r2.glb:
    // - West Tower (X=-18.6..-5.8, Z=-28.3..-11.9, Y=0..20.8) + parked ambulance at (-7.8, -10.3)
    // - Main Central Tower (X=-7.1..7.0, Z=-34.2..-23.4, Y=0..25.8)
    // - Glass Atrium & Canopy (X=-4.9..16.5, Z=-23.2..-7.5, Y=0..7.1)
    // - East Outpatient Wing (X=9.9..20.3, Z=-24.6..-11.8, Y=0..9.3)
    const buildings = [
      { id: 'er', name: '急诊抢救室', sign: 'EMERGENCY', x: -11.4, z: -13.2, w: 6.0, h: 4.5, d: 4.5, wall: 0xf7efe4, roof: 0xb44437, pitched: false, ly: 4.2 },
      { id: 'or', name: '手术室', sign: 'SURGERY OR', x: -12.4, z: -15.5, w: 6.0, h: 4.5, d: 4.5, wall: 0xe8eff2, roof: 0x2e6478, pitched: false, ly: 9.8 },
      { id: 'anesthesia', name: '麻醉室', sign: 'ANESTHESIA', x: -12.4, z: -17.5, w: 6.0, h: 4.5, d: 4.5, wall: 0xe8f3f4, roof: 0x1e5b5b, pitched: false, ly: 14.8 },
      { id: 'ward', name: '心内科病房', sign: 'CARDIOLOGY', x: 0, z: -24.0, w: 8.5, h: 5.5, d: 5.5, wall: 0xf4ede3, roof: 0x1e5b5b, pitched: false, ly: 14.2 },
      { id: 'academic', name: '学术会议厅', sign: 'ACADEMIC', x: 0, z: -24.0, w: 8.5, h: 5.0, d: 5.5, wall: 0xedf0f4, roof: 0x455f78, pitched: true, ly: 20.5 },
      { id: 'lab', name: '检验与影像室', sign: 'LAB & CT', x: -2.6, z: -15.2, w: 5.2, h: 4.2, d: 4.5, wall: 0xeef3f6, roof: 0x3b6e8a, pitched: false, ly: 5.8 },
      { id: 'pharmacy', name: '分诊与药房', sign: 'PHARMACY', x: 3.4, z: -15.2, w: 5.2, h: 4.0, d: 4.5, wall: 0xebf3ef, roof: 0x2c6e53, pitched: true, ly: 5.8 },
      { id: 'cafe', name: '医生咖啡厅', sign: 'CAFE LOUNGE', x: 3.8, z: -9.8, w: 4.8, h: 3.6, d: 4.0, wall: 0xf9efe2, roof: 0xb57c3a, pitched: true, ly: 3.0 },
      { id: 'peds', name: '儿科诊室', sign: 'PEDIATRICS', x: 14.8, z: -13.0, w: 6.2, h: 4.0, d: 4.5, wall: 0xfbf2e8, roof: 0xd98643, pitched: true, ly: 4.2 },
      { id: 'obgyn', name: '妇产科', sign: 'OB / GYN', x: 14.8, z: -15.0, w: 6.2, h: 4.0, d: 4.5, wall: 0xfaeff0, roof: 0xb85f6d, pitched: true, ly: 8.6 }
    ];

    buildings.forEach((b) => {
      const bg = new THREE.Group();
      bg.position.set(b.x, 0, b.z);
      if (b.x < -12) bg.rotation.y = Math.PI / 2;
      else if (b.x > 12) bg.rotation.y = -Math.PI / 2;
      else if (b.z > 0) bg.rotation.y = Math.PI;

      const roofHexStr = '#' + b.roof.toString(16).padStart(6, '0');
      const shingleMat = new THREE.MeshStandardMaterial({ map: makeRoofShingleTexture(roofHexStr), roughness: 0.8 });

      addBox(bg, b.w + 0.34, 0.3, b.d + 0.34, 0, 0.15, 0, 0xd8cfc0, false);
      addBox(bg, b.w, b.h, b.d, 0, b.h / 2 + 0.15, 0, b.wall);

      if (b.pitched) {
        // 四坡屋顶（Murmur Falls 经典建筑质感）
        const hip = new THREE.Mesh(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.78, 1.85, 4), shingleMat);
        hip.rotation.y = Math.PI / 4;
        hip.scale.set(b.w / Math.max(b.w, b.d) * 1.12, 1, b.d / Math.max(b.w, b.d) * 1.12);
        hip.position.y = b.h + 1.05;
        hip.castShadow = true;
        bg.add(hip);
      } else {
        addBox(bg, b.w + 0.5, 0.45, b.d + 0.5, 0, b.h + 0.36, 0, shingleMat);
        addBox(bg, b.w - 0.65, 0.36, b.d - 0.65, 0, b.h + 0.72, 0, 0xe8e0d2);
        // 屋顶设备箱
        addBox(bg, 0.9, 0.5, 0.7, -b.w * 0.22, b.h + 1.05, -0.5, 0xbec7ca);
      }

      // 屋顶立体十字标志
      addBox(bg, 0.9, 0.26, 0.18, 0, b.h + (b.pitched ? 2.1 : 1.3), b.d * 0.24, b.roof, false);
      addBox(bg, 0.26, 0.9, 0.18, 0, b.h + (b.pitched ? 2.1 : 1.3), b.d * 0.24, b.roof, false);

      // 门面招牌 + 条纹遮阳篷
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(2.65, 0.6, 0.12),
        [mat(b.roof), mat(b.roof), mat(b.roof), mat(b.roof), new THREE.MeshBasicMaterial({ map: makeSignTexture(b.sign, roofHexStr) }), mat(b.roof)]
      );
      signBoard.position.set(0, 2.78, b.d / 2 + 0.12); bg.add(signBoard);
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(2.95, 0.18, 1.18),
        new THREE.MeshStandardMaterial({ map: makeAwningStripeTexture(roofHexStr), roughness: 0.8 })
      );
      awning.position.set(0, 2.22, b.d / 2 + 0.56); awning.rotation.x = 0.22; awning.castShadow = true; bg.add(awning);

      // 双扇玻璃门 + 台阶 + 门前小盆栽
      addBox(bg, 1.5, 2.0, 0.14, 0, 1.14, b.d / 2 + 0.04, 0x3b4d4c);
      addBox(bg, 0.56, 1.5, 0.16, -0.34, 1.14, b.d / 2 + 0.05, 0x9bd0e0, false);
      addBox(bg, 0.56, 1.5, 0.16, 0.34, 1.14, b.d / 2 + 0.05, 0x9bd0e0, false);
      addBox(bg, 2.3, 0.16, 0.88, 0, 0.08, b.d / 2 + 0.42, 0xd8cfc0, false);

      // 格栅窗户 + 窗台小花箱
      [-1.75, 1.75].forEach((wx) => {
        const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.12, 0.1), winMat);
        wPane.position.set(wx, 2.25, b.d / 2 + 0.04); bg.add(wPane);
        addBox(bg, 1.24, 0.16, 0.28, wx, 1.66, b.d / 2 + 0.12, 0xffffff, false);
        if (b.id === 'peds' || b.id === 'cafe' || b.id === 'obgyn') {
          addBox(bg, 0.96, 0.2, 0.22, wx, 1.8, b.d / 2 + 0.14, 0x5c966a, false);
        }
      });
      if (b.h > 4.8) {
        [-1.75, 0, 1.75].forEach((wx) => {
          const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.96, 0.1), winMat);
          wPane.position.set(wx, 4.15, b.d / 2 + 0.04); bg.add(wPane);
        });
      }

      // Attach procedural fallback boxes into townShellVis so campus_plaza_r2.glb replaces cartoon boxes cleanly,
      // while bg remains active with transparent click hit-box + floating bilingual label!
      const hitPad = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
      );
      hitPad.position.y = b.h / 2;
      bg.add(hitPad);
      const visClone = bg.clone();
      // Keep only hitPad in bg; visual meshes move into townShellVis via a dedicated group
      while (bg.children.length > 0) bg.remove(bg.children[0]);
      bg.add(hitPad);
      townShellVis.add(visClone);
      activeGroup.add(bg);
      const roomItems = MEDVILLE_DATA.rooms[b.id].items;
      const done = roomItems.filter((it) => (foundIds || []).includes(it.id)).length;
      registerInteractable(bg, {
        type: 'building',
        id: b.id,
        labelText: b.name,
        subText: `${done}/${roomItems.length} · 点击进入`,
        found: done === roomItems.length,
        isTarget: questInfo && questInfo.room === b.id,
        yOffset: b.ly || (b.h + (b.pitched ? 2.7 : 2.2))
      });
    });

    // 精致救护车
    const amb = new THREE.Group();
    amb.position.set(-5.8, 0, -6.2);
    amb.userData.visualGroup = new THREE.Group();
    amb.add(amb.userData.visualGroup);
    const av = amb.userData.visualGroup;
    addBox(av, 1.75, 1.32, 2.4, 0, 0.92, -0.45, 0xffffff);
    addBox(av, 1.7, 1.0, 0.95, 0, 0.78, 1.15, 0xf2f4f5);
    addBox(av, 1.78, 0.22, 3.3, 0, 0.72, 0, 0xc2483b, false);
    addBox(av, 1.46, 0.56, 0.1, 0, 1.18, 1.56, 0x7ab7cc, false);
    addBox(av, 0.34, 0.16, 0.08, -0.58, 0.58, 1.64, 0xfff3b0, false);
    addBox(av, 0.34, 0.16, 0.08, 0.58, 0.58, 1.64, 0xfff3b0, false);
    addBox(av, 0.08, 0.54, 0.18, 0.89, 1.08, -0.45, 0xc2483b, false);
    addBox(av, 0.08, 0.18, 0.54, 0.89, 1.08, -0.45, 0xc2483b, false);
    const beaconR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff3b30, emissiveIntensity: 1.2 }));
    beaconR.position.set(-0.24, 1.68, 0.55); av.add(beaconR);
    const beaconB = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), new THREE.MeshStandardMaterial({ color: 0x0a84ff, emissive: 0x0a84ff, emissiveIntensity: 1.2 }));
    beaconB.position.set(0.24, 1.68, 0.55); av.add(beaconB);
    [-0.8, 0.8].forEach((wx) => [-1.05, 1.0].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 14), mat(0x282d2b));
      wheel.rotation.z = Math.PI / 2; wheel.position.set(wx, 0.3, wz); av.add(wheel);
    }));
    // Move legacy duplicate procedural entrance/props into townShellVis so Blender's real canopy, fountain, trees & ambulance shine cleanly
    townShellVis.add(amb);
    animatedItems.push({ obj: beaconR, type: 'blink', offset: 0 });
    animatedItems.push({ obj: beaconB, type: 'blink', offset: 3.14 });

    [[-4.2, -3.5], [4.2, -3.5], [-4.2, 3.5], [4.2, 3.5]].forEach(([lx, lz]) => townShellVis.add(makeLamp(lx, lz)));
    townShellVis.add(makeBench(-5.4, 0, Math.PI / 2));
    townShellVis.add(makeBench(5.4, 0, -Math.PI / 2));
    [[-16, -13, true], [16, -13, false], [-18, 11, false], [18, 11, true], [-5, -15, false], [5, -15, true], [-5, 15, true], [5, 15, false]].forEach(([tx, tz, p], i) => townShellVis.add(makeTree(tx, tz, 1.0 + (i % 3) * 0.16, p)));
    activeGroup.add(makeCloud(-14, 18, -18));
    activeGroup.add(makeCloud(8, 20, -22));
    activeGroup.add(makeCloud(16, 18, 8));
    activeGroup.add(makeBird(0, 12, 0));
    activeGroup.add(makeBird(5, 14, 4));

    const n1 = new THREE.Group();
    const n1Vis = new THREE.Group(); n1Vis.add(makeCharacter({ coat: 0xffffff, scrubs: 0x3b8566, hasSteth: true }));
    n1.userData.visualGroup = n1Vis; n1.add(n1Vis);
    n1.position.set(-5, 0, -1.8); activeGroup.add(n1);
    loadModelById('mdl-doctor-avatar', n1, { scale: 1.08 });
    npcs.push({ mesh: n1, axis: 'x', min: -6.5, max: 6.5, speed: 1.4, dir: 1, phase: 0 });
    const n2 = new THREE.Group();
    const n2Vis = new THREE.Group(); n2Vis.add(makeCharacter({ coat: 0x5c8fa1, scrubs: 0x2c4866 }));
    n2.userData.visualGroup = n2Vis; n2.add(n2Vis);
    n2.position.set(2.8, 0, -3); activeGroup.add(n2);
    loadModelById('mdl-nurse-avatar', n2, { scale: 1.08 });
    npcs.push({ mesh: n2, axis: 'z', min: -4.2, max: 4.2, speed: 1.15, dir: 1, phase: 1.4 });
    const n3 = new THREE.Group();
    const n3Vis = new THREE.Group(); n3Vis.add(makeCharacter({ coat: 0xffffff, scrubs: 0xc46b5e }));
    n3.userData.visualGroup = n3Vis; n3.add(n3Vis);
    n3.position.set(5, 0, 2.2); activeGroup.add(n3);
    loadModelById('mdl-doctor-avatar', n3, { scale: 1.08 });
    npcs.push({ mesh: n3, axis: 'x', min: -6, max: 6, speed: 1.25, dir: -1, phase: 2.8 });

    playerGroup = makeCharacter({ isPlayer: true, ...avatarStyle, hasSteth: true });
    playerPos.set(0, 0, 5.2); playerGroup.position.copy(playerPos);
    // Grounded contact blob shadow (zero GPU shadow cost)
    const bsCanvas = document.createElement('canvas'); bsCanvas.width = 64; bsCanvas.height = 64;
    const bctx = bsCanvas.getContext('2d');
    const bg = bctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    bg.addColorStop(0, 'rgba(18,32,40,0.34)'); bg.addColorStop(1, 'rgba(18,32,40,0)');
    bctx.fillStyle = bg; bctx.fillRect(0, 0, 64, 64);
    const pShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.18),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bsCanvas), transparent: true, depthWrite: false })
    );
    pShadow.rotation.x = -Math.PI / 2; pShadow.position.y = 0.025; pShadow.userData.keepOnGlbReplace = true;
    playerGroup.add(pShadow);
    // Replace boxy fallback with rigged Blender doctor_avatar.glb (Idle/Walk animations)
    const pVis = new THREE.Group();
    playerGroup.userData.visualGroup = pVis;
    playerGroup.add(pVis);
    Array.from(playerGroup.children).forEach((ch) => {
      if (ch !== pVis && (!ch.userData || !ch.userData.keepOnGlbReplace)) {
        pVis.add(ch);
      }
    });
    loadModelById('mdl-doctor-avatar', playerGroup, { scale: 1.08 });
    activeGroup.add(playerGroup);

    moveRing = makeMoveRing(); activeGroup.add(moveRing);
    questArrow = makeQuestArrow(); activeGroup.add(questArrow);
    updateQuestArrowPosition();

    scene.add(activeGroup);

    camTarget.set(0, 7.4, -14.0);
    camYaw = 0.34;
    camPitch = cameraMode === 'top' ? 1.15 : 0.40;
    camDist = cameraMode === 'top' ? 58 : 53;
  }

  /* ==================== 2. v4 真实有人味的 9 间剖面室 ==================== */
  function buildRoom(roomId, foundIds, questInfo) {
    clearWorld();
    const room = MEDVILLE_DATA.rooms[roomId];
    if (!room) return;
    scene.fog = new THREE.Fog(0x111a21, 34, 72);
    activeGroup = new THREE.Group();
    activeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(58, 24, 16), new THREE.MeshBasicMaterial({ map: makeArchStudioBackdropTexture(), side: THREE.BackSide })));

    const W = 13.0, D = 10.2;
    const floorTex =
      roomId === 'ward' || roomId === 'cafe' || roomId === 'apartment' ? makeWoodTexture() :
      roomId === 'pharmacy' ? makeTileTexture('#ebf3ef', 'rgba(44,110,83,0.16)', 5) :
      roomId === 'lab' || roomId === 'or' ? makeTileTexture('#e6f0f3', 'rgba(46,100,120,0.16)', 5) :
      roomId === 'peds' ? makeTileTexture('#fbf3e7', 'rgba(217,134,67,0.14)', 5) :
      roomId === 'obgyn' ? makeTileTexture('#f9eff0', 'rgba(184,95,109,0.14)', 5) :
      roomId === 'academic' ? makeTileTexture('#e9edf2', 'rgba(30,91,91,0.12)', 5) :
      makeTileTexture('#f2ece1', 'rgba(150,136,112,0.18)', 5);

    const shellVis = new THREE.Group();
    shellVis.name = 'ProceduralRoomShell';
    activeGroup.add(shellVis);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(W, 0.28, D),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: roomId === 'ward' || roomId === 'cafe' || roomId === 'apartment' ? 0.62 : 0.48, metalness: 0.04 })
    );
    floor.position.y = -0.14; floor.receiveShadow = true;
    shellVis.add(floor);
    // Keep invisible raycast floor plane always active even when Blender shell replaces shellVis
    const rayFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    rayFloor.rotation.x = -Math.PI / 2; rayFloor.position.y = 0.01;
    activeGroup.add(rayFloor);
    groundMesh = rayFloor;

    const wallColor = roomId === 'pharmacy' ? 0xe5efe9 : roomId === 'cafe' ? 0xf6e9d7 : roomId === 'lab' || roomId === 'or' ? 0xe2ebf0 : roomId === 'peds' ? 0xfcf2e5 : roomId === 'obgyn' ? 0xf8ebec : roomId === 'academic' ? 0xe4e8ed : 0xf4ede1;
    addBox(shellVis, W, 3.9, 0.3, 0, 1.95, -D / 2, wallColor);
    addBox(shellVis, 0.3, 3.9, D, -W / 2, 1.95, 0, wallColor);
    // 护墙板腰线（Murmur Falls 经典鼠尾草绿 / 临床灰蓝分区墙面）
    const wainscotColor =
      roomId === 'pharmacy' ? 0xcad8cf :
      roomId === 'ward' ? 0xc7d7d9 :
      roomId === 'cafe' ? 0xdcc3a6 :
      roomId === 'peds' ? 0xf0d5ba :
      roomId === 'obgyn' ? 0xe8cdd2 :
      0xcfd8d6;
    addBox(shellVis, W, 1.05, 0.32, 0, 0.525, -D / 2 + 0.01, wainscotColor, false);
    addBox(shellVis, 0.32, 1.05, D, -W / 2 + 0.01, 0.525, 0, wainscotColor, false);
    addBox(shellVis, W, 0.24, 0.36, 0, 0.12, -D / 2 + 0.03, 0xb8aa92, false);
    addBox(shellVis, 0.36, 0.24, D, -W / 2 + 0.03, 0.12, 0, 0xb8aa92, false);
    addBox(shellVis, W, 0.09, 0.36, 0, 1.06, -D / 2 + 0.03, 0xfaf7f0, false);
    addBox(shellVis, 0.36, 0.09, D, -W / 2 + 0.03, 1.06, 0, 0xfaf7f0, false);
    addBox(shellVis, W + 0.1, 0.12, 0.36, 0, 3.94, -D / 2, 0xb8aa92, false);
    addBox(shellVis, 0.36, 0.12, D + 0.1, -W / 2, 3.94, 0, 0xb8aa92, false);

    // 阳光格子窗 + 窗帘 + 斜射阳光光束
    const winMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.85, 2.6), new THREE.MeshBasicMaterial({ map: makeWindowTexture() }));
    winMesh.position.set(-W / 2 + 0.04, 2.25, 0.9); shellVis.add(winMesh);
    // Soft exterior courtyard foliage backdrop outside window (eliminates white fog void)
    const extCanvas = document.createElement('canvas'); extCanvas.width = 128; extCanvas.height = 96;
    const ectx = extCanvas.getContext('2d');
    const eg = ectx.createLinearGradient(0, 0, 0, 96);
    eg.addColorStop(0, '#9fcbe0'); eg.addColorStop(0.62, '#d8ebf2'); eg.addColorStop(1, '#8db47b');
    ectx.fillStyle = eg; ectx.fillRect(0, 0, 128, 96);
    ectx.fillStyle = '#6c9662'; ectx.beginPath(); ectx.arc(32, 68, 22, 0, Math.PI * 2); ectx.arc(96, 62, 26, 0, Math.PI * 2); ectx.fill();
    const extBackdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 2.9),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(extCanvas), side: THREE.DoubleSide })
    );
    extBackdrop.rotation.y = Math.PI / 2;
    extBackdrop.position.set(-W / 2 - 1.15, 2.25, 0.9);
    shellVis.add(extBackdrop);
    addBox(shellVis, 0.18, 2.3, 0.38, -W / 2 + 0.24, 2.1, -0.55, 0xfaf7f0, false);
    addBox(shellVis, 0.18, 2.3, 0.38, -W / 2 + 0.24, 2.1, 2.35, 0xfaf7f0, false);
    const sunBeam = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.6),
      new THREE.MeshBasicMaterial({ color: 0xfff7dc, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    sunBeam.rotation.x = -Math.PI / 2;
    sunBeam.position.set(-3.2, 0.04, 0.9);
    shellVis.add(sunBeam);

    // Full-room Blender 5.3.1 furnished dioramas (11/11 ALL indoor rooms!)
    const ROOM_SHELL_MODELS = {
      anesthesia: 'mdl-anesthesia-full-r1',
      er: 'mdl-er-full-r1',
      obgyn: 'mdl-obgyn-full-r1',
      peds: 'mdl-pediatrics-full-r1',
      ward: 'mdl-ward-full-r1',
      cafe: 'mdl-cafe-full-r1',
      academic: 'mdl-academic-full-r1',
      pharmacy: 'mdl-pharmacy-full-r1',
      or: 'mdl-or-full-r1',
      lab: 'mdl-lab-full-r1',
      apartment: 'mdl-apartment-full-r1'
    };
    if (ROOM_SHELL_MODELS[roomId]) {
      const shellHost = new THREE.Group();
      shellHost.name = `BlenderShellHost_${roomId}`;
      shellHost.userData.visualGroup = shellVis;
      activeGroup.add(shellHost);
      loadModelById(ROOM_SHELL_MODELS[roomId], shellHost, { scale: 1.0 });
    }

    // Move legacy JAN 2027 wall calendar into shellVis so it never clips Blender backwall features
    const calTex = makePosterTexture('JAN 2027', ['M  T  W  T  F  S', ' 4  5  6  7  8  9', '11 12 13 14 15 16'], '#8e2d24', '#ffffff');
    const cal = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.08), [mat(0xe0d8c8), mat(0xe0d8c8), mat(0xe0d8c8), mat(0xe0d8c8), new THREE.MeshBasicMaterial({ map: calTex }), mat(0xe0d8c8)]);
    cal.position.set(-4.0, 2.48, -D / 2 + 0.22); shellVis.add(cal);

    // 生活感装饰细节（垃圾桶、盆栽、圆凳、地毯包边、吊灯） — moved into shellVis so full Blender rooms stay spotless!
    shellVis.add(makePlantPot(W / 2 - 0.85, -D / 2 + 0.85));
    shellVis.add(makePlantPot(-W / 2 + 0.85, D / 2 - 0.85));
    // Move legacy center floor rug pad into shellVis so real Blender vinyl/parquet/carpet floors stay 100% clean!
    addBox(shellVis, 5.2, 0.04, 4.0, 0, 0.02, 0.5, roomId === 'cafe' ? 0xd9c2a3 : 0xdde5e4, false);
    addBox(shellVis, 4.8, 0.05, 3.6, 0, 0.025, 0.5, roomId === 'cafe' ? 0xe8d5bc : 0xeaf0ef, false);
    const trash = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.52, 12), mat(0xd8dcdc, 0.4, 0.4));
    trash.position.set(5.4, 0.26, -3.6); shellVis.add(trash);
    // 医生滚轮圆凳
    const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16), mat(0x1e5b5b));
    stoolTop.position.set(-1.6, 0.52, 2.1); shellVis.add(stoolTop);
    const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.5, 10), mat(0xb8c2c4));
    stoolLeg.position.set(-1.6, 0.25, 2.1); shellVis.add(stoolLeg);

    // 生活感建筑细节：红灭火器、暖色吊灯、Snellen 视力表、EXIT 磨砂玻璃门、玻璃药柜、骨架模型
    shellVis.add(makeFireExtinguisher(5.5, -4.1));
    // EXIT 磨砂玻璃门（点击返回 3D 医院广场，致敬 Murmur Falls！）
    const exitDoor = new THREE.Group();
    exitDoor.userData.visualGroup = new THREE.Group();
    exitDoor.add(exitDoor.userData.visualGroup);
    addBox(exitDoor.userData.visualGroup, 1.35, 2.35, 0.18, 0, 1.18, 0, 0xfaf7f0);
    addBox(exitDoor.userData.visualGroup, 1.0, 1.1, 0.2, 0, 1.55, 0.02, 0xbcdde8, false);
    addBox(exitDoor.userData.visualGroup, 0.1, 0.1, 0.24, 0.42, 1.05, 0.04, 0xd49424, false);
    exitDoor.position.set(-W / 2 + 0.18, 0, -2.9);
    exitDoor.rotation.y = Math.PI / 2;
    activeGroup.add(exitDoor);
    loadModelById('mdl-door-auto', exitDoor, { scale: 0.92 });

    // World 5.0 Task 5: Modular Hospital Prototype (ER → Corridor → Inpatient Ward)
    if (roomId === 'er') {
      // Triage / Reception Desk (Blender modular GLB) — centered along north triage wall
      const erDesk = new THREE.Group();
      erDesk.position.set(-0.4, 0, -4.25);
      erDesk.userData.visualGroup = new THREE.Group();
      erDesk.add(erDesk.userData.visualGroup);
      activeGroup.add(erDesk);
      loadModelById('mdl-reception-desk', erDesk, { scale: 0.82 });

      // Connected modular wall & window accents (snapped behind cutaway back/side walls)
      const erWallMod = new THREE.Group();
      erWallMod.position.set(2.2, 0, -D / 2 - 0.16);
      erWallMod.userData.visualGroup = new THREE.Group();
      erWallMod.add(erWallMod.userData.visualGroup);
      activeGroup.add(erWallMod);
      loadModelById('mdl-wall-module', erWallMod, { scale: 1.0 });

      const erWinMod = new THREE.Group();
      erWinMod.position.set(-W / 2 - 0.16, 0, 0.9);
      erWinMod.rotation.y = Math.PI / 2;
      erWinMod.userData.visualGroup = new THREE.Group();
      erWinMod.add(erWinMod.userData.visualGroup);
      activeGroup.add(erWinMod);
      loadModelById('mdl-window-module', erWinMod, { scale: 1.0 });

      const erFloorTile = new THREE.Group();
      erFloorTile.position.set(0, -0.01, 0);
      erFloorTile.userData.visualGroup = new THREE.Group();
      erFloorTile.add(erFloorTile.userData.visualGroup);
      activeGroup.add(erFloorTile);
      loadModelById('mdl-floor-module', erFloorTile, { scale: 1.0 });

      // Ceiling light canopy module (subtle floating architectural frame behind back wall top)
      const erCeilMod = new THREE.Group();
      erCeilMod.position.set(0, 3.88, -D / 2 - 2.1);
      erCeilMod.userData.visualGroup = new THREE.Group();
      erCeilMod.add(erCeilMod.userData.visualGroup);
      shellVis.add(erCeilMod);
      loadModelById('mdl-ceiling-module', erCeilMod, { scale: 1.0 });

      // Connected Hospital Corridor Wing -> Inpatient Ward (clickable doorway portal)
      const erCorridor = new THREE.Group();
      erCorridor.position.set(W / 2 + 1.95, 0, -0.6);
      erCorridor.rotation.y = Math.PI / 2;
      erCorridor.userData.visualGroup = new THREE.Group();
      erCorridor.add(erCorridor.userData.visualGroup);
      // Fallback box for corridor portal
      addBox(erCorridor.userData.visualGroup, 2.8, 0.2, 3.8, 0, -0.08, 0, 0xe8eff2, false);
      activeGroup.add(erCorridor);
      loadModelById('mdl-corridor-module', erCorridor, { scale: 1.0 });
      registerInteractable(erCorridor, {
        type: 'building', id: 'ward',
        labelText: '病房走廊', subText: 'Ward Corridor · 点击前往',
        found: false, isTarget: false, yOffset: 3.1
      });
    }
    // 门旁壁挂免洗消毒液分配器
    const dispenser = new THREE.Group();
    addBox(dispenser, 0.22, 0.34, 0.16, 0, 1.38, 0, 0xfaf7f0);
    addBox(dispenser, 0.14, 0.08, 0.18, 0, 1.24, 0.03, 0x1e5b5b, false);
    dispenser.position.set(-W / 2 + 0.22, 0, -1.85);
    dispenser.rotation.y = Math.PI / 2;
    activeGroup.add(dispenser);

    // 医用多屉移动治疗车 (Crash / Supply Cart)
    if (roomId === 'er' || roomId === 'or' || roomId === 'ward') {
      const cart = new THREE.Group();
      addBox(cart, 1.15, 0.96, 0.72, 0, 0.58, 0, roomId === 'er' ? 0xc2483b : 0x3b6e8a);
      [0.34, 0.58, 0.82].forEach((dy) => {
        addBox(cart, 0.92, 0.06, 0.08, 0, dy, 0.38, 0xfaf7f0, false);
      });
      [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]].forEach(([wx, wz]) => {
        const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 8), mat(0x2d3332));
        cw.rotation.z = Math.PI / 2; cw.position.set(wx, 0.1, wz); cart.add(cw);
      });
      cart.position.set(4.5, 0, -2.5);
      shellVis.add(cart);
    }

    // 候诊双椅细节（急诊/儿科/妇产）
    if (roomId === 'er' || roomId === 'peds' || roomId === 'obgyn') {
      [-3.8, -2.9].forEach((cx) => {
        addBox(activeGroup, 0.64, 0.12, 0.62, cx, 0.44, 3.6, 0x1e5b5b);
        addBox(activeGroup, 0.64, 0.54, 0.12, cx, 0.74, 3.86, 0x1e5b5b);
        addBox(activeGroup, 0.58, 0.42, 0.56, cx, 0.22, 3.6, 0x3a4745);
      });
    }
    registerInteractable(exitDoor, {
      type: 'exit', id: 'room-exit',
      labelText: '出门回广场', subText: 'Exit to Plaza',
      found: false, isTarget: false, yOffset: 2.7
    });

    // 玻璃药柜（急诊/心内/检验/手术室）
    if (roomId === 'er' || roomId === 'ward' || roomId === 'lab' || roomId === 'or') {
      const cab = new THREE.Group();
      addBox(cab, 1.6, 1.15, 0.42, 0, 1.95, 0, 0xf7f9fa);
      addBox(cab, 0.68, 0.88, 0.44, -0.36, 1.95, 0.02, 0xbfdceb, false);
      addBox(cab, 0.68, 0.88, 0.44, 0.36, 1.95, 0.02, 0xbfdceb, false);
      [0x3b8566, 0xb44437, 0x457b9d, 0xd49424].forEach((c, i) => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 8), mat(c));
        b.position.set(-0.5 + i * 0.32, 1.72, 0.08);
        cab.add(b);
      });
      cab.position.set(-4.0, 0, -D / 2 + 0.28);
      shellVis.add(cab);
    }

    // 咖啡厅专属：3D 吊挂黑板菜单与双人圆桌
    if (roomId === 'cafe') {
      const menuTex = makePosterTexture('CAFE MENU', ['Coffee       $3.50', 'Tea          $3.00', 'Croissant    $4.00', 'Choc. Roll   $4.50'], '#1e5b5b', '#26302d');
      const menuBoard = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.3, 0.1),
        [mat(0x8c633b), mat(0x8c633b), mat(0x8c633b), mat(0x8c633b), new THREE.MeshBasicMaterial({ map: menuTex }), mat(0x8c633b)]
      );
      menuBoard.position.set(-3.4, 2.55, -D / 2 + 0.24);
      activeGroup.add(menuBoard);
      const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 16), mat(0xf6efe2));
      tTop.position.set(3.2, 0.76, 1.8); activeGroup.add(tTop);
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 0.74, 10), mat(0x4a3b2e));
      tLeg.position.set(3.2, 0.37, 1.8); activeGroup.add(tLeg);
    }

    if (roomId === 'pharmacy' || roomId === 'cafe') {
      shellVis.add(makePendantLamp(-1.2, 3.1, 0.2));
      shellVis.add(makePendantLamp(1.2, 3.1, 0.2));
    }
    if (roomId === 'er' || roomId === 'peds') {
      const snellenMat = roomId === 'peds'
        ? new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
        : [mat(0xe0d8c8), mat(0xe0d8c8), mat(0xe0d8c8), mat(0xe0d8c8), new THREE.MeshBasicMaterial({ map: makeSnellenTexture() }), mat(0xe0d8c8)];
      const snellen = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.45, 0.08),
        snellenMat
      );
      snellen.position.set(roomId === 'peds' ? 3.8 : 5.2, 2.2, -D / 2 + 0.24);
      activeGroup.add(snellen);
      registerInteractable(snellen, {
        type: 'eyetest', id: 'snellen-chart',
        labelText: 'Snellen 视力表', subText: 'Snellen Eye Chart',
        item: {
          id: 'snellen-chart',
          en: 'Snellen Eye Chart',
          label: 'Snellen 视力表',
          zh: 'Snellen 视力表',
          ipa: '/ˈsnɛlən aɪ tʃɑːrt/',
          def: 'Standard wall chart used to measure visual acuity (e.g., 20/20 vision) during physical exams.',
          example: 'Please cover your left eye and read the lowest line you can see on the Snellen chart.'
        },
        found: false, isTarget: false, yOffset: 1.05
      });
    }

    // 急诊专属：Round 02 Blender 窄型 5 屉移动治疗车
    if (roomId === 'er') {
      const cartR2 = new THREE.Group();
      cartR2.position.set(-2.35, 0, -3.95);
      activeGroup.add(cartR2);
      loadModelById('mdl-er-cart-r2', cartR2, { scale: 1.45 });
    }

    // 药房专属：满墙 18 个彩色药瓶木架！
    if (roomId === 'pharmacy') {
      const shelf = new THREE.Group();
      addBox(shelf, 0.4, 2.4, 3.6, 0, 1.2, 0, 0xa87c52);
      const bCols = [0xe07a5f, 0x3b8566, 0x457b9d, 0xf2cc8f, 0xb44437, 0x81b29a];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 8), mat(bCols[(r * 6 + c) % bCols.length]));
          bot.position.set(0.14, 0.65 + r * 0.68, -1.35 + c * 0.52);
          shelf.add(bot);
        }
      }
      shelf.position.set(-W / 2 + 0.35, 0, -2.5);
      activeGroup.add(shelf);
      // Photoreal Pharmacy Consultation Island (Blender 5.3.1 GLB)
      const phIsl = new THREE.Group();
      phIsl.position.set(1.65, 0, -2.15);
      phIsl.userData.visualGroup = new THREE.Group();
      phIsl.add(phIsl.userData.visualGroup);
      activeGroup.add(phIsl);
      loadModelById('mdl-pharmacy-island-r2', phIsl, { scale: 1.05 });
    }

    const buildProp = (item) => {
      const g = new THREE.Group();
      const id = item.id;

      if (id === 'er-patient' || id === 'wd-pillows') {
        const bedVis = new THREE.Group();
        g.userData.visualGroup = bedVis;
        g.add(bedVis);
        addBox(bedVis, 2.35, 0.48, 3.45, 0, 0.44, 0, 0xe8edf0);
        // 4 个万向轮
        [[-0.95, -1.4], [0.95, -1.4], [-0.95, 1.4], [0.95, 1.4]].forEach(([wx, wz]) => {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10), mat(0x3a403e));
          w.rotation.z = Math.PI / 2; w.position.set(wx, 0.12, wz); bedVis.add(w);
        });
        addBox(bedVis, 2.15, 0.28, 3.25, 0, 0.74, 0, 0xffffff);
        addBox(bedVis, 2.38, 1.18, 0.14, 0, 0.78, -1.7, 0xbfd0d6);
        addBox(bedVis, 0.08, 0.48, 2.45, -1.1, 0.88, 0, 0xbac7cd);
        addBox(bedVis, 0.08, 0.48, 2.45, 1.1, 0.88, 0, 0xbac7cd);
        const pCount = id === 'wd-pillows' ? 3 : 1;
        for (let i = 0; i < pCount; i++) {
          const pl = addBox(g, 1.24, 0.22, 0.68, 0, 0.94 + i * 0.16, -1.1 + i * 0.12, 0xfaf7f0);
          pl.userData.keepOnGlbReplace = true;
        }
        if (id === 'er-patient') {
          const blanket = addBox(g, 2.04, 0.28, 1.85, 0, 1.48, 0.55, 0x5c8fa1);
          blanket.userData.keepOnGlbReplace = true;
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mat(0xf0c7a5));
          head.position.set(0, 1.92, -0.92); head.castShadow = true; head.userData.keepOnGlbReplace = true; g.add(head);
          animatedItems.push({ obj: head, type: 'breathe', offset: 0 });
        }
        g.position.set(id === 'er-patient' ? 0 : -3.4, 0, id === 'er-patient' ? -0.4 : -0.6);
        if (id === 'er-patient') {
          loadModelById('mdl-er-stretcher-r2', g, { scale: 1.55 });
        } else {
          loadModelById('mdl-hospital-bed', g, { scale: 1.0 });
        }
        return { mesh: g, yOffset: 2.45 };
      }

      if (id === 'er-monitor') {
        const monVis = new THREE.Group();
        g.userData.visualGroup = monVis;
        g.add(monVis);
        addBox(monVis, 0.92, 0.14, 0.82, 0, 0.07, 0, 0x455052);
        addBox(monVis, 0.14, 1.48, 0.14, 0, 0.8, 0, 0xb8c2c4);
        addBox(monVis, 1.32, 0.94, 0.35, 0, 1.78, 0, 0xeef2f3);
        const scr = new THREE.Mesh(
          new THREE.PlaneGeometry(1.12, 0.70),
          new THREE.MeshBasicMaterial({ map: createEcgTexture(), polygonOffset: true, polygonOffsetFactor: -2 })
        );
        scr.position.set(0, 1.81, 0.255);
        scr.renderOrder = 2;
        scr.userData.keepOnGlbReplace = true;
        g.add(scr);
        g.position.set(2.5, 0, -1.6);
        loadModelById('mdl-cardiac-monitor', g, { scale: 1.0 });
        return { mesh: g, yOffset: 2.8 };
      }

      if (id === 'er-iv') {
        const ivVis = new THREE.Group();
        g.userData.visualGroup = ivVis;
        g.add(ivVis);
        addBox(ivVis, 0.65, 0.1, 0.65, 0, 0.05, 0, 0xb8c2c4);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.35, 8), mat(0xcfd8da));
        pole.position.y = 1.22; ivVis.add(pole);
        addBox(ivVis, 0.82, 0.06, 0.06, 0, 2.36, 0, 0xb8c2c4);
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.52, 0.14), new THREE.MeshStandardMaterial({ color: 0xc2e7f5, transparent: true, opacity: 0.85 }));
        bag.position.set(-0.28, 2.0, 0); ivVis.add(bag);
        g.position.set(2.3, 0, 2.0);
        loadModelById('mdl-iv-stand', g, { scale: 1.0 });
        return { mesh: g, yOffset: 2.8 };
      }

      if (id === 'er-badge') {
        const badgeVis = new THREE.Group();
        g.userData.visualGroup = badgeVis;
        g.add(badgeVis);
        addBox(badgeVis, 1.12, 2.55, 0.85, 0, 1.28, 0, 0xd8d1c2);
        addBox(badgeVis, 0.38, 0.5, 0.08, 0, 1.65, 0.45, 0x1e5b5b);
        addBox(badgeVis, 0.24, 0.12, 0.09, 0, 1.76, 0.46, 0xfaf7f0, false);
        g.position.set(-4.5, 0, -1.55);
        loadModelById('mdl-badge-kiosk', g, { scale: 1.0 });
        return { mesh: g, yOffset: 2.35 };
      }

      if (item.kind === 'poster') {
        const cfg = {
          'er-painchart': ['0-10 PAIN SCALE', ['0   No pain', '1-3 Mild pain', '4-6 Moderate', '7-10 Severe pain'], '#9e6b14'],
          'lab-poster': ['CRITICAL VALUES', ['TnI  > 14 ng/L', 'K+   <2.8 / >6.0', 'Glu  < 2.8 mmol/L', 'Lac  > 4.0 mmol/L'], '#3b6e8a'],
          'ph-poster': ['ISMP SAFE ORDERS', ['✗ U / IU → units', '✗ QD / QOD → daily', '✗ MS → full name', '✗ 1.0 mg → 1 mg'], '#b44437'],
          'wd-sbar': ['SBAR HANDOVER', ['S  Situation', 'B  Background', 'A  Assessment', 'R  Recommendation'], '#1e5b5b'],
          'or-poster': ['WHO TIME OUT', ['1  Patient Identity', '2  Procedure & Site', '3  Allergy & Abx', 'Speak up for safety'], '#2e6478'],
          'pd-poster': ['FEVER RED FLAGS', ['Poor fluid intake', 'Fast / hard breath', 'Hard to wake up', 'Weight-based dose'], '#d98643'],
          'ob-poster': ['OB/GYN WARNINGS', ['Water broke (ROM)', 'Regular contractions', 'Bleeding / less move', 'Call labor triage'], '#b85f6d'],
          'cf-spikes': ['SPIKES GUIDE', ['S  Setting up', 'P  Perception', 'I  Invitation', 'K/E/S Plain + Empathy'], '#b57c3a'],
          'ac-imrad': ['IMRaD PAPER WALL', ['I  Background / Gap', 'M  Methods (Past)', 'R  Results (HR / P)', 'D  Discussion / Reply'], '#455f78']
        }[id] || ['CLINICAL GUIDE', ['Tap to read'], '#1e5b5b'];
        const hideLegacyBoard = id === 'cf-spikes' || id === 'ac-imrad' || id === 'ph-poster' || id === 'or-poster';
        const boardMat = hideLegacyBoard
          ? new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
          : [mat(0xdfd7c8), mat(0xdfd7c8), mat(0xdfd7c8), mat(0xdfd7c8), new THREE.MeshBasicMaterial({ map: makePosterTexture(cfg[0], cfg[1], cfg[2]) }), mat(0xdfd7c8)];
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(3.25, 1.95, 0.14),
          boardMat
        );
        board.position.y = 2.38; g.add(board);
        g.position.set(0, 0, -D / 2 + 0.24);
        return { mesh: g, yOffset: 3.72 };
      }

      if (id === 'lab-ct') {
        const ctVis = new THREE.Group();
        g.userData.visualGroup = ctVis;
        g.add(ctVis);
        const ctTable = addBox(ctVis, 1.15, 0.56, 2.5, 0, 0.28, 0.9, 0xe8edf0);
        animatedItems.push({ obj: ctTable, type: 'slide', baseZ: 0.9 });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.36, 18, 36), mat(0xf7f9fa, 0.3));
        ring.position.set(0, 1.42, -0.35); ring.castShadow = true; ctVis.add(ring);
        const glow = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 8, 28), new THREE.MeshBasicMaterial({ color: 0x45c4e8 }));
        glow.position.set(0, 1.42, -0.1); ctVis.add(glow);
        // Full Blender CT scanner is already built into lab_full_r1.glb — keep invisible clickable hitbox only!
        ctVis.visible = false;
        const hitBox = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 2.4, 3.0),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
        );
        hitBox.position.set(0, 1.2, 0);
        g.add(hitBox);
        g.position.set(-1.1, 0, -1.6);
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
        const labVis = new THREE.Group();
        g.userData.visualGroup = labVis;
        g.add(labVis);
        addBox(labVis, 1.32, 0.85, 0.92, 0, 0.42, 0, 0xe8edf0);
        [-0.35, -0.1, 0.15, 0.38].forEach((tx, idx) => {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.44, 10), mat([0x9b5de5, 0x3b8566, 0xe63946, 0x457b9d][idx]));
          tube.position.set(tx, 1.06, 0); labVis.add(tube);
        });
        g.position.set(3.5, 0, 1.2);
        loadModelById('mdl-blood-draw', g, { scale: 1.0 });
        return { mesh: g, yOffset: 1.85 };
      }

      if (id === 'or-table') {
        // Real Blender surgical tables are built into or_full_r1.glb — keep invisible clickable hitbox only!
        const hitBox = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 1.2, 2.8),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
        );
        hitBox.position.set(0, 0.6, 0);
        g.add(hitBox);
        g.position.set(-2.2, 0, 0.6);
        return { mesh: g, yOffset: 1.85 };
      }

      if (id === 'or-lamp') {
        const lampVis = new THREE.Group();
        g.userData.visualGroup = lampVis;
        g.add(lampVis);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.25, 10), mat(0xcfd8da));
        stem.position.y = 3.22; lampVis.add(stem);
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.18, 0.28, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8dc, emissiveIntensity: 0.82 }));
        dome.position.y = 2.6; lampVis.add(dome);
        // 无影灯柔光锥 + 真实局部手术光束（保留在 GLB 替换之上）
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff9e2, transparent: true, opacity: 0.14, side: THREE.DoubleSide }));
        cone.position.y = 1.45; cone.userData.keepOnGlbReplace = true; g.add(cone);
        const orLight = new THREE.PointLight(0xffffff, 0.9, 6.5);
        orLight.position.y = 2.4; orLight.userData.keepOnGlbReplace = true; g.add(orLight);
        g.position.set(-2.6, 0, 0.2);
        loadModelById('mdl-surgical-lamp', g, { scale: 1.0 });
        return { mesh: g, yOffset: 3.6 };
      }

      if (id === 'or-tray') {
        const trayVis = new THREE.Group();
        g.userData.visualGroup = trayVis;
        g.add(trayVis);
        addBox(trayVis, 1.32, 0.88, 0.92, 0, 0.44, 0, 0xb8c2c4);
        addBox(trayVis, 1.02, 0.08, 0.72, 0, 0.94, 0, 0x4b87a6);
        g.position.set(3.2, 0, 0.4);
        loadModelById('mdl-instrument-cart', g, { scale: 1.0 });
        return { mesh: g, yOffset: 1.75 };
      }

      if (id === 'pd-bear') {
        const bearVis = new THREE.Group();
        g.userData.visualGroup = bearVis;
        g.add(bearVis);
        addBox(bearVis, 1.05, 0.65, 1.05, 0, 0.32, 0, 0xf2e2cb);
        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), mat(0xc48b5c));
        belly.position.y = 0.92; bearVis.add(belly);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mat(0xc48b5c));
        head.position.y = 1.42; bearVis.add(head);
        g.position.set(-3.2, 0, 0.4);
        loadModelById('mdl-teddy-bench', g, { scale: 1.0 });
        return { mesh: g, yOffset: 2.1 };
      }

      if (id === 'pd-oto') {
        const otoVis = new THREE.Group();
        g.userData.visualGroup = otoVis;
        g.add(otoVis);
        addBox(otoVis, 1.22, 0.88, 0.92, 0, 0.44, 0, 0xe8dfd0);
        addBox(otoVis, 0.28, 0.56, 0.24, 0, 1.15, 0, 0x2e6478);
        g.position.set(3.3, 0, 0.2);
        loadModelById('mdl-otoscope-station', g, { scale: 1.0 });
        return { mesh: g, yOffset: 1.9 };
      }

      if (id === 'ob-ctg') {
        const ctgVis = new THREE.Group();
        g.userData.visualGroup = ctgVis;
        g.add(ctgVis);
        addBox(ctgVis, 0.96, 0.14, 0.86, 0, 0.07, 0, 0xb85f6d);
        addBox(ctgVis, 0.14, 1.38, 0.14, 0, 0.76, 0, 0xcfd8da);
        addBox(ctgVis, 1.28, 0.92, 0.32, 0, 1.7, 0, 0xfff5f6);
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.66), new THREE.MeshBasicMaterial({ map: createEcgTexture() }));
        scr.position.set(0, 1.75, 0.20);
        ctgVis.add(scr);
        g.position.set(3.1, 0, -0.4);
        loadModelById('mdl-ctg-monitor-r1', g, { scale: 1.0 });
        return { mesh: g, yOffset: 2.68 };
      }

      if (id === 'cf-espresso') {
        const cfVis = new THREE.Group();
        g.userData.visualGroup = cfVis;
        g.add(cfVis);
        addBox(cfVis, 1.85, 0.92, 1.02, 0, 0.46, 0, 0x9c7248);
        addBox(cfVis, 0.92, 0.68, 0.66, 0, 1.24, 0, 0x3c4342);
        addBox(cfVis, 0.22, 0.22, 0.22, -0.22, 1.02, 0.42, 0xffffff, false);
        addBox(cfVis, 0.22, 0.22, 0.22, 0.22, 1.02, 0.42, 0xeee5d5, false);
        g.position.set(-3.4, 0, -0.4);
        loadModelById('mdl-coffee-machine', g, { scale: 1.0 });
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
        rim.rotation.x = Math.PI / 2; rim.position.y = 2.65; g.add(rim);
        const face = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.13, 24), mat(0xffffff));
        face.rotation.x = Math.PI / 2; face.position.y = 2.65; g.add(face);
        const hand = addBox(g, 0.04, 0.28, 0.04, 0, 2.76, 0.09, 0xb44437, false);
        animatedItems.push({ obj: hand, type: 'spin', offset: 0 });
        g.position.set(2.85, 0, -D / 2 + 0.26);
        return { mesh: g, yOffset: 3.4 };
      }

      if (id === 'er-oxygen') {
        const o2Vis = new THREE.Group();
        g.userData.visualGroup = o2Vis;
        g.add(o2Vis);
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.52, 16), mat(0x2e6f56));
        tank.position.y = 0.76; tank.castShadow = true; o2Vis.add(tank);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.24, 0.26, 12), mat(0xcfd8da));
        cap.position.y = 1.64; o2Vis.add(cap);
        g.position.set(4.5, 0, 1.2);
        loadModelById('mdl-oxygen-tank', g, { scale: 1.0 });
        return { mesh: g, yOffset: 2.25 };
      }

      if (id === 'er-allergy') {
        const allVis = new THREE.Group();
        g.userData.visualGroup = allVis;
        g.add(allVis);
        addBox(allVis, 0.9, 0.8, 0.8, 0, 0.4, 0, 0xe8e2d7);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 12, 24), mat(0xc93b2f));
        band.rotation.x = Math.PI / 2; band.position.y = 0.94; allVis.add(band);
        g.position.set(-2.3, 0, 2.0);
        loadModelById('mdl-allergy-cart', g, { scale: 1.0 });
        return { mesh: g, yOffset: 1.55 };
      }

      if (id === 'er-steth') {
        addBox(g, 1.1, 0.82, 0.8, 0, 0.41, 0, 0xd9c2a3);
        const st = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 24), mat(0x1e5b5b));
        st.rotation.x = Math.PI / 2; st.position.y = 0.88; g.add(st);
        g.position.set(-4.3, 0, -0.3);
        return { mesh: g, yOffset: 1.45 };
      }

      if (id === 'an-machine') {
        const anVis = new THREE.Group();
        g.userData.visualGroup = anVis;
        g.add(anVis);
        addBox(anVis, 1.2, 1.7, 0.85, 0, 0.85, 0, 0xe8edf0);
        g.position.set(-3.2, 0, -0.4);
        loadModelById('mdl-anesthesia-machine-r1', g, { scale: 1.32 });
        return { mesh: g, yOffset: 2.5 };
      }

      if (id === 'apt-bed') {
        const bVis = new THREE.Group();
        g.userData.visualGroup = bVis;
        g.add(bVis);
        addBox(bVis, 1.5, 0.55, 2.1, 0, 0.28, 0, 0x3d9da5);
        g.position.set(-4.4, 0, 1.4);
        loadModelById('mdl-apartment-bed', g, { scale: 0.92 });
        return { mesh: g, yOffset: 1.45 };
      }

      if (id === 'apt-desk') {
        const dVis = new THREE.Group();
        g.userData.visualGroup = dVis;
        g.add(dVis);
        addBox(dVis, 1.6, 0.78, 0.78, 0, 0.39, 0, 0xc49a6c);
        g.position.set(4.5, 0, 2.9);
        loadModelById('mdl-study-desk', g, { scale: 0.92 });
        return { mesh: g, yOffset: 1.55 };
      }

      if (id === 'apt-phone') {
        // Rest cleanly on the real Blender Nordic kitchen countertop!
        addBox(g, 0.36, 0.16, 0.26, 0, 0.08, 0, 0x17394b);
        g.position.set(-2.0, 1.08, -3.55);
        return { mesh: g, yOffset: 0.85 };
      }

      if (id === 'apt-kit') {
        addBox(g, 0.62, 0.36, 0.42, 0, 0.18, 0, 0xfaf7f0);
        addBox(g, 0.26, 0.08, 0.44, 0, 0.18, 0, 0xd9534f, false);
        addBox(g, 0.08, 0.24, 0.44, 0, 0.18, 0, 0xd9534f, false);
        g.position.set(2.0, 0, 2.8);
        // Full Nordic sofa, coffee table, rug, kitchen, dining set & palm are now inside apartment_full_r1.glb!
        return { mesh: g, yOffset: 1.15 };
      }

      if (id === 'an-airway') {
        const awVis = new THREE.Group();
        g.userData.visualGroup = awVis;
        g.add(awVis);
        addBox(awVis, 1.0, 1.15, 0.8, 0, 0.58, 0, 0x3b6e8a);
        g.position.set(3.2, 0, -0.4);
        loadModelById('mdl-airway-cart-r1', g, { scale: 1.32 });
        return { mesh: g, yOffset: 1.95 };
      }

      if (id === 'an-capno') {
        const capVis = new THREE.Group();
        g.userData.visualGroup = capVis;
        g.add(capVis);
        addBox(capVis, 1.2, 1.7, 0.6, 0, 0.85, 0, 0xeef2f3);
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.66), new THREE.MeshBasicMaterial({ map: createEcgTexture() }));
        scr.position.set(0, 1.81, 0.21);
        scr.userData.keepOnGlbReplace = true;
        g.add(scr);
        g.position.set(0.4, 0, -2.4);
        loadModelById('mdl-cardiac-monitor', g, { scale: 1.0 });
        return { mesh: g, yOffset: 2.75 };
      }

      if (id === 'ac-mic') {
        const podVis = new THREE.Group();
        g.userData.visualGroup = podVis;
        g.add(podVis);
        addBox(podVis, 0.96, 1.22, 0.72, 0, 0.61, 0, 0x806046);
        g.position.set(-3.2, 0, 0.6);
        loadModelById('mdl-academic-podium', g, { scale: 1.0 });
        return { mesh: g, yOffset: 2.0 };
      }

      if (item.kind === 'npc') {
        const coat = id === 'ph-pharmacist' || id === 'lab-drwu' || id === 'an-drliu' ? 0xffffff : id === 'wd-nurse' || id === 'ob-elena' ? 0x5d9ab0 : id === 'cf-barista' ? 0x6c4c34 : id === 'or-drpark' ? 0x2e6478 : id === 'pd-drmaya' ? 0xd98643 : 0x506173;
        const npc = makeCharacter({ coat, scrubs: 0x1e5b5b, hasSteth: id !== 'cf-barista' });
        const npcVis = new THREE.Group();
        npcVis.add(npc);
        g.userData.visualGroup = npcVis;
        g.add(npcVis);
        if (id === 'wd-nurse' || id === 'ob-elena') {
          loadModelById('mdl-nurse-avatar', g, { scale: 1.08 });
        } else {
          // 100% of remaining NPCs (including Barista Leo & Prof. Adams) now use the 8-action rigged GLB avatar!
          loadModelById('mdl-doctor-avatar', g, { scale: 1.08 });
        }
        if (id === 'ph-pharmacist' || id === 'cf-barista') {
          const slatMat = new THREE.MeshStandardMaterial({ map: makeSlatTexture(), roughness: 0.78 });
          const desk = addBox(g, 3.55, 1.02, 0.98, 0, 0.51, 0.98, id === 'cf-barista' ? 0xa37850 : slatMat);
          desk.userData.keepOnGlbReplace = true;
          const top = addBox(g, 3.65, 0.09, 1.12, 0, 1.04, 0.98, 0xf6f1e6, false);
          top.userData.keepOnGlbReplace = true;
          if (id === 'ph-pharmacist') {
            const posStand = new THREE.Group();
            posStand.userData.keepOnGlbReplace = true;
            addBox(posStand, 0.14, 0.26, 0.14, 0, 1.18, 0.85, 0x3b4442, false);
            const posScr = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.62), new THREE.MeshBasicMaterial({ map: createPosTexture() }));
            posScr.position.set(0, 1.56, 0.95); posStand.add(posScr);
            posStand.position.set(1.05, 0, 0.1); g.add(posStand);

            pharmacyTrayGroup = new THREE.Group();
            pharmacyTrayGroup.userData.keepOnGlbReplace = true;
            pharmacyTrayGroup.position.set(-0.45, 1.08, 1.02); g.add(pharmacyTrayGroup);
            updatePharmacyTray(0, false);
          }
        }
        g.position.set(id === 'wd-nurse' ? -1.45 : 0, 0, id === 'wd-nurse' ? 0.55 : -0.8);
        return { mesh: g, yOffset: 2.38 };
      }

      const preset = {
        'ph-thin': [-1.8, -1.0, 0xb44437],
        'ph-diuretic': [-2.6, 0.4, 0x3b8566],
        'ph-insulin': [1.8, -1.0, 0x457b9d],
        'ph-cuff': [2.2, 0.8, 0xd49424],
        'wd-ankles': [1.6, -0.5, 0xe8c3a5],
        'wd-echo': [-2.4, 1.4, 0x4a6978],
        'wd-scale': [1.5, 1.8, 0x9aa9ac],
        'ac-mic': [-3.2, 0.6, 0x806046],
        'ac-poster': [3.2, -0.4, 0x1e5b5b]
      }[id] || [0, 0, 0x1e5b5b];

      if (id === 'ph-thin' || id === 'ph-diuretic' || id === 'ph-insulin' || id === 'ph-cuff') {
        // Full pharmacy shelves & stocked boxes are built into pharmacy_full_r1.glb — keep invisible clickable hitbox only!
        const hitBox = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 1.5, 1.2),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
        );
        hitBox.position.set(0, 0.75, 0);
        g.add(hitBox);
        g.position.set(preset[0], 0, preset[1]);
        return { mesh: g, yOffset: 1.85 };
      }

      if (id === 'ac-poster') {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.65, 0.12), [mat(0xdad3c6), mat(0xdad3c6), mat(0xdad3c6), mat(0xdad3c6), new THREE.MeshBasicMaterial({ map: makePosterTexture('POSTER PITCH', ['HR 0.66', '95% CI 0.51–0.85', 'P = 0.001'], '#1e5b5b', '#ffffff') }), mat(0xdad3c6)]);
        panel.position.y = 1.62; g.add(panel);
        g.position.set(preset[0], 0, preset[1]);
        return { mesh: g, yOffset: 3.35 };
      }

      const genVis = new THREE.Group();
      g.userData.visualGroup = genVis;
      g.add(genVis);
      addBox(genVis, 1.42, id === 'wd-scale' ? 0.18 : 0.9, 1.02, 0, id === 'wd-scale' ? 0.09 : 0.45, 0, 0xe8dfd0);
      if (id !== 'wd-scale') addBox(genVis, 0.68, 0.48, 0.52, 0, 1.12, 0, preset[2]);
      if (id === 'wd-echo') {
        addBox(genVis, 1.12, 0.74, 0.16, 0, 1.48, 0, 0x243b4a);
        loadModelById('mdl-ultrasound-cart-r1', g, { scale: 1.0 });
      }
      if (id === 'wd-scale') {
        loadModelById('mdl-clinical-scale-r1', g, { scale: 1.0 });
      }
      g.position.set(preset[0], 0, preset[1]);
      return { mesh: g, yOffset: id === 'wd-echo' ? 2.25 : 1.85 };
    };

    room.items.forEach((item) => {
      const built = buildProp(item);
      activeGroup.add(built.mesh);
      registerInteractable(built.mesh, {
        type: 'item', id: item.id, item, labelText: item.label, subText: item.en,
        found: (foundIds || []).includes(item.id),
        isTarget: questInfo && questInfo.room === roomId && questInfo.target === item.id,
        yOffset: built.yOffset
      });
    });

    playerGroup = makeCharacter({ isPlayer: true, ...avatarStyle, hasSteth: true });
    playerPos.set(0, 0, 5.2); playerGroup.position.copy(playerPos);
    // Grounded contact blob shadow (zero GPU shadow cost)
    const bsCanvas = document.createElement('canvas'); bsCanvas.width = 64; bsCanvas.height = 64;
    const bctx = bsCanvas.getContext('2d');
    const bg = bctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    bg.addColorStop(0, 'rgba(18,32,40,0.34)'); bg.addColorStop(1, 'rgba(18,32,40,0)');
    bctx.fillStyle = bg; bctx.fillRect(0, 0, 64, 64);
    const pShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.18),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bsCanvas), transparent: true, depthWrite: false })
    );
    pShadow.rotation.x = -Math.PI / 2; pShadow.position.y = 0.025; pShadow.userData.keepOnGlbReplace = true;
    playerGroup.add(pShadow);
    // Replace boxy fallback with rigged Blender doctor_avatar.glb (Idle/Walk animations)
    const pVis = new THREE.Group();
    playerGroup.userData.visualGroup = pVis;
    playerGroup.add(pVis);
    Array.from(playerGroup.children).forEach((ch) => {
      if (ch !== pVis && (!ch.userData || !ch.userData.keepOnGlbReplace)) {
        pVis.add(ch);
      }
    });
    loadModelById('mdl-doctor-avatar', playerGroup, { scale: 1.08 });
    activeGroup.add(playerGroup);

    moveRing = makeMoveRing(); activeGroup.add(moveRing);
    questArrow = makeQuestArrow(); activeGroup.add(questArrow);
    updateQuestArrowPosition();

    scene.add(activeGroup);

    const roomTargetX = roomId === 'er' ? 0.8 : (roomId === 'cafe' || roomId === 'academic' ? 0.0 : 0.0);
    const roomTargetY = roomId === 'academic' ? 2.1 : 1.7;
    camTarget.set(roomTargetX, roomTargetY, -0.8);
    camYaw = roomId === 'academic' ? 0.36 : 0.48;
    camPitch = cameraMode === 'top' ? 1.18 : 0.44;
    camDist = cameraMode === 'top' ? (roomId === 'er' ? 21.5 : 19.5) : (roomId === 'er' ? 20.8 : 18.6);
  }

  function updateQuestArrowPosition() {
    if (!questArrow) return;
    const t = interactables.find((x) => x.isTarget);
    if (!t) { questArrow.visible = false; return; }
    questArrow.visible = true;
    questArrow.position.set(t.mesh.position.x, (t.yOffset || 2.5) + 0.5, t.mesh.position.z);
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
        entry.labelEl.innerHTML = formatLabelHtml(entry);
      }
    });
    updateQuestArrowPosition();
  }

  function setView(mode, foundIds, questInfo, opts = {}) {
    currentMode = mode;
    if (activeZoneKey === mode && activeGroup && !opts.forceRebuild) {
      refreshState(foundIds, questInfo);
      return;
    }
    if (activeZoneKey && activeGroup && activeZoneKey !== mode) {
      saveActiveZoneState();
    }
    if (!opts.forceRebuild && zoneCache.has(mode)) {
      zoneCacheHits += 1;
      restoreZoneState(mode);
      refreshState(foundIds, questInfo);
      return;
    }
    zoneCacheMisses += 1;
    if (opts.forceRebuild && zoneCache.has(mode)) {
      const old = zoneCache.get(mode);
      if (old && old.group && scene) scene.remove(old.group);
      (old && old.interactables || []).forEach((e) => { if (e.labelEl && e.labelEl.parentNode) e.labelEl.parentNode.removeChild(e.labelEl); });
      (old && old.mixers || []).forEach((m) => { try { m.stopAllAction(); } catch {} });
      zoneCache.delete(mode);
      if (activeZoneKey === mode) { activeZoneKey = null; activeGroup = null; }
    }
    if (mode === 'town') buildTown(foundIds, questInfo);
    else buildRoom(mode, foundIds, questInfo);
    activeZoneKey = mode;
    // Immediately snapshot initial zone handle into persistent cache
    if (activeGroup) {
      zoneCache.set(mode, {
        group: activeGroup,
        interactables,
        animatedItems,
        npcs,
        mixers,
        groundMesh,
        fog: scene ? scene.fog : null,
        pharmacyTrayGroup,
        camYaw,
        camPitch,
        camDist,
        targetX: camTarget ? camTarget.x : 0,
        targetZ: camTarget ? camTarget.z : 0,
        playerPos: playerGroup ? playerGroup.position.clone() : null
      });
    }
  }

  function getZoneCacheReport() {
    return {
      activeZone: activeZoneKey,
      cachedZones: Array.from(zoneCache.keys()),
      count: zoneCache.size,
      cacheHits: zoneCacheHits,
      cacheMisses: zoneCacheMisses
    };
  }

  function clearZoneCache(zoneId) {
    if (zoneId && zoneCache.has(zoneId)) {
      const old = zoneCache.get(zoneId);
      if (old && old.group && scene) scene.remove(old.group);
      (old && old.interactables || []).forEach((e) => { if (e.labelEl && e.labelEl.parentNode) e.labelEl.parentNode.removeChild(e.labelEl); });
      (old && old.mixers || []).forEach((m) => { try { m.stopAllAction(); } catch {} });
      zoneCache.delete(zoneId);
      if (activeZoneKey === zoneId) { activeZoneKey = null; activeGroup = null; }
      return true;
    }
    return false;
  }

  function toggleCameraMode() {
    cameraMode = cameraMode === 'orbit' ? 'top' : (cameraMode === 'top' ? 'follow' : 'orbit');
    camPitch = cameraMode === 'top' ? 1.2 : (cameraMode === 'follow' ? 0.36 : 0.49);
    camDist = cameraMode === 'follow'
      ? (currentMode === 'town' ? 10.5 : 7.5)
      : (currentMode === 'town' ? (cameraMode === 'top' ? 42 : 39) : (cameraMode === 'top' ? 19.5 : 17.8));
    return cameraMode;
  }

  let perfFrameCount = 0, perfLastSample = 0, perfFps = 0, portalCooldown = 0, firstRendered = false;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    perfFrameCount += 1;
    if (t - perfLastSample >= 0.5) {
      perfFps = Math.round(perfFrameCount / Math.max(t - perfLastSample, 0.001));
      perfFrameCount = 0;
      perfLastSample = t;
    }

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
        if (portalCooldown > 0) portalCooldown -= dt;
        const nx = playerPos.x + moveVec.x * speed * dt;
        const nz = playerPos.z + moveVec.z * speed * dt;
        if (global.MEDVILLE_NAV && global.MEDVILLE_NAV.resolveMove) {
          const res = global.MEDVILLE_NAV.resolveMove(nx, nz, currentMode, 0.48);
          playerPos.x = res.x;
          playerPos.z = res.z;
          // Stop click-to-move gently if blocked at destination edge
          if (res.collided && moveTarget && playerPos.distanceTo(moveTarget) < 1.1) moveTarget = null;
        } else {
          const bx = currentMode === 'town' ? 18 : 5.4;
          const bz = currentMode === 'town' ? 14 : 4.1;
          playerPos.x = Math.max(-bx, Math.min(bx, nx));
          playerPos.z = Math.max(-bz, Math.min(bz, nz));
        }
        playerGroup.position.copy(playerPos);
        playerGroup.rotation.y = Math.atan2(moveVec.x, moveVec.z);

        if (playerGroup.userData.animState) {
          if (playerGroup.userData.animState.activeName !== 'Walk') playCharacterAnimation(playerGroup, 'Walk');
        } else {
          walkCycle += dt * 11;
          const swing = Math.sin(walkCycle) * 0.55;
          playerGroup.userData.legL.rotation.x = swing;
          playerGroup.userData.legR.rotation.x = -swing;
          playerGroup.userData.armL.rotation.x = -swing * 0.8;
          playerGroup.userData.armR.rotation.x = swing * 0.8;
        }
      } else {
        if (playerGroup.userData.animState) {
          if (playerGroup.userData.animState.activeName !== 'Idle') playCharacterAnimation(playerGroup, 'Idle');
        } else {
          playerGroup.userData.legL.rotation.x *= 0.85;
          playerGroup.userData.legR.rotation.x *= 0.85;
          playerGroup.userData.armL.rotation.x *= 0.85;
          playerGroup.userData.armR.rotation.x *= 0.85;
        }
      }

      if (cameraMode === 'follow') {
        camTarget.lerp(new THREE.Vector3(playerPos.x, 1.35, playerPos.z), 0.12);
      }

      // World 6.0 Step 4: Walk-through DoorPortal proximity trigger
      if (moved && portalCooldown <= 0 && global.MEDVILLE_ZONES && global.MEDVILLE_ZONES.checkPortal) {
        const hitPortal = global.MEDVILLE_ZONES.checkPortal(currentMode, playerPos.x, playerPos.z);
        if (hitPortal && callbacks.onSelect) {
          portalCooldown = 1.8;
          moveTarget = null;
          callbacks.onSelect({
            type: hitPortal.to === 'town' ? 'exit' : 'building',
            id: hitPortal.to === 'town' ? 'room-exit' : hitPortal.to,
            roomId: hitPortal.to,
            portalId: hitPortal.id
          });
        }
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
      if (n.mesh.userData && n.mesh.userData.legL && n.mesh.userData.legR) {
        n.mesh.userData.legL.rotation.x = sw;
        n.mesh.userData.legR.rotation.x = -sw;
      }
    });

    if (mixers.length) {
      for (let i = 0; i < mixers.length; i++) mixers[i].update(dt);
    }

    animatedItems.forEach((a) => {
      if (a.type === 'sway') a.obj.rotation.z = Math.sin(t * 1.4 + a.offset) * 0.03;
      else if (a.type === 'blink') a.obj.material.emissiveIntensity = Math.sin(t * 7 + a.offset) > 0 ? 1.8 : 0.12;
      else if (a.type === 'pulse') a.obj.scale.setScalar(0.86 + Math.sin(t * 4.5) * 0.22);
      else if (a.type === 'breathe') a.obj.position.y = 1.16 + Math.sin(t * 2.2) * 0.025;
      else if (a.type === 'spin') a.obj.rotation.z = -t * 0.5;
      else if (a.type === 'slide') a.obj.position.z = a.baseZ + Math.sin(t * 0.9) * 0.45;
      else if (a.type === 'cloud') { a.obj.position.x += a.speed * dt; if (a.obj.position.x > 30) a.obj.position.x = -30; }
      else if (a.type === 'bird') {
        a.angle += dt * 0.35;
        a.obj.position.set(Math.cos(a.angle) * a.radius, a.height + Math.sin(t * 2) * 0.3, Math.sin(a.angle) * a.radius);
        a.obj.rotation.y = -a.angle;
        const flap = Math.sin(t * 9) * 0.45;
        a.wL.rotation.z = flap; a.wR.rotation.z = -flap;
      }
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
    if (!firstRendered) {
      firstRendered = true;
      const ld = document.getElementById('worldLoading');
      if (ld && !ld.classList.contains('fade-out')) {
        ld.classList.add('fade-out');
        setTimeout(() => { if (ld.parentNode) ld.style.display = 'none'; }, 380);
      }
    }
    projectLabels();
  }

  function projectLabels() {
    if (!containerEl) return;
    const w = containerEl.clientWidth, h = containerEl.clientHeight;
    const v = new THREE.Vector3();
    const placed = [];
    interactables.forEach((entry) => {
      if (!entry.labelEl) return;
      v.copy(entry.mesh.position); v.y += entry.yOffset || 2.0; v.project(camera);
      if (v.z > 1) { entry.labelEl.style.display = 'none'; return; }
      let px = (v.x * 0.5 + 0.5) * w;
      let py = (-v.y * 0.5 + 0.5) * h;
      // Lightweight vertical collision avoidance so pills never stack directly over each other
      const minDx = 108, minDy = 24;
      for (let i = 0; i < placed.length; i++) {
        const o = placed[i];
        if (Math.abs(px - o.x) < minDx && Math.abs(py - o.y) < minDy) {
          py = o.y - minDy;
        }
      }
      py = Math.max(54, Math.min(h - 54, py));
      px = Math.max(60, Math.min(w - 60, px));
      placed.push({ x: px, y: py });
      entry.labelEl.style.display = 'flex';
      entry.labelEl.style.left = `${px}px`;
      entry.labelEl.style.top = `${py}px`;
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
    if (!hits.length) return null;
    let node = hits[0].object;
    while (node) {
      if (node.userData && node.userData.interactEntry) return node.userData.interactEntry;
      node = node.parent;
    }
    return null;
  }

  function hitGround(clientX, clientY) {
    if (!groundMesh) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(groundMesh, false);
    return hits.length > 0 ? hits[0].point : null;
  }

  function handleTapAt(clientX, clientY) {
    const hit = hitInteractable(clientX, clientY);
    if (hit && callbacks.onSelect) { callbacks.onSelect(hit); return; }
    const pt = hitGround(clientX, clientY);
    if (pt && moveRing) {
      const safe = (global.MEDVILLE_NAV && global.MEDVILLE_NAV.resolveMove)
        ? global.MEDVILLE_NAV.resolveMove(pt.x, pt.z, currentMode, 0.5)
        : { x: pt.x, z: pt.z };
      moveTarget = new THREE.Vector3(safe.x, pt.y, safe.z);
      moveRing.position.set(safe.x, 0.08, safe.z);
      moveRing.visible = true; moveRingLife = 1.0;
    }
  }

  function onResize() {
    if (!containerEl || !renderer) return;
    const w = containerEl.clientWidth;
    const h = containerEl.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function init(container, labelLayer, cbs) {
    containerEl = container; labelLayerEl = labelLayer; callbacks = cbs || {};
    scene = new THREE.Scene();
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 560;
    camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 180);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.ACESFilmicToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
    }
    const envTex = createStudioEnvMap(renderer);
    if (envTex) scene.environment = envTex;
    container.appendChild(renderer.domElement);

    hemiLight = new THREE.HemisphereLight(0xf2f6fa, 0x4a3f34, 0.42);
    scene.add(hemiLight);
    sunLight = new THREE.DirectionalLight(0xffebd0, 1.58);
    sunLight.position.set(18, 30, 20); sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.025;
    sunLight.shadow.radius = 2.5;
    sunLight.shadow.camera.near = 2; sunLight.shadow.camera.far = 85;
    sunLight.shadow.camera.left = -30; sunLight.shadow.camera.right = 30;
    sunLight.shadow.camera.top = 30; sunLight.shadow.camera.bottom = -30;
    scene.add(sunLight);

    fillLight = new THREE.DirectionalLight(0xa8d4f0, 0.44);
    fillLight.position.set(-18, 12, -16); scene.add(fillLight);

    raycaster = new THREE.Raycaster(); mouse = new THREE.Vector2();

    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.addEventListener('pointerdown', (e) => { isDragging = true; dragMoved = false; lastX = e.clientX; lastY = e.clientY; });
    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        if (Math.hypot(dx, dy) > 6) dragMoved = true;
        if (dragMoved) { camYaw -= dx * 0.006; camPitch = Math.max(0.22, Math.min(1.38, camPitch + dy * 0.005)); }
        lastX = e.clientX; lastY = e.clientY;
      } else {
        const hit = hitInteractable(e.clientX, e.clientY);
        dom.style.cursor = hit ? 'pointer' : 'crosshair';
        if (hoveredEntry !== hit) {
          if (hoveredEntry && hoveredEntry.mesh) hoveredEntry.mesh.scale.setScalar(1.0);
          if (hit && hit.mesh && hit.type === 'item') hit.mesh.scale.setScalar(1.03);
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
        if (lastPinchDist !== null) camDist = Math.max(6.5, Math.min(48, camDist - (d - lastPinchDist) * 0.06));
        lastPinchDist = d;
      }
    }, { passive: true });
    dom.addEventListener('touchend', () => { lastPinchDist = null; }, { passive: true });
    dom.addEventListener('wheel', (e) => { e.preventDefault(); camDist = Math.max(6.5, Math.min(48, camDist + e.deltaY * 0.012)); }, { passive: false });
    window.addEventListener('keydown', (e) => { keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
    window.addEventListener('resize', onResize);

    animate();
  }

  // GLB 自定义精致模型加载钩子（带缓存、实例克隆、资源释放与程序化模型安全回退）
  const gltfLoader = (typeof THREE !== 'undefined' && THREE.GLTFLoader) ? new THREE.GLTFLoader() : null;
  const glbCache = new Map();
  const glbStatus = {};

  function disposeObjectResources(rootObj) {
    if (!rootObj) return;
    rootObj.traverse((node) => {
      if (node.isMesh) {
        // World 6.0 Step 1: Never dispose geometry/material shared from glbCache clones
        if (node.userData && node.userData.isSharedGlb) return;
        if (node.geometry && typeof node.geometry.dispose === 'function') node.geometry.dispose();
        const mats = Array.isArray(node.material) ? node.material : (node.material ? [node.material] : []);
        mats.forEach((m) => { if (m && typeof m.dispose === 'function') m.dispose(); });
      }
    });
  }

  function applyGlbToTarget(modelAsset, targetGroup, opts = {}) {
    const modelScene = modelAsset && modelAsset.scene ? modelAsset.scene : modelAsset;
    const animations = (modelAsset && Array.isArray(modelAsset.animations)) ? modelAsset.animations : [];
    const model = modelScene.clone(true);
    if (opts.scale) model.scale.setScalar(opts.scale);
    if (opts.positionOffset) {
      model.position.x += opts.positionOffset.x || 0;
      model.position.y += opts.positionOffset.y || 0;
      model.position.z += opts.positionOffset.z || 0;
    } else if (opts.y) {
      model.position.y = opts.y;
    }
    if (opts.rotationOffset) {
      model.rotation.x += opts.rotationOffset.x || 0;
      model.rotation.y += opts.rotationOffset.y || 0;
      model.rotation.z += opts.rotationOffset.z || 0;
    }
    model.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
        c.frustumCulled = true;
        c.userData.isSharedGlb = true;
        // Global ArchViz PBR material enhancer: richer IBL reflections & realistic metal/roughness contrast
        const mats = Array.isArray(c.material) ? c.material : [c.material];
        mats.forEach((m) => {
          if (!m || !('envMapIntensity' in m)) return;
          if (m.metalness >= 0.45) {
            m.envMapIntensity = 1.65;
            m.roughness = Math.min(m.roughness, 0.32);
          } else {
            m.envMapIntensity = 1.22;
          }
          m.needsUpdate = true;
        });
        if (targetGroup.userData && targetGroup.userData.interactEntry) {
          c.userData.interactEntry = targetGroup.userData.interactEntry;
        }
      }
    });
    const visual = targetGroup.userData && targetGroup.userData.visualGroup
      ? targetGroup.userData.visualGroup
      : targetGroup;
    if (visual === targetGroup) {
      Array.from(targetGroup.children).forEach((ch) => {
        if (!ch.userData || !ch.userData.keepOnGlbReplace) {
          disposeObjectResources(ch);
          targetGroup.remove(ch);
        }
      });
    } else {
      while (visual.children.length > 0) {
        const ch = visual.children[0];
        disposeObjectResources(ch);
        visual.remove(ch);
      }
    }
    visual.add(model);
    if (animations.length && typeof THREE !== 'undefined' && THREE.AnimationMixer) {
      const mixer = new THREE.AnimationMixer(model);
      const actions = {};
      animations.forEach((clip) => {
        if (clip && clip.name) actions[clip.name] = mixer.clipAction(clip);
      });
      targetGroup.userData.animState = { mixer, actions, activeName: null };
      mixers.push(mixer);
      const idleClip = actions.Idle || actions.idle || animations.map((c) => actions[c.name])[0];
      if (idleClip) {
        idleClip.reset().play();
        targetGroup.userData.animState.activeName = idleClip.getClip ? idleClip.getClip().name : 'Idle';
      }
    }
  }

  function playCharacterAnimation(objectIdOrGroup, clipName = 'Idle') {
    const spec = NPC_STATE_MACHINE[clipName] || NPC_STATE_MACHINE.Idle;
    let target = objectIdOrGroup;
    let npcKey = null;
    if (typeof objectIdOrGroup === 'string') {
      npcKey = objectIdOrGroup;
      const entry = interactables.find((e) => e.id === objectIdOrGroup);
      target = entry ? entry.mesh : null;
    }
    if (!target) return false;
    if (npcKey) {
      npcLogicalStates.set(npcKey, { state: NPC_STATE_MACHINE[clipName] ? clipName : 'Idle', baseClip: spec.baseClip, mode: spec.mode, updatedAt: Date.now() });
    }
    // Apply lightweight procedural pose overlay for Listen / Point / Sit / Examine states
    if (typeof target.userData.basePosY !== 'number') {
      target.userData.basePosY = target.position ? target.position.y : 0;
    }
    target.userData.npcPose = { state: clipName, tiltX: spec.tiltX, yOffset: spec.yOffset, swayAmp: spec.swayAmp, nodAmp: spec.nodAmp };
    if (target.position) target.position.y = target.userData.basePosY + spec.yOffset;
    if (target.rotation) target.rotation.x = spec.tiltX;
    if (!target.userData || !target.userData.animState) return true;
    const st = target.userData.animState;
    const targetClip = spec.baseClip;
    const nextAction = st.actions[targetClip] || st.actions.Idle;
    if (!nextAction) return false;
    if (st.activeName && st.actions[st.activeName] && st.actions[st.activeName] !== nextAction) {
      st.actions[st.activeName].fadeOut(0.18);
    }
    nextAction.reset().fadeIn(0.18).play();
    st.activeName = nextAction.getClip ? nextAction.getClip().name : targetClip;
    return true;
  }

  function setNpcState(objectId, stateName = 'Idle') {
    return playCharacterAnimation(objectId, stateName);
  }

  function getNpcStateReport() {
    return {
      supportedStates: Object.keys(NPC_STATE_MACHINE),
      nativeGlbClips: Array.from(NATIVE_GLB_CLIPS),
      poseOverlayStates: Object.entries(NPC_STATE_MACHINE).filter(([, v]) => v.mode === 'pose_overlay').map(([k]) => k),
      activeNpcStates: Object.fromEntries(npcLogicalStates.entries())
    };
  }

  function tryLoadGlb(filename, targetGroup, opts = {}) {
    if (!gltfLoader || !filename || !targetGroup) return;
    const reg = global.MEDVILLE_MODEL_REGISTRY;
    const meta = reg && reg.getByFile ? reg.getByFile(filename) : null;
    const mergedOpts = Object.assign(
      meta ? { scale: meta.scale, positionOffset: meta.positionOffset, rotationOffset: meta.rotationOffset } : {},
      opts
    );
    if (glbCache.has(filename)) {
      const cached = glbCache.get(filename);
      if (cached) applyGlbToTarget(cached, targetGroup, mergedOpts);
      return;
    }
    glbStatus[filename] = 'loading';
    gltfLoader.load(
      `assets/models/${filename}`,
      (gltf) => {
        const asset = { scene: gltf.scene, animations: gltf.animations || [] };
        glbCache.set(filename, asset);
        glbStatus[filename] = 'loaded';
        applyGlbToTarget(asset, targetGroup, mergedOpts);
      },
      undefined,
      (err) => {
        glbCache.set(filename, null);
        glbStatus[filename] = 'fallback_procedural';
        if (err && typeof console !== 'undefined' && console.warn) {
          console.warn(`[MedVille3D] Fallback to procedural model for "${filename}"`);
        }
      }
    );
  }

  function loadModelById(modelId, targetGroup, opts = {}) {
    const reg = global.MEDVILLE_MODEL_REGISTRY;
    const meta = reg && reg.getById ? reg.getById(modelId) : null;
    if (!meta) return false;
    tryLoadGlb(meta.file, targetGroup, opts);
    return true;
  }

  function loadModelForObject(objectId, targetGroup, opts = {}) {
    const reg = global.MEDVILLE_MODEL_REGISTRY;
    const meta = reg && reg.getByObjectId ? reg.getByObjectId(objectId) : null;
    if (!meta) return false;
    tryLoadGlb(meta.file, targetGroup, opts);
    return true;
  }

  function getAssetReport() {
    const reg = global.MEDVILLE_MODEL_REGISTRY;
    const totalRegistered = reg && reg.count ? reg.count() : 0;
    const statuses = Object.values(glbStatus);
    return {
      totalRegistered,
      loaded: statuses.filter((s) => s === 'loaded').length,
      loading: statuses.filter((s) => s === 'loading').length,
      fallback: statuses.filter((s) => s === 'fallback_procedural').length,
      files: Object.assign({}, glbStatus)
    };
  }

  function getPerfReport() {
    const info = renderer && renderer.info ? renderer.info : null;
    const assets = getAssetReport();
    return {
      fps: perfFps,
      drawCalls: info && info.render ? info.render.calls : 0,
      triangles: info && info.render ? info.render.triangles : 0,
      geometries: info && info.memory ? info.memory.geometries : 0,
      textures: info && info.memory ? info.memory.textures : 0,
      pixelRatio: renderer && renderer.getPixelRatio ? renderer.getPixelRatio() : 1,
      shadowMapEnabled: !!(renderer && renderer.shadowMap && renderer.shadowMap.enabled),
      loadedGlbs: assets.loaded,
      totalRegisteredGlbs: assets.totalRegistered,
      fallbackGlbs: assets.fallback,
      currentMode
    };
  }

  let qualityMode = 'detailed';
  function setQuality(mode) {
    qualityMode = mode || (qualityMode === 'detailed' ? 'light' : qualityMode === 'light' ? 'auto' : 'detailed');
    if (!renderer) return qualityMode;
    if (qualityMode === 'light') {
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
    } else if (qualityMode === 'auto') {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.shadowMap.enabled = true;
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
    }
    renderer.shadowMap.needsUpdate = true;
    onResize();
    return qualityMode;
  }

  const remotePlayerMeshes = new Map();
  let remotePlayerRoot = null;

  function makeRemoteNameSprite(name, emoteText) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 72;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    if (emoteText) {
      ctx.fillStyle = 'rgba(15, 118, 110, 0.94)';
      ctx.beginPath(); ctx.roundRect(18, 2, 220, 30, 12); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(emoteText, 128, 22);
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath(); ctx.roundRect(42, 36, 172, 28, 10); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(name, 128, 55);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(3.2, 0.9, 1);
    sp.position.set(0, 2.55, 0);
    return sp;
  }

  function buildRemoteAvatarMesh(p) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 1.15, 12),
      new THREE.MeshStandardMaterial({ color: p.color || 0x0f766e, roughness: 0.65 })
    );
    body.position.y = 0.85; body.castShadow = true;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 })
    );
    head.position.y = 1.68; head.castShadow = true;
    const tag = makeRemoteNameSprite(p.name, p.emote ? `${p.emote.icon} ${p.emote.zh}` : '');
    tag.userData.labelKey = `${p.name}|${p.emote ? p.emote.en : ''}`;
    g.add(body, head, tag);
    g.userData.tag = tag;
    return g;
  }

  function syncRemotePlayers(list) {
    if (!scene) return;
    if (!remotePlayerRoot) {
      remotePlayerRoot = new THREE.Group();
      remotePlayerRoot.name = 'MedVilleRemotePlayers';
      scene.add(remotePlayerRoot);
    }
    const seen = new Set();
    for (const p of (list || [])) {
      seen.add(p.id);
      let mesh = remotePlayerMeshes.get(p.id);
      if (!mesh) {
        mesh = buildRemoteAvatarMesh(p);
        remotePlayerMeshes.set(p.id, mesh);
        remotePlayerRoot.add(mesh);
      }
      mesh.position.set(p.x, 0, p.z);
      mesh.rotation.y = p.yaw || 0;
      const desiredKey = `${p.name}|${p.emote ? p.emote.en : ''}`;
      if (mesh.userData.tag && mesh.userData.tag.userData.labelKey !== desiredKey) {
        mesh.remove(mesh.userData.tag);
        if (mesh.userData.tag.material && mesh.userData.tag.material.map) {
          mesh.userData.tag.material.map.dispose();
        }
        const nextTag = makeRemoteNameSprite(p.name, p.emote ? `${p.emote.icon} ${p.emote.zh}` : '');
        nextTag.userData.labelKey = desiredKey;
        mesh.userData.tag = nextTag;
        mesh.add(nextTag);
      }
    }
    for (const [id, mesh] of remotePlayerMeshes.entries()) {
      if (!seen.has(id)) {
        remotePlayerRoot.remove(mesh);
        remotePlayerMeshes.delete(id);
      }
    }
  }

  function getPlayerTransform() {
    if (!playerPos) return null;
    return {
      x: playerPos.x,
      z: playerPos.z,
      yaw: playerGroup ? playerGroup.rotation.y : 0,
      mode: currentMode
    };
  }

  global.MedVille3D = {
    init, setView, refreshState, toggleCameraMode, updateAvatar, updatePharmacyTray,
    setTimeOfDay, setVitals, setQuality, tryLoadGlb, loadModelById, loadModelForObject,
    playCharacterAnimation, setNpcState, getNpcStateReport,
    getZoneCacheReport, clearZoneCache,
    getPlayerTransform, syncRemotePlayers,
    getModelStatus: () => Object.assign({}, glbStatus),
    getAssetReport,
    getPerfReport,
    setLangMode, focusItem, resize: onResize, getCurrentMode: () => currentMode
  };
})(window);
