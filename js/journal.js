function record(text) {
  if (!G.journal.some((j)=>j.module == G.module && j.text == text)) G.journal.push({
    module: G.module,
    time: G.time,
    text
  });
}

function rumor() {
  let i = G.rumors[G.module] || 0, a = mod().rumors, s = a[i % a.length];
  G.rumors[G.module] = i + 1;
  record(s);
  log(s);
  dialog('Word on the road', s);
}
const ready = (k)=>G.flags['q:' + k] && (!QUESTS[k].needItem || hasItem(QUESTS[k].needItem)), qXP = (q)=>Math.max(5, 5 * Math.round(q.xp / 20));

function deed(k) {
  if (k) {
    G.flags['q:' + k] = true;
    record('Deed: ' + QUESTS[k].goal);
    log(QUESTS[k].name + ' · return to the Hall.', 'good');
  }
}

function hall(name) {
  let m = mod(), lines = [], won = false;
  for (let k of [
    ...m.side,
    ...m.quests
  ]){
    let q = QUESTS[k];
    if (G.quests[k] == 'active' && ready(k)) {
      if (q.needItem) {
        let p = party().find((p)=>p.inv.includes(q.needItem));
        p.inv.splice(p.inv.indexOf(q.needItem), 1);
      }
      G.gold += q.gold;
      party().forEach((p)=>gain(p, qXP(q)));
      G.quests[k] = 'done';
      let s = q.name + ' · paid ' + q.gold + ' gp and ' + qXP(q) + ' XP each.';
      lines.push('<p class="good">' + s + '</p>');
      record(s);
      if (k == m.final && !G.won) {
        won = G.won = true;
        G.done.push(G.module);
        record('Completed ' + m.name);
      }
    }
  }
  for (let k of [
    m.quests.find((k)=>G.quests[k] != 'done'),
    ...m.side
  ])if (k && G.quests[k] != 'done') {
    let q = QUESTS[k];
    if (!G.quests[k]) {
      G.quests[k] = 'active';
      record(q.goal);
      if (q.reveal) revealSite(q.reveal);
    }
    lines.push(card('<b>' + q.name + '</b> · ' + (q.side ? 'Side' : 'Main') + '<br>' + q.offer + '<br>' + q.gold + ' gp · ' + qXP(q) + ' XP each' + (ready(k) ? btn('Report', ()=>{
      closeDialog();
      hall(name);
    }) : '')));
  }
  hud();
  save('auto');
  let go = won && m.next && !G.done.includes(m.next);
  dialog(won ? 'Adventure complete' : name, '<h3>' + m.names.giver + '</h3>' + (lines.join('') || 'All commissions settled.') + (won ? '<p>' + m.victory + '</p>' : ''), go ? [
    [
      'Set out · ' + MODULES[m.next].name,
      ()=>travel(m.next)
    ],
    [
      'Stay'
    ]
  ] : [
    [
      'Close'
    ]
  ]);
}

function journal(notes = false) {
  let a = keys(G.quests).sort((x, y)=>score(x) - score(y));
  function score(k) {
    return G.quests[k] == 'done' ? 2 : ready(k) ? 0 : 1;
  }
  function entry(k) {
    let q = QUESTS[k];
    return card(`<b>${q.name}</b> · ${q.side ? 'Side' : 'Main'} · ${[
      'Ready to report',
      'Active',
      'Done'
    ][score(k)]}<p>${q.lead}: ${q.offer}</p>${q.gold} gp · ${qXP(q)} XP per survivor ${q.needItem && score(k) == 1 && G.flags['q:' + k] ? ' · Required item not carried' : ''}`);
  }
  dialog('Company Journal', row(...[
    'Commissions',
    'Notes'
  ].map((s, i)=>btn(s, ()=>{
      closeDialog();
      journal(!!i);
    }, !!i == notes))) + (notes ? G.journal.slice().reverse().map((j)=>card('<small>' + MODULES[j.module].code + ' · ' + clock(j.time) + '</small><br>' + esc(j.text))).join('') : (a.filter((k)=>QUESTS[k].module == G.module).map(entry).join('') || 'Visit the Hall for commissions.') + '<details><summary>Earlier adventures</summary>' + a.filter((k)=>QUESTS[k].module != G.module).map(entry).join('') + '</details>'));
}
