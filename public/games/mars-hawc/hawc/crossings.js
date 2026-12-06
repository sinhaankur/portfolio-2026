// Crossings: a rille cut across the field between your start and the objective, two deck-truss bridges over it,
// and fields of loose dark basaltic sand (like Gale's Bagnold dunes) that slow HAWCs and bog tanks.
// Bridges take blast damage from either side and fall into the rille when they fail.
import { THREE, sstep } from './lib.js?v=61';

const off = (v) => Math.sin(v / 70 + 1.3) * 7 + Math.sin(v / 29) * 2.5;
const DEPTH = 13, FLOOR = 13, TOP = 31, SPAN = 74, WIDTH = 9.4;

export function planCrossing(lay, pads) {
  const S = lay.start; if (!S) return null;
  let T = null, best = 0;
  for (const p of pads) { const d = Math.hypot(p.x - S[0], p.z - S[1]); if (d > best) { best = d; T = p; } }
  if (!T || best < 190) return null;
  const nx = (T.x - S[0]) / best, nz = (T.z - S[1]) / best, dx = -nz, dz = nx;
  for (const t of [0.5, 0.42, 0.58, 0.36, 0.64]) {
    const cx = S[0] + (T.x - S[0]) * t, cz = S[1] + (T.z - S[1]) * t;
    const U = (x, z) => (x - cx) * nx + (z - cz) * nz, V = (x, z) => (x - cx) * dx + (z - cz) * dz;
    if (!pads.every((p) => Math.abs(U(p.x, p.z) - off(V(p.x, p.z))) > p.r * 1.8 + TOP + 4)) continue;
    const at = (v, u) => [cx + dx * v + nx * (u + off(v)), cz + dz * v + nz * (u + off(v))];
    const clear = (x, z, r) => pads.every((p) => Math.hypot(x - p.x, z - p.z) > p.r * 1.8 + r + 6) && Math.abs(U(x, z) - off(V(x, z))) > TOP + r;
    const bridges = [-78, 92].map((vb, i) => ({ vb, name: 'Bridge BR-' + (i + 1) }));
    const patches = [[65, -0.45 * t * best, 32], [-70, -0.66 * t * best, 26], [40, 0.42 * (1 - t) * best, 30]]
      .map(([v, u, r]) => { const [x, z] = at(v, u); return { x, z, r }; }).filter((p) => clear(p.x, p.z, p.r));
    const avoid = [];
    for (const b of bridges) for (let u = -SPAN / 2; u <= SPAN / 2; u += 8) { const [x, z] = at(b.vb, u); avoid.push({ x, z, r: 7 }); }
    const cut = (x, z) => {
      const a = Math.abs(U(x, z) - off(V(x, z))); if (a >= TOP) return 0;
      return -DEPTH * (a <= FLOOR ? 1 : sstep(TOP, FLOOR, a)) + (a < FLOOR ? Math.sin(V(x, z) / 11) * 0.35 : 0);
    };
    return { cx, cz, nx, nz, dx, dz, U, V, at, cut, bridges, patches, avoid };
  }
  return null;
}

let MT;
const mats = () => MT || (MT = {
  paint: new THREE.MeshStandardMaterial({ color: 0x6f6b64, roughness: 0.62, metalness: 0 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x3a3733, roughness: 0.48, metalness: 0.75 }),
  deck: new THREE.MeshStandardMaterial({ color: 0x55504a, roughness: 0.82, metalness: 0.3, map: deckTex() }),
  crete: new THREE.MeshStandardMaterial({ color: 0x8a6a55, roughness: 0.95 }),
  rail: new THREE.MeshStandardMaterial({ color: 0x8d887f, roughness: 0.45, metalness: 0.65 }),
  orange: new THREE.MeshStandardMaterial({ color: 0xb85a2a, roughness: 0.6 }),
  lamp: new THREE.MeshStandardMaterial({ color: 0x2a2520, emissive: 0xffb35c, emissiveIntensity: 2.4 }),
});
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function deckTex() {
  return canvasTex(128, 128, (g) => {
    g.fillStyle = '#8a8580'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(0,0,0,0.1)'; for (let y = 2; y < 128; y += 6) for (let x = (y / 6 % 2) * 3; x < 128; x += 6) g.fillRect(x, y, 3, 1.5);
    g.strokeStyle = 'rgba(20,18,16,0.55)'; g.lineWidth = 2; g.strokeRect(1, 1, 126, 126);
    g.fillStyle = 'rgba(30,26,22,0.5)'; for (const [x, y] of [[6, 6], [122, 6], [6, 122], [122, 122]]) g.fillRect(x - 2, y - 2, 4, 4);
  }, [SPAN / 3, WIDTH / 3]);
}
function soilTex() {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = '#4e3a30'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(25,16,12,0.22)' : 'rgba(140,100,76,0.16)'; g.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5); }
    for (let y = 0; y < 256; y += 8) for (const [dy, c] of [[0, 'rgba(130,92,70,0.38)'], [2.2, 'rgba(22,14,10,0.32)']]) {
      g.beginPath(); for (let x = 0; x <= 256; x += 8) { const yy = y + dy + Math.sin((x / 256) * Math.PI * 4 + y * 0.7) * 2.4; x ? g.lineTo(x, yy) : g.moveTo(x, yy); }
      g.strokeStyle = c; g.lineWidth = 1.6; g.stroke();
    }
  }, [1, 1]);
}

