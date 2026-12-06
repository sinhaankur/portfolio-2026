// The Watch: Darken's sensor spire. A 64 m mast of sintered regolith and steel with a gimballed lidar head
// whose beam sweeps the field. If it sees you, every Darken machine knows where you are. Original design.
import { THREE } from './lib.js?v=61';

const S = (o) => new THREE.MeshStandardMaterial(o);
let M;
const mats = () => M || (M = {
  plinth: S({ color: 0x4d362b, roughness: 0.92 }), steel: S({ color: 0x2f2d2e, metalness: 0.65, roughness: 0.5 }),
  frame: S({ color: 0x1f1e20, metalness: 0.8, roughness: 0.42 }), plate: S({ color: 0x3b3736, metalness: 0.1, roughness: 0.62 }),
  lens: S({ color: 0x2a0d06, emissive: 0xff4a18, emissiveIntensity: 3.2, roughness: 0.2 }), iris: S({ color: 0x120604, emissive: 0xffb070, emissiveIntensity: 4, roughness: 0.3 }),
  beacon: new THREE.MeshBasicMaterial({ color: 0xff3020, toneMapped: false }),
});
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const oct = (rt, rb, h) => new THREE.CylinderGeometry(rt, rb, h, 8, 1);

export function buildWatch() {
  const m = mats(), g = new THREE.Group();
  // stepped octagonal plinth
  [[15, 17, 2.4, 1.2], [12.5, 14, 2.2, 3.5], [10, 11.4, 2, 5.6]].forEach(([a, b, h, y]) => add(g, oct(a, b, h), m.plinth, 0, y, 0).rotation.y = Math.PI / 8);
  // four flying buttresses, tapered, on a frame gap
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, b = new THREE.Group(); b.rotation.y = a; g.add(b);
    const rib = add(b, new THREE.BoxGeometry(1.6, 22, 2.4), m.steel, 0, 15, 9.2); rib.rotation.x = -0.36;
    add(b, new THREE.BoxGeometry(2.6, 1.4, 3.6), m.frame, 0, 6.9, 12.4);
  }
  // spire: four faceted segments with chamfered collars between
  let y = 6.6; const seg = [[7.4, 8.6, 14], [6, 7.2, 13], [4.6, 5.8, 12], [3.4, 4.4, 10]];
  for (const [rt, rb, h] of seg) {
    add(g, oct(rt, rb, h), m.plate, 0, y + h / 2, 0).rotation.y = Math.PI / 8;
    add(g, oct(rt + 0.5, rt + 0.9, 0.9), m.frame, 0, y + h + 0.3, 0).rotation.y = Math.PI / 8;
    y += h + 0.7;
  }
  // service ladder and cable trunks on the north face
  add(g, new THREE.BoxGeometry(0.9, y - 8, 0.25), m.frame, 0, (y + 8) / 2, -6.2).rotation.x = -0.075;
  for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(0.22, 0.22, y - 8, 6), m.steel, s * 2.4, (y + 8) / 2, -5.6).rotation.x = -0.07;
  // yoke + gimballed head
  const top = y; add(g, oct(2.6, 3.2, 2.2), m.frame, 0, top + 1.1, 0);
  const yoke = new THREE.Group(); yoke.position.set(0, top + 2.2, 0); g.add(yoke);
  for (const s of [-1, 1]) add(yoke, new THREE.BoxGeometry(0.9, 5.4, 2.6), m.steel, s * 3.6, 2.7, 0);
  const head = new THREE.Group(); head.position.set(0, 4.6, 0); yoke.add(head);
  add(head, new THREE.CylinderGeometry(2.9, 2.9, 6.2, 20), m.plate, 0, 0, 0).rotation.z = Math.PI / 2;
  const hood = add(head, new THREE.CylinderGeometry(3.4, 3.4, 6.6, 20, 1, true, -Math.PI * 0.62, Math.PI * 1.24), m.steel, 0, 0.15, -0.2); hood.rotation.z = Math.PI / 2; hood.material = m.steel;
  for (let i = -2; i <= 2; i++) add(head, new THREE.BoxGeometry(0.12, 4.2, 3.4), m.frame, i * 1.1, 0, -1.6);
  const bezel = add(head, new THREE.TorusGeometry(2.1, 0.35, 8, 28), m.frame, 0, 0, 2.95);
  add(head, new THREE.CircleGeometry(1.9, 28), m.lens, 0, 0, 2.9).castShadow = false;
  add(head, new THREE.CircleGeometry(0.55, 20), m.iris, 0, 0, 2.94).castShadow = false;
  for (const s of [-1, 1]) add(g, new THREE.SphereGeometry(0.35, 8, 6), m.beacon, s * 3.2, top + 0.2, 0);
  bezel.castShadow = false;
  // beam: apex at the lens, opening along +Z
  const L = 420, geo = new THREE.ConeGeometry(26, L, 28, 1, true); geo.translate(0, -L / 2, 0); geo.rotateX(-Math.PI / 2);
  const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uOp: { value: 0.16 }, uCol: { value: new THREE.Color(0xff6a2a) } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uOp; uniform vec3 uCol; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float e = pow(abs(dot(vN, vV)), 1.6); float a = uOp * e * (0.18 + 0.82 * pow(vUv.y, 1.4)); gl_FragColor = vec4(uCol * a, a); }' });
  const beam = new THREE.Mesh(geo, beamMat); beam.position.z = 2.9; beam.renderOrder = 5; head.add(beam);
  const spot = new THREE.SpotLight(0xff6a2a, 0, 520, 0.075, 0.6, 1.2); spot.position.set(0, 0, 3); head.add(spot); head.add(spot.target); spot.target.position.set(0, 0, 50);
  g.userData = { yoke, head, beam, beamMat, spot, eyeY: top + 6.8, lens: m.lens };
  return g;
}

