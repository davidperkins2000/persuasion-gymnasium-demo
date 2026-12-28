// Says which stage of a sale the buyer is at and which stage a reply belongs to. It only describes a call: nothing here changes how one plays or scores.
// hits is what the simulation's surprise affects (event.topic).
(function (root) {
  const make = (T, hits) => {
    const byId = Object.fromEntries(T.stages.map(s => [s.id, s])), of = move => T.moves[move] || [];
    const at = situation => situation === 'complication' && T.complication[hits] || T.buyer[situation];
    return {
      buyer: situation => byId[at(situation)],
      // A reply with no stage is pushing, which suits none of them.
      reply(move, situation) { const all = of(move); return byId[all.includes(at(situation)) ? at(situation) : all[0]] || null; },
      suits: (move, situation) => of(move).includes(at(situation))
    };
  };
  if (typeof module !== 'undefined') module.exports = make; else root.Stages = make;
})(this);
