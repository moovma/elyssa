import * as T from 'three';
import { GLTFLoader } from './lib/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from './lib/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from './lib/jsm/environments/RoomEnvironment.js';
import { Tracker, LAYOUT, why } from './track.js';
const $ = s => document.getElementById(s), B = LAYOUT.board, Q = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), out = t => 1 - (1 - clamp(t)) ** 3, io = t => (t = clamp(t), t * t * (3 - 2 * t)), back = t => { t = clamp(t) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t; };

// ---- scene: everything hangs on `poster` (mm, z out of the wall)
const gl = new T.WebGLRenderer({ canvas: $('gl'), alpha: true, antialias: true, powerPreference: 'high-performance' }); gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = .8; gl.autoClear = false;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 20, 9000), poster = new T.Group(); scene.add(poster);
{ const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(new RoomEnvironment(gl), .04).texture; p.dispose(); }
const sun = new T.DirectionalLight(0xffffff, 1.5); sun.position.set(-120, 260, 320); poster.add(sun, sun.target);
const rr = (w, h, r, S = T.Shape) => { const s = new S(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
const back2 = new T.Scene(), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), film = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ toneMapped: false, depthTest: false, depthWrite: false })); film.visible = false; back2.add(film);
const site = new T.Group(); site.position.set(B.x, B.y, 0); poster.add(site);
// invisible sheet with a hole: hides whatever is still behind the paper
const sheet = new T.Shape(); sheet.moveTo(-900, -900); sheet.lineTo(900, -900); sheet.lineTo(900, 900); sheet.lineTo(-900, 900); sheet.holes.push(rr(B.w, B.h, B.r, T.Path));
const mask = new T.Mesh(new T.ShapeGeometry(sheet, 10), new T.MeshBasicMaterial({ colorWrite: false })); mask.renderOrder = -2; site.add(mask);
// the shaft behind it
const pit = new T.Group(), pts = rr(B.w, B.h, B.r).getSpacedPoints(120), pos = [], colr = [], idx = [];
pts.forEach((p, i) => { pos.push(p.x, p.y, 0, p.x, p.y, -1); colr.push(.07, .075, .06, .004, .004, .004); if (i < pts.length - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); });
const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wg.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); wg.setIndex(idx);
const floor = new T.Mesh(new T.ShapeGeometry(rr(B.w, B.h, B.r), 10), new T.MeshBasicMaterial({ color: 0x030303 })); floor.position.z = -1; const walls = new T.Mesh(wg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); pit.add(walls, floor); site.add(pit);
// soft shadow on the paper
const sc = document.createElement('canvas'); sc.width = 128; sc.height = 256; { const c = sc.getContext('2d'), g = c.createImageData(128, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) { const e = (v, n) => io(Math.min(v, n - 1 - v) / 34); g.data[(y * 128 + x) * 4 + 3] = 255 * e(x, 128) * e(y, 256); } c.putImageData(g, 0, 0); }
const shade = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, opacity: 0, depthWrite: false })); shade.position.z = .4; site.add(shade);

