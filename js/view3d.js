const View3D = (()=>{
  let tex = {}, sprites = {}, canvas, sky, detail = 2, packed, mapWidth;
  function pack() {
    mapWidth = X.cells[0].length;
    packed = new Uint8Array(mapWidth * X.cells.length);
    X.cells.forEach((row, y)=>row.forEach((k, x)=>{
        packed[y * mapWidth + x] = opaque(k) ? k.charCodeAt(0) : 0;
      }));
  }
  function texture(k) {
    if (tex[k]) return tex[k];
    let c = surface(256, 256), r = seeded(19 + k.charCodeAt(0)), out = X.map.outdoor, door = /^[1-9DLG]$/.test(k), house = 'HB'.includes(k) || /\d/.test(k), wood = door && !house, ground1 = k == '.' || k == ',', base = k == ',' ? '#495338' : ground1 ? '#74635b' : house ? k == 'B' ? '#b17852' : '#e0b17a' : wood ? '#935331' : ({
      brick: '#8d5141',
      cave: '#61473f',
      mine: '#806440',
      keep: '#685670',
      barrow: '#416264',
      crypt: '#586279'
    })[X.map.wall] || '#736573';
    c.fillStyle = '#30252a';
    c.fillRect(0, 0, 256, 256);
    for(let y = 0; y < 256; y += 32)for(let x = -64; x < 256; x += 64){
      let a = x + y / 32 % 2 * 32;
      c.fillStyle = base;
      c.fillRect(a, y, 63, 31);
      c.fillStyle = 'rgba(0,0,0,' + r() * .32 + ')';
      c.fillRect(a, y, 63, 31);
      c.fillStyle = '#ffe4b332';
      c.fillRect(a, y, 62, 2);
      c.fillStyle = '#130e1744';
      c.fillRect(a, y + 28, 62, 3);
    }
    if (k == ',') {
      c.fillStyle = base;
      c.fillRect(0, 0, 256, 256);
    }
    if (house) {
      c.fillStyle = '#402327';
      for (let x of [
        0,
        122,
        243
      ])c.fillRect(x, 0, 14, 256);
      for (let y of [
        0,
        111,
        239
      ])c.fillRect(0, y, 256, 17);
      for (let x of [
        36,
        160
      ])for (let y of [
        36,
        153
      ]){
        c.fillStyle = '#381b22';
        c.fillRect(x, y, 60, 64);
        c.fillStyle = '#ffac48';
        c.fillRect(x + 6, y + 6, 48, 52);
        c.fillStyle = '#5a2b1a';
        c.fillRect(x + 27, y, 5, 64);
        c.fillRect(x, y + 26, 60, 5);
      }
      c.strokeStyle = '#4b2722';
      c.lineWidth = 9;
      for (let x of [
        0,
        128
      ]){
        c.beginPath();
        c.moveTo(x, 120);
        c.lineTo(x + 119, 8);
        c.stroke();
      }
    }
    if (door) {
      let y = house ? 136 : 14;
      c.fillStyle = '#261921';
      c.fillRect(14, y, 228, 256 - y);
      for(let i = 0; i < 10; i++){
        c.fillStyle = i % 2 ? '#894927' : '#753521';
        c.fillRect(24 + i * 21, y + 6, 19, 250 - y);
      }
      c.fillStyle = '#241e27';
      for (let j of [
        y + 15,
        226
      ])c.fillRect(22, j, 209, 8);
      c.fillStyle = '#ffbf53';
      c.fillRect(175, 203, 13, 10);
      if (k == 'L') c.fillRect(90, 136, 76, 42);
      if (house || k == 'G') {
        c.fillStyle = '#321821';
        c.fillRect(11, y - 31, 234, 34);
        c.fillStyle = '#ffdd8b';
        c.font = 'bold 28px Georgia';
        c.textAlign = 'center';
        c.fillText(k == 'G' ? 'Gate' : X.map.locs[k].service, 128, y - 6);
      }
      for (let j of [
        y + 18,
        229
      ])for(let x = 30; x < 229; x += 24){
        c.fillStyle = '#ba8c53';
        c.fillRect(x, j, 3, 3);
      }
      if (house || k == 'G') {
        let center = k == 'G' ? 132 : 188;
        c.fillStyle = '#291521';
        c.fillRect(28, center - 13, 199, 26);
        c.strokeStyle = '#c58037';
        c.lineWidth = 2;
        c.strokeRect(30, center - 12, 195, 24);
        c.fillStyle = '#ffe08a';
        c.font = 'bold 15px Georgia';
        c.textAlign = 'center';
        c.fillText(k == 'G' ? 'The Wilds' : X.map.locs[k].name, 128, center + 5, 183);
      }
    }
    if (house) {
      for(let y = 0; y < 31; y += 8)for(let x = -8; x < 256; x += 16){
        let u = x + (y % 16 ? 8 : 0);
        c.fillStyle = pick([
          '#471e24',
          '#62232b',
          '#762d2c'
        ], r);
        c.fillRect(u, y, 16, 8);
        c.fillStyle = '#bb583b';
        c.fillRect(u, y + 7, 15, 1);
      }
    }
    if (k == 'torch') {
      c.fillStyle = '#361c18';
      c.fillRect(122, 85, 12, 75);
      c.fillStyle = '#120f19';
      c.fillRect(110, 130, 36, 8);
      c.fillRect(117, 96, 22, 13);
      let g = c.createRadialGradient(128, 80, 1, 128, 80, 100);
      g.addColorStop(0, '#ffb939e0');
      g.addColorStop(1, '#e7621100');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      for(let i = 0; i < 16; i++){
        c.fillStyle = i < 8 ? '#ff7926' : '#ffea7a';
        c.fillRect(113 + r() * 22, 80 - i + 2 * r(), 6, 15 + r() * 10);
      }
    }
    let data = c.getImageData(0, 0, 256, 256);
    for(let i = 0; i < data.data.length; i += 4){
      let n = (r() - .5) * 33;
      for(let j = 0; j < 3; j++)data.data[i + j] += n;
    }
    c.putImageData(data, 0, 0);
    let levels = [
      c.canvas
    ];
    for (let n of [
      128,
      64,
      32
    ]){
      let sub = surface(n, n);
      sub.drawImage(levels.at(-1), 0, 0, n, n);
      levels.push(sub.canvas);
    }
    return tex[k] = {
      levels,
      px: new Uint32Array(data.data.buffer)
    };
  }
  function figTex(k) {
    if (sprites[k]) return sprites[k];
    let c = surface(160, 192), box = (x, y, w, h, c1)=>{
      c.fillStyle = c1;
      c.fillRect(x, y, w, h);
    };
    if (MONSTERS[k]) drawFig(c, MONSTERS[k], 80, 186, 147);
    else if (k == 'loot') {
      box(39, 114, 82, 65, '#733f33');
      box(26, 133, 108, 34, '#804834');
      box(45, 99, 70, 14, '#d79754');
      box(65, 116, 29, 23, '#f6bd60');
    } else if (k == 'T') {
      box(67, 70, 25, 120, '#542c20');
      for(let i = 0; i < 9; i++){
        c.fillStyle = [
          '#132c2b',
          '#203e2c',
          '#395436'
        ][i % 3];
        c.beginPath();
        c.moveTo(80, i * 13);
        c.lineTo(110 + 5 * i, 53 + 13 * i);
        c.lineTo(50 - 5 * i, 53 + 13 * i);
        c.fill();
      }
    } else if (k == 'F') {
      box(59, 53, 43, 130, '#9e9688');
      for (let y of [
        75,
        145
      ]){
        box(6, y, 148, 40, '#787185');
        box(6, y, 148, 9, '#b0d7dc');
        for(let j = 0; j < 9; j++)box(17 + j * 15, y - 55, 4, 60, '#7dcceda6');
      }
    } else if ('<>'.includes(k)) {
      for(let j = 0; j < 8; j++){
        box(5 + j * 7, 173 - j * 17, 150 - j * 14, 17, j % 2 ? '#afa08c' : '#726c6b');
        box(5 + j * 7, 173 - j * 17, 150 - j * 14, 5, '#dacbaf');
      }
      c.fillStyle = '#ffd160';
      c.font = '70px Georgia';
      c.fillText(k == '<' ? '↑' : '↓', 60, 55);
    } else {
      box(10, 74, 140, 108, '#612b21');
      box(14, 82, 132, 45, '#ae562a');
      box(10, 118, 140, 12, '#ffbb40');
      for (let x of [
        22,
        120
      ])box(x, 74, 15, 108, '#d69539');
      box(69, 119, 22, 28, '#e9a736');
    }
    return sprites[k] = c.canvas;
  }
  function prepare() {
    pack();
    tex = {};
    sprites = {};
    sky = surface(1024, 256);
    let g = sky.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#262647');
    g.addColorStop(.6, '#bc5f63');
    g.addColorStop(1, '#ffcd7a');
    sky.fillStyle = g;
    sky.fillRect(0, 0, 1024, 256);
    let r = seeded(912);
    for(let i = 0; i < 80; i++){
      sky.fillStyle = '#f9bda31a';
      sky.fillRect(r() * 1024, 40 + 120 * r(), r() * 130, 2 + 5 * r());
    }
    for(let i = 0; i < 1024; i++){
      sky.fillStyle = '#fff7be';
      sky.fillRect(i, r() * 140, 1, 1);
      sky.fillStyle = '#543954';
      sky.fillRect(i, 216 + Math.sin(i * .024) * 13 + Math.sin(i * .069) * 7 + r() * 6, 1, 100);
    }
  }
  function render(x = G.x + .5, y = G.y + .5, dir = G.dir, motion = false) {
    let frameStart = performance.now(), m = X.map, out = m.outdoor, w = canvas.width = motion ? Math.round(1280 / detail) : 1280, h = canvas.height = clamp(Math.round(w * canvas.clientHeight / Math.max(1, canvas.clientWidth)), Math.round(w / 2.8), w * 1.6), c = canvas.getContext('2d'), a = (dir - 1) * Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), f = Math.min(w * .75, h * 1.2), mid = h * .48 | 0, depth = [], floor = texture('.').px, grass = texture(',').px, ceil = texture('#').px, im = c.createImageData(w, h), px = new Uint32Array(im.data.buffer);
    for(let j = mid + 1; j < h; j++){
      let t = f * .5 / (j - mid), u = x + t * (dx + dy * w / 2 / f), v = y + t * (dy - dx * w / 2 / f), k = Math.floor(256 / (1 + t * .27));
      for(let i = 0; i < w; i++, u -= t * dy / f, v += t * dx / f){
        let ix = (u * 256 & 255) + (v * 256 & 255) * 256, b = (X.cells[v | 0]?.[u | 0] == ',' ? grass : floor)[ix];
        px[j * w + i] = shade(b, k);
        if (!out) px[(2 * mid - j) * w + i] = shade(ceil[ix], k * .55 | 0);
      }
    }
    function shade(b, k) {
      return 0xff000000 | (b & 0xff00ff) * k >>> 8 & 0xff00ff | (b & 0xff00) * k >>> 8 & 0xff00;
    }
    c.putImageData(im, 0, 0);
    if (out) for(let i = -1; i < 2; i++)c.drawImage(sky.canvas, (i - dir / 4 % 1) * w, 0, w, mid);
    for(let i = 0; i < w; i++){
      let u = dx - dy * (i - w / 2) / f, v = dy + dx * (i - w / 2) / f, X1 = Math.floor(x), Y1 = Math.floor(y), sx = u < 0 ? -1 : 1, sy = v < 0 ? -1 : 1, ax = Math.abs(1 / u), ay = Math.abs(1 / v), tx = (u < 0 ? x - X1 : X1 + 1 - x) * ax, ty = (v < 0 ? y - Y1 : Y1 + 1 - y) * ay, t, k, side;
      do {
        side = tx > ty;
        if (side) {
          t = ty;
          ty += ay;
          Y1 += sy;
        } else {
          t = tx;
          tx += ax;
          X1 += sx;
        }
        k = X1 < 0 || Y1 < 0 || X1 >= mapWidth || Y1 >= X.cells.length ? 35 : packed[Y1 * mapWidth + X1];
      }while (!k && t < 40)
      k = String.fromCharCode(k || 35);
      depth[i] = t;
      let ht = f / Math.max(.01, t), bottom = mid + ht * .5, H = ht * ('HB123456789'.includes(k) ? 1.95 : 1), s = side ? x + u * t : y + v * t, z = s * 256 & 255;
      if (side ? v > 0 : u < 0) z = 255 - z;
      let stone = k == 'S' || k == '#', surfaceKey = stone ? !out && (X1 * 5 + Y1 * 11) % 7 == 1 ? 'torch' : '#' : k, lod = clamp(Math.floor(Math.log2(256 / H)), 0, 3), pic = texture(surfaceKey).levels[lod];
      c.drawImage(pic, z >> lod, 0, 1, pic.height, i, bottom - H, 1, H + 1);
      c.fillStyle = 'rgba(11,8,20,' + clamp(t * .063 + (side ? .16 : 0), 0, .96) + ')';
      c.fillRect(i, bottom - H, 1, H + 1);
    }
    let objects = [];
    X.cells.forEach((row, j)=>row.forEach((k, i)=>{
        let e = m.ev?.[k], id = 'TF<>'.includes(k) ? k : ground(i, j).length ? 'loot' : e && !cleared(k) ? e.type == 'chest' ? 'chest' : e.type == 'enc' && (!e.hidden || G.flags['seen:' + eventKey(k)]) ? e.mons[0][0] : null : null;
        if (id) {
          let u = i + .5 - x, v = j + .5 - y, t = u * dx + v * dy;
          if (t > .22) objects.push({
            id,
            t,
            left: w / 2 + f * (v * dx - u * dy) / t
          });
        }
      }));
    for (let { id, t, left } of objects.sort((a, b)=>b.t - a.t)){
      let H = f / t * (id == 'T' ? 1.48 : id == 'chest' || id == 'loot' ? .46 : .83), W = H * .83, pic = figTex(id);
      for(let i = Math.max(0, Math.floor(left - W / 2)); i < left + W / 2 && i < w; i++)if (depth[i] > t) c.drawImage(pic, Math.floor(((i - left) / W + .5) * 160), 0, 1, 192, i, mid + f * .5 / t - H, 1, H);
    }
    let fog = c.createRadialGradient(w / 2, mid, h * .18, w / 2, mid, Math.max(w, h) * .62);
    fog.addColorStop(0, '#08051200');
    fog.addColorStop(1, out ? '#16092170' : '#080412ee');
    c.fillStyle = fog;
    c.fillRect(0, 0, w, h);
    if (motion) {
      let ms = performance.now() - frameStart;
      detail = clamp(detail + (ms > 24 ? 1 : ms < 10 ? -1 : 0), 1, 4);
    }
  }
  return {
    init () {
      canvas = $('view3d');
    },
    render,
    prepare,
    pack,
    figTex,
    minimap: ()=>paintMap($('minimap'))
  };
})();
