// The player's own results: wins, losses and total score for each buyer. They stay in this browser and are never sent.
// If the browser won't store anything, the record lasts until the page closes.
const Record = (() => {
  const KEY = 'persuasion-gymnasium-record'; let memory = {};
  const whole = n => Number.isInteger(n) && n >= 0;
  const read = () => {
    try { memory = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* keep what is in memory */ }
    return Object.fromEntries(Object.entries(memory).filter(([, r]) => r && whole(r.wins) && whole(r.losses) && whole(r.points)));
  };
  const write = all => { memory = all; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* memory only */ } };
  const sum = list => { const t = list.reduce((a, r) => ({ wins: a.wins + r.wins, losses: a.losses + r.losses, points: a.points + r.points }), { wins: 0, losses: 0, points: 0 }), calls = t.wins + t.losses; return { ...t, calls, average: calls ? Math.round(t.points / calls) : null }; };
  return {
    add(id, won, score) { const all = read(), r = all[id] || { wins: 0, losses: 0, points: 0 }; r[won ? 'wins' : 'losses']++; r.points += score; write({ ...all, [id]: r }); },
    of: id => sum([read()[id]].filter(Boolean)),
    total: () => sum(Object.values(read())),
    clear: () => write({}),
    count: r => `${r.wins} ${r.wins === 1 ? 'win' : 'wins'}, ${r.losses} ${r.losses === 1 ? 'loss' : 'losses'}`
  };
})();
