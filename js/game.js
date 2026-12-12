const cell = (x = G.x, y = G.y)=>X.cells[y]?.[x] ?? '#', eventKey = (k)=>G.map + ':' + k, cleared = (k)=>!!G.flags[eventKey(k)], trapKey = (x = G.x, y = G.y)=>'trap:' + G.map + ':' + x + ',' + y, trapState = (x, y)=>G.flags[trapKey(x, y)], ground = (x = G.x, y = G.y)=>G.ground[G.map]?.[x + ',' + y] || [], pile = ()=>(G.ground[G.map] ??= {})[G.x + ',' + G.y] ??= [], cleanPile = ()=>{
  if (!ground().length) delete G.ground[G.map][G.x + ',' + G.y];
}, pad2 = (n)=>String(n).padStart(2, '0'), clock = (n = G.time)=>'Day ' + (1 + Math.floor(n / 1440)) + ' · ' + pad2(Math.floor(n / 60) % 24) + ':' + pad2(n % 60);

function save(slot) {
  if (Combat.active) return;
  G.meta = {
    leader: party()[0]?.name,
    where: X.map.name,
    when: clock(),
    saved: new Date().toLocaleString(),
    ts: Date.now(),
    mod: mod().code + ' · ' + mod().name,
    lvl: average()
  };
  try {
    localStorage.setItem('emberfall.save.' + slot, JSON.stringify(G));
    if (slot != 'auto') log('Company saved.', 'good');
  } catch  {
    log('Unable to save. Check local storage.', 'bad');
  }
}

function readSlot(slot) {
  try {
    let a = JSON.parse(pref('save.' + slot));
    if (!a || !a.meta || !Array.isArray(a.roster) || !a.party?.length || !a.party.every((k)=>a.roster.find((p)=>p.id == k)) || !MAPS[a.map]?.grid[a.y]?.[a.x]) return null;
    a.module ??= 'hollow';
    if (!MODULES[a.module] || !Number.isFinite(a.meta.ts) || !Number.isInteger(a.dir) || a.dir < 0 || a.dir > 3 || !Number.isFinite(a.time) || a.party.length > 6 || new Set(a.party).size != a.party.length) return null;
    for (let p of a.roster){
      if (!p.name || !classes[p.cls] || !Array.isArray(p.stats) || p.stats.length != 6 || !Array.isArray(p.inv) || !p.eq || !Number.isFinite(p.hp) || !Number.isFinite(p.lvl)) return null;
      if ([
        ...p.inv,
        ...vals(p.eq)
      ].some((id)=>id && !item(id))) return null;
      p.fx ??= {};
      p.prep ??= {};
      p.mem ??= {};
      p.book ??= [];
      p.poison ??= 0;
      if ([
        ...keys(p.prep),
        ...keys(p.mem)
      ].some((k)=>!SPELLS[k])) return null;
    }
    a.done ??= a.won ? [
      a.module
    ] : [];
    a.journal ??= [];
    a.march ??= 0;
    for (let k of [
      'flags',
      'mods',
      'seen',
      'quests',
      'ground',
      'bestiary',
      'rumors'
    ])a[k] ??= {};
    return a;
  } catch  {
    return null;
  }
}
const saves = ()=>[
    'auto',
    '1',
    '2',
    '3'
  ].map((k)=>[
      k,
      readSlot(k)
    ]).filter((a)=>a[1]).sort((a, b)=>b[1].meta.ts - a[1].meta.ts);

function load(k) {
  let g = readSlot(k);
  if (!g) return;
  G = g;
  showScreen('game');
  $('log').replaceChildren();
  enterMap(G.map, {
    x: G.x,
    y: G.y,
    dir: G.dir
  }, false);
  log('Welcome back, ' + G.meta.leader + '.');
}

function slotsMenu(write = false) {
  dialog(write ? 'Save Game' : 'Load Game', (write ? [
    '1',
    '2',
    '3'
  ] : [
    'auto',
    '1',
    '2',
    '3'
  ]).map((k)=>{
    let m = readSlot(k)?.meta;
    return card(row('<div><b>' + k + '</b> · ' + (m ? `${esc(m.leader)} L${m.lvl} · ${esc(m.where)} · ${esc(m.when)}<br><small>${esc(m.mod)} · ${esc(m.saved)}</small>` : 'Empty') + '</div>', btn(write ? m ? 'Overwrite' : 'Save' : 'Load', ()=>{
      if (!write) return load(k);
      save(k);
      closeDialog();
    }, !write && !m)));
  }).join(''));
}

