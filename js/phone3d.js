import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

window.__phone3d = true; // module loaded: the page-level fallback timer can stand down
const PS = window.PhoneScreens;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const clamp01 = t => Math.max(0, Math.min(1, t));

/* ── geometry helpers ── */
function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function slab(w, h, r, depth, bevel, seg = 6) {
  const g = new THREE.ExtrudeGeometry(rrShape(w - bevel * 2, h - bevel * 2, Math.max(r - bevel, 0.01)), {
    depth: Math.max(depth - bevel * 2, 0.001), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: seg, curveSegments: 32
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
}
function flatShape(w, h, r) {
  const g = new THREE.ShapeGeometry(rrShape(w, h, r), 32);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  uv.needsUpdate = true;
  return g;
}

/* navy gingham, the same check as the shirt, for the phone's back glass */
function ginghamTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#1c2f6e'; x.fillRect(0, 0, 256, 512);
  x.fillStyle = 'rgba(255,255,255,0.075)';
  for (let i = 0; i < 256; i += 64) x.fillRect(i, 0, 32, 512);
  for (let j = 0; j < 512; j += 64) x.fillRect(0, j, 256, 32);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const SW = 1.9, SH = SW * 1300 / 600, BZ = 0.075;
const W = SW + BZ * 2, H = SH + BZ * 2, D = 0.26, RAD = 0.34;

function buildPhone(renderer) {
  const g = new THREE.Group();
  const frame = new THREE.MeshPhysicalMaterial({ color: 0x24397f, metalness: 1, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
  g.add(new THREE.Mesh(slab(W, H, RAD, D, 0.07, 8), frame));

  const front = new THREE.Mesh(flatShape(W - 0.05, H - 0.05, RAD - 0.03),
    new THREE.MeshPhysicalMaterial({ color: 0x03050a, metalness: 0.2, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 }));
  front.position.z = D / 2 + 0.002; g.add(front);

  const back = new THREE.Mesh(flatShape(W - 0.05, H - 0.05, RAD - 0.03),
    new THREE.MeshPhysicalMaterial({ map: ginghamTexture(), metalness: 0.15, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.3 }));
  back.rotation.y = Math.PI; back.position.z = -D / 2 - 0.002; g.add(back);

  const bumpMat = new THREE.MeshPhysicalMaterial({ color: 0x1a2a5f, metalness: 0.8, roughness: 0.25, clearcoat: 1 });
  const bump = new THREE.Mesh(slab(0.86, 0.86, 0.24, 0.06, 0.02, 4), bumpMat);
  bump.position.set(W / 2 - 0.58, H / 2 - 0.58, -D / 2 - 0.03); g.add(bump);
  const ringMat = new THREE.MeshPhysicalMaterial({ color: 0x8fa3d8, metalness: 1, roughness: 0.2 });
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x05060a, metalness: 0.3, roughness: 0.02, clearcoat: 1 });
  [[0.17, 0.17, 0.13], [0.17, -0.17, 0.13], [-0.19, 0, 0.07]].forEach(([dx, dy, r], i) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.06, 40), ringMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(bump.position.x + dx, bump.position.y + dy, -D / 2 - 0.08);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.065, 40), i === 2 ? new THREE.MeshBasicMaterial({ color: 0xfff3d6 }) : lensMat);
    glass.rotation.x = Math.PI / 2; glass.position.copy(ring.position); glass.position.z -= 0.004;
    g.add(ring, glass);
  });

  [[W / 2 + 0.012, 0.9, 0.55], [-W / 2 - 0.012, 1.15, 0.3], [-W / 2 - 0.012, 0.65, 0.42]].forEach(([x, y, h]) => {
    const b = new THREE.Mesh(slab(0.05, h, 0.02, 0.09, 0.012, 2), frame);
    b.rotation.y = Math.PI / 2; b.position.set(x, y, 0); g.add(b);
  });

  const canvas = document.createElement('canvas');
  canvas.width = 600; canvas.height = 1300;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  screen.position.z = D / 2 + 0.004; g.add(screen);

  const sheen = new THREE.Mesh(flatShape(W - 0.05, H - 0.05, RAD - 0.03),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, roughness: 0, clearcoat: 1 }));
  sheen.position.z = D / 2 + 0.006; g.add(sheen);

  return { group: g, canvas, ctx, tex };
}

