// Reference-led asset set, original designs at real scale (metres, feet at y = 0, facing +Z):
// Starship-class lander, pad launch tower, base control tower, and NASA's Perseverance rover (real, public hardware).
import { THREE } from './lib.js?v=61';

const S = (o) => new THREE.MeshStandardMaterial(o);
let K = null;
function hexTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#17181a'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#2b2d31'; g.lineWidth = 2; const r = 14, h = r * Math.sqrt(3);
  for (let y = -1; y < 12; y++) for (let x = -1; x < 12; x++) { const cx = x * r * 1.5, cy = y * h + (x % 2 ? h / 2 : 0); g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function mk() {
  if (K) return K; const hx = hexTex(); hx.repeat.set(6, 10);
  return (K = { steel: S({ color: 0xc9ccd0, metalness: 0.45, roughness: 0.35 }), tile: S({ color: 0xffffff, map: hx, metalness: 0.1, roughness: 0.85 }), dark: S({ color: 0x232528, metalness: 0.6, roughness: 0.5 }),
    grey: S({ color: 0x9a9fa5, metalness: 0.4, roughness: 0.45 }), white: S({ color: 0xdedbd4, metalness: 0.2, roughness: 0.55 }), conc: S({ color: 0x8a7a6c, roughness: 0.95 }), red: S({ color: 0x9a463c, roughness: 0.6 }),
    haz: S({ color: 0xd8a032, roughness: 0.6 }), glass: new THREE.MeshPhysicalMaterial({ color: 0x0e1820, roughness: 0.06, metalness: 0.3, clearcoat: 1 }), lit: new THREE.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false }),
    gold: S({ color: 0xc89a3a, metalness: 1, roughness: 0.3 }), blue: S({ color: 0x3d5f82, roughness: 0.5 }), sol: S({ color: 0x14244a, metalness: 0.5, roughness: 0.25 }) });
}
const add = (p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const beam = (p, a, b, t, mat) => { const d = b.clone().sub(a), o = add(p, new THREE.BoxGeometry(t, t, d.length()), mat); o.position.copy(a).addScaledVector(d, 0.5); o.lookAt(b); return o; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Starship-class lander: 9 m stainless hull, ring bands, hex heat shield on the windward (-Z) side, 2 fore + 2 aft flaps, 6 legs, 3 sea-level + 3 vacuum engines.
export function lander() {
  const m = mk(), g = new THREE.Group(), R = 4.5, B0 = 3.2, B1 = 41;
  add(g, new THREE.CylinderGeometry(R, R, B1 - B0, 56, 1, true, -Math.PI / 2, Math.PI), m.steel, 0, (B0 + B1) / 2, 0).material.side = THREE.DoubleSide;
  add(g, new THREE.CylinderGeometry(R * 1.004, R * 1.004, B1 - B0, 56, 1, true, Math.PI / 2, Math.PI), m.tile, 0, (B0 + B1) / 2, 0);
  const prof = [[R, 0], [R * 0.98, 2], [R * 0.9, 4], [R * 0.72, 6.2], [R * 0.45, 8], [0.6, 9.2], [0.01, 9.4]].map(([r, y]) => new THREE.Vector2(r, y));
  add(g, new THREE.LatheGeometry(prof, 48, -Math.PI / 2, Math.PI), m.steel, 0, B1, 0); add(g, new THREE.LatheGeometry(prof.map((v) => v.clone().multiplyScalar(1.004)), 48, Math.PI / 2, Math.PI), m.tile, 0, B1, 0);
  for (let y = B0 + 1.8; y < B1; y += 1.8) add(g, new THREE.TorusGeometry(R + 0.02, 0.03, 4, 64), m.grey, 0, y, 0, Math.PI / 2);
  add(g, new THREE.CylinderGeometry(R, R * 0.92, 1.2, 56), m.grey, 0, B0 - 0.6, 0);
  for (const s of [-1, 1]) {
    const af = add(g, new THREE.BoxGeometry(0.35, 12, 4.4), m.tile, s * (R + 0.2), B0 + 7, -1.4, 0, 0, s * 0.05); add(g, new THREE.BoxGeometry(0.4, 1.4, 1.2), m.grey, s * (R + 0.05), B0 + 12.5, -1.6);
    add(g, new THREE.BoxGeometry(0.3, 5.5, 2.6), m.tile, s * (R * 0.82 + 0.2), B1 + 2.8, -1.2, 0, 0, s * 0.22); add(g, new THREE.BoxGeometry(0.4, 1, 1), m.grey, s * (R * 0.8), B1 + 5, -1.3);
  }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6, cx = Math.cos(a), cz = Math.sin(a);
    beam(g, V(cx * R * 0.95, B0 + 3.2, cz * R * 0.95), V(cx * 7.2, 0.4, cz * 7.2), 0.5, m.grey); beam(g, V(cx * R * 0.9, B0 - 0.6, cz * R * 0.9), V(cx * 7.0, 0.5, cz * 7.0), 0.3, m.dark);
    add(g, new THREE.CylinderGeometry(0.9, 1.1, 0.4, 16), m.dark, cx * 7.25, 0.2, cz * 7.25); }
  const bell = (r, len, x, z) => { add(g, new THREE.CylinderGeometry(r * 0.35, r, len, 24, 1, true), m.dark, x, B0 - 1.2 - len / 2, z).material.side = THREE.DoubleSide; add(g, new THREE.CylinderGeometry(r * 0.38, r * 0.38, 0.6, 16), m.grey, x, B0 - 1.0, z); };
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; bell(0.65, 1.6, Math.cos(a) * 1.0, Math.sin(a) * 1.0); bell(1.15, 2.0, Math.cos(a + Math.PI / 3) * 3.0, Math.sin(a + Math.PI / 3) * 3.0); }
  add(g, new THREE.BoxGeometry(3.2, 2.6, 0.12), m.dark, 0, B1 - 4, R - 0.02); for (let i = 0; i < 5; i++) add(g, new THREE.BoxGeometry(0.5, 0.4, 0.1), m.lit, -1.6 + i * 0.8, B1 + 1.5, R * 0.94);
  add(g, new THREE.BoxGeometry(1.2, 2.2, 0.1), m.dark, 2.4, 6.5, R * 0.86, 0, 0.55, 0);
  return g;
}
// Pad service tower: 64 m lattice, crew access arm at 40 m, propellant arm at 22 m, jib crane on top, elevator.
export function launchTower() {
  const m = mk(), g = new THREE.Group(), H = 64, W = 9, X = -14;
  add(g, new THREE.BoxGeometry(16, 1.2, 16), m.conc, X, 0.6, 0);
  const cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [X + a * W / 2, b * W / 2]);
  for (const [x, z] of cs) add(g, new THREE.BoxGeometry(0.6, H, 0.6), m.grey, x, H / 2 + 1.2, z);
  const xb = []; for (let y = 1.2; y < H; y += 4) for (let s = 0; s < 4; s++) { const [x0, z0] = cs[s], [x1, z1] = cs[(s + 1) % 4]; xb.push([V(x0, y, z0), V(x1, y + 4, z1)], [V(x1, y, z1), V(x0, y + 4, z0)], [V(x0, y + 4, z0), V(x1, y + 4, z1)]); }
  for (const [a, b] of xb) beam(g, a, b, 0.22, m.grey);
  for (const y of [22, 40, 52]) add(g, new THREE.BoxGeometry(W + 1.4, 0.3, W + 1.4), m.dark, X, y, 0);
  const car = add(g, new THREE.BoxGeometry(2.4, 3, 2.4), m.haz, X - 1.6, 30, -1.6);
  const crew = new THREE.Group(); crew.position.set(X + W / 2, 40, 0); g.add(crew); add(crew, new THREE.BoxGeometry(9, 2.8, 2.6), m.white, 4.5, 1.4, 0); add(crew, new THREE.BoxGeometry(9, 0.25, 0.1), m.haz, 4.5, 2.9, 1.32); add(crew, new THREE.BoxGeometry(1.6, 3, 3.2), m.dark, 9.2, 1.5, 0);
  const prop = new THREE.Group(); prop.position.set(X + W / 2, 22, 2); g.add(prop); beam(prop, V(0, 0, 0), V(8.6, 0, 0), 0.9, m.grey); for (const z of [-0.5, 0.5]) add(prop, new THREE.CylinderGeometry(0.22, 0.22, 8.4, 10), m.white, 4.3, -0.7, z, 0, 0, Math.PI / 2); add(prop, new THREE.BoxGeometry(1.4, 2, 1.8), m.red, 8.8, -0.6, 0);
  add(g, new THREE.BoxGeometry(2.6, 2.6, 2.6), m.dark, X, H + 2.5, 0); const jib = add(g, new THREE.BoxGeometry(26, 1.0, 1.0), m.haz, X + 8, H + 4.2, 0); add(g, new THREE.BoxGeometry(6, 1.6, 1.6), m.conc, X - 7, H + 4.2, 0);
  add(g, new THREE.CylinderGeometry(0.05, 0.05, 14, 4), m.dark, X + 19, H - 3, 0); add(g, new THREE.BoxGeometry(1.2, 0.6, 1.2), m.haz, X + 19, H - 10.2, 0);
  for (const y of [H + 5.2]) add(g, new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false }), X, y, 0);
  for (const z of [-1.4, 1.4]) add(g, new THREE.CylinderGeometry(0.35, 0.35, 22, 10), m.white, X + 2, 0.9, z + 12, Math.PI / 2);
  add(g, new THREE.CylinderGeometry(10, 10.4, 0.8, 40), m.conc, 6, 0.4, 0); add(g, new THREE.TorusGeometry(7.4, 0.25, 6, 48), m.haz, 6, 0.85, 0, Math.PI / 2);
  return g;
}
// Base control tower: pressurised ops cab on a 22 m pylon, elevator shaft, cable trays, air plant, power module, radar and comms mast.
export function controlTower() {
  const m = mk(), g = new THREE.Group();
  add(g, new THREE.BoxGeometry(9, 1.2, 9), m.conc, 0, 0.6, 0);
  for (const [x, z] of [[2.2, 2.2], [-2.2, 2.2], [-2.2, -2.2], [2.2, -2.2]]) add(g, new THREE.BoxGeometry(0.9, 22, 0.9), m.grey, x, 12.2, z);
  add(g, new THREE.CylinderGeometry(1.3, 1.3, 22, 20, 1, true), m.glass, 0, 12.2, 0); add(g, new THREE.BoxGeometry(1.6, 2.4, 1.6), m.haz, 0, 9, 0);
  for (const [x, c] of [[1.6, m.red], [1.9, m.blue]]) add(g, new THREE.BoxGeometry(0.25, 22, 0.25), c, x, 12.2, 0.6);
  add(g, new THREE.BoxGeometry(4.4, 3.4, 3.6), m.white, 3.6, 7, 0); for (let i = 0; i < 4; i++) add(g, new THREE.BoxGeometry(0.1, 2.6, 0.4), m.dark, 5.82, 7, -1.2 + i * 0.8);
  const pw = add(g, new THREE.CylinderGeometry(1.5, 1.5, 4.2, 24), m.white, -3.6, 14, 0, 0, 0, Math.PI / 2); add(g, new THREE.CylinderGeometry(1.2, 1.2, 4.4, 24), m.gold, -3.6, 14, 0, 0, 0, Math.PI / 2);
  add(g, new THREE.BoxGeometry(11, 0.5, 9), m.dark, 0, 23.4, 0);
  const cab = add(g, new THREE.BoxGeometry(10, 3.6, 8), m.white, 0, 25.6, 0); add(g, new THREE.BoxGeometry(10.4, 0.4, 8.4), m.red, 0, 27.6, 0);
  for (const [w, x, z, ry] of [[9.6, 0, 4.15, 0], [9.6, 0, -4.15, Math.PI], [7.6, 5.15, 0, Math.PI / 2], [7.6, -5.15, 0, -Math.PI / 2]]) { const p = add(g, new THREE.BoxGeometry(w, 1.6, 0.12), m.glass, x, 26, z, 0, ry, 0); p.rotateX(-0.28); }
  add(g, new THREE.BoxGeometry(8, 1.6, 6), m.white, 0, 28.6, 0);
  const rad = new THREE.Group(); rad.position.set(2.4, 30, 0); g.add(rad); add(rad, new THREE.CylinderGeometry(0.3, 0.3, 1.4, 10), m.grey, 0, 0.3, 0); add(rad, new THREE.BoxGeometry(3.2, 1.6, 0.25), m.grey, 0, 1.4, 0, -0.25);
  add(g, new THREE.CylinderGeometry(0.12, 0.16, 9, 8), m.grey, -2.6, 33.4, 1.5); add(g, new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false }), -2.6, 38, 1.5);
  const dish = add(g, new THREE.SphereGeometry(1.2, 18, 8, 0, Math.PI * 2, 0, 0.9), m.white, -2.4, 30.4, -1.8, 0.9); dish.material = m.white.clone(); dish.material.side = THREE.DoubleSide;
  for (const [y, c] of [[24.2, 0xff3a2a], [24.9, 0xffc23a], [25.6, 0x3aff6a]]) add(g, new THREE.BoxGeometry(0.4, 0.4, 0.3), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), 5.3, y, 3.6);
  for (let i = 0; i < 6; i++) add(g, new THREE.BoxGeometry(1.0, 0.6, 0.1), m.lit, -3.8 + i * 1.5, 28.6, 3.02);
  g.userData.update = (t) => { rad.rotation.y = t * 1.2; };
  return g;
}
// NASA Perseverance at true scale: 3 m long, 2.7 m wide, 2.2 m to the mast top, 52.5 cm wheels on a rocker-bogie, MMRTG at the back, 2.1 m arm.
export function percy() {
  const m = mk(), g = new THREE.Group(), wr = 0.2625;
  add(g, new THREE.BoxGeometry(1.9, 0.62, 2.1), m.white, 0, 0.95, 0); add(g, new THREE.BoxGeometry(1.95, 0.06, 2.15), m.gold, 0, 1.28, 0);
  add(g, new THREE.BoxGeometry(1.2, 0.2, 0.6), m.dark, 0, 0.6, 0.2);
  for (const s of [-1, 1]) {
    const rk = new THREE.Group(); rk.position.set(s * 1.05, 0.95, 0); g.add(rk);
    beam(rk, V(0, 0, 0), V(0, -0.55, 1.05), 0.08, m.grey); beam(rk, V(0, 0, 0), V(0, -0.35, -0.5), 0.08, m.grey); beam(rk, V(0, -0.35, -0.5), V(0, -0.65, -0.2), 0.07, m.grey); beam(rk, V(0, -0.35, -0.5), V(0, -0.65, -1.05), 0.07, m.grey);
    for (const z of [1.05, -0.2, -1.05]) { const w = add(g, new THREE.CylinderGeometry(wr, wr, 0.4, 24), m.grey, s * 1.18, wr, z, 0, 0, Math.PI / 2); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; add(w, new THREE.BoxGeometry(0.42, 0.02, 0.05), m.dark, 0, Math.cos(a) * wr, Math.sin(a) * wr, a); } }
  }
  add(g, new THREE.BoxGeometry(1.8, 0.05, 0.05), m.grey, 0, 1.36, -0.3);
  const mast = add(g, new THREE.BoxGeometry(0.12, 0.9, 0.12), m.white, 0.62, 1.75, 0.85); add(g, new THREE.BoxGeometry(0.42, 0.24, 0.3), m.white, 0.62, 2.2, 0.9); add(g, new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), m.glass, 0.62, 2.22, 1.06, Math.PI / 2);
  for (const x of [0.5, 0.74]) add(g, new THREE.CylinderGeometry(0.04, 0.04, 0.06, 10), m.glass, x, 2.16, 1.06, Math.PI / 2);
  const rtg = add(g, new THREE.CylinderGeometry(0.32, 0.32, 0.66, 16), m.dark, 0, 1.25, -1.35, 0.55); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const fn = add(g, new THREE.BoxGeometry(0.02, 0.62, 0.22), m.dark, Math.cos(a) * 0.38, 1.25 + Math.sin(a) * 0.38 * 0.84, -1.35 + Math.sin(a) * 0.2); fn.rotation.set(0.55, 0, a); }
  const hga = add(g, new THREE.CylinderGeometry(0.3, 0.3, 0.04, 6), m.dark, -0.55, 1.5, -0.55, 0.3, 0, 0.2); add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.2, 6), m.grey, -0.55, 1.38, -0.55);
  add(g, new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8), m.white, -0.7, 1.45, 0.4);
  const arm = new THREE.Group(); arm.position.set(-0.45, 1.0, 1.1); g.add(arm); beam(arm, V(0, 0, 0), V(0.3, 0.1, 0.55), 0.09, m.white); beam(arm, V(0.3, 0.1, 0.55), V(0.95, 0.05, 0.25), 0.08, m.white);
  add(arm, new THREE.BoxGeometry(0.34, 0.3, 0.34), m.grey, 0.95, -0.12, 0.3); add(arm, new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8), m.dark, 0.95, -0.38, 0.3);
  return g;
}

