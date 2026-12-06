// Founder City: the Starfall capital at Arcadia Planitia. Original design; the user's aerial reference set the layout only.
// Four habitat blocks (octagonal domes ringed by pressurised tubes) around a plaza and spiral-ramp towers; farm domes and
// greenhouse vaults east; vaulted factory halls and a propellant tank farm west; a solar field north; a launch field with
// standing landers south. Local frame: metres, +Z toward the launch field. Repeated parts are instanced.
import { THREE, rng } from './lib.js?v=61';
import { lander } from './kit2.js?v=61';

const S = (o) => new THREE.MeshStandardMaterial(o);
let MT = null;
const mats = () => MT || (MT = {
  shell: S({ color: 0xd4cfc5, roughness: 0.64 }), shellD: S({ color: 0xc9c3b8, roughness: 0.7, side: THREE.DoubleSide }),
  frame: S({ color: 0x55585c, metalness: 0.7, roughness: 0.45 }), dark: S({ color: 0x2b2d30, metalness: 0.4, roughness: 0.6 }),
  road: S({ color: 0x3a2e28, roughness: 0.97 }), pad: S({ color: 0x6b625a, roughness: 0.92 }),
  win: S({ color: 0x1d1a16, emissive: 0xffc27a, emissiveIntensity: 0.15, roughness: 0.4 }), winOff: S({ color: 0x1b1d20, emissive: 0x6a7a8a, emissiveIntensity: 0.04, roughness: 0.25, metalness: 0.4 }),
  lamp: S({ color: 0x2a2620, emissive: 0xffd6a0, emissiveIntensity: 0.1 }),
  geo: S({ color: 0x6f9a56, emissive: 0x2c5a1e, emissiveIntensity: 0.25, roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.82, flatShading: true }),
  glassG: S({ color: 0x9fb89a, emissive: 0x2c5a1e, emissiveIntensity: 0.2, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
  crop: S({ color: 0x4d7a30, emissive: 0x1d3a10, emissiveIntensity: 0.3, roughness: 0.85 }),
  tank: S({ color: 0xc6c9cc, metalness: 0.6, roughness: 0.32 }), sol: S({ color: 0x172440, metalness: 0.6, roughness: 0.22 }),
  hz: S({ color: 0xc2802c, roughness: 0.6 }), edge: new THREE.LineBasicMaterial({ color: 0x24301e }),
});

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _d = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
class Batch {
  constructor(geo, mat, shadow = true) { this.geo = geo; this.mat = mat; this.sh = shadow; this.list = []; }
  add(x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, ord = 'XYZ') { _q.setFromEuler(_e.set(rx, ry, rz, ord)); this.list.push(_m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz)).clone()); }
  span(a, b, r) { _d.subVectors(b, a); const L = _d.length(); _q.setFromUnitVectors(UP, _d.normalize()); this.list.push(_m.compose(_p.addVectors(a, b).multiplyScalar(0.5), _q, _s.set(r, L, r)).clone()); }
  mesh() {
    if (!this.list.length) return null;
    const im = new THREE.InstancedMesh(this.geo, this.mat, this.list.length); this.list.forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = this.sh; im.receiveShadow = true; im.computeBoundingSphere(); return im;
  }
}
// Half cylinder lying along X, arc up; half disc facing +X to close its ends.
const vaultGeo = () => { const g = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true, Math.PI, Math.PI); g.rotateZ(-Math.PI / 2); return g; };
const halfDisc = () => { const g = new THREE.CircleGeometry(1, 20, 0, Math.PI); g.rotateY(Math.PI / 2); return g; };