function title() {
  showScreen('title');
  let [k, g] = saves()[0] || [];
  mount('start', btn('New Game', ()=>chooser(), false, 'primary', 'sword') + btn('Continue' + (g ? '<small>' + esc(g.meta.where) + ' · ' + esc(g.meta.when) + '</small>' : ''), ()=>load(k), !g, '', 'play') + btn('Load Game', ()=>slotsMenu(), !g, '', 'load') + btn('How to Play', help, false, '', 'book'));
}

function menu() {
  if (Combat.active) return;
  dialog('Menu', `<p>${mod().name} · ${X.map.name}</p>`, [
    [
      'Map',
      atlas
    ],
    [
      'Journal',
      ()=>journal()
    ],
    [
      'Bestiary',
      bestiary
    ],
    [
      'Touch Controls',
      cyclePad
    ],
    [
      'Save',
      ()=>slotsMenu(true)
    ],
    [
      'Load',
      ()=>slotsMenu()
    ],
    [
      'Campaign',
      ()=>chooser(true, CAMPAIGNS.findIndex((a)=>a.order.includes(G.module)), G.module),
      !X.map.safe
    ],
    [
      'How to Play',
      help
    ],
    [
      'Quit to Title',
      title
    ],
    [
      'Resume'
    ]
  ]);
}

function defeat() {
  dialog('Company fallen', mod().lose, [
    [
      'Load Game',
      ()=>slotsMenu()
    ],
    [
      'Title',
      title
    ]
  ], true);
}

function hud() {
  let m = X.map, w = m.overland, [u, v] = directions[G.dir], detail = w ? tileName(G.x, G.y) + (G.march >= 600 ? ' · Weary' : ' · ' + Math.floor(G.march / 60) + 'h march') : [
    'North',
    'East',
    'South',
    'West'
  ][G.dir] + ' · ' + tileName(G.x + u, G.y + v) + (ground().length ? ' · Gear underfoot' : '');
  mount('hud', btn('Party ' + party().map((p)=>'<span class="' + (p.hp > p.maxhp / 3 ? 'good' : 'bad') + '">●</span>').join(''), toggleParty, false, '', 'party') + '<b>' + m.name + '</b><small class="detail">' + detail + '</small><span class="push"></span><small>' + clock() + '</small> <b>' + G.gold + ' gp</b>');
  drawer();
}

function commands() {
  let w = X.map.overland;
  mount('cmdbar', [
    [
      w ? 'Visit' : 'Search',
      w ? 'enter' : 'f',
      'search'
    ],
    [
      'Camp',
      'r',
      'camp'
    ],
    [
      'Map',
      'm',
      'map'
    ],
    [
      'Journal',
      'j',
      'book'
    ],
    [
      'Bestiary',
      'b',
      'star'
    ],
    [
      'Menu',
      'escape',
      'menu'
    ]
  ].map(([n, k, i])=>btn(n, ()=>dispatch(k), false, '', i, n + ' (' + k + ')')).join(''));
  $('cmdhint').textContent = (w ? 'North up · tap a direction to travel one mile' : 'W/S move · A/D turn · Q/E strafe') + ' · ✥ touch pad · P party · 1–6 sheets';
}

function render() {
  if (Combat.active) return;
  let w = X.map.overland;
  $('view3d').hidden = w;
  $('overCanvas').hidden = !w;
  if (w) Over.render();
  else View3D.render();
  hud();
  paintMap($('minimap'));
  commands();
}

function enterMap(id, point, checkpoint = true) {
  clearInterval(repeatTimer);
  let m = MAPS[id];
  G.map = id;
  if (point?.site) {
    let s = m.sites[point.site];
    point = {
      x: s.x,
      y: s.y,
      dir: 2
    };
  }
  Object.assign(G, point || m.start);
  X = {
    map: m,
    cells: m.grid.map((r)=>[
        ...r
      ]),
    listen: {},
    calm: {},
    alert: {},
    busy: false
  };
  for (let [k, v] of entries(G.mods[id] || {})){
    let [x, y] = k.split(',');
    X.cells[y][x] = v;
  }
  if (m.overland) Over.prepare();
  else View3D.prepare();
  reveal();
  pads();
  render();
  if (checkpoint) {
    record('Arrived at ' + m.name + '.');
    log(m.name, 'gold');
    save('auto');
  }
}

