function surface(w, h) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d');
}

function landscape() {
  let C = document.getElementById('land'), w = C.width = 1000, h = C.height = Math.round(1000 * innerHeight / innerWidth), c = C.getContext('2d'), r = seeded(810), f = Math.floor;
  function rect(x, y, a, b, k) {
    c.fillStyle = k;
    c.fillRect(f(x), f(y), Math.ceil(a), Math.ceil(b));
  }
  function poly(k, ...p) {
    c.fillStyle = k;
    c.beginPath();
    for(let i = 0; i < p.length; i += 2)c.lineTo(f(p[i]), f(p[i + 1]));
    c.fill();
  }
  function grad(a, b, ...ks) {
    let g = c.createLinearGradient(0, a, 0, b);
    ks.forEach((k, i)=>g.addColorStop(i / (ks.length - 1), k));
    return g;
  }
  let y = h * .545;
  rect(0, 0, w, h, grad(0, y, '#10132e', '#37204a', '#803447', '#eb5841', '#ffa35e', '#ffe5a2'));
  for(let i = 0; i < 490; i++)rect(1000 * r(), y * r() * .7, r() * 1.5, 1, '#ffeccc88');
  for(let i = 0; i < 135; i++){
    let x = r() * 1160 - 80, b = y * (.12 + r() * .87), s = r() * 100 + 20;
    for(let j = 0; j < 35; j++){
      let a = r(), v = Math.sin(a * 3.14);
      rect(x + s * a, b - r() * v * s * .15, r() * s * .63, 1 + r() * s * .06, b > y * .67 ? '#ff825021' : '#30183219');
    }
    rect(x, b, s * r(), 1, '#ffb56545');
  }
  function pine(x, b, s, k) {
    rect(x - s * .012, b - s * .53, s * .024, s * .53, k);
    poly(k, x, b - s, x - s * .035, b - s * .64, x + s * .035, b - s * .64);
    for(let j = 1; j < 17; j++){
      let t = j / 18, a = s * t * (.11 + r() * .14);
      for (let d of [
        -1,
        1
      ])poly(k, x, b - s + t * s * .72, x + d * a, b - s + t * s, x + d * a * .34, b - s + t * s * .9, x + d * a * .7, b - s + t * s * 1.04, x, b - s + t * s * .94);
    }
  }
  function ridge(b, a, k, trees) {
    let last = 0, z = 0;
    for(let x = 0; x < w; x++){
      z = z * .94 + (r() - .5) * a * .085;
      let u = b - a * (.4 + .27 * Math.cos(x * .024 + b) + .13 * Math.sin(x * .08) + .32 * Math.sin(x * .01) + .26 * Math.abs(x - 500) / 500) + z;
      rect(x, u, 1, h, k);
      if (last < u && a > 50) rect(x, u, 1, r() * 11, '#ffc57117');
      last = u;
      if (trees && r() < .46) pine(x, u + 5, trees * (.25 + r()), k);
    }
  }
  ridge(y + 8, h * .16, '#ca5950');
  ridge(y + 28, h * .143, '#993c49');
  ridge(y + h * .075, h * .115, '#692c43', 9);
  function tower(x, b, s, t, flag) {
    let k = '#27192f', a = x - s / 2, j = b - t;
    rect(a, j, s, t, k);
    rect(a, j, s * .23, t, '#713143');
    rect(a, j, 2, t, '#f1834e');
    rect(a - 2, j, s + 4, 5, '#1b1629');
    for(let i = 0; i < s + 4; i += 5)rect(a - 2 + i, j - 4, 3, 5, k);
    if (flag) {
      poly('#25182b', a - 3, j, x, j - s * 1.42, a + s + 3, j);
      poly('#803448', a - 3, j, x, j - s * 1.42, x - s * .16, j);
      rect(x, j - s * 1.42 - 14, 1, 18, k);
      poly('#b82a28', x, j - s * 1.42 - 14, x + 13, j - s * 1.42 - 12, x + 24, j - s * 1.42 - 14, x + 14, j - s * 1.42 - 7, x, j - s * 1.42 - 8);
    }
    for(let l = 9; l < t - 3; l += 12)for(let i = 4; i < s - 2; i += 6)rect(a + i, j + l, 2, 4, r() < .38 ? '#ffb653' : '#140f21');
  }
  let b = y + h * .055, x = 822;
  for(let i = -85; i < 105; i++)rect(x + i, b - 12 + Math.pow(Math.abs(i) / 80, 3) * 49 + r() * 6, 1, h, '#301b32');
  tower(x + 9, b, 32, 107, 1);
  tower(x - 14, b, 18, 81, 1);
  tower(x + 33, b, 19, 71, 1);
  tower(x - 36, b, 16, 53, 1);
  tower(x, b, 93, 39);
  tower(x + 51, b + 3, 19, 46, 1);
  tower(x - 56, b + 4, 19, 43, 1);
  tower(x + 1, b + 2, 23, 48);
  for(let i = 0; i < 100; i++){
    let a = r() * 270 + 705;
    pine(a, b + 25 + Math.abs(a - 817) * .32, r() * 35 + 6, '#29182d');
  }
  for(let i = 0; i < 16; i++){
    let a = r() * 185 + 50, j = y * (.48 + r() * .4), s = r() * 6 + 3;
    poly('#31152a', a - s, j - 3, a, j, a + s, j - 4, a, j + 2);
  }
  ridge(y + h * .185, h * .1, '#321d36', 20);
  let water = y + h * .139;
  rect(0, water, w, h, grad(water, h, '#ea7854', '#89364a', '#35213d', '#100f23'));
  for(let i = 0; i < 4000; i++){
    let j = r() * (h - water), a = 1000 * r();
    rect(a, water + j, 1 + r() * 23, 1, r() < .5 ? '#ffad653d' : '#110e2e3c');
  }
  for (let d of [
    1,
    -1
  ]){
    for(let layer = 0; layer < 3; layer++){
      let k = [
        '#291932',
        '#181427',
        '#090c19'
      ][layer];
      for(let i = 0; i < 520; i++){
        let a = d == 1 ? i : 1000 - i, j = water + h * (layer * .115 - .13 + i * .00066) + 16 * Math.sin(i * .016 + d) + 8 * Math.cos(i * .04);
        rect(a, j, 1, h, k);
        if (i % 3 == 0) pine(a, j + 10, (.22 + r()) * (1 - i / 550) * (layer == 2 ? 148 : 60), k);
      }
      if (layer == 2) for(let i = 0; i < 9; i++){
        let a = 135 * r();
        pine(d == 1 ? a : 1000 - a, h * .95, h * (.32 + r() * .57) * (1 - a / 300), k);
      }
    }
  }
  for(let i = 0; i < 50000; i++)rect(r() * w, r() * h, 1, 1, r() < .5 ? '#ffd8910c' : '#0c001512');
  let bg = surface(w, h);
  bg.drawImage(C, 0, 0);
  let sparks = Array.from({
    length: 158
  }, ()=>[
      r() * w,
      r() * h,
      .25 + r(),
      r() * 10
    ]);
  function animate(t) {
    if (C.hidden) return;
    c.drawImage(bg.canvas, 0, 0);
    for (let [x, b, s, p] of sparks){
      let a = x + 17 * Math.sin(p + t * .0007), j = h - (b + t * .028 * s) % h;
      if (j < h * .36) continue;
      c.globalAlpha = j / h * (.65 + .35 * Math.sin(t * .003 + p));
      rect(a - 2, j - 2, 6, 6, '#ff44004a');
      rect(a, j, s * 1.6, s * 2.7, '#ff952e');
      rect(a, j, 1, 1, '#fff2ab');
    }
    c.globalAlpha = 1;
    C.frame = requestAnimationFrame(animate);
  }
  cancelAnimationFrame(C.frame);
  animate(0);
}

