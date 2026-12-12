// Optional offline registry and rules checks. Run with node verify.mjs.
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const source = [
  'rules',
  'data',
  'modules',
  'monsters',
  'wilds',
  'treasure',
  'adventures'
].map((k)=>fs.readFileSync('js/' + k + '.js', 'utf8')).join('\n');

function build() {
  return vm.runInNewContext(source + `\n;({MAPS,MODULES,MONSTERS,ITEMS,SPELLS,QUESTS,SHOPS,keys,vals,entries,item,hero,derived,saveTargets,seeded,range,pregen,refresh,level,slots,party:()=>[],Treasure,roll})`);
}
const world = build(), { MAPS, MODULES, MONSTERS, ITEMS, SPELLS, QUESTS, SHOPS, keys, vals, entries, item, hero, derived, saveTargets, seeded, range, pregen, refresh, level, slots, Treasure, roll } = world;
assert.equal(JSON.stringify(world), JSON.stringify(build()));
assert.deepEqual([
  MODULES,
  MAPS,
  QUESTS,
  MONSTERS,
  ITEMS,
  SPELLS
].map((x)=>keys(x).length), [
  54,
  222,
  168,
  331,
  315,
  74
]);
let checked = new Set(), deeds = [], items = [];
for (let m of vals(MODULES)){
  assert(m.pool.length && MAPS[m.hub].safe);
  assert(!m.next || MODULES[m.next]);
  assert.equal(m.maps.length, new Set(m.maps).size);
  for (let mid of m.pool)assert(MONSTERS[mid]);
  for (let id of m.maps){
    assert(!checked.has(id));
    checked.add(id);
    let a = MAPS[id], w = a.grid[0].length;
    assert(a.grid.every((r)=>r.length == w));
    let q = [
      a.start
    ], reached = new Set();
    function valid(x, y) {
      let k = a.grid[y]?.[x];
      return k && !(a.overland ? '~^' : '#BH123456789TFG').includes(k);
    }
    while(q.length){
      let { x, y } = q.shift();
      if (!valid(x, y) || reached.has(x + ',' + y)) continue;
      reached.add(x + ',' + y);
      for(let i = -1; i <= 1; i++)for(let j = -1; j <= 1; j++)if (!i || !j || a.overland) q.push({
        x: x + i,
        y: y + j
      });
    }
    assert(reached.size, id);
    function access(k, adj = false) {
      let y = a.grid.findIndex((r)=>r.includes(k)), x = a.grid[y]?.indexOf(k);
      assert(reached.has(x + ',' + y) || adj && [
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
        ],
        [
          0,
          -1
        ]
      ].some(([i, j])=>reached.has(x + i + ',' + (y + j))), id + ' ' + k + ' ' + x + ',' + y);
    }
    for (let [k, s] of entries(a.sites || {})){
      access(k);
      assert.equal(a.grid[s.y][s.x], k);
      if (s.enter) assert(MAPS[s.enter]);
      if (s.fight) assert(MONSTERS[s.fight.mons[0][0]]);
    }
    for (let k of keys(a.locs || {}))access(k, true);
    for (let [k, st] of entries(a.stairs || {})){
      access(k);
      let dst = MAPS[st.map];
      assert(dst);
      if (st.site) assert(dst.sites[st.site]);
      else assert(!'#HBG'.includes(dst.grid[st.y][st.x]));
    }
    for (let [k, e] of entries(a.ev || {})){
      access(k);
      for (let [id] of e.mons || [])assert(MONSTERS[id]);
      if (e.quest) deeds.push(e.quest);
      items.push(...e.items || []);
    }
    if (!a.safe && !a.overland) {
      assert(keys(a.traps).length);
      assert(a.grid.join('').includes('S'));
    }
  }
}
for (let [id, q] of entries(QUESTS)){
  assert(deeds.includes(id), id);
  assert(!q.needItem || items.includes(q.needItem));
}
for (let i of [
  ...items,
  ...vals(SHOPS).flat()
])assert(item(i), i);
for (let a of vals(ITEMS))for (let s of a.powers || [
  a.spell
])if (s) assert(SPELLS[s]);
let p = hero('Aldric', 'Human', 'F', 'red', pregen[0][3]);
p.eq = {
  armor: 'chain',
  melee: 'long',
  shield: 'shield'
};
p.spec = 'long';
let s = derived(p);
assert.deepEqual([
  p.hp,
  s.ac,
  s.thac0,
  s.hit,
  s.apr,
  s.mv
], [
  12,
  4,
  20,
  2,
  1.5,
  12
]);
assert.deepEqual([
  ...saveTargets(p)
], [
  14,
  16,
  15,
  17,
  17
]);
assert.equal(roll('2d6-1', ()=>0), 1);
assert.equal(roll('2d6+1', ()=>.999), 13);
assert.equal(JSON.stringify(Treasure.roll(seeded(74), 18, 'boss')), JSON.stringify(Treasure.roll(seeded(74), 18, 'boss')));
assert.equal(new Set(vals(MODULES).map(m=>m.name)).size,54);
assert.equal(vals(MODULES).filter(m=>m.maps.length===7).length,5);
assert.equal(vals(MODULES).filter(m=>m.generated).reduce((n,m)=>n+m.maps.length-2,0),105);
assert.equal(MODULES.adv1_1.name,'Othys the Many-Legged');
assert.equal(MODULES.adv5_10.name,'The Crypt of Zuloon');
assert.equal(vals(SPELLS).filter(s=>s.c=='M').length,40);
assert.equal(vals(SPELLS).filter(s=>s.c=='C').length,34);