const box = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
const _z = new THREE.Vector3(0, 0, 1);
const bar = (g, a, b, t, m) => {
  const v = new THREE.Vector3().subVectors(b, a), L = v.length(), o = new THREE.Mesh(new THREE.BoxGeometry(t, t, L), m);
  o.position.copy(a).addScaledVector(v, 0.5); o.quaternion.setFromUnitVectors(_z, v.divideScalar(L)); g.add(o); return o;
};
// Collapse the many small parts of one container into one mesh per material.
function mergeByMat(g) {
  const buckets = new Map();
  for (const o of [...g.children]) {
    if (!o.isMesh) continue; o.updateMatrix();
    const geo = o.geometry.toNonIndexed().applyMatrix4(o.matrix);
    if (!buckets.has(o.material)) buckets.set(o.material, []); buckets.get(o.material).push(geo); g.remove(o); o.geometry.dispose();
  }
  for (const [mat, list] of buckets) {
    const n = list.reduce((s, q) => s + q.attributes.position.count, 0), out = new THREE.BufferGeometry();
    for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const arr = new Float32Array(n * w); let o = 0;
      for (const q of list) { arr.set(q.attributes[k].array, o); o += q.attributes[k].array.length; q.dispose?.(); }
      out.setAttribute(k, new THREE.BufferAttribute(arr, w));
    }
    const m = new THREE.Mesh(out, mat); m.castShadow = m.receiveShadow = true; g.add(m);
  }
}

function signTex(name) {
  return canvasTex(256, 128, (g) => {
    g.fillStyle = '#d6d0c2'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2a2622'; g.lineWidth = 6; g.strokeRect(5, 5, 246, 118);
    g.fillStyle = '#2a2622'; g.font = '600 46px "Barlow Condensed", sans-serif'; g.fillText(name.replace('Bridge ', ''), 18, 58);
    g.font = '500 22px "Barlow Condensed", sans-serif'; g.fillText('60 t limit · one HAWC at a time', 18, 100);
    g.fillStyle = '#b85a2a'; g.fillRect(196, 18, 40, 40);
  });
}