function modify(x, y, k) {
  (G.mods[G.map] ??= {})[x + ',' + y] = k;
  X.cells[y][x] = k;
  View3D.pack();
}

function tick(n) {
  G.time += n;
  for (let p of party()){
    if (p.fx.strength <= G.time) delete p.fx.strength;
    if (!p.dead && p.poison && G.time >= p.poison) {
      p.poison = 0;
      p.dead = true;
      p.hp = -10;
      log(p.name + ' succumbed to venom.', 'bad');
    }
  }
  if (!living().length) {
    defeat();
    return false;
  }
  return true;
}

function reward(gold, items = [], xp = 0) {
  let pcs = party().filter((p)=>!p.dead);
  G.gold += gold;
  for (let p of pcs)gain(p, Math.floor((gold + xp) / pcs.length));
  living()[0]?.inv.push(...items);
  log('Recovered ' + gold + ' gp. ' + items.map((i)=>item(i).name).join(', '), 'good');
}

async function lootGround() {
  if (!await ask('Loose gear', ground().map((i)=>item(i).name).join(', '), [
    'Take everything',
    'Leave'
  ])) {
    living()[0].inv.push(...pile().splice(0));
    cleanPile();
  }
}

async function lock(x, y) {
  let key = X.map.keyItem, p = thief(0), strong = living().sort((a, b)=>derived(b).force - derived(a).force)[0], mage = living().find((p)=>p.mem.knock), attempt = `pick:${G.map}:${x},${y}:${p?.id}:${p?.lvl}`, n = await ask('Locked door', 'The latch refuses to move.', [
    [
      'Use key',
      !key || !hasItem(key)
    ],
    [
      'Pick ' + skill(p, 0) + '%',
      !p || G.flags[attempt]
    ],
    [
      'Force ' + derived(strong).force + '/20'
    ],
    [
      'Knock',
      !mage
    ],
    'Leave'
  ]);
  if (n == 4) return;
  let ok = n == 0 || n == 3;
  if (n == 3) spendSpell(mage, 'knock');
  if (n == 1 || n == 2) {
    if (!tick(10)) return;
    if (n == 1) {
      G.flags[attempt] = true;
      ok = d(100) <= skill(p, 0);
    } else ok = d(20) <= derived(strong).force;
  }
  if (ok) {
    modify(x, y, 'D');
    log('The lock opens.', 'good');
  } else {
    log('The door holds fast.', 'bad');
    if (n == 2 && d(4) == 1) await wander();
  }
}

function checkSecrets(passive) {
  for (let [u, v] of directions){
    let x = G.x + u, y = G.y + v;
    if (cell(x, y) == 'S' && living().some((p)=>{
      let elf = p.race.endsWith('elf') || p.race == 'Elf';
      return passive ? elf && d(6) == 1 : d(6) <= (elf ? 2 : 1);
    })) {
      modify(x, y, 'D');
      log('Secret door revealed!', 'good');
    }
    if (!passive && X.map.traps?.[x + ',' + y] && !trapState(x, y)) {
      let t = thief(1);
      if (d(100) <= skill(t, 1) || living().some((p)=>d(6) <= (p.race == 'Dwarf' ? 2 : 1))) {
        G.flags[trapKey(x, y)] = d(100) <= skill(t, 1) ? 'off' : 'found';
        log('Trap ' + (trapState(x, y) == 'off' ? 'disarmed.' : 'marked.'), 'good');
      }
    }
  }
}

function trap(k) {
  let p = thief(1);
  if (d(100) <= skill(p, 1)) {
    log('A trap spotted in time.');
    return true;
  }
  let group = [
    'fire rune',
    'falling stones',
    'gas'
  ].includes(k);
  for (let a of group ? living() : [
    k == 'pit' ? living()[0] : pick(living())
  ]){
    let n = roll(Math.max(1, Math.round(mod().lvl / (group ? 3 : 2))) + 'd6');
    if (d(20) >= saveTargets(a)[k == 'gas' ? 0 : 3]) n = Math.floor(n / 2);
    a.hp -= n;
    if (a.hp <= -10) a.dead = true;
    log(k + ' · ' + a.name + ' loses ' + n + ' HP.', 'bad');
  }
  return tick(0);
}

