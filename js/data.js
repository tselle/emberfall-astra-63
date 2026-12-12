const ITEMS = {}, SPELLS = {}, MONSTERS = {}, MAPS = {}, QUESTS = {}, SHOPS = {}, MODULES = {}, CAMPAIGNS = [];

function item(id) {
  if (!id) return null;
  if (id.startsWith('scroll:')) {
    let spell = id.slice(7), s = SPELLS[spell];
    return {
      name: 'Scroll of ' + s.name,
      type: 'x',
      spell,
      price: 50 * s.l,
      allow: s.c == 'M' ? 'M' : 'CP'
    };
  }
  let [k, n] = id.split('#'), a = ITEMS[k];
  return n ? {
    ...a,
    name: a.name + ' · ' + n + ' charges',
    charges: +n
  } : a;
}

function addItem(id, name, type, price, fields = {}) {
  ITEMS[id] = {
    name,
    type,
    price,
    allow: 'FPRMCT',
    base: id,
    tier: 1,
    ...fields
  };
}
for (let [k, name, dam, lg, cost, allow = 'FPRT', extra = {}] of [
  [
    'long',
    'Long sword',
    '1d8',
    '1d12',
    15
  ],
  [
    'short',
    'Short sword',
    '1d6',
    '1d8',
    10
  ],
  [
    'broad',
    'Broad sword',
    '2d4',
    '1d6+1',
    10
  ],
  [
    'great',
    'Great sword',
    '1d10',
    '3d6',
    50,
    'FPR',
    {
      two: true
    }
  ],
  [
    'axe',
    'Battle axe',
    '1d8',
    '1d8',
    5,
    'FPR'
  ],
  [
    'mace',
    'Mace',
    '1d6+1',
    '1d6',
    8,
    'FPRC',
    {
      blunt: true
    }
  ],
  [
    'staff',
    'Quarterstaff',
    '1d6',
    '1d6',
    1,
    'FPRMCT',
    {
      blunt: true,
      two: true
    }
  ],
  [
    'dagger',
    'Dagger',
    '1d4',
    '1d3',
    2,
    'FPRMT'
  ],
  [
    'hammer',
    'War hammer',
    '1d4+1',
    '1d4',
    2,
    'FPRC',
    {
      blunt: true
    }
  ],
  [
    'bow',
    'Long bow',
    '1d6',
    '1d6',
    45,
    'FPRT',
    {
      rof: 2,
      range: 7
    }
  ],
  [
    'sling',
    'Sling',
    '1d4+1',
    '1d6',
    1,
    'FPRMCT',
    {
      rof: 1,
      range: 4,
      blunt: true
    }
  ],
  [
    'darts',
    'Darts',
    '1d3',
    '1d2',
    1,
    'FPRMT',
    {
      rof: 3,
      range: 2
    }
  ]
])addItem(k, name, extra.rof ? 'r' : 'w', cost, {
  dam,
  lg,
  allow,
  slot: extra.rof ? 'missile' : 'melee',
  speed: cost > 10 ? 5 : 3,
  ...extra
});
for (let [id, name, ac, cost] of [
  [
    'leather',
    'Leather',
    8,
    5
  ],
  [
    'studded',
    'Studded leather',
    7,
    15
  ],
  [
    'chain',
    'Chain mail',
    5,
    75
  ],
  [
    'plate',
    'Plate mail',
    3,
    400
  ],
  [
    'scale',
    'Scale mail',
    6,
    50
  ],
  [
    'full',
    'Full plate',
    1,
    2000
  ]
])addItem(id, name, 'a', cost, {
  ac,
  slot: 'armor',
  light: ac >= 7,
  allow: ac >= 7 ? 'FPRCT' : 'FPRC'
});
addItem('shield', 'Shield', 's', 10, {
  slot: 'shield',
  allow: 'FPRC'
});
const pregen = [
  [
    'Aldric Thorne',
    'Human',
    'F',
    [
      17,
      14,
      16,
      10,
      12,
      13
    ],
    'long chain shield'
  ],
  [
    'Seraphine Vale',
    'Human',
    'P',
    [
      16,
      15,
      15,
      12,
      15,
      18
    ],
    'broad chain shield'
  ],
  [
    'Borin Stonehand',
    'Dwarf',
    'C',
    [
      15,
      12,
      17,
      10,
      17,
      9
    ],
    'mace sling chain shield'
  ],
  [
    'Lyra Windwhisper',
    'Half-elf',
    'R',
    [
      16,
      17,
      15,
      12,
      15,
      13
    ],
    'long studded bow'
  ],
  [
    'Pip Quickfinger',
    'Halfling',
    'T',
    [
      12,
      19,
      14,
      14,
      12,
      14
    ],
    'short leather sling'
  ],
  [
    'Elowen Starfall',
    'Elf',
    'M',
    [
      9,
      16,
      13,
      18,
      14,
      13
    ],
    'staff darts'
  ]
];
const spellRows = {
  M: [
    `missile Magic Missile|sleep Sleep|burn Burning Hands|armor Armor|shield Shield|color Color Spray|spook Spook`,
    `stink Stinking Cloud|mirror Mirror Image|strength Strength|knock Knock|web Web|acid Acid Arrow|invis Invisibility|blind Blindness|scare Scare`,
    `fire Fireball|bolt Lightning Bolt|haste Haste|holdM Hold Person|slow Slow|dispel Dispel Magic|vamp Vampiric Touch`,
    `ice Ice Storm|skin Stoneskin|fear Fear`,
    `cone Cone of Cold|holdAll Hold Monster|cloud Cloudkill`,
    `chain Chain Lightning|disintegrate Disintegrate|stone Flesh to Stone|death Death Spell`,
    `delayed Delayed Blast Fireball|finger Finger of Death|stun Power Word Stun`,
    `inferno Incendiary Cloud|pwblind Power Word Blind`,
    `meteor Meteor Swarm|kill Power Word Kill`
  ],
  C: [
    `cure Cure Light Wounds|bless Bless|protect Protection From Evil|command Command|cause Cause Light Wounds|pebble Magical Stone`,
    `hold Hold Person|aid Aid|slowP Slow Poison|silence Silence 15′ Radius|resist Resist Fire/Cold`,
    `prayer Prayer|dispelC Dispel Magic|remove Remove Paralysis|vest Magical Vestment|blindC Cause Blindness|sight Cure Blindness`,
    `serious Cure Serious Wounds|neutral Neutralize Poison|cause2 Cause Serious Wounds|free Free Action|aura Protection From Evil 10′ Radius`,
    `critical Cure Critical Wounds|flame Flame Strike|cause3 Cause Critical Wounds|slay Slay Living|evil Dispel Evil|raise Raise Dead`,
    `heal Heal|blade Blade Barrier|harm Harm`,
    `holy Holy Word|destroy Destruction|resurrect Resurrection`
  ]
};
const heals = {
  cure: '1d8',
  serious: '2d8+1',
  critical: '3d8+3',
  heal: 999
}, radii = {
  sleep: 2,
  stink: 2,
  fire: 2.3,
  web: 2,
  ice: 2,
  cloud: 2,
  death: 2,
  delayed: 2.3,
  inferno: 2,
  meteor: 3,
  silence: 1.5,
  blade: 2,
  slow: 2,
  scare: 2,
  dispel: 2,
  dispelC: 2
};
for (let [c, rows] of entries(spellRows))rows.forEach((row, j)=>row.split('|').forEach((v)=>{
    let [id, ...words] = v.split(' '), has = (s)=>s.split(' ').includes(id), camp = !!heals[id] || has('armor strength slowP neutral raise resurrect'), explore = has('knock raise resurrect'), tgt = explore ? 'explore' : has('shield mirror skin') ? 'self' : has('bless prayer aura haste holy') ? 'party' : has('burn color fear cone') ? 'cone' : id == 'bolt' ? 'line' : radii[id] ? 'area' : camp || has('invis protect aid resist remove vest sight free') ? 'ally' : 'enemy', range = tgt == 'ally' || has('cause cause2 cause3 vamp harm slay destroy') ? 1.5 : tgt == 'cone' ? 5 : 12;
    SPELLS[id] = {
      name: words.join(' '),
      l: j + 1,
      c,
      tgt,
      range,
      r: radii[id],
      camp,
      explore,
      corpse: has('raise resurrect'),
      desc: heals[id] ? 'Restore ' + (id == 'heal' ? 'nearly all' : heals[id]) + ' HP' : tgt + (radii[id] ? ' · radius ' + radii[id] : '') + ' · ' + (range == 1.5 ? 'touch' : range + ' squares')
    };
  }));
