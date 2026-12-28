// Says which stage of a sale the buyer is at and which stage a reply belongs to. It only describes a call: nothing here changes how one plays or scores.
// hits is what the simulation's surprise affects (event.topic).
(function (root) {
  const make = (T, hits) => {
    const byId = Object.fromEntries(T.stages.map(s => [s.id, s])), of = move => T.moves[move] || [];
    const at = situation => situation === 'complication' && T.complication[hits] || T.buyer[situation];
    const order = T.stages.map(s => s.id), rank = s => order.indexOf(s.id);
    return {
      buyer: situation => byId[at(situation)],
      // A reply with no stage is pushing, which suits none of them.
      reply(move, situation) { const all = of(move); return byId[all.includes(at(situation)) ? at(situation) : all[0]] || null; },
      suits: (move, situation) => of(move).includes(at(situation)),
      // The step of the persuasion loop a player kept missing, or null when a call shows no clear pattern. rows come from the debrief.
      // A pattern is one step behind most of the weak replies, and enough of them. list holds those exchanges, costliest first.
      habit(rows) {
        const H = T.habits, weak = rows.filter(r => r.pick !== r.best && r.regret >= H.weak), found = {};
        for (const r of weak) {
          const move = r.option.move, buyer = byId[at(r.sit)], mine = this.reply(move, r.sit);
          const id = !mine ? 'pressed' : rank(mine) > rank(buyer) ? 'ahead' : rank(mine) < rank(buyer) ? 'behind' : H.same_stage[move];
          if (id) (found[id] ||= []).push(r);
        }
        const [id, list] = Object.entries(found).sort((a, b) => b[1].length - a[1].length)[0] || [];
        if (!id || list.length < H.at_least || list.length <= weak.length / 2) return null;
        return { id, step: H.kinds[id].step, list: list.sort((a, b) => b.regret - a.regret) };
      }
    };
  };
  if (typeof module !== 'undefined') module.exports = make; else root.Stages = make;
})(this);
