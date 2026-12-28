const $ = id => document.getElementById(id);
let level = 0;
try { level = Math.min(missions.length - 1, Math.max(0, Math.trunc(Number(localStorage.getItem('biofactory-level')) || 0))); } catch {}
let selected = -1, draft = '', free = false, dna = '', rna = '', protein = '', busy = false, paused = false, epoch = 0, finished = false;
const names = {A:'Ala',C:'Cys',D:'Asp',E:'Glu',F:'Phe',G:'Gly',H:'His',I:'Ile',K:'Lys',L:'Leu',M:'Met',N:'Asn',P:'Pro',Q:'Gln',R:'Arg',S:'Ser',T:'Thr',V:'Val',W:'Trp',Y:'Tyr','*':'STOP'};
const beadColors = ['#c5df7a','#f0b185','#7ed1ba','#e3c36d','#dba3bb','#a5c9e5'];
const pretty = s => [...s].map(a => names[a]).join('–');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nucleotideButtons = [];
let molecules = null, view='overview', rnaRegion='nucleus', folded=false, stopCodon='';
const soundFx = createLabSound($('sound'));
function refreshAtlas(){
  $('mapDNA').textContent=dna?dna.length+' nt':L('Construir ADN');
  $('mapProtein').textContent=protein?protein.length+' aa':L('Traducir ARNm');
  $('mapRNA').textContent=rna?L('ARNm · '+rna.length+' nt · '+(rnaRegion==='cyto'?'citoplasma':'núcleo')):'';
  $('atlasHint').textContent=L(rnaRegion==='cyto'&&rna?'Arrastra el ARNm al ribosoma.':dna?'Vuelve al núcleo para editar el ADN.':'Pulsa el núcleo para empezar.');
  $('productPanel').hidden=!protein||busy;
  $('terminationReport').hidden=!stopCodon||busy;
  if(stopCodon)$('terminationReport').textContent='STOP · '+stopCodon+' — '+L(protein?'Péptido liberado. No se traducen los codones posteriores.':'No se incorpora ningún aminoácido.');

}
function showMapChains(atRib=false){
  if(view!=='overview'||busy)return;
  if(rna&&rnaRegion==='cyto'&&!molecules?.isFloating('rna'))molecules?.spawnAt('rna',$(atRib?'mapRib':'mapPore'),atRib?{dx:-90,dy:80}:{dx:55,dy:0});
  if(protein&&!molecules?.isFloating('protein'))molecules?.spawnAt('protein',$('mapRib'),{dx:0,dy:-80});
}
function setView(next,focus=true){
  if(busy||!['overview','nucleus'].includes(next))return;
  const changed=view!==next;
  if(changed)molecules?.clear();
  view=next;
  const atlas=$('cellAtlas'),scene=$('cellScene'),nuclear=$('nuclearView');
  atlas.hidden=next!=='overview';nuclear.hidden=next!=='nucleus';scene.dataset.view=next;
  for(const [id,mode] of [['viewOverview','overview'],['viewNucleus','nucleus']])$(id).setAttribute('aria-pressed',String(next===mode));
  if(changed){
    const target=next==='overview'?atlas:nuclear;
    target.classList.remove('cinematic');void target.offsetWidth;target.classList.add('cinematic');
  }
  refreshAtlas();showMapChains();
}
function placeRNA(region){
  rnaRegion=region;
  const cyto=region==='cyto';
  $('nuclearRNA').hidden=cyto;
  $('exportedNote').hidden=!cyto;
  $('rnaLabel').textContent=L('ARNm · núcleo');
  refreshAtlas();
}
function refreshFold(){
  const show=folded&&protein.length>=3&&!busy;
  $('foldToggle').hidden=protein.length<3||busy;
  $('foldToggle').setAttribute('aria-pressed',String(show));
  $('foldToggle').textContent=L(show?'Ocultar pliegue':'Pliegue ilustrativo');
  $('foldCanvas').hidden=!show;
  if(show)drawFoldedPeptide($('foldCanvas'),protein,colorFor,names);
}
function LStop(c){return c+' es un codón STOP. Se detiene la traducción.';}
let lastStatus='';
const status = (s, tone = '') => { lastStatus=s; $('status').textContent = L(s); $('status').dataset.tone = tone; if(tone==='warn')soundFx.play('error'); };
const make = (tag, cls, content = '') => { const el = document.createElement(tag); el.className = cls; if(content) el.textContent = content; return el; };
function baseTile(n) {
  const tile = make('span', 'base'); tile.dataset.base = n; tile.append(make('span','base-letter',n)); return tile;
}
function tripletDisplay(s, cls = '') {
  const tile = make('span', 'mini-triplet ' + cls);
  for (const n of s) tile.append(baseTile(n));
  return tile;
}
function colorFor(a) { return beadColors[Math.max(0, Object.keys(names).indexOf(a)) % beadColors.length]; }
function bead(a, cls = '') {
  const span = make('span', 'residue ' + cls, names[a]); span.style.setProperty('--aa-color', colorFor(a)); return span;
}
function piece(s, kind, fn) {
  const b = make('button', 'piece ' + kind); b.type = 'button'; b.setAttribute('aria-label', s);
  if (['dna','template','rna','nucleotide'].includes(kind)) {
    b.classList.add('piece--triplet');
    for (const n of s) { const el = baseTile(n); el.setAttribute('aria-hidden','true'); b.append(el); }
  } else {
    b.textContent = s;
    if (['amino','protein'].includes(kind)) {
      const a = Object.keys(names).find(k => names[k] === s); b.style.setProperty('--aa-color', colorFor(a));
    }
  }
  b.draggable = ['nucleotide','amino'].includes(kind); b.onclick = fn || (() => {});
  b.ondragstart = e => { if (busy) { e.preventDefault(); return; } e.dataTransfer.setData('text/plain', kind+':'+s); };
  return b;
}
function setDone(value) {
  const newlyDone = value && !finished;
  finished = value;
  if(newlyDone)soundFx.play('success');
  $('completion').hidden = !value;
  $('next').disabled = busy || !value;
  if (value) {
    $('completionText').textContent = L(missions[level].type === 'rna' ? 'El ARNm coincide con el objetivo.' : 'El péptido coincide con el objetivo.');
    $('next').textContent = L(level === missions.length - 1 ? 'Ir al laboratorio libre →' : 'Siguiente ejercicio →');
  }
}
function controls() {
  $('undo').disabled = busy || !draft.length;
  $('delete').disabled = busy || selected < 0;
  $('clearDNA').disabled = !(dna || draft || rna || protein);
  $('pause').disabled = !busy;
  $('pause').textContent = L(paused ? 'Continuar' : 'Pausar');
  $('pause').setAttribute('aria-pressed', String(paused));
  $('skip').disabled = free || busy || finished;
  // At level one the two actions are identical, so avoid a redundant control.
  $('repeat').hidden=!free&&level===0;
  $('repeat').textContent=L(free?'Limpiar laboratorio':'Repetir ejercicio');
  $('repeat').disabled=false;
  $('reset').disabled=false;
  $('next').disabled = !finished || busy;
  $('pol').disabled = busy; $('mapRib').disabled = busy; $('pore').disabled=busy;
  $('pore').classList.toggle('ready',!!rna&&rnaRegion==='nucleus'&&!busy);
  for(const id of ['viewOverview','viewNucleus','mapNucleus','mapRib','langES','langEN'])$(id).disabled=busy;
  refreshFold();refreshAtlas();
  for (const b of nucleotideButtons) b.disabled = busy || (selected < 0 && dna.length >= 90);
}
function renderDraft() {
  $('draftLabel').textContent = L(selected >= 0 ? 'Sustituir triplete '+(selected/3+1) : 'Nuevo triplete');
  $('draft').replaceChildren();
  for (let i=0;i<3;i++) $('draft').append(i < draft.length ? baseTile(draft[i]) : make('span','base empty-base','·'));
  controls();
}
function duplexUnit(s, editable=false,index=0) {
  const group=make('div','duplex-unit'+(editable?' duplex-triplet':''));
  if(editable)group.dataset.part=String(index/3);
  const a=editable?piece(s,'dna',()=>selectTriplet(index)):tripletDisplay(s);
  const t=editable?piece(complement(s),'template',()=>selectTriplet(index)):tripletDisplay(complement(s));
  a.classList.add('duplex-top');t.classList.add('duplex-bottom');
  const bridge=make('span','pair-bridge');bridge.setAttribute('aria-hidden','true');
  for(const n of s) {
    const rung=make('span','bond');rung.dataset.bonds=(n==='A'||n==='T')?'2':'3';bridge.append(rung);
  }
  group.append(a,bridge,t);
  if(editable){
    a.setAttribute('aria-pressed',String(selected===index));t.setAttribute('aria-pressed',String(selected===index));
    if(selected===index)group.classList.add('selected');
    group.ondragover=e=>{if(!busy)e.preventDefault();};
    group.ondrop=e=>{
      const v=e.dataTransfer.getData('text/plain');
      if(v.startsWith('nucleotide:')&&!busy){
        e.preventDefault();e.stopPropagation();
        if(selected!==index)selectTriplet(index);
        addBase(v.slice(11));
      }
    };
  }
  return group;
}
function renderDNA() {
  $('dna').replaceChildren();
  for(let i=0;i<dna.length;i+=3)$('dna').append(duplexUnit(dna.slice(i,i+3),true,i));
  renderDraft();refreshAtlas();
}
function renderRNA(fresh = false) {
  $('rna').replaceChildren();
  for(let i=0;i<rna.length;i+=3) {
    const b = piece(rna.slice(i,i+3),'rna'); b.dataset.part=String(i/3);
    if(fresh && i+3 >= rna.length) b.classList.add('fresh');
    $('rna').append(b);
  }
  refreshAtlas();
}
function renderProtein(fresh = false) {
  $('protein').replaceChildren();
  [...protein].forEach((a,i) => {
    const b = piece(names[a],'protein'); b.dataset.part=String(i);
    if(fresh && i === protein.length-1) b.classList.add('fresh');
    $('protein').append(b);
  });
  refreshFold();refreshAtlas();
}
function clearProducts() {
  molecules?.clear(); rna = protein = ''; folded=false;stopCodon='';placeRNA('nucleus');renderRNA(); renderProtein(); setDone(false);
}
function clearDNA() {
  if(!dna && !draft && !rna && !protein)return;
  epoch++; setBusy(false); clearAnimation();
  dna = draft = ''; selected = -1; clearProducts(); renderDNA();
  soundFx.play('drop'); status('ADN eliminado. Puedes construir una nueva cadena.');
}
function selectTriplet(i) {
  if(busy) return;
  molecules?.dock('dna'); selected = selected === i ? -1 : i; draft = '';
  renderDNA();
  status(selected >= 0 ? 'Selecciona tres bases nuevas para sustituir el triplete.' : 'Construye un nuevo triplete con A, G, T y C.');
}
function addBase(n) {
  if(busy || !'AGTC'.includes(n) || n.length !== 1) return;
  if(selected < 0 && dna.length >= 90) {status('El fragmento está completo (30 tripletes).','warn'); return;}
  draft += n; soundFx.play(draft.length===3?'join':'base'); renderDraft();
  if(draft.length === 3) {
    const replacing = selected >= 0;
    if(replacing) dna = dna.slice(0,selected) + draft + dna.slice(selected+3);
    else dna += draft;
    selected = -1; draft = ''; clearProducts(); renderDNA();
    status(replacing ? 'Triplete sustituido.' : 'Triplete añadido al ADN.');
  } else status('Construyendo triplete...');
}
function removeSelected() {
  if(busy || selected < 0) return;
  dna = dna.slice(0,selected) + dna.slice(selected+3); selected = -1; draft = '';
  clearProducts(); renderDNA(); status('Triplete eliminado.');
}
function missionPrompt() {
  $('missionLabel').textContent = L(free ? 'LABORATORIO' : 'NIVEL '+(level+1)+' / '+missions.length);
  $('missionSequences').hidden = free; $('defectPanel').hidden = true;
  $('target').replaceChildren(); $('defect').replaceChildren();
  if(free) {
    $('goal').textContent = L('Laboratorio libre');
    $('instruction').textContent = L('Explora la célula. Construye ADN en el núcleo, exporta el ARNm por el poro y tradúcelo en el citoplasma.');
    return;
  }
  const m = missions[level];
  if(m.type === 'rna') {
    $('goal').textContent = L('Obtén el ARNm indicado');
    $('instruction').textContent = L('Abre el núcleo, construye el ADN y transcríbelo. Exporta el ARNm por el poro nuclear.');
    $('targetLabel').textContent = L('ARNm objetivo · 5′ → 3′');
    for(let i=0;i<m.target.length;i+=3) $('target').append(tripletDisplay(m.target.slice(i,i+3)));
  } else {
    $('targetLabel').textContent = L('Péptido objetivo');
    for(const a of m.target) $('target').append(bead(a));
    if(m.start) {
      $('goal').textContent = L('Repara el péptido defectuoso');
      $('instruction').textContent = L('Modifica los tripletes del ADN inicial. Transcribe, exporta el ARNm por el poro nuclear y tradúcelo de nuevo.');
      $('defectPanel').hidden = false;
      for(const a of translate(transcribe(m.start))) $('defect').append(bead(a));
    } else {
      $('goal').textContent = L('Fabrica el péptido indicado');
      $('instruction').textContent = L('Diseña y transcribe el ADN en el núcleo. Exporta el ARNm por el poro nuclear y llévalo al ribosoma.');
    }
  }
}
function clearAnimation() {
  for(const id of ['polStage','ribStage']) $(id).classList.remove('processing');
  for(const id of ['pol','mapRib']) $(id).classList.remove('working');
  for(const id of ['polCounter','polPhase','ribCounter','trna']) $(id).replaceChildren();
  $('pore').classList.remove('exporting');$('rna').classList.remove('exporting');
  $('ribStage').hidden=true;$('cellAtlas').classList.remove('translating');
  $('ribStage').classList.remove('terminating','assembling');$('stopBanner').hidden=true;$('stopBanner').textContent='';
  document.querySelectorAll('.flight').forEach(el => el.remove());
  document.querySelectorAll('.reading,.opening,.hot').forEach(el=>el.classList.remove('reading','opening','hot'));
}
function setBusy(value) {
  busy = value; paused = false; document.body.classList.remove('paused');
  controls();
}
function load() {
  // Cancel the epoch first, then clear the visuals and state before any
  // synchronous control refresh. No older animation may update a new game.
  epoch++; molecules?.clear();clearAnimation();
  selected=-1;draft='';dna=free?'':missions[level].start;
  rna=protein='';folded=false;stopCodon='';rnaRegion='nucleus';
  setDone(false);setBusy(false);placeRNA('nucleus');
  $('levels').setAttribute('aria-pressed',String(!free));$('free').setAttribute('aria-pressed',String(free));
  missionPrompt();renderDNA();renderRNA();renderProtein();setView('overview',false);
  status('Pulsa el núcleo para empezar.');
}
function clearDesign(){
  $('design').value='';$('designResult').replaceChildren();
}
function restartGame(){
  // Restart means the entire mission campaign, even from the final free lab.
  level=0;free=false;
  try {localStorage.setItem('biofactory-level','0');}catch{}
  clearDesign();load();
  status('Juego reiniciado. Pulsa el núcleo para empezar.','good');
  soundFx.play('drop');
}
function retryExercise(){
  // Preserve the saved campaign position; restore the current exercise or
  // clear the free lab, including any running animation.
  clearDesign();load();
  status(free?'Laboratorio limpio. Pulsa el núcleo para empezar.':'Ejercicio reiniciado. Pulsa el núcleo para empezar.','good');
  soundFx.play('drop');
}
function next(skipped = false) {
  if(free || busy || (!skipped && !finished)) return;
  if(level < missions.length-1) {
    level++;
    try { localStorage.setItem('biofactory-level', level); } catch {}
    load();
  } else {
    free = true; load();
    status(skipped ? 'Laboratorio libre disponible.' : '¡Has terminado el último ejercicio!','good');
  }
}
function result(type) {
  const m = missions[level];
  if(free || m.type !== type) {
    status(type === 'rna' ? 'Transcripción terminada. Lleva el ARNm al poro nuclear.' : 'Traducción terminada.','good');
    return;
  }
  const got = type === 'rna' ? rna : protein;
  if(got === m.target) {
    if(type==='rna'&&rnaRegion==='nucleus'){setDone(false);status('ARNm correcto. Expórtalo por el poro nuclear para completar el ejercicio.','good');}
    else {setDone(true);status(type==='rna'?'ARNm sintetizado y exportado correctamente.':'Péptido sintetizado correctamente.','good');}
  }
  else {
    setDone(false);
    status(type==='rna'?'El ARNm no coincide con el objetivo. Revisa el ADN y vuelve a transcribir.':'El péptido no coincide con el objetivo. Modifica el ADN y vuelve a probar.','warn');
  }
}
// A single animation clock drives the whole moving strand. Pausing freezes all molecular motion.
function animate(ms, e, frame) {
  if(reducedMotion) ms = Math.max(100, ms/3);
  return new Promise(resolve => {
    let elapsed = 0, last = null;
    const tick = now => {
      if(e !== epoch) { resolve(false); return; }
      if(last !== null && !paused) elapsed += Math.max(0, now-last);
      last = now;
      if(!paused) frame(Math.min(1, elapsed/ms));
      if(elapsed >= ms) resolve(true); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
function markDNA(i) {
  document.querySelectorAll('.reading,.opening').forEach(el=>el.classList.remove('reading','opening'));
  const unit=$('dna').children[i];unit?.classList.add('opening');unit?.children[2]?.classList.add('reading');
}
function flight(cls,content) {
  const el=make('div','flight '+cls); el.setAttribute('aria-hidden','true');el.append(content);document.body.append(el);return el;
}
function center(el) { const b=el.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}; }
function positionFlight(el,from,to,p,lift=0) {
  const a=center(from), b=center(to);
  el.style.left=(a.x+(b.x-a.x)*p)+'px';
  el.style.top=(a.y+(b.y-a.y)*p-Math.sin(Math.PI*p)*lift)+'px';
}
async function transcription() {
  if(busy||view!=='nucleus') return;
  if(draft) {status('Completa las tres bases del triplete antes de transcribir.','warn');return;}
  if(!dna) {status('La ARN polimerasa necesita una cadena de ADN.','warn');return;}
  molecules?.clear();setDone(false);setBusy(true);rna=protein='';folded=false;stopCodon='';placeRNA('nucleus');renderRNA();renderProtein();clearAnimation();
  const e=epoch, coding=dna, template=complement(coding), seq=transcribeTemplate(template), count=coding.length/3;
  const canvas=$('transcriptionCanvas');
  const paint=(position,released=0,phase={})=>drawTranscription(canvas,coding,template,rna,position,released,phase);
  $('polStage').classList.add('processing');$('pol').classList.add('working');
  $('polPhase').textContent=L('Unión al ADN');
  status('Se abre el ADN. Solo la hebra molde se lee (3′ → 5′).');
  paint(-.5,0,{binding:0});
  if(!await animate(850,e,p=>paint(-.5,0,{binding:p*p*(3-2*p)})))return;
  soundFx.play('join');
  $('polPhase').textContent=L('Elongación');
  for(let i=0;i<count;i++) {
    markDNA(i);$('polCounter').textContent=(i+1)+' / '+count;
    let made=0;
    if(!await animate(1000,e,p=>{
      const n=Math.min(3,Math.floor(p*3+0.001));
      if(n>made){rna+=seq.slice(i*3+made,i*3+n);made=n;renderRNA(true);if(n===3)soundFx.play('process');}
      const incoming=made<3?{index:i*3+made,base:seq[i*3+made],p:Math.min(1,p*3-made)}:null;
      paint(i*3+3*p-.5,0,{incoming});
    })) return;
  }
  document.querySelectorAll('.reading,.opening').forEach(el=>el.classList.remove('reading','opening'));
  $('polPhase').textContent=L('Liberación del ARNm');
  status('El ADN vuelve a aparearse y se libera el ARNm.');
  if(!await animate(950,e,p=>paint(coding.length-.5+1.6*p,p,{leaving:p*p*(3-2*p)})))return;
  clearAnimation();setBusy(false);renderRNA();result('rna');
}
async function exportRNA(viaDrop=false){
  if(busy||view!=='nucleus')return;
  if(rnaRegion==='cyto'){status('El ARNm ya está en el citoplasma.');return;}
  if(!rna){status('Primero sintetiza un ARNm en el núcleo.','warn');return;}
  if(draft){status('Completa o deshaz el triplete pendiente.','warn');return;}
  const origin=molecules?.getAnchorRect('rna')||$('rna').getBoundingClientRect();
  molecules?.dock('rna');setBusy(true);clearAnimation();
  $('pore').classList.add('exporting');$('rna').classList.add('exporting');
  const e=epoch,parts=rna.match(/.{1,3}/g)||[];
  const items=parts.map(s=>flight('rna-export-segment',tripletDisplay(s)));
  const links=parts.slice(1).map(()=>flight('rna-export-link',make('span','')));
  status('El ARNm atraviesa el poro nuclear hacia el citoplasma.');
  if(!await animate(850+Math.min(1100,parts.length*95),e,p=>{
    const b=center($('poreCanvas')),n=center(document.querySelector('.nucleus'));
    const vertical=Math.abs(b.y-n.y)>Math.abs(b.x-n.x)&&window.matchMedia('(max-width:580px)').matches;
    const dx=vertical?0:45,dy=vertical?45:0;
    const a=viaDrop?{x:b.x-dx,y:b.y-dy}:center({getBoundingClientRect:()=>origin});
    const d={x:b.x+dx,y:b.y+dy};
    const positions=[];
    for(let i=0;i<items.length;i++){
      const offset=parts.length===1?0:i/(parts.length-1)*.36;
      const t=Math.max(0,Math.min(1,(p-offset)/.64));
      let x,y;
      if(t<.48){const u=t/.48;x=a.x+(b.x-a.x)*u;y=a.y+(b.y-a.y)*u;}
      else {const u=(t-.48)/.52;x=b.x+(d.x-b.x)*u;y=b.y+(d.y-b.y)*u;}
      const spread=(1-Math.sin(Math.PI*t))*Math.min(55,parts.length*7);
      x+=Math.sin(i*1.6)*spread;y+=Math.cos(i*1.6)*spread*.48;positions.push({x,y});
      items[i].style.left=x+'px';items[i].style.top=y+'px';
    }
    for(let i=0;i<links.length;i++){
      const a=positions[i],b=positions[i+1],dx=b.x-a.x,dy=b.y-a.y;
      links[i].style.left=a.x+'px';links[i].style.top=a.y+'px';links[i].style.width=Math.hypot(dx,dy)+'px';links[i].style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
    }
  }))return;
  [...items,...links].forEach(el=>el.remove());
  $('rna').classList.remove('exporting');$('pore').classList.remove('exporting');
  placeRNA('cyto');setBusy(false);renderRNA();soundFx.play('join');setView('overview');
  if(!free&&missions[level].type==='rna')result('rna');else status('ARNm exportado. Llévalo al ribosoma.','good');
}
// A cytoplasmic synthetase loads the matching amino acid on an initially
// uncharged tRNA. The enzyme is not carried into the ribosome.
async function chargeTRNA(a,anti,i,e,paintFrame){
  const mapRect=document.querySelector('.atlas-map').getBoundingClientRect();
  const [sx,sy]=[[.53,.10],[.88,.12],[.36,.84],[.86,.85]][i%4];
  const loc={x:mapRect.left+mapRect.width*sx,y:mapRect.top+mapRect.height*sy};
  const source={getBoundingClientRect:()=>({left:loc.x,top:loc.y,width:1,height:1})};
  const enz=make('canvas','synthetase-art');enz.width=48;enz.height=48;
  if(enz.getContext)paintSynthetase(enz);
  const synthetase=flight('synthetase-flight',enz);
  const adapter=make('div','flying-adapter'),loaded=bead(a),antiLabel=make('span','adapter-anticodon',anti);
  loaded.style.opacity='0';adapter.append(make('span','sprite trna-art'),loaded,antiLabel);
  const carrier=flight('trna-flight charging-flight',adapter),amino=flight('amino-flight',bead(a));
  const move=(el,x,y,opacity=1)=>{el.style.left=x+'px';el.style.top=y+'px';el.style.opacity=String(opacity);};
  $('trna').textContent=L('Carga por aminoacil-ARNt sintetasa')+' · '+names[a];
  let joined=false;
  if(!await animate(680,e,p=>{
    const t=Math.min(1,p/.68),q=t*t*(3-2*t);
    const trnaX=loc.x-32*(1-q),trnaY=loc.y+24*(1-q);
    move(synthetase,loc.x+17,loc.y+5,Math.min(1,p*8,(1-p)*6));
    move(carrier,trnaX,trnaY,Math.min(1,p*10));
    move(amino,loc.x+38*(1-q),loc.y-42+8*q,p<.68?Math.min(1,p*10):0);
    if(p>=.68&&!joined){joined=true;loaded.style.opacity='1';soundFx.play('charge');}
    paintFrame?.();
  }))return null;
  synthetase.remove();amino.remove();carrier.classList.remove('charging-flight');
  return {carrier,source};
}
function ribDestination(canvas){
  const r=canvas.getBoundingClientRect();
  return {getBoundingClientRect:()=>({left:r.left+r.width*.5,top:r.top+r.height*.66-95,width:1,height:1})};
}
async function translation(viaDrag=false) {
  if(busy||view!=='overview') return;
  if(draft) {status('Completa o deshaz el triplete pendiente antes de traducir.','warn');return;}
  if(!rna) {status('El ribosoma necesita ARNm, no ADN ni aminoácidos como molde.','warn');return;}
  if(rnaRegion!=='cyto'){status('El ARNm está en el núcleo. Llévalo primero al poro nuclear.','warn');return;}
  if(!free && missions[level].type==='protein') setDone(false);
  molecules?.dock('rna');molecules?.dock('protein');setBusy(true);protein='';folded=false;stopCodon='';renderProtein();clearAnimation();const e=epoch;
  $('ribStage').hidden=false;$('ribStage').classList.add('processing');$('cellAtlas').classList.add('translating');$('mapRib').classList.add('working');
  const canvas=$('translationCanvas');
  const paint=(i,p,a,anti,release=false,assembly=null)=>drawTranslation(canvas,rna,protein,i,p,a,anti,colorFor,names,release,assembly);
  const firstIsAUG=rna.slice(0,3)==='AUG';
  $('ribStage').classList.add('assembling');
  status('Ensamblaje del ribosoma');
  const assemble=(p,initiator=false)=>paint(0,0,null,null,false,{progress:p,initiator});
  assemble(0);
  // Only an actual leading AUG uses the initiator Met tRNA. Other tasks
  // are preselected coding fragments; their sequences and rules are unchanged.
  if(firstIsAUG){
    const charged=await chargeTRNA('M','UAC',0,e,()=>assemble(0));
    if(!charged)return;
    $('trna').textContent=L('ARNt iniciador · Met');
    if(!await animate(450,e,p=>{
      positionFlight(charged.carrier,charged.source,ribDestination(canvas),p,12);
      charged.carrier.style.opacity=String(Math.min(1,(1-p)*4));
      assemble(p*.12,p>.65);
    }))return;
    charged.carrier.remove();
  }
  $('trna').textContent=L('Subunidad pequeña + ARNm');
  const assemblyStart=firstIsAUG ? .12 : 0;
  if(!await animate(850,e,p=>assemble(assemblyStart+(.53-assemblyStart)*p,firstIsAUG)))return;
  $('trna').textContent=L('Unión de la subunidad grande');
  if(!await animate(700,e,p=>assemble(.53+.47*p,firstIsAUG)))return;
  soundFx.play('join');
  $('ribStage').classList.remove('assembling');
  status('Traduciendo el ARNm (5′ → 3′)...');
  const count=Math.floor(rna.length/3);
  let lastIndex=0;
  for(let i=0;i<count;i++) {
    lastIndex=i;
    const c=rna.slice(i*3,i*3+3),a=code[c];
    $('ribCounter').textContent=(i+1)+' / '+count;
    $('rna').children[i]?.classList.add('reading');
    if(a==='*') {
      stopCodon=c;
      $('ribStage').classList.add('terminating');
      $('stopBanner').textContent='STOP · '+c;$('stopBanner').hidden=false;
      $('trna').textContent=L('Factor de liberación');
      status(LStop(c),'');
      soundFx.play('stop');
      // Stop codons recruit a protein release factor, not a transfer RNA.
      if(!await animate(1350,e,p=>paint(i,p,'*','')))return;
      $('trna').textContent=L(protein?'Liberación del péptido':'Sin incorporación de aminoácidos');
      if(!await animate(1100,e,p=>paint(i,p,'*','',true)))return;
      if(!await animate(550,e,()=>paint(i,1,'*','',true)))return;
      break;
    }
    if(!a)break;
    const anti=complement(c.replaceAll('U','T')).replaceAll('T','U');
    const initiator=i===0&&firstIsAUG;
    const charged=initiator?null:await chargeTRNA(a,anti,i,e,()=>paint(i,0,null,null));
    if(!initiator&&!charged)return;
    $('trna').textContent=L('ARNt · anticodón 3′–'+anti+'–5′ · '+names[a]);
    let added=false;
    if(!await animate(initiator?650:900,e,p=>{
      const t=initiator ? .43+.57*p : p;
      if(charged){
        positionFlight(charged.carrier,charged.source,ribDestination(canvas),Math.min(1,t/.43),13);
        charged.carrier.style.opacity=String(t<.43?1:0);
      }
      if(t>=.70&&!added){added=true;protein+=a;renderProtein(true);soundFx.play('process');}
      paint(i,t,a,anti);
    }))return;
    charged?.carrier.remove();$('rna').children[i]?.classList.remove('reading');

  }
  if(!stopCodon){
    $('trna').textContent=L('Fin del fragmento');
    if(!await animate(650,e,p=>paint(lastIndex,p,null,null,true)))return;
  }
  clearAnimation();folded=protein.length>=3;setBusy(false);renderProtein();result('protein');
  if(stopCodon&&(free||missions[level].type!=='protein'))status(LStop(stopCodon),'good');
  if(finished && missions[level].type==='rna') setDone(true);
  showMapChains(true);
}
function drop(id,fn) {
  const el=$(id);
  el.ondragover=e=>{if(!busy){e.preventDefault();el.classList.add('hot');}};
  el.ondragleave=()=>el.classList.remove('hot');
  el.ondrop=e=>{e.preventDefault();el.classList.remove('hot');if(!busy)fn(e.dataTransfer.getData('text/plain'));};
}
for(const n of 'AGTC') {
  const b=piece(n,'nucleotide',()=>addBase(n)); nucleotideButtons.push(b);$('bank').append(b);
}
for(const c of Object.keys(code)) {
  const s=make('span',code[c]==='*'?'stop':'');s.append(make('strong','',c),document.createTextNode(names[code[c]]));$('table').append(s);
}
$('pol').draggable=true;$('pol').ondragstart=e=>{if(busy){e.preventDefault();return;}e.dataTransfer.setData('text/plain','pol:');};
$('pol').onclick=()=>transcription();$('pore').onclick=()=>exportRNA();
$('viewOverview').onclick=()=>setView('overview');$('viewNucleus').onclick=()=>setView('nucleus');
$('mapNucleus').onclick=()=>setView('nucleus');$('mapRib').onclick=()=>translation();
$('foldToggle').onclick=()=>{if(!busy){folded=!folded;refreshFold();}};
drop('dna',s=>{if(s.startsWith('nucleotide:'))addBase(s.slice(11));else if(s==='pol:')transcription();else status('El ADN se construye con los nucleótidos A, G, T y C.','warn');});
drop('mapRib',s=>s.startsWith('rna:')?translation(true):status('El ribosoma lee ARNm.','warn'));
drop('pol',s=>s.startsWith('dna:')||s.startsWith('template:')?transcription():status('La ARN polimerasa utiliza ADN como molde.','warn'));
$('undo').onclick=()=>{if(!busy&&draft){draft=draft.slice(0,-1);soundFx.play('drop');renderDraft();status('Base retirada del triplete en construcción.');}};
$('delete').onclick=removeSelected;
$('clearDNA').onclick=clearDNA;
$('levels').onclick=()=>{free=false;load();};$('free').onclick=()=>{free=true;load();};
$('skip').onclick=()=>next(true);$('next').onclick=()=>next();$('reset').onclick=restartGame;$('repeat').onclick=retryExercise;
$('pause').onclick=()=>{if(busy){paused=!paused;document.body.classList.toggle('paused',paused);controls();}};
$('designRun').onclick=()=>{
  const p=$('design').value.toUpperCase().replace(/\s/g,''),out=$('designResult');out.replaceChildren();
  if(!p||![...p].every(a=>names[a]&&a!=='*')){out.textContent=L('Introduce una secuencia válida de aminoácidos.');return;}
  reverseDesign(p).forEach((cs,i)=>{out.append(make('p','', (i+1)+'. '+names[p[i]]+': '+cs.join(' / ')));});
};
molecules=createMoleculePhysics({
  scene:$('cellScene'),layer:$('moleculeLayer'),homes:{dna:$('dna'),rna:$('rna'),protein:$('protein')},
  pol:$('polStage'),rib:$('mapRib'),pore:$('pore'),nucleus:document.querySelector('.nucleus'),map:document.querySelector('.atlas-map'),mapNucleus:$('mapNucleus'),getView:()=>view,collect:$('collect'),getRNARegion:()=>rnaRegion,
  getSequence:kind=>({dna,rna,protein})[kind],
  buildSegment:(kind,part)=>kind==='dna'?duplexUnit(part):kind==='rna'?tripletDisplay(part):bead(part),
  canDrag:()=>!busy,
  onLift:()=>soundFx.play('lift'),
  onCollect:()=>{soundFx.play('drop');status('Cadenas recogidas.');showMapChains();},
  onDrop:(kind,target)=>{
    soundFx.play('drop');
    if(target==='pol'){
      if(kind==='dna')transcription();else status('La ARN polimerasa utiliza ADN como molde.','warn');
    }else if(target==='rib'){
      if(kind==='rna')translation(true);else status('El ribosoma lee ARNm, no ADN ni péptidos.','warn');
    }else if(target==='pore'){
      if(kind==='rna')exportRNA(true);else status('El poro exporta el ARNm; el ADN permanece en el núcleo.','warn');
    }else if(target==='rna-needs-pore'){
      status('Lleva el ARNm al poro nuclear antes de pasar al citoplasma.','warn');
    }else if(target==='rna-return-nucleus'){
      status('El ARNm exportado permanece en el citoplasma.','warn');
    }else if(target==='outside-nucleus'){
      status('El ADN nuclear permanece dentro del núcleo.','warn');
    }else if(target==='outside'){
      status('La cadena ha vuelto a su posición.');
    }else if(target==='home'){
      status('Cadena recogida.');
    }else if(target==='cell'){
      status(({dna:'ADN',rna:'ARNm',protein:'Péptido'})[kind]+' desplazado. Puedes moverlo de nuevo.');
    }
    if(!busy&&view==='overview')showMapChains();
  }
});
function changeLanguage(next){
  if(busy)return;language=next;try{localStorage.setItem('biofactory-language',next);}catch{}
  applyLocale();missionPrompt();renderDraft();setDone(finished);soundFx.refresh();$('status').textContent=L(lastStatus);molecules?.relabel();
  if($('designResult').textContent&&$('design').value)$('designRun').onclick();
}
$('langES').onclick=()=>changeLanguage('es');$('langEN').onclick=()=>changeLanguage('en');
applyLocale();
paintCellAtlas($('atlasCanvas'));paintNuclearPore($('poreCanvas'));
setView('overview',false);load();