const spellText = {
  missile: '1d4+1 per missile, up to five. Shield negates.',
  sleep: 'Sleep 2d4 HD, weakest first. Damage wakes victims.',
  burn: 'Fire: 1d3 + 2 per level.',
  armor: 'AC 6 until 8 + level damage taken.',
  shield: 'Improve defense by 4 and block magic missiles.',
  color: 'Daze living creatures in a cone.',
  spook: 'Send a living foe fleeing.',
  stink: 'Lingering fumes force victims out.',
  mirror: 'Create decoys to intercept blows.',
  strength: 'Raise STR by 3 for one hour per level.',
  knock: 'Use at a locked door.',
  web: 'Immobilize creatures for four rounds.',
  acid: '2d4 acid plus ongoing damage.',
  invis: 'Conceal until attacking or casting.',
  blind: 'Impair attacks and defense.',
  scare: 'Frighten a group of living creatures.',
  fire: 'Fire: 1d6 per level up to 10d6. Hurts allies.',
  bolt: 'Lightning: up to 10d6 until obstructed.',
  haste: 'Double attacks and movement; counters Slow.',
  holdM: 'Paralyze a person.',
  slow: 'Halve movement and counter Haste.',
  dispel: 'End combat enchantments and clouds.',
  vamp: 'Steal up to 6d6 HP.',
  ice: '3d10 cold damage.',
  skin: 'Negate 1d4 + half level blows.',
  fear: 'Drive creatures away.',
  cone: '1d6+1 cold per level.',
  holdAll: 'Paralyze a monster.',
  cloud: 'Lingering poison; lethal to weak creatures.',
  chain: 'Arc to four nearby enemies.',
  disintegrate: 'Destroy on a failed death save.',
  stone: 'Petrify on a failed save.',
  death: 'Destroy creatures of 8 HD or less.',
  delayed: 'Fire: 1d6 per level.',
  finger: 'Death or 2d8 damage.',
  stun: 'Stun foes with up to 90 HP.',
  inferno: 'Lingering fire, 3d6 each round.',
  pwblind: 'Blind a foe with up to 100 HP.',
  meteor: '20d6 fire damage. Hurts allies.',
  kill: 'Kill a foe with up to 60 HP.',
  bless: 'Improve attack rolls by 1.',
  protect: 'Improve defense and saves by 2.',
  command: 'Deny a foe its next action.',
  cause: 'Inflict 1d8 damage.',
  pebble: '1d4+1 damage or 2d6 against undead.',
  hold: 'Paralyze a person.',
  aid: '8 temporary HP and Bless.',
  slowP: 'Delay poison one hour per level.',
  silence: 'Prevent casting from memory.',
  resist: 'Halve fire and cold damage.',
  prayer: 'Grant Bless and protection to the party.',
  dispelC: 'End combat enchantments and clouds.',
  remove: 'Break hold and stun.',
  vest: 'Improve defense by 3.',
  blindC: 'Impair attacks and defense.',
  sight: 'Remove blindness.',
  neutral: 'Remove poison.',
  cause2: 'Inflict 2d8+1 damage.',
  free: 'Protect against slow, web and hold.',
  aura: 'Party defense and saves improve by 2.',
  flame: '6d8 fire damage.',
  cause3: 'Inflict 3d8+3 damage.',
  slay: 'Kill on a failed save.',
  evil: 'Destroy undead on a failed save.',
  raise: 'Return at 1 HP and lose 1 CON. Survival check.',
  blade: 'Lingering blades inflict 4d8 per round.',
  harm: 'Reduce to 1d4 HP.',
  holy: 'Destroy weak foes and stun stronger ones.',
  destroy: 'Kill on a failed save.',
  resurrect: 'Restore even a lost companion at full HP.'
};
for (let [k, s] of entries(spellText))SPELLS[k].desc = s + ' · ' + SPELLS[k].desc;

function restore(p, id, l = 1) {
  if (heals[id]) {
    p.hp = Math.min(p.maxhp, Math.max(0, p.hp) + (id == 'heal' ? Math.max(1, p.maxhp - p.hp - d(4)) : roll(heals[id])));
    if (id == 'heal') p.poison = 0;
  }
  if (id == 'neutral') p.poison = 0;
  if (id == 'slowP' && p.poison) p.poison += 60 * l;
  if (id == 'armor') p.fx.armor = 8 + l;
  if (id == 'strength') p.fx.strength = G.time + 60 * l;
  if (id == 'resurrect' || id == 'raise') {
    if (id == 'raise' && (p.lost || d(100) > Math.min(99, 25 + p.stats[2] * 5))) {
      p.lost = true;
      return false;
    }
    p.dead = p.lost = false;
    p.hp = id == 'raise' ? 1 : p.maxhp;
    p.poison = 0;
    if (id == 'raise') p.stats[2]--;
  }
  return true;
}
