// Rules engine for one conversation. Every number comes from parameters.js. It knows nothing about any industry.
(function (root) {
  const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
  const rng = seed => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const PLAYERS = { skilled: [.85, .12, .03, 0], average: [.45, .3, .15, .1], random: [.25, .25, .25, .25], pushy: [.05, .15, .3, .5] };
  const FADES = ['proof', 'insight', 'acknowledge', 'follow_up', 'ask', 'consequence'];

  class Call {
    constructor(P, rand) {
      this.P = P; this.rand = rand; this.K = P['want.list'].map(x => x.id); this.W = {}; this.S = {};
      for (const x of P['want.list']) { this.W[x.id] = x.weight; this.S[x.id] = clamp(x.start); }
      this.patience = P['buyer.patience.start']; this.urgency = P['buyer.urgency.start'];
      const N = P['person.neuroticism'];
      this.trustGain = (1 + (P['person.trusting'] - 50) / 100) * P['buyer.trust.gain']; this.setback = 1 + (N - 50) / 100;
      this.pushCost = 1 + (50 - P['person.agreeableness']) / 100; this.insightGain = 1 + (P['person.openness'] - 50) / 100; this.claimGain = 1 - (P['person.conscientiousness'] - 50) / 100;
      this.reveal = 50 - .4 * (P['person.extraversion'] - 50) + P['want.concern.reveal_shift'];
      this.sign = P['level.sign_base'] + .3 * (N - 50) + P['level.sign_shift']; this.advance = this.sign - P['level.step_gap'];
      this.concern = 'hidden'; this.limit = P['deal.buyer_limit']; this.fee = null; this.terms = [];
      this.t = 1; this.used = {}; this.hit = 0; this.cuts = 0; this.surprised = false;
      const lo = P['event.from'], hi = P['event.to'];
      this.surpriseAt = lo + Math.floor(rand() * (hi - lo + 1));
      this.from = this.peak = this.ready();
      if (!P['event.count'] || (P['event.chance'] < 100 && rand() * 100 >= P['event.chance'])) this.surpriseAt = 0;
    }
    clone(rand) { const c = Object.assign(Object.create(Call.prototype), this); c.S = { ...this.S }; c.used = { ...this.used }; c.terms = this.terms.slice(); c.rand = rand; return c; }
    get order() { return this.P['deal.goal'] === 'order'; }
    cut() { return Math.round(((this.fee ?? this.P['deal.opening']) - this.P['deal.step']) * 100) / 100; }
    pull(k) { return this.W[k] * (100 - this.S[k]); }
    focus(from = this.K) { return from.reduce((a, k) => this.pull(k) > this.pull(a) ? k : a); }
    ready() { return this.K.reduce((a, k) => a + this.W[k] * this.S[k], 0) / 100; }
    // Convinced is about the offer. Urgent is about acting now. A yes needs both.
    convinced(order) { return this.ready() >= (order ? this.sign : this.advance) && this.concern !== 'revealed' && this.S.trust >= this.P['buyer.trust.to_commit'] && (!order || (this.fee && this.fee <= this.limit)); }
    urgent(order) { return this.P['buyer.urgency.mode'] === 'off' || this.urgency >= this.P[order ? 'buyer.urgency.to_commit' : 'buyer.urgency.to_step']; }
    reprice() {
      const P = this.P, v = P['deal.term_value'];
      this.S.price = clamp(50 + (this.limit - this.fee) / (P['deal.buyer_limit'] - P['deal.buyer_target']) * 20 + this.terms.reduce((a, t) => a + (v[t] || 0), 0) - this.hit, 5, 95);
    }
    // The current situation and the moves on offer, best first. The page shuffles them.
    situation() {
      const P = this.P, r = this.situation0(), floor = P['deal.floor'];
      // A lower offer that isn't allowed becomes another reply about the price.
      r.options = r.options.map(o => o.fee !== null && ((P['deal.floor_mode'] === 'block' && o.fee < floor) || (o.move !== 'quote' && this.cuts >= P['deal.max_concessions'])) ? { move: o.move === 'trade' ? 'insight' : 'claim', topic: 'price', q: 'fair', fee: null, term: null } : o).slice(0, P['reply.choices']);
      return r;
    }
    situation0() {
      const O = (move, topic = null, q = 'fair', fee = null, term = null) => ({ move, topic, q, fee, term });
      // Every move has to fit what the buyer has just said. A lower fee is only on offer once a fee has been named and the buyer then objects to it or compares it.
      const s = this, P = s.P, c = P['want.concern.topic'], cheaper = () => O('discount', null, 'fair', s.cut()), quote = () => O('quote', null, 'fair', P['deal.opening'], P['deal.concern_term']), f = s.focus(), R = (name, focus, ...options) => ({ name, focus, options });
      if (s.t === s.surpriseAt && !s.surprised) {
        const tp = P['event.topic'], ch = P['event.change']; s.surprised = true;
        if (tp === 'patience') s.patience += ch; else if (tp === 'urgency') s.urgency = clamp(s.urgency + ch); else s.S[tp] = clamp(s.S[tp] + ch, 5);
        if (tp === 'price') s.hit -= ch;
        return R('complication', f, O('acknowledge', null, 'good'), O('proof', s.K.includes(tp) ? tp : f), tp === 'price' && s.fee !== null ? cheaper() : O('claim', s.K.includes(tp) ? tp : c), O('push'));
      }
      if (s.convinced(s.order)) {
        if (!s.urgent(s.order)) return R('no_hurry', f, O('consequence', null, 'good'), O('deadline'), O('proof', f), O('push'));
        if (s.t >= P['length.min']) return R('ready', f, O('close'), O('proof', f), O('repeat'), O('push'));
      }
      if (s.concern === 'hidden') {
        // Most buyers open guarded. Some ask the price at once, or go straight to what’s on their mind. From the second exchange the usual rules apply.
        const starts = s.t === 1 ? P['buyer.starts_at'] || 'connect' : null;
        if (starts === 'agree') return R('asks_terms', f, quote(), O('ask'), O('claim', c), O('push'));
        if (starts === 'connect' || (!starts && f === 'trust')) return R('guarded', f, O('acknowledge', null, 'good'), O('ask'), O('claim', c), O('push'));
        return R('hint', f, O('follow_up', null, 'good'), O('ask'), O('insight', c), O('claim', c));
      }
      if (s.concern === 'revealed') return R('concern', f, O('proof', c, 'good'), O('acknowledge'), O('claim', c), O('push'));
      if (s.fee === null) return R('asks_terms', f, quote(), O('proof', 'price'), O('claim', 'price'), O('repeat'));
      if (s.fee > s.limit) return R('objects', f, O('trade', null, 'good', s.cut(), P['deal.trade_term']), O('acknowledge'), cheaper(), O('push'));
      const left = s.K.filter(k => (s.used['proof:' + k] || 0) < 2 && s.S[k] < 90), g = s.focus(left.length ? left : s.K);
      return R('unsettled', g, O('proof', g, 'good'), O('insight', g), O('close'), O('repeat'));
    }
    outcome(ask) {
      const s = this, r = s.ready();
      if (s.order && s.convinced(true) && s.urgent(true)) return 'deal';
      if (s.order && ask) return null;
      if (s.convinced(false) && s.urgent(false)) return s.order ? 'partial' : 'deal';
      if (ask) return null;
      return r >= s.advance - s.P['level.stalemate_gap'] ? 'stalemate' : 'no_sale';
    }
    // Past the floor is a loss even though the buyer said yes.
    result(end) { return end !== 'deal' ? end : this.fee === null || this.fee >= this.P['deal.floor'] ? 'win' : 'bad_deal'; }
    score() { const P = this.P, b = P['review.floor_score']; return this.fee === null ? null : Math.round(b + (100 - b) * clamp((this.fee - P['deal.floor']) / (P['deal.target'] - P['deal.floor']), 0, 1)); }
    // One score out of 100 for any finished call. A win never scores below the winning mark and a loss never reaches it.
    // Win: how well the price held (when a price was offered) and how strong the replies were, in equal parts.
    // Loss: how close the buyer came to the goal at the best point of the call, and whether the worry came out and was settled.
    // play is the average number of points lost per reply, from the debrief.
    grade(result, play) {
      const P = this.P, b = P['review.floor_score'], floor = P['deal.floor'], top = b - 1;
      if (result === 'win') {
        const parts = [1 - clamp(play / P['review.weak_play'], 0, 1)];
        if (this.fee !== null) parts.push(clamp((this.fee - floor) / (P['deal.target'] - floor), 0, 1));
        return Math.round(b + (100 - b) * parts.reduce((x, y) => x + y) / parts.length);
      }
      if (result === 'bad_deal') return Math.max(0, Math.round(top - P['review.undercut'] * Math.max(1, (floor - this.fee) / P['deal.step'])));
      const need = this.order ? this.sign : this.advance, share = P['review.worry_share'] / 100;
      const moved = clamp((this.peak - this.from) / Math.max(1, need - this.from), 0, 1), worry = { hidden: 0, revealed: .5, settled: 1 }[this.concern];
      return Math.round(top * ((1 - share) * moved + share * worry));
    }
    // Apply one choice. Returns null while the call continues, or { end, how }.
    step(o) {
      const s = this, P = s.P; let mv = o.move, end = null; s.last = { asked: mv }; const was = s.concern;
      const lose = x => { s.patience += x < 0 ? x * P['buyer.patience.loss'] : x; };
      if (mv === 'close') { end = s.outcome(true); if (!end) mv = 'failed_close'; }
      if (!end) {
        const key = mv + ':' + (o.topic || ''), n = s.used[key] = (s.used[key] || 0) + 1; let scale = 1;
        if (n === 2 && FADES.includes(mv)) scale = P['move.second_use'];
        if (n > 2 && FADES.includes(mv) && mv !== 'follow_up') mv = 'repeat';
        if (n > 1 && mv === 'deadline') mv = 'push';
        const [topic, trust, pat, urg] = P['move.' + mv], q = o.q === 'good' ? P['move.good_reply'] : 1, f = s.focus();
        if (o.topic && topic) {
          let g = topic * q * scale * (o.topic === f ? 1 : P['want.off_focus']);
          g *= mv === 'insight' ? s.insightGain : mv === 'claim' ? s.claimGain : 1;
          s.S[o.topic] = clamp(s.S[o.topic] + g);
        }
        s.S.trust = clamp(s.S.trust + (trust > 0 ? trust * q * scale * s.trustGain : trust * s.setback));
        s.urgency = clamp(s.urgency + (urg > 0 ? urg * q * scale * P['buyer.urgency.gain'] : urg));
        lose(pat * (mv === 'push' ? s.pushCost : 1));
        if (mv === 'follow_up' && s.concern === 'hidden' && s.S.trust >= s.reveal) { s.concern = 'revealed'; s.urgency = clamp(s.urgency + P['buyer.urgency.concern_out'] * P['buyer.urgency.gain']); }
        if (mv === 'proof' && o.topic === P['want.concern.topic'] && s.concern === 'revealed') { s.concern = 'settled'; s.limit = P['deal.buyer_limit_convinced']; }
        if (o.term && !s.terms.includes(o.term)) s.terms.push(o.term);
        if (o.fee) { if (mv !== 'quote') s.cuts++; s.fee = s.fee === null ? o.fee : Math.min(s.fee, o.fee); }
        if (o.fee || (s.fee && o.topic !== 'price')) s.reprice();
        s.patience = Math.min(100, s.patience);
      }
      s.peak = Math.max(s.peak, s.ready()); s.last.move = mv; s.last.changed = was !== s.concern ? s.concern : null;
      if (s.t >= P['length.wrap_up']) lose(P['length.wrap_up_patience']);
      if (!end) {
        if (P['buyer.trust.drift']) s.S.trust = clamp(s.S.trust + P['buyer.trust.drift']);
        if (P['buyer.patience.drift']) s.patience += P['buyer.patience.drift'];
        if (P['buyer.urgency.drift']) s.urgency = clamp(s.urgency + P['buyer.urgency.drift']);
        if (P['want.drift']) for (const k of s.K) if (k !== 'trust') s.S[k] = clamp(s.S[k] + P['want.drift']);
      }
      if (s.patience <= 0 && s.t < P['length.min']) { s.patience = P['length.rescue']; s.last.warned = true; }
      if (end) return { end, how: 'closed' };
      if (s.patience <= 0) return { end: 'no_sale', how: 'patience' };
      if (s.S.trust < P['buyer.trust.walk_away'] && s.t >= P['length.min']) return { end: 'no_sale', how: 'trust' };
      if (s.t >= P['length.max']) return { end: s.outcome(false), how: 'time' };
      s.t++; return null;
    }
    pick(weights, n = 4) { const w = weights.slice(0, n); let r = this.rand() * w.reduce((a, b) => a + b), i = 0; while (i < n - 1 && (r -= w[i]) >= 0) i++; return i; }
    finish(weights) { for (;;) { const o = this.situation().options, e = this.step(o[this.pick(weights, o.length)]); if (e) return this.result(e.end); } }
  }

  function chance(call, player, n, rand) { let w = 0; for (let i = 0; i < n; i++) w += call.clone(rand).finish(PLAYERS[player]) === 'win'; return 100 * w / n; }
  const after = (call, o, n, rand) => { const c = call.clone(rand), e = c.step(o); return e ? 100 * (c.result(e.end) === 'win') : chance(c, 'average', n, rand); };
  // The reply to show as the solution, judged from where this call has got to. The first option answers what the buyer just said, so it wins
  // unless another reply gives a clearly better chance. A call that is slipping away allows less slack. A plain discount is never the solution:
  // it can help to win, but it gives money away for nothing.
  function solve(call, options, rand, n = 400) { const v = options.map(o => o.move === 'discount' ? 0 : after(call, o, n, rand)), top = Math.max(...v); return top - v[0] <= top / 10 ? 0 : v.indexOf(top); }
  // Points for the help a player took. help[t] is { hint, solution } for exchange t + 1; solution is the reply shown.
  function helpCost(P, help) {
    const solutions = help.filter(h => h && h.solution !== undefined).length, hints = help.filter(h => h && h.hint && h.solution === undefined).length;
    return { hints, solutions, hintPoints: hints * P['review.hint_cost'], solutionPoints: solutions * P['review.solution_cost'] };
  }
  // Replay a finished call and judge every choice by what it did to the chance of winning.
  // Following the solution never counts as a mistake. Help costs points, but can't turn a win into a loss.
  function debrief(P, seed, picks, help = [], n = 400) {
    const call = new Call(P, rng(seed)), roll = rng(seed + 1), rows = []; let end = null, before = chance(call, 'average', n * 2, roll); const start = before;
    for (const i of picks) {
      const t = call.t, sit = call.situation();
      const values = sit.options.map(o => after(call, o, n, roll));
      end = call.step(sit.options[i]);
      const skilled = end ? 100 * (call.result(end.end) === 'win') : chance(call, 'skilled', 150, roll), followed = help[t - 1] && help[t - 1].solution === i, best = followed ? i : values.indexOf(Math.max(...values)), now = values[i];
      rows.push({ t, sit: sit.name, focus: sit.focus, option: sit.options[i], options: sit.options, pick: i, best, values, help: help[t - 1] || null, before, after: now, skilled, gain: now - before, regret: values[best] - now, edge: now - values.reduce((a, b) => a + b) / values.length });
      before = now;
    }
    const result = call.result(end.end), won = result === 'win', played = call.grade(result, rows.reduce((a, r) => a + r.regret, 0) / rows.length), cost = helpCost(P, help), score = Math.max(won ? P['review.floor_score'] : 0, played - cost.hintPoints - cost.solutionPoints), good = rows.filter(r => r.regret <= 5 && r.edge > 0), missteps = rows.filter(r => r.regret >= P['review.misstep']);
    const top = (a, f) => a.reduce((m, r) => !m || f(r) > f(m) ? r : m, null);
    let lost = null; if (!won) for (let k = rows.length - 1; k >= 0 && rows[k].skilled < P['review.lost_below']; k--) lost = rows[k];
    return { call, end, result, won, score, played, cost, start, rows, good, missteps, turning: won ? top(good, r => r.gain) : null, lost, worst: top(missteps, r => r.regret) };
  }
  const api = { PLAYERS, Call, rng, chance, solve, debrief };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
