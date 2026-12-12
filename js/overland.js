const terrain = {
  '.': [
    'Grassland',
    1,
    .05,
    '#889250'
  ],
  '=': [
    'Road',
    .5,
    .035,
    '#c6a772'
  ],
  '+': [
    'Bridge',
    .5,
    .035,
    '#ab804e'
  ],
  T: [
    'Forest',
    2,
    .08,
    '#496839'
  ],
  n: [
    'Hills',
    2,
    .07,
    '#928351'
  ],
  '%': [
    'Fen',
    3,
    .09,
    '#54755d'
  ],
  '^': [
    'Mountains',
    0,
    0,
    '#665f55'
  ],
  '~': [
    'River',
    0,
    0,
    '#447b93'
  ]
}, night = ()=>G.time % 1440 < 330 || G.time % 1440 >= 1200, partyMV = ()=>Math.min(...living().map((p)=>derived(p).mv)), cost = (k, diag = false)=>Math.round(300 / partyMV() * (terrain[k]?.[1] ?? 1) * (diag ? 1.4 : 1) * (G.march >= 600 ? 1.5 : 1));
const Over = (()=>{
  let pic, scale = 44;
  function prepare() {
    let m = X.map, w = m.grid[0].length, h = m.grid.length, c = surface(w * 44, h * 44), r = seeded(457);
    pic = c.canvas;
    function dot(x, y, a, b, k) {
      c.fillStyle = k;
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, 7);
      c.fill();
    }
    function peak(x, y, s, k) {
      c.fillStyle = k;
      c.beginPath();
      c.moveTo(x - s, y);
      c.lineTo(x, y - s * 1.7);
      c.lineTo(x + s, y);
      c.fill();
      c.fillStyle = '#17162655';
      c.beginPath();
      c.moveTo(x, y - s * 1.7);
      c.lineTo(x + s, y);
      c.lineTo(x, y - 3);
      c.fill();
    }
    for(let y = 0; y < h; y++)for(let x = 0; x < w; x++){
      let k = cell(x, y), t = terrain[k];
      c.fillStyle = t && '~T%n'.includes(k) ? t[3] : '#889353';
      c.fillRect(x * 44, y * 44, 44, 44);
    }
    for(let y = 0; y < h; y++)for(let x = 0; x < w; x++){
      let k = cell(x, y), a = x * 44 + 22, b = y * 44 + 22;
      for(let i = 0; i < 65; i++)dot(a + r() * 50 - 25, b + r() * 50 - 25, r() * 4 + 1, r() * 2, r() < .5 ? '#ffe59622' : '#281c1f1c');
      if ('=+'.includes(k) || m.sites[k]) {
        for (let [u, v] of directions)if ('=+'.includes(cell(x + u, y + v)) || m.sites[cell(x + u, y + v)]) {
          c.strokeStyle = '#d1af73';
          c.lineWidth = 10;
          c.beginPath();
          c.moveTo(a, b);
          c.lineTo(a + u * 23, b + v * 23);
          c.stroke();
        }
      }
      if (k == '+') {
        c.fillStyle = '#3e7588';
        c.fillRect(a - 22, b - 22, 44, 44);
        for(let i = -22; i <= 20; i += 5){
          c.fillStyle = '#906341';
          c.fillRect(a - 11, b + i, 22, 4);
        }
      }
      if (k == '^') {
        peak(a, b + 22, 27, '#a49a87');
        peak(a, b - 8, 10, '#fff9e3');
      }
      if (k == 'T') for(let i = 0; i < 12; i++){
        let u = a + r() * 44 - 22, v = b + i * 4 - 18;
        dot(u, v, 8, 4, '#18262188');
        peak(u, v, 7, '#254832');
        peak(u, v - 6, 6, '#417043');
      }
      if (k == 'n') for(let i = 0; i < 3; i++){
        let sx = a - 13 + i * 13, sy = b + i * 6 - 5;
        dot(sx, sy, 14, 9, '#6c643a');
        dot(sx - 2, sy - 1, 13, 8, '#ab9f52');
        c.strokeStyle = '#635939';
        c.beginPath();
        c.arc(sx - 2, sy + 4, 13, 3.45, 6);
        c.stroke();
        for(let j = 0; j < 4; j++){
          c.fillStyle = '#5b572f';
          c.fillRect(sx + 5 + j, sy - 6 + j, 1, 3);
        }
      }
      if (k == '%') for(let i = 0; i < 10; i++){
        let sx = a + r() * 36 - 18, sy = b + r() * 36 - 18;
        dot(sx, sy, 9, 2, '#60837a');
        c.fillStyle = '#334733';
        c.fillRect(sx, sy - 7, 1, 7);
        c.fillRect(sx - 2, sy - 4, 1, 4);
        c.fillStyle = '#d1b269';
        c.fillRect(sx, sy - 8, 2, 3);
      }
      if (k == '~') for(let i = 0; i < 12; i++)dot(a + r() * 36 - 18, b + r() * 42 - 21, r() * 8, 1, '#c0d6c359');
      if (m.sites[k]) {
        dot(a, b, 20, 13, '#21152488');
        for(let i = -1; i <= 1; i++){
          c.fillStyle = '#ead7a3';
          c.fillRect(a + i * 12 - 6, b - 13, 12, 19);
          peak(a + i * 12, b - 11, 9, m.sites[k].kind == 'L' ? '#2d2730' : '#a13420');
          c.fillStyle = '#3d2525';
          c.fillRect(a + i * 12 - 2, b, 5, 7);
        }
      }
    }
  }
  function draw(c, left, top, s, full = false) {
    let m = X.map, w = m.grid[0].length, h = m.grid.length;
    c.drawImage(pic, left, top, w * s, h * s);
    for(let j = 0; j < h; j++)for(let i = 0; i < w; i++){
      let visible = Math.hypot(i - G.x, j - G.y) <= radius();
      c.fillStyle = !seen(i, j) ? '#11121d' : visible ? '#0000' : '#0c102269';
      c.fillRect(left + i * s, top + j * s, s + .6, s + .6);
      if (seen(i, j) && ground(i, j).length) {
        c.fillStyle = 'pink';
        c.fillRect(left + (i + .3) * s, top + (j + .3) * s, s * .4, s * .4);
      }
    }
    if (night() || G.time % 1440 >= 1080 || G.time % 1440 < 420) {
      c.fillStyle = night() ? '#10133c70' : '#e257302d';
      c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    }
    for (let v of vals(m.sites))if (seen(v.x, v.y)) {
      let a = left + (v.x + .5) * s, b = top + (v.y + .5) * s;
      c.fillStyle = '#ffda80';
      c.fillRect(a - 4, b - 4, 8, 8);
      if (full || s > 40) label(c, v.name, a, b + s * .57, full ? 22 : 18);
    }
  }
  function render1(x = G.x, y = G.y) {
    let canvas = $('overCanvas'), w = canvas.width = canvas.clientWidth * 1.5, h = canvas.height = canvas.clientHeight * 1.5, c = canvas.getContext('2d');
    scale = clamp(Math.min(w, h) / 7, 45, 98);
    c.fillStyle = '#11121d';
    c.fillRect(0, 0, w, h);
    draw(c, w / 2 - (x + .5) * scale, h / 2 - (y + .5) * scale, scale);
    drawFig(c, living()[0] || party()[0], w / 2, h / 2 + 10, scale * .8);
    label(c, '▲ N', w - 58, 44, 24);
  }
  function radius() {
    return (night() ? 2.2 : 4.2) + (cell() == 'n' ? 2 : 'T%'.includes(cell()) ? -1.2 : 0);
  }
  function init() {
    let canvas = $('overCanvas');
    canvas.onclick = (e)=>{
      let x = e.offsetX - canvas.clientWidth / 2, y = e.offsetY - canvas.clientHeight / 2, a = Math.round(Math.atan2(y, x) * 4 / Math.PI) * Math.PI / 4;
      run(()=>Math.hypot(x, y) < scale / 3 ? visit() : wildMove(Math.round(Math.cos(a)), Math.round(Math.sin(a))));
    };
    canvas.onpointermove = (e)=>{
      let i = G.x + Math.round((e.offsetX - canvas.clientWidth / 2) * 1.5 / scale), j = G.y + Math.round((e.offsetY - canvas.clientHeight / 2) * 1.5 / scale);
      canvas.title = seen(i, j) ? tileName(i, j) : 'Unexplored';
    };
  }
  return {
    init,
    prepare,
    render: render1,
    draw,
    radius
  };
})();

