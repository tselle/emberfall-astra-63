let G, X;
const mod = ()=>MODULES[G.module], party = ()=>G.party.map((id)=>G.roster.find((p)=>p.id == id)).filter(Boolean), able = (p)=>p.hp > 0 && !p.dead, living = ()=>party().filter(able), average = ()=>Math.round(living().reduce((n, p)=>n + p.lvl, 0) / Math.max(1, living().length)), hasItem = (id)=>party().some((p)=>p.inv.includes(id));

function kit(p, custom = false) {
  let l = mod().lvl, t = [
    3,
    5,
    9,
    13,
    17
  ].filter((v)=>l >= v).length;
  while(p.lvl < l)level(p);
  if (t) {
    let base = pregen.find((row)=>row[2] == p.cls)[4].split(' ');
    if (custom && p.cls == 'F') base[0] = p.spec;
    p.eq = {};
    p.inv = base.map((k)=>k + t).concat([
      'potion',
      'anti',
      t >= 3 ? 'extra' : 'potion'
    ]);
    if (t >= 2) p.inv.push('ring' + (t - 1));
    if (p.cls == 'M') p.inv.push('bracers' + t, 'wand#8');
    if (custom) G.gold += [
      0,
      150,
      500,
      2000,
      6000,
      12000
    ][t];
  }
  for (let id of [
    ...p.inv
  ])equip(p, id);
  refresh(p, true);
}

function newCompany(id, source) {
  G = {
    version: 2,
    module: id,
    roster: [],
    party: [],
    done: [],
    won: false,
    gold: MODULES[id].gold,
    time: 480,
    march: 0,
    flags: {},
    mods: {},
    seen: {},
    quests: {},
    ground: {},
    journal: [],
    bestiary: {},
    rumors: {}
  };
  if (source) {
    for (let k of [
      'roster',
      'party',
      'done',
      'gold',
      'time',
      'flags',
      'mods',
      'seen',
      'quests'
    ])G[k] = copy(source[k]);
    readyCompany();
  } else G.roster = pregen.map(([name, r, c, stats, gear], i)=>{
    let p = hero(name, r, c, colors[i], stats.slice());
    p.spec = 'long';
    p.foe = 'goblin';
    p.inv = gear.split(' ');
    kit(p);
    return p;
  });
  G.map = mod().hub;
  Object.assign(G, MAPS[G.map].start);
  assembly();
}

function readyCompany() {
  G.won = G.done.includes(G.module);
  G.march = 0;
  for (let p of G.roster)if (!p.dead) {
    while(p.lvl < mod().lvl)level(p);
    p.hp = p.maxhp;
    p.poison = 0;
    refresh(p);
  }
}

function travel(id) {
  G.module = id;
  G.time = (Math.floor(G.time / 1440) + 14) * 1440 + 480;
  readyCompany();
  begin();
}

function begin() {
  showScreen('game');
  $('log').replaceChildren();
  enterMap(mod().hub);
  record(mod().hint);
  log(mod().hint, 'gold');
  dialog(mod().name, mod().intro + '<p>' + mod().hint + '</p>', [
    [
      'Set forth'
    ]
  ]);
}

function assembly() {
  showScreen('assembly');
  mount('assembly', `<div class="panel"><h2>Assemble Your Company</h2><div class="body">${rosterHTML()}</div><div class="actions">${btn('Back', ()=>chooser()) + btn('Create Hero', ()=>createHero(assembly)) + primary('Begin', begin, !living().length)}</div></div>`);
}

function chooser(current = false, tab = 0, id = CAMPAIGNS[tab].order[0], source = null) {
  showScreen('campaign');
  let m = MODULES[id], saved = source && readSlot(source), done = (current ? G : saved)?.done || [], a = CAMPAIGNS[tab];
  function draw(t, i, s = source) {
    chooser(current, t, i, s);
  }
  function select() {
    if (current) {
      if (!G.won) dialog('Leave unfinished work?', 'Your discoveries will be remembered.', [
        [
          'Set out',
          ()=>travel(id)
        ],
        [
          'Stay'
        ]
      ]);
      else travel(id);
    } else newCompany(id, saved);
  }
  let html = a.order.map((k)=>{
    let b = MODULES[k], events = b.maps.flatMap((v)=>vals(MAPS[v].ev || {}));
    return btn(`<small>${b.code} · Levels ${b.levels.join('–')} · ${[
      'Easy',
      'Standard',
      'Hard',
      'Deadly'
    ][b.diff - 1]} <span class="gold">${'◆'.repeat(b.diff) + '◇'.repeat(4 - b.diff)}</span></small><h3>${b.name}${done.includes(k) ? ' ✓' : ''}${current && G.module == k ? ' · Current' : ''}</h3>${b.blurb}<p>${b.size} · ${b.length}</p><small>${b.maps.length} areas · ${events.filter((v)=>v.type == 'enc').length} battles · ${keys(MAPS[b.maps.at(-1)].sites).length} sites · ${events.filter((v)=>v.type == 'chest').length} treasures · ${b.quests.length + b.side.length} commissions</small>`, ()=>{
      let y = $('campaign').querySelector('.body').scrollTop;
      draw(tab, k);
      $('campaign').querySelector('.body').scrollTop = y;
    }, false, 'card' + (id == k ? ' selected' : ''));
  }).join('');
  mount('campaign', `<div class="panel"><h2>Choose an Adventure</h2><div class="tabs">${CAMPAIGNS.map((c, j)=>btn(c.name, ()=>draw(j, c.order[0]), false, j == tab ? 'selected' : '')).join('')}</div><div class="body"><div class="cards">${html}</div></div><div class="actions">${btn('Back', ()=>{
    if (current) {
      showScreen('game');
      render();
    } else title();
  })}${current ? 'Average level ' + average() + (average() < m.lvl ? ' · Dangerous' : '') : `<select id="source"><option value="">New company</option>${saves().map(([s, g])=>`<option ${s == source ? 'selected' : ''} value="${s}">Bring ${esc(g.meta.leader)} · ${s} · L${g.meta.lvl}</option>`).join('')}</select>`}${primary(current ? 'Set out' : 'Assemble the Company', select, current && G.module == id)}</div></div>`);
  if (!current) $('source').onchange = (e)=>draw(tab, id, e.target.value);
}
