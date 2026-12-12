const regions = [
  [
    'Thornwick Vale',
    30,
    20,
    'Thornwick|Kobold Lookout|Wolf Den|Ott’s Farm|Wayfarer’s Stone|Mother Brina’s Croft|River Road',
    'HLLTACR'
  ],
  [
    'The Emberwild',
    48,
    32,
    'Emberfall|Millbrook|Bloodmane Watchtower|Brigand Camp|Hermit’s Cottage|Dawnstones|Spider Hollow|Hask Farmstead|Drowned Chapel|Greywater Pass',
    'HVELCALTTR'
  ],
  [
    'Harrow Hills',
    36,
    24,
    'Coldharrow|Vellen|Bugbear Stockade|Ogre Cave|Old Cairns|Shrine of St. Brannoc|Morra’s Hut|South Road',
    'HVLLTACR'
  ],
  [
    'Northern Moors',
    36,
    24,
    'Fort Ravel|Burned Village|Raven Keep|Worg Den|Gallows Hill|North Watch-post|Cairn of the Old Kings|Old Tam’s Croft',
    'HEELTVAC'
  ]
];
const landmarks = {
  'Ott’s Farm': 'The barley lies flat as a carpet. Ott shows you the tiny boot prints that lead back toward the brewery.',
  'River Road': 'A ferryman poles his empty raft across the shining shallows. Beyond, the old road winds south to Emberfall.',
  'Hask Farmstead': 'A woman stands guard with a hayfork. “They took Tamsin to the Bloodmane Watchtower.” She marks your map.',
  'Drowned Chapel': 'Fish dart through the chapel windows. A bell tolls under the water as the tide turns.',
  'Greywater Pass': 'An old milestone marks the end of the Emberwild. Return to town to arrange a new expedition.',
  'Old Cairns': 'Each cairn carries the handprint of a miner in rust-red ochre. The newest is still wet.',
  'South Road': 'A line of lanterns marks the caravans heading south with silver from the mine.',
  'Gallows Hill': 'There are no ropes left on the old gallows. Every crossbeam is covered in ravens.',
  'Burned Village': 'The river is choked with cinders. Beyond it rises the blackened village where the patrol disappeared.',
  'Raven Keep': 'The causeway ends at a gate of cold iron. Something enormous stirs in the courtyard.',
  'Bloodmane Watchtower': 'Tracks in the mud lead from Hask Farmstead up the broken steps of the tower.'
};

function region(m, seed, desc) {
  let r = seeded(seed + 15485863), [name, w, h, names, kinds] = desc, a = grid(w, h, '.'), sites = {}, x = w >> 1;
  for(let j = 0; j < h; j++)for(let i = 0; i < w; i++)a[j][i] = !i || !j || i == w - 1 || j == h - 1 ? '^' : j == Math.floor(h * .52 + Math.sin(i / 3) * 2) ? '~' : Math.sin(i * .49) + Math.cos(j * .76) + r() > .95 ? 'T' : r() < .24 ? 'n' : r() < .09 ? '%' : '.';
  function road(i, j) {
    a[j][i] = a[j][i] == '~' || a[j][i] == '+' ? '+' : '=';
  }
  for(let j = 1; j < h - 1; j++)road(x, j);
  names.split('|').forEach((n, i)=>{
    let kind = kinds[i], X = kind == 'H' || kind == 'R' ? x : i % 2 ? 3 + d(x - 6, r) : x + 2 + d(x - 6, r), Y = kind == 'H' ? 2 : kind == 'R' ? h - 2 : 4 + Math.floor((i - 1) * (h - 6) / (kinds.length - 1)), key = 'ABCDEFGHIJK'[i];
    for(let v = Math.min(X, x); v <= Math.max(X, x); v++)road(v, Y);
    let site = sites[key] = {
      name: n,
      x: X,
      y: Y,
      kind,
      icon: kind,
      home: kind == 'H',
      safe: 'HAVC'.includes(kind),
      text: landmarks[n] || ({
        H: 'Lanterns shine over the gates of ' + n + '.',
        V: 'A stable, an inn and a handful of cottages stand beside the road.',
        R: 'The road runs south beyond the hills. Return home to arrange another expedition.',
        C: 'The hearth is cold. The healer will be ready to see you again next week.'
      })[kind] || 'The wind blows through the stones of ' + n + '.'
    };
    if (kind == 'E') site.enter = m.code == 'E1' ? 'tower' : i == 1 ? 'rav_moor' : 'rav_keep';
    if (site.enter == 'rav_keep') site.gate = 'rav_moor';
    if (kind == 'L') {
      let mid = m.generated ? pick(m.pool, r) : [
        [
          'kobold',
          'wolf'
        ],
        [
          'bandit',
          'spider'
        ],
        [
          'bugbear',
          'ogre'
        ],
        [
          'worg'
        ]
      ][+m.code[1]].shift();
      if (!m.generated && i == 2 && m.code == 'E0') mid = 'wolf';
      if (m.code == 'E1' && i == 6) mid = 'spider';
      if (m.code == 'E2' && i == 3) mid = 'ogre';
      site.fight = {
        mons: [
          [
            mid,
            2
          ]
        ],
        ...Treasure.roll(r, m.lvl, 'cache')
      };
    }
    if (n.startsWith('Hask')) site.reveal = 'C';
  });
  for (let [k, s] of entries(sites)){
    a[s.y][s.x] = k;
    if (s.fight || s.enter || s.kind == 'C') m.rumors.push(s.name + ' lies ' + (s.y - 2) + ' miles south and ' + Math.abs(s.x - x) + ' miles ' + (s.x < x ? 'west' : 'east') + ' of ' + m.names.town + '.');
  }
  MAPS[m.maps.at(-1)] = {
    name,
    overland: true,
    grid: finishGrid(a),
    sites,
    start: {
      x,
      y: 2,
      dir: 2
    },
    enc: m.pool,
    encRate: 1
  };
}
