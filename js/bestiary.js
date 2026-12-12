function sight(id) {
  return G.bestiary[id] ??= {
    seen: G.time,
    fought: 0,
    slain: 0
  };
}

function encounterCards(mons) {
  return mons.map(([id, n])=>{
    let m = MONSTERS[id], fresh = !G.bestiary[id];
    sight(id);
    return card(row(portrait(m), `<div><b>${n} × ${m.name}</b> ${fresh ? ' · New' : ''}<br>${m.lore}</div>`));
  }).join('');
}

function bestiary() {
  dialog('Bestiary · ' + keys(G.bestiary).length + ' / ' + keys(MONSTERS).length, '<div class="cards">' + (entries(G.bestiary).map(([k, b])=>{
    let m = MONSTERS[k];
    return card(row(portrait(m), `<div><h3>${m.name}</h3>${m.size} · ${m.tags[0]} · Day ${1 + Math.floor(b.seen / 1440)}</div>`) + m.lore + (b.fought ? `<p>HD ${m.hd} · AC ${m.ac} · THAC0 ${m.thac0} · MV ${m.mv} · ML ${m.ml}<br>Attacks ${m.atk.join(', ')} · XP ${m.xp}<br>${[
      'poison',
      'drain',
      'paralyze',
      'regen',
      'magic',
      'silver',
      'breath',
      'stone',
      'rust',
      'mr'
    ].filter((i)=>m[i]).join(' · ')}<br>Fought ${b.fought} · Slain ${b.slain}</p>` : ''));
  }).join('') || 'No creatures encountered yet.') + '</div>');
}
