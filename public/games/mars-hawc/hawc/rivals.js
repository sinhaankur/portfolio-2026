// Enemy pilots with names and temperaments. They talk on the open channel, panic, bargain, quit,
// and the named aces remember you between missions. Also the Act II kill-code event.
import { loadCampaign, held } from './campaign.js?v=61';

const KEY = 'marsHawc.rivals.v1';
const loadBook = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
const saveBook = (b) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) {} };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

// Rank-and-file temperaments. quit: chance they power down and climb out when badly hurt.
const KIND = {
  veteran: { w: 0.3, quit: 0, at: 0,
    spot: ['Contact. One Striker, walking like it owns the place.', 'Eyes on the Striker. Spread out, make it turn.'],
    hurt: ['Taking hits. Still in it.', 'Left side is gone. Keep firing.'],
    taunt: ['His armour is opening up. Push now.', 'He is slowing. Close in.'],
    lost: ['{dead} is down. Close the gap.', 'Lost {dead}. Hold your lanes.'],
    out: ['Fine. It is yours. You will not keep it long.', "Out. Don't shoot. I know how this ends."] },
  hothead: { w: 0.25, quit: 0, at: 0,
    spot: ['There it is. Mine.', "Striker on the ridge. Nobody touch it, it's mine."],
    hurt: ['That all you have?', 'Lucky. Do it again.'],
    taunt: ["Hear that? That's your armour.", 'Agency pilots. You fight like the paperwork is watching.'],
    lost: ["They got {dead}! I'm going in.", "{dead}! You're mine for that."],
    out: ['Get your hands off my machine!', "This doesn't count. You hear me?"] },
  green: { w: 0.25, quit: 0.75, at: 0.32,
    spot: ['Is that a Striker? Nobody said Strikers.', 'Contact. I think. Contact.'],
    hurt: ["I'm hit. I'm hit, what do I do?", 'Warning lights everywhere.'],
    low: ["I'm done. Powering down. Don't shoot.", "Out, I'm getting out!"],
    taunt: ['I got him! I think I got him.'],
    lost: ['{dead}? {dead}, answer me.', 'They killed {dead}. They actually killed him.'],
    out: ["Don't shoot. I was on the ice crew a month ago.", 'Take it. I never wanted it.'] },
  merc: { w: 0.12, quit: 0.5, at: 0.22,
    spot: ['Contract says hold the line. Holding the line.', "Striker. That's hazard pay."],
    hurt: ['Repairs come out of my share.', 'Not paid enough for this.'],
    low: ["Contract's void. I'm walking."],
    taunt: ['Nothing personal. Just the rate.'],
    lost: ["{dead}'s share goes to the pot.", 'One less on the payroll.'],
    out: ["Take it. It's leased.", 'Tell Darken to bill you.'] },
  zealot: { w: 0.08, quit: 0, at: 0,
    spot: ['The Founder sees you, agency.', 'Mars was never yours.'],
    hurt: ['Pain is a price. I pay it.'],
    taunt: ['Your agency sold you a ticket home. There are no tickets.'],
    lost: ['{dead} goes up the well first.'],
    out: ['The Founder will remember your face.', 'You can take the machine. Not the work.'] },
};
const CALLS = ['Rook', 'Tally', 'Burr', 'Sable', 'Pike', 'Gauge', 'Moth', 'Flint', 'Dray', 'Cinder', 'Hollis', 'Juno', 'Brask', 'Wick'];