export function buildCity(H, o = {}) {
  const m = mats(), g = new THREE.Group(), R = rng(o.seed || 41), cols = [];
  const cx = o.x || 0, cz = o.z || 0, yaw = o.yaw || 0, co = Math.cos(yaw), si = Math.sin(yaw);
  g.position.set(cx, 0, cz); g.rotation.y = yaw;
  const W = (x, z) => [cx + x * co + z * si, cz - x * si + z * co];
  const gy = (x, z) => H(...W(x, z)), low = (pts) => Math.min(...pts.map(([x, z]) => gy(x, z)));
  const col = (x, z, r) => { const [wx, wz] = W(x, z); cols.push({ x: wx, z: wz, r }); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const B = {}, bt = (k, geo, mat, sh) => (B[k] = new Batch(geo, mat, sh));
  bt('plinth', new THREE.CylinderGeometry(1.08, 1.16, 1, 8), m.dark); bt('drum', new THREE.CylinderGeometry(1, 1, 1, 8), m.shell);
  bt('dome', new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), m.shell); bt('band', new THREE.CylinderGeometry(1.012, 1.012, 1, 8, 1, true), m.win, false);
  bt('tube', new THREE.CylinderGeometry(1, 1, 1, 12, 1, true), m.shell); bt('rib', new THREE.TorusGeometry(1, 0.07, 4, 14), m.frame, false);
  bt('box', new THREE.BoxGeometry(1, 1, 1), m.frame); bt('door', new THREE.BoxGeometry(1, 1, 1), m.dark, false);
  bt('road', new THREE.BoxGeometry(1, 1, 1), m.road, false); bt('pad', new THREE.CylinderGeometry(1, 1.04, 1, 28), m.pad, false);
  bt('core', new THREE.CylinderGeometry(1, 1, 1, 14), m.shell); bt('floor', new THREE.CylinderGeometry(1.015, 1.015, 1, 14, 1, true), m.win, false); B.floorOff = new Batch(B.floor.geo, m.winOff, false);
  bt('crown', new THREE.CylinderGeometry(0.72, 1.06, 1, 14), m.frame); bt('hz', new THREE.CylinderGeometry(1.02, 1.02, 1, 14, 1, true), m.hz, false);
  bt('vault', vaultGeo(), m.shell); bt('end', halfDisc(), m.shellD); bt('gh', vaultGeo(), m.glassG, false); bt('ghEnd', halfDisc(), m.glassG, false);
  bt('arch', new THREE.TorusGeometry(1, 0.025, 4, 18, Math.PI), m.frame, false); bt('crop', new THREE.BoxGeometry(1, 1, 1), m.crop, false);
  bt('geo', new THREE.IcosahedronGeometry(1, 2), m.geo, false); bt('tank', new THREE.SphereGeometry(1, 20, 14), m.tank);
  bt('sol', new THREE.BoxGeometry(1, 1, 1), m.sol, false); bt('lamp', new THREE.BoxGeometry(1, 1, 1), m.lamp, false);

  const hab = (x, z, r) => {
    const y = gy(x, z) - 0.3;
    B.plinth.add(x, y + 0.4, z, r, 0.8, r); B.drum.add(x, y + 3.2, z, r, 4.8, r); B.band.add(x, y + 3.6, z, r, 0.7, r);
    B.dome.add(x, y + 5.6, z, r, r * 0.5, r); B.box.add(x, y + 6 + r * 0.5, z, 1.6, 0.8, 1.6); col(x, z, r);
  };
  const tube = (ax, az, bx, bz, r = 1.7) => {
    const a = V(ax, gy(ax, az) + 2.1, az), b = V(bx, gy(bx, bz) + 2.1, bz); B.tube.span(a, b, r);
    const n = Math.max(1, Math.floor(a.distanceTo(b) / 5)), ry = Math.atan2(bx - ax, bz - az);
    for (let i = 1; i < n; i++) {
      const p = a.clone().lerp(b, i / n); B.rib.add(p.x, p.y, p.z, r + 0.12, r + 0.12, r + 0.12, 0, ry, 0);
      if (i % 2) B.box.add(p.x, p.y - r - 0.15, p.z, r * 1.6, 0.9, 0.5, 0, ry, 0);
      col(p.x, p.z, r + 0.4);
    }
  };
  const tower = (x, z, r, h) => {
    const y = gy(x, z) - 0.3;
    B.plinth.add(x, y + 0.5, z, r * 1.5, 1, r * 1.5); B.core.add(x, y + h / 2, z, r, h, r);
    for (let f = 4; f < h - 3; f += 3.6) (R() < 0.68 ? B.floor : B.floorOff).add(x, y + f, z, r, 0.55, r);
    B.crown.add(x, y + h + 1.5, z, r, 3, r); B.hz.add(x, y + h - 1.2, z, r, 0.6, r); B.box.add(x, y + h + 7, z, 0.4, 8, 0.4);
    const turns = Math.max(2, Math.round(h / 16)), N = turns * 28, pts = [];
    for (let i = 0; i <= N; i++) { const t = i / N, a = t * turns * Math.PI * 2; pts.push(V(x + Math.cos(a) * (r + 1.1), y + 2 + t * (h - 4), z + Math.sin(a) * (r + 1.1))); }
    const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 56, 0.55, 5), m.frame); sp.castShadow = true; g.add(sp);
    col(x, z, r + 2);
  };
  const edgeGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1, 2), 1);
  const farm = (x, z, r) => {
    const y = gy(x, z) - 0.4; B.geo.add(x, y, z, r, r * 0.8, r); B.plinth.add(x, y + 0.3, z, r * 1.02, 0.9, r * 1.02);
    const e = new THREE.LineSegments(edgeGeo, m.edge); e.position.set(x, y, z); e.scale.set(r * 1.004, r * 0.804, r * 1.004); g.add(e);
    for (let i = -2; i <= 2; i++) B.crop.add(x + i * r * 0.3, y + 0.9, z, r * 0.18, 1, r * 1.3);
    col(x, z, r);
  };
  const green = (x, z, Lg, r) => {
    const y = low([[x - Lg / 2, z], [x + Lg / 2, z], [x, z]]) - 0.2;
    B.box.add(x, y + 0.15, z, Lg + 0.6, 0.3, r * 2.1); B.gh.add(x, y, z, Lg, r, r);
    B.ghEnd.add(x - Lg / 2, y, z, 1, r, r, 0, Math.PI, 0); B.ghEnd.add(x + Lg / 2, y, z, 1, r, r);
    for (let i = 0; i <= Lg / 4; i++) B.arch.add(x - Lg / 2 + i * 4, y, z, r, r, r, 0, Math.PI / 2, 0);
    for (const dz of [-0.5, 0, 0.5]) B.crop.add(x, y + 0.45, z + dz * r, Lg - 2, 0.9, r * 0.28);
    for (let i = 0; i < Lg / 8; i++) col(x - Lg / 2 + 4 + i * 8, z, r);
  };
  const hall = (x, z, Lh, r) => {
    const y = low([[x - Lh / 2, z], [x + Lh / 2, z], [x, z]]) - 0.2;
    B.box.add(x, y + 0.6, z, Lh + 1, 1.2, r * 2.2); B.vault.add(x, y + 1.2, z, Lh, r, r);
    B.end.add(x - Lh / 2, y + 1.2, z, 1, r, r, 0, Math.PI, 0); B.end.add(x + Lh / 2, y + 1.2, z, 1, r, r);
    B.door.add(x + Lh / 2 + 0.15, y + 1.2 + r * 0.33, z, 0.3, r * 0.66, r * 0.9);
    for (let i = 0; i <= Lh / 6; i++) B.arch.add(x - Lh / 2 + i * 6, y + 1.2, z, r + 0.08, r + 0.08, r + 0.08, 0, Math.PI / 2, 0);
    for (let i = 1; i < Lh / 12; i++) B.box.add(x - Lh / 2 + i * 12, y + 1.6 + r, z, 2.2, 1.4, 2.2);
    for (let i = 0; i < Lh / 8; i++) col(x - Lh / 2 + 4 + i * 8, z, r);
  };
  const tankAt = (x, z, r) => {
    const y = gy(x, z), c = y + r + 2.2; B.tank.add(x, c, z, r, r, r); B.hz.add(x, c, z, r, 0.45, r);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) B.box.add(x + a * r * 0.62, y + c / 2 - y / 2, z + b * r * 0.62, 0.45, r + 2.2, 0.45);
    col(x, z, r);
  };
  const road = (ax, az, bx, bz, w = 7, lamps = true) => {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 16)), ry = Math.atan2(bx - ax, bz - az), nx = (bz - az) / L, nz = -(bx - ax) / L;
    const sl = L / n;
    for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1, y0 = gy(x0, z0), y1 = gy(x1, z1);
      B.road.add((x0 + x1) / 2, (y0 + y1) / 2 - 0.08, (z0 + z1) / 2, w, 0.36, sl + 0.5, -Math.atan2(y1 - y0, sl), ry, 0, 'YXZ'); }
    if (lamps) for (let d = 12; d < L; d += 26) {
      const t = d / L, x = ax + (bx - ax) * t + nx * (w / 2 + 1), z = az + (bz - az) * t + nz * (w / 2 + 1), y = gy(x, z);
      B.box.add(x, y + 3, z, 0.18, 6, 0.18); B.lamp.add(x - nx * 0.5, y + 6, z - nz * 0.5, 1.1, 0.25, 1.1);
    }
  };

  // Habitat core: four 2x2 blocks ringed by tubes, around the plaza. Three block corners are towers.
  const P = [-60, -20, 20, 60], TW = new Set(['20,-60', '-60,20', '60,60']), rad = {};
  for (const x of P) for (const z of P) {
    const k = x + ',' + z;
    if (TW.has(k)) { const r = 6 + R() * 1.5; tower(x, z, r, 34 + R() * 18); rad[k] = r + 1; } else { const r = 8 + R() * 1.5; hab(x, z, r); rad[k] = r * 0.9; }
  }
  const link = (ax, az, bx, bz) => {
    const ra = rad[ax + ',' + az], rb = rad[bx + ',' + bz], d = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / d, uz = (bz - az) / d;
    tube(ax + ux * ra, az + uz * ra, bx - ux * rb, bz - uz * rb);
  };
  for (const z of P) for (const x of [-60, 20]) link(x, z, x + 40, z);
  for (const x of P) for (const z of [-60, 20]) link(x, z, x, z + 40);
  B.pad.add(0, gy(0, 0) + 0.1, 0, 24, 0.3, 24); tower(0, 0, 9, 66);
  // Streets: two avenues through the plaza, a ring road, spurs to each district
  road(0, -90, 0, -14); road(0, 14, 0, 90); road(-90, 0, -14, 0); road(14, 0, 90, 0);
  road(-90, -90, 90, -90); road(90, -90, 90, 90); road(90, 90, -90, 90); road(-90, 90, -90, -90);
  road(90, 0, 112, 0, 6, false); road(-90, -27, -116, -27, 6, false); road(0, 90, 0, 168, 8); road(-55, 168, 55, 168, 8, false);
  // East: food
  farm(132, -48, 13); farm(132, 48, 13); farm(188, 0, 12); green(150, -16, 46, 6); green(150, 16, 46, 6);
  // West: industry
  for (const z of [-66, -40, -14]) hall(-150, z, 60, 8);
  for (const x of [-176, -156, -136, -116]) for (const z of [30, 50, 70]) tankAt(x, z, 6);
  for (const z of [40, 60]) B.box.add(-146, gy(-146, z) + 3.2, z, 70, 0.5, 0.5);
  // North: solar field, rows tilted toward the sun
  for (let zz = -112; zz >= -184; zz -= 6) for (let xx = -118; xx <= 118; xx += 3.6) { const y = gy(xx, zz); B.sol.add(xx, y + 1.1, zz, 3.3, 0.07, 1.9, -0.6, 0, 0); B.box.add(xx, y + 0.5, zz, 0.15, 1, 0.15); }
  // South: launch field
  for (const x of [-55, 55]) {
    const y = gy(x, 168); B.pad.add(x, y + 0.2, 168, 17, 0.5, 17);
    const l = lander(); l.position.set(x, y + 0.45, 168); l.rotation.y = R() * 6.28; l.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); g.add(l); col(x, 168, 6);
  }
  for (const k in B) { const im = B[k].mesh(); if (im) g.add(im); }
  const update = (n) => { m.win.emissiveIntensity = 0.15 + n * 2.1; m.lamp.emissiveIntensity = 0.1 + n * 4; m.winOff.emissiveIntensity = 0.04 + n * 0.12; m.geo.emissiveIntensity = 0.25 + n * 0.9; m.glassG.emissiveIntensity = 0.2 + n * 0.8; };
  return { group: g, colliders: cols, update, radius: 205 };
}

// Put the city inside the play area on the side with the most free ground, launch field facing outward.
export function placeCity(scene, H, avoid, colliders, start) {
  let best = null;
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, x = Math.cos(a) * 400, z = Math.sin(a) * 400;
    const clear = avoid.reduce((mn, q) => Math.min(mn, Math.hypot(x - q.x, z - q.z) - q.r), 1e9);
    const s = Math.min(clear, 260) + Math.hypot(x - start[0], z - start[1]) * 0.05;
    if (!best || s > best.s) best = { s, x, z };
  }
  const c = buildCity(H, { x: best.x, z: best.z, yaw: Math.atan2(best.x, best.z), seed: 41 });
  scene.add(c.group); colliders.push(...c.colliders); avoid.push({ x: best.x, z: best.z, r: c.radius });
  return c;
}
