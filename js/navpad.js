function pref(k, v) {
  try {
    if (v !== undefined) localStorage.setItem('emberfall.' + k, v);
    return localStorage.getItem('emberfall.' + k);
  } catch  {
    return null;
  }
}
let pad = +(pref('navpad') ?? Number(matchMedia('(pointer:coarse)').matches)), repeatTimer;

function cyclePad() {
  pad = (pad + 1) % 4;
  pref('navpad', pad);
  pads();
}

function pads() {
  let html = btn('✥', cyclePad, false, 'padSwitch', '', 'Touch Controls'), a = X.map.overland ? 'qweasdzxc' : 'aw dqse'.replace(' ', ''), labels = X.map.overland ? '↖↑↗←◆→↙↓↘' : '↶↑↷←↓→';
  for(let i = 1; i <= 2; i++)if (pad & i) html += `<div class="pad ${i == 2 ? 'left' : ''}">` + [
    ...a
  ].map((v, j)=>`<button aria-label="${labels[j]}" data-key="${X.map.overland && j == 4 ? 'enter' : X.map.overland && j == 7 ? 's' : v}">${labels[j]}</button>`).join('') + '</div>';
  mount('pads', html);
  for (let b of $('pads').querySelectorAll('[data-key]')){
    b.onpointerdown = (e)=>{
      e.preventDefault();
      clearInterval(repeatTimer);
      let k = b.dataset.key;
      dispatch(k);
      if (k != 'enter') repeatTimer = setInterval(()=>{
        if (!topDialog() && !Combat.active && !X.busy) dispatch(k);
        else if (topDialog() || Combat.active) clearInterval(repeatTimer);
      }, 60);
    };
    b.onpointerup = b.onpointerleave = b.onpointercancel = ()=>clearInterval(repeatTimer);
  }
}
