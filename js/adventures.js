const stories = {
  thorn_cellar: [
    'Damp grain swells against the cellar door. A trail of tiny wet footprints runs into the malt store.',
    'A giant copper kettle hangs from the rafters, its bottom cut away. Scratched on the wall: SKARRIK, KING OF BEER.',
    'The beer runs red between the flagstones. Skarrik lowers his kettle crown and charges.'
  ],
  crypt1: [
    'A broken sunburst marks the Ruined Abbey of the Dawn. The lower half of every inscription has been clawed away.',
    'Chisel marks surround an empty niche for the Dawn Reliquary. A greasy print leads toward the iron door.',
    'Redfang holds up a string of teeth. “Another offering for the ashes!”'
  ],
  crypt2: [
    'The ghoul shrine stinks of tallow. Below the altar a hundred little mouths whisper a single name.',
    'A basin of ash stirs in a wind you cannot feel.',
    'Malvek the Ashen turns from the brazier. His circle begins to chant.'
  ],
  tower: [
    'Black arrows jut from the stair. Someone has scratched T.H. into the mortar.',
    'Through a crack in the floor you hear a girl singing a harvest song.',
    'The Bloodmane Packlord bars the cell door. Tamsin cries out from behind him.'
  ],
  cold_mine: [
    'The last cart of silver ore still stands on the rails. The handles are frozen to the bone.',
    'The miners left a warning: Take the seal, not the crown.',
    'Gorrak Skullsplitter kicks a mine cart aside. Dust showers from the roof.'
  ],
  cold_barrow: [
    'Frozen soldiers kneel before a vacant throne. Their eyes follow the light.',
    'The king’s sword is missing from its stone scabbard. There is frost on your breath.',
    'The Iron King rises. The light dims as he reaches for the life in your veins.'
  ],
  rav_moor: [
    'The inn is a blackened shell. Twelve places are set at a table in the ash.',
    'A trail of green blood thickens into living threads. A troll holds the causeway.',
    'Gnashrot hauls himself out of the mire, every scar knitting shut.'
  ],
  rav_keep: [
    'A boulder has punched through the gallery floor. From above comes the scrape of stone.',
    'The gargoyles are facing inward. One closes an eye.',
    'Grull hefts a block of the keep’s own battlements.'
  ],
  rav_pit: [
    'A ribbon of black water falls into the pit without a sound.',
    'A circle of raven feathers surrounds a mirror. In it the company stands alone.',
    'Vharra breaks the mirror. A thousand black wings beat against the roof.'
  ]
};