function makeShadow() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const rg = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, 'rgba(20,38,96,0.42)'); rg.addColorStop(1, 'rgba(20,38,96,0)');
  x.fillStyle = rg; x.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.95), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

function makeScene(stage) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.className = 'gl';
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 6); scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d6f5, 0.7));
  const rim = new THREE.PointLight(0x2c55d6, 40, 30); rim.position.set(-4, 2, -3); scene.add(rim);

  const state = { visible: true };
  new IntersectionObserver(([e]) => { state.visible = e.isIntersecting; }).observe(stage);

  function fit(needH, needW) {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(13));
    camera.position.set(0, 0.1, Math.max(needH / k, needW / (k * camera.aspect)));
    camera.updateProjectionMatrix();
  }
  return { renderer, scene, camera, state, fit };
}

/* push-notification banner drawn on top of the screen */
function drawNote(ctx, key, p) {
  if (p <= 0.001 || !PS.NOTES[key]) return;
  const [title, body] = PS.NOTES[key];
  const a = PS.APPS[key];
  const s = 600 / 390;
  ctx.save();
  ctx.scale(s, s);
  const y = -96 + 150 * easeOut(p);
  ctx.globalAlpha = clamp01(p * 1.6);
  ctx.shadowColor = 'rgba(15,23,42,0.22)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  PS.rp(ctx, 12, y, 366, 74, 22); ctx.fillStyle = 'rgba(255,255,255,0.97)'; ctx.fill();
  ctx.shadowColor = 'transparent';
  const g = ctx.createLinearGradient(26, y + 15, 70, y + 59);
  g.addColorStop(0, a.c1); g.addColorStop(1, a.c2);
  PS.rp(ctx, 26, y + 15, 44, 44, 12); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '800 20px Inter, system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(a.name[0], 48, y + 44);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a'; ctx.font = '700 14px Inter, system-ui, sans-serif'; ctx.fillText(title, 82, y + 33);
  ctx.fillStyle = '#475569'; ctx.font = '500 13px Inter, system-ui, sans-serif'; ctx.fillText(body, 82, y + 53, 276);
  ctx.fillStyle = '#94a3b8'; ctx.font = '500 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.fillText('now', 364, y + 33);
  ctx.restore();
}

function paint(phone, fromKey, toKey, fade, noteKey, noteP) {
  const c = phone.ctx;
  c.clearRect(0, 0, 600, 1300);
  c.globalAlpha = 1;
  c.drawImage(PS.render(fromKey), 0, 0);
  if (fade < 1 && toKey !== fromKey) { c.globalAlpha = fade; c.drawImage(PS.render(toKey), 0, 0); c.globalAlpha = 1; }
  else if (fade >= 1) c.drawImage(PS.render(toKey), 0, 0);
  if (noteKey) drawNote(c, noteKey, noteP);
  phone.tex.needsUpdate = true;
}

/* pointer: tilt toward cursor, drag to spin */
function pointer(stage) {
  const p = { mx: 0, my: 0, dragging: false, lastX: 0, spin: 0, vel: 0, hovering: false };
  window.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    p.mx = clamp01((e.clientX - r.left) / r.width) * 2 - 1;
    p.my = clamp01((e.clientY - r.top) / r.height) * 2 - 1;
    if (p.dragging) { const dx = e.clientX - p.lastX; p.lastX = e.clientX; p.vel = dx * 0.012; p.spin += p.vel; }
  });
  stage.addEventListener('pointerdown', e => { p.dragging = true; p.lastX = e.clientX; });
  window.addEventListener('pointerup', () => { p.dragging = false; });
  stage.addEventListener('pointerenter', () => { p.hovering = true; });
  stage.addEventListener('pointerleave', () => { p.hovering = false; });
  p.update = () => {
    if (p.dragging) return;
    p.vel *= 0.94; p.spin += p.vel;
    if (Math.abs(p.vel) < 0.02) p.spin += (Math.round(p.spin / (Math.PI * 2)) * Math.PI * 2 - p.spin) * 0.06;
  };
  return p;
}

