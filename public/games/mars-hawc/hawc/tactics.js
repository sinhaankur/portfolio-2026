// Tactics: disable-don't-destroy weapons, pilot kit, wingman orders, crawler call-ins and captured pilots.
// Everything draws on the same methalox cell: the laser's capacitor bank, the coil, the crawlers.
import { THREE, clamp, damp, wrapAngle } from './lib.js?v=61';
import { rover } from './base.js?v=61';
import { ROSTER } from './levels.js?v=61';

const V = () => new THREE.Vector3();
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V();
const UP = new THREE.Vector3(0, 1, 0);
export const SPECIALS = [{ id: 'laser', name: 'Pulse laser' }, { id: 'arc', name: 'Arc shell' }, { id: 'coil', name: 'Coilgun' }, { id: 'tether', name: 'Tether harpoon' }];
const PART_NAME = { cockpit: 'Cockpit', torso: 'Torso', lArm: 'Left arm', rArm: 'Right arm', lLeg: 'Left leg', rLeg: 'Right leg' };
const DARKEN_PILOTS = ['Voss', 'Kerrigan', 'Maddox', 'Reyes', 'Talbot', 'Strand', 'Okoro', 'Lindh', 'Barca', 'Hale'];
const ORDERS = ['follow', 'hold', 'attack', 'cover'];
const ORDER_NAME = { follow: 'Follow', hold: 'Hold', attack: 'Hit target', cover: 'Cover me' };
const ORDER_SAY = { follow: 'On your six.', hold: 'Holding this ground.', attack: 'Engaging your target.', cover: 'Covering you. Go.' };
const pctS = (x) => Math.round(clamp(x || 0, 0, 1) * 100) + '%';
const ini = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
function region(u, at) {
  const dx = at.x - u.pos.x, dz = at.z - u.pos.z, lx = dx * Math.cos(u.yaw) - dz * Math.sin(u.yaw), ly = (at.y - u.pos.y) / u.height;
  if (ly > 0.82 && !u.def.tank && !u.def.hover) return 'cockpit';
  if (ly < 0.42) return lx < 0 ? 'lLeg' : 'rLeg';
  if (Math.abs(lx) > u.radius * 0.5) return lx < 0 ? 'lArm' : 'rArm';
  return 'torso';
}
const crippled = (u) => !!u.parts && Math.min(u.parts.lLeg, u.parts.rLeg) < 0.12;