async function wander() {
  if (X.map.wander) await fight({
    mons: [
      [
        pick(X.map.wander),
        d(2)
      ]
    ],
    text: 'Wandering creatures approach.'
  });
}

async function arrival() {
  let m = X.map, k = cell(), e = m.ev?.[k], t = m.traps?.[G.x + ',' + G.y];
  checkSecrets(true);
  if (m.stairs?.[k]) {
    let { map, ...point } = m.stairs[k];
    return enterMap(map, point);
  }
  if (t && !trapState()) {
    G.flags[trapKey()] = 'off';
    if (!trap(t)) return;
  }
  if (ground().length) await lootGround();
  let guarding = e?.type == 'chest' && !cleared(k);
  if (await watch(null, guarding)) return;
  if (e && !cleared(k)) {
    if (e.type == 'chest') {
      if (await ask('Treasure', e.text, [
        'Open',
        'Leave'
      ])) return;
      if (e.trap && !trap(e.trap)) return;
      reward(e.gold, e.items);
    } else if (e.type == 'text') {
      log(e.text);
      record(e.text);
      if (e.items) reward(0, e.items);
    }
    G.flags[eventKey(k)] = true;
    deed(e.quest);
    save('auto');
    return;
  }
  listen();
  if (m.wander && d(100) <= 2) await wander();
}

