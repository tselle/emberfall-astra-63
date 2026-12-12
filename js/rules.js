const keys = Object.keys, vals = Object.values, entries = Object.entries, clamp = (v, l, h)=>Math.min(h, Math.max(l, v)), d = (n, r = Math.random)=>1 + Math.floor(r() * n), pick = (a, r)=>a[d(a.length, r) - 1], range = (n)=>Array.from({
    length: n
  }, (_, i)=>i), copy = (a)=>JSON.parse(JSON.stringify(a));

function seeded(a) {
  return ()=>{
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function roll(s, r) {
  let m = String(s).match(/^(\d*)d(\d+)([+-]\d+)?$/);
  return m ? range(+(m[1] || 1)).reduce((a)=>a + d(+m[2], r), +(m[3] || 0)) : +s;
}
const races = {
  Human: 'FPRMCT',
  Dwarf: 'FCT',
  Elf: 'FRMCT',
  Gnome: 'FCT',
  'Half-elf': 'FRMCT',
  Halfling: 'FCT'
}, classes = {
  F: 'Fighter',
  P: 'Paladin',
  R: 'Ranger',
  M: 'Mage',
  C: 'Cleric',
  T: 'Thief'
}, hd = {
  F: 10,
  P: 10,
  R: 10,
  M: 4,
  C: 8,
  T: 6
}, attrs = 'STR DEX CON INT WIS CHA'.split(' '), primes = {
  F: [
    0
  ],
  P: [
    0,
    5
  ],
  R: [
    0,
    1,
    4
  ],
  M: [
    3
  ],
  C: [
    4
  ],
  T: [
    1
  ]
}, minima = {
  F: [
    9
  ],
  P: [
    12,
    3,
    9,
    3,
    13,
    17
  ],
  R: [
    13,
    13,
    14,
    3,
    14
  ],
  M: [
    3,
    3,
    3,
    9
  ],
  C: [
    3,
    3,
    3,
    3,
    9
  ],
  T: [
    3,
    9
  ]
}, adjust = {
  Dwarf: [
    0,
    0,
    1,
    0,
    0,
    -1
  ],
  Elf: [
    0,
    1,
    -1
  ],
  Gnome: [
    0,
    0,
    0,
    1,
    -1
  ],
  Halfling: [
    -1,
    1
  ]
}, colors = [
  '#ba4934',
  '#4e75ad',
  '#bb873c',
  '#438450',
  '#804f68',
  '#8957c5'
], specs = [
  'long',
  'broad',
  'short',
  'axe',
  'mace',
  'dagger',
  'staff',
  'great'
], foes = [
  'goblin',
  'orc',
  'kobold',
  'undead',
  'giantkin',
  'troll'
];
const xpTable = {
  F: [
    0,
    2,
    4,
    8,
    16,
    32,
    64,
    125,
    250,
    500
  ],
  P: [
    0,
    2.25,
    4.5,
    9,
    18,
    36,
    75,
    150,
    300,
    600
  ],
  M: [
    0,
    2.5,
    5,
    10,
    20,
    40,
    60,
    90,
    135,
    250,
    375,
    750
  ],
  C: [
    0,
    1.5,
    3,
    6,
    13,
    27.5,
    55,
    110,
    225,
    450
  ],
  T: [
    0,
    1.25,
    2.5,
    5,
    10,
    20,
    40,
    70,
    110,
    160,
    220,
    440
  ]
};
xpTable.R = xpTable.P;

function xpAt(p, l = p.lvl + 1) {
  let a = xpTable[p.cls];
  return l > 20 ? Infinity : 1000 * (a[l - 1] ?? a.at(-1) + (l - a.length) * a.at(-2));
}

function gain(p, n) {
  if (!p.dead) p.xp = Math.min(xpAt(p, p.lvl + 2) - 1, p.xp + Math.floor(n * (primes[p.cls].every((i)=>p.stats[i] >= 16) ? 1.1 : 1)));
}
const warrior = (p)=>'FPR'.includes(p.cls), conMod = (p)=>clamp(p.stats[2] - 14, 0, warrior(p) ? 5 : 2) - Math.max(0, 7 - p.stats[2]), caster = (p)=>p.cls == 'P' ? clamp(p.lvl - 8, 0, 9) : p.lvl;
// Raw limits apply before the racial adjustment and class minima.
const racialBounds = {
  Dwarf: [
    [
      8,
      3,
      11,
      3,
      3,
      3
    ],
    [
      18,
      17,
      18,
      18,
      18,
      17
    ]
  ],
  Elf: [
    [
      3,
      6,
      7,
      8,
      3,
      8
    ],
    [
      18,
      18,
      18,
      18,
      18,
      18
    ]
  ],
  Gnome: [
    [
      6,
      3,
      8,
      6,
      3,
      3
    ],
    [
      18,
      18,
      18,
      18,
      18,
      18
    ]
  ],
  Halfling: [
    [
      7,
      7,
      10,
      6,
      3,
      3
    ],
    [
      18,
      18,
      18,
      18,
      17,
      18
    ]
  ],
  'Half-elf': [
    [
      3,
      6,
      6,
      4,
      3,
      3
    ],
    [
      18,
      18,
      18,
      18,
      18,
      18
    ]
  ]
};

function scores(r, c) {
  let a;
  for(let n = 0; n < 1500; n++){
    a = attrs.map(()=>range(4).map(()=>d(6)).sort().slice(1).reduce((s, x)=>s + x));
    if (racialBounds[r] && a.some((x, i)=>x < racialBounds[r][0][i] || x > racialBounds[r][1][i])) continue;
    a = a.map((x, i)=>x + (adjust[r]?.[i] || 0));
    if (minima[c].every((v, i)=>a[i] >= v)) return a;
  }
  return attrs.map((_, i)=>Math.max(12, minima[c][i] || 3));
}

function hero(name, race, cls, color, stats = scores(race, cls)) {
  let p = {
    id: Math.random().toString(36).slice(2),
    name,
    race,
    cls,
    color,
    stats,
    align: cls == 'T' ? 'Neutral Good' : 'Lawful Good',
    strx: 0,
    lvl: 1,
    xp: 0,
    eq: {},
    inv: [],
    prep: {},
    mem: {},
    book: cls == 'M' ? [
      'missile',
      'sleep',
      'armor',
      'burn',
      'shield'
    ] : [],
    fx: {},
    dead: false,
    layUsed: false,
    poison: 0
  };
  if (warrior(p) && stats[0] == 18) p.strx = d(100);
  p.hp = p.maxhp = Math.max(1, hd[cls] + conMod(p));
  return p;
}
const slotTable = {
  M: '1 2 21 32 421 422 4321 4332 43321 44432 444331 444441 5554421 5554421 5555531 55555321 555553321 555553321 555553332 555554332'.split(' '),
  C: '1 2 21 32 331 332 3321 3332 44321 44332 554421 665521 666431 666531 6666421 7776531 7776532 8888642 9999742 9999842'.split(' '),
  P: '1 2 21 22 221 222 3221 3322 3333 3333 3333 3333'.split(' ')
};

function gear(p) {
  return vals(p.eq || {}).filter(Boolean).map(item);
}

function bonus(p, k) {
  return gear(p).reduce((n, i)=>n + (i[k] || 0), 0);
}

function slots(p, l) {
  let n = +(slotTable[p.cls]?.[p.lvl - (p.cls == 'P' ? 9 : 1)]?.[l - 1] || 0);
  if (!n) return 0;
  if (p.cls == 'C') n += [
    13,
    14,
    15,
    16,
    17,
    18
  ].filter((w, i)=>p.stats[4] >= w && [
      1,
      1,
      2,
      2,
      3,
      4
    ][i] == l).length;
  return n * (p.cls == 'M' && gear(p).some((i)=>i.double == l) ? 2 : 1);
}

function known(p) {
  return keys(SPELLS).filter((id)=>{
    let s = SPELLS[id];
    return slots(p, s.l) && (p.cls == 'M' ? p.book.includes(id) : s.c == 'C' && (p.cls != 'P' || ![
      'cause',
      'blindC',
      'cause2',
      'cause3',
      'harm',
      'slay'
    ].includes(id)));
  });
}

function used(p, l) {
  return entries(p.prep).reduce((n, [i, v])=>n + (SPELLS[i].l == l ? v : 0), 0);
}

function trimPrep(p) {
  let remaining = range(10).map((l)=>slots(p, l));
  for (let k of keys(p.prep)){
    let l = SPELLS[k].l;
    p.prep[k] = Math.min(p.prep[k], remaining[l]);
    remaining[l] -= p.prep[k];
  }
}

function refresh(p, fill = false) {
  trimPrep(p);
  p.layUsed = false;
  p.fx = {};
  if (fill) {
    let list = known(p);
    for (let i of keys(p.prep))if (!list.includes(i)) delete p.prep[i];
    for (let i of list){
      let l = SPELLS[i].l;
      if (used(p, l) < slots(p, l)) p.prep[i] = (p.prep[i] || 0) + 1;
    }
    for (let i of list)while(used(p, SPELLS[i].l) < slots(p, SPELLS[i].l))p.prep[i]++;
  }
  p.mem = {
    ...p.prep
  };
}

function learnable(p) {
  return keys(SPELLS).filter((k)=>SPELLS[k].c == 'M' && slots(p, SPELLS[k].l) && !p.book.includes(k)).sort((a, b)=>SPELLS[b].l - SPELLS[a].l);
}

function level(p, auto = true) {
  p.lvl++;
  p.xp = Math.max(p.xp, xpAt(p, p.lvl));
  let n = p.lvl <= ('TM'.includes(p.cls) ? 10 : 9) ? Math.max(1, d(hd[p.cls]) + conMod(p)) : warrior(p) ? 3 : p.cls == 'M' ? 1 : 2;
  p.maxhp += n;
  p.hp += n;
  if (auto && p.cls == 'M' && learnable(p).length) p.book.push(learnable(p)[0]);
  refresh(p, true);
}
const saveTable = {
  F: [
    '14 16 15 17 17',
    '13 15 14 16 16',
    '11 13 12 13 14',
    '10 12 11 12 13',
    '8 10 9 9 11',
    '7 9 8 8 10',
    '5 7 6 5 8',
    '4 6 5 4 7',
    '3 5 4 4 6'
  ],
  M: [
    '14 11 13 15 12',
    '13 9 11 13 10',
    '11 7 9 11 8',
    '10 5 7 9 6',
    '8 3 5 7 4'
  ],
  T: [
    '13 14 12 16 15',
    '12 12 11 15 13',
    '11 10 10 14 11',
    '10 8 9 13 9',
    '9 6 8 12 7',
    '8 4 7 11 5',
    '7 2 6 10 3'
  ],
  C: [
    '10 14 13 16 15',
    '9 13 12 15 14',
    '7 11 10 13 12',
    '6 10 9 12 11',
    '5 9 8 11 10',
    '4 8 7 10 9',
    '2 6 5 8 7'
  ]
};

function saveTargets(p) {
  let c = warrior(p) || !p.cls ? 'F' : p.cls, n = (p.lvl || Math.ceil(p.hd)) - 1, a = saveTable[c], m = Math.floor((p.stats?.[2] || 0) / 3.5);
  return a[clamp(Math.floor(n / ({
    F: 2,
    T: 4,
    C: 3,
    M: 5
  })[c]), 0, a.length - 1)].split(' ').map((s, i)=>+s - bonus(p, 'save') - (p.cls == 'P' ? 2 : 0) - (i == 0 && [
      'Dwarf',
      'Halfling'
    ].includes(p.race) || [
      1,
      4
    ].includes(i) && [
      'Dwarf',
      'Halfling',
      'Gnome'
    ].includes(p.race) ? m : 0));
}

function derived(p) {
  if (!p.cls) return p;
  let n = p.lvl - 1, w = item(p.eq.melee), a = item(p.eq.armor), sh = item(p.eq.shield), dex = p.stats[1], str = Math.max(p.stats[0] + (p.fx.strength ? 3 : 0), bonus(p, 'str')), spec = p.cls == 'F' && p.spec == w?.base, light = !a || a.light;
  return {
    ac: Math.min((a?.ac ?? 10) - (a?.plus || 0), p.fx.armor ? 6 : 10, bonus(p, 'bracers') || 10) - (sh ? 1 + (sh.plus || 0) : 0) - bonus(p, 'protect') - clamp(dex - 14, 0, 4) + Math.max(0, 7 - dex),
    thac0: 20 - (warrior(p) ? n : p.cls == 'C' ? 2 * Math.floor(n / 3) : Math.floor(n / (p.cls == 'T' ? 2 : 3))),
    hit: (str > 18 ? 3 : str == 18 ? 1 + (p.strx >= 51 ? 1 : 0) + (p.strx == 100 ? 1 : 0) : str >= 17 ? 1 : str < 8 ? -1 : 0) + Number(spec) + (w?.plus || 0) + Number(p.race == 'Elf' && [
      'long',
      'short'
    ].includes(w?.base)),
    dmg: (str > 18 ? str - 12 : str == 18 ? 2 + (p.strx > 0) + (p.strx > 75) + (p.strx > 90) + (p.strx == 100) : str >= 16 ? 1 : 0) + 2 * spec + (w?.plus || 0),
    bow: clamp(dex - 15, 0, 3) + (item(p.eq.missile)?.plus || 0) + Number(p.race == 'Halfling' && [
      'sling',
      'darts'
    ].includes(item(p.eq.missile)?.base) || p.race == 'Elf' && item(p.eq.missile)?.base == 'bow'),
    apr: 1 + .5 * spec + (warrior(p) ? n >= 12 ? 1 : n >= 6 ? .5 : 0 : 0),
    off: p.cls == 'R' && light && !sh && !w?.two,
    mv: ([
      'Dwarf',
      'Halfling',
      'Gnome'
    ].includes(p.race) ? 10 : 12) * (p.eq.boots == 'speed' ? 2 : 1),
    force: clamp(str - 9, 1, 18)
  };
}

function skill(p, i) {
  let racial = {
    Dwarf: [
      10,
      15,
      0,
      0,
      0
    ],
    Elf: [
      -5,
      0,
      5,
      10,
      5
    ],
    Gnome: [
      5,
      10,
      5,
      5,
      10
    ],
    'Half-elf': [
      0,
      0,
      0,
      5,
      0
    ],
    Halfling: [
      5,
      5,
      10,
      15,
      5
    ]
  };
  return p?.cls == 'T' ? clamp([
    30,
    25,
    30,
    25,
    20
  ][i] + 5 * (p.lvl - 1) + 3 * (p.stats[1] - 13) + (racial[p.race]?.[i] || 0), 5, 95) : 0;
}

function equip(p, id) {
  let a = item(id), s = a.slot;
  if (!s || !a.allow.includes(p.cls) || !p.inv.includes(id) || s == 'shield' && item(p.eq.melee)?.two) return false;
  if (s == 'ring' && p.eq.ring) s = 'ring2';
  if (a.two && p.eq.shield) {
    p.inv.push(p.eq.shield);
    delete p.eq.shield;
  }
  if (p.eq[s]) p.inv.push(p.eq[s]);
  p.eq[s] = id;
  p.inv.splice(p.inv.indexOf(id), 1);
  return true;
}