// Load every classic script in sequence, with only browser startup hooks stubbed.
const data=new Map();
const ctx=vm.createContext({assert,console,matchMedia:()=>({matches:false}),
  window:{addEventListener(){}},document:{addEventListener(){}},
  localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});
for(const [,path] of fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
  vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
}
vm.runInContext(`
  assembly=()=>{};hud=()=>{};log=()=>{};dialog=()=>{};begin=()=>{};
  assert(lineClear(0,0,3,0,(x,y)=>x===0||x===3));
  assert(!lineClear(0,0,3,0,(x,y)=>x===2));
  assert(!lineClear(0,0,1,1,(x,y)=>x+y===1));
  for(let m of vals(MODULES)){
    newCompany(m.id);assert.equal(G.party.length,0);
    G.party=G.roster.map(p=>p.id);X={map:MAPS[G.map]};
    for(let p of party()){
      assert.equal(p.lvl,m.lvl);assert(able(p));
      for(let k of [...p.inv,...vals(p.eq)])assert(item(k));
      for(let l=1;l<=9;l++)assert(used(p,l)<=slots(p,l));
      for(let k of keys(p.mem))assert(known(p).includes(k));
    }
    assert.equal(G.gold,m.gold);
    // Simulate pre-commission discoveries and hand-ins, independent of event order.
    const work=[...m.side,...m.quests];
    for(let k of work)deed(k);
    hall('Hall');
    for(let k of work){
      let q=QUESTS[k];
      if(q.needItem){assert(!ready(k));party()[2].inv.push(q.needItem)}
    }
    for(let k of m.quests)hall('Hall');
    assert.equal(G.won,true,m.id);
    assert(work.every(k=>G.quests[k]=='done'),m.id);
    assert(work.every(k=>!QUESTS[k].needItem||!hasItem(QUESTS[k].needItem)),m.id);
    let settlement=m.gold+work.reduce((sum,k)=>sum+QUESTS[k].gold,0);
    hall('Hall');assert.equal(G.gold,settlement,m.id);assert.equal(G.done.length,1);
  }
  newCompany('thornwick');G.party=G.roster.map(p=>p.id);X={map:MAPS[G.map]};
  assert.equal(cost('.'),30);assert.equal(cost('='),15);assert.equal(cost('.',true),42);
  G.march=600;assert.equal(cost('.'),45);
  assert.equal(G.x,9);assert.equal(G.y,13);assert.equal(G.dir,0);assert.equal(G.time,480);
  let mage=party()[5];mage.prep={sleep:1};assert.equal(mage.mem.missile,1);
  refresh(mage);assert.equal(mage.mem.sleep,1);assert(!mage.mem.missile);
  mage.inv.push('wand#5');consume(mage,0);assert.equal(mage.inv[0],'wand#4');
  pile().push(mage.inv.pop());save('1');let saved=readSlot('1');assert.equal(saved.ground.thornwick['9,13'][0],'wand#4');
  deed('thorn_kobolds');hall('Hall');assert.equal(G.quests.thorn_kobolds,'active');
  hall('Hall');assert(G.won);assert.equal(G.gold,190);assert.equal(party()[0].xp,220);
  hall('Hall');assert.equal(G.gold,190);assert.equal(qXP(QUESTS.redfang),190);
  travel('coldharrow');assert.equal(G.time,14*1440+480);assert(party().every(p=>p.lvl>=3));
  travel('thornwick');assert(G.won);assert.equal(ground()[0],'wand#4');
  newCompany('ravenmoor',saved);assert.equal(G.map,'rav_fort');assert.equal(G.journal.length,0);
  assert.equal(keys(G.ground).length,0);assert.equal(readSlot('1').map,'thornwick');
  localStorage.setItem('emberfall.save.2','{');assert.equal(readSlot('2'),null);
`,ctx);
console.log('Checked',checked.size,'maps,',deeds.length,'deeds, deterministic registries, kits, rules, spell preparation, travel and saves.');
