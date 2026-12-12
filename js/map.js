const seen = (x, y)=>x >= 0 && y >= 0 && x < X.cells[0].length && !!G.seen[G.map]?.[y * X.cells[0].length + x], mark = (x, y)=>{
  if (X.cells[y]?.[x]) G.seen[G.map][y * X.cells[0].length + x] = 1;
}, opaque = (k)=>'#HBGLS123456789D'.includes(k);

function reveal() {
  let m = X.map;
  G.seen[G.map] ??= [];
  if (m.overland) {
    let r = Over.radius();
    X.cells.forEach((row, y)=>row.forEach((k, x)=>{
        if ('=+'.includes(k) || Math.hypot(x - G.x, y - G.y) <= r) mark(x, y);
      }));
    return;
  }
  for (let [u, v] of around)mark(G.x + u, G.y + v);
  let [u, v] = directions[G.dir];
  for(let n = 0; n <= 7; n++){
    let x = G.x + n * u, y = G.y + n * v;
    mark(x, y);
    if (n && opaque(cell(x, y))) break;
    mark(x + v, y - u);
    mark(x - v, y + u);
  }
}

function tileName(x, y) {
  let m = X.map, k = cell(x, y), e = m.ev?.[k], t = m.traps?.[x + ',' + y];
  return ground(x, y).map((id)=>item(id).name).join(', ') || (t && trapState(x, y) == 'found' ? t : '') || m.sites?.[k]?.name || (m.overland ? (terrain[k]?.[0] || '') + ' · ' + cost(k) + ' min' : '') || m.locs?.[k]?.name || (m.stairs?.[k] ? 'To ' + MAPS[m.stairs[k].map].name : '') || (e && !cleared(k) ? e.type == 'chest' ? 'Treasure' : e.type == 'enc' && G.flags['seen:' + eventKey(k)] ? MONSTERS[e.mons[0][0]].name : '' : '') || ({
    G: 'Wilderness gate',
    D: 'Door',
    L: 'Locked door',
    F: 'Fountain',
    T: 'Tree',
    ',': 'Grass'
  })[k] || (opaque(k) ? 'Wall' : m.outdoor ? 'Street' : 'Passage');
}

function label(c, s, x, y, size) {
  c.font = 'bold ' + size + 'px Georgia';
  c.textAlign = 'center';
  c.lineWidth = 5;
  c.strokeStyle = '#12101c';
  c.strokeText(s, x, y);
  c.fillStyle = '#ffe2ad';
  c.fillText(s, x, y);
}

function paintMap(canvas, full = false) {
  let c = canvas.getContext('2d'), m = X.map, w = canvas.width, h = canvas.height, s = Math.min(w / X.cells[0].length, h / X.cells.length) * .94, left = (w - X.cells[0].length * s) / 2, top = (h - X.cells.length * s) / 2;
  c.fillStyle = '#10111a';
  c.fillRect(0, 0, w, h);
  if (m.overland) Over.draw(c, left, top, s, full);
  else {
    let labels = [];
    X.cells.forEach((r, j)=>r.forEach((k, i)=>{
        if (!seen(i, j)) return;
        let x = left + i * s, y = top + j * s, e = m.ev?.[k];
        c.fillStyle = m.locs?.[k] ? '#bd9050' : ({
          D: '#93613a',
          L: '#ce5033',
          G: '#55bd88',
          '>': '#69bfda',
          '<': '#69bfda',
          T: '#355b37',
          ',': '#48604a',
          F: '#31678b'
        })[k] || (opaque(k) ? '#38323c' : '#82776d');
        c.fillRect(x, y, s - 1, s - 1);
        let pin = ground(i, j).length ? 'pink' : trapState(i, j) == 'found' ? '#ee7755' : e && !cleared(k) ? e.type == 'chest' ? 'gold' : G.flags['seen:' + eventKey(k)] ? '#fa3a32' : null : null;
        if (pin) {
          c.fillStyle = pin;
          c.save();
          c.translate(x + s / 2, y + s / 2);
          if (pin == '#fa3a32' || pin == '#ee7755') c.rotate(Math.PI/4);
          if (pin == '#ee7755') {
            c.fillRect(-s*.45,-s*.10,s*.90,s*.20);
            c.fillRect(-s*.10,-s*.45,s*.20,s*.90);
          } else {
            c.fillRect(-s*.27,-s*.27,s*.54,s*.54);
            if (pin == 'gold') {c.fillStyle='#70421d';c.fillRect(-s*.25,-s*.04,s*.5,s*.08)}
          }
          c.restore();
        }
        if (full && (m.locs?.[k] || 'G<>'.includes(k))) labels.push([
          tileName(i, j),
          x + s / 2,
          y + s * .7
        ]);
      }));
    let placed = [];
    for (let [t, x, y] of labels) {
      c.font='bold 30px Georgia';
      let half = c.measureText(t).width / 2 + 7;
      x = clamp(x,half,w-half);
      for (let offset of [0, -38, 38, -76, 76]) {
        let base = y + offset;
        if(base < 31 || base > h-4 || placed.some(p=>Math.abs(p.y-base)<34 && Math.abs(p.x-x)<p.half+half)) continue;
        label(c,t,x,base,30);
        placed.push({x,y:base,half});
        break;
      }
    }
  }
  c.save();
  c.translate(left + (G.x + .5) * s, top + (G.y + .5) * s);
  c.rotate(G.dir * Math.PI / 2);
  c.beginPath();
  if (m.overland) c.arc(0,0,s*.52,0,2*Math.PI);
  else {
    c.moveTo(0, -s * .84);
    c.lineTo(s * .6, s * .6);
    c.lineTo(0, s * .32);
    c.lineTo(-s * .6, s * .6);
  }
  c.closePath();
  c.fillStyle = '#fff8ca';
  c.fill();
  c.strokeStyle = '#160909';
  c.lineWidth = 2;
  c.stroke();
  c.restore();
  canvas.onpointermove = (e)=>{
    let k = Math.min(canvas.clientWidth / w, canvas.clientHeight / h), x = Math.floor(((e.offsetX - canvas.clientWidth / 2) / k + w / 2 - left) / s), y = Math.floor(((e.offsetY - canvas.clientHeight / 2) / k + h / 2 - top) / s);
    canvas.title = seen(x, y) ? tileName(x, y) : 'Unexplored';
    if (full) $('square').textContent = canvas.title + (seen(x,y)?' · '+x+', '+y:'');
  };
}

function atlas() {
  const legend=X.map.overland?'Gold: discovered site · White: company · Pink: gear · One mile per step':'Gold: service / treasure · Blue: stairs · Green: gate · Red diamond: foes · Cross: trap · Pink: gear';
  let places=[];
  X.cells.forEach((row,y)=>row.forEach((k,x)=>{
    if (seen(x,y) && (X.map.sites?.[k]||X.map.locs?.[k]||X.map.stairs?.[k]))places.push(`${tileName(x,y)} (${x}, ${y})`);
  }));
  dialog(X.map.name + ' · ' + G.x + ', ' + G.y, `<canvas id="atlas" width="1840" height="1100"></canvas><div id="square">Explore to reveal places</div><small>${legend}</small><p>${places.join(' · ')}</p>`);
  paintMap($('atlas'), true);
}