function floorMap(m, index, name, seed, fights, chests, boss, side, w = 25, h = 19) {
  let r = seeded(seed), z = seeded(seed + 32452843), id = m.maps[index], a = grid(w, h), ev = {}, stairs = {}, traps = {}, centers = range(12).map((i)=>[
      Math.round(3 + i % 4 * (w - 7) / 3),
      Math.round(3 + Math.floor(i / 4) * (h - 7) / 2)
    ]), order = [], links = [], start = {
    x: 3,
    y: 3,
    dir: 1
  };
  function carve(i) {
    order.push(i);
    let [x, y] = centers[i];
    for(let u = -1; u <= 1; u++)for(let v = -1; v <= 1; v++)a[y + v][x + u] = '.';
    let neighbors = directions.map(([u, v])=>i + u + 4 * v).filter((j)=>j >= 0 && j < 12 && Math.abs(j % 4 - i % 4) <= 1);
    while(neighbors.some((j)=>!order.includes(j))){
      let j = pick(neighbors.filter((j)=>!order.includes(j)), r), [b, c] = centers[j], u = Math.sign(b - x), v = Math.sign(c - y);
      links.push([
        i,
        j,
        x + u * 2,
        y + v * 2
      ]);
      for(let k = 1; k < Math.abs(b - x) + Math.abs(c - y); k++)a[y + v * k][x + u * k] = k == 2 ? 'D' : '.';
      carve(j);
    }
  }
  carve(0);
  // Widen selected chambers and add loops before sorting by shortest walking route.
  let shape = seeded(seed + 77);
  for (let i of order){
    let [x, y] = centers[i];
    if (w >= 25 && shape() < .6) for (let u of [
      -2,
      2
    ])for (let v of [
      -1,
      1
    ])a[y + v][x + u] = '.';
    if (h >= 18 && shape() < .35) for (let u of [
      -1,
      1
    ])for (let v of [
      -2,
      2
    ])a[y + v][x + u] = '.';
    if (!m.generated) continue;
    for (let j of [
      i + 1,
      i + 4
    ]){
      if (j >= 12 || j == i + 1 && j % 4 == 0 || links.some(([s, t])=>s == i && t == j || s == j && t == i) || shape() > .25) continue;
      let [b, c] = centers[j], u = Math.sign(b - x), v = Math.sign(c - y);
      for(let n = 2; n < Math.abs(b - x) + Math.abs(c - y) - 1; n++)a[y + n * v][x + n * u] = n == 2 ? 'D' : '.';
    }
  }
  let distances = {
    '3,3': 0
  }, frontier = [
    [
      3,
      3
    ]
  ];
  for (let [x, y] of frontier)for (let [u, v] of directions){
    let k = [
      x + u,
      y + v
    ];
    if (a[k[1]]?.[k[0]] && a[k[1]][k[0]] != '#' && distances[k] == null) {
      distances[k] = distances[[
        x,
        y
      ]] + 1;
      frontier.push(k);
    }
  }
  if (centers.some((k)=>distances[k] == null)) throw Error('Disconnected floor ' + id);
  order.sort((i, j)=>distances[centers[i]] - distances[centers[j]]);
  let end = order.at(-1), [bx, by] = centers[end], prev = m.maps[index - 1], next = m.maps[index + 1], hub = MAPS[m.hub], back = MAPS[prev];
  a[3][2] = '<';
  stairs['<'] = index == 1 ? {
    map: m.hub,
    x: hub.start.x,
    y: 2,
    dir: 2
  } : {
    map: prev,
    ...back.down
  };
  if (id == 'tower' || id == 'rav_moor' || id == 'rav_keep') stairs['<'] = {
    map: m.maps.at(-1),
    site: id == 'rav_moor' ? 'B' : 'C'
  };
  if (next != m.maps.at(-1) && next != 'tower' && id != 'rav_moor') {
    stairs['>'] = {
      map: next,
      ...start
    };
    a[by][bx + 1] = '>';
  }
  function put(i, e, dx = 0, dy = 0) {
    let [x, y] = centers[i], k = String.fromCharCode(97 + keys(ev).length);
    a[y + dy][x + dx] = k;
    ev[k] = e;
    return k;
  }
  let keyItem = {
    thorn_cellar: 'cellarKey',
    crypt1: 'ironKey',
    cold_mine: 'seal'
  }[id];
  if (keyItem) {
    let [, , x, y] = links.find((t)=>t[1] == end);
    a[y][x] = 'L';
  }
  let troops = ({
    thorn_cellar: 'rat centipede kobold beetle kobold',
    crypt1: 'rat skeleton goblin ogre ghoul orc',
    crypt2: 'skeleton cultist ghoul zombie cultist',
    tower: 'gnoll archer gnoll',
    cold_mine: 'bugbear orc ogre bugbear troll',
    cold_barrow: 'skeleton ghoul wight skeleton wight',
    rav_moor: 'worg troll witch hellhound troll',
    rav_keep: 'gargoyle witch troll giant hellhound',
    rav_pit: 'witch gargoyle troll hellhound witch'
  })[id]?.split(' ');
  for(let j = 0; j < fights; j++){
    let last = j == fights - 1 && boss, mid = last ? boss[0] : troops?.[j] || pick(m.pool, r), mon = MONSTERS[mid], n = last ? 1 : clamp(Math.floor(m.lvl * 1.65 / mon.hd), 1, 5), e = {
      type: 'enc',
      text: mon.name + ' guards the way through ' + name + '.',
      mons: [
        [
          mid,
          n
        ]
      ],
      hidden: j == 1,
      items: [],
      gold: d(10, r) * m.lvl
    };
    if (m.generated && !last) {
      let budget = (m.lvl <= 8 ? 2.4 * m.lvl : 19.2 + 1.7 * (m.lvl - 8)) * (.82 + r() * .36), weight = mon.hd * (1 + .18 * (mon.atk.length - 1) + .3 * Number(!!(mon.spells.length || mon.magic || mon.drain || mon.silver)));
      e.mons = [
        [
          mid,
          clamp(Math.round(budget / weight), 1, 6)
        ]
      ];
      if (e.mons[0][1] > 1 && r() < .45) {
        let second = pick(m.pool, r);
        if (second != mid) {
          e.mons[0][1]--;
          e.mons.push([
            second,
            1
          ]);
        }
      }
    }
    if (last) {
      if (stories[id]) e.text = stories[id][2];
      e.quest = boss[1];
      Object.assign(e, Treasure.roll(r, m.lvl, 'boss'));
      if (m.generated) e.mons.push([
        pick(m.pool, r),
        1
      ]);
      if (id == 'cold_barrow') e.items.push('great3');
      if (id == 'crypt2') e.mons.push([
        'cultist',
        2
      ]);
      if (id == 'rav_pit') e.mons.push([
        'witch',
        1
      ]);
    }
    if (keyItem && j == (id == 'crypt1' ? 3 : 2)) e.items.push(keyItem);
    put(last ? end : order[1 + Math.floor(j * 10 / fights)], e);
  }
  for(let j = 0; j < chests; j++){
    let e = {
      type: 'chest',
      text: 'An iron-bound coffer stands in the dust.',
      ...Treasure.roll(r, m.lvl, j == 0 ? 'cache' : 'chest')
    };
    if (side && j == 1) {
      e.items.push(QUESTS[side].needItem);
      e.quest = side;
      e.trap = 'needle';
    }
    if (j == 0) {
      let i = order.find((i)=>i != 0 && i != end && [
          3,
          h - 4
        ].includes(centers[i][1])), [x, y] = centers[i], v = y == 3 ? -1 : 1;
      a[y + 2 * v][x] = 'S';
      put(i, e, 0, 3 * v);
      if (id == 'thorn_cellar') e.items.push('dagger1');
    } else put(order[Math.min(j + 2, 10)], e, -1, -1);
    if (j > 1 && z() < .26) e.trap = 'darts';
  }
  let corridors = [];
  for(let y = 2; y < h - 2; y++)for(let x = 2; x < w - 2; x++)if (a[y][x] == '.' && directions.filter(([u, v])=>a[y + v][x + u] == '#').length == 2 && Math.hypot(x - 3, y - 3) > 4) corridors.push([
    x,
    y
  ]);
  for (let j of [
    2,
    6,
    9
  ]){
    let [x, y] = centers[order[j]], pt = corridors.length ? pick(corridors, z) : [
      x + 1,
      y + 1
    ];
    traps[pt] = pick([
      'pit',
      'darts',
      'falling stones',
      'fire rune',
      'gas'
    ], z);
    corridors = corridors.filter(([u, v])=>Math.hypot(u - pt[0], v - pt[1]) > 4);
  }
  let narrative = stories[id] || [
    name + ': a field of broken shields, each bearing the crest of ' + m.names.town + '.',
    'A warning scratched into the stone: “Beyond these doors lurks ' + (boss ? MONSTERS[boss[0]].name : MONSTERS[m.pool[0]].name) + '.”'
  ];
  put(order[1], {
    type: 'text',
    text: narrative[0]
  }, 1, -1);
  put(order[7], {
    type: 'text',
    text: narrative[1]
  }, 1, -1);
  MAPS[id] = {
    name,
    grid: finishGrid(a),
    stairs,
    ev,
    traps,
    start,
    keyItem,
    down: {
      x: bx,
      y: by,
      dir: 3
    },
    wander: m.pool,
    wall: ({
      thorn_cellar: 'brick',
      crypt1: 'crypt',
      crypt2: 'crypt',
      cold_mine: 'mine',
      cold_barrow: 'barrow',
      rav_keep: 'keep',
      rav_pit: 'cave'
    })[id] || pick([
      'crypt',
      'brick',
      'keep',
      'cave',
      'mine'
    ], r),
    floor: 'stone',
    outdoor: id == 'rav_moor'
  };
}