const lift = new T.Group(), board = new T.Group(); site.add(lift); lift.add(board); lift.visible = false; board.scale.setScalar(B.k); board.rotation.x = Math.PI / 2;
const parts = []; let pcb, led, glow, ledLight;
const load = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('./lib/draco/')).loadAsync('./elyssa-parts.glb').then(g => {
  g.scene.updateMatrixWorld(true); const kids = []; g.scene.traverse(o => { if (o.userData.ref || o.name === 'PCB') kids.push(o); });
  for (const o of kids) { board.add(o); if (o.name === 'PCB') { pcb = o; o.traverse(m => { if (m.material?.map) { m.material.map.anisotropy = 8; m.material.roughness = .8; m.material.envMapIntensity = .18; m.material.emissiveMap = m.material.map; m.material.emissive = new T.Color(1, 1, 1); m.material.emissiveIntensity = .3; m.material.onBeforeCompile = k => { k.fragmentShader = k.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= 1. + 6. * smoothstep(.5, .8, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)));'); }; } }); continue; } const h = o.position.clone(), s = (i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); })(parts.length); parts.push({ o, ref: o.userData.ref, home: h, q0: o.quaternion.clone(), s, order: o.userData.ref === 'U1' ? .3 : .86 * clamp((3.5 - -h.z * 0 - (-h.z)) / 7) * .7 + s * .22, back: h.y < 0 }); }
  const u4 = parts.find(p => p.ref === 'U4'); led = u4.o; led.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissive = new T.Color(0); } }); const gc = document.createElement('canvas'); gc.width = gc.height = 128; const c = gc.getContext('2d'), gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.18, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  glow = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(gc), blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 })); glow.scale.setScalar(1.7); ledLight = new T.PointLight(0xffffff, 0, 0, 1.4); board.add(glow, ledLight); ledLight.position.copy(u4.home).add(new T.Vector3(0, .5, 0)); glow.position.copy(u4.home).add(new T.Vector3(0, .12, 0));
});

// ---- the sound: our own 20 s piece (src/sound20.py B). Moments in it, in ms: deep hits 1750 and 16000, slides 5600 and 9000, melt 12400, home 15900, fade 18600
let ac, tune, playing, from = 0, loud = []; const file = fetch('./twenty.mp3').then(r => r.arrayBuffer()).catch(() => null);
async function wake() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const b = await file; if (b) { tune = await ac.decodeAudioData(b); const d = tune.getChannelData(0), n = Math.round(tune.sampleRate / 50); let v = 0; for (let i = 0; i + n < d.length; i += n) { let q = 0; for (let k = i; k < i + n; k += 4) q += d[k] * d[k]; v += (Math.sqrt(q / n * 4) - v) * .25; loud.push(Math.min(1, v * 3.4)); } } } catch { tune = null; } }   // must start inside a tap
function sing() { if (!tune) return; playing = ac.createBufferSource(); playing.buffer = tune; playing.connect(ac.destination); from = ac.currentTime + .06; playing.start(from); t0 = performance.now() + 60; }
const heard = () => playing && ac.state === 'running' ? (ac.currentTime - from - (ac.outputLatency || ac.baseLatency || 0)) * 1000 : null;      // what your ears get right now
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

