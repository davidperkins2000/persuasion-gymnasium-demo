// Turns a call into words, using one simulation's wording file. Keeps count of what has been said, so lines don't repeat.
(function (root) {
  // Fills {fee}, {floor} and the other gaps in a line.
  const filler = (P, S, unit) => (text, fee = null) => text.replace(/\{(\w+)\}/g, (m, k) => {
    if (k === 'buyer') return S.buyer;
    const v = { fee, opening: P['deal.opening'], target: P['deal.target'], floor: P['deal.floor'], buyer_limit: P['deal.buyer_limit'], buyer_limit_convinced: P['deal.buyer_limit_convinced'] }[k];
    if (v === undefined) throw new Error('Unknown gap in a line: ' + m); return v + unit; });
  // Picks the first line in a list whose condition holds.
  const choose = (list, call, how) => list.find(x => !(x.if_term && !call.terms.includes(x.if_term)) && !(x.if_ended && x.if_ended !== how) && !(x.if_score !== undefined && call.score() !== x.if_score)).text;

  class Script {
    constructor(P, S, unit, rand) {
      const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      this.P = P; this.S = S; this.fill = filler(P, S, unit); this.hints = mix(S.hints);
      this.n = {}; this.hint = 0; this.said = {}; this.tired = 0; this.failed = 0;
    }
    next(key, list) { const i = this.n[key] = (this.n[key] ?? -1) + 1; return list[i % list.length]; }
    // The next line in a list that the player hasn't already used.
    line(key, list) {
      for (let k = 0; k < list.length; k++) { const l = this.next(key, list); if (!this.said[l[0]]) return l; }
      return this.next(key, list);
    }
    prompt(call, sit) {
      const S = this.S; let p;
      // The opening, guarded lines and hints each carry their own replies, written to answer that line.
      const own = this.own = call.t === 1 ? S.opening : sit.name === 'guarded' ? this.next('guarded', S.guarded) : sit.name === 'hint' ? this.hints[this.hint++ % this.hints.length] : null;
      if (own) p = own.says;
      else if (sit.name === 'concern') p = this.next('concern', S.concernLines);
      else if (sit.name === 'asks_terms') p = this.next('asks', S.asksTerms);
      else if (sit.name === 'objects') p = this.next('objects', S.objects);
      else if (sit.name === 'complication') p = S.complicationLine;
      else if (sit.name === 'ready') p = this.next('ready', S.readyLines);
      else if (sit.name === 'no_hurry') p = this.next('no_hurry', S.noHurry);
      else {
        // Prefer a question whose evidence the player hasn't used yet.
        const f = sit.focus, qs = S.unsettled[f], asked = this.asked = this.asked || {};
        const rank = i => (this.said[S.say.proof[f][i][0]] ? 10 : 0) + (asked[f + i] || 0);
        const i = this.pair = qs.map((_, i) => i).reduce((a, b) => rank(b) < rank(a) ? b : a);
        asked[f + i] = (asked[f + i] || 0) + 1; p = qs[i];
      }
      if (call.t === this.P['length.wrap_up']) p += ' ' + S.wrapUp;
      if (call.t === this.P['length.max']) p += ' ' + S.lastCall;
      return this.fill(p, call.fee);
    }
    // Returns [what the player says, how the buyer answers, the line as written].
    option(call, sit, o) {
      const s = this.S.say, k = o.move, own = this.own && this.own[k];
      if (own) return own.map(t => this.fill(t, o.fee)).concat(own[0]);
      if (k === 'discount') {
        const d = s.discountText, r = s.discount[Object.keys(this.said).filter(x => x.startsWith('discount')).length % s.discount.length][1];
        const text = sit.name === 'complication' ? d.complication : sit.name === 'concern' && d.concern ? this.next('d0', d.concern) : call.fee === null ? this.next('d1', d.first) : this.next('d2', d.next);
        return [this.fill(text, o.fee), r];
      }
      let key = k, list = s[k];
      if (!Array.isArray(list)) { const sub = list[sit.name] ? sit.name : o.topic || sit.name; key += sub; list = list[sub];
        if (!Array.isArray(list)) { key += sit.focus; list = list[sit.focus]; } }
      const paired = sit.name === 'unsettled' && (k === 'proof' || k === 'insight') && list[this.pair];
      const l = paired && !this.said[paired[0]] ? paired
        : k === 'proof' ? list.find(x => !this.said[x[0]]) || list[0]
        : this.line(key, list);
      // Extra evidence needs a lead-in when the buyer hasn't asked for it.
      const lead = k === 'proof' && s.lead[sit.name] && (sit.name !== 'complication' || o.topic !== this.P['event.topic']) ? this.next('lead', s.lead[sit.name]) : '';
      return [lead + this.fill(l[0], o.fee), l[1], l[0]];
    }
    // The buyer's answer to the reply just given, after the engine has applied it.
    answer(call, o, line) {
      const S = this.S, l = call.last; this.said[(o.move === 'discount' ? 'discount' : '') + (line[2] || line[0])] = 1;
      let a = line[1];
      if (l.changed === 'revealed') a = S.reveal;
      else if (l.move === 'failed_close') a = S.failedClose[this.failed++ % S.failedClose.length];
      else if (l.move === 'repeat' && o.move !== 'repeat') a = S.tired[this.tired++ % S.tired.length];
      if (l.warned) a += ' ' + S.warning;
      return a;
    }
    ending(call, result, how) { return this.fill(choose(this.S.endings[result], call, how), call.fee); }
    verdict(call, result, how) { const v = this.S.verdict[result]; return [v.title, this.fill(choose(v.text, call, how), call.fee)]; }
  }
  const api = { Script, filler };
  if (typeof module !== 'undefined') module.exports = api; else Object.assign(root, api);
})(this);