export function installTactics(Mission) {
  const P_ = Mission.prototype, o = {};
  for (const k of ['load', 'updatePlayer', 'updateHawc', 'updateFoot', 'updateUnit', 'enemyFire', 'missile', 'impact', 'damage', 'board', 'ejectPilot', 'kill', 'hudState', 'speaker', 'update', 'updateCrates', 'end']) o[k] = P_[k];

  P_.load = async function (...args) {
    const r = await o.load.apply(this, args);
    const P = this.player, op = this.opts || {}, R = ROSTER[this.L.side] || ROSTER.nasa;
    Object.assign(P, { special: 0, cap: 1, arcs: 3, slugs: 8, coilT: 0, screens: 3, top: false, rifleBurst: false, charges: 2, lanceT: 0, desT: 0, backCell: false });
    Object.assign(this.stats, { prisoners: 0, hulls: [], wingLost: false, reserveUsed: false, wingFlew: false });
    this.pows = []; this.carried = null; this.thrown = []; this.bombs = []; this.crawlers = [];
    this.used = this.used || {}; this.support = this.support || {}; this.used.crawl = 0; this.support.crawl = op.crawl ?? 2;
    this.crewNames = { wing: op.wingName || R.wing[0], mech: op.mechName || R.mech };
    this.myStriker = P.mech; this.reserve = op.reserve || 0;
    if (op.hull != null && P.mech) P.mech.hp = P.mech.maxHp * clamp(op.hull, 0.35, 1);
    if (op.wing !== false && this.goal !== 'assault' && P.mech && this.tpls?.striker) this.spawnWing();
    return r;
  };

  P_.speaker = function (text, voice, who) {
    if (who === 'wing' || who === 'mech') { const name = this.crewNames?.[who] || 'Crew'; return { text, name, role: who === 'wing' ? 'Wingman' : 'Mechanic · crawler', init: ini(name) }; }
    return o.speaker.call(this, text, voice, who);
  };
  P_.muzzle = function (u, bone, h) { const f = u.forward(_e); return (u.bonePos?.(bone, V()) || V().copy(u.pos).setY(u.pos.y + h)).addScaledVector(f, 2.3); };
  P_.nearestHostile = function (p, r) { let b = null, bd = r; for (const u of this.units) { if (!u.alive || !u.piloted || u.faction !== 'darken') continue; const d = Math.hypot(u.pos.x - p.x, u.pos.z - p.z); if (d < bd) { bd = d; b = u; } } return b; };

  // ----- crawler call-ins (3 cells, 4 repair) ------------------------------------
  P_.updatePlayer = function (dt, inp) {
    o.updatePlayer.call(this, dt, inp);
    if (inp.pressed.has('Digit3')) this.callCrawler('cell');
    if (inp.pressed.has('Digit4')) this.callCrawler('repair');
  };
  P_.callCrawler = function (kind) {
    if (this.used.crawl >= this.support.crawl) { this.msg('No crawlers left this sortie', 2.5, false, 'sys'); return; }
    if (this.crawlers.some((c) => c.state !== 'back')) { this.msg('A crawler is already on its way', 2.5, false, 'sys'); return; }
    const f = this.focus(), D = this.world.base?.dock, P = this.player; let x, z;
    if (D && Math.hypot(D.x - f.x, D.z - f.z) < 700) { x = D.x; z = D.z; }
    else { const a = (P.mode === 'hawc' ? P.mech.yaw : P.yaw) + Math.PI + 0.4; x = f.x + Math.sin(a) * 220; z = f.z + Math.cos(a) * 220; }
    let R; try { R = rover(); } catch (e) { console.warn('crawler build failed', e); this.msg('Crawler unavailable', 2.5, false, 'sys'); return; }
    const g = R.isObject3D ? R : R.g; if (!g) { this.msg('Crawler unavailable', 2.5, false, 'sys'); return; }
    this.used.crawl++;
    g.position.set(x, this.H(x, z), z); this.scene.add(g);
    this.crawlers.push({ g, wheels: R.wheels || [], kind, state: 'go', t: 0, work: 0, home: { x, z } });
    if (kind === 'cell') this.msg('Two cells loaded. Crawler rolling to you now.', 4, true, 'dock');
    else this.msg('Repair crawler on its way. Stand still when it gets there.', 4, true, 'mech');
  };
  P_.updateCrawlers = function (dt) {
    const P = this.player, f = this.focus();
    for (let i = this.crawlers.length - 1; i >= 0; i--) {
      const c = this.crawlers[i], g = c.g; c.t += dt;
      const back = c.state === 'back', tx = back ? c.home.x : f.x, tz = back ? c.home.z : f.z, dx = tx - g.position.x, dz = tz - g.position.z, d = Math.hypot(dx, dz) || 1, stop = back ? 3 : 13;
      if (d > stop && c.state !== 'work') {
        const sp = Math.min(11, d * 0.5); g.position.x += dx / d * sp * dt; g.position.z += dz / d * sp * dt; for (const w of c.wheels) w.rotation.x += sp * dt / 0.5;
        g.rotation.y += wrapAngle(Math.atan2(dx, dz) - g.rotation.y) * Math.min(1, dt * 2.5);
        if (Math.random() < 0.3) this.fx.dust(_c.copy(g.position), 1, 1.5, 2, 0.3);
      }
      g.position.y = this.H(g.position.x, g.position.z);
      if (c.state === 'go' && d <= stop) {
        c.state = 'work';
        if (c.kind === 'cell') { const a = g.rotation.y + Math.PI / 2; for (let k = 0; k < 2; k++) this.spawnCrate(g.position.x + Math.sin(a) * (3.5 + k * 2.2), g.position.z + Math.cos(a) * (3.5 + k * 2.2), 'cell'); this.msg('Two cells on the ground beside the crawler.', 4, true, 'dock'); c.work = 99; }
      }
      if (c.state === 'work' && c.kind === 'repair' && c.work < 99) {
        const m = P.mech, ok = P.mode === 'hawc' && Math.hypot(m.pos.x - g.position.x, m.pos.z - g.position.z) < 18 && Math.abs(P.vf) < 0.8;
        if (ok) {
          c.work += dt; m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.06 * dt);
          if (m.parts) for (const p in m.parts) m.parts[p] = Math.min(1, m.parts[p] + 0.07 * dt);
          if (Math.random() < 0.6) this.fx.sparks(m.center(_d).add(_e.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3)), 3, 6, [1, 0.85, 0.5]);
          if (c.work > 6) { c.work = 99; this.msg('Patched what I could. The plates are welded, not new.', 4, true, 'mech'); }
        } else if (c.t > 80) c.work = 99;
      }
      if (c.state === 'work' && c.work >= 99) c.state = 'back';
      if (back && (d <= 3 || c.t > 140)) { this.scene.remove(g); this.crawlers.splice(i, 1); }
    }
  };

  // ----- wingman ----------------------------------------------------------------
  P_.spawnWing = function () {
    const m = this.player.mech, a = m.yaw + Math.PI * 0.75, x = m.pos.x + Math.sin(a) * 16, z = m.pos.z + Math.cos(a) * 16;
    const u = this.spawn('striker', x, z, { faction: 'ally', livery: this.opts.livery, role: 'wing' });
    Object.assign(u, { ally: true, yaw: m.yaw, fireCd: 0, order: 'follow', holdPt: null, wtgt: null, name: this.crewNames.wing, side: 0 });
    this.wing = u; this.stats.wingFlew = true;
    this.later(5, () => { if (u.alive) this.msg(`${u.name} on your wing. Press Z to give me orders.`, 6, true, 'wing'); });
  };
  P_.orderWing = function () {
    const w = this.wing;
    if (!w || !w.alive) { this.msg(this.stats.wingLost ? 'No wingman. They are gone.' : 'No wingman on this sortie', 2, false, 'sys'); return; }
    w.order = ORDERS[(ORDERS.indexOf(w.order) + 1) % ORDERS.length];
    if (w.order === 'hold') w.holdPt = w.pos.clone();
    if (w.order === 'attack') { const a = this.aim.unit; w.wtgt = a && a.alive && a.piloted && a.faction === 'darken' ? a : this.nearestHostile(this.aim.point || this.focus(), 400); if (!w.wtgt) w.order = 'cover'; }
    this.msg(w.order === 'attack' ? `Engaging the ${w.wtgt.def.name}.` : ORDER_SAY[w.order], 3, true, 'wing');
  };
  P_.updateWing = function (u, dt) {
    const P = this.player, pp = this.focus(), H = this.H;
    if (u.order === 'attack' && !(u.wtgt && u.wtgt.alive && u.wtgt.piloted)) { u.order = 'follow'; u.wtgt = null; this.msg('Target down. Back on your six.', 3, true, 'wing'); }
    let tgt = u.order === 'attack' ? u.wtgt : null;
    if (!tgt) tgt = this.nearestHostile(u.order === 'cover' ? pp : u.pos, u.order === 'hold' ? 180 : 150);
    const pyaw = P.mode === 'hawc' ? P.mech.yaw : P.yaw; let gx, gz;
    if (u.order === 'hold' && u.holdPt) { gx = u.holdPt.x; gz = u.holdPt.z; }
    else if (u.order === 'attack' && tgt) { const dx = u.pos.x - tgt.pos.x, dz = u.pos.z - tgt.pos.z, d = Math.hypot(dx, dz) || 1; gx = tgt.pos.x + dx / d * 55; gz = tgt.pos.z + dz / d * 55; }
    else if (u.order === 'cover') { const a = tgt ? Math.atan2(tgt.pos.x - pp.x, tgt.pos.z - pp.z) : pyaw; gx = pp.x + Math.sin(a) * 12 + Math.cos(a) * 6; gz = pp.z + Math.cos(a) * 12 - Math.sin(a) * 6; }
    else { const a = pyaw + Math.PI * 0.78; gx = pp.x + Math.sin(a) * 15; gz = pp.z + Math.cos(a) * 15; }
    const dx = gx - u.pos.x, dz = gz - u.pos.z, d = Math.hypot(dx, dz) || 1, base = u.def.speed || 6;
    const sp = d > 30 ? base * 1.2 : d > 4 ? base * Math.min(1, d / 20) : 0;
    let mvx = dx / d * sp, mvz = dz / d * sp;
    for (const q of this.units) { if (q === u || !q.alive) continue; const ex = u.pos.x - q.pos.x, ez = u.pos.z - q.pos.z, e2 = ex * ex + ez * ez, rr = (u.radius + q.radius + 4) ** 2; if (e2 < rr && e2 > 0.01) { const e = Math.sqrt(e2); mvx += ex / e * 3; mvz += ez / e * 3; } }
    u.vel.x = damp(u.vel.x, mvx, 1.8, dt); u.vel.z = damp(u.vel.z, mvz, 1.8, dt);
    const mob = u.parts && Math.min(u.parts.lLeg, u.parts.rLeg) < 0.3 ? 0.6 : 1;
    u.pos.x += u.vel.x * dt * mob; u.pos.z += u.vel.z * dt * mob; this.collide(u.pos, u.radius, u);
    const g = H(u.pos.x, u.pos.z); u.pos.y = g;
    const spd = Math.hypot(u.vel.x, u.vel.z), dT = tgt ? Math.hypot(tgt.pos.x - u.pos.x, tgt.pos.z - u.pos.z) : 1e9;
    const want = tgt && dT < 190 ? Math.atan2(tgt.pos.x - u.pos.x, tgt.pos.z - u.pos.z) : spd > 0.5 ? Math.atan2(u.vel.x, u.vel.z) : u.yaw;
    const dy = wrapAngle(want - u.yaw), turn = clamp(dy, -2.2 * dt, 2.2 * dt); u.yaw += turn;
    const fwd = u.forward(_a), lx = _b.set(Math.cos(u.yaw), 0, -Math.sin(u.yaw));
    u.animate(u.vel.dot(fwd), -u.vel.dot(lx), Math.abs(turn) > 0.004 && spd < 0.5);
    const dPl = Math.hypot(u.pos.x - pp.x, u.pos.z - pp.z);
    if (u.stepped()) { this.fx.dust(_c.set(u.pos.x, g, u.pos.z), 3, 1.5, 2.4, 0.25); if (dPl < 140) this.e.sfx.step(dPl, 0.7); }
    if (tgt && dT < 190 && Math.abs(dy) < 0.25 && this.state === 'play') {
      u.fireCd -= dt;
      if (u.fireCd <= 0) {
        u.fireCd = 0.24; const mz = this.muzzle(u, (u.side ^= 1) ? 'LowerArm_L_014' : 'LowerArm_R_017', 4.4), tp = tgt.center(_d), dir = V().subVectors(tp, mz).normalize(), s = 0.012 * (1 + dT / 150);
        dir.x += (Math.random() - 0.5) * s; dir.y += (Math.random() - 0.5) * s; dir.z += (Math.random() - 0.5) * s; dir.normalize();
        this.fire({ owner: 'ally', src: u, faction: 'union', pos: mz, dir, speed: 340, dmg: 7, color: 0xffd6a0, w: 0.2, len: 6, life: 1.4 });
        this.fx.muzzle(mz, dir, 1); this.e.sfx.cannon(dPl);
      }
    }
    u.update(dt);
    if (!u.saidHurt && u.hp < u.maxHp * 0.35) { u.saidHurt = true; this.msg("I'm hit hard. Armour's going.", 3, true, 'wing'); }
  };
  P_.sendReserve = function () {
    const D = this.world.base?.dock, f = this.focus(); let x, z;
    if (D) { x = D.x + 8; z = D.z + 8; } else { const a = this.player.yaw + Math.PI; x = f.x + Math.sin(a) * 60; z = f.z + Math.cos(a) * 60; }
    const u = this.spawn('striker', x, z, { faction: 'empty', livery: this.opts.livery }); u.piloted = false; u.cell = 1; this.reserve--; this.stats.reserveUsed = true;
    this.msg(`Reserve Striker walked out ${D ? 'at the dock' : 'behind you'}. Get to it and press E.`, 6, true, 'mech');
  };

  // ----- AI hooks -------------------------------------------------------------------
  P_.updateUnit = function (u, dt) {
    if (u.ally && u.alive && u.piloted) { u.t += dt; return this.updateWing(u, dt); }
    if (u.frozenT > 0 && u.alive && u.piloted) {
      u.frozenT -= dt; u.t += dt; u.vel.set(0, 0, 0);
      if (u.gashrT > 0) { u.gashrT -= dt; if (u.gashrT <= 0) { this.ejectPilot(u); return; } }
      if (Math.random() < 0.5) this.fx.sparks(_c.copy(u.pos).setY(u.pos.y + u.height * (0.3 + Math.random() * 0.6)), 2, 6, [0.6, 0.85, 1]);
      if (u.def.rig) u.animate(0, 0, false);
      u.update(dt);
      if (u.frozenT <= 0) this.msg(`${u.def.name} is moving again`, 2, false, 'sys');
      return;
    }
    const x0 = u.pos.x, z0 = u.pos.z;
    o.updateUnit.call(this, u, dt);
    if (u.alive && u.piloted && u.parts && u.faction === 'darken') {
      const lg = Math.min(u.parts.lLeg, u.parts.rLeg), k = lg < 0.12 ? 0.15 : lg < 0.3 ? 0.55 : 1;
      if (k < 1) { u.pos.x = x0 + (u.pos.x - x0) * k; u.pos.z = z0 + (u.pos.z - z0) * k; }
    }
  };
  P_.enemyFire = function (u, tpos, dt, tgt, dPlayer) {
    if (u.parts && (u.def.rig || u.def.gait) && Math.max(u.parts.lArm, u.parts.rArm) < 0.15) return;
    return o.enemyFire.call(this, u, tpos, dt, tgt, dPlayer);
  };
  P_.screenK = function (pp) { const s = this.screen; if (!s || s.t <= 0) return 1; return Math.hypot(pp.x - s.x, pp.z - s.z) < s.r ? 0.2 : 1; };

  // ----- HAWC weapons -----------------------------------------------------------------
  P_.updateHawc = function (dt, inp) {
    const P = this.player, m = P.mech;
    o.updateHawc.call(this, dt, inp);
    if (P.mode !== 'hawc' || P.mech !== m || this.state !== 'play') return;
    const busy = P.shutT > 0 || m.lockAnim > 0 || P.noPower, k = inp.keys, sfx = this.e.sfx;
    if (P.cap < 1 && !P.noPower && (P.cell ?? 1) > 0.02) { const r = Math.min(1 - P.cap, 0.45 * dt); P.cap += r; P.cell = Math.max(0, (P.cell ?? 1) - r * 0.03); }
    if (inp.pressed.has('KeyX')) { P.special = (P.special + 1) % SPECIALS.length; P.coilT = 0; this.msg(`${SPECIALS[P.special].name} selected`, 2, false, 'sys'); sfx.tone?.(740, 0.05, { type: 'square', gain: 0.04 }); }
    const sp = SPECIALS[P.special].id; P.cd2 = (P.cd2 || 0) - dt;
    if (sp === 'laser' && k.has('KeyR') && !busy && P.cd2 <= 0) {
      if (P.cap < 0.3) { if (inp.pressed.has('KeyR')) this.msg('Capacitor charging', 1.5, false, 'sys'); }
      else { P.cap -= 0.3; P.cd2 = 0.32; P.heat += 6; this.fireLaser(); }
    }
    if (sp === 'arc' && inp.pressed.has('KeyR') && !busy) {
      if (P.arcs <= 0) this.msg('No arc shells left', 2, false, 'sys');
      else {
        P.arcs--; P.heat += 4; const mz = this.muzzle(m, 'Shoulder_R_015', 6.4), dir = V().subVectors(this.aim.point, mz).normalize(); dir.y += 0.04; dir.normalize();
        this.fire({ owner: 'player', faction: this.playerFaction(), pos: mz, dir, speed: 110, dmg: 0, color: 0x9fd8ff, w: 0.5, len: 1.2, life: 6, grav: 1, arc: true });
        this.fx.muzzle(mz, dir, 1.4); sfx.missile(); this.stats.shots++;
      }
    }
    if (sp === 'coil') {
      if (k.has('KeyR') && !busy && P.slugs > 0) {
        P.coilT = Math.min(1.5, P.coilT + dt);
        if (Math.random() < 0.4) this.fx.sparks(this.muzzle(m, 'LowerArm_R_017', 4.4), 1, 3, [0.7, 0.85, 1]);
        P.coilHum = (P.coilHum || 0) - dt; if (P.coilHum <= 0) { P.coilHum = 0.25; sfx.tone?.(200 + P.coilT * 400, 0.25, { type: 'sawtooth', gain: 0.025, to: 260 + P.coilT * 420 }); }
      } else if (P.coilT > 0) { if (P.coilT >= 1.2) this.fireCoil(); else this.msg('Coil not charged. Hold R for 1.5 s.', 2, false, 'sys'); P.coilT = 0; }
      if (inp.pressed.has('KeyR') && P.slugs <= 0) this.msg('No slugs left', 2, false, 'sys');
    } else P.coilT = 0;
    if (sp === 'tether' && inp.pressed.has('KeyR') && !busy) this.toggleTether();
    this.updateTether(dt);
    if (inp.pressed.has('KeyC')) this.dustScreen();
    if (inp.pressed.has('KeyT')) { P.top = !P.top; this.msg(P.top ? 'Missiles set to top attack. They climb, then dive on the roof armour.' : 'Missiles set to direct', 2.5, false, 'sys'); }
    this.updateCarry(dt, inp);
    if (inp.pressed.has('KeyZ')) this.orderWing();
  };
  P_.fireLaser = function () {
    const m = this.player.mech, mz = this.muzzle(m, 'LowerArm_L_014', 4.4), ng = this.lineOfFire(mz, this.aim.point), dir = V().subVectors(this.aim.point, mz).normalize();
    this.fire({ owner: 'player', faction: this.playerFaction(), pos: mz, dir, noGround: ng, speed: 1800, dmg: 34, color: 0xcfeaff, w: 0.14, len: 46, life: 0.45, laser: true });
    this.fx.flash?.(mz, 500, 0.06, 0x9fd0ff); this.e.sfx.tone?.(1500, 0.12, { type: 'sawtooth', gain: 0.05, to: 600 }); this.stats.shots++;
    if (this.disguised()) this.compromise();
  };
  P_.fireCoil = function () {
    const P = this.player, m = P.mech; P.slugs--; P.heat += 18;
    const mz = this.muzzle(m, 'LowerArm_R_017', 4.4), ng = this.lineOfFire(mz, this.aim.point), dir = V().subVectors(this.aim.point, mz).normalize();
    this.fire({ owner: 'player', faction: this.playerFaction(), pos: mz, dir, noGround: ng, speed: 1100, dmg: 150, color: 0xeaf6ff, w: 0.32, len: 34, life: 0.9, pierce: true });
    this.fx.muzzle(mz, dir, 2.2); this.fx.flash?.(mz, 1400, 0.1, 0xcfe6ff); this.e.sfx.boom(0.6, 0); this.shake += 0.35; this.stats.shots++;
    if (this.disguised()) this.compromise();
  };
  P_.arcBurst = function (at) {
    this.fx.sparks(at, 30, 14, [0.6, 0.85, 1]); this.fx.flash?.(at, 2600, 0.25, 0x9fd0ff); this.e.sfx.boom(0.5, at.distanceTo(this.camera.position));
    let n = 0;
    for (const u of this.units) {
      if (!u.alive || !u.piloted || u.faction !== 'darken') continue;
      if (_a.copy(u.pos).setY(u.pos.y + u.height * 0.5).distanceTo(at) < 8 + u.radius) { u.frozenT = 6; u.aggro = 10; if (!n++) this.msg(`${u.def.name} frozen for six seconds. Get in close.`, 4, false, 'sys'); }
    }
    if (!n) this.msg('Arc shell missed', 2, false, 'sys');
  };
  P_.impact = function (p, kind, target) {
    if (p.arc) { if (kind !== 'shield') this.arcBurst(p.pos); return; }
    if (p.top && kind === 'unit') p.dmg *= 1.5;
    if (p.pierce) { this._pierce = true; try { return o.impact.call(this, p, kind, target); } finally { this._pierce = false; } }
    return o.impact.call(this, p, kind, target);
  };
  P_.damage = function (t, dmg, owner, at) {
    if (this._pierce && t && t.sh) { const was = t.sh.on; t.sh.on = false; try { return o.damage.call(this, t, dmg, owner, at); } finally { t.sh.on = was; } }
    return o.damage.call(this, t, dmg, owner, at);
  };
  P_.missile = function (q) {
    const P = this.player;
    if (q.owner === 'enemy' && this.screen?.t > 0 && q.target === P.mech && this.screenK(P.mech.pos) < 1) q = { ...q, target: null };
    if (q.owner === 'player' && P.top && q.target) {
      const real = q.target, proxy = { p: null, get alive() { return real.alive !== false; },
        center(out) { if (real.center) real.center(out); else out.copy(real.pos).setY(real.pos.y + (real.h || 4) * 0.5); const m = proxy.p; if (m && Math.hypot(out.x - m.pos.x, out.z - m.pos.z) > 45) out.y += 70; return out; } };
      const p = o.missile.call(this, { ...q, target: proxy }); proxy.p = p; p.top = true; return p;
    }
    return o.missile.call(this, q);
  };
  P_.dustScreen = function () {
    const P = this.player; if (P.screens <= 0) { this.msg('No dust canisters left', 2, false, 'sys'); return; }
    P.screens--; const f = this.focus(), m = P.mech;
    this.screen = { x: f.x, z: f.z, r: 24, t: 9 };
    for (let i = 0; i < 8; i++) this.later(i * 0.07, () => { const a = Math.random() * 6.28, d = 3 + Math.random() * 16, x = f.x + Math.cos(a) * d, z = f.z + Math.sin(a) * d; this.fx.dust(_c.set(x, this.H(x, z), z), 26, 6, 8, 0.9); });
    const fp = V().copy(f).setY(f.y + 14).addScaledVector(m.forward(_e), -20);
    for (let i = 0; i < 8; i++) this.later(i * 0.1, () => this.fx.sparks(_c.copy(fp).add(_d.set((Math.random() - 0.5) * 12, Math.random() * 6, (Math.random() - 0.5) * 12)), 6, 8, [1, 0.8, 0.4]));
    let n = 0; for (const p of this.proj) if (p.missile && p.owner === 'enemy') { p.target = null; p.point = fp.clone(); n++; }
    for (const u of this.units) if (u.faction === 'darken') u.aggro = Math.min(u.aggro || 0, 0);
    this.msg(n ? `Dust screen up. ${n} missile${n === 1 ? '' : 's'} pulled onto the flares.` : 'Dust screen up. They lose you for a few seconds.', 3, false, 'sys');
    this.e.sfx.missile();
  };
  P_.toggleTether = function () {
    const m = this.player.mech;
    if (this.tether) { this.releaseTether('Tether released'); return; }
    const u = this.aim.unit;
    if (!u || !u.alive || u === m || u.ally || this.aim.dist > 140) { this.msg('Tether needs a machine under the reticle within 140 m', 2.5, false, 'sys'); return; }
    const weak = !u.piloted || u.frozenT > 0 || crippled(u) || !(u.def.rig || u.def.gait);
    if (!weak) { this.msg('Too heavy while it can still walk. Freeze or cripple it first.', 3, false, 'sys'); return; }
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V()]), new THREE.LineBasicMaterial({ color: 0xd8d2c4 })); line.frustumCulled = false; this.scene.add(line);
    this.tether = { u, t: 12, line }; this.e.sfx.missile(); this.msg(`Tether on the ${u.def.name}. Walk back to drag it.`, 3, false, 'sys');
  };
  P_.releaseTether = function (why) { const T = this.tether; if (!T) return; this.scene.remove(T.line); T.line.geometry.dispose(); this.tether = null; if (why) this.msg(why, 2, false, 'sys'); };
  P_.updateTether = function (dt) {
    const T = this.tether; if (!T) return; const m = this.player.mech, u = T.u;
    T.t -= dt; if (!u.alive || T.t <= 0) { this.releaseTether(u.alive ? 'Tether released' : null); return; }
    const d = Math.hypot(m.pos.x - u.pos.x, m.pos.z - u.pos.z);
    if (d > 170) { this.releaseTether('Tether snapped'); return; }
    if (d > 14) { const s = Math.min(1, (d - 14) / 10) * 6 * dt; u.pos.x += (m.pos.x - u.pos.x) / d * s; u.pos.z += (m.pos.z - u.pos.z) / d * s; u.pos.y = this.H(u.pos.x, u.pos.z); if (Math.random() < 0.3) this.fx.dust(_d.copy(u.pos), 2, 1.5, 2, 0.3); }
    const a = this.muzzle(m, 'LowerArm_R_017', 4.4), b = u.center(_c), pos = T.line.geometry.attributes.position;
    pos.setXYZ(0, a.x, a.y, a.z); pos.setXYZ(1, b.x, b.y, b.z); pos.needsUpdate = true;
  };
  P_.updateCarry = function (dt, inp) {
    const P = this.player, m = P.mech, C = this.carried;
    if (C) { C.g.position.copy(m.pos).addScaledVector(m.forward(_e), 3.2).setY(m.pos.y + 3.4); C.g.rotation.y = m.yaw; }
    if (!inp.pressed.has('KeyG')) return;
    if (C) { this.carried = null; const v = V().copy(m.forward(_e)).multiplyScalar(24).addScaledVector(UP, 7 + P.pitch * 20); this.thrown.push({ c: C, v }); this.e.sfx.servo(); return; }
    let best = null, bd = 10; for (const c of this.crates) { if (c.fall) continue; const d = Math.hypot(c.x - m.pos.x, c.z - m.pos.z); if (d < bd) { bd = d; best = c; } }
    if (!best) { this.msg('Nothing to lift within reach', 2, false, 'sys'); return; }
    this.crates.splice(this.crates.indexOf(best), 1); this.carried = best; this.e.sfx.servo(); this.msg('Crate in the hand. G throws it.', 2.5, false, 'sys');
  };
  P_.updateThrown = function (dt) {
    for (let i = this.thrown.length - 1; i >= 0; i--) {
      const T = this.thrown[i], g = T.c.g; T.v.y -= 3.71 * dt; g.position.addScaledVector(T.v, dt); g.rotation.x += dt * 4;
      let hit = null; for (const u of this.units) { if (!u.alive || u.faction !== 'darken') continue; if (_a.copy(u.pos).setY(u.pos.y + u.height * 0.5).distanceTo(g.position) < u.radius + 1.5) { hit = u; break; } }
      if (hit) { this.damage(hit, 70, 'player', g.position.clone()); this.fx.explode(g.position, 0.5); this.scene.remove(g); this.thrown.splice(i, 1); this.addPoints(50, 'Crate thrown'); continue; }
      const gy = this.H(g.position.x, g.position.z);
      if (g.position.y <= gy) { const c = T.c; Object.assign(c, { x: g.position.x, z: g.position.z, y: gy, fall: false, t: 0 }); g.position.y = gy; g.rotation.x = 0; this.crates.push(c); this.fx.dust(g.position, 8, 2, 3, 0.4); this.thrown.splice(i, 1); }
    }
  };

  // ----- on foot -------------------------------------------------------------------
  P_.nearPow = function () { const P = this.player; let pow = null, pd = 3.4; for (const r of this.pows || []) { if (r.state !== 'kneel') continue; const p = r.fig.root.position, d = Math.hypot(p.x - P.footPos.x, p.z - P.footPos.z); if (d < pd) { pd = d; pow = r; } } return pow; };
  P_.takePow = function (pow) { this.scene.remove(pow.fig.root); this.pows.splice(this.pows.indexOf(pow), 1); this.stats.prisoners++; this.addPoints(200, `${pow.name} taken prisoner`); this.msg(`${pow.name} is cuffed. A crawler will collect them after the fight.`, 4, true, 'command'); this.e.sfx.pickup(); };
  P_.lanceTarget = function () {
    const P = this.player; let b = null, bd = 8.5;
    for (const u of this.units) { if (!u.alive || !u.piloted || u.faction !== 'darken' || !u.def.boardable) continue; if (!(u.frozenT > 0 || crippled(u))) continue; const d = Math.hypot(u.pos.x - P.footPos.x, u.pos.z - P.footPos.z) - u.radius * 0.5; if (d < bd) { bd = d; b = u; } }
    return b;
  };
  P_.updateFoot = function (dt, inp) {
    const P = this.player, cd0 = P.rifleCd, n0 = this.proj.length;
    const near = this.nearPow();
    if (near && inp.pressed.has('KeyE') && this.state === 'play') { inp.pressed.delete('KeyE'); this.takePow(near); }
    o.updateFoot.call(this, dt, inp);
    if (P.mode !== 'foot' || this.state !== 'play') { this.desMark(false); return; }
    if (inp.pressed.has('KeyB')) { P.rifleBurst = !P.rifleBurst; this.msg(P.rifleBurst ? 'PRIF44 on three-round burst' : 'PRIF44 on single shot', 2, false, 'sys'); }
    if (P.rifleBurst && P.rifleCd > cd0 + 0.001 && this.proj.length > n0) {
      const dmg = this.proj[this.proj.length - 1].dmg || 12; P.rifleCd *= 2.6;
      for (let i = 1; i <= 2; i++) this.later(i * 0.075, () => {
        if (P.mode !== 'foot') return; const eye = V().copy(P.footPos).setY(P.footPos.y + 1.4), dir = V().subVectors(this.aim.point, eye).normalize();
        dir.x += (Math.random() - 0.5) * 0.012; dir.y += (Math.random() - 0.5) * 0.012; dir.normalize();
        this.fire({ owner: 'player', faction: 'union', pos: eye.addScaledVector(dir, 0.6), dir, speed: 520, dmg, color: 0xcfe2ff, w: 0.06, len: 3, life: 0.8 }); this.e.sfx.rifle(); this.stats.shots++;
      });
    }
    // take a prisoner
    const pow = this.nearPow();
    if (pow) P.prompt = { key: 'E', text: `Take ${pow.name} prisoner` };
    else {
      const lt = this.lanceTarget();
      if (lt) {
        if (inp.keys.has('KeyE')) {
          P.lanceT += dt; const hp = _c.copy(lt.pos).setY(lt.pos.y + lt.height * 0.78);
          if (Math.random() < 0.7) this.fx.sparks(hp, 3, 7, [1, 0.6, 0.25]); this.fx.flash?.(hp, 600, 0.05, 0xffa060);
          P.lanceHum = (P.lanceHum || 0) - dt; if (P.lanceHum <= 0) { P.lanceHum = 0.18; this.e.sfx.noise?.(0.18, { f: 1800, type: 'bandpass', gain: 0.12 }); }
        } else P.lanceT = Math.max(0, P.lanceT - dt * 2);
        P.prompt = { key: 'E', text: `Hold to cut the ${lt.def.name} hatch · ${Math.round(Math.min(1, P.lanceT / 4) * 100)}%` };
        if (P.lanceT >= 4) { P.lanceT = 0; lt.frozenT = 0; this.msg(`Hatch cut. The ${lt.def.name} pilot is coming out.`, 4, false, 'sys'); this.ejectPilot(lt); }
      } else P.lanceT = 0;
    }
    // laser designator for the Ares Ring
    if (inp.rmb && this.aim.point && this.aim.point.distanceTo(P.footPos) < 600) {
      const left = (this.support.strike || 0) - (this.used.strike || 0);
      if (left <= 0) { if (inp.pressed.has('rmb')) this.msg('No orbital strikes left to guide', 2, false, 'sys'); this.desMark(false); }
      else { P.desT += dt; this.desMark(true, this.aim.point); P.prompt = { key: 'RMB', text: `Marking for the Ares Ring · ${Math.round(Math.min(1, P.desT / 1.6) * 100)}%` }; if (P.desT >= 1.6) { P.desT = 0; this.desMark(false); this.callStrike(this.aim.point.clone()); } }
    } else { P.desT = 0; this.desMark(false); }
    // breaching charge
    if (inp.pressed.has('KeyG')) {
      let s = null, bd = 10; for (const st of this.structs) { if (!st.alive || st.faction !== 'darken') continue; const d = Math.hypot(st.pos.x - P.footPos.x, st.pos.z - P.footPos.z) - (st.r || 0); if (d < bd) { bd = d; s = st; } }
      if (!s) this.msg('Breaching charges go on a Darken structure within 10 m', 3, false, 'sys');
      else if (P.charges <= 0) this.msg('No charges left', 2, false, 'sys');
      else {
        P.charges--; const dx = P.footPos.x - s.pos.x, dz = P.footPos.z - s.pos.z, dd = Math.hypot(dx, dz) || 1, r = Math.min(dd, (s.r || 2) * 0.9);
        const at = V().set(s.pos.x + dx / dd * r, 0, s.pos.z + dz / dd * r); at.y = this.H(at.x, at.z) + 0.15;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.3), new THREE.MeshStandardMaterial({ color: 0x3b3a36, roughness: 0.6 }));
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff4a2a, toneMapped: false })); led.position.y = 0.15; mesh.add(led); mesh.position.copy(at); this.scene.add(mesh);
        this.bombs.push({ mesh, led, s, at, t: 5 }); this.msg('Charge set. Five seconds. Move.', 3, false, 'sys'); this.e.sfx.lock();
      }
    }
  };
  P_.desMark = function (on, pt) {
    if (!this.desM) {
      if (!on) return;
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V()]), new THREE.LineBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.8 })); line.frustumCulled = false;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff6a4a, toneMapped: false })); this.scene.add(line, dot); this.desM = { line, dot };
    }
    const M = this.desM; M.line.visible = M.dot.visible = !!on; if (!on) return;
    const P = this.player, a = _a.copy(P.footPos).setY(P.footPos.y + 1.3), pos = M.line.geometry.attributes.position;
    pos.setXYZ(0, a.x, a.y, a.z); pos.setXYZ(1, pt.x, pt.y, pt.z); pos.needsUpdate = true; M.dot.position.copy(pt);
  };
  P_.callStrike = function (pt) {
    this.used.strike = (this.used.strike || 0) + 1; this.msg('Ares Ring: mark received. Rod away, three seconds.', 4, true); this.e.sfx.lock(); this.strikeMark = { pt, t: 3 };
    this.fire({ owner: 'player', faction: 'union', pos: pt.clone().setY(pt.y + 900), dir: new THREE.Vector3(0, -1, 0), speed: 300, dmg: 0, color: 0xfff4e0, w: 1.6, len: 60, life: 2.95 });
    this.later(3, () => { this.fx.explode(pt, 3.4); this.later(0.12, () => this.fx.explode(V().copy(pt).setY(pt.y + 6), 2)); this.splash(pt, 22, 650, 'player'); this.e.sfx.boom(3, pt.distanceTo(this.camera.position)); this.shake += 1.2; this.strikeMark = null; });
  };
  P_.backCellMesh = function (on) {
    const fig = this.pilotFig; if (!fig) return;
    if (!this.backCellM) {
      const g = new THREE.Group(), shell = new THREE.MeshStandardMaterial({ color: 0x3a3f44, metalness: 0.7, roughness: 0.35 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.46, 14), shell); g.add(body);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.12, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0x7dffa0, toneMapped: false })); g.add(ring);
      g.position.set(0.16, 1.18, -0.3); fig.root.add(g); this.backCellM = g;
    }
    this.backCellM.visible = on;
  };
  P_.updateCrates = function (dt) {
    const P = this.player, c0 = P.cells, foot = P.mode === 'foot';
    o.updateCrates.call(this, dt);
    if (foot && P.cells > c0 && !P.backCell) { P.cells--; P.backCell = true; this.backCellMesh(true); const last = this.msgs[this.msgs.length - 1]; if (last && /^Picked up/.test(last.text)) this.msgs.pop(); this.msg('Cell on your back. It goes into the next hull you board.', 4, false, 'sys'); }
  };

  // ----- capture, boarding, losses ----------------------------------------------------
  P_.ejectPilot = function (u) {
    const was = u.faction === 'darken', n0 = this.runners.length;
    o.ejectPilot.call(this, u);
    if (was && this.runners.length > n0) { const r = this.runners.pop(); r.name = DARKEN_PILOTS[(this.powN = (this.powN || 0) + 1) % DARKEN_PILOTS.length]; r.age = 0; r.state = 'run'; this.pows.push(r); }
  };
  P_.updatePows = function (dt) {
    const P = this.player;
    for (let i = this.pows.length - 1; i >= 0; i--) {
      const r = this.pows[i], p = r.fig.root.position; r.age += dt;
      const g = this.H(p.x, p.z); r.vy -= 3.71 * dt; p.y += r.vy * dt; if (p.y < g) { p.y = g; r.vy = 0; }
      const near = P.mode === 'foot' ? Math.hypot(P.footPos.x - p.x, P.footPos.z - p.z) : 1e9;
      if (r.state === 'run') {
        p.addScaledVector(r.vel, dt); r.fig.root.rotation.y = Math.atan2(r.vel.x, r.vel.z); r.fig.animate(this.time, 4.5, p.y > g + 0.1);
        if (r.age > 6 || near < 22) { r.state = 'kneel'; if (!this.powHint) { this.powHint = true; this.msg(`Darken pilot ${r.name} has stopped running. Get out, walk up and press E to take them.`, 6, false, 'sys'); } }
      } else {
        r.fig.animate(this.time, 0, false); if (near < 60) r.fig.root.rotation.y = Math.atan2(P.footPos.x - p.x, P.footPos.z - p.z);
        if (r.age > 70 && near > 40) { this.scene.remove(r.fig.root); this.pows.splice(i, 1); this.msg(`${r.name} got away. They will be back in another HAWC.`, 4, false, 'sys'); }
      }
    }
  };
  P_.board = function (u) {
    const P = this.player, first = u.type !== 'striker' && !u.claimed && !u.ally;
    const k = u.maxHp ? u.hp / u.maxHp : 1, parts = u.parts ? Object.values(u.parts).reduce((a, b) => a + b, 0) / 6 : 1;
    o.board.call(this, u);
    if (first) { u.claimed = true; const q = clamp(k * parts, 0, 1); this.addPoints(Math.round(200 + 800 * q), `Hull taken ${Math.round(q * 100)}% intact`); this.stats.hulls.push({ type: u.type, name: u.def.name, k: +q.toFixed(2) }); }
    if (P.backCell) { P.backCell = false; this.backCellMesh(false); P.cell = 1; P.noPower = false; this.msg('Back cell swapped in. Full power.', 3, false, 'sys'); }
    this.releaseTether();
  };
  P_.kill = function (u, owner) {
    const mine = u === this.player.mech, r = o.kill.call(this, u, owner);
    if (u.ally) { this.stats.wingLost = true; if (this.wing === u) this.wing = null; this.msg(`${u.name} is down. Nothing on the channel.`, 6, true, 'command'); }
    else if (owner === 'ally' && u.faction === 'darken') { this.addPoints(150, `Wingman: ${u.def.name} down`); if (Math.random() < 0.6) this.later(0.8, () => this.msg(`Got the ${u.def.name}.`, 3, true, 'wing')); }
    if (mine && this.reserve > 0 && !this.reserveSent) { this.reserveSent = true; this.later(6, () => this.sendReserve()); }
    if (this.tether?.u === u) this.releaseTether();
    return r;
  };
  P_.end = function (won, title, reason) {
    const was = this.state; o.end.call(this, won, title, reason);
    if (was === 'end' || !this.result) return;
    const s = this.result.stats, st = this.myStriker;
    Object.assign(s, { prisoners: this.stats.prisoners || 0, hulls: this.stats.hulls || [], wingLost: !!this.stats.wingLost, wingFlew: !!this.stats.wingFlew, reserveUsed: !!this.stats.reserveUsed, hull: st && st.alive ? +(st.hp / st.maxHp).toFixed(2) : 0.35 });
  };

  // ----- per-frame + HUD -------------------------------------------------------------
  P_.update = function (dtRaw) {
    o.update.call(this, dtRaw);
    if (this.state === 'loading' || !this.pows) return;
    const dt = Math.min(0.1, dtRaw) * (this.state === 'end' ? 0.35 : 1);
    const S = this.screen; if (S && S.t > 0) { S.t -= dt; if (Math.random() < 0.7) { const a = Math.random() * 6.28, d = Math.random() * S.r, x = S.x + Math.cos(a) * d, z = S.z + Math.sin(a) * d; this.fx.dust(_c.set(x, this.H(x, z), z), 2, 4, 7, 0.6); } }
    this.updatePows(dt); this.updateCrawlers(dt); this.updateThrown(dt);
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i]; b.t -= dt; b.led.visible = (b.t * (b.t < 2 ? 8 : 3)) % 1 > 0.5;
      if (b.t <= 0) { this.scene.remove(b.mesh); this.bombs.splice(i, 1); this.fx.explode(b.at, 1.4); this.e.sfx.boom(1.4, b.at.distanceTo(this.camera.position)); this.shake += 0.4; if (b.s.alive) this.damage(b.s, (b.s.maxHp || b.s.hp || 400) * 0.45, 'player', b.at); this.splash(b.at, 8, 120, 'player'); }
    }
    if (this.player.mode !== 'hawc' && this.tether) this.releaseTether();
    if (this.player.mode !== 'hawc' && this.carried) { const c = this.carried; this.carried = null; Object.assign(c, { x: c.g.position.x, z: c.g.position.z, y: this.H(c.g.position.x, c.g.position.z), fall: true, vy: 0, t: 0 }); this.crates.push(c); }
  };
  P_.hudState = function () {
    const h = o.hudState.call(this), P = this.player, inH = P.mode === 'hawc', w = this.wing, ex = [];
    if (!this.pows) return h;
    if (inH) {
      const sp = SPECIALS[P.special || 0];
      const cnt = sp.id === 'laser' ? `Cap ${pctS(P.cap)}` : sp.id === 'arc' ? String(P.arcs) : sp.id === 'coil' ? (P.coilT > 0 ? `Charge ${pctS(P.coilT / 1.5)}` : String(P.slugs)) : this.tether ? 'Attached' : 'Ready';
      const rdy = sp.id === 'laser' ? P.cap : sp.id === 'arc' ? P.arcs / 3 : sp.id === 'coil' ? (P.coilT > 0 ? P.coilT / 1.5 : P.slugs / 8) : 1;
      ex.push({ key: 'R', name: `${sp.name} · X to switch`, count: cnt, ready: pctS(rdy) });
      ex.push({ key: 'C', name: 'Dust screen and flares', count: String(P.screens), ready: pctS(P.screens / 3) });
      if (this.carried) ex.push({ key: 'G', name: 'Throw the crate', count: 'Held', ready: '100%' });
    } else {
      ex.push({ key: 'RMB', name: 'Laser designator', count: String(Math.max(0, (this.support.strike || 0) - (this.used.strike || 0))), ready: pctS(P.desT / 1.6) });
      ex.push({ key: 'G', name: 'Breaching charge', count: String(P.charges), ready: pctS(P.charges / 2) });
      if (P.backCell) ex.push({ key: '+', name: 'Cell on your back', count: '1', ready: '100%' });
    }
    if (w && w.alive) ex.push({ key: 'Z', name: `${w.name.split(' ').slice(-1)[0]} · ${ORDER_NAME[w.order]}`, count: pctS(w.hp / w.maxHp), ready: pctS(w.hp / w.maxHp) });
    ex.push({ key: '3 4', name: 'Crawler: cells, repair', count: String(Math.max(0, this.support.crawl - this.used.crawl)), ready: pctS((this.support.crawl - this.used.crawl) / (this.support.crawl || 1)) });
    let aimPart = '';
    const a = this.aim?.unit;
    if (a && a.alive && a.faction === 'darken' && this.aim.point && this.aim.dist < 450) {
      const part = region(a, this.aim.point), k = a.parts ? a.parts[part] : 1;
      aimPart = a.frozenT > 0 ? `${a.def.name} frozen ${Math.ceil(a.frozenT)} s` : `${PART_NAME[part]} ${pctS(k)}${crippled(a) ? ' · crippled' : ''}`;
    }
    return { ...h, extraW: ex, top: !!P.top, rifleBurst: !!P.rifleBurst, aimPart };
  };
}
