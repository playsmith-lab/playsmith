import * as THREE from 'three';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030810, 0.024);
const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 13, 20);
camera.lookAt(0, 0, 0);

const amb = new THREE.AmbientLight(0x6fcfff, 0.55);
scene.add(amb);
const key = new THREE.PointLight(0x66e7ff, 90, 60);
key.position.set(0, 16, 8);
scene.add(key);
const pink = new THREE.PointLight(0xff5ecb, 70, 50);
pink.position.set(-14, 8, -10);
scene.add(pink);
const warm = new THREE.PointLight(0xffd166, 40, 35);
warm.position.set(12, 5, -12);
scene.add(warm);

const grid = new THREE.GridHelper(44, 44, 0x2bb7d8, 0x0b3348);
grid.position.y = 0.01;
grid.material.transparent = true;
grid.material.opacity = 0.45;
scene.add(grid);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(15, 64),
  new THREE.MeshStandardMaterial({ color: 0x06111d, metalness: 0.4, roughness: 0.68 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const core = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.7, 1),
  new THREE.MeshStandardMaterial({ color: 0x8ff4ff, emissive: 0x0d6f8c, emissiveIntensity: 1.4, metalness: 0.55, roughness: 0.22 })
);
core.position.y = 2.2;
scene.add(core);

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(2.8, 0.08, 12, 80),
  new THREE.MeshBasicMaterial({ color: 0x66e7ff })
);
ring.position.y = 2.2;
ring.rotation.x = Math.PI / 2;
scene.add(ring);

const ring2 = new THREE.Mesh(
  new THREE.TorusGeometry(3.8, 0.045, 10, 96),
  new THREE.MeshBasicMaterial({ color: 0xff5ecb })
);
ring2.position.y = 2.2;
ring2.rotation.x = Math.PI / 2.5;
scene.add(ring2);

const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0b2233, emissive: 0x073a4d, emissiveIntensity: 0.7, metalness: 0.5, roughness: 0.4 });
const capMat = new THREE.MeshBasicMaterial({ color: 0x66e7ff, transparent: true });
const caps = [];
for (let i = 0; i < 18; i += 1) {
  const a = (i / 18) * Math.PI * 2;
  const r = 11.5;
  const h = 1.2 + (i % 4) * 0.45;
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, h, 0.6), pillarMat);
  p.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
  p.rotation.y = -a;
  scene.add(p);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.66), capMat);
  cap.position.set(p.position.x, h + 0.06, p.position.z);
  scene.add(cap);
  caps.push(cap);
}

const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(600 * 3);
for (let i = 0; i < 600; i += 1) {
  starPos[i * 3] = (Math.random() - 0.5) * 90;
  starPos[i * 3 + 1] = 4 + Math.random() * 34;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x9feaff, size: 0.08, transparent: true, opacity: 0.7 })));

let t = 0;
window.__SMOKE__ = { ok: true, engine: 'three', version: THREE.REVISION, frames: 0 };
function animate() {
  t += 0.016;
  core.rotation.y += 0.012;
  core.rotation.x = Math.sin(t * 0.7) * 0.25;
  ring.rotation.z += 0.01;
  ring2.rotation.y += 0.008;
  ring2.rotation.z -= 0.005;
  camera.position.x = Math.sin(t * 0.18) * 1.2;
  camera.position.y = 13 + Math.sin(t * 0.25) * 0.6;
  camera.lookAt(0, 1.2, 0);
  for (let i = 0; i < caps.length; i += 1) caps[i].material.opacity = 0.65 + Math.sin(t * 2 + i) * 0.35;
  renderer.render(scene, camera);
  window.__SMOKE__.frames += 1;
}
renderer.setAnimationLoop(animate);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});