function figForChar(p) {
  return p.fig || {
    color: p.color,
    kind: p.cls
  };
}
// Pixel silhouettes use the same foot anchor on the board and on wall billboards.

function creature(box, t, k) {
  const dark = '#201627', ivory = '#f7e7c2', gold = '#ffd35b', shade = '#16091966', gleam = '#ffffdd45';
  function eyes(y, n = 3) {
    for (let side of [
      -1,
      1
    ]){
      box(side * n - 2, y - 1, 4, 4, dark);
      box(side * n - 1, y, 2, 2, gold);
    }
  }
  function round(x, y, w, h, c) {
    box(x + 2, y, w - 4, h, c);
    box(x, y + 2, w, h - 4, c);
  }
  if (t == 'spider' || t == 'beetle' || t == 'centipede') {
    let bug = t == 'beetle';
    for(let j = 0; j < 4; j++)for (let side of [
      -1,
      1
    ]){
      let u = (j > 1 ? 14 : 17) * side;
      box(Math.min(0, u), -15 + j * 3, Math.abs(u), 2, k);
      box(u, -16 + j * 3, 2, 7, k);
      box(u - 1, -10 + j * 3, 3, 2, ivory);
    }
    if (t == 'centipede') {
      for(let i = 0; i < 7; i++){
        round(-6 + Math.sin(i) * 3 | 0, -30 + i * 4, 12, 7, '#7a3527');
        box(-3, -29 + i * 4, 8, 1, gold);
      }
    } else {
      round(-10, -23, 20, 19, dark);
      round(-9, -22, 18, 17, k);
      box(-2, -22, 4, 12, bug ? dark : '#bc4531');
      box(-7, -19, 3, 4, gleam);
    }
    round(-7, -13, 14, 10, k);
    eyes(-10);
    if (t == 'spider') eyes(-15, 5);
    for (let side of [
      -1,
      1
    ])box(side * 3 - 1, -5, 2, 4, ivory);
    return true;
  }
  if ([
    'wolf',
    'rat',
    'beast'
  ].includes(t)) {
    let rat = t == 'rat';
    for(let i = 0; i < 10; i++)box(5 + i, -10 - Math.round(Math.sin(i * .4) * 4), 2, rat ? 2 : 6, rat ? '#ca8275' : k);
    round(-8, -17, 18, 14, k);
    box(-7, -9, 14, 7, shade);
    for (let side of [
      -1,
      1
    ]){
      box(side * 6 - 2, -9, 4, 9, k);
      box(side * 6 - 2, -2, 5, 2, ivory);
      let x = side * 7;
      if (rat) {
        round(x - 4, -24, 8, 9, k);
        box(x - 2, -22, 4, 5, '#ca8275');
      } else for(let j = 0; j < 8; j++)box(x - 1 - (j >> 2), -29 + j, 2 + Math.floor(j * .7), 1, k);
    }
    round(-9, -21, 18, 13, k);
    box(-7, -19, 5, 2, gleam);
    eyes(-16, 5);
    round(-5, -13, 10, 7, rat ? '#c69684' : '#c3b7a6');
    box(-3, -13, 6, 3, dark);
    box(-3, -8, 6, 1, dark);
    for (let side of [
      -1,
      1
    ])box(side * 3 - 1, -8, 2, 3, ivory);
    return true;
  }
  if (t == 'snake' || t == 'orb' || t == 'slime') {
    if (t == 'snake') {
      round(-12, -8, 24, 8, k);
      for(let j = 0; j < 7; j++){
        let x = 3 * Math.sin(j * .75) | 0;
        box(x - 4, -22 + j * 3, 8, 3, k);
        box(x - 2, -22 + j * 3, 4, 2, gold);
      }
      round(-7, -26, 14, 9, k);
      eyes(-23);
      box(-1, -18, 2, 6, '#fc5640');
    }
    if (t == 'slime') {
      for(let j = 0; j < 16; j++)box(-6 - (j >> 1), -17 + j, 12 + j, 1, k);
      box(-6, -13, 6, 3, gleam);
      eyes(-8);
    }
    if (t == 'orb') {
      for(let j = 0; j < 9; j++){
        let x = Math.round(Math.cos(j * .7) * 13), y = -17 + Math.round(Math.sin(j * .7) * 13);
        box(x - 1, y - 1, 4, 5, k);
        box(x, y, 2, 2, gold);
      }
      round(-12, -27, 24, 22, k);
      round(-8, -22, 16, 11, ivory);
      box(-3, -21, 7, 9, '#bd3628');
      box(-1, -21, 3, 9, dark);
    }
    return true;
  }
  if (t == 'bat' || t == 'bird' || t == 'dragon') {
    for (let side of [
      -1,
      1
    ])for(let j = 0; j < 6; j++){
      let x = (5 + j * 2) * side;
      box(x - 1, -17 - j * 2, 3, 12 + j % 2 * 3, k);
      box(x - 1, -14 - j * 2, 3, 9, shade);
      box(x - 1, -17 - j * 2, 3, 2, gleam);
    }
    round(-6, -20, 12, 18, k);
    for(let i = 0; i < 5; i++)box(-3, -13 + 2 * i, 6, 1, gold);
    for (let side of [
      -1,
      1
    ]){
      box(side * 5 - 1, -28, 3, 9, ivory);
      box(side * 6 - 2, -5, 5, 5, k);
    }
    round(-8, -24, 16, 11, k);
    eyes(-20, 4);
    box(-3, -15, 6, 4, t == 'bird' ? gold : dark);
    return true;
  }
  return false;
}