// PRIF44 rifle with an under-slung GASHR tube, bullpup. Gun space: +Z forward, origin at the shoulder line; grips at (0,-0.08,-0.05) and (0,-0.07,0.17).
// Built from extruded side profiles (bevelled), so the stock, grip, foregrip and magazine read as moulded parts, not boxes.
export function buildRifle(accent = 0x5980a6) {
  const g = new THREE.Group();
  const w = S({ color: 0xcfcdc6, roughness: 0.55, metalness: 0 }), d = S({ color: 0x2a2c2f, roughness: 0.62, metalness: 0.05 }), bk = S({ color: 0x1c1d20, roughness: 0.42, metalness: 0.7 });
  const st = S({ color: 0x8d9399, roughness: 0.36, metalness: 1 }), rub = S({ color: 0x18191b, roughness: 0.9 }), ac = S({ color: accent, roughness: 0.5 });
  const cy = new THREE.MeshBasicMaterial({ color: 0x5fe0ff, toneMapped: false }), lens = new THREE.MeshPhysicalMaterial({ color: 0x0b1a22, roughness: 0.05, metalness: 0.2, clearcoat: 1 });
  const prof = (pts, depth, bev, mat, x = 0) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const p = pts[i]; p.length === 4 ? s.quadraticCurveTo(p[0], p[1], p[2], p[3]) : s.lineTo(p[0], p[1]); }
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 2, curveSegments: 8 });
    geo.rotateY(-Math.PI / 2); geo.translate(depth / 2 + x, 0, 0); const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const cyl = (r, h, m, x, y, z, seg = 18, r2 = r) => add(g, new THREE.CylinderGeometry(r, r2, h, seg), m, x, y, z, Math.PI / 2);
  const box = (W, H, D, m, x, y, z, rx = 0) => add(g, new THREE.BoxGeometry(W, H, D), m, x, y, z, rx);
  // body: stock, receiver and handguard in one moulded shell
  prof([[-0.455, -0.07], [-0.462, 0.05], [-0.455, 0.062, -0.44, 0.066], [-0.3, 0.072], [-0.12, 0.082], [0.3, 0.078], [0.345, 0.075, 0.362, 0.055], [0.372, -0.012],
    [0.37, -0.03, 0.35, -0.034], [0.1, -0.036], [0.03, -0.048], [-0.12, -0.05], [-0.2, -0.05], [-0.36, -0.058], [-0.42, -0.074, -0.44, -0.075]], 0.058, 0.007, w);
  // side panels: darker inset on the stock, accent stripe
  for (const s of [-1, 1]) {
    prof([[-0.41, -0.045], [-0.41, 0.035], [-0.24, 0.045], [-0.2, -0.03]], 0.004, 0, d, s * 0.033);
    prof([[-0.18, 0.05], [0.04, 0.058], [0.04, 0.046], [-0.18, 0.038]], 0.004, 0, ac, s * 0.033);
    for (let i = 0; i < 4; i++) box(0.006, 0.018, 0.034, bk, s * 0.033, 0.02, 0.17 + i * 0.045);
  }
  box(0.004, 0.026, 0.07, bk, 0.034, 0.03, -0.16); // ejection port
  prof([[-0.468, -0.07], [-0.476, 0.052], [-0.462, 0.052], [-0.455, -0.07]], 0.066, 0.004, rub); // butt pad
  // pistol grip, trigger and guard
  prof([[-0.012, -0.036], [-0.03, -0.09, -0.045, -0.158], [-0.062, -0.166, -0.082, -0.156], [-0.072, -0.1], [-0.064, -0.036]], 0.032, 0.005, d);
  for (let i = 0; i < 3; i++) box(0.036, 0.004, 0.012, bk, 0, -0.07 - i * 0.026, -0.02 - i * 0.008);
  const tg = add(g, new THREE.TorusGeometry(0.03, 0.005, 6, 16, Math.PI), bk, 0, -0.05, 0.022, 0, Math.PI / 2); tg.rotation.set(Math.PI, Math.PI / 2, 0);
  box(0.008, 0.03, 0.008, st, 0, -0.058, 0.012, -0.3);
  // foregrip
  prof([[0.15, -0.035], [0.152, -0.1], [0.16, -0.116, 0.178, -0.114], [0.19, -0.1], [0.192, -0.035]], 0.028, 0.004, d);
  for (let i = 0; i < 3; i++) box(0.034, 0.003, 0.034, rub, 0, -0.058 - i * 0.017, 0.171);
  // curved magazine behind the grip, with the round-count strip
  prof([[-0.3, -0.05], [-0.2, -0.05], [-0.205, -0.12, -0.235, -0.2], [-0.315, -0.215], [-0.3, -0.13, -0.3, -0.05]], 0.034, 0.004, bk);
  prof([[-0.214, -0.075], [-0.208, -0.075], [-0.214, -0.13, -0.236, -0.188], [-0.243, -0.186], [-0.22, -0.13, -0.214, -0.075]], 0.002, 0, cy, 0.0185);
  box(0.04, 0.012, 0.11, bk, 0, -0.218, -0.27, -0.12);
  // barrel and muzzle brake
  cyl(0.013, 0.21, st, 0, 0.026, 0.46); cyl(0.021, 0.07, bk, 0, 0.026, 0.59);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(0.004, 0.012, 0.01, rub, s * 0.02, 0.026, 0.572 + i * 0.018);
  add(g, new THREE.CircleGeometry(0.009, 12), rub, 0, 0.026, 0.626);
  // GASHR tube with breech drum and canister window
  cyl(0.028, 0.27, d, 0, -0.06, 0.37, 20); cyl(0.032, 0.03, ac, 0, -0.06, 0.25, 20); cyl(0.034, 0.024, bk, 0, -0.06, 0.505, 20);
  add(g, new THREE.CircleGeometry(0.022, 16), rub, 0, -0.06, 0.518);
  const dr = cyl(0.042, 0.05, st, -0.05, -0.06, 0.25, 24); dr.rotation.set(0, 0, Math.PI / 2);
  const band = cyl(0.0435, 0.01, cy, -0.05, -0.06, 0.25, 24); band.rotation.set(0, 0, Math.PI / 2);
  // top rail with teeth, optic on two mounts
  box(0.026, 0.01, 0.4, bk, 0, 0.088, 0.09);
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.006, 0.008), bk, 18); const M4 = new THREE.Matrix4();
  for (let i = 0; i < 18; i++) { M4.makeTranslation(0, 0.096, -0.1 + i * 0.022); teeth.setMatrixAt(i, M4); } teeth.castShadow = true; g.add(teeth);
  for (const z of [-0.04, 0.07]) box(0.03, 0.022, 0.018, bk, 0, 0.11, z);
  cyl(0.024, 0.16, bk, 0, 0.138, 0.015, 20); cyl(0.03, 0.04, bk, 0, 0.138, 0.11, 20, 0.024); cyl(0.027, 0.03, rub, 0, 0.138, -0.075, 20);
  add(g, new THREE.CircleGeometry(0.026, 18), lens, 0, 0.138, 0.131); const rl = add(g, new THREE.CircleGeometry(0.016, 18), lens, 0, 0.138, -0.091); rl.rotation.y = Math.PI;
  box(0.012, 0.016, 0.03, bk, 0.026, 0.14, 0.02); add(g, new THREE.CircleGeometry(0.003, 8), cy, 0.0325, 0.144, 0.02).rotation.y = Math.PI / 2;
  // charging handle, sling loops
  box(0.05, 0.008, 0.014, st, 0, 0.066, 0.3);
  for (const z of [-0.43, 0.33]) { const t = add(g, new THREE.TorusGeometry(0.012, 0.003, 5, 12), st, 0.034, z < 0 ? -0.06 : 0.0, z); t.rotation.y = Math.PI / 2; }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData = { rg: new THREE.Vector3(0, -0.08, -0.05), lg: new THREE.Vector3(0, -0.07, 0.17) };
  return g;
}