function revealSite(k) {
  let id = mod().maps.at(-1), m = MAPS[id], s = m.sites[k];
  (G.seen[id] ??= [])[s.x + s.y * m.grid[0].length] = 1;
  record('Marked on the map: ' + s.name);
}

async function wildMove(u, v) {
  let k = cell(G.x + u, G.y + v), t = terrain[k] || terrain['.'], n = cost(k, u * v != 0);
  if (k == '#' || !n) return log('Impassable terrain.');
  X.before = [
    G.x,
    G.y
  ];
  await animate(u, v, 0);
  G.x += u;
  G.y += v;
  if (G.march < 600 && G.march + n >= 600) log('Ten hours on the march. You are weary.', 'bad');
  G.march += n;
  if (!tick(n)) return;
  reveal();
  render();
  if (ground().length) await lootGround();
  if (X.map.sites[k]) await visit();
  else if (Math.random() < 1 - (1 - t[2] * (night() ? 1.5 : 1) * X.map.encRate) ** (n / 60)) await roadside();
}

async function roadside() {
  let n = d(10);
  if (n == 1) return shop('Traveling merchant', 'General');
  if (n == 2) return rumor();
  let group = X.map.enc.filter((id)=>night() || !MONSTERS[id].rank), mid = pick(group.length ? group : X.map.enc), m = MONSTERS[mid], spec = {
    mons: [
      [
        mid,
        d(cell() == 'T' || night() ? 3 : 2)
      ]
    ]
  }, ranger = living().some((p)=>p.cls == 'R'), us = d(10) <= 3, them = d(10) <= (ranger && cell() != '=' ? 5 : 3), edge = them && !us, odds = clamp(50 + 6 * (partyMV() - m.mv) + 10 * ranger + 10 * 'Tn'.includes(cell()), 5, 95), choice = await ask('Meeting on the road', encounterCards(spec.mons) + (us && !them ? 'They surprise you!' : edge ? 'They have not noticed you.' : 'A company approaches.'), us && !them ? [
    'Fight'
  ] : edge ? [
    'Ambush',
    'Slip away'
  ] : [
    'Fight',
    'Evade ' + odds + '%',
    ...m.rank ? [] : [
      'Parley'
    ]
  ]);
  if (choice == 1 && (edge || d(100) <= odds)) {
    tick(30);
    G.march += 30;
    return;
  }
  if (choice == 2) {
    let cha = Math.max(...living().map((p)=>p.stats[5])), score = roll('2d10') + clamp(cha - 12, -5, 6);
    log('Reaction: ' + score);
    if (mid == 'bandit' && score >= 9) {
      if (!await ask('Toll', 'They ask ten gold.', [
        [
          'Pay',
          G.gold < 10
        ],
        'Fight'
      ])) {
        G.gold -= 10;
        return;
      }
    } else if (score >= 13) return log('They let you pass.');
  }
  await fight(spec, null, edge ? 1 : us && !them ? -1 : 0);
}

