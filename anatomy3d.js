// MEDVERSE — Interactive 3D Layered Human Body & Organ Explorer (Three.js)
// Clean, scientific, semi-realistic stylized anatomy with layer visibility,
// beating heart animation, breathing lungs, orbit controls, and click-to-learn raycasting.

(function (global) {
  let scene, camera, renderer, raycaster, mouse;
  let containerEl = null;
  let initialized = false;
  let onOrganSelect = null;

  let systemGroups = {};
  let organMeshes = [];
  let heartGroup = null;
  let lungsGroup = null;
  let selectedHalo = null;
  let selectedOrganId = 'heart';

  let yaw = 0.25;
  let pitch = 0.08;
  let dist = 5.4;
  let targetY = 0.15;
  let dragging = false;
  let moved = false;
  let lastX = 0, lastY = 0;
  let lastPinch = null;
  let autoRotate = true;
  let clock = new THREE.Clock();

  function makeMat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.42,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.06,
      transparent: !!opts.transparent,
      opacity: opts.opacity !== undefined ? opts.opacity : 1,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0
    });
  }

  function tagOrgan(obj, organId) {
    obj.traverse((c) => {
      if (c.isMesh) {
        c.userData.organId = organId;
        organMeshes.push(c);
      }
    });
  }

  function buildBody() {
    // 1. Translucent Body Shell
    const body = new THREE.Group();
    const shellMat = makeMat(0x9bc0cc, { transparent: true, opacity: 0.18, roughness: 0.35 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 22), shellMat);
    head.position.set(0, 1.85, 0); head.scale.set(0.92, 1.08, 0.96);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.34, 18), shellMat);
    neck.position.set(0, 1.32, 0);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.52, 1.95, 28), shellMat);
    torso.position.set(0, 0.24, 0); torso.scale.set(1.05, 1, 0.62);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 18), shellMat);
    pelvis.position.set(0, -0.78, 0); pelvis.scale.set(1.04, 0.68, 0.66);
    [-1, 1].forEach((side) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 1.62, 16), shellMat);
      arm.position.set(side * 0.86, 0.25, 0); arm.rotation.z = side * 0.1;
      body.add(arm);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 1.75, 16), shellMat);
      leg.position.set(side * 0.28, -1.78, 0);
      body.add(leg);
    });
    body.add(head, neck, torso, pelvis);
    systemGroups.body = body;
    scene.add(body);

    // 2. Skeletal System (Spine, Ribcage, Sternum, Pelvis hint)
    const skeletal = new THREE.Group();
    const boneMat = makeMat(0xe7e0cc, { roughness: 0.55 });
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.25, 14), boneMat);
    spine.position.set(0, 0.15, -0.22);
    skeletal.add(spine);
    const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.045), boneMat);
    sternum.position.set(0, 0.62, 0.29);
    skeletal.add(sternum);
    for (let i = 0; i < 6; i++) {
      const y = 0.92 - i * 0.135;
      const rx = 0.44 + Math.sin(i * 0.45) * 0.08;
      const rib = new THREE.Mesh(new THREE.TorusGeometry(rx, 0.022, 8, 28, Math.PI * 1.5), boneMat);
      rib.position.set(0, y, 0.02);
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = Math.PI * 0.75;
      rib.scale.set(1.05, 0.68, 1);
      skeletal.add(rib);
    }
    const clavL = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.48, 8), boneMat);
    clavL.position.set(-0.28, 1.08, 0.22); clavL.rotation.z = Math.PI / 2 - 0.14;
    const clavR = clavL.clone(); clavR.position.x = 0.28; clavR.rotation.z = -(Math.PI / 2 - 0.14);
    skeletal.add(clavL, clavR);
    tagOrgan(skeletal, 'ribcage');
    systemGroups.skeletal = skeletal;
    scene.add(skeletal);

    // 3. Nervous System (Brain + Spinal Cord + major nerves)
    const nervous = new THREE.Group();
    const brainMat = makeMat(0xe5b982, { roughness: 0.48, emissive: 0x3b280e, emissiveIntensity: 0.12 });
    const leftHemi = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 18), brainMat);
    leftHemi.position.set(-0.11, 1.9, 0.01); leftHemi.scale.set(0.86, 0.95, 1.15);
    const rightHemi = leftHemi.clone(); rightHemi.position.x = 0.11;
    const cerebellum = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), makeMat(0xd4a46d));
    cerebellum.position.set(0, 1.66, -0.13); cerebellum.scale.set(1.3, 0.75, 0.85);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 2.1, 10), makeMat(0xf0c975, { emissive: 0x6b4e16, emissiveIntensity: 0.2 }));
    cord.position.set(0, 0.52, -0.2);
    nervous.add(leftHemi, rightHemi, cerebellum, cord);
    tagOrgan(nervous, 'brain');
    systemGroups.nervous = nervous;
    scene.add(nervous);

    // 4. Respiratory System (Trachea + Lungs)
    const respiratory = new THREE.Group();
    lungsGroup = new THREE.Group();
    const lungMat = makeMat(0x78b0c2, { roughness: 0.45, transparent: true, opacity: 0.86 });
    const lungL = new THREE.Mesh(new THREE.SphereGeometry(0.23, 22, 18), lungMat);
    lungL.position.set(-0.27, 0.58, 0.01); lungL.scale.set(0.86, 1.48, 0.78);
    const lungR = new THREE.Mesh(new THREE.SphereGeometry(0.245, 22, 18), lungMat);
    lungR.position.set(0.27, 0.58, 0.01); lungR.scale.set(0.9, 1.52, 0.8);
    const trachea = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.55, 12), makeMat(0xaad0db));
    trachea.position.set(0, 1.05, 0.04);
    lungsGroup.add(lungL, lungR);
    respiratory.add(lungsGroup, trachea);
    tagOrgan(respiratory, 'lungs');
    systemGroups.respiratory = respiratory;
    scene.add(respiratory);

    // 5. Cardiovascular System (Beating Heart + Aorta + Vessels)
    const cardio = new THREE.Group();
    heartGroup = new THREE.Group();
    heartGroup.position.set(0.08, 0.58, 0.14);
    const heartMat = makeMat(0xc84343, { roughness: 0.34, emissive: 0x3b0b0b, emissiveIntensity: 0.18 });
    const vent = new THREE.Mesh(new THREE.SphereGeometry(0.16, 22, 18), heartMat);
    vent.scale.set(0.95, 1.22, 0.88);
    vent.rotation.z = -0.35;
    const apex = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 16), heartMat);
    apex.position.set(0.06, -0.14, 0.02); apex.rotation.z = 2.6;
    const aorta = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 10, 20, Math.PI * 1.1), makeMat(0xd9534f));
    aorta.position.set(-0.02, 0.16, -0.02);
    aorta.rotation.y = Math.PI / 2;
    heartGroup.add(vent, apex, aorta);
    const descAorta = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 1.05, 10), makeMat(0xb83b3b));
    descAorta.position.set(0.02, 0.02, -0.06);
    const venaCava = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 1.05, 10), makeMat(0x3a6e9c));
    venaCava.position.set(-0.08, 0.08, -0.05);
    cardio.add(heartGroup, descAorta, venaCava);
    tagOrgan(cardio, 'heart');
    systemGroups.cardiovascular = cardio;
    scene.add(cardio);

    // 6. Digestive System (Liver + Stomach)
    const digestive = new THREE.Group();
    const liverGroup = new THREE.Group();
    const liver = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 16), makeMat(0x8c4f44, { roughness: 0.45 }));
    liver.position.set(-0.19, 0.12, 0.08);
    liver.scale.set(1.38, 0.68, 0.78);
    liver.rotation.z = 0.22;
    liverGroup.add(liver);
    tagOrgan(liverGroup, 'liver');

    const stomachGroup = new THREE.Group();
    const stomach = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), makeMat(0xc98a73, { roughness: 0.48 }));
    stomach.position.set(0.17, 0.05, 0.09);
    stomach.scale.set(1.05, 1.25, 0.76);
    stomach.rotation.z = 0.35;
    stomachGroup.add(stomach);
    tagOrgan(stomachGroup, 'stomach');
    digestive.add(liverGroup, stomachGroup);
    systemGroups.digestive = digestive;
    scene.add(digestive);

    // 7. Urinary System (Twin Kidneys)
    const urinary = new THREE.Group();
    const kidMat = makeMat(0x7c5a8a, { roughness: 0.44 });
    [-1, 1].forEach((side) => {
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 14), kidMat);
      k.position.set(side * 0.2, -0.18, -0.09);
      k.scale.set(0.85, 1.35, 0.72);
      urinary.add(k);
    });
    tagOrgan(urinary, 'kidneys');
    systemGroups.urinary = urinary;
    scene.add(urinary);

    // Selection glowing ring
    selectedHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.26, 0.31, 32),
      new THREE.MeshBasicMaterial({ color: 0x3D9DA5, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    selectedHalo.visible = true;
    scene.add(selectedHalo);

    // Subtle scientific pedestal disc
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.28, 0.08, 48),
      makeMat(0xdce8eb, { roughness: 0.65, metalness: 0.1 })
    );
    base.position.y = -2.68;
    scene.add(base);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.02, 1.08, 48),
      new THREE.MeshBasicMaterial({ color: 0x3D9DA5, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -2.63;
    scene.add(ring);
  }

  function focusOrgan(organId) {
    selectedOrganId = organId;
    const targets = {
      heart: [0.08, 0.58, 0.18],
      lungs: [0, 0.6, 0.08],
      brain: [0, 1.88, 0.05],
      liver: [-0.19, 0.12, 0.12],
      stomach: [0.17, 0.05, 0.12],
      kidneys: [0, -0.18, -0.04],
      ribcage: [0, 0.58, 0.2]
    };
    const t = targets[organId] || [0, 0.35, 0];
    targetY = t[1] * 0.65 + 0.1;
    if (selectedHalo) {
      selectedHalo.position.set(t[0], t[1], t[2] + 0.22);
      selectedHalo.visible = true;
    }
  }

  function setLayerVisible(systemId, visible) {
    if (systemGroups[systemId]) systemGroups[systemId].visible = !!visible;
  }

  function resetCamera() {
    yaw = 0.25; pitch = 0.08; dist = 5.4; targetY = 0.15; autoRotate = true;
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

  function handleClick(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const visibleMeshes = organMeshes.filter((m) => {
      let p = m;
      while (p) { if (!p.visible) return false; p = p.parent; }
      return true;
    });
    const hits = raycaster.intersectObjects(visibleMeshes, false);
    if (hits.length > 0 && hits[0].object.userData.organId) {
      const id = hits[0].object.userData.organId;
      focusOrgan(id);
      if (onOrganSelect) onOrganSelect(id);
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!containerEl || containerEl.clientWidth === 0) return;
    const t = clock.getElapsedTime();
    if (autoRotate && !dragging) yaw += 0.0022;
    if (heartGroup) {
      const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 4.4)), 6) * 0.085;
      heartGroup.scale.setScalar(beat);
    }
    if (lungsGroup) {
      const breath = 1 + Math.sin(t * 1.45) * 0.032;
      lungsGroup.scale.set(breath, 1 + Math.sin(t * 1.45) * 0.015, breath);
    }
    if (selectedHalo) {
      selectedHalo.lookAt(camera.position);
      const pulse = 1 + Math.sin(t * 4) * 0.08;
      selectedHalo.scale.setScalar(pulse);
    }
    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      targetY + Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist
    );
    camera.lookAt(0, targetY, 0);
    renderer.render(scene, camera);
  }

  function init(container, cb) {
    if (initialized) { onResize(); return; }
    containerEl = container;
    onOrganSelect = cb;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xedf4f6);
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 480;
    camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xffffff, 0xbfd4db, 0.92);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 0.95);
    key.position.set(4, 7, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0x88c9d1, 0.45);
    rim.position.set(-5, 3, -4); scene.add(rim);

    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    buildBody();
    focusOrgan('heart');

    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.addEventListener('pointerdown', (e) => {
      dragging = true; moved = false; autoRotate = false;
      lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      if (Math.hypot(dx, dy) > 5) moved = true;
      yaw -= dx * 0.008;
      pitch = Math.max(-0.55, Math.min(0.65, pitch + dy * 0.006));
      lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('pointerup', (e) => {
      if (dragging && !moved && e.target === dom) handleClick(e.clientX, e.clientY);
      dragging = false;
    });
    dom.addEventListener('wheel', (e) => {
      e.preventDefault(); autoRotate = false;
      dist = Math.max(2.6, Math.min(8.5, dist + e.deltaY * 0.003));
    }, { passive: false });
    dom.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (lastPinch !== null) dist = Math.max(2.6, Math.min(8.5, dist - (d - lastPinch) * 0.01));
        lastPinch = d;
      }
    }, { passive: true });
    dom.addEventListener('touchend', () => { lastPinch = null; }, { passive: true });
    window.addEventListener('resize', onResize);

    initialized = true;
    animate();
  }

  global.Anatomy3D = { init, setLayerVisible, focusOrgan, resetCamera, resize: onResize };
})(window);