// Named aces. Vex is Noor Kale's old wingman from the Striker trials. All fictional.
export const ACES = [
  { id: 'mother', call: 'Mother', name: 'Dagny Holt', kind: 'veteran', hp: 1.6, from: 0,
    intro: ["Easy, kid. Let's see what the agency taught you."],
    back: { ejected: ['Kid stole my machine at {site}. Kid is good.'], won: ['Back again, kid? {site} went my way.'], escaped: ["{site} left me a limp. You'll pay for the limp."] },
    taunt: ["Breathe, kid. You're rushing.", 'Watch your heat. I am.'], low: ["Old girl's done. So am I."],
    out: ['Look after her. She pulls left.'], dead: "Mother is down. Darken's oldest pilot." },
  { id: 'ledger', call: 'Ledger', name: 'Casimir Oduya', kind: 'merc', hp: 1.5, from: 1,
    intro: ['Kale. Your bounty went up again.'],
    back: { ejected: ['That hull you took at {site} came out of my pay.'], won: ["{site} paid well. Let's do it again."], escaped: ['{site} cost me a knee actuator. Billing you.'] },
    taunt: ['Every round you take is cheaper than the last.'], low: ['Bad trade. Closing the position.'],
    out: ['Keep it. Darken overcharged me anyway.'], dead: 'Ledger is down. His contract dies with him.' },
  { id: 'vex', call: 'Vex', name: 'Elias Varga', kind: 'rival', hp: 1.8, from: 3,
    intro: ['Kite. I knew they would send you.', 'Hello, Noor. Still flying it by the manual?'],
    back: { ejected: ['You took my machine at {site}. I want it back.', 'Last time you pulled me out like luggage. Not again.'], won: ['{site} again? You lost there too.'], escaped: ["We didn't finish at {site}."] },
    taunt: ['You taught me that turn, Noor.', 'You hesitate before you commit. You always did.', "They'll leave you here when the window opens. You know that."],
    low: ['Not today.', 'Enough. Next time.'],
    out: ['Ask them how much ice is left, Noor. Ask them.', 'You think I left for money?'], dead: "Vex is down. Elias Varga is gone." },
  { id: 'saint', call: 'Saint', name: 'Teodor Quill', kind: 'zealot', hp: 1.6, from: 6,
    intro: ['The Founder asked for you by name.'],
    back: { ejected: ['You pulled me from my machine at {site}. I forgave you. He did not.'], won: ['{site} was a lesson. Here is another.'], escaped: ['I walked away at {site}. I was told to.'] },
    taunt: ['Your ice will not last. He has the real numbers.', 'There are fewer seats home than your agency told you.'], low: ['I go where I am sent.'],
    out: ['Read the survey, pilot. Then pray.'], dead: "Saint is down. The Founder lost his voice on the ground." },
];

