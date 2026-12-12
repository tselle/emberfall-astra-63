const CAMPAIGN = {
  name: 'The Emberwild Saga',
  order: [
    'thornwick',
    'hollow',
    'coldharrow',
    'ravenmoor'
  ]
};
CAMPAIGNS.push(CAMPAIGN);
const saga = [
  [
    'The Cellars of Thornwick',
    'Thornwick',
    'Elder Maddoc',
    1,
    2,
    40,
    'thornwick thorn_cellar thorn_wild',
    'Brewery Cellars',
    'thorn_kobolds thorn_ring',
    'The Kettle Crown|Widow Marrow’s Ring',
    'Skarrik',
    'A brewer’s casks lie split apart. Something in the dark has learned to wear a crown.',
    'The bells of Thornwick ring as the first good ale in weeks flows freely.',
    'The Sleepy Hen|Hesk’s General Goods|Shrine of the Dawn|Elder’s Longhouse|Sergeant Brask’s Yard'
  ],
  [
    'The Hollow Vaults',
    'Emberfall',
    'Reeve Halda',
    1,
    3,
    60,
    'town crypt1 crypt2 tower wild',
    'Abbey Undercroft|The Hollow Vaults|Bloodmane Watchtower',
    'redfang reliquary malvek gnolls',
    'Redfang’s Raiders|The Dawn Reliquary|Circle of Ash|Rescue Tamsin Hask',
    'Redfang|Malvek the Ashen|Bloodmane Packlord',
    'Raids beneath the ruined Abbey of the Dawn conceal a much older evil.',
    'Ash drifts out of the vaults. At sunrise the abbey windows shine again.',
    'Drowsy Lantern|Ironhand Outfitters|Dawn Temple|Town Hall|Training Hall|Gilded Tankard|Gilded Mortar'
  ],
  [
    'Barrow of the Iron King',
    'Coldharrow',
    'Thane Bergen',
    3,
    5,
    150,
    'cold_town cold_mine cold_barrow cold_wild',
    'Deepcut Mine|Barrow of the Iron King',
    'cold_mine cold_king cold_tally',
    'Break the Siege|The Iron King|The Foreman’s Tally',
    'Gorrak Skullsplitter|The Iron King',
    'Miners broke the seal of a buried king. Bring silver and a steady hand.',
    'The iron throne stands empty. The miners light their lanterns once more.',
    'Miner’s Rest|Dunmore’s Forge|St. Brannoc’s|Thane’s Hall|Watch Yard|The Pick|Herbalist'
  ],
  [
    'The Witch-Queen of Ravenmoor',
    'Fort Ravel',
    'Commander Ysolde',
    5,
    7,
    500,
    'rav_fort rav_moor rav_keep rav_pit rav_wild',
    'Burned Village|Raven Keep|Witch-Pit',
    'rav_moor rav_keep rav_witch rav_patrol',
    'The Causeway|Break the Keep|The Witch-Queen|The Lost Patrol',
    'Gnashrot|Grull|Vharra',
    'Follow a lost patrol across the moors and break the reign of the raven witches.',
    'The last ravens scatter. From Thornwick to the northern moors the roads are free. The Emberwild Saga is complete.',
    'The Barracks|Ravel Arms|Fort Chapel|Command Post|Parade Ground|The Rook|Witchbane'
  ]
];
const services = [
  'Inn',
  'Shop',
  'Temple',
  'Hall',
  'Train',
  'Tavern',
  'Apothecary'
], directions = [
  [
    0,
    -1
  ],
  [
    1,
    0
  ],
  [
    0,
    1
  ],
  [
    -1,
    0
  ]
], around = [
  ...directions,
  [
    1,
    1
  ],
  [
    1,
    -1
  ],
  [
    -1,
    -1
  ],
  [
    -1,
    1
  ]
], grid = (w, h, t = '#')=>range(h).map(()=>Array(w).fill(t)), finishGrid = (a)=>a.map((r)=>r.join(''));

function town(m, w, h, shops) {
  let a = grid(w, h), x = w >> 1, y = h - 2, locs = {}, stairs = {};
  for(let j = 1; j < h - 1; j++)for(let i = 1; i < w - 1; i++)a[j][i] = Math.abs(i - x) < 3 || j % 4 == 1 ? '.' : ',';
  let ys = [
    h - 4,
    h - 4,
    5,
    5,
    2,
    2,
    h == 12 ? 8 : h - 7
  ];
  shops.split('|').forEach((name, i)=>{
    let X = x + (i == 6 && h == 12 ? -8 : i % 2 ? 5 : -5), Y = ys[i], k = i + 1;
    locs[k] = {
      name,
      service: services[i]
    };
    for(let v = -1; v <= 1; v++)for(let u = 0; u < 3; u++)a[Y + v][X + (i == 6 && h == 12 ? 0 : i % 2 ? u : -u)] = i % 2 ? 'B' : 'H';
    a[Y][X] = String(k);
    if (i == 6 && h == 12) a[Y - 1][X] = '.';
    else a[Y][X + (i % 2 ? -1 : 1)] = '.';
  });
  for (let j of [
    3,
    h - 4
  ])for (let i of [
    x - 3,
    x + 3
  ])a[j][i] = 'T';
  a[h - 1][x] = 'G';
  a[3][x - 1] = 'F';
  if (m.code != 'E3') {
    a[1][x] = '>';
    stairs['>'] = {
      map: m.maps[1],
      x: 3,
      y: 3,
      dir: 1
    };
  }
  let map = MAPS[m.hub] = {
    name: m.names.town,
    safe: true,
    outdoor: true,
    start: {
      x,
      y,
      dir: 0
    },
    grid: finishGrid(a),
    stairs,
    locs,
    exit: m.maps.at(-1),
    ev: {},
    wall: 'stone',
    floor: 'street'
  };
  return map;
}

function commission(m, id, name, goal, side, gold, xp, needItem) {
  QUESTS[id] = {
    name,
    goal,
    lead: m.names.giver,
    offer: '“' + goal + ' Our people are counting on you.”',
    done: 'You have our thanks.',
    gold,
    xp,
    side,
    needItem,
    module: m.id
  };
  (side ? m.side : m.quests).push(id);
  if (!side) m.final = id;
}
for (let [id, name] of entries({
  cellarKey: 'Brass Cellar Key',
  ringQuest: 'Widow Marrow’s Ring',
  ironKey: 'Ogre’s Iron Key',
  relic: 'Dawn Reliquary',
  seal: 'King’s Seal',
  tally: 'Foreman’s Tally Book',
  badges: 'Twelve Patrol Badges'
}))addItem(id, name, 'q', 0);
