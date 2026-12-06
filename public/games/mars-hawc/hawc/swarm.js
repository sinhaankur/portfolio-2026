// Darken swarm net: the enemy squad shares one small learner that studies how the player fights each level and picks squad tactics to match.
// Two parts, both saved per level in localStorage:
//  1. Player model: running averages of how you fight (range you shoot from, which way you circle, speed, time in the air, time on foot).
//  2. Tactic bandit (UCB1): every 14 s the squad plays one tactic and scores it by damage done to you minus its own losses.
// Mastery (0..1) grows with sorties, wins and time on a level. Low mastery = one dumb tactic and weak aim; high = the full set plus a counter built from the model.
import { clamp } from './lib.js?v=61';

const KEY = 'hawc.swarm.v1', EPOCH = 14, ARMS = ['rush', 'standoff', 'pincer', 'counter'];
const NAMES = { rush: 'rushing you', standoff: 'holding at range', pincer: 'splitting to both flanks', counter: 'moving to cut you off' };
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { levels: {} }; } catch (e) { return { levels: {} }; } };
const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
const blank = () => ({ plays: 0, wins: 0, secs: 0, n: 0, range: 70, bias: 0, speed: 0.5, air: 0, foot: 0, arms: {} });
const masteryOf = (L, t = 0) => 1 - Math.exp(-(L.plays + 1.5 * L.wins + (L.secs + t) / 240) / 4);
export const swarmReport = () => { const d = read(), o = {}; for (const k in d.levels) o[k] = { ...d.levels[k], mastery: +masteryOf(d.levels[k]).toFixed(2) }; return o; };
export const swarmReset = () => { try { localStorage.removeItem(KEY); } catch (e) {} };

