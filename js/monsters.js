const themes = {
  vermin: 'rat beetle centipede spider snake',
  fungus: 'mold slime spore mushroom',
  beasts: 'wolf bear boar tiger lion',
  bandits: 'bandit archer brigand knight',
  goblinoid: 'kobold goblin orc hobgoblin bugbear',
  swamp: 'lizard frog snake crocodile',
  lycanthrope: 'werewolf wererat wereboar',
  undead: 'skeleton zombie ghoul wight mummy spectre vampire lich',
  menagerie: 'griffin basilisk chimera hydra',
  wizard: 'apprentice witch mage warlock',
  frozen: 'yeti mammoth remorhaz',
  giants: 'ogre troll ettin giant titan',
  demons: 'imp vrock balor marilith',
  dragon: 'drake wyvern dragon',
  elemental: 'sylph salamander elemental',
  underdark: 'drow gargoyle spider beholder',
  devils: 'barbazu erinyes fiend'
};
const sagaMon = 'rat centipede kobold skarrik beetle wolf spider goblin orc skeleton zombie ogre ghoul cultist bandit gnoll redfang malvek packlord bugbear gorrak king wight troll gnashrot giant grull witch vharra gargoyle hellhound bat bear worg archer brigand mage slime snake rust'.split(' ');

function monster(id, name, base, h) {
  let test = (s)=>s.split(' ').includes(base), undead = themes.undead.split(' ').includes(base) || base == 'king', mage = test('witch vharra mage malvek warlock lich apprentice'), large = h >= 5 && !mage, leader = test('skarrik redfang malvek packlord gorrak king grull gnashrot vharra'), tags = [
    base,
    undead ? 'undead' : 'living',
    test('goblin bugbear hobgoblin') ? 'goblin' : test('ogre giant ettin grull') ? 'giantkin' : test('gnashrot troll') ? 'troll' : base
  ], kind = test('rat centipede beetle wolf spider dragon bat snake slime troll') ? base : test('worg hellhound werewolf') ? 'wolf' : test('bear boar tiger lion mammoth') ? 'beast' : test('wyvern drake hydra') ? 'dragon' : test('griffin sylph') ? 'bird' : test('beholder spore') ? 'orb' : test('mold mushroom') ? 'slime' : mage ? 'witch' : 'orc', color = base == 'slime' ? '#63a859' : base == 'dragon' ? '#ca493a' : base == 'wolf' ? '#81778c' : undead ? '#cac6aa' : test('wolf rat beetle spider') ? '#8f6466' : mage ? '#9f58ac' : [
    '#6e8b49',
    '#b14932',
    '#8c7650',
    '#407e76'
  ][Math.ceil(h) % 4];
  let a = MONSTERS[id] = {
    name,
    hd: h,
    hp: h == .5 ? '1d4' : h == .9 ? '1d8-1' : Math.floor(h) + 'd8' + (h % 1 ? '+' + Math.round(h % 1 * 10) : ''),
    ac: Math.max(-9, 8 - Math.floor(h * .86)),
    mv: large ? 10 : 12,
    thac0: Math.max(2, 20 - Math.floor(h)),
    atk: Array(h >= 10 ? 3 : h >= 5 ? 2 : 1).fill(h <= 1 ? '1d3' : h < 4 ? '1d6' : h < 8 ? '1d8' : '2d6'),
    size: large ? 'L' : h <= 1 ? 'S' : 'M',
    ml: undead ? 20 : leader ? 18 : clamp(8 + Math.ceil(h), 7, 17),
    xp: Math.round(20 * h ** 1.9),
    gold: '1d' + Math.ceil(5 * h),
    tags,
    fig: {
      kind,
      color
    },
    leader,
    lore: undead ? 'Restless dead bound to forgotten oaths.' : mage ? 'A student of forbidden stars.' : 'Hunters tell of its tracks near abandoned settlements.',
    rank: undead ? Math.ceil(h) : 0,
    ranged: test('archer grull giant drow') ? '1d8' : null,
    spells: mage ? [
      ...h >= 8 ? [
        'fire',
        'bolt',
        'ice'
      ] : [],
      'missile',
      'sleep',
      ...h >= 4 ? [
        'fire',
        'web'
      ] : []
    ] : [],
    poison: test('snake spider centipede wyvern'),
    drain: test('king wight spectre vampire'),
    paralyze: base == 'ghoul',
    regen: test('troll gnashrot vampire') ? 3 : 0,
    magic: test('gargoyle lich vampire spectre'),
    silver: test('werewolf wererat wereboar king wight'),
    breath: test('dragon hellhound drake'),
    stone: test('basilisk beholder'),
    rust: base == 'rust',
    mr: test('balor fiend drow') ? 35 : 0
  };
  if (leader) a.hp = Math.ceil(h * 8);
  return a;
}
const cap = (s)=>s[0].toUpperCase() + s.slice(1);
sagaMon.forEach((k, i)=>monster(k, {
    rat: 'Giant rat',
    centipede: 'Giant centipede',
    skarrik: 'Skarrik',
    redfang: 'Redfang',
    malvek: 'Malvek the Ashen',
    packlord: 'Bloodmane Packlord',
    gorrak: 'Gorrak Skullsplitter',
    king: 'The Iron King',
    witch: 'Raven witch',
    hellhound: 'Hell hound',
    rust: 'Rust monster'
  }[k] || cap(k), k, [
    .5,
    .5,
    .5,
    2,
    1,
    2,
    1,
    1,
    1,
    1,
    2,
    4.3,
    2,
    1,
    1,
    2,
    2,
    4,
    4,
    3,
    5,
    6,
    4,
    6,
    7,
    8,
    9,
    5,
    9,
    4,
    5,
    .5,
    4,
    3,
    1,
    1,
    3,
    2,
    1,
    5
  ][i]));
const pools = {};
for (let [t, line] of entries(themes))pools[t] = line.split(' ').filter((k)=>MONSTERS[k]);
for(let i = 0; i < 191; i++){
  let t = keys(themes)[i % keys(themes).length], j = Math.floor(i / keys(themes).length), b = themes[t].split(' '), base = b[j % b.length], id = t + j;
  monster(id, [
    'Cave',
    'Marsh',
    'Ash',
    'Dire',
    'Blood',
    'Dusk',
    'Bone',
    'Storm',
    'Elder',
    'Royal',
    'Ancient',
    'Mythic'
  ][j] + ' ' + base, base, 1 + j * 2);
  pools[t].push(id);
}
