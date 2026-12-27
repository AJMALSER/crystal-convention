import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('scene');
const fallback = document.getElementById('fallback');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: window.devicePixelRatio < 2, powerPreference: 'high-performance' });
} catch (e) {
  fallback.hidden = false;
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
function skyTexture(top, bottom) {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256;
  const g = c.getContext('2d').createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, top); g.addColorStop(0.55, bottom); g.addColorStop(1, bottom);
  const ctx = c.getContext('2d'); ctx.fillStyle = g; ctx.fillRect(0, 0, 8, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const daySky = skyTexture('#20211f', '#3b3a35');
const duskSky = skyTexture('#08090c', '#1b1a20');
scene.background = daySky;
scene.fog = new THREE.Fog('#2a2a26', 160, 460);

const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.5, 900);
camera.position.set(62, 30, 82);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(-2, 8, 2);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 48;
controls.maxDistance = 170;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minPolarAngle = Math.PI * 0.12;
controls.enablePan = false;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.35;
controls.zoomSpeed = 0.7;

/* environment for glass reflections */
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight('#ffffff', '#2a2a26', 0.55);
scene.add(hemi);

const sun = new THREE.DirectionalLight('#fff3df', 2.2);
sun.position.set(-60, 80, 70);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -90; sun.shadow.camera.right = 90;
sun.shadow.camera.top = 90; sun.shadow.camera.bottom = -90;
sun.shadow.camera.far = 260;
sun.shadow.bias = -0.0008;
scene.add(sun);

const fill = new THREE.DirectionalLight('#bcd4ff', 0.9);
fill.position.set(-40, 30, -80);
scene.add(fill);

const hallLightA = new THREE.PointLight('#ffca7a', 0, 60, 2);
hallLightA.position.set(-12, 9, 2);
scene.add(hallLightA);
const hallLightB = new THREE.PointLight('#ffca7a', 0, 60, 2);
hallLightB.position.set(14, 9, -2);
scene.add(hallLightB);

/* ---------- materials ---------- */
const M = {
  stone: new THREE.MeshStandardMaterial({ color: '#f4f0e8', roughness: 0.92, metalness: 0 }),
  stoneDark: new THREE.MeshStandardMaterial({ color: '#e2dccf', roughness: 0.95 }),
  steel: new THREE.MeshStandardMaterial({ color: '#2a2c2b', roughness: 0.45, metalness: 0.75 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: '#a9c3c8', metalness: 0.05, roughness: 0.06, transmission: 0.55,
    transparent: true, opacity: 0.55, thickness: 0.4, ior: 1.4, side: THREE.DoubleSide
  }),
  gold: new THREE.MeshStandardMaterial({ color: '#c9a46b', roughness: 0.35, metalness: 0.9 }),
  glow: new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb457', emissiveIntensity: 0.2, roughness: 0.7 }),
  floorIn: new THREE.MeshStandardMaterial({ color: '#efe7d8', roughness: 0.6 }),
  green: new THREE.MeshStandardMaterial({ color: '#4f5c45', roughness: 0.95 }),
  trunk: new THREE.MeshStandardMaterial({ color: '#6b5b47', roughness: 0.95 })
};

const root = new THREE.Group();
scene.add(root);

function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  root.add(m);
  return m;
}

/* ---------- studio plinth ---------- */
const groundMat = new THREE.MeshStandardMaterial({ color: '#3a3a35', roughness: 1 });
const plinth = new THREE.Mesh(new THREE.BoxGeometry(190, 3, 170), groundMat);
plinth.position.y = -1.55;
plinth.receiveShadow = true;
root.add(plinth);

const edgeMat = new THREE.LineBasicMaterial({ color: '#3a3a36', transparent: true, opacity: 0.35 });
function edges(mesh, scale) {
  const eg = new THREE.EdgesGeometry(mesh.geometry);
  const line = new THREE.LineSegments(eg, edgeMat);
  line.position.copy(mesh.position);
  line.rotation.copy(mesh.rotation);
  if (scale) line.scale.copy(mesh.scale);
  root.add(line);
  return line;
}