/* ── HERO: two phones telling the HerGym story ── */
function heroScene() {
  const stage = document.getElementById('hero3d');
  if (!stage) return false;
  const S = makeScene(stage);
  if (!S) return false;

  const front = buildPhone(S.renderer), back = buildPhone(S.renderer);
  const rig = new THREE.Group();
  rig.add(back.group, front.group);
  S.scene.add(rig);
  back.group.scale.setScalar(0.88);
  const FRONT = { x: 0.55, y: -0.05, z: 0, ry: -0.36, rz: 0.04 };
  const BACK = { x: -1.2, y: 0.35, z: -1.5, ry: 0.44, rz: -0.05 };
  back.group.position.set(BACK.x, BACK.y, BACK.z);
  back.group.rotation.set(-0.04, BACK.ry, BACK.rz);
  const sh1 = makeShadow(); sh1.position.set(FRONT.x, -H / 2 - 0.5, 0.2); S.scene.add(sh1);
  const sh2 = makeShadow(); sh2.scale.setScalar(0.85); sh2.position.set(BACK.x, -H / 2 - 0.35, -1.5); S.scene.add(sh2);

  const caption = document.getElementById('heroCaption');
  const CAPTIONS = {
    hg_trainer: 'A trainer accepts a session request',
    hergym: 'The member sees it approved in real time',
    hg_call: 'Both join the live video call',
    hg_pay: 'Membership paid with Razorpay'
  };
  const SEQ = PS.GYM, DUR = 4600;
  let idx = 0, prev = 0, fade = 1, cycleStart = performance.now();
  const P = pointer(stage);

  const resize = () => S.fit(H / 0.74, 4.9);
  new ResizeObserver(resize).observe(stage); resize();

  const t0 = performance.now();
  let rotY = FRONT.ry, rotX = -0.04;

  function setCaption() { if (caption) caption.textContent = CAPTIONS[SEQ[idx]]; }
  setCaption();

  function tick(now) {
    requestAnimationFrame(tick);
    if (!S.state.visible || document.hidden) { cycleStart += 16; return; }
    const t = (now - t0) / 1000;

    let e = now - cycleStart;
    if (!reduce && !P.hovering && e > DUR) { prev = idx; idx = (idx + 1) % SEQ.length; fade = 0; cycleStart = now; e = 0; setCaption(); }
    if (fade < 1) fade = Math.min(1, fade + 0.045);
    const noteP = reduce ? 1 : easeOut(clamp01((e - 650) / 450)) * (1 - clamp01((e - 3700) / 350));
    paint(front, SEQ[prev], SEQ[idx], fade, SEQ[idx], noteP);
    paint(back, SEQ[(prev + 2) % 4], SEQ[(idx + 2) % 4], fade, null, 0);

    // entrance: phones rise and turn into place
    const inF = reduce ? 1 : easeOut(clamp01((now - t0 - 250) / 1500));
    const inB = reduce ? 1 : easeOut(clamp01((now - t0 - 50) / 1500));

    P.update();
    const sway = reduce ? 0 : Math.sin(t * 0.5) * 0.12;
    rotY += (FRONT.ry + sway + P.mx * 0.32 - rotY) * 0.06;
    rotX += (-0.04 + P.my * 0.16 - rotX) * 0.06;
    const bob = reduce ? 0 : Math.sin(t * 1.1) * 0.08;
    front.group.position.set(FRONT.x, FRONT.y + bob - (1 - inF) * 7, FRONT.z);
    front.group.rotation.set(rotX, rotY + P.spin - (1 - inF) * 2.4, FRONT.rz);
    back.group.position.y = BACK.y - (reduce ? 0 : Math.sin(t * 1.1 + 1.2) * 0.07) - (1 - inB) * 7;
    back.group.rotation.y = BACK.ry + P.mx * 0.15 + (1 - inB) * 1.8;
    rig.rotation.x = P.my * 0.04;
    sh1.material.opacity = (0.9 - bob * 1.5) * inF;
    sh2.material.opacity = 0.7 * inB;

    S.renderer.render(S.scene, S.camera);
  }
  requestAnimationFrame(tick);
  requestAnimationFrame(() => stage.classList.add('ready'));
  return true;
}

