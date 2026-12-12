const mundane = keys(ITEMS).filter((k)=>ITEMS[k].slot);
for (let id of mundane){
  let a = item(id);
  for(let t = 1; t <= 5; t++)ITEMS[id + t] = {
    ...a,
    plus: t,
    tier: t,
    price: a.price + 250 * t * t,
    name: a.name + ' +' + t
  };
  if (a.dam) ITEMS['silver' + id] = {
    ...a,
    silver: true,
    price: a.price * 3 + 20,
    name: 'Silver ' + a.name
  };
}
for (let [k, n, s] of [
  [
    'potion',
    'Healing',
    'cure'
  ],
  [
    'extra',
    'Extra healing',
    'serious'
  ],
  [
    'anti',
    'Antivenom',
    'neutral'
  ],
  [
    'giant',
    'Giant strength',
    'strength'
  ],
  [
    'quick',
    'Speed',
    'haste'
  ],
  [
    'veil',
    'Invisibility',
    'invis'
  ],
  [
    'ward',
    'Fire resistance',
    'resist'
  ]
])addItem(k, 'Potion of ' + n, 'p', k == 'potion' ? 25 : 50, {
  spell: s
});
for (let [k, n, slot, e] of [
  [
    'ring',
    'Ring of protection',
    'ring',
    'protect'
  ],
  [
    'cloak',
    'Cloak of defense',
    'cloak',
    'protect'
  ],
  [
    'amulet',
    'Amulet of warding',
    'neck',
    'save'
  ],
  [
    'belt',
    'Giant girdle',
    'belt',
    'str'
  ],
  [
    'wizard',
    'Ring of wizardry',
    'ring',
    'double'
  ],
  [
    'bracers',
    'Bracers of defense',
    'gloves',
    'bracers'
  ]
])for(let i = 1; i <= 5; i++)addItem(k + i, n + ' ' + i, 'm', 600 * i * i, {
  slot,
  tier: i,
  [e]: e == 'str' ? 18 + i : e == 'bracers' ? 7 - i : i,
  save: e == 'protect' || e == 'save' ? i : 0
});
for (let [id, n, slot] of [
  [
    'speed',
    'Boots of speed',
    'boots'
  ],
  [
    'regen',
    'Ring of regeneration',
    'ring'
  ],
  [
    'free',
    'Ring of free action',
    'ring'
  ],
  [
    'venom',
    'Periapt of immunity',
    'neck'
  ],
  [
    'life',
    'Scarab of life',
    'charm'
  ],
  [
    'invis',
    'Cloak of invisibility',
    'cloak'
  ]
])addItem(id, n, 'm', 3000, {
  slot,
  [id]: 1,
  tier: 3
});
attrs.forEach((k, i)=>addItem('book' + i, 'Tome of ' + k, 'k', 6000, {
    stat: i,
    tier: 4,
    weight: 1
  }));
for (let [id, n, powers] of [
  [
    'wand',
    'Wand of missiles',
    [
      'missile'
    ]
  ],
  [
    'healrod',
    'Staff of healing',
    [
      'cure',
      'serious',
      'neutral'
    ]
  ],
  [
    'wonder',
    'Wand of Wonder',
    [
      'sleep',
      'fire',
      'ice',
      'web'
    ]
  ],
  [
    'rod',
    'Rod of Resurrection',
    [
      'resurrect'
    ]
  ],
  [
    'flamewand',
    'Wand of flame',
    [
      'fire',
      'burn'
    ]
  ],
  [
    'frost',
    'Staff of frost',
    [
      'ice',
      'cone'
    ]
  ]
])addItem(id, n, 'd', 1500, {
  powers,
  lvl: 8,
  tier: id == 'rod' ? 5 : 2,
  weight: id == 'rod' ? 1 : 5
});
for (let k of [
  'undead',
  'goblin',
  'orc',
  'dragon',
  'giantkin',
  'troll'
]){
  addItem('ward' + k, 'Scroll against ' + k, 'x', 120, {
    ward: k
  });
  for(let i = 1; i <= 5; i++)ITEMS[k + 'bane' + i] = {
    ...item('long' + i),
    name: cap(k) + ' bane +' + i,
    bane: k
  };
}
for (let [k, n] of [
  'Agate',
  'Amber',
  'Moonstone',
  'Opal',
  'Sapphire',
  'Ruby',
  'Emerald',
  'Black pearl',
  'Diamond',
  'Star ruby',
  'Gold torc',
  'Silver crown',
  'Jade idol',
  'Sunstone',
  'Garnet',
  'Amethyst',
  'Fire opal',
  'Onyx',
  'Aquamarine',
  'Coral',
  'Ivory',
  'Rose quartz',
  'Topaz',
  'Jet',
  'Beryl',
  'Quartz',
  'Bloodstone',
  'Lapis',
  'Peridot',
  'Spinel',
  'Chalcedony',
  'Zircon'
].entries()){
  addItem('gem' + k, n, 'v', 25 * (k + 1), {
    tier: 1 + Math.floor(k / 7)
  });
}
// Rare relics use ordinary weapon families for proficiency and specialization.
ITEMS.dawnstar = {...item('mace3'),name:'Dawnstar, Mace of Disruption +3',disrupt:true,weight:2};
ITEMS.wyrmtooth = {...item('long4'),name:'Wyrmtooth +4',slay:'dragon',weight:2};
ITEMS.heartwood = {...item('bow3'),name:'Heartwood +3',slay:'giantkin',weight:2};
ITEMS.granite = {...item('hammer4'),name:'Granite Defender +4',protect:2,save:1,weight:2};
const Treasure = {
  roll (r, l, kind = 'chest') {
    let boss = kind == 'boss' || kind == 'hoard', cache = kind == 'cache', tier = clamp(Math.ceil(l / 4) + Number(boss), 1, 5), gold = 5 * Math.round(5 * l ** 1.45 * (.6 + .8 * r()) * (boss ? 6 : cache ? 2 : 1)), items = [];
    const draws = boss ? 3 : cache || r() < .52 ? 1 : 0;
    for(let i = 0; i < draws; i++){
      let n = d(100, r), pool = keys(ITEMS).filter((k)=>{
        let a = item(k);
        return a.tier <= tier && (n <= 20 ? a.type == 'p' : n <= 35 ? a.type == 'x' : n <= 40 ? a.slot == 'ring' : n <= 45 ? a.type == 'd' : n <= 60 ? 'mk'.includes(a.type) : n <= 75 ? 'as'.includes(a.type) && a.plus : n <= 86 ? a.base == 'long' && a.plus : a.dam && a.plus);
      });
      let id = n > 20 && n <= 35 || !pool.length ? 'scroll:' + pick(keys(SPELLS).filter((i)=>SPELLS[i].l <= 2 * tier - 1), r) : pick(pool.flatMap((k)=>Array((item(k).weight || 5) * item(k).tier).fill(k)), r);
      items.push(id + (item(id).powers ? '#' + d(12, r) : ''));
    }
    if (boss) items.push('potion', 'gem' + (d(Math.min(32,6*tier), r)-1));
    return {
      gold,
      items
    };
  }
};