/* paving in front */
const paving = new THREE.Mesh(new THREE.PlaneGeometry(120, 70), new THREE.MeshStandardMaterial({ color: '#4a4a44', roughness: 0.95 }));
paving.rotation.x = -Math.PI / 2;
paving.position.set(0, 0.01, 42);
root.add(paving);

/* ---------- building ---------- */
const W = 60, D = 34, H = 14;

/* interior floor + gold stage wall */
box(W - 2, 0.4, D - 2, M.floorIn, 0, 0.3, 0);
box(30, 7.2, 0.6, M.glow, 0, 4, -D / 2 + 2.2);
box(32, 8.4, 1.4, M.stone, 0, 4.2, -D / 2 + 1.2);

/* side + back walls */
edges(box(0.8, H, D, M.stone, -W / 2, H / 2, 0));
edges(box(0.8, H, D, M.stone, W / 2, H / 2, 0));
edges(box(W, H, 0.8, M.stone, 0, H / 2, -D / 2));

/* front curtain wall between the portal pylons */
edges(box(W - 20, H, 0.35, M.glass, 0, H / 2, D / 2));
for (let i = 0; i <= 8; i++) {
  const x = -(W - 20) / 2 + ((W - 20) / 8) * i;
  box(0.24, H, 0.5, M.steel, x, H / 2, D / 2 + 0.02);
}
box(W - 20, 0.35, 0.5, M.steel, 0, H - 0.18, D / 2 + 0.02);
box(W - 20, 0.45, 0.5, M.steel, 0, 0.22, D / 2 + 0.02);
box(W - 20, 0.18, 0.5, M.steel, 0, H * 0.66, D / 2 + 0.02);

/* entrance portal: two deep pylons + a deep canopy slab */
const pylonL = box(7, 17, 11, M.stone, -22, 8.5, D / 2 + 1.5); edges(pylonL);
const pylonR = box(7, 17, 11, M.stone, 22, 8.5, D / 2 + 1.5); edges(pylonR);
const canopy = box(52, 1.4, 11, M.stone, 0, 17.6, D / 2 + 1.5); edges(canopy);
box(52.2, 0.18, 11.2, M.gold, 0, 16.85, D / 2 + 1.5);
/* recessed entrance glass, warm behind */
box(26, 11, 0.4, M.glass, 0, 5.5, D / 2 - 3.2);
box(25, 9, 0.2, M.glow, 0, 5, D / 2 - 3.7);

/* roof slab + gold edge */
edges(box(W + 2, 1, D + 2, M.stoneDark, 0, H + 0.5, 0));
box(W + 2.2, 0.22, D + 2.2, M.gold, 0, H + 0.06, 0);

/* rear raised volume */
edges(box(30, 4.4, 16, M.stone, 0, H + 3.2, -6));
box(30.4, 0.3, 16.4, M.stoneDark, 0, H + 5.4, -6);

/* service wing */
edges(box(20, 8, 24, M.stone, -W / 2 - 10, 4, -4));
box(20.6, 0.6, 24.6, M.stoneDark, -W / 2 - 10, 8.3, -4);

/* steps */
for (let i = 0; i < 4; i++) {
  box(30 - i * 1.4, 0.35, 1.8, M.stone, 0, 0.18 + i * 0.35, D / 2 + 8 + i * 1.6);
}

/* signage: CRYSTAL lettering on the facade */
(function signage() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 128);
  ctx.fillStyle = '#d8b47a';
  ctx.font = '600 76px Archivo, Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '18px';
  ctx.fillText('CRYSTAL', 22, 66);
  ctx.font = '500 26px Archivo, Arial, sans-serif';
  ctx.letterSpacing = '10px';
  ctx.fillStyle = 'rgba(240,230,215,.85)';
  ctx.fillText('CONVENTION CENTRE', 26, 108);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(26, 3.25), mat);
  plane.position.set(-1, 10.4, D / 2 + 0.42);
  root.add(plane);
})();