export function installSwarm(Mission) {
  const P_ = Mission.prototype, o = { load: P_.load, update: P_.update, damage: P_.damage, end: P_.end };
  const ema = (a, b, k) => a + (b - a) * k;

  P_.load = async function (...a) {
    const db = read(), id = this.L.sid || this.L.id || 'x', L = db.levels[id] = Object.assign(blank(), db.levels[id]);
    for (const k of ARMS) L.arms[k] = L.arms[k] || { n: 0, r: 0 };
    const m0 = masteryOf(L), f = 0.8 + 0.45 * m0; // first sortie on a level: 0.8x threat; a studied level: up to 1.25x
    this.swarm = { db, id, L, f, arm: 'rush', t: EPOCH * 0.5, dealt: 0, lost: 0, st: 0, last: null, shots: 0, told: false };
    this.diff *= f; this.adapt *= f;
    return o.load.apply(this, a);
  };

  P_.swarmMastery = function () { return masteryOf(this.swarm.L, this.time); };
  const attackers = (M) => M.units.filter((u) => u.alive && u.piloted && u.faction === 'darken' && ['rush', 'flank', 'snipe'].includes(u.role));

  // Turn the chosen tactic into roles and circling directions for each attacker.
  P_.swarmApply = function () {
    const S = this.swarm, L = S.L, us = attackers(this); let arm = S.arm;
    if (arm === 'counter') arm = L.range > 95 ? 'rush' : L.range < 55 ? 'standoff' : 'pincer'; // close on a sniper, stand off from a brawler
    const side = S.arm === 'counter' && Math.abs(L.bias) > 0.15 ? -Math.sign(L.bias) : 0; // circle the way you drift, to stay in front of you
    us.forEach((u, i) => {
      if (arm === 'rush') u.role = 'rush';
      else if (arm === 'standoff') u.role = (u.def.range || 0) > 150 ? 'snipe' : 'flank';
      else { u.role = i % 3 === 0 ? 'rush' : 'flank'; u.strafeDir = side && i % 4 ? side : i % 2 ? 1 : -1; u.strafeT = EPOCH; }
    });
  };

  P_.swarmTick = function (dt) {
    const S = this.swarm, L = S.L, P = this.player; if (!S) return;
    // --- 1. study the player (twice a second)
    S.st -= dt;
    if (S.st <= 0) {
      S.st = 0.5; const pos = P.mode === 'hawc' ? P.mech.pos : P.footPos, hs = this.hostiles();
      if (hs.length) {
        let cx = 0, cz = 0, near = 1e9; for (const u of hs) { cx += u.pos.x; cz += u.pos.z; near = Math.min(near, Math.hypot(u.pos.x - pos.x, u.pos.z - pos.z)); }
        cx = cx / hs.length - pos.x; cz = cz / hs.length - pos.z; const cd = Math.hypot(cx, cz) || 1;
        if (near < 320) {
          const k = 0.04; L.n++;
          if (S.last) { const vx = (pos.x - S.last.x) * 2, vz = (pos.z - S.last.z) * 2, sp = Math.hypot(vx, vz); L.speed = ema(L.speed, clamp(sp / 12, 0, 1), k); if (sp > 1.5) L.bias = ema(L.bias, clamp((cx * vz - cz * vx) / cd / sp, -1, 1), k); }
          L.air = ema(L.air, P.mode === 'hawc' && P.mech.airborne ? 1 : 0, k); L.foot = ema(L.foot, P.mode === 'foot' ? 1 : 0, k);
          if (this.stats.shots > S.shots) L.range = ema(L.range, clamp(near, 10, 300), 0.08);
        }
      }
      S.shots = this.stats.shots; S.last = { x: pos.x, z: pos.z };
    }
    // --- 2. score the last tactic, pick the next
    S.t -= dt; if (S.t > 0) return; S.t = EPOCH;
    const us = attackers(this); if (!us.length) return;
    const a = L.arms[S.arm], r = clamp(S.dealt * 3 - S.lost * 0.5, -1, 1); a.n++; a.r += (r - a.r) / Math.min(a.n, 12); S.dealt = S.lost = 0;
    const m = this.swarmMastery(), pool = m < 0.25 ? ['rush'] : m < 0.5 ? ['rush', 'standoff', 'pincer'] : ARMS;
    const N = pool.reduce((s, k) => s + L.arms[k].n, 0); let best = pool[0], bs = -1e9;
    for (const k of pool) { const q = L.arms[k], sc = (q.n ? 0 : 5) + q.r + 0.6 * Math.sqrt(Math.log(N + 1) / (q.n + 1)) + (k === 'counter' ? Math.min(0.3, L.n / 2000) : 0); if (sc > bs) { bs = sc; best = k; } }
    if (best !== S.arm && us.length > 1 && m >= 0.25) this.msg('Darken net is adapting: ' + NAMES[best] + '.', 4);
    S.arm = best; this.swarmApply();
  };

  P_.update = function (dt) {
    o.update.call(this, dt);
    const S = this.swarm; if (!S || this.state !== 'play') return;
    if (!S.told && this.time > 9) { S.told = true; const L = S.L; this.msg(L.plays ? `Darken has studied ${L.plays} of your sorties here. Expect them sharper.` : 'Darken has no file on you here yet. They will be slow to react.', 6, true); }
    this.swarmTick(dt);
  };

  P_.damage = function (t, dmg, owner, at) {
    const S = this.swarm, P = this.player;
    if (S && t && t.alive && dmg > 0) { if (t === P.mech && P.mode === 'hawc') S.dealt += dmg / (t.maxHp || 1000); else if (owner === 'player' && t.maxHp && t.faction === 'darken') S.lost += dmg / t.maxHp; }
    return o.damage.call(this, t, dmg, owner, at);
  };

  P_.end = function (won, ...a) {
    const S = this.swarm;
    if (S && this.state !== 'end') { const L = S.L; L.plays++; if (won) L.wins++; L.secs = Math.min(3600, L.secs + this.time); write(S.db); }
    return o.end.call(this, won, ...a);
  };
}