/* ── WORK: one pinned phone that flips to each app while scrolling ── */
function workScene() {
  const stage = document.getElementById('work3d');
  if (!stage || getComputedStyle(stage.parentElement).display === 'none') return false;
  const S = makeScene(stage);
  if (!S) return false;

  const phone = buildPhone(S.renderer);
  S.scene.add(phone.group);
  const sh = makeShadow(); sh.position.set(0, -H / 2 - 0.5, 0.2); S.scene.add(sh);
  const glow = stage.parentElement;
  const index = [...document.querySelectorAll('.work-index button')];
  const steps = [...document.querySelectorAll('.app-step')];

  let shown = steps[0].dataset.screen, want = shown, flip = null, dir = 1;
  paint(phone, shown, shown, 1, null, 0);

  const setActive = el => {
    want = el.dataset.screen;
    index.forEach(b => b.classList.toggle('active', b.dataset.app === el.dataset.app));
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) setActive(en.target); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  steps.forEach(s => io.observe(s));

  const resize = () => S.fit(H / 0.72, 3.4);
  new ResizeObserver(resize).observe(stage); resize();
  const P = pointer(stage);
  const t0 = performance.now();
  let rotY = -0.3, rotX = -0.04;

  function tick(now) {
    requestAnimationFrame(tick);
    if (!S.state.visible || document.hidden) return;
    const t = (now - t0) / 1000;

    if (!flip && want !== shown) {
      const sameApp = PS.GYM.includes(want) && PS.GYM.includes(shown);
      flip = { from: shown, to: want, start: now, mode: sameApp ? 'fade' : 'spin', swapped: false };
      dir = -dir;
    }
    let spin = 0, lift = 0;
    if (flip) {
      const dur = flip.mode === 'fade' ? 450 : 950;
      const p = reduce ? 1 : clamp01((now - flip.start) / dur);
      if (flip.mode === 'fade') {
        paint(phone, flip.from, flip.to, p, null, 0);
      } else {
        spin = easeIO(p) * Math.PI * 2 * dir;
        lift = Math.sin(p * Math.PI) * 0.3;
        if (p >= 0.5 && !flip.swapped) { paint(phone, flip.to, flip.to, 1, null, 0); flip.swapped = true; }
      }
      if (p >= 1) {
        if (flip.mode === 'fade') paint(phone, flip.to, flip.to, 1, null, 0);
        glow.style.setProperty('--glow', PS.APPS[flip.to].c1);
        shown = flip.to; flip = null;
      }
    }

    P.update();
    const sway = reduce ? 0 : Math.sin(t * 0.55) * 0.16;
    rotY += (-0.28 + sway + P.mx * 0.3 - rotY) * 0.06;
    rotX += (-0.04 + P.my * 0.14 - rotX) * 0.06;
    const bob = reduce ? 0 : Math.sin(t * 1.1) * 0.07;
    phone.group.position.y = bob + lift;
    phone.group.rotation.set(rotX, rotY + spin + P.spin, 0.03);
    sh.material.opacity = 0.85 - (bob + lift) * 1.4;
    sh.scale.setScalar(1 - (bob + lift) * 0.35);
    S.renderer.render(S.scene, S.camera);
  }
  requestAnimationFrame(tick);
  requestAnimationFrame(() => stage.classList.add('ready'));
  return true;
}

function start() {
  const h = heroScene();
  const w = workScene();
  if (h || w) document.body.classList.add('gl-ok');
  if (w) document.body.classList.remove('no-work-gl');
  else document.body.classList.add('no-work-gl');
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { PS.clearCache(); start(); });
else start();