// ---- the show: twenty seconds, then the pre-order page
const LEN = 20000, NEXT = 'https://www.moovma.tn/preorder'; let t0 = 0, mode = 'idle', gone = false, ledK = 0; const RED = new T.Color(0xff1a10), GREEN = new T.Color(0x18ff3a), BLUE = new T.Color(0x1a50ff), WHITE = new T.Color(0xfff2d8), ledC = new T.Color(0xff1a10), CRACK = new T.Color(0xffd84a), DARK = new T.Color(0x030303), ONES = new T.Color(1, 1, 1);
function begin(m) { mode = m; t0 = performance.now(); hint(''); sing(); $('clock').classList.remove('off'); }
const ring = (e, at, len) => e < at ? 0 : Math.exp(-(e - at) / len) * Math.sin((e - at) / 62);      // a knock that dies out
function show(now) {
  const h0 = heard(); if (h0 !== null && h0 > 0 && h0 < LEN) { const off = now - t0 - h0; t0 += Math.abs(off) > 120 ? off : off * .12; }      // the picture follows the sound
  const real = now - t0, e = calm ? 17800 : real, on = mode !== 'idle'; lift.visible = on; pit.visible = on && mode === 'ar'; mask.visible = mode === 'ar'; if (!on) { shade.visible = false; return; }
  const left = Math.min(20, Math.max(0, Math.ceil((LEN - real) / 1000))), tx = '00:' + String(left).padStart(2, '0'); if ($('clock').textContent !== tx) $('clock').textContent = tx;
  $('end').style.opacity = io((real - 19650) / 350); if (real > LEN + 250 && !gone) { gone = true; src?.srcObject?.getTracks().forEach(t => t.stop()); location.href = NEXT; }
  const amp = loud.length ? loud[clamp(e / 20 | 0, 0, loud.length - 1)] : .8;
  // one bare note: a glowing crack. Hit: it tears open
  const tear = out((e - 1690) / 260), close = io((e - 19150) / 600), wide = Math.max(.002, (.012 + .05 * io(e / 1650)) * (1 - tear) + tear) * (1 - close * .998); pit.scale.x = mask.scale.x = wide; pit.scale.z = 1 + 84 * Math.max(io(e / 1500) * .25, tear) * (1 - close); floor.material.color.copy(CRACK).multiplyScalar(.35 + .65 * io(e / 1600)).lerp(DARK, tear); walls.material.color.copy(CRACK).multiplyScalar(4 + 14 * io(e / 1600)).lerp(ONES, tear);
  const up = back((e - 1700) / 800), fly = io((e - 5450) / 700) * (1 - io((e - 10150) / 1000)), melt = io((e - 12400) / 1900), snap = clamp((e - 15620) / 380) ** 3, loose = melt * (1 - snap), big = out((e - 16000) / 700) * (1 - io((e - 18100) / 900)), sink = io((e - 18650) / 850);
  // half a turn on each slide: her back on the first one, home on the second
  const turn = .5 * io((e - 5600) / 1250) + .5 * io((e - 9000) / 1250), z = mode === 'ar' ? -80 + 90 * up + 62 * fly + 22 * loose + 46 * big + 7 * ring(e, 16000, 260) - 140 * sink : 0;
  lift.position.z = z; lift.visible = e > 1690 && e < 19500; lift.rotation.y = turn * Math.PI * 2; lift.rotation.x = -.16 * loose; lift.scale.setScalar(mode === 'free' ? Math.max(.001, back((e - 1700) / 700) * (1 + .1 * big) * (1 - sink)) : 1);
  for (const p of parts) {
    const a = clamp((e - 2150 - p.order * 2550) / 900), k = back(a), d = p.back ? -1 : 1, x = loose * (.6 + p.home.y * .9 + p.s * 1.1); p.o.visible = a > 0;
    p.o.position.set(p.home.x + (1 - k) * (p.s - .5) * 3, p.home.y + d * (Math.abs(1 - k) * (3.2 + p.s * 2) + x), p.home.z + (1 - k) * (((p.s * 7.3) % 1) - .5) * 3 + loose * loose * (.15 + p.s * .75)); p.up = x;
    p.o.quaternion.copy(p.q0); if (a < 1) { p.o.rotateX((1 - k) * (p.s * 5 - 2)); p.o.rotateY((1 - k) * 2.6); } else if (loose) p.o.rotateX(loose * (p.s - .5) * .9); p.o.scale.setScalar(.25 + .75 * out(a * 1.6));
  }
  ledK = io((e - 5550) / 350) * (1 - sink) * (.35 + .65 * amp) * (1 + .5 * big); ledC.copy(RED).lerp(GREEN, io((e - 9000) / 1000)).lerp(BLUE, melt).lerp(WHITE, io((e - 15950) / 500));
  if (glow) { glow.material.color.copy(ledC); glow.material.opacity = Math.min(1, ledK * .8); ledLight.color.copy(ledC); ledLight.intensity = ledK * 420; led.traverse(m => { if (m.isMesh) m.material.emissive.copy(ledC).multiplyScalar(ledK * 1.6); }); const u = parts.find(p => p.ref === 'U4'); glow.position.set(u.home.x, u.home.y + .12 + (u.up || 0), u.o.position.z); }
  shade.visible = mode === 'ar'; const h = Math.max(0, z), nw = Math.max(.12, Math.abs(Math.cos(lift.rotation.y))); shade.scale.set(B.w * nw + 26 + h * .9, B.h + 26 + h * .9, 1); shade.position.set(h * .25, -h * .5, .4); shade.material.opacity = .42 * io((e - 1850) / 500) * (1 - sink);
}
let ht; function hint(t, ms) { clearTimeout(ht); $('hint').textContent = t || $('hint').textContent; $('hint').classList.toggle('off', !t); if (t && ms) ht = setTimeout(() => hint(''), ms); }