/* ---------- palms ---------- */
function tree(x, z, s) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.BoxGeometry(2.6 * s, 0.8 * s, 2.6 * s), M.stoneDark);
  pot.position.y = 0.4 * s; pot.castShadow = true; pot.receiveShadow = true; g.add(pot);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15 * s, 7 * s, 6), M.green);
  cone.position.y = 4.2 * s; cone.castShadow = true; g.add(cone);
  g.position.set(x, 0, z);
  root.add(g);
}
[[-38, 22, 1.1], [-30, 28, 0.9], [38, 22, 1.05], [30, 30, 0.85]].forEach(p => tree(p[0], p[1], p[2]));

/* paving bands */
for (let i = -4; i <= 4; i++) {
  const band = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 78), new THREE.MeshStandardMaterial({ color: '#565650', roughness: 0.95 }));
  band.rotation.x = -Math.PI / 2;
  band.position.set(i * 7, 0.02, 44);
  root.add(band);
}

/* ---------- day / dusk ---------- */
const state = { t: 0, target: 0 };
const dayBg = new THREE.Color('#2a2b27');
const duskBg = new THREE.Color('#0b0c10');
const daySun = new THREE.Color('#fff3df');
const duskSun = new THREE.Color('#ff9d5c');
const tmp = new THREE.Color();

document.querySelectorAll('.mode').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode').forEach(b => b.classList.toggle('is-on', b === btn));
    state.target = btn.dataset.mode === 'dusk' ? 1 : 0;
  });
});

function applyState() {
  const t = state.t;
  tmp.copy(dayBg).lerp(duskBg, t);
  scene.background = t > 0.5 ? duskSky : daySky;
  scene.fog.color.copy(tmp);
  scene.fog.near = 120 - 40 * t;
  scene.fog.far = 320 - 90 * t;
  sun.color.copy(daySun).lerp(duskSun, t);
  sun.intensity = 2.6 - 2.2 * t;
  hemi.intensity = 0.55 - 0.35 * t;
  hemi.color.setStyle('#cfe0ff').lerp(new THREE.Color('#26324a'), t);
  fill.intensity = 0.5 - 0.35 * t;
  hallLightA.intensity = 26 * t + 2;
  hallLightB.intensity = 22 * t + 2;
  M.glow.emissiveIntensity = 0.15 + 1.5 * t;
  M.gold.metalness = 0.9;
  M.glass.opacity = 0.55 - 0.12 * t;
  renderer.toneMappingExposure = 0.98 - 0.16 * t;
}
applyState();

/* ---------- resize / loop ---------- */
let lastPortrait = null;
function frameCamera() {
  const w = window.innerWidth, h = window.innerHeight;
  const portrait = h > w;
  lastPortrait = portrait;
  const d = portrait ? 150 : 108;
  const y = portrait ? 46 : 30;
  const dir = new THREE.Vector3(0.62, 0.42, 0.78).normalize();
  camera.position.copy(dir.multiplyScalar(d));
  camera.position.y = y;
  controls.target.set(0, portrait ? 9 : 8, 0);
  controls.update();
}
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.fov = w < 720 ? 48 : 34;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  const portrait = h > w;
  if (lastPortrait === null || portrait !== lastPortrait) frameCamera();
}
window.addEventListener('resize', resize);
resize();

let visible = true;
document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

const clock = new THREE.Clock();
function tick() {
  requestAnimationFrame(tick);
  if (!visible) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  state.t += (state.target - state.t) * Math.min(1, dt * 2.2);
  applyState();
  controls.update();
  renderer.render(scene, camera);
}
tick();

/* first interaction stops the idle rotation */
renderer.domElement.addEventListener('pointerdown', () => { controls.autoRotate = false; });
setTimeout(() => { controls.autoRotate = false; }, 12000);