function buildBridge(parent, b, M, nx, nz) {
  const { h2 } = b, W = WIDTH, tz = 3.6, D = 4.4, V3 = THREE.Vector3;
  const root = new THREE.Group(); root.position.set(b.cx, b.rootY, b.cz); root.rotation.y = Math.atan2(-nz, nx); parent.add(root);
  const tilt = new THREE.Group(); tilt.rotation.z = Math.atan(b.slope); root.add(tilt);
  const halves = [-1, 1].map((sd) => { const hg = new THREE.Group(); hg.position.x = sd * h2; const inner = new THREE.Group(); inner.position.x = -sd * h2; hg.add(inner); tilt.add(hg); return { hg, inner }; });
  const side = (u) => halves[u < 0 ? 0 : 1].inner;
  const n = Math.max(4, Math.round((SPAN - 8) / 6)), P = (SPAN - 8) / n, e0 = -h2 + 4;
  halves.forEach(({ inner }, i) => {
    const a = i ? 0 : -h2, c = i ? h2 : 0, mid = (a + c) / 2, len = c - a;
    box(inner, len, 0.35, W, M.deck, mid, -0.18, 0);
    box(inner, len, 0.3, 0.5, M.frame, mid, -0.65, 0);
    box(inner, len, 0.22, 0.45, M.frame, mid, -1.05, -W / 2 + 0.7);
    for (const z of [-1, 1]) {
      box(inner, len, 0.45, 0.35, M.paint, mid, 0.22, z * (W / 2 - 0.18));
      box(inner, len, 0.09, 0.09, M.rail, mid, 1.2, z * (W / 2 - 0.12));
      box(inner, len, 0.07, 0.07, M.rail, mid, 0.78, z * (W / 2 - 0.12));
      for (let u = a + 1.5; u < c; u += 3) box(inner, 0.09, 0.8, 0.09, M.rail, u, 0.82, z * (W / 2 - 0.12));
      box(inner, len, 0.55, 0.5, M.paint, mid, -0.72, z * tz);
      const b0 = Math.max(a, e0 + P / 2), b1 = Math.min(c, h2 - 4 - P / 2);
      if (b1 > b0) box(inner, b1 - b0, 0.5, 0.5, M.paint, (b0 + b1) / 2, -D, z * tz);
    }
  });
  for (let k = 0; k <= n; k++) { const u = e0 + k * P; box(side(u), 0.3, 0.4, W - 0.8, M.frame, u, -0.62, 0); }
  for (let k = 0; k < n; k++) {
    const u0 = e0 + k * P, um = u0 + P / 2, u1 = u0 + P;
    for (const z of [-1, 1]) {
      bar(side((u0 + um) / 2), new V3(u0, -0.9, z * tz), new V3(um, -D, z * tz), 0.32, M.paint);
      bar(side((um + u1) / 2), new V3(um, -D, z * tz), new V3(u1, -0.9, z * tz), 0.32, M.paint);
    }
    bar(side(um), new V3(um, -D, -tz), new V3(um, -D, tz), 0.2, M.frame);
    if (k < n - 1) for (const z of [-1, 1]) bar(side(um + P / 2), new V3(um, -D, -z * tz), new V3(um + P, -D, z * tz), 0.14, M.frame);
  }
  for (const s of [-1, 1]) for (const z of [-1, 1]) bar(side(s), new V3(s * (h2 - 4), -0.9, z * tz), new V3(s * (h2 - 4), -D - 0.6, z * tz), 0.4, M.frame);
  for (let u = -h2 + 8, k = 0; u < h2 - 4; u += 16, k++) {
    const z = (k % 2 ? 1 : -1) * (W / 2 - 0.12), sz = Math.sign(z), g = side(u);
    box(g, 0.14, 4.2, 0.14, M.rail, u, 2.4, z); box(g, 0.1, 0.1, 1.1, M.rail, u, 4.45, z - sz * 0.5); box(g, 0.45, 0.14, 0.3, M.lamp, u, 4.36, z - sz * 1.0);
  }
  for (const s of [-1, 1]) {
    box(tilt, 9, 9, W + 1.6, M.crete, s * h2, -4.86, 0);
    box(tilt, 9.2, 0.3, W + 1.8, M.frame, s * h2, -0.5, 0);
    for (const z of [-1, 1]) { box(tilt, 0.45, 1.3, 0.45, M.orange, s * (h2 + 1.2), 0.65, z * (W / 2 + 0.45)); box(tilt, 0.47, 0.18, 0.47, M.rail, s * (h2 + 1.2), 1.1, z * (W / 2 + 0.45)); }
    box(tilt, 0.12, 2.5, 0.12, M.rail, s * (h2 + 2.6), 1.25, W / 2 + 1.4);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshStandardMaterial({ map: signTex(b.name), roughness: 0.7 }));
    sign.position.set(s * (h2 + 2.66), 2.15, W / 2 + 1.4); sign.rotation.y = s * Math.PI / 2; tilt.add(sign);
  }
  for (const h of halves) mergeByMat(h.inner);
  mergeByMat(tilt);
  return halves.map((h) => h.hg);
}