// ---- camera picture + tracking
const bg = document.createElement('canvas'), bx = bg.getContext('2d', { alpha: false }), small = document.createElement('canvas'), sx = small.getContext('2d', { willReadFrequently: true }), tracker = new Tracker();
let fine = 960, voice, src, lastT = -1, tick = 0, goal = null, since = 0, tracked = false, seenAt = 0, everSeen = false; const cur = { p: new T.Vector3(), q: new T.Quaternion(), ok: false }, stat = { frames: 0, hits: 0, ms: 0, tracker, cur };
const M4 = new T.Matrix4(), V = new T.Vector3(), QT = new T.Quaternion(), ONE = new T.Vector3();
function grab(now) {
  const w = src.videoWidth ?? src.width, h = src.videoHeight ?? src.height, t = src.currentTime ?? src.stamp; if (!w || t === lastT) return; lastT = t;
  const k = Math.min(1, 1280 / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k); if (bg.width !== W || bg.height !== H) { bg.width = W; bg.height = H; film.material.map?.dispose(); const m = new T.CanvasTexture(bg); m.colorSpace = T.SRGBColorSpace; m.generateMipmaps = false; m.minFilter = T.LinearFilter; film.material.map = m; film.material.needsUpdate = true; film.visible = true; }
  bx.drawImage(src.el || src, 0, 0, W, H); film.material.map.needsUpdate = true; if (stat.ms > 60 && stat.frames > 6) fine = 720; const s = Math.min(1, fine / Math.max(W, H)), w2 = Math.round(W * s), h2 = Math.round(H * s); if (small.width !== w2 || small.height !== h2) { small.width = w2; small.height = h2; }
  const a = performance.now(); sx.drawImage(bg, 0, 0, w2, h2); const r = tracker.step(sx.getImageData(0, 0, w2, h2), bg); stat.ms += (performance.now() - a - stat.ms) * .1; stat.frames++;
  if (r) { stat.hits++; stat.last = r; const R = r.R; M4.set(R[0], R[1], R[2], r.t[0], -R[3], -R[4], -R[5], -r.t[1], -R[6], -R[7], -R[8], -r.t[2], 0, 0, 0, 1); M4.decompose(V, QT, ONE); goal = { p: V.clone(), q: QT.clone(), n: r.n }; seenAt = now; if (!tracked) { tracked = true; since = now; } if (!everSeen) { everSeen = true; Promise.all([load, voice]).then(() => { if (mode === 'idle') begin('ar'); }); } else if (mode === 'ar' && $('hint').textContent.startsWith('Step')) hint(''); follow(now); }
  else if (tracked && now - seenAt > 450) { tracked = false; since = now; if (mode === 'ar') hint('Step back. See all three squares.'); }
}
// steady when you hold still, no delay when you move: the filter only works on differences smaller than about a pixel
const CR = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new T.Vector3(B.x + x * B.w / 2, B.y + y * B.h / 2, 0)), va = new T.Vector3(), vb = new T.Vector3();
function follow() { if (!cur.ok) { cur.p.copy(goal.p); cur.q.copy(goal.q); cur.ok = true; return; } let d = 0; const f = tracker.fr * innerHeight; for (const c of CR) { va.copy(c).applyQuaternion(cur.q).add(cur.p); vb.copy(c).applyQuaternion(goal.q).add(goal.p); d = Math.max(d, Math.hypot(va.x / va.z - vb.x / vb.z, va.y / va.z - vb.y / vb.z) * f); } const k = clamp(.3 + d / 1.6, 0, 1); cur.p.lerp(goal.p, k); cur.q.slerp(goal.q, k); }
// no poster in view: the board floats in front of you and turns with a finger
const spin = { x: -.45, y: .35, vx: 0, vy: 0 };
function free() { const long = B.h * 1.75, dist = Math.max(long / 2 / Math.tan(cam.fov * Math.PI / 360), B.w * 1.5 / 2 / Math.tan(cam.fov * Math.PI / 360) / cam.aspect); spin.x = clamp(spin.x + spin.vx, -1.5, 1.5); spin.y += spin.vy + (calm || drag ? 0 : .0025); spin.vx *= .93; spin.vy *= .93; QT.setFromEuler(new T.Euler(spin.x, spin.y, .12)); V.set(-B.x, -B.y, mode === 'ar' ? -lift.position.z : 0).applyQuaternion(QT); V.z -= dist; V.y += long * .05; const k = cur.ok ? .09 : 1; cur.p.lerp(V, k); cur.q.slerp(QT, k); cur.ok = true; }
let CW = 1, CH = 1; function fit() { const g = $('gl'), W = g.clientWidth, H = g.clientHeight; if (W !== CW || H !== CH) { CW = W; CH = H; gl.setSize(W, H, false); } cam.aspect = W / H; const w = bg.width, h = bg.height, s = Math.max(W / w, H / h); film.scale.set(w * s / W, h * s / H, 1); cam.fov = mode !== 'free' && src ? 2 * Math.atan(H / 2 / (tracker.fr * Math.max(w, h) * s)) * 180 / Math.PI : 34; cam.updateProjectionMatrix(); }
function loop(now) {
  if (src) grab(now); fit(); const float = mode === 'free' || (mode === 'ar' && !tracked && now - seenAt > 450); if (float) free(); if (float) { pit.visible = mask.visible = false; }
  show(now); if (float) { pit.visible = mask.visible = shade.visible = false; }
  if (cur.ok) { poster.position.copy(cur.p); poster.quaternion.copy(cur.q); } gl.clear(); if (film.visible && mode !== 'free') { gl.render(back2, flat); gl.clearDepth(); } gl.render(scene, cam);
}
// ---- fingers
let drag = null;
$('gl').addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; $('gl').setPointerCapture(e.pointerId); });
$('gl').addEventListener('pointermove', e => { if (!drag) return; const x = e.clientX - drag[0], y = e.clientY - drag[1]; spin.vy = x * .006; spin.vx = y * .006; drag = [e.clientX, e.clientY]; });
$('gl').addEventListener('pointerup', () => { drag = null; });
$('gl').addEventListener('pointercancel', () => { drag = null; });
$('plain').onclick = async () => { voice = wake(); $('msg').textContent = 'Almost there…'; try { await load; await voice; } catch { $('msg').textContent = 'It could not load. Check your internet and reload the page.'; return; } document.body.classList.add('free'); $('start').remove(); begin('free'); };
$('go').onclick = async () => {
  voice = wake(); $('msg').textContent = ''; if (!navigator.mediaDevices?.getUserMedia) { $('msg').textContent = 'This browser gives no camera here. Open the link in Chrome or Safari, or tap the button below.'; return; }
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } }); const v = document.createElement('video'); v.playsInline = v.muted = true; v.srcObject = s; await v.play(); src = v; $('start').remove(); hint('Step back. See all three squares.'); load.catch(() => hint('It could not load. Check your internet and reload.')); }
  catch (e) { $('msg').textContent = e.name === 'NotAllowedError' ? 'The camera is blocked. Allow it in your browser, or tap the button below.' : 'The camera did not start. Close other camera apps, or tap the button below.'; }
};
gl.setAnimationLoop(loop);


addEventListener('pageshow', e => { if (e.persisted) location.reload(); });   // coming back from the shop starts it again