export function installWatch(Mission) {
  const P_ = Mission.prototype, o = {};
  for (const k of ['load', 'update']) o[k] = P_[k];

  P_.load = async function (...a) {
    const r = await o.load.apply(this, a);
    const en = this.units.filter((u) => u.faction === 'darken'), st = this.player?.mech?.pos;
    if (!en.length || !st || this.L.space) return r;
    let cx = 0, cz = 0; for (const u of en) { cx += u.pos.x; cz += u.pos.z; } cx /= en.length; cz /= en.length;
    const dx = cx - st.x, dz = cz - st.z, d = Math.hypot(dx, dz) || 1;
    let x = cx + dx / d * 70, z = cz + dz / d * 70;
    for (const c of this.colliders || []) if (Math.hypot(c.x - x, c.z - z) < c.r + 20) { x += 26; z -= 18; }
    const g = buildWatch(); g.position.set(x, this.H(x, z) - 0.4, z); this.scene.add(g);
    this.watch = { kind: 'watch', obj: g, hp: 4200, maxHp: 4200, r: 11, h: 64, alive: true, faction: 'darken', name: 'The Watch', pos: g.position,
      U: g.userData, yaw: Math.atan2(st.x - x, st.z - z) + 1.6, pitch: 0.2, lockT: 0, seenT: 0, lostT: 0, said: false };
    const ring = new THREE.Mesh(new THREE.RingGeometry(8.2, 9, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff4a1a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    ring.visible = false; ring.renderOrder = 6; this.scene.add(ring); this.watch.ring = ring;
    this.structs.push(this.watch); this.colliders.push({ x, z, r: 13 });
    return r;
  };

  P_.watchSees = function (W, f) {
    const ex = W.pos.x, ez = W.pos.z, ey = W.pos.y + W.U.eyeY, fy = f.y + 3, d = Math.hypot(f.x - ex, f.z - ez);
    if (d > 520) return false;
    for (let i = 1; i < 14; i++) { const t = i / 14, x = ex + (f.x - ex) * t, z = ez + (f.z - ez) * t; if (this.H(x, z) > ey + (fy - ey) * t + 0.5) return false; }
    return true;
  };

  P_.update = function (dtRaw) {
    o.update.call(this, dtRaw);
    const W = this.watch; if (!W) return;
    const U = W.U, dt = Math.min(dtRaw, 0.1);
    if (!W.alive) {
      if (!W.dead) { W.dead = true; U.beam.visible = false; U.spot.intensity = 0; U.lens.emissiveIntensity = 0.15; U.head.rotation.x = 0.5; this.addPoints?.(600, 'The Watch blinded'); this.msg('The Watch is blind. Darken lost its eye on this field.', 6, true); }
      return;
    }
    const f = this.focus(), ang = Math.atan2(f.x - W.pos.x, f.z - W.pos.z), d = Math.hypot(f.x - W.pos.x, f.z - W.pos.z);
    const wantPitch = Math.atan2(W.pos.y + U.eyeY - f.y - 3, Math.max(d, 1));
    // It hunts machines, not people: a pilot on foot is too small for it, and a dust screen blinds it.
    const scr = this.screen && this.screen.t > 0 && Math.hypot(f.x - this.screen.x, f.z - this.screen.z) < this.screen.r;
    const sees = this.state === 'play' && this.player.mode === 'hawc' && !scr && this.watchSees(W, f);
    const inBeam = sees && (d < 170 || Math.abs(Math.atan2(Math.sin(ang - W.yaw), Math.cos(ang - W.yaw))) < 0.09);
    if (W.lockT > 0) {
      W.lostT = sees ? 0 : W.lostT + dt;
      if (W.lostT > 3) { W.lockT = 0; this.msg('The Watch lost you.', 4, true); }
      else {
        const dy = Math.atan2(Math.sin(ang - W.yaw), Math.cos(ang - W.yaw)); W.yaw += dy * Math.min(1, dt * 3.2); W.pitch += (wantPitch - W.pitch) * Math.min(1, dt * 3);
        W.lockT += dt; W.markT = (W.markT || 0) - dt;
        if (W.markT <= 0) { W.markT = 2; for (const u of this.units) if (u.alive && u.piloted && u.faction === 'darken' && Math.hypot(u.pos.x - W.pos.x, u.pos.z - W.pos.z) < 700) { u.home = [f.x, f.z]; if (u.role !== 'sentry') u.role = 'rush'; } }
        if (W.lockT > 14 && this.riv && this.riv.codeAt > 0) this.riv.codeAt = Math.min(this.riv.codeAt, this.riv.playT + 1.5);
        // Attack: 2.2 s charge that tracks you, freezes for the last 0.6 s, then a lance strike with a 9 m blast. Dodge out of the ring.
        W.fireT = (W.fireT ?? 2) - dt;
        if (!W.charge && W.fireT <= 0 && d < 240) { W.charge = 2.2; W.aim = f.clone(); this.e.sfx.tone?.(180, 2.1, { type: 'sawtooth', gain: 0.05, to: 900 }); this.msg('The Watch is charging. Move!', 2.2, false, 'sys'); }
      }
    }
    if (W.charge > 0) {
      W.charge -= dt; if (W.charge > 0.6) W.aim.copy(f);
      const R = W.ring; R.visible = true; R.position.set(W.aim.x, this.H(W.aim.x, W.aim.z) + 0.35, W.aim.z); const c = 1 + W.charge * 0.25; R.scale.set(c, 1, c); R.material.opacity = 0.5 + 0.5 * Math.sin(this.time * (W.charge < 0.6 ? 40 : 14));
      if (W.charge <= 0) {
        W.charge = 0; W.fireT = 6 + Math.random() * 2; R.visible = false;
        const src = W.pos.clone().setY(W.pos.y + U.eyeY), tgt = W.aim.clone().setY(this.H(W.aim.x, W.aim.z) + 1), dd = src.distanceTo(tgt), at = tgt.clone();
        this.fire({ owner: 'none', faction: 'darken', pos: src, dir: tgt.clone().sub(src).normalize(), speed: 900, dmg: 0, color: 0xff7a34, w: 1.5, len: 70, life: dd / 900 });
        this.later(dd / 900, () => { this.fx.explode(at, 1.7); this.e.sfx.boom?.(1.7, at.distanceTo(this.camera.position)); this.splash(at, 9, 440, 'enemy'); this.shake += 0.5; });
      }
    }
    if (W.lockT > 0) {
      {
      }
    } else {
      W.yaw += dt * 0.22; W.pitch += (Math.atan2(U.eyeY, 300) - W.pitch) * Math.min(1, dt * 1.5);
      if (inBeam) { W.lockT = 0.01; W.lostT = 0; this.e.sfx.alarm?.(); this.msg(W.said ? 'The Watch has you again.' : 'The Watch has you. Every Darken machine on this field knows where you are. Break line of sight or take it down.', 7, true); W.said = true; }
    }
    const lock = W.lockT > 0, k = Math.min(1, dt * 4);
    U.yoke.rotation.y = W.yaw; U.head.rotation.x = W.pitch;
    U.beamMat.uniforms.uOp.value += ((lock ? 0.3 : 0.15) - U.beamMat.uniforms.uOp.value) * k;
    U.beamMat.uniforms.uCol.value.lerp(new THREE.Color(lock ? 0xff3010 : 0xff7a34), k);
    U.spot.intensity += ((this.world.night > 0.4 ? (lock ? 9000 : 5000) : (lock ? 3000 : 1200)) - U.spot.intensity) * k;
    U.lens.emissiveIntensity = (lock ? 5 : 3.2) + Math.sin(this.time * (lock ? 9 : 2)) * 0.4;
  };
}