export function installRivals(Mission) {
  const P_ = Mission.prototype, o = {};
  for (const k of ['load', 'update', 'kill', 'ejectPilot', 'speaker', 'end']) o[k] = P_[k];

  P_.speaker = function (text, voice, who) {
    if (who && typeof who === 'object') return { text, ...who };
    return o.speaker.call(this, text, voice, who);
  };

  P_.load = async function (...a) {
    const r = await o.load.apply(this, a);
    const c = loadCampaign(), act = c ? held(c).length : 0, book = loadBook();
    const met = Object.values(book).reduce((n, b) => n + (b.met || 0), 0);
    this.riv = { book, act, ace: null, A: null, talkT: 3, playT: 0, calls: [...CALLS].sort(() => Math.random() - 0.5), ph: [0.6, 0.3], codeAt: act >= 3 ? 45 + Math.random() * 50 : -1 };
    if (this.goal !== 'assault') {
      const ok = ACES.filter((x) => book[x.id]?.last !== 'killed' && (act >= x.from || met >= x.from * 2));
      const grudge = ok.filter((x) => book[x.id]?.last && book[x.id].last !== 'killed');
      this.riv.A = (grudge.length && Math.random() < 0.5 ? pick(grudge) : ok.sort((p, q) => (book[p.id]?.met || 0) - (book[q.id]?.met || 0))[0]) || null;
    }
    return r;
  };

  P_.rivSay = function (u, line, force) {
    const R = this.riv; if (!line || (!force && R.talkT > 0)) return;
    R.talkT = 5 + Math.random() * 3;
    const call = u.ace ? u.ace.call : u.call;
    this.msg(line, 6, false, { name: u.ace ? `${call} · ${u.ace.name}` : call, role: 'Darken · open channel', init: call.slice(0, 2).toUpperCase() });
  };
  const lines = (u, k) => (u.ace && u.ace[k]) || KIND[u.pers]?.[k];

  P_.rivAssign = function (u) {
    const R = this.riv;
    if (R.A && !R.ace && (u.def.rig || u.def.gait || u.maxHp >= 900)) {
      R.ace = u; u.ace = R.A; u.pers = R.A.kind === 'rival' ? 'hothead' : R.A.kind; u.call = R.A.call;
      u.maxHp *= R.A.hp; u.hp = u.maxHp;
      const b = R.book[R.A.id] = R.book[R.A.id] || { met: 0 }; b.met++; saveBook(R.book);
      if (b.last) this.later(5, () => this.msg(`${R.A.call} is on this field. ${R.A.name}, the one from ${b.site}.`, 6, true));
      return;
    }
    let r = Math.random(), k = 'veteran';
    for (const [n, K] of Object.entries(KIND)) { if ((r -= K.w) <= 0) { k = n; break; } }
    u.pers = k; u.call = R.calls.length ? R.calls.pop() : 'Darken ' + (this.units.indexOf(u) + 1);
    if (k === 'hothead' && u.role !== 'sentry') u.role = 'rush';
  };

  P_.update = function (dtRaw) {
    o.update.call(this, dtRaw);
    const R = this.riv; if (!R || this.state !== 'play') return;
    const dt = Math.min(dtRaw, 0.1), P = this.player, f = this.focus();
    R.talkT -= dt; R.playT += dt;
    for (const u of this.units) {
      if (!u.alive || !u.piloted || u.faction !== 'darken') continue;
      if (!u.pers) this.rivAssign(u);
      const d = Math.hypot(u.pos.x - f.x, u.pos.z - f.z), k = u.hp / u.maxHp;
      if (!u.spotted && d < 210) {
        u.spotted = true; const b = u.ace && R.book[u.ace.id];
        if (u.ace) this.rivSay(u, fill(pick(b && b.last && b.met > 1 && u.ace.back[b.last] ? u.ace.back[b.last] : u.ace.intro), { site: b?.site || 'the last site' }), true);
        else if (Math.random() < 0.4) this.rivSay(u, pick(lines(u, 'spot')));
      }
      if (!u.saidHurt && k < 0.55) { u.saidHurt = true; if (u.ace || Math.random() < 0.5) this.rivSay(u, pick(lines(u, 'hurt') || lines(u, 'taunt'))); }
      const K = KIND[u.pers], quitAt = u.ace ? 0.2 : K?.at || 0;
      if (!u.quitRoll && quitAt && k < quitAt) {
        u.quitRoll = true;
        if (u.ace || Math.random() < K.quit) {
          this.rivSay(u, pick(lines(u, 'low')), true);
          this.later(1.4, () => { if (u.alive && u.piloted && u.faction === 'darken') { u.quit = true; this.ejectPilot(u); } });
        }
      }
    }
    // Taunts when your armour drops past 60% and 30%
    const m = P.mech;
    if (P.mode === 'hawc' && m?.maxHp && R.ph.length && m.hp / m.maxHp < R.ph[0]) {
      R.ph.shift(); let best = null, bd = 260;
      for (const u of this.units) { if (!u.alive || !u.piloted || u.faction !== 'darken' || !u.pers) continue; const d = Math.hypot(u.pos.x - f.x, u.pos.z - f.z) - (u.ace ? 120 : 0); if (d < bd) { bd = d; best = u; } }
      if (best) this.rivSay(best, pick(lines(best, 'taunt')), true);
    }
    // Act II onward: Darken transmits the kill code and anything it built shuts down mid-fight
    if (R.codeAt > 0 && R.playT > R.codeAt && P.mode === 'hawc' && m?.type === 'striker' && !(P.shutT > 0)) {
      R.codeAt = -1; P.shutT = 5; m.oneShot?.('a2ShutdownOverheat', 1); this.e.sfx.alarm?.(); this.shake += 0.4;
      this.msg('Kill code on the net. Your Striker is going dark: guns offline for 5 seconds. Ride it out, or get out and take one of theirs.', 8, true);
      if (R.ace?.alive && R.ace.piloted && R.ace.ace.id === 'vex') this.later(1.6, () => this.rivSay(R.ace, 'Lights out, Noor.', true));
      this.later(11, () => this.msg('Stolen hulls stay clean. The GASHR burns out their transponder, so the code cannot reach them.', 7, true));
    }
  };

  P_.kill = function (u, owner) {
    const was = u.alive && u.faction === 'darken' && u.pers;
    o.kill.call(this, u, owner);
    if (!was) return;
    const R = this.riv;
    if (u.ace) { R.book[u.ace.id] = { ...(R.book[u.ace.id] || {}), last: 'killed', site: this.L.site }; saveBook(R.book); this.later(1.2, () => this.msg(u.ace.dead, 7, true)); return; }
    let best = null, bd = 320;
    for (const w of this.units) { if (w === u || !w.alive || !w.piloted || w.faction !== 'darken' || !w.pers) continue; const d = w.pos.distanceTo(u.pos); if (d < bd) { bd = d; best = w; } }
    if (best) this.later(1, () => best.alive && best.piloted && this.rivSay(best, fill(pick(lines(best, 'lost')), { dead: u.call }), true));
  };

  P_.ejectPilot = function (u) {
    const was = u.faction === 'darken' && u.pers;
    o.ejectPilot.call(this, u);
    if (!was) return;
    this.later(0.8, () => this.rivSay(u, pick(lines(u, 'out')), true));
    if (u.ace) { const R = this.riv; R.book[u.ace.id] = { ...(R.book[u.ace.id] || {}), last: 'ejected', site: this.L.site }; saveBook(R.book); }
    if (u.quit) this.addPoints?.(150, `${u.call} surrendered the hull`);
  };

  P_.end = function (won, title, reason) {
    const R = this.riv, a = R?.ace;
    if (a && a.alive && a.piloted && a.faction === 'darken') { R.book[a.ace.id] = { ...(R.book[a.ace.id] || {}), last: won ? 'escaped' : 'won', site: this.L.site }; saveBook(R.book); }
    return o.end.call(this, won, title, reason);
  };
}
