const $ = (id)=>document.getElementById(id), esc = (s)=>String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;'), icons = {
  sword: 'M3 3l6 2 11 11-4 4L5 9zM13 21l8-8m-3 5 4 4M4 20l5-5m-6 0 6 6M15 8l6-5-2 6-2 2',
  play: 'M7 4l13 8-13 8z',
  load: 'M3 7V4h7l3 3h8v4M2 10h21l-4 10H5z',
  book: 'M12 7Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 2v13',
  map: 'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6-14v16',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 7 7',
  camp: 'M3 20l10-17m-2 0 10 17H3m5 0 4-7 4 7',
  menu: 'M3 6h18M3 12h18M3 18h18',
  party: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM4 21q0-16 16 0z',
  star: 'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z'
};
let callbacks = {}, serial = 0;

function btn(title, fn, disabled = false, cls = '', icon = '', hint = '') {
  let n = ++serial;
  callbacks[n] = fn;
  return `<button data-f="${n}" class="${cls}" ${disabled ? 'disabled' : ''} title="${esc(hint || title.replace(/<[^>]+>/g, ''))}">${icons[icon] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="${icons[icon]}"/></svg>` : ''}${title}</button>`;
}

function mount(el, html) {
  if (typeof el == 'string') el = $(el);
  el.innerHTML = html;
  for (let b of el.querySelectorAll('[data-f]')){
    let id = b.dataset.f, fn = callbacks[id];
    if (fn) b.onclick = fn;
    delete callbacks[id];
  }
}
const primary = (s, f, off = false)=>btn(s, f, off, 'primary'), row = (...a)=>'<div class="row">' + a.join('') + '</div>', card = (s)=>'<div class="card">' + s + '</div>', options = (a, v)=>a.map((k)=>`<option ${k == v ? 'selected' : ''} value="${esc(k)}">${esc(k)}</option>`).join(''), topDialog = ()=>$('dialogs').lastElementChild;

function modalFocus() {
  let current = topDialog();
  for (let child of $('dialogs').children) child.inert = child !== current;
  for (let screen of ['title','campaign','assembly','game']) $(screen).inert = !!current;
  if (current) current.focus({preventScroll:true});
}

function closeDialog() {
  topDialog()?.remove();
  modalFocus();
}

function dialog(title, html, actions = [], required = false) {
  clearInterval(repeatTimer);
  if (X) X.pending = null;
  let el = document.createElement('div');
  el.className = 'dialog';
  el.tabIndex = -1;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', title);
  el.setAttribute('aria-modal', 'true');
  $('dialogs').append(el);
  el.dismiss = ()=>{
    if (!required && topDialog() === el) closeDialog();
  };
  let buttons = (actions.length ? actions : [
    [
      'Close'
    ]
  ]).map(([name, fn, off], i)=>btn(name, ()=>{
      if (el !== topDialog()) return;
      closeDialog();
      fn?.();
    }, off, i ? '' : 'primary'));
  if (buttons.length > 6) {
    let footer = required ? [] : [
      buttons.pop()
    ];
    html += '<div class="choices">' + buttons.join('') + '</div>';
    buttons = footer;
  }
  mount(el, `<div class="panel"><h2>${title}</h2><div class="body">${html}</div>${buttons.length ? '<div class="actions">' + buttons.join('') + '</div>' : ''}</div>`);
  modalFocus();
  return el;
}

function ask(title, html, choices) {
  return new Promise((resolve)=>dialog(title, html, choices.map((s, i)=>[
        Array.isArray(s) ? s[0] : s,
        ()=>resolve(i),
        Array.isArray(s) && s[1]
      ]), true));
}

function note(title, html) {
  return ask(title, html, [
    'Continue'
  ]);
}

function showScreen(id) {
  for (let k of [
    'title',
    'campaign',
    'assembly',
    'game'
  ])$(k).hidden = k != id;
  $('land').hidden = id == 'game';
  $('dialogs').replaceChildren();
  modalFocus();
  if (id == 'title') landscape();
}

function log(s, cls = '') {
  let a = $('log'), el = document.createElement('div');
  el.className = cls;
  el.textContent = s;
  a.append(el);
  if (a.childElementCount > 250) a.firstChild.remove();
  a.scrollTop = a.scrollHeight;
}

function help() {
  dialog('How to Play', `<h3>Set forth</h3>Choose an adventure, add up to six heroes and begin. For a first journey take all six to Thornwick. Walk north to the fifth street row (y 5), turn east and approach the Elder’s door. Take the north stairs to the brewery. Return to the Hall to report, even if you performed a deed before taking the job.<h3>On foot</h3>W/S or ↑/↓ move; A/D or ←/→ turn; Q/E strafe. Walk forward into a shop, gate or door. Search (F) all four sides for secrets and traps. R camps outside town. ✥ cycles touch pads. P party, 1–6 character, M map, J journal, B bestiary, Esc menu.<h3>On the road</h3>Arrows or WASD move north, west, south, east. Q/E/Z/C for diagonals. Tap the terrain for one step; Enter revisits a site. Roads are fast, rivers need bridges. Camp after ten hours. A ranger helps you avoid surprise.<h3>Battle</h3>Doors block sight. Listen with a thief, then creep up to earn a free round. Click blue ground to move, a foe to strike. Leaving melee risks a free hit. Equip missiles before battle. Lower AC and THAC0 are better. C cast, T turn undead, H hide, U items. Area spells can hurt friends. Esc cancels a target. Space ends a turn; Q automates weapons. Retreat from an edge. Bandage fallen allies before they bleed out at −10.<h3>Recovery</h3>Choose spells on a sheet, then sleep to memorize. Use ready cures before resting. An inn restores powers, a temple raises the dead. Pay 100 gp per level at training when XP is ready. Use Menu in town to carry your company between adventures. Save in three local slots; checkpoints also autosave.`);
}

function status(p) {
  return p.dead ? p.lost ? 'Lost' : 'Dead' : p.hp <= 0 ? 'Unconscious' : p.poison ? 'Poisoned' : p.xp >= xpAt(p) ? 'Ready to train' : '';
}

function readyPips(p) {
  let groups = [];
  for(let l = 1; l <= 9; l++)if (slots(p, l)) {
    let n = entries(p.mem).reduce((a, [id, v])=>a + (SPELLS[id].l == l ? v : 0), 0);
    groups.push(`<span>${l} ${'●'.repeat(n)}${'○'.repeat(Math.max(0, slots(p, l) - n))}</span>`);
  }
  if (p.cls == 'P') groups.push('Hands ' + (p.layUsed ? '○' : '●'));
  if (p.fx.armor) groups.push('Armor ' + p.fx.armor);
  if (p.fx.strength) groups.push('Strength ' + (p.fx.strength - G.time) + 'm');
  if (p.poison) groups.push('Venom ' + Math.max(0, p.poison - G.time) + 'm');
  return '<div class="magic statusline">' + groups.join(' ') + '</div>';
}

function summary(p, full = false) {
  let s = derived(p);
  return row(portrait(p), `<div><b>${esc(p.name)}</b> <span class="${p.hp <= 0 ? 'bad' : 'good'}">${status(p)}</span><br>${p.race} ${classes[p.cls]} · ${p.lvl}<br>HP ${p.hp}/${p.maxhp} · AC ${s.ac}<div class="bar"><div style="width:${100 * clamp(p.hp / p.maxhp, 0, 1)}%"></div></div>${full ? '<small>' + attrs.map((a, i)=>a + ' ' + p.stats[i]).join(' · ') + '</small>' : readyPips(p)}</div>`);
}

function rosterHTML(inn = false) {
  let refreshRoster = ()=>inn ? rosterInn(true) : assembly(), active = party(), wait = G.roster.filter((p)=>!active.includes(p));
  function entry(p, inParty) {
    return card(summary(p, true) + row(inParty ? btn('Remove', ()=>{
      G.party = G.party.filter((id)=>id != p.id);
      refreshRoster();
    }) : btn('Add', ()=>{
      G.party.push(p.id);
      refreshRoster();
    }, active.length >= 6), inParty ? btn('Move up', ()=>{
      moveUp(p);
      refreshRoster();
    }, active[0] == p) : btn('Delete', ()=>dialog('Dismiss ' + esc(p.name) + '?', 'All carried gear will be lost.', [
        [
          'Cancel'
        ],
        [
          'Delete',
          ()=>{
            G.roster.splice(G.roster.indexOf(p), 1);
            refreshRoster();
          }
        ]
      ]), p.inv.some((id)=>item(id).type == 'q'))));
  }
  const fill = wait.length && active.length < 6 ? btn('Fill party', ()=>{
    G.party.push(...wait.slice(0,6-active.length).map(p=>p.id));
    refreshRoster();
  }) : '';
  const empty = '<p>Choose up to six adventurers. The first three able members form the front rank in battle.</p>';
  return `<div class="cols"><div><h3>Waiting roster</h3>${wait.map((p)=>entry(p, false)).join('') || '<small>Everyone has joined the company.</small>'}</div><div><h3>Active party · ${active.length}/6 · ${G.gold} gp</h3>${!active.length?empty:''}${fill}${active.map((p)=>entry(p, true)).join('')}</div></div>`;
}

function moveUp(p) {
  let i = G.party.indexOf(p.id);
  if (i > 0) G.party.splice(i - 1, 0, ...G.party.splice(i, 1));
}

function createHero(done) {
  let race = 'Human', cls = 'F', color = colors[0], name = '', p, align, spec = 'long', foe = 'goblin';
  function draw(reroll = true) {
    if (p) {
      name = $('heroName').value;
      closeDialog();
    }
    if (reroll) p = hero(name, race, cls, color);
    let aligns = [
      'Lawful',
      'Neutral',
      'Chaotic'
    ].flatMap((a)=>[
        'Good',
        'Neutral',
        'Evil'
      ].map((b)=>a == 'Neutral' && b == 'Neutral' ? 'True Neutral' : a + ' ' + b)).filter((a)=>cls == 'P' ? a == 'Lawful Good' : cls == 'R' ? a.endsWith('Good') : cls != 'T' || a != 'Lawful Good');
    if (!aligns.includes(align)) align = aligns[0];
    dialog('Create an Adventurer', row('<input id="heroName" maxlength="20" placeholder="Name" value="' + esc(name) + '">', btn('Suggest', ()=>{
      $('heroName').value = pick({
        Human: [
          'Arden',
          'Mira'
        ],
        Dwarf: [
          'Thrain',
          'Dagna'
        ],
        Elf: [
          'Cael',
          'Aeris'
        ],
        Gnome: [
          'Gimlet',
          'Binna'
        ],
        Halfling: [
          'Tilly',
          'Odo'
        ],
        'Half-elf': [
          'Alyn',
          'Nessa'
        ]
      }[race]);
      $('heroName').oninput();
    })) + `<p>Race <select id="race">${options(keys(races), race)}</select> Class <select id="class">${options([
      ...races[race]
    ].map((c)=>classes[c]), classes[cls])}</select></p>Alignment <select id="align">${options(aligns, align)}</select> ` + (cls == 'F' ? 'Specialization <select id="spec">' + options(specs, spec) + '</select>' : cls == 'R' ? 'Species enemy <select id="foe">' + options(foes, foe) + '</select>' : '') + '<p>' + colors.map((k)=>btn(`<span style="color:${k}">◆</span>`, ()=>{
        color = p.color = k;
        draw(false);
      }, false, k == color ? 'selected' : '', '', k)).join('') + '</p>' + summary(p, true) + btn('Reroll', ()=>draw()), [
      [
        'Recruit',
        ()=>{
          p.name = name.trim().slice(0,20);
          Object.assign(p, {
            align,
            spec,
            foe
          });
          kit(p, true);
          G.roster.push(p);
          G.gold += 10 * roll({
            M: '1d4+1',
            C: '3d6',
            T: '2d6'
          }[cls] || '5d4');
          done();
        },
        !name.trim()
      ],
      [
        'Cancel'
      ]
    ]);
    $('heroName').oninput = ()=>{
      name = $('heroName').value;
      topDialog().querySelector('.primary').disabled = !name.trim();
    };
    $('race').onchange = (e)=>{
      race = e.target.value;
      if (!races[race].includes(cls)) cls = 'F';
      draw();
    };
    $('class').onchange = (e)=>{
      cls = keys(classes).find((k)=>classes[k] == e.target.value);
      draw();
    };
    $('align').onchange = (e)=>align = e.target.value;
    if ($('spec')) $('spec').onchange = (e)=>spec = e.target.value;
    if ($('foe')) $('foe').onchange = (e)=>foe = e.target.value;
  }
  draw();
}

function toggleParty() {
  let a = $('party');
  a.hidden = !a.hidden;
  pref('party', a.hidden ? '0' : '1');
  drawer();
}
let lastParty = '';

function drawer() {
  if ($('party').hidden) return;
  let hash = JSON.stringify(party()) + Combat.active;
  if (lastParty == hash) return;
  lastParty = hash;
  mount('party', row('<h3>Company</h3>', btn('Close', toggleParty)) + party().map((p)=>btn(summary(p), ()=>sheet(p), false, 'card')).join('') + '<small>Rest to recover spells and lay on hands.</small>');
}

function describe(id) {
  let a = item(id);
  return `${a.name} <small>${[
    a.dam ? `${a.dam} / ${a.lg} large` : null,
    a.two ? 'two hands' : '',
    a.ac ? 'AC ' + (a.ac - (a.plus || 0)) : '',
    a.rof ? '×' + a.rof + ' · range ' + a.range * 3 : '',
    a.spell ? SPELLS[a.spell].name : '',
    a.powers?.map((k)=>SPELLS[k].name).join(', '),
    a.slot,
    a.ward ? 'Ward ' + a.ward : '',
    a.bane ? '+6 vs ' + a.bane : '',
    a.disrupt ? 'Undead must save or perish' : '',
    a.slay ? a.slay + ' must save or perish' : '',
    a.save ? 'saves +' + a.save : '',
    a.protect ? 'AC −' + a.protect : '',
    a.bracers ? 'AC ' + a.bracers : '',
    a.double ? 'double level ' + a.double + ' slots' : '',
    a.str ? 'STR ' + a.str : '',
    a.type == 'q' ? 'commission' : ''
  ].filter(Boolean).join(' · ')}</small>`;
}

function sheet(p) {
  let s = derived(p), locked = Combat.active;
  function redraw() {
    let scroll = topDialog().querySelector('.body').scrollTop;
    closeDialog();
    sheet(p);
    topDialog().querySelector('.body').scrollTop = scroll;
    hud();
  }
  function act(n, f, off = false) {
    return btn(n, ()=>{
      let msg = f();
      trimPrep(p);
      redraw();
      if (typeof msg == 'string') dialog(n, msg);
    }, off);
  }
  function target(id, fn) {
    dialog(SPELLS[id]?.name || 'Choose companion', 'Choose a recipient.', party().filter((a)=>SPELLS[id]?.corpse ? a.dead : !a.dead).map((a)=>[
        esc(a.name),
        ()=>{
          fn(a);
          redraw();
        }
      ]).concat([
      [
        'Cancel'
      ]
    ]));
  }
  let raceInfo = {
    Dwarf: 'Stonecraft: trap detection · +1 against goblins and orcs · +4 defense vs giants',
    Gnome: 'Small stature: +4 defense vs giants · +1 against goblins and orcs',
    Elf: '90% sleep resistance · immune to ghoul paralysis · sword and bow training · keen eyes',
    'Half-elf': '30% sleep resistance · keen eyes',
    Halfling: 'Sling and thrown weapon training · stealth',
    Human: 'Open class choice'
  };
  let html = summary(p, true) + readyPips(p) + `<small>${raceInfo[p.race]}</small>` + `<p>${p.align} · XP ${p.xp} / ${p.lvl == 20 ? 'maximum' : xpAt(p)} · THAC0 ${s.thac0} · hit ${s.hit >= 0 ? '+' : ''}${s.hit} · damage ${item(p.eq.melee)?.dam || '1d2'} +${s.dmg} · ${s.apr} attacks · MV ${s.mv}</p>Missile +${s.bow} · CON ${conMod(p)} HP · Force ${s.force}/20 · Saves (poison, wand, stone, breath, spell) ${saveTargets(p).join(' / ')}<p>${({
    F: 'Specialist: ' + item(p.spec || 'long').name + (item(p.eq.melee)?.base == p.spec ? ' · +1 hit, +2 damage, +½ attack' : ' · inactive'),
    P: 'Lay on hands: ' + 2 * p.lvl + ' HP',
    R: 'Foe: ' + p.foe + ' · off hand ' + (s.off ? 'active' : 'inactive'),
    T: [
      'Locks',
      'Traps',
      'Silent',
      'Hide',
      'Listen'
    ].map((k, i)=>k + ' ' + skill(p, i) + '%').join(' · '),
    C: 'Turn undead · priest level ' + p.lvl,
    M: 'Spellbook · ' + p.book.length + ' spells'
  })[p.cls]} ${p.strx ? 'STR 18/' + pad2(p.strx % 100) : ''} ${keys(p.fx).join(' ')}</p>`;
  if (!locked) {
    html += act('Move up', ()=>moveUp(p), G.party[0] == p.id);
    if (p.cls == 'P') html += btn('Lay on hands', ()=>target('hands', (a)=>{
        a.hp = Math.min(a.maxhp, Math.max(0, a.hp) + 2 * p.lvl);
        p.layUsed = true;
      }), p.layUsed || !able(p));
  }
  html += '<div class="cols"><div><h3>Equipped</h3>' + entries(p.eq).map(([slot, id])=>card(describe(id) + (locked ? '' : act('Remove', ()=>{
      p.inv.push(id);
      delete p.eq[slot];
    })))).join('') + '</div><div><h3>Pack</h3>' + p.inv.map((id, i)=>{
    let a = item(id), remove = ()=>p.inv.splice(i, 1), buttons = [];
    if (locked) return card(describe(id));
    if (a.slot) buttons.push(act('Equip', ()=>equip(p, id), !a.allow.includes(p.cls) || a.slot == 'shield' && item(p.eq.melee)?.two));
    if (a.type == 'k') buttons.push(act('Study', ()=>{
      p.stats[a.stat]++;
      remove();
    }, p.stats[a.stat] >= 18));
    if (p.cls == 'M' && a.type == 'x' && SPELLS[a.spell]?.c == 'M') buttons.push(act('Learn', ()=>{
      remove();
      if (d(20) <= p.stats[3]) {
        p.book.push(a.spell);
        return SPELLS[a.spell].name + ' added to the spellbook.';
      }
      return 'Failed. The writing fades.';
    }, p.book.includes(a.spell)));
    for (let k of a.powers || [
      a.spell
    ])if (SPELLS[k]?.camp && a.allow.includes(p.cls)) buttons.push(btn('Use ' + SPELLS[k].name, ()=>target(k, (b)=>{
        restore(b, k, a.lvl || caster(p));
        consume(p, i);
      }), !able(p)));
    buttons.push(btn('Give', ()=>dialog('Give to', '', party().filter((x)=>x != p).map((x)=>[
          esc(x.name),
          ()=>{
            remove();
            x.inv.push(id);
            redraw();
          }
        ]).concat([
        [
          'Cancel'
        ]
      ]))));
    if (a.type != 'q') buttons.push(act('Drop', ()=>{
      remove();
      pile().push(id);
      render();
    }));
    return card(describe(id) + (locked ? '' : row(...buttons)));
  }).join('') + '</div></div>';
  if (!locked && ground().length) html += '<h3>On the ground</h3>' + ground().map((id, i)=>card(describe(id) + act('Take', ()=>{
      p.inv.push(...pile().splice(i, 1));
      cleanPile();
      render();
    }))).join('');
  for(let l = 1; l <= 9; l++)if (slots(p, l)) {
    html += `<h3>Level ${l} · prepared ${used(p, l)}/${slots(p, l)} for next rest</h3>` + known(p).filter((k)=>SPELLS[k].l == l).map((k)=>{
      let a = SPELLS[k], n = p.prep[k] || 0;
      return card(row(`<div><b>${a.name}</b> · ${p.mem[k] || 0} ready<br><small>${a.desc}</small></div>`, locked ? '' : act('−', ()=>p.prep[k]--, !n) + ` ${n} ` + act('+', ()=>p.prep[k] = n + 1, used(p, l) >= slots(p, l)) + (a.camp ? btn('Cast', ()=>target(k, (b)=>{
          if (spendSpell(p, k)) restore(b, k, caster(p));
        }), !p.mem[k] || !able(p)) : '')));
    }).join('');
  }
  dialog(esc(p.name), html);
}

function consume(p, i) {
  let id = p.inv[i], a = item(id);
  if (a.charges > 1) p.inv[i] = id.split('#')[0] + '#' + (a.charges - 1);
  else p.inv.splice(i, 1);
}

function spendSpell(p, k) {
  p.mem[k]--;
  if (p.cls == 'C' && d(100) <= (13 - p.stats[4]) * 5) {
    log('Prayer failed.', 'bad');
    return false;
  }
  return true;
}

function shop(name, kind = 'Shop', p = party()[0], sell = false) {
  function again(b = p, s = sell) {
    let v = topDialog().querySelector('.body').scrollTop;
    closeDialog();
    shop(name, kind, b, s);
    topDialog().querySelector('.body').scrollTop = v;
    hud();
  }
  let stock = sell ? p.inv : SHOPS[mod().tier].filter((id)=>kind == 'General' || kind == 'Shop' == !!item(id).slot);
  dialog(name, '<div class="shophead">' + row(...party().map((a)=>btn(esc(a.name.split(' ')[0]), ()=>again(a), false, p == a ? 'selected' : ''))) + row('<h3>' + G.gold + ' gp</h3>', btn('Buy', ()=>again(p, false), !sell), btn('Sell pack', ()=>again(p, true), sell)) + '</div>' + stock.map((id, i)=>{
    let a = item(id), price = sell && a.type != 'v' ? Math.floor(a.price / 2) : a.price, use = a.allow.includes(p.cls);
    if (sell && a.type == 'q') return '';
    return card(row('<div>' + describe(id) + (use ? '' : ' · unusable') + '</div>', btn((sell ? 'Sell ' : 'Buy ') + price + ' gp', ()=>{
      if (sell) {
        p.inv.splice(i, 1);
        G.gold += price;
      } else if (G.gold >= price) {
        p.inv.push(id);
        G.gold -= price;
        if (!p.eq[a.slot] || a.slot == 'ring' && !p.eq.ring2) equip(p, id);
      }
      again();
    }, !sell && G.gold < price)));
  }).join(''));
}

function rosterInn(replace = false) {
  if (replace) closeDialog();
  dialog('Company at the inn', rosterHTML(true) + btn('Create hero', ()=>createHero(()=>rosterInn(true))), [
    [
      'Done',
      ()=>{
        hud();
        render();
      },
      !living().length
    ]
  ], true);
}

function service({ service: k, name }) {
  let repeat = ()=>{
    closeDialog();
    hud();
    service({
      service: k,
      name
    });
  };
  if (k == 'Hall') return hall(name);
  if (k == 'Shop' || k == 'Apothecary') return shop(name, keys(X.map.locs).length < 7 ? 'General' : k);
  if (k == 'Inn') return dialog(name, 'A night costs ' + party().length + ' gp. Wake at seven with spells renewed.', [
    [
      'Rest',
      ()=>rest(true),
      G.gold < party().length
    ],
    [
      'Until healed',
      ()=>rest(true, true),
      G.gold < party().length
    ],
    [
      'Roster',
      ()=>rosterInn()
    ],
    [
      'Save',
      ()=>slotsMenu(true)
    ],
    [
      'Leave'
    ]
  ]);
  if (k == 'Tavern') return dialog(name, 'Two gold for a round and the latest news.', [
    [
      'Buy round',
      ()=>{
        G.gold -= 2;
        rumor();
        hud();
      },
      G.gold < 2
    ],
    [
      'Leave'
    ]
  ]);
  dialog(name, party().map((p)=>{
    let actions = [];
    if (k == 'Train') {
      let cost = 100 * p.lvl;
      actions.push(btn('Train · ' + cost + ' gp', ()=>{
        G.gold -= cost;
        level(p, false);
        if (p.cls == 'M' && learnable(p).length) dialog('Choose a spell', '', learnable(p).map((i)=>[
            SPELLS[i].name,
            ()=>{
              p.book.push(i);
              refresh(p, true);
              repeat();
            }
          ]), true);
        else repeat();
      }, p.dead || p.xp < xpAt(p) || G.gold < cost));
    } else for (let [s, c] of p.dead ? p.lost ? [] : [
      [
        'raise',
        400
      ]
    ] : [
      ...p.hp < p.maxhp ? [
        [
          'cure',
          20
        ],
        [
          'serious',
          60
        ]
      ] : [],
      ...p.poison ? [
        [
          'neutral',
          80
        ]
      ] : []
    ])actions.push(btn(SPELLS[s].name + ' · ' + c, ()=>{
      G.gold -= c;
      restore(p, s);
      repeat();
    }, G.gold < c));
    return card(summary(p) + row(...actions));
  }).join(''));
}
