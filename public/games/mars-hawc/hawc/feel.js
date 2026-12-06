// Weapon and motion feel: each weapon type lands differently, hulls lean with the slope, flinch from hits and rock back when they fire.
import { clamp } from './lib.js?v=61';

export function installFeel(Mission) {
  const P_ = Mission.prototype, o = { update: P_.update, impact: P_.impact, damage: P_.damage };
  const n = { set() { return this; } };

  P_.update = function (...a) {
    const r = o.update.apply(this, a);
    if (!this.world?.normalAt || !this._fn) this._fn = this.units[0]?.pos.clone();
    const N = this._fn; if (!N) return r;
    for (const u of this.units) {
      if (!u.alive || u.def.tank || u.def.hover) { u.tiltP = 0; u.tiltR = 0; continue; }
      if (u.airborne) { u.tiltP = 0; u.tiltR = 0; continue; }
      this.world.normalAt(u.pos.x, u.pos.z, N);
      const s = Math.sin(u.yaw), c = Math.cos(u.yaw), ny = Math.max(0.2, N.y);
      u.tiltP = clamp(Math.atan2(N.x * s + N.z * c, ny) * 0.5, -0.14, 0.14);
      u.tiltR = clamp(-Math.atan2(N.x * c - N.z * s, ny) * 0.5, -0.14, 0.14);
    }
    return r;
  };

  P_.damage = function (t, dmg, owner, at) {
    if (t && !t.kind && t.alive && at && dmg > 0 && t.hitFrom) t.hitFrom(at, dmg);
    return o.damage.call(this, t, dmg, owner, at);
  };

  // Shell: ground shock, dust skirt, shake by distance. Pulse bolt: hot flash and sizzle, no blast. Autocannon: sparks and the odd ricochet. Missile: late smoke.
  P_.impact = function (p, kind, target) {
    if (kind && kind !== 'shield' && !p.gashr) {
      const at = p.pos, d = at.distanceTo(this.camera.position), sfx = this.e.sfx, fx = this.fx;
      if (p.beam) { fx.flash(at, kind === 'ground' ? 1200 : 2600, 0.14, p.color); fx.sparks(at, 5, 5, [1, 0.4, 0.32]); sfx.sizzle(d); }
      else if (p.missile) { const q = at.clone(); this.later(0.5, () => fx.smoke(q, 6, 0.07, 5, 5)); this.shake += 0.25 * Math.max(0, 1 - d / 90); }
      else if (p.splash) {
        this.shake += 0.5 * Math.max(0, 1 - d / 130);
        const g = this.H(at.x, at.z); if (at.y - g < 5) { const q = at.clone().setY(g); fx.dust(q, 16, 7, 5.5, 0.42); this.later(0.35, () => fx.dust(q, 8, 10, 7, 0.25)); }
      } else if (kind === 'ground') { fx.sparks(at, 3, 18); if (Math.random() < 0.3) sfx.ricochet(d); }
    }
    return o.impact.call(this, p, kind, target);
  };
  void n;
}
