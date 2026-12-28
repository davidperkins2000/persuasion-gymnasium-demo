// Plays any published simulation. It holds no buyer's words, numbers or drawing: those come from calls/ and cast.js.
// play.html?call=<id> says which one.
(function () {
  const asked = new URLSearchParams(location.search).get('call'), id = (CALLS.find(c => c.id === asked) || {}).id;
  if (!id) return location.replace('index.html');
  const tag = document.createElement('script'); tag.src = `calls/${id}.js${new URL(document.querySelector('script[src*="player.js"]').src).search}`; tag.onload = () => play(SIM); document.body.append(tag);
})();

function play(SIM) {
  const S = SIM.words, P = SIM.settings, target = P['deal.target'], floor = P['deal.floor'], fill = filler(P, S, SIM.unit), $ = id => document.getElementById(id), pc = f => f + SIM.unit, L = 'ABCD';
  const name = S.buyer, max = P['length.max'], order = P['deal.goal'] === 'order', art = Cast.cast[SIM.id], look = Cast.look, price = SIM.price, Price = price[0].toUpperCase() + price.slice(1);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const stages = Stages(STAGES, P['event.topic']);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.style.setProperty('--stage', art.colour); document.title = `Win over ${name} | Persuasion Gymnasium`;
  document.querySelectorAll('.scene').forEach(e => e.insertAdjacentHTML('beforeend', Cast.drawing(art, '0 0 600 600', 'xMidYMid slice', true, art.front)));
  const face = m => document.querySelectorAll('.face').forEach(e => e.setAttribute('class', 'face ' + m));
  const mood = c => {
    const m = c.last && c.last.move;
    if (c.patience < look.annoyed_below_patience || look.annoyed_after.includes(m)) return 'annoyed';
    return c.S.trust >= look.warm_from_trust ? 'warm' : c.S.trust < look.guarded_below_trust ? 'guarded' : 'neutral';
  };

  $('b-text').textContent = S.briefing; $('b-goal').textContent = S.goal;
  $('b-title').textContent = `Win over ${name}`; $('b-foldername').textContent = S.labels.folder; $('start').textContent = S.labels.start;
  // Terms shown before and during the conversation. A next step has no agreed price, so it shows the usual one.
  const terms = rows => rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join(''), top3 = order ? [`Target ${price}`, pc(target)] : [`Usual ${price}`, pc(P['deal.opening'])];
  $('b-terms').innerHTML = terms([top3, ['Your minimum', pc(floor)], ['Difficulty', SIM.level + ' of 5']]);
  $('b-rule').textContent = `Do that and you win. Anything else is a loss${P['deal.floor_mode'] === 'allow' ? `, and so is a yes below your minimum` : ''}. You have up to ${max} exchanges, and a score out of 100 at the end. If you’re stuck, a hint costs ${P['review.hint_cost']} points and the solution costs ${P['review.solution_cost']}.`;
  $('b-demo').textContent = `Demo. ${name}, the agency and all the figures are made up.`; $('b-folder').innerHTML = S.folder.map(x => `<li>${esc(x)}</li>`).join('');

  let G = null, view = 'brief', busy = false, mindOn = false;
  const show = v => { view = v; for (const id of ['brief', 'call', 'debrief']) $(id).hidden = id !== v; scrollTo(0, 0); };

  // A game is its seed plus the choices made, so it can always be rebuilt exactly.
  function fresh(seed) {
    G = { seed, picks: [], log: [], call: new Engine.Call(P, Engine.rng(seed)), words: new Script(P, S, SIM.unit, Engine.rng(seed + 7)), mix: Engine.rng(seed + 11), reply: '', end: null, help: [] };
    turn();
  }
  function turn() {
    const { call, words, mix } = G, sit = call.situation(), prompt = words.prompt(call, sit);
    const lines = sit.options.map(o => words.option(call, sit, o)), order = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) { const j = Math.floor(mix() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    G.now = { t: call.t, sit, prompt, lines, order, heard: G.reply };
  }
  function choose(i) {
    const { call, words, now } = G; G.picks.push(i); G.log.push({ ...now, pick: i });
    const e = call.step(now.sit.options[i]); G.reply = words.answer(call, now.sit.options[i], now.lines[i]);
    if (e) { const r = call.result(e.end); G.end = { ...e, result: r, line: words.ending(call, r, e.how) }; } else turn();
  }

  function draw() {
    const { call, now, end } = G, last = G.log.at(-1);
    const t = end ? last.t : now.t;
    $('count').textContent = end ? S.labels.over : `Exchange ${t} of up to ${max}`;
    $('steps').innerHTML = Array.from({ length: max }, (_, i) => `<i class="${i < t ? 'on' : ''}"></i>`).join('');
    $('you').textContent = last ? `You: “${last.lines[last.pick][0]}”` : ''; $('you').hidden = !last;
    const says = end ? (['win', 'bad_deal'].includes(end.result) && end.how === 'closed' ? [end.line] : [G.reply, end.line]) : [G.reply, now.prompt];
    $('bubble').innerHTML = says.filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('');
    const h = !end && G.help[now.t - 1] || {}, solved = h.solution !== undefined;
    $('opts').innerHTML = end ? '' : now.order.map((i, k) => `<button data-i="${i}" id="opt-${L[k]}"${h.solution === i ? ' class="best"' : ''}><b>${L[k]}</b><span>${h.solution === i ? '<small>Strongest reply</small>' : ''}${esc(now.lines[i][0])}</span></button>`).join('');
    // Help is optional. A hint names the stage, a solution marks the strongest reply, and both say what they cost first.
    const at = !end && stages.buyer(now.sit.name), cost = [P['review.hint_cost'], P['review.solution_cost']];
    $('help').hidden = !!end; $('hint').hidden = !!h.hint || solved; $('solution').hidden = solved; $('helptext').hidden = !h.hint && !solved;
    const offer = (id, words, n) => { $(id).textContent = `${words} (−${n})`; $(id).setAttribute('aria-label', `${words}. Costs ${n} points.`); };
    offer('hint', 'Give me a hint', cost[0]); offer('solution', 'Show me the solution', h.hint ? cost[1] - cost[0] : cost[1]);
    $('helptext').innerHTML = [h.hint ? `${esc(name)} is probably at <strong>${at.name}</strong>, asking: “${esc(at.question)}”` : '', solved ? esc(TIPS[now.sit.options[h.solution].move]) : ''].filter(Boolean).join('<br>');
    $('outcome').hidden = $('todebrief').hidden = !end; if (!end) $('outcome').textContent = '';
    $('c-terms').innerHTML = terms([top3, ['Your minimum', pc(floor)], ['You’ve offered', call.fee === null ? 'Nothing yet' : pc(call.fee)]]);
    face(end ? (['win', 'bad_deal'].includes(end.result) ? 'warm' : ['closed', 'time'].includes(end.how) && end.result !== 'no_sale' ? 'guarded' : 'annoyed') : mood(call));
    const bar = (n, v) => `<div>${n}<span><i style="width:${Math.max(0, Math.round(v))}%"></i></span>${Math.max(0, Math.round(v))}</div>`;
    $('mind').innerHTML = bar('Trust', call.S.trust) + bar('Patience', call.patience) + `<p>On ${esc(name)}’s mind: <strong>${SIM.on_their_mind[call.focus()]}</strong></p>`;
    $('mind').hidden = !mindOn; $('mindbtn').setAttribute('aria-expanded', mindOn); $('mindbtn').textContent = `${mindOn ? 'Hide' : 'Show'} ${name}’s mood`;
  }
  function help(kind) {
    if (busy || G.end) return; const { now, call } = G, h = G.help[now.t - 1] ||= {};
    if (kind === 'hint') h.hint = true; else h.solution = Engine.solve(call, now.sit.options, Engine.rng(G.seed + 1000 + now.t));
    draw(); $(kind === 'hint' ? 'solution' : 'opt-' + L[now.order.indexOf(h.solution)]).focus({ preventScroll: true });
  }
  function pick(btn) {
    if (busy || !btn || G.end) return; busy = true;
    const i = +btn.dataset.i; btn.classList.add('sel'); $('opts').querySelectorAll('button').forEach(b => b.disabled = true); $('bubble').classList.add('wait');
    setTimeout(() => { choose(i); $('bubble').classList.remove('wait'); draw(); busy = false; if (G.end) setTimeout(finish, 30); if (innerWidth < 820) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }, calm ? 0 : 550);
  }

  function why(r, tone) {
    const m = r.option.move, early = ['guarded', 'hint'].includes(r.sit), key = m === 'insight' && !early ? 'insightLater' : m;
    if (tone === 'bad' && r.option.fee && m === 'discount' && r.option.fee < floor) return `You offered ${pc(r.option.fee)}, below your minimum of ${pc(floor)}. From there, no deal could count as a win.`;
    return SIM.why[key][tone];
  }
  // The call is over: score it, add it to the player's record once, and say who won.
  function finish() {
    if (G.d) return G.d;
    const d = G.d = Engine.debrief(P, G.seed, G.picks, G.help); Record.add(SIM.id, d.won, d.score, d.cost.hints + d.cost.solutions > 0);
    $('outcome').className = 'outcome' + (d.won ? '' : ' lost'); $('outcome').innerHTML = `<strong>${esc(G.words.verdict(d.call, d.result, d.end.how)[0])}</strong><span>${d.score} out of 100</span>`;
    return d;
  }
  const tally = (label, r) => `<div><dt>${label}</dt><dd>${Record.count(r)}</dd><dd class="avg">${Record.average(r)}</dd>${r.helped ? `<dd class="avg small">${Record.help(r)}</dd>` : ''}</div>`;
  function debrief() {
    const d = finish(), c = d.call, said = r => esc(G.log[r.t - 1].lines[r.pick][0]), n = x => Math.round(x) + '%';
    const how = d.end.how, [title, text] = G.words.verdict(c, d.result, how);
    const best = (a, f, k) => a.slice().sort((x, y) => f(y) - f(x)).slice(0, k).sort((x, y) => x.t - y.t);
    const mark = d.won ? d.turning : d.lost, lastRow = d.rows.at(-1);
    const right = best(d.good.filter(r => r.edge >= 4), r => r.edge, 2), wrong = best(d.missteps, r => r.regret, 2);
    const decided = d.won
      ? (mark ? `<h3>Turning point, exchange ${mark.t}</h3><p>You said <q>${said(mark)}</q></p><p>${why(mark, 'good')} Your chance of winning went from ${n(mark.before)} to ${n(mark.after)}.</p>` : '<p>No single moment decided it. You built the case steadily.</p>')
      : mark === lastRow && d.result !== 'bad_deal' && how === 'time'
        ? `<h3>Still winnable until the end</h3><p>A strong player could have saved this at the last exchange, but time ran out ${esc(S.labels.not_ready)}.</p>`
        : `<h3>Point of no return, exchange ${mark.t}</h3><p>You said <q>${said(mark)}</q></p><p>${mark.regret >= 10 || mark.option.fee < floor && mark.option.fee ? why(mark, 'bad') + ' ' : ''}After this, even a strong player would rarely have won.</p>`;
    // Where the buyer probably was, when a weak reply belonged to another stage.
    const off = r => !stages.suits(r.option.move, r.sit), at = r => stages.buyer(r.sit), mine = r => stages.reply(r.option.move, r.sit);
    const stage = r => off(r) ? `<p>${esc(name)} was probably at <strong>${at(r).name}</strong>: “${at(r).question}” ${mine(r) ? `This was more of ${/^[AU]/.test(mine(r).name) ? 'an' : 'a'} <strong>${mine(r).name}</strong> reply.` : 'Pushing doesn’t suit any stage.'}</p>` : '';
    const item = (r, tone) => `<div class="item"><p>Exchange ${r.t}. <q>${said(r)}</q></p><p>${why(r, tone)}</p>${tone === 'bad' ? `${stage(r)}<p><strong>Stronger:</strong> <q>${esc(G.log[r.t - 1].lines[r.best][0])}</q></p>` : ''}</div>`;
    // The habit behind the weak replies, if there is one, with a moment the list above hasn't shown. Otherwise, how the stages went.
    const suited = `Your reply suited the stage ${esc(name)} was at in ${d.rows.filter(r => !off(r)).length} of ${d.rows.length} exchanges.`, more = (to, words) => `<p><a href="path.html#${to}" target="_blank" rel="noopener">${words}</a></p>`;
    const habit = stages.habit(d.rows), number = k => ['three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][k - 3] || k;
    const pattern = h => { const count = String(number(h.list.length)), r = h.list.find(r => !wrong.includes(r)) || h.list[0], t = STAGES.habits.kinds[h.id].text.replaceAll('{buyer}', name).replace('{count}', count).replace('{Count}', count[0].toUpperCase() + count.slice(1));
      return `<p><strong>The step to work on is ${h.step}.</strong> ${esc(t)} At exchange ${r.t}, ${esc(name)} was probably at ${at(r).name}, and you said <q>${said(r)}</q></p><p>${suited}</p>${more('loop', 'How the persuasion loop works')}`; };
    const loop = habit ? `<section><h2>Your persuasion loop</h2>${pattern(habit)}</section>`
      : `<section><h2>Reading the stage</h2><p>${suited} The five stages are ${STAGES.stages.slice(0, -1).map(s => s.name).join(', ')} and ${STAGES.stages.at(-1).name}. They’re a guide to where a buyer might be, not a script. Buyers skip stages and go back, so answer the one they’re at.</p>${more('steps', 'What each stage means')}</section>`;
    const link = t => t.slug ? `<a href="explore.html#${t.slug}" target="_blank" rel="noopener">${esc(t.name)}</a>` : esc(t.name), bad = d.worst && d.worst.option.move, study = bad && IDEAS[['push', 'discount', 'deadline', 'close', 'repeat', 'claim'].includes(bad) ? bad : d.worst.options[d.worst.best].move];
    // What the help cost, line by line.
    const { hints, solutions, hintPoints, solutionPoints } = d.cost, helped = hints + solutions, used = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`, sum = [['Before help', d.played], hints && [used(hints, 'hint'), '−' + hintPoints], solutions && [used(solutions, 'solution'), '−' + solutionPoints], ['Final score', d.score]].filter(Boolean);
    const aid = helped ? `<section><h2>Help you used</h2><dl class="sum">${sum.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${d.played - hintPoints - solutionPoints < d.score ? `<p class="small">Help can’t take a ${d.won ? 'win below 50' : 'loss below 0'}.</p>` : ''}</section>` : '';
    const nx = d.worst ? SIM.next[d.worst.option.move] : SIM.next.none;
    $('debrief').innerHTML = `<div class="verdict ${d.won ? '' : 'lost'}"><div><h1 tabindex="-1" id="verdict">${title}</h1><p>${esc(text)}</p></div><div class="score"><strong>${d.score}</strong><span>out of 100</span></div></div>
    <div class="body">
    <section><h2>Your record</h2><dl class="tally">${tally(`Against ${esc(name)}`, Record.of(SIM.id))}${tally('All buyers', Record.total())}</dl><p class="small">${d.won ? `A win scores from 50 to 100. ${helped ? 'Before help, it’s' : 'This score is'} ${c.fee === null ? 'for how strong your replies were' : `half for the ${price} you held and half for how strong your replies were`}.` : d.result === 'bad_deal' ? 'A loss always scores below 50. The further below your minimum you go, the lower the score.' : `A loss always scores below 50. This score shows how close you came to winning ${esc(name)} over.`} Your record is kept only in this browser.</p></section>
    ${aid}<dl class="terms">${terms(order ? [[d.won || d.result === 'bad_deal' ? `${Price} agreed` : 'Last offer', c.fee === null ? 'None' : pc(c.fee)], ['Target, minimum', `${pc(target)}, ${pc(floor)}`], ['Exchanges used', `${d.rows.length} of ${max}`]]
      : [['Exchanges used', `${d.rows.length} of ${max}`], [`${Price} offered`, c.fee === null ? 'None' : pc(c.fee)], ['Your minimum', pc(floor)]])}</dl>
    <div class="two"><section class="key"><h2>What decided it</h2>${decided}</section>
    <section><h2>Your chance of winning</h2><div class="chart">${d.rows.map(r => `<button data-t="${r.t}" class="${mark && r.t === mark.t ? 'mark' : ''}" aria-label="Exchange ${r.t}: ${n(r.after)}. Show in the replay">${Math.round(r.after)}<i style="height:${r.after * .84}%"></i></button>`).join('')}</div><div class="nums" aria-hidden="true">${d.rows.map(r => `<span>${r.t}</span>`).join('')}</div><p class="small">Out of 100, after each exchange, if an average player took over from there. Tap a bar to see that moment.</p></section></div>
    <div class="two"><section><h2>What you got right</h2>${right.length ? right.map(r => item(r, 'good')).join('') : '<p>Nothing stood out this time. The replay below shows the stronger replies.</p>'}</section>
    <section><h2>What you got wrong</h2>${wrong.length ? wrong.map(r => item(r, 'bad')).join('') : '<p>No missteps. Every reply was at or close to the best one on offer.</p>'}</section></div>
    ${loop}
    <div class="two"><section><h2>Try next time</h2><p>${nx}</p>${study ? `<p>Read more: ${link(study)}</p>` : ''}</section><section><h2>What ${esc(name)} wanted</h2><p>${esc(fill(S.hidden))}</p></section></div>
    <section><h2>The principles behind this one</h2><ul class="folder">${CALLS.find(x => x.id === SIM.id).teaches.map(t => `<li>${link(t)}</li>`).join('')}</ul></section>
    <div class="row" style="justify-content:flex-start"><button class="go" id="again">Play again</button><button class="second" id="tobrief">Back to the briefing</button><a class="second" href="index.html">Choose another buyer</a></div>
    <details id="replay"><summary>Replay every exchange</summary><p class="small">The number beside each reply is the chance of winning after it. The word under it is the stage that reply belongs to.</p>${d.rows.map(r => { const g = G.log[r.t - 1]; return `<div class="rep" id="x${r.t}"><h3>Exchange ${r.t}: ${esc(name)} at ${at(r).name}${r.help ? `<small> (${r.help.solution !== undefined ? 'solution' : 'hint'} used)</small>` : ''}</h3><p>${esc(name)}: ${esc([g.heard, g.prompt].filter(Boolean).join(' '))}</p><ol>${g.order.map((i, k) => `<li class="${i === r.pick ? 'sel' : ''}"><b>${L[k]}</b><span>${esc(g.lines[i][0])}${i === r.pick ? ' (your reply)' : ''}<small>${(stages.reply(r.options[i].move, r.sit) || { name: 'Pushing' }).name}</small></span><em>${n(r.values[i])}</em></li>`).join('')}</ol></div>`; }).join('')}<div class="rep"><h3>How it ended</h3><p>${esc(name)}: ${esc(G.end.line)}</p></div></details>
    <p class="small">Fixed rules run the conversation and the debrief, so the same choices always get the same result. Simulated average players win this one about ${Math.round(SIM.average_wins / 5) * 5} times in 100. ${esc(name)}, the agency and all the figures are made up.</p></div>`;
    show('debrief');
  }
  const begin = () => { fresh(Math.floor(Math.random() * 1e9)); draw(); show('call'); };
  $('start').addEventListener('click', begin);
  $('opts').addEventListener('click', e => pick(e.target.closest('button')));
  $('hint').addEventListener('click', () => help('hint')); $('solution').addEventListener('click', () => help('solution'));
  $('mindbtn').addEventListener('click', () => { mindOn = !mindOn; draw(); });
  $('todebrief').addEventListener('click', () => { $('todebrief').textContent = 'Working it out…'; setTimeout(() => { debrief(); $('todebrief').textContent = 'See how you went'; $('verdict').focus({ preventScroll: true }); }, 30); });
  $('debrief').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'again') begin();
    else if (b.id === 'tobrief') { face(art.front || 'guarded'); show('brief'); }
    else if (b.dataset.t) { $('replay').open = true; $('x' + b.dataset.t).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  });
  addEventListener('keydown', e => { if (view === 'call' && !e.metaKey && !e.ctrlKey && !e.altKey) { const b = $('opt-' + e.key.toUpperCase()); if (b) pick(b); } });
}
