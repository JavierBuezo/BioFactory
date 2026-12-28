/* Original short, synthesized UI sounds. No assets, network, music tracks or autoplay. */
function createLabSound(button) {
  let enabled = true, ctx = null;
  try { enabled = localStorage.getItem('biofactory-sound') !== 'off'; } catch {}
  function update() {
    button.textContent = L('Sonido: ' + (enabled ? 'sí' : 'no'));
    button.setAttribute('aria-pressed', String(enabled));
  }
  function unlock() {
    if (!enabled) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      if (!ctx || ctx.state === 'closed') ctx = new Context();
      if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
    } catch {}
  }
  function tone(freq, end, duration, volume, delay=0, type='sine') {
    if(!ctx || ctx.state!=='running') return;
    const t=ctx.currentTime+delay, osc=ctx.createOscillator(), gain=ctx.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(freq,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+duration);
    gain.gain.setValueAtTime(0.0001,t);
    gain.gain.exponentialRampToValueAtTime(volume,t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain);gain.connect(ctx.destination);
    osc.start(t);osc.stop(t+duration+.01);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  function play(kind) {
    if(!enabled)return;
    try{
      unlock();
      if(kind==='base') tone(570,410,.095,.052,0,'triangle');
      else if(kind==='join') {tone(460,340,.13,.06,0,'triangle');tone(750,530,.08,.025,.025);}
      else if(kind==='lift') tone(350,550,.10,.045);
      else if(kind==='drop') tone(500,250,.12,.045,0,'triangle');
      else if(kind==='process') tone(410,290,.10,.045,0,'triangle');
      else if(kind==='charge') {tone(520,730,.075,.035,0,'triangle');tone(780,600,.08,.028,.06,'sine');}
      else if(kind==='stop') {tone(430,300,.13,.05,0,'triangle');tone(275,190,.18,.04,.13,'sine');}
      else if(kind==='success') {tone(610,570,.17,.052,0,'sine');tone(810,760,.17,.045,.12,'sine');}
      else if(kind==='error') tone(220,155,.13,.03,0,'triangle');
    }catch{}
  }
  button.addEventListener('click',()=>{
    enabled=!enabled;try{localStorage.setItem('biofactory-sound',enabled?'on':'off');}catch{}
    update();if(enabled){unlock();play('base');}
  });
  document.addEventListener('pointerdown',unlock,{passive:true});
  document.addEventListener('keydown',unlock,{passive:true});
  update();
  return {play,unlock,refresh:update};
}