function drawFig(c, p, x, y, s) {
  let { color: k, kind: t } = figForChar(p);
  c.save();
  c.translate(x, y);
  c.scale(s / 32, s / 32);
  function box(x, y, w, h, b) {
    c.fillStyle = b;
    c.fillRect(x, y, w, h);
  }
  let d = '#171326', l = '#ded9c5', a = '#ffbe65', m = '#868795';
  c.fillStyle = '#09051185';
  c.beginPath();
  c.ellipse(0, 0, 12, 3, 0, 0, 7);
  c.fill();
  if (!creature(box, t, k)) {
    if (p.race == 'Halfling' || p.race == 'Dwarf') c.scale(1, .88);
    if (t == 'troll') c.scale(1.15, 1);
    let skin = p.cls ? '#dda275' : k;
    box(-7, -14, 14, 14, d);
    box(-2, -8, 4, 8, '#0006');
    box(-8, -20, 16, 14, k);
    box(-6, -17, 12, 8, p.eq?.armor && !item(p.eq.armor).light ? m : '#fff2');
    box(-7, -18, 4, 7, '#fff4');
    box(-1, -19, 2, 8, a);
    box(-8, -10, 16, 2, d);
    box(-2, -10, 4, 2, a);
    box(-6, -30, 12, 12, d);
    box(-5, -28, 10, 9, skin);
    box(-4, -24, 2, 2, d);
    box(2, -24, 2, 2, d);
    box(-7, -31, 14, 5, k);
    box(-5, -33, 10, 3, k);
    box(-7, -27, 2, 6, k);
    box(5, -27, 2, 6, k);
    if (p.race == 'Elf' || p.race == 'Half-elf') {
      box(-9, -26, 3, 3, skin);
      box(6, -26, 3, 3, skin);
    }
    if (p.rank) {
      box(-3, -21, 6, 2, d);
      box(-1, -24, 2, 2, d);
    }
    if (p.leader) {
      box(-7, -32, 14, 3, a);
      for(let i = -6; i <= 6; i += 6)box(i - 1, -35, 3, 4, a);
    }
    if (t == 'M' || t == 'witch') {
      for(let i = 0; i < 6; i++)box(-6 + i, -31 - i, 12 - i * 2, 2, k);
      box(-10, -29, 20, 2, a);
      box(-13, -30, 2, 29, '#ae713d');
      box(-15, -32, 6, 6, '#a4faff');
    } else if (p.eq?.melee && item(p.eq.melee)?.blunt) {
      box(-13, -26, 3, 21, '#965e39');
      box(-16, -29, 9, 7, m);
      box(-15, -28, 5, 2, l);
    } else if (t == 'R' && p.eq?.missile) {
      box(-14, -28, 1, 25, a);
      for(let i = -12; i <= 12; i++)box(Math.round(-14 + Math.cos(i / 8) * 6), i - 16, 2, 1, '#da8844');
    } else if (p.eq?.melee || !p.cls) {
      box(-13, -29, 3, 18, l);
      box(-14, -27, 1, 16, m);
      box(-16, -13, 9, 2, a);
      box(-13, -11, 3, 5, d);
    }
    if (p.eq?.shield) {
      box(4, -19, 12, 12, a);
      box(6, -17, 8, 12, d);
      box(9, -16, 2, 9, a);
      box(7, -14, 6, 2, a);
    }
    if (t == 'C' || p.race == 'Dwarf') box(-5, -21, 10, 6, l);
  }
  c.restore();
}

function portrait(p) {
  let c = surface(80, 96);
  drawFig(c, p, 40, 88, 69);
  return `<img class="portrait" alt="" src="${c.canvas.toDataURL()}">`;
}
