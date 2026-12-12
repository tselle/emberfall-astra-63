// Walk exact grid crossings. Neither endpoint (notably an occupied door) blocks sight.

function lineClear(x, y, a, b, block) {
  const dx = Math.abs(a - x), dy = Math.abs(b - y), sx = Math.sign(a - x), sy = Math.sign(b - y);
  let tx = dy, ty = dx;
  while(x !== a || y !== b){
    if (tx === ty) {
      if (block(x + sx, y) && block(x, y + sy)) return false;
      x += sx;
      y += sy;
      tx += 2 * dy;
      ty += 2 * dx;
    } else if (tx < ty) {
      x += sx;
      tx += 2 * dy;
    } else {
      y += sy;
      ty += 2 * dx;
    }
    if ((x !== a || y !== b) && block(x, y)) return false;
  }
  return true;
}
const thief = (i)=>living().filter((p)=>p.cls == 'T').sort((a, b)=>skill(b, i) - skill(a, i))[0], bandsHere = ()=>X.cells.flatMap((row, y)=>row.map((k, x)=>({
        x,
        y,
        k,
        e: X.map.ev?.[k],
        dist: Math.hypot(G.x - x, G.y - y)
      }))).filter((b)=>b.e?.type == 'enc' && !cleared(b.k)).sort((a, b)=>a.dist - b.dist);

function listen() {
  let p = thief(4);
  if (!p) return;
  for (let [u, v] of directions){
    let x = G.x + u, y = G.y + v, k = x + ',' + y;
    if (!'DL'.includes(cell(x, y)) || X.listen[k]) continue;
    X.listen[k] = 1;
    if (d(100) <= skill(p, 4)) {
      let b = bandsHere().find((b)=>Math.hypot(b.x - x - u, b.y - y - v) < 4 && lineClear(x, y, b.x, b.y, (i, j)=>opaque(cell(i, j))));
      if (b) {
        G.flags['heard:' + eventKey(b.k)] = 1;
        log(p.name + ' hears ' + MONSTERS[b.e.mons[0][0]].name + ' beyond the door.', 'good');
      }
    }
  }
}

async function watch(bump, chest = false) {
  for (let b of bandsHere()){
    let { k, e, x, y, dist } = b, id = eventKey(k), touch = k == bump, visible = lineClear(G.x, G.y, x, y, (i, j)=>opaque(cell(i, j)));
    if (!touch && (!visible || dist > 9.5 || e.hidden && dist > 1.5 && (!chest || dist > 4))) {
      delete X.calm[k];
      continue;
    }
    G.flags['seen:' + id] = true;
    mark(x, y);
    if (!touch && (X.calm[k] && !chest || dist > (chest ? 4 : 6.5))) {
      sight(e.mons[0][0]);
      continue;
    }
    let ambush = e.hidden && !X.alert[k], us = d(6) <= (ambush ? 4 : 2) - living().some((p)=>p.cls == 'R'), them = !ambush && d(6) <= 2 + Number(!!G.flags['heard:' + id]) + living().some((p)=>[
        'Elf',
        'Halfling'
      ].includes(p.race) && (!p.eq.armor || item(p.eq.armor).light)), adv = Number(them) - Number(us), sneak = null;
    X.alert[k] = 1;
    render();
    if (adv == 1 && !touch && !chest) {
      let p = thief(2), n = await ask('Unaware foes', encounterCards(e.mons) + 'You have a free round.', [
        'Attack',
        [
          'Back away',
          !X.before
        ],
        'Hold still',
        [
          'Creep up',
          !p
        ]
      ]);
      if (n == 1) {
        [G.x, G.y] = X.before;
        return true;
      }
      if (n == 2) return true;
      if (n == 3) {
        if (d(100) > skill(p, 2)) adv = 0;
        else if (d(100) <= skill(p, 3)) sneak = p.id;
      }
    }
    let won = await fight(e, id, adv, sneak);
    if (!won) X.calm[k] = 1;
    return !won || !chest;
  }
  return false;
}

async function fight(e, key, adv = 0, sneak = null) {
  let mons = e.mons.map(([k, n])=>[
      k,
      roll(n)
    ]);
  if (key) {
    X.counts ??= {};
    mons = X.counts[key] ??= mons;
  }
  await ask(adv == 1 ? 'Surprise round' : adv < 0 ? 'Ambush!' : 'Encounter', (e.text || '') + encounterCards(mons), [
    'To battle'
  ]);
  let result = await Combat.start({
    ...e,
    mons,
    adv,
    sneak
  });
  if (result.result == 'lose') {
    defeat();
    return false;
  }
  if (result.result == 'fled') {
    if (X.before) [G.x, G.y] = X.before;
    log('The company escapes.', 'bad');
    render();
    return false;
  }
  if (key) G.flags[key] = 1;
  let gold = (e.gold || 0) + result.gold;
  reward(gold, e.items || [], result.xp);
  deed(e.quest);
  render();
  if (key) save('auto');
  await note('Victory', `${gold} gp · ${result.xp + gold} total XP<br>${(e.items || []).map((i)=>item(i).name).join(', ')}<p>${party().filter((p)=>p.xp >= xpAt(p)).map((p)=>esc(p.name) + ' may train.').join(' ')}</p>`);
  return true;
}