async function visit() {
  let s = X.map.sites[cell()];
  if (!s) return log('Nothing to visit here.');
  let k = 'site:' + G.map + ':' + cell(), done = G.flags[k];
  record('Visited ' + s.name);
  if (s.reveal) revealSite(s.reveal);
  if (s.gate && !G.flags['q:' + s.gate]) return note(s.name, 'Gnashrot holds the causeway. Find him in the burned village.');
  if (s.home || s.enter) {
    if (!await ask(s.name, s.text, [
      'Enter',
      'Stay outside'
    ])) enterMap(s.enter || mod().hub);
    return;
  }
  if (s.fight && !done) {
    let n = await ask(s.name, encounterCards(s.fight.mons), [
      'Attack',
      'Scout',
      'Withdraw'
    ]);
    if (n == 2) return;
    if (n == 1 && await ask('Scout', 'You find a sheltered approach.', [
      'Attack',
      'Withdraw'
    ])) return;
    return fight(s.fight, k, n && living().some((p)=>'RT'.includes(p.cls)) ? 1 : 0);
  }
  if (s.kind == 'V') return dialog(s.name, s.text, [
    [
      'Beds',
      ()=>rest(true)
    ],
    [
      'Trade',
      ()=>shop(s.name, 'General')
    ],
    [
      'Gossip',
      rumor
    ],
    [
      'Save',
      ()=>slotsMenu(true)
    ],
    [
      'Leave'
    ]
  ]);
  if (s.kind == 'C' && (!done || G.time - done >= 10080)) {
    for (let p of party())if (!p.dead) {
      p.hp = p.maxhp;
      p.poison = 0;
    }
    G.flags[k] = G.time;
    save('auto');
    return note(s.name, 'The healer tends your wounds. Return in a week.');
  }
  if (s.kind == 'A') {
    if (!done) {
      party().forEach((p)=>gain(p, 50));
      G.flags[k] = 1;
    }
    return dialog(s.name, 'Blessed ground. You may sleep safely here.', [
      [
        'Camp',
        ()=>rest(false)
      ],
      [
        'Leave'
      ]
    ]);
  }
  return note(s.name, s.fight ? 'The lair stands empty.' : s.text);
}