function moduleBase(id, code, name, townName, giver, lvl, max, gold, maps, blurb, victory, size, diff) {
  let m = MODULES[id] = {
    id,
    code,
    name,
    lvl,
    levels: [
      lvl,
      max
    ],
    gold,
    maps,
    hub: maps[0],
    names: {
      town: townName,
      giver,
      trainer: 'Master of Arms'
    },
    quests: [],
    side: [],
    blurb,
    victory,
    size: [
      'Short',
      'Medium',
      'Large',
      'Huge'
    ][size],
    length: [
      'About an hour',
      '2–3 hours',
      '3–4 hours',
      '6+ hours'
    ][size],
    diff,
    intro: blurb,
    hint: 'Visit ' + giver + ' at the Hall on the east side of ' + townName + '. ' + (code == 'E3' ? 'Take the southern gate to the moors.' : 'The northern stairs lead below; the south gate opens to the wilds.'),
    lose: 'Your company has fallen. Darkness settles over ' + townName + '.'
  };
  return m;
}
saga.forEach(([name, home, giver, l, max, gold, areas, floors, ids, titles, bosses, intro, ending, shops], i)=>{
  let id = CAMPAIGN.order[i], m = moduleBase(id, 'E' + i, name, home, giver, l, max, gold, areas.split(' '), intro, ending, [
    0,
    2,
    1,
    2
  ][i], i + 1), q = ids.split(' '), names = titles.split('|'), b = bosses.split('|'), fs = floors.split('|');
  m.next = CAMPAIGN.order[i + 1] || null;
  m.tier = i >= 2 ? 2 : 1;
  m.pool = [
    'rat kobold wolf',
    'goblin orc bandit gnoll',
    'bugbear ogre wight',
    'worg troll hellhound'
  ][i].split(' ');
  m.rumors = [
    m.hint,
    [
      'The kobolds carry a brass key. Search the brewery walls.',
      'Hask Farmstead lies near the road. Ask after Tamsin.',
      'Only silver or enchanted arms can touch the Iron King.',
      'Bring enchanted steel against the gargoyles.'
    ][i]
  ];
  town(m, ...[
    [
      19,
      15
    ],
    [
      25,
      21
    ],
    [
      23,
      17
    ],
    [
      21,
      12
    ]
  ][i], shops);
  let goals = [
    [
      'Defeat kettle-crowned Skarrik in the brewery.',
      'Return Widow Marrow’s Ring from the cellar.'
    ],
    [
      'Slay Redfang beneath the abbey.',
      'Retrieve the Dawn Reliquary from the Undercroft.',
      'Destroy Malvek the Ashen in the vaults.',
      'Defeat the Bloodmane Packlord at the watchtower to rescue Tamsin.'
    ],
    [
      'Slay Gorrak Skullsplitter in Deepcut Mine.',
      'Lay the Iron King to rest in the barrow.',
      'Return the foreman’s tally book.'
    ],
    [
      'Kill Gnashrot at the burned village.',
      'Defeat Grull in Raven Keep.',
      'End Vharra’s reign in the Witch-Pit.',
      'Return twelve patrol badges from the village.'
    ]
  ][i];
  q.forEach((k, j)=>commission(m, k, names[j], goals[j], j == q.length - 1, [
      [
        150,
        50
      ],
      [
        250,
        350,
        600,
        200
      ],
      [
        600,
        1100,
        300
      ],
      [
        1200,
        1800,
        3500,
        700
      ]
    ][i][j], [
      [
        800,
        200
      ],
      [
        750,
        1400,
        3000,
        900
      ],
      [
        4000,
        8000,
        1600
      ],
      [
        9000,
        14000,
        22000,
        3400
      ]
    ][i][j], {
      thorn_ring: 'ringQuest',
      reliquary: 'relic',
      cold_tally: 'tally',
      rav_patrol: 'badges'
    }[k]));
  if (i == 1) {
    QUESTS.gnolls.reveal = 'C';
    let a = MAPS.town;
    a.grid[8] = a.grid[8].slice(0, 2) + 'a' + a.grid[8].slice(3);
    a.ev.a = {
      type: 'enc',
      hidden: true,
      mons: [
        [
          'bandit',
          2
        ]
      ],
      text: 'A knife glints in the alley.'
    };
  }
  fs.forEach((n, j)=>floorMap(m, j + 1, n, 710 + i * 10 + j, [
      [
        6
      ],
      [
        6,
        5,
        4
      ],
      [
        6,
        6
      ],
      [
        6,
        6,
        6
      ]
    ][i][j], [
      [
        5
      ],
      [
        6,
        5,
        4
      ],
      [
        4,
        4
      ],
      [
        4,
        3,
        3
      ]
    ][i][j], [
      [
        [
          'skarrik',
          q[0]
        ]
      ],
      [
        [
          'redfang',
          q[0]
        ],
        [
          'malvek',
          q[2]
        ],
        [
          'packlord',
          q[3]
        ]
      ],
      [
        [
          'gorrak',
          q[0]
        ],
        [
          'king',
          q[1]
        ]
      ],
      [
        [
          'gnashrot',
          q[0]
        ],
        [
          'grull',
          q[1]
        ],
        [
          'vharra',
          q[2]
        ]
      ]
    ][i][j], j ? null : q[i == 1 ? 1 : q.length - 1], i == 0 ? 21 : j == 2 && i == 1 ? 19 : 25, i == 0 || j == 2 && i == 1 ? 15 : i == 3 ? [
      21,
      19,
      18
    ][j] : 21));
  region(m, i + 42, regions[i]);
});
const bands = [
  'vermin fungus beasts bandits goblinoid swamp lycanthrope undead goblinoid undead',
  'vermin beasts menagerie wizard lycanthrope swamp frozen giants demons dragon',
  'beasts swamp elemental menagerie underdark devils giants undead dragon demons',
  'beasts elemental menagerie frozen wizard underdark demons giants devils dragon',
  'giants underdark dragon wizard demons devils undead giants dragon undead'
];
const omens = {
  vermin: 'At dusk something gnaws through the beams beneath the granary.',
  fungus: 'A violet bloom has swallowed the old gardens. The gardeners no longer answer.',
  beasts: 'The shepherds found a whole flock missing and a trail of enormous paw prints.',
  bandits: 'A stolen caravan seal has opened the gates to a gang of cutthroats.',
  goblinoid: 'Drums sound under the ridge. The last watch fire went out at dawn.',
  swamp: 'The marsh has crossed the causeway, bringing pale eyes to every doorstep.',
  lycanthrope: 'A torn wolf pelt hangs in the square. Tonight the moon will be full.',
  undead: 'Every night the names of the living appear on the village gravestones.',
  menagerie: 'A collector of rare monsters has left the cages open.',
  wizard: 'A second moon hangs over the rooftops. Each night it comes a little closer.',
  frozen: 'Ice sealed the mill wheel in midsummer. Now a hunting horn calls through the snow.',
  giants: 'A single footprint fills the market square. The tithe of cattle is due tomorrow.',
  demons: 'The old well gives off smoke and the sound of a distant battle.',
  dragon: 'A shadow passes over the fields, and the wheat bursts into flame.',
  elemental: 'The earth shakes at the sound of a voice from the abandoned quarry.',
  underdark: 'A sinkhole opened beside the chapel. Torchlight flickers far below.',
  devils: 'A debt written in a dead language has come due. The collectors are already here.'
};
const settlementNames = new Set(Object.values(MODULES).map(m=>m.names.town));
const adventureNames = new Set();
bands.forEach((line, t0)=>{
  let t = t0 + 1, l = t0 * 4 + 1, band = {
    name: 'Levels ' + l + '–' + (l + 3),
    order: []
  };
  CAMPAIGNS.push(band);
  line.split(' ').forEach((theme, j)=>{
    let i = j + 1, seed = 7919 * t + 104729 * i + 31 * theme.length, r = seeded(seed), id = 'adv' + t + '_' + i, code = 'T' + t + '-' + String(i).padStart(2, '0'), first = t == 1 && i == 1, last = t == 5 && i == 10, size = i <= 4 ? 0 : i <= 7 ? 1 : i <= 9 ? 2 : 3, num = [
      1,
      2,
      3,
      5
    ][size], maps = [
      id + '_home',
      ...range(num).map((v)=>id + '_d' + (v + 1)),
      id + '_wild'
    ], place = first ? 'Crowstead' : last ? 'Greycross' : pick([
      'Red',
      'Black',
      'Cold',
      'Silver',
      'Iron',
      'White',
      'Crow',
      'Grey',
      'Sun',
      'West',
      'Stone',
      'High'
    ], r) + pick([
      'ford',
      'watch',
      'haven',
      'brook',
      'wall',
      'mere',
      'wick',
      'stead'
    ], r), villain = ()=>pick([
        'Zul',
        'Mor',
        'Kar',
        'Nar',
        'Ath',
        'Vor',
        'Fer',
        'Yss',
        'Oth',
        'Ash',
        'Gor'
      ], r) + pick([
        'aan',
        'ek',
        'gor',
        'ys',
        'iel',
        'oth',
        'an',
        'oon',
        'ak',
        'rik'
      ], r), lord = first ? 'Othys the Many-Legged' : last ? 'Zuloon' : villain(), den = last ? 'Crypt' : pick([
      'Sanctum',
      'Halls',
      'Labyrinth',
      'Caves',
      'Vault',
      'Tomb',
      'Citadel'
    ], r), name = first ? lord : 'The ' + den + ' of ' + lord, giver = 'Warden ' + villain();
    while (settlementNames.has(place)) place = villain() + pick(['ford','wick','stead','holm'], r);
    while (adventureNames.has(name)) {lord = villain();name = 'The ' + den + ' of ' + lord;}
    settlementNames.add(place);
    adventureNames.add(name);
    let m = moduleBase(id, code, name, place, giver, l, l + size, 10 * Math.round(4 * l ** 1.5), maps, omens[theme] + ' ' + place + ' needs someone to hunt ' + lord + '.', place + ' celebrates the fall of ' + lord + '.', size, size + 1);
    m.theme = theme;
    m.names.trainer = 'Captain ' + villain();
    band.order.push(id);
    m.generated = true;
    m.tier = t;
    m.next = last ? null : i == 10 ? 'adv' + (t + 1) + '_1' : 'adv' + t + '_' + (i + 1);
    m.pool = pools[theme].filter((k)=>Math.abs(MONSTERS[k].hd - l * .75) <= Math.max(1.6, l * .2));
    if(m.pool.length<2) m.pool = pools[theme].slice().sort((a,b)=>Math.abs(MONSTERS[a].hd-l)-Math.abs(MONSTERS[b].hd-l)).slice(0,2);
    m.rumors = [
      m.hint,
      'Scouts saw ' + MONSTERS[m.pool[0]].name + ' tracks on the road. Carry enchanted weapons.'
    ];
    const village = t == 1 && !size;
    const shops = ['The ' + pick(['Brazen','White','Gilded','Red'],r) + ' ' + pick(['Boar','Lion','Horn','Stag'],r),
      place + (village?' Trading Post':' Forge'), 'Shrine of the Moon', 'Warden’s Hall', m.names.trainer+'’s Yard'];
    if(!village)shops.push('The Crooked Cup','Potions & Scrolls');
    town(m,village?19:23,village?15:17,shops.join('|'));
    let sides = range(size == 3 ? 2 : 1).map((v)=>{
      let k = id + '_side' + v, n = [
        'Seal',
        'Chalice'
      ][v] + ' of ' + villain();
      addItem(k, n, 'q', 0);
      commission(m, k, n, 'Recover the ' + n + ' on floor ' + (v + 1) + '.', true, l * 75, l * 500, k);
      return k;
    });
    for(let f = 1; f <= num; f++){
      let boss;
      if (num != 5 || f > 1) {
        let k = id + '_boss' + f, n = f == num ? lord : villain(), a = MONSTERS[pools[theme].slice().sort((a, b)=>Math.abs(MONSTERS[a].hd - l - f) - Math.abs(MONSTERS[b].hd - l - f))[0]];
        MONSTERS[k] = {
          ...copy(a),
          name: n,
          leader: true,
          hp: Math.ceil(a.hd * 8),
          ml: Math.max(16, a.ml),
          xp: a.xp * 2,
          lore: 'The ' + a.name + ' who rules floor ' + f + ' of the ' + den + '.'
        };
        commission(m, k, 'Hunt ' + n, 'Slay ' + n + ' on floor ' + f + ' of the ' + den + '.', false, 150 * l * f, 800 * l * f);
        boss = [
          k,
          k
        ];
      }
      floorMap(m, f, den + ' of ' + lord + ' · ' + f, seed + f, 5, 4, boss, sides[f - 1]);
    }
    let names = [
      place,
      'Pilgrim’s Shrine',
      'Healer’s Grove',
      'The ' + cap(theme) + ' Den',
      'Broken Camp'
    ], kinds = 'HACLL';
    if (size) {
      names.push('Eastwick');
      kinds += 'V';
    }
    for(let v = 1; v < size; v++){
      names.push(v == 1 ? 'Old Ruins' : 'Shattered Spire');
      kinds += 'L';
    }
    region(m, seed, [
      place + ' Marches',
      28 + size * 4,
      20 + size * 2,
      names.join('|') + '|South Road',
      kinds + 'R'
    ]);
  });
});
for(let t = 1; t <= 5; t++){
  let stock = keys(ITEMS).filter((k)=>{
    let a = item(k);
    return !'vqk'.includes(a.type) && (a.weight || 5) >= 4 && (mundane.includes(k) || a.silver || a.type == 'p' || a.ward || a.tier < t && (!'wars'.includes(a.type) || a.tier >= t - 2));
  }).map((k)=>k + (item(k).powers ? '#8' : ''));
  SHOPS[t] = stock.concat(keys(SPELLS).filter((k)=>{
    let s = SPELLS[k];
    return s.l <= 2 * t - 1 && s.l >= 2 * t - 4 && (!s.explore || k == 'knock');
  }).map((k)=>'scroll:' + k));
}
