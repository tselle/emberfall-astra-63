const Combat = (()=>{
  let active = false, units, rocks, clouds, actor, queue, round, auto, mode, resolve, spec, reach, canvas, c, hover, locked, banner, token = 0, fallen, initial, animation;
  function animateAction(from, to, kind) {
    let effect = animation = {
      from: xy(from.x, from.y),
      to: xy(to.x, to.y),
      kind,
      unit: from,
      t: 0
    }, start = performance.now(), session = token;
    function frame(now) {
      if (!active || token != session || effect != animation) return;
      // A frame timestamp can precede a command dispatched in the same frame.
      effect.t = clamp((now - start) / (auto ? 100 : 210), 0, 1);
      if (effect.t >= 1) animation = null;
      else requestAnimationFrame(frame);
      draw();
    }
    requestAnimationFrame(frame);
  }
  const dist = (a, b)=>Math.hypot(a.x - b.x, a.y - b.y), adj = (a, b)=>dist(a, b) < 1.5, at = (x, y)=>units.find((u)=>!u.out && u.x == x && u.y == y && (!u.bad || u.p.hp > 0)), blocked = (x, y)=>x < 0 || x >= 14 || y < 0 || y >= 10 || rocks.has(x + ',' + y), los = (a, b)=>lineClear(a.x, a.y, b.x, b.y, blocked), alive = (u)=>u && !u.out && able(u.p), team = (bad)=>units.filter((u)=>u.bad == bad && alive(u)), foes = (u)=>team(!u.bad).filter((v)=>!v.fx.hidden), helpless = (u)=>u.fx.sleep || u.fx.hold || u.fx.stun, edge = (u)=>!u.x || !u.y || u.x == 13 || u.y == 9, xy = (x, y)=>[
      (x - y) * 36 + 428,
      (x + y) * 18 + 88
    ], tag = (u, k)=>u.p.tags?.includes(k), later = (fn, n = auto ? 110 : 260)=>{
    let t = token;
    setTimeout(()=>{
      if (active && token == t) fn();
    }, n);
  };
  function make(p, bad, x, y) {
    return {
      p,
      bad,
      x,
      y,
      fx: bonus(p, 'invis') || spec.sneak == p.id ? {
        hidden: 50
      } : {},
      spells: [
        ...p.spells || []
      ],
      attacks: 0,
      hit: 0,
      turned: false,
      stable: false
    };
  }
  function start(s) {
    return new Promise((done)=>{
      spec = s;
      resolve = done;
      active = true;
      token++;
      round = 0;
      auto = false;
      locked = true;
      mode = hover = banner = animation = null;
      canvas = $('combatCanvas');
      c = canvas.getContext('2d');
      $('view3d').hidden = $('overCanvas').hidden = $('pads').hidden = $('minimap').hidden = true;
      canvas.hidden = false;
      $('party').hidden = true;
      rocks = new Set();
      clouds = [];
      fallen = false;
      units = party().filter((p)=>!p.dead).sort((a, b)=>Number(able(b)) - Number(able(a))).map((p, i)=>make(p, false, i < 3 ? 3 : 1, 3 + i % 3 * 2));
      const count = X.map.overland ? ({T:14,'=':5,'+':5,n:10,'%':8})[cell()] || 6 : 9;
      for(let i = 0; i < count; i++) {
        let y = d(10) - 1;
        if(y != 5)rocks.add(4 + d(4) + ',' + y);
      }
      let j = 0, positions = new Set();
      for (let [id, n] of s.mons){
        sight(id).fought++;
        for(let i = 1; i <= n; i++){
          let p = {
            ...MONSTERS[id],
            id
          };
          p.hp = p.maxhp = Math.max(1, roll(p.hp));
          if (n > 1) p.name += ' ' + i;
          let x = p.ranged || p.spells.length ? 12 : 9, y = (j * 3 + 4) % 10;
          while(positions.has(x + ',' + y)){
            x = x == 13 ? 9 : x + 1;
          }
          positions.add(x + ',' + y);
          units.push(make(p, true, x, y));
          j++;
        }
      }
      initial = j;
      floorArt = battlefield();
      canvas.onclick = (e)=>select(pickTile(e));
      canvas.oncontextmenu = (e)=>{
        e.preventDefault();
        cancel();
      };
      canvas.onpointermove = (e)=>{
        hover = pickTile(e);
        draw();
      };
      queue = [];
      next();
    });
  }
  function end(result) {
    let xp = 0, gold = 0;
    for (let u of units){
      let p = u.p;
      if (u.bad) {
        if (p.hp <= 0) xp += p.xp;
        gold += roll(p.gold);
      } else {
        p.hp = Math.max(-10, p.hp - (u.temp || 0));
        if (p.hp <= 0) {
          if (result != 'win') p.dead = true;
          else if (!p.dead) p.hp = 0;
        }
      }
    }
    active = false;
    token++;
    canvas.hidden = true;
    $('pads').hidden = $('minimap').hidden = false;
    $('party').hidden = pref('party') != '1';
    resolve({
      result,
      xp,
      gold,
      left: team(true).length
    });
  }
  function finished() {
    if (!team(false).length) {
      end(units.some((u)=>!u.bad && u.out) ? 'fled' : 'lose');
      return true;
    }
    if (!team(true).length) {
      end('win');
      return true;
    }
    return false;
  }
  function next() {
    mode = null;
    locked = true;
    if (finished()) return;
    if (!queue.length) {
      if (round) {
        for (let u of units){
          if (u.out || u.p.dead) continue;
          if (!u.bad && u.p.hp <= 0 && !u.stable) {
            if (--u.p.hp <= -10) u.p.dead = true;
            continue;
          }
          if (!alive(u)) continue;
          if (u.fx.acid) hurt(u, roll('2d4'));
          if (!alive(u)) continue;
          u.p.hp = Math.min(u.p.maxhp + (u.temp || 0), u.p.hp + (u.p.regen || bonus(u.p, 'regen')));
          for (let k of keys(u.fx))if (--u.fx[k] <= 0) delete u.fx[k];
        }
        clouds = clouds.filter((o)=>--o.life > 0);
      }
      if (finished()) return;
      if (++round > 150) return end('fled');
      log('Round ' + round, 'round');
      if (!fallen && (team(true).length <= initial / 2 || units.some((u)=>u.bad && u.p.leader && !alive(u)))) {
        fallen = true;
        for (let u of team(true))if (roll('2d10') > u.p.ml) u.fx.fear = 30;
      }
      queue = units.filter((u)=>alive(u) && (round > 1 || !spec.adv || u.bad == spec.adv < 0)).map((u)=>{
        u.ini = d(10) + (u.bad ? u.p.size == 'L' ? 6 : 3 : item(u.p.eq.melee)?.speed || 2) + (u.fx.slow ? 20 : 0) - (u.fx.haste ? 4 : 0);
        return u;
      }).sort((a, b)=>a.ini - b.ini);
    }
    actor = queue.shift();
    let u = actor;
    if (!alive(u)) return next();
    for (let o of clouds)if (dist(u, o) <= o.r) cloudEffect(o, u);
    if (!alive(u) || helpless(u)) return later(next, 50);
    let mv = derived(u.p).mv;
    u.move = u.fx.web ? 0 : Math.ceil(mv / 2) * 2 * (u.fx.haste ? 2 : u.fx.slow ? .5 : 1);
    u.provoked = new Set();
    u.attacks = 0;
    u.off = false;
    reach = flood(u);
    locked = !!(u.bad || auto || u.fx.fear || u.fx.sick);
    update();
    if (locked) later(ai);
  }
  function flood(u) {
    let q = [
      {
        x: u.x,
        y: u.y,
        n: 0,
        path: []
      }
    ], out = new Map();
    while(q.length){
      let a = q.shift();
      for (let [i, j] of around){
        let x = a.x + i, y = a.y + j, k = x + ',' + y, n = a.n + (i * j ? 3 : 2);
        if (n > u.move || blocked(x, y) || at(x, y) || i * j && (blocked(x, a.y) || blocked(a.x, y)) || out.get(k)?.n <= n) continue;
        let v = {
          x,
          y,
          n,
          path: [
            ...a.path,
            {
              x,
              y
            }
          ]
        };
        out.set(k, v);
        q.push(v);
      }
    }
    return out;
  }
  function step(u, v) {
    animateAction(u, v, 'move');
    for (let a of v.path){
      for (let e of foes(u))if (!u.fx.hidden && adj(e, u) && !adj(e, a) && !helpless(e) && !u.provoked.has(e)) {
        u.provoked.add(e);
        strike(e, u, false, 2);
        if (!alive(u) || helpless(u)) return;
      }
      Object.assign(u, a);
    }
    u.move -= v.n;
    reach = flood(u);
  }
  function saveVs(u, i = 4, mental = false) {
    let n = d(20) + (mental ? Math.max(0, (u.p.stats?.[4] || 0) - 14) : 0), t = saveTargets(u.p)[i] - (u.fx.protect ? 2 : 0), ok = n >= t || d(100) <= (u.p.mr || 0);
    log(u.p.name + ' ' + (ok ? 'saves' : 'fails save') + ' ' + n + ' / ' + t, 'muted');
    return ok;
  }
  function hurt(u, n) {
    let p = u.p;
    if (!alive(u)) return;
    n = Math.max(0, Math.floor(n));
    if (n) {
      u.temp = Math.max(0, (u.temp || 0) - n);
      u.hit = round;
      delete u.fx.sleep;
      if (p.fx?.armor && (p.fx.armor -= n) <= 0) delete p.fx.armor;
    }
    p.hp -= n;
    banner = {
      u,
      s: '−' + n
    };
    if (u.bad && p.hp <= 0) {
      sight(p.id).slain++;
      p.dead = true;
    }
    if (!u.bad && p.hp <= -10) p.dead = true;
    if (p.hp <= 0) log(p.name + ' falls!', u.bad ? 'good' : 'bad');
  }
  function ranged(u, v) {
    let w = u.bad ? u.p.ranged : item(u.p.eq.missile);
    return !!w && !foes(u).some((e)=>adj(e, u)) && los(u, v) && dist(u, v) <= (w.range || 6) * 9;
  }
  function strike(u, v, shot, extra = 0, index = 0) {
    animateAction(u, v, shot ? 'shot' : 'strike');
    let p = u.p, q = v.p, s = derived(p), def = derived(q), w = u.bad ? null : item(shot ? p.eq.missile : p.eq.melee), back = p.cls == 'T' && !shot && (u.fx.hidden || team(false).some((a)=>a.x == 2 * v.x - u.x && a.y == 2 * v.y - u.y)), fav = p.cls == 'R' && tag(v, p.foe), roll20 = d(20), hit = (shot ? s.bow : s.hit) || 0, ac = def.ac + (v.fx.blind ? 4 : 0) - (v.fx.protect ? 2 : 0) - (v.fx.shield ? 4 : 0) - (v.fx.vest ? 3 : 0);
    if (u.bad && [
      'Dwarf',
      'Gnome'
    ].includes(q.race) && p.size == 'L') ac -= 4;
    if ([
      'Dwarf',
      'Gnome'
    ].includes(p.race) && (tag(v, 'goblin') || tag(v, 'orc'))) hit++;
    if (u.bad && team(false).some((a)=>a.p.cls == 'P' && adj(a, u))) hit--;
    if (shot && !u.bad) hit -= dist(u, v) > w.range * 6 ? 5 : dist(u, v) > w.range * 3 ? 2 : 0;
    hit += extra + (back ? 4 : 0) + (fav ? 4 : 0) + (u.fx.bless ? 1 : 0) + (u.fx.blind ? -4 : 0) + (u.fx.hidden && !back ? 4 : 0);
    delete u.fx.hidden;
    let need = s.thac0 - ac, msg = p.name + ' → ' + q.name + ': ' + roll20 + (hit < 0 ? '' : '+') + hit + ' vs ' + need;
    if (!helpless(v) && roll20 != 20 && (roll20 == 1 || roll20 + hit < need)) {
      banner = {
        u: v,
        s: 'Miss'
      };
      return log(msg + ' · miss');
    }
    if (v.images > 0 && d(v.images + 1) > 1) {
      v.images--;
      return log('A mirror image shatters.', 'magic');
    }
    if (v.skin > 0) {
      v.skin--;
      return log('Stoneskin absorbs the blow.');
    }
    if (q.magic && !w?.plus || q.silver && !w?.silver && !w?.plus || v.fx.ward && tag(u, v.ward)) {
      return log('No effect.', 'bad');
    }
    let dice = u.bad ? shot ? p.ranged : p.atk[index] || p.atk[0] : u.off ? '1d6' : (q.size == 'L' ? w?.lg : w?.dam) || '1d2', n = roll(dice) * (back ? Math.min(5, 2 + Math.floor((p.lvl - 1) / 4)) : 1) + (shot ? w?.plus || 0 : s.dmg || 0) + (fav && !shot ? p.lvl : 0) + (w?.bane && tag(v, w.bane) ? 6 : 0) + (u.fx.strength ? 4 : 0);
    if (tag(v, 'skeleton') && !w?.blunt) n = Math.ceil(n / 2);
    if ((w?.disrupt && q.rank || w?.slay && tag(v,w.slay)) && !saveVs(v,0)) {
      log(w.name + ' destroys ' + q.name + '!', 'magic');
      n = q.hp;
    }
    log(msg + ' · ' + (back ? 'backstab ' : '') + n + ' damage', u.bad ? 'bad' : 'good');
    hurt(v, n);
    if (!alive(v)) return;
    if (u.bad && p.poison && !bonus(q, 'venom') && !saveVs(v, 0)) {
      q.poison = G.time + 15 + d(15);
      log(q.name + ' is poisoned! Seek a cure before ' + clock(q.poison) + '.', 'bad');
    }
    if (p.paralyze && q.race != 'Elf' && !saveVs(v, 0)) effect(v, 'hold', 3);
    if (p.stone && !saveVs(v, 2)) hurt(v, q.hp + 10);
    if (p.drain && !bonus(q, 'life') && !saveVs(v, 0)) {
      if (q.lvl == 1) hurt(v, q.hp + 10);
      else {
        q.lvl--;
        q.xp = xpAt(q, q.lvl);
        q.maxhp = Math.max(1, q.maxhp - d(hd[q.cls]));
        q.hp = Math.min(q.hp, q.maxhp);
        trimPrep(q);
        for (let k of keys(q.mem))q.mem[k] = Math.min(q.mem[k], slots(q, SPELLS[k].l));
        log(q.name + ' has lost a level!', 'bad');
      }
    }
    if (p.rust && q.eq.armor && !item(q.eq.armor).plus) delete q.eq.armor;
  }
  function attacks(u, shot) {
    let s = derived(u.p);
    return (u.bad ? shot ? 1 : u.p.atk.length : shot ? item(u.p.eq.missile).rof : Math.floor(s.apr) + (round % 2 == 0 && s.apr % 1 ? 1 : 0)) * (u.fx.haste ? 2 : 1) + (s.off && !shot ? 1 : 0);
  }
  function effect(u, k, n) {
    if ([
      'hold',
      'slow',
      'web'
    ].includes(k) && (bonus(u.p, 'free') || u.fx.free)) return;
    u.fx[k] = n;
  }
  function inShape(u, v, k, t) {
    let s = SPELLS[k];
    if (!s) return !dist(t, v);
    if (s.tgt == 'party') return t.bad == u.bad;
    if (s.tgt == 'area') return dist(t, v) <= s.r;
    if ([
      'line',
      'cone'
    ].includes(s.tgt)) {
      let a = v.x - u.x, b = v.y - u.y, len = Math.hypot(a, b) || 1, x = t.x - u.x, y = t.y - u.y;
      return x * a + y * b > 0 && Math.abs(x * b - y * a) / len <= (s.tgt == 'line' ? .55 : dist(u, t) * .58) && dist(u, t) <= s.range && los(u, t);
    }
    return !dist(t, v);
  }
  function footprint(u, v, k) {
    return units.filter((t)=>(alive(t) || heals[k] && t == v && !t.p.dead) && inShape(u, v, k, t));
  }
  function cloudEffect(o, t) {
    if (o.k == 'stink') {
      if (!t.p.rank && !saveVs(t, 0)) t.fx.sick = 2;
    } else if (o.k == 'cloud' && !t.p.rank && (t.p.hd || t.p.lvl) <= 5 && !saveVs(t, 0)) hurt(t, t.p.hp + 10);
    else hurt(t, roll(o.k == 'blade' ? '4d8' : '3d6') / (saveVs(t) ? 2 : 1));
  }
  function cast(u, v, k, l) {
    animateAction(u, v, 'spell');
    let s = SPELLS[k], targets = footprint(u, v, k).sort((a, b)=>(a.p.hd || a.p.lvl) - (b.p.hd || b.p.lvl)), pool = roll('2d4');
    delete u.fx.hidden;
    log(u.p.name + ' · ' + s.name, 'magic');
    if ([
      'cloud',
      'stink',
      'blade',
      'inferno'
    ].includes(k)) {
      clouds.push({
        x: v.x,
        y: v.y,
        k,
        r: s.r,
        life: 4
      });
      return;
    }
    if (k == 'holy') targets = foes(u);
    if (k == 'chain') targets = [
      v,
      ...foes(u).filter((t)=>v != t && dist(v, t) < 4).slice(0, 4)
    ];
    for (let t of targets){
      let p = t.p, h = p.hd || p.lvl, n = 0;
      switch(k){
        case 'sleep':
          if (h <= pool && !p.rank && d(100) > (p.race == 'Elf' ? 90 : p.race == 'Half-elf' ? 30 : 0)) {
            pool -= h;
            t.fx.sleep = 6;
          }
          break;
        case 'missile':
          if (!t.fx.shield) n = range(Math.min(5, Math.ceil(l / 2))).reduce((a)=>a + d(4) + 1, 0);
          break;
        case 'shield':
        case 'protect':
        case 'bless':
        case 'resist':
        case 'vest':
        case 'free':
        case 'silence':
          effect(t, k, 6);
          break;
        case 'prayer':
        case 'aura':
          t.fx.protect = 6;
          if (k == 'prayer') t.fx.bless = 6;
          break;
        case 'haste':
          delete t.fx.slow;
          t.fx.haste = 4;
          break;
        case 'slow':
          if (!saveVs(t)) {
            delete t.fx.haste;
            effect(t, 'slow', 4);
          }
          break;
        case 'invis':
          t.fx.hidden = 10;
          break;
        case 'skin':
          t.skin = d(4) + Math.floor(l / 2);
          break;
        case 'mirror':
          t.images = d(4) + Math.floor(l / 3);
          break;
        case 'aid':
          t.fx.bless = 6;
          t.temp = (t.temp || 0) + 8;
          p.hp += 8;
          break;
        case 'dispel':
        case 'dispelC':
          t.fx = {};
          t.skin = t.images = 0;
          clouds = [];
          break;
        case 'heal':
          restore(p, k, l);
          delete t.fx.blind;
          delete t.fx.sick;
          delete t.fx.hold;
          break;
        case 'sight':
          delete t.fx.blind;
          break;
        case 'remove':
          delete t.fx.hold;
          delete t.fx.stun;
          break;
        case 'command':
        case 'hold':
        case 'holdM':
        case 'holdAll':
        case 'web':
        case 'color':
          if ((k == 'holdAll' || k == 'web' || !p.rank) && !saveVs(t, 4, true)) effect(t, k == 'web' ? 'web' : 'hold', k == 'command' ? 2 : 4);
          break;
        case 'spook':
        case 'scare':
        case 'fear':
          if (!p.rank && !saveVs(t, 4, true)) effect(t, 'fear', 4);
          break;
        case 'blind':
        case 'blindC':
          if (!saveVs(t)) t.fx.blind = 6;
          break;
        case 'pwblind':
          if (p.hp <= 100) t.fx.blind = 9;
          break;
        case 'stun':
          if (p.hp <= 90) t.fx.stun = 3;
          break;
        case 'kill':
          if (p.hp <= 60) n = p.hp + 10;
          break;
        case 'harm':
          n = p.hp - d(4);
          break;
        case 'death':
        case 'holy':
          if (h <= 8) n = p.hp + 10;
          else t.fx.stun = 2;
          break;
        case 'evil':
          if (p.rank && !saveVs(t)) n = p.hp + 10;
          break;
        case 'stone':
        case 'slay':
        case 'disintegrate':
        case 'destroy':
        case 'finger':
          n = saveVs(t, k == 'stone' ? 2 : 0) ? k == 'finger' ? roll('2d8') : 0 : p.hp + 10;
          break;
        case 'vamp':
          n = roll(Math.min(6, Math.ceil(l / 2)) + 'd6');
          u.p.hp = Math.min(u.p.maxhp, u.p.hp + n);
          break;
        case 'acid':
          n = roll('2d4');
          t.fx.acid = Math.ceil(l / 3);
          break;
        case 'pebble':
          n = roll(p.rank ? '2d6' : '1d4+1');
          break;
        case 'cause':
        case 'cause2':
        case 'cause3':
          n = roll({
            cause: '1d8',
            cause2: '2d8+1',
            cause3: '3d8+3'
          }[k]);
          break;
        case 'burn':
        case 'fire':
        case 'bolt':
        case 'ice':
        case 'cone':
        case 'delayed':
        case 'flame':
        case 'chain':
        case 'meteor':
          n = k == 'burn' ? d(3) + 2 * l : roll({
            ice: '3d10',
            cone: l + 'd6+' + l,
            delayed: l + 'd6',
            flame: '6d8',
            chain: l + 'd6',
            meteor: '20d6'
          }[k] || Math.min(l, 10) + 'd6');
          if (saveVs(t, 3)) n /= 2;
          if (t.fx.resist && ![
            'bolt',
            'chain'
          ].includes(k)) n /= 2;
          break;
        default:
          restore(p, k, l);
      }
      if (n > 0) hurt(t, n);
    }
  }
  function ai() {
    let u = actor, v = foes(u).sort((a, b)=>dist(a, u) - dist(b, u))[0], tiles = [
      ...reach.values()
    ];
    if (!alive(u)) return next();
    if (u.fx.fear || u.fx.sick) {
      let score = (a)=>u.fx.fear ? Math.min(a.x, a.y, 13 - a.x, 9 - a.y) : -Math.min(...clouds.map((o)=>dist(o, a)));
      if (tiles.length) step(u, tiles.sort((a, b)=>score(a) - score(b))[0]);
      if (edge(u) && u.fx.fear && alive(u)) u.out = true;
      return finishAction();
    }
    if (!v) return next();
    if (u.bad && !u.fx.silence && u.hit != round && los(u, v)) {
      if (u.p.breath && dist(u, v) <= 5 && (!u.breath || round - u.breath >= 4)) {
        u.breath = round;
        cast(u, v, 'burn', Math.ceil(u.p.hd));
        return finishAction();
      }
      let index = u.spells.findIndex((k)=>dist(u, v) <= SPELLS[k].range && footprint(u, v, k).reduce((s, t)=>s + (t.bad ? -1 : 1), 0) > 0);
      if (index >= 0) {
        cast(u, v, u.spells.splice(index, 1)[0], Math.ceil(u.p.hd));
        return finishAction();
      }
    }
    if (!adj(u, v) && !ranged(u, v) && tiles.length) {
      tiles.sort((a, b)=>dist(a, v) - dist(b, v));
      if (dist(tiles[0], v) < dist(u, v)) step(u, tiles[0]);
    }
    let shot = !adj(u, v);
    if (alive(u) && !helpless(u) && (!shot || ranged(u, v))) {
      let n = attacks(u, shot);
      for(let i = 0; i < n && alive(v); i++){
        u.off = derived(u.p).off && i == n - 1 && !shot;
        strike(u, v, shot, 0, i);
      }
    }
    finishAction();
  }
  function finishAction() {
    locked = true;
    mode = null;
    draw();
    hud();
    later(()=>{
      banner = null;
      next();
    });
  }
  function legal(v) {
    let u = actor;
    if (!v || blocked(v.x, v.y)) return false;
    let t = at(v.x, v.y), s = SPELLS[mode.k];
    if (!s) return t && !t.bad && adj(t, u) && !t.p.dead && (mode.k != 'bandage' || t.p.hp <= 0 && !t.stable);
    if ((s.tgt == 'cone' || s.tgt == 'line') && !dist(u, v)) return false;
    if (mode.i != null && item(u.p.inv[mode.i]).type == 'p') return t && !t.bad && adj(t, u) && !t.p.dead;
    if (dist(u, v) > s.range || !los(u, v)) return false;
    return s.tgt == 'enemy' ? alive(t) && t.bad : s.tgt == 'ally' ? t && !t.bad && !t.p.dead : true;
  }
  function choose(k, i) {
    hover = null;
    mode = {
      k,
      i
    };
    let s = SPELLS[k];
    if ([
      'party',
      'self'
    ].includes(s?.tgt) && !(i != null && item(actor.p.inv[i]).type == 'p')) select(actor);
    else update();
  }
  function select(v) {
    if (!active || locked || auto || topDialog() || !v) return;
    let u = actor, t = at(v.x, v.y), p = u.p;
    if (mode) {
      if (!legal(v)) return log('Invalid target or out of range.');
      let { k, i } = mode;
      if (i != null && item(p.inv[i]).type == 'p' && k == 'haste') {
        t.fx.haste = 4;
      } else if (k == 'hands') {
        p.layUsed = true;
        t.p.hp = Math.min(t.p.maxhp, Math.max(0, t.p.hp) + 2 * p.lvl);
      } else if (k == 'bandage') t.stable = true;
      else if (k.startsWith('ward:')) for (let a of team(false)){
        a.ward = k.slice(5);
        a.fx.ward = 8;
      }
      else if (i != null || spendSpell(p, k)) cast(u, t || v, k, i != null ? item(p.inv[i]).lvl || p.lvl : caster(p));
      if (i != null) consume(p, i);
      return finishAction();
    }
    if (t?.bad) {
      let shot = !adj(t, u);
      if (shot && !ranged(u, t)) return log('Move closer, clear your line or ready a missile weapon.');
      if (u.attacks && shot != u.shot) return log('Finish your current attack sequence.');
      u.shot = shot;
      let n = attacks(u, shot);
      u.move = 0;
      reach.clear();
      u.off = !shot && derived(p).off && u.attacks == n - 1;
      strike(u, t, shot);
      if (++u.attacks >= n || !team(true).length) return finishAction();
      update();
      return;
    }
    let a = reach.get(v.x + ',' + v.y);
    if (a) {
      step(u, a);
      if (!alive(u) || helpless(u)) return finishAction();
      update();
    }
  }
  function optionsFor() {
    let u = actor, p = u.p, spells = keys(p.mem).filter((k)=>p.mem[k] && !SPELLS[k].explore), actions = [];
    function add(name, key, fn, off = false) {
      actions.push({
        name,
        key,
        fn,
        off
      });
    }
    if (!u.attacks) {
      if (spells.length) add('Cast', 'c', ()=>dialog('Cast a spell', '', spells.map((k)=>[
            SPELLS[k].name + ' ×' + p.mem[k] + ' · ' + SPELLS[k].desc,
            ()=>choose(k)
          ]).concat([
          [
            'Cancel'
          ]
        ])), u.hit == round || !!u.fx.silence);
      if (p.cls == 'C' || p.cls == 'P' && p.lvl >= 3) add('Turn undead', 't', ()=>{
        let n = roll('2d6'), l = p.lvl - (p.cls == 'P' ? 2 : 0), r = d(20);
        u.turned = true;
        for (let a of foes(u).filter((a)=>a.p.rank).sort((a, b)=>a.p.rank - b.p.rank)){
          if (!n--) break;
          let diff = l - a.p.rank;
          if (diff >= 6) hurt(a, a.p.hp);
          else if (diff >= 4 || r >= 10 - 3 * diff) a.fx.fear = 15;
        }
        log('Turning roll: ' + r);
        finishAction();
      }, u.turned || !foes(u).some((a)=>a.p.rank));
      if (p.cls == 'P') add('Lay hands', 'l', ()=>choose('hands'), p.layUsed);
      if (p.cls == 'T') add('Hide', 'h', ()=>{
        if (d(100) <= skill(p, 3)) u.fx.hidden = 8;
        log(u.fx.hidden ? 'Hidden.' : 'Failed to hide.');
        finishAction();
      }, foes(u).some((v)=>adj(v, u)));
      let items = [];
      p.inv.forEach((id, i)=>{
        let a = item(id);
        if (!a.allow.includes(p.cls)) return;
        if (id.startsWith('wonder')) {
          items.push([
            a.name + ' · random',
            ()=>choose(pick(a.powers), i)
          ]);
          return;
        }
        if (a.ward) items.push([
          a.name,
          ()=>choose('ward:' + a.ward, i)
        ]);
        for (let k of a.powers || [
          a.spell
        ])if (k && !SPELLS[k].explore) items.push([
          a.name + ' · ' + SPELLS[k].name,
          ()=>choose(k, i)
        ]);
      });
      if (items.length) add('Use item', 'u', ()=>dialog('Use item', '', items.concat([
          [
            'Cancel'
          ]
        ])));
      if (units.some((t)=>!t.bad && adj(t, u) && !t.p.dead && t.p.hp <= 0)) add('Bandage', 'b', ()=>choose('bandage'));
      if (edge(u)) add('Flee', 'f', ()=>{
        u.out = true;
        finishAction();
      });
    }
    add('End turn', 'enter', finishAction);
    return actions;
  }
  function toggle() {
    auto = !auto;
    mode = null;
    if (auto && !locked) {
      locked = true;
      later(ai);
    }
    update();
  }
  function cancel() {
    mode = null;
    update();
  }
  function key(k) {
    if (k == 'q') return toggle();
    if (locked || auto) return;
    if (k == 'escape') return cancel();
    if ('wasd'.includes(k) && k.length == 1) {
      let [x, y] = directions['wdsa'.indexOf(k)];
      return select({
        x: actor.x + x,
        y: actor.y + y
      });
    }
    if (!mode) {
      let a = optionsFor().find((a)=>a.key == k);
      if (a && !a.off) a.fn();
    }
  }
  function update() {
    hud();
    mount('cmdbar', (auto ? '' : mode ? btn('Cancel', cancel) : locked ? '' : optionsFor().map((a)=>btn(a.name, a.fn, a.off)).join('')) + btn(auto ? 'Stop Auto' : 'Auto-Battle', toggle, false, 'primary', 'sword'));
    $('cmdhint').textContent = mode ? (SPELLS[mode.k]?.name || 'Action') + ' · Select target · Esc cancels' : actor.fx.silence ? 'Silenced · cannot cast from memory' : actor.hit == round ? 'Hit this round · memory casting interrupted' : actor.p.name + ' · ' + actor.move / 2 + ' movement · blue to move, enemy to attack';
    draw();
  }
  function pickTile(e) {
    let s = Math.min(canvas.clientWidth / 1000, canvas.clientHeight / 570), a = ((e.offsetX - canvas.clientWidth / 2) / s + 72) / 36, b = ((e.offsetY - canvas.clientHeight / 2) / s + 197) / 18;
    let tile = {
      x: Math.round((a + b) / 2),
      y: Math.round((b - a) / 2)
    };
    if (at(tile.x, tile.y)) return tile;
    let sprite = units.find((u)=>alive(u) && u != actor && Math.abs(a - u.x + u.y) < .44 && u.x + u.y > b && u.x + u.y - b < 2.35);
    return sprite ? {
      x: sprite.x,
      y: sprite.y
    } : tile;
  }
  // Paint the immutable ground once. Highlight and sprite passes share the same projection.
  let floorArt;
  const board = range(140).map(i=>({x:i%14,y:Math.floor(i/14)})).sort((a,b)=>a.x+a.y-b.x-b.y);
  function diamond(ctx,a,b,fill,line){
    ctx.beginPath();ctx.moveTo(a-36,b);ctx.lineTo(a,b-18);
    ctx.lineTo(a+36,b);ctx.lineTo(a,b+18);ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=line;ctx.stroke();
  }
  function battlefield(){
    const ctx=surface(1000,570),out=X.map.outdoor||X.map.overland,terrainKey=X.map.overland?cell():null;
    const r=seeded(G.time+G.x*37+G.y), g=ctx.createRadialGradient(500,265,10,500,265,520);
    g.addColorStop(0,out?'#393928':'#3b2e3b');g.addColorStop(1,'#0d0e13');
    ctx.fillStyle=g;ctx.fillRect(0,0,1000,570);
    const base=out?({T:'#3d553c',n:'#756b47','%':'#41605b'})[terrainKey]||'#65733e':
      ({brick:'#815347',mine:'#705845',barrow:'#426161',keep:'#625774',crypt:'#555a71'})[X.map.wall]||'#514d56';
    for(let {x,y} of board){
      let [a,b]=xy(x,y),road=terrainKey&&'=+'.includes(terrainKey)&&Math.abs(y-5)<=1;
      diamond(ctx,a,b+9,'#262330','#0d0d19');
      diamond(ctx,a,b,road?'#a28660':base,'#161321');
      diamond(ctx,a,b,(x+y)%2?'#0002':'#fff1','#0002');
      for(let i=0;i<48;i++){
        let u=r()*30-15,v=r()*30-15;
        ctx.fillStyle=r()<.5?'#100c172f':'#ffeccc20';
        ctx.fillRect(Math.round(a+u-v),Math.round(b+(u+v)/2),r()*4+1,out?r()*3:1);
      }
      if(blocked(x,y)){
        ctx.fillStyle='#09071966';ctx.beginPath();ctx.ellipse(a+7,b,23,9,0,0,7);ctx.fill();
      }
    }
    if(out&&night()){ctx.fillStyle='#0b144875';ctx.fillRect(0,0,1000,570)}
    return ctx.canvas;
  }
  function draw() {
    if (!active || !actor) return;
    c.drawImage(floorArt,0,0);
    const out=X.map.overland||X.map.outdoor,preview=hover&&(!mode||legal(hover));
    for (let pos of board){
      let {x,y}=pos,[a,b]=xy(x,y),key=x+','+y,fill;
      if(!locked&&!auto&&reach?.has(key))fill='#267ccb88';
      if(mode&&legal(pos))fill='#9e6fc08c';
      if(x==actor.x&&y==actor.y)fill='#eba730ac';
      if(clouds.some(o=>dist(o,pos)<=o.r))fill='#94af4cb0';
      if(preview&&(!mode?!dist(hover,pos):inShape(actor,hover,mode.k,pos)))fill='#db783fa8';
      if(fill)diamond(c,a,b,fill,'#9dbed542');
    }
    for(let {x,y} of board){
      let [a, b] = xy(x, y);
      if (blocked(x, y)) {
        if (out) c.drawImage(View3D.figTex('T'), a - 24, b - 65, 48, 72);
        else {
          for(let layer=0;layer<5;layer++){
            const w=layer==0||layer==4?17:13;
            c.fillStyle='#393342';c.fillRect(a-w,b-8*layer-8,2*w,9);
            c.fillStyle=layer==4?'#aa9e85':'#756b64';c.fillRect(a-w,b-8*layer-8,w,8);
            c.fillStyle='#211e2c';c.fillRect(a-w,b-8*layer-1,w*2,1);
          }
          c.fillStyle='#c0ad92';c.fillRect(a-17,b-42,34,4);
        }
      }
      for (let u of units.filter((u)=>u.x == x && u.y == y && !u.out)){
        let p = u.p;
        c.fillStyle = u.bad ? '#c34938' : '#3baff1';
        c.beginPath();
        c.ellipse(a, b, 23, 10, 0, 0, 7);
        c.fill();
        if (!alive(u)) {
          label(c, '†', a, b, 23);
          continue;
        }
        let x0 = a, y0 = b;
        if (animation?.unit == u) {
          let { kind, t, from, to } = animation, scale = kind == 'move' ? t - 1 : kind == 'strike' ? .36 * Math.sin(Math.PI * t) : 0;
          x0 += (to[0] - from[0]) * scale;
          y0 += (to[1] - from[1]) * scale - 5 * Math.sin(Math.PI * t);
        }
        drawFig(c, p, x0, y0, p.size == 'L' ? 54 : 45);
        c.fillStyle = '#281626';
        c.fillRect(a - 19, b - 58, 38, 5);
        c.fillStyle = u.bad ? '#ff7758' : '#8dda79';
        c.fillRect(a - 19, b - 58, 38 * p.hp / p.maxhp, 5);
        if (keys(u.fx).length) label(c, keys(u.fx)[0], a, b - 60, 13);
      }
    }
    if (animation && [
      'shot',
      'spell'
    ].includes(animation.kind)) {
      let { from, to, t, kind } = animation, spell = kind == 'spell';
      c.save();
      c.strokeStyle = spell ? '#dec5ff' : '#ffe896';
      c.shadowBlur = 12;
      c.shadowColor = c.strokeStyle;
      c.lineWidth = spell ? 5 : 3;
      c.beginPath();
      for (let f of [
        Math.max(0, t - .16),
        t
      ])c.lineTo(from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f - 25);
      c.stroke();
      if (spell) {
        c.beginPath();
        c.arc(to[0], to[1] - 20, 24 * t, 0, 7);
        c.stroke();
      }
      c.restore();
    }
    if (banner) {
      let [a, b] = xy(banner.u.x, banner.u.y);
      label(c, banner.s, a, b - 72, 22);
    }
    label(c, 'Round ' + round + ' · ' + actor.p.name, 500, 32, 24);
    let t = hover && at(hover.x, hover.y);
    if (t) label(c, t.p.name + ' · ' + t.p.hp + '/' + t.p.maxhp + ' HP ' + keys(t.fx).join(', '), 500, 553, 18);
  }
  return {
    start,
    key,
    draw,
    get active () {
      return active;
    }
  };
})();