// Thermal lance: the pilot's hatch cutter and melee blade. Dark graphite frame, three methalox micro-cells in side windows,
// a spoked emitter ring at the blade root, and a ceramic blade heated from orange at the spine to yellow-white at the edge.
// Gun space: +Z along the blade, grip centred at z = -0.27.
export function buildCutter() {
  const g = new THREE.Group(), fr = S({ color: 0x1f2023, roughness: 0.5, metalness: 0.5 }), pl = S({ color: 0xcfcdc6, roughness: 0.58 }), st = S({ color: 0x8d9399, roughness: 0.36, metalness: 1 });
  const rub = S({ color: 0x18191b, roughness: 0.9 }), hz = S({ color: 0xd8742a, roughness: 0.6 }), cell = new THREE.MeshBasicMaterial({ color: 0xffa040, toneMapped: false }), core = new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false });
  const prof = (pts, depth, bev, mat, x = 0) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 2 }); geo.rotateY(-Math.PI / 2); geo.translate(depth / 2 + x, 0, 0);
    const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const box = (W, H, D, m, x, y, z) => add(g, new THREE.BoxGeometry(W, H, D), m, x, y, z);
  // blade: vertex colours run hot at the edge and the tip
  const bl = prof([[0.16, 0.034], [0.7, 0.034], [0.8, -0.006], [0.74, -0.046], [0.16, -0.046]], 0.008, 0.003, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  { const p = bl.geometry.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(0xff4a10), B = new THREE.Color(0xffe6a0), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const e = THREE.MathUtils.clamp((0.034 - p.getY(i)) / 0.08 + Math.max(0, p.getZ(i) - 0.6) * 2.2, 0, 1); t.copy(A).lerp(B, e); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
    bl.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  // spine with heat-sink teeth along the back edge
  prof([[0.15, 0.03], [0.66, 0.03], [0.62, 0.05], [0.15, 0.054]], 0.016, 0.002, fr);
  for (let i = 0; i < 11; i++) box(0.018, 0.012, 0.016, fr, 0, 0.06, 0.18 + i * 0.042);
  for (let i = 0; i < 4; i++) add(g, new THREE.CylinderGeometry(0.004, 0.004, 0.02, 8), st, 0, 0.042, 0.2 + i * 0.12).rotation.z = Math.PI / 2;
  // emitter ring at the blade root
  const ring = add(g, new THREE.TorusGeometry(0.046, 0.011, 10, 32), fr, 0.0, -0.004, 0.135); ring.rotation.y = Math.PI / 2;
  const disc = add(g, new THREE.CircleGeometry(0.036, 24), core, 0.021, -0.004, 0.135); disc.rotation.y = Math.PI / 2;
  const d2 = add(g, new THREE.CircleGeometry(0.036, 24), core, -0.021, -0.004, 0.135); d2.rotation.y = -Math.PI / 2;
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, sp = box(0.004, 0.006, 0.03, fr, sx * 0.023, -0.004 + Math.sin(a) * 0.017, 0.135 + Math.cos(a) * 0.017); sp.rotation.x = -a; }
  // body: graphite frame, stepped side plates, vents, cell windows
  prof([[-0.2, 0.03], [0.0, 0.04], [0.1, 0.062], [0.15, 0.062], [0.15, -0.054], [0.09, -0.064], [-0.02, -0.042], [-0.2, -0.036]], 0.034, 0.004, fr);
  for (const sx of [-1, 1]) {
    prof([[-0.17, 0.026], [-0.02, 0.034], [0.06, 0.05], [0.1, 0.05], [0.1, 0.016], [-0.05, 0.012], [-0.17, 0.008]], 0.003, 0, pl, sx * 0.0185);
    prof([[-0.17, -0.016], [-0.04, -0.02], [0.04, -0.044], [0.11, -0.044], [0.11, -0.05], [0.02, -0.052], [-0.06, -0.03], [-0.17, -0.028]], 0.003, 0, hz, sx * 0.0185);
    for (let i = 0; i < 3; i++) { const z = -0.13 + i * 0.045; box(0.004, 0.022, 0.03, rub, sx * 0.019, -0.004, z); const cc = add(g, new THREE.CylinderGeometry(0.008, 0.008, 0.042, 10), cell, 0, -0.004, z); cc.rotation.z = Math.PI / 2; }
    for (let i = 0; i < 4; i++) box(0.004, 0.003, 0.018, core, sx * 0.019, 0.04 + i * 0.006, 0.12);
  }
  // guard, grip with ridges, pommel
  prof([[-0.215, 0.05], [-0.2, 0.05], [-0.2, -0.052], [-0.215, -0.052]], 0.05, 0.003, fr);
  add(g, new THREE.CylinderGeometry(0.019, 0.017, 0.13, 16), rub, 0, -0.002, -0.28).rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) add(g, new THREE.TorusGeometry(0.019, 0.003, 5, 16), fr, 0, -0.002, -0.33 + i * 0.024);
  add(g, new THREE.CylinderGeometry(0.023, 0.02, 0.03, 16), st, 0, -0.002, -0.36).rotation.x = Math.PI / 2;
  add(g, new THREE.TorusGeometry(0.009, 0.0025, 5, 12), st, 0, -0.002, -0.38);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData = { rg: new THREE.Vector3(0, -0.002, -0.27) };
  return g;
}