function animate(dx, dy, dd) {
  X.moving = true;
  let start = performance.now(), n = dd ? 140 : 170, x = G.x + .5, y = G.y + .5, a = G.dir, old = X;
  return new Promise((done)=>{
    let ended = false;
    function finish() {
      if (!ended) {
        ended = true;
        old.moving = false;
        done();
      }
    }
    function frame(t) {
      if (ended || old != X) return;
      let f = clamp((t - start) / n, 0, 1);
      if (f >= 1) return finish();
      if (old.map.overland) Over.render(x - .5 + dx * f, y - .5 + dy * f);
      else View3D.render(x + dx * f, y + dy * f, a + dd * f, true);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setTimeout(finish, n + 45);
  });
}

async function walk(k) {
  let m = X.map;
  X.before = null;
  if (k == 'a' || k == 'd') {
    let n = k == 'a' ? -1 : 1;
    await animate(0, 0, n);
    G.dir = (G.dir + 4 + n) % 4;
    reveal();
    return;
  }
  let [u, v] = directions[(G.dir + ({
    w: 0,
    s: 2,
    q: 3,
    e: 1
  })[k]) % 4], x = G.x + u, y = G.y + v, b = cell(x, y);
  if (k == 'w' && m.locs?.[b]) return service(m.locs[b]);
  if (b == 'G' && k == 'w') {
    if (!await ask('Town gate', 'Take the road to ' + MAPS[m.exit].name + '?', [
      'Travel',
      'Stay'
    ])) enterMap(m.exit);
    return;
  }
  if (b == 'L') return lock(x, y);
  if ('#HBGSTF123456789'.includes(b)) return log(tileName(x, y) + ' blocks the way.');
  if (m.ev?.[b]?.type == 'enc' && !cleared(b)) return watch(b);
  X.before = [
    G.x,
    G.y
  ];
  await animate(u, v, 0);
  G.x = x;
  G.y = y;
  if (!tick(1)) return;
  reveal();
  render();
  await arrival();
}

function spendCures() {
  let hurt = ()=>party().filter((p)=>!p.dead && p.hp < p.maxhp).sort((a, b)=>b.maxhp - b.hp - (a.maxhp - a.hp))[0];
  for (let p of living()){
    for (let k of keys(heals))while(p.mem[k] && hurt())if (spendSpell(p, k)) restore(hurt(), k);
    if (p.cls == 'P' && !p.layUsed && hurt()) {
      let a = hurt();
      a.hp = Math.min(a.maxhp, Math.max(0, a.hp) + 2 * p.lvl);
      p.layUsed = true;
    }
  }
}

async function rest(inn = false, many = false) {
  let m = X.map;
  if (!inn && m.safe) return log('Visit the inn to rest.');
  if (!inn && !many) {
    let choice = await ask('Make camp', 'Eight hours. An attack will interrupt your rest.', [
      'Rest',
      'Rest until healed',
      'Cancel'
    ]);
    if (choice == 2) return;
    many = choice == 1;
  }
  let count = 0;
  do {
    if (inn && G.gold < party().length) break;
    if (inn || many) spendCures();
    if (!inn && (m.wander && d(100) <= 35 || m.overland && !m.sites[cell()]?.safe && d(100) <= 32)) {
      await fight({
        mons: [
          [
            pick(m.wander || m.enc),
            2
          ]
        ],
        text: 'Your camp is attacked!'
      });
      return;
    }
    if (inn) G.gold -= party().length;
    if (!tick(inn ? 1440 - G.time % 1440 + 420 : 480)) return;
    for (let p of party())if (!p.dead) {
      p.hp = Math.min(p.maxhp, Math.max(0, p.hp) + (inn ? 3 : 1) + 10 * bonus(p, 'regen'));
      refresh(p);
    }
    G.march = 0;
    count++;
  }while (many && count < (inn ? 60 : 14) && party().some((p)=>!p.dead && p.hp < p.maxhp))
  log('Rested ' + count + ' night(s).', 'good');
  reveal();
  render();
  save('auto');
}

async function run(fn) {
  if (!X || X.busy || topDialog() || Combat.active || $('game').hidden) return;
  let old = X;
  old.busy = true;
  try {
    await fn();
  } finally{
    old.busy = false;
    if (old == X && !Combat.active && !$('game').hidden) {
      render();
      let next = X.pending;
      X.pending = null;
      if (next && !topDialog()) dispatch(next);
    }
  }
}

function dispatch(k) {
  if (topDialog() || $('game').hidden) return;
  if (k == 'p') return toggleParty();
  if (Combat.active) return Combat.key(k);
  if (X.busy) {
    if (X.moving && k.length == 1 && 'wasdqe'.includes(k)) X.pending = k;
    return;
  }
  if ('123456'.includes(k) && party()[+k - 1]) return sheet(party()[+k - 1]);
  if (k == 'escape') return menu();
  if (k == 'm') return atlas();
  if (k == 'j') return journal();
  if (k == 'b') return bestiary();
  if (k == 'r') return run(()=>rest());
  if (X.map.overland) {
    if (k == 'enter') return run(visit);
    let i = 'wdsaceqz'.indexOf(k);
    if (i >= 0) return run(()=>wildMove(...around[i]));
  } else if (k == 'f') return run(()=>{
    if (tick(10)) {
      log('Searching nearby squares…');
      checkSecrets(false);
    }
  });
  else if ('wasdqe'.includes(k) && k.length == 1) return run(()=>walk(k));
}
document.addEventListener('keydown', (e)=>{
  if (e.ctrlKey || e.metaKey || e.altKey || [
    'INPUT',
    'SELECT',
    'TEXTAREA'
  ].includes(e.target.tagName)) return;
  let k = {
    ArrowUp: 'w',
    ArrowDown: 's',
    ArrowLeft: 'a',
    ArrowRight: 'd',
    ' ': 'enter'
  }[e.key] || e.key.toLowerCase(), a = topDialog();
  if (a) {
    if (k == 'escape') {
      e.preventDefault();
      a.dismiss();
    }
    if (k == 'enter') {
      e.preventDefault();
      if (!e.repeat) (a.contains(document.activeElement) && document.activeElement.tagName == 'BUTTON' ? document.activeElement : a.querySelector('button.primary:not(:disabled)'))?.click();
    }
    return;
  }
  if (!$('game').hidden && k != 'tab') {
    if (k == 'enter' && e.target.tagName == 'BUTTON' && e.target.matches(':focus-visible') && !Combat.active) return;
    e.preventDefault();
    if (!e.repeat || !Combat.active && !X.busy && 'wasdqe'.includes(k)) dispatch(k);
  }
});
window.addEventListener('resize', ()=>{
  if (!$('title').hidden) landscape();
  else if (!$('game').hidden && !Combat.active) render();
});
document.addEventListener('DOMContentLoaded', ()=>{
  View3D.init();
  Over.init();
  $('minimap').onclick = ()=>dispatch('m');
  $('party').hidden = pref('party') != '1';
  title();
});