export function buildCrossing(scene, plan, heightAt, normalAt, R = 900) {
  const M = mats(), group = new THREE.Group(); scene.add(group);
  const { nx, nz, dx, dz, U, V, at } = plan;
  const smat = new THREE.MeshStandardMaterial({ map: soilTex(), vertexColors: true, transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const drape = (cols, rows, place) => {
    const pos = [], col = [], uv = [], idx = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const [x, z, a] = place(i / cols, j / rows); pos.push(x, heightAt(x, z) + 0.07, z); col.push(1, 1, 1, a); uv.push(x / 7, z / 7); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * (cols + 1) + i; idx.push(k, k + cols + 1, k + 1, k + 1, k + cols + 1, k + cols + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(Math.floor(g.attributes.normal.count / 2)) < 0) { for (let q = 0; q < idx.length; q += 3) [idx[q + 1], idx[q + 2]] = [idx[q + 2], idx[q + 1]]; g.setIndex(idx); g.computeVertexNormals(); }
    const m = new THREE.Mesh(g, smat); m.receiveShadow = true; m.renderOrder = 1; group.add(m);
  };
  drape(12, Math.round((2 * R) / 5), (a, b) => { const s = (a - 0.5) * 36, v = (b - 0.5) * 2 * R, [x, z] = at(v, s); return [x, z, sstep(18, 10, Math.abs(s))]; });
  for (const p of plan.patches) drape(24, 24, (a, b) => {
    const x = p.x + (a - 0.5) * 2 * p.r, z = p.z + (b - 0.5) * 2 * p.r, d = Math.hypot(x - p.x, z - p.z) / p.r, w = 1 + 0.18 * Math.sin(Math.atan2(z - p.z, x - p.x) * 3 + p.r);
    return [x, z, sstep(w, 0.55 * w, d)];
  });

  const bridges = plan.bridges.map((pb) => {
    const h2 = SPAN / 2, [cx, cz] = at(pb.vb, 0);
    const hA = heightAt(cx - nx * h2, cz - nz * h2), hB = heightAt(cx + nx * h2, cz + nz * h2);
    const b = { ...pb, cx, cz, h2, hA, hB, slope: (hB - hA) / SPAN, rootY: Math.max(hA, hB) - Math.abs(hB - hA) / 2 + 0.3, hp: 1400, maxHp: 1400, down: false, fallT: -1, fallAng: Math.asin(Math.min(0.9, (DEPTH + 1.5) / h2)) };
    b.local = (x, z) => [(x - cx) * nx + (z - cz) * nz, (x - cx) * dx + (z - cz) * dz];
    b.on = (x, z) => { const [u, v] = b.local(x, z); return Math.abs(u) <= h2 && Math.abs(v) <= WIDTH / 2; };
    b.point = (t) => { const u = t * h2; return new THREE.Vector3(cx + nx * u, b.rootY + u * b.slope + 0.5, cz + nz * u); };
    b.halves = buildBridge(group, b, M, nx, nz);
    return b;
  });
  const deckY = (b, x, z) => (b.down || !b.on(x, z) ? null : b.rootY + b.local(x, z)[0] * b.slope);

  return {
    group, bridges, plan,
    groundAt(x, z) { let h = heightAt(x, z); for (const b of bridges) { const y = deckY(b, x, z); if (y !== null && y > h) h = y; } return h; },
    normalAt(x, z, out = new THREE.Vector3()) { for (const b of bridges) if (deckY(b, x, z) !== null) return out.set(-nx * b.slope, 1, -nz * b.slope).normalize(); return normalAt(x, z, out); },
    // 0 on hard ground, 1 in deep loose sand
    soilAt(x, z) {
      for (const b of bridges) if (deckY(b, x, z) !== null) return 0;
      const a = Math.abs(U(x, z) - off(V(x, z))); let s = a < 11 ? 1 : a < 17 ? sstep(17, 11, a) : 0;
      for (const p of plan.patches) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r) s = Math.max(s, sstep(p.r, p.r * 0.55, d)); }
      return s;
    },
    // Blast damage near a deck; returns the bridge if this blast brought it down.
    blast(at, r, dmg) {
      for (const b of bridges) {
        if (b.down) continue;
        const u = Math.max(-b.h2, Math.min(b.h2, b.local(at.x, at.z)[0]));
        const d = Math.hypot(at.x - (b.cx + nx * u), at.z - (b.cz + nz * u), (at.y - (b.rootY + u * b.slope)) * 0.7);
        if (d > r + 6) continue;
        b.hp -= dmg * (d < 6 ? 1 : 0.5);
        if (b.hp <= 0) { b.down = true; b.fallT = 0; return b; }
      }
      return null;
    },
    update(dt) {
      for (const b of bridges) {
        if (b.fallT < 0 || b.fallT > 3) continue;
        b.fallT += dt; const k = Math.min(1, (b.fallT / 1.2) ** 2) * b.fallAng;
        b.halves[0].rotation.z = -k; b.halves[1].rotation.z = k * 0.82;
      }
    },
  };
}
