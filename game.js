const $ = id => document.getElementById(id);
let level = 0;
try { level = Math.min(missions.length - 1, Math.max(0, Math.trunc(Number(localStorage.getItem('biofactory-level')) || 0))); } catch {}
let selected = -1, draft = '', free = false, dna = '', rna = '', protein = '', busy = false, paused = false, epoch = 0, finished = false;
const names = {A:'Ala',C:'Cys',D:'Asp',E:'Glu',F:'Phe',G:'Gly',H:'His',I:'Ile',K:'Lys',L:'Leu',M:'Met',N:'Asn',P:'Pro',Q:'Gln',R:'Arg',S:'Ser',T:'Thr',V:'Val',W:'Trp',Y:'Tyr','*':'STOP'};
const beadColors = ['#c5df7a','#f0b185','#7ed1ba','#e3c36d','#dba3bb','#a5c9e5'];
const pretty = s => [...s].map(a => names[a]).join('–');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const aminoButtons = new Map(), nucleotideButtons = [];
let molecules = null, view='overview', rnaRegion='nucleus', folded=false;
const soundFx = createLabSound($('sound'));
function refreshAtlas(){
  $('mapDNA').textContent=dna?dna.length+' nt':'Construir ADN';
  $('mapProtein').textContent=protein?protein.length+' aa':'Traducir ARNm';
  $('mapRNA').textContent=rna?'ARNm · '+rna.length+' nt · '+(rnaRegion==='cyto'?'citoplasma':'núcleo'):'';
}
function setView(next,focus=true){
  if(busy||!['overview','nucleus','cyto'].includes(next))return;
  const changed=view!==next;
  // Dock movable chains when reframing: sequence and compartment are preserved.
  if(changed)molecules?.clear();
  view=next;
  const atlas=$('cellAtlas'),scene=$('cellScene');
  atlas.hidden=next!=='overview';scene.hidden=next==='overview';
  if(next!=='overview')scene.dataset.view=next;
  for(const [id,mode] of [['viewOverview','overview'],['viewNucleus','nucleus'],['viewCyto','cyto']])
    $(id).setAttribute('aria-pressed',String(next===mode));
  if(changed){
    const target=next==='overview'?atlas:scene;
    target.classList.remove('cinematic');void target.offsetWidth;target.classList.add('cinematic');
    if(focus&&next==='cyto'&&window.matchMedia('(max-width:580px)').matches)document.querySelector('.cyto')?.scrollIntoView({behavior:reducedMotion?'instant':'smooth',block:'start'});
  }
  refreshAtlas();
}
function placeRNA(region){
  rnaRegion=region;
  const cyto=region==='cyto';
  const dock=$(cyto?'cytoRNA':'nuclearRNA');
  dock.append($('rnaZone'));
  $('nuclearRNA').hidden=cyto;$('cytoRNA').hidden=!cyto;
  $('exportedNote').hidden=!cyto;$('transportNote').hidden=cyto;
  $('rnaLabel').textContent=cyto?'ARNm · citoplasma':'ARNm · núcleo';
  refreshAtlas();
}
function refreshFold(){
  const show=folded&&protein.length>=3&&!busy;
  $('foldToggle').hidden=protein.length<3||busy;
  $('foldToggle').setAttribute('aria-pressed',String(show));
  $('foldToggle').textContent=show?'Ocultar pliegue':'Pliegue ilustrativo';
  $('foldCanvas').hidden=!show;
  if(show)drawFoldedPeptide($('foldCanvas'),protein,colorFor,names);
}
const status = (s, tone = '') => { $('status').textContent = s; $('status').dataset.tone = tone; if(tone==='warn')soundFx.play('error'); };
const make = (tag, cls, content = '') => { const el = document.createElement(tag); el.className = cls; if(content) el.textContent = content; return el; };
function baseTile(n) {
  const tile = make('span', 'base', n); tile.dataset.base = n; return tile;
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
    $('completionText').textContent = missions[level].type === 'rna' ? 'El ARNm coincide con el objetivo.' : 'El péptido coincide con el objetivo.';
    $('next').textContent = level === missions.length - 1 ? 'Ir al laboratorio libre →' : 'Siguiente ejercicio →';
  }
}
function controls() {
  $('undo').disabled = busy || !draft.length;
  $('delete').disabled = busy || selected < 0;
  $('clearDNA').disabled = !(dna || draft || rna || protein);
  $('pause').disabled = !busy;
  $('pause').textContent = paused ? 'Continuar' : 'Pausar';
  $('pause').setAttribute('aria-pressed', String(paused));
  $('skip').disabled = free || busy || finished;
  $('next').disabled = !finished || busy;
  $('pol').disabled = busy; $('rib').disabled = busy; $('pore').disabled=busy;
  $('pore').classList.toggle('ready',!!rna&&rnaRegion==='nucleus'&&!busy);
  for(const id of ['viewOverview','viewNucleus','viewCyto','mapNucleus','mapRib'])$(id).disabled=busy;
  refreshFold();refreshAtlas();
  for (const b of nucleotideButtons) b.disabled = busy || (selected < 0 && dna.length >= 90);
}
function renderDraft() {
  $('draftLabel').textContent = selected >= 0 ? 'Sustituir triplete '+(selected/3+1) : 'Nuevo triplete';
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
  molecules?.clear(); rna = protein = ''; folded=false;placeRNA('nucleus');renderRNA(); renderProtein(); setDone(false);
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
  $('missionLabel').textContent = free ? 'LABORATORIO' : 'NIVEL '+(level+1)+' / '+missions.length;
  $('missionSequences').hidden = free; $('defectPanel').hidden = true;
  $('target').replaceChildren(); $('defect').replaceChildren();
  if(free) {
    $('goal').textContent = 'Laboratorio libre';
    $('instruction').textContent = 'Explora la célula. Construye ADN en el núcleo, exporta el ARNm por el poro y tradúcelo en el citoplasma.';
    return;
  }
  const m = missions[level];
  if(m.type === 'rna') {
    $('goal').textContent = 'Obtén el ARNm indicado';
    $('instruction').textContent = 'Abre el núcleo y construye el ADN con las cuatro bases. Arrástralo a la ARN polimerasa o pulsa la enzima.';
    $('targetLabel').textContent = 'ARNm objetivo · 5′ → 3′';
    for(let i=0;i<m.target.length;i+=3) $('target').append(tripletDisplay(m.target.slice(i,i+3)));
  } else {
    $('targetLabel').textContent = 'Péptido objetivo';
    for(const a of m.target) $('target').append(bead(a));
    if(m.start) {
      $('goal').textContent = 'Repara el péptido defectuoso';
      $('instruction').textContent = 'Modifica los tripletes del ADN inicial. Transcribe, exporta el ARNm por el poro nuclear y tradúcelo de nuevo.';
      $('defectPanel').hidden = false;
      for(const a of translate(transcribe(m.start))) $('defect').append(bead(a));
    } else {
      $('goal').textContent = 'Fabrica el péptido indicado';
      $('instruction').textContent = 'Diseña y transcribe el ADN en el núcleo. Exporta el ARNm por el poro nuclear y llévalo al ribosoma.';
    }
  }
}
function clearAnimation() {
  for(const id of ['polStage','ribStage']) $(id).classList.remove('processing');
  for(const id of ['pol','rib']) $(id).classList.remove('working');
  for(const id of ['polCounter','ribCounter','trna']) $(id).replaceChildren();
  $('pore').classList.remove('exporting');$('rna').classList.remove('exporting');
  for(const b of aminoButtons.values()) b.classList.remove('chosen-amino');
  document.querySelectorAll('.flight').forEach(el => el.remove());
  document.querySelectorAll('.reading,.opening').forEach(el=>el.classList.remove('reading','opening'));
}
function setBusy(value) {
  busy = value; paused = false; document.body.classList.remove('paused');
  controls();
}
function load() {
  epoch++; molecules?.clear(); selected = -1; draft = ''; setDone(false); setBusy(false); clearAnimation();
  dna = free ? '' : missions[level].start; rna = protein = '';folded=false;placeRNA('nucleus');
  $('levels').setAttribute('aria-pressed', String(!free)); $('free').setAttribute('aria-pressed', String(free));
  missionPrompt(); renderDNA(); renderRNA(); renderProtein();if(view!=='overview')setView('nucleus',false);else refreshAtlas();
  status(view==='overview'?'Pulsa el núcleo para empezar.':free ? 'Laboratorio preparado.' : 'Construye o revisa el ADN para empezar.');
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
  if(got === m.target) { setDone(true); status(type==='rna'?'ARNm sintetizado correctamente.':'Péptido sintetizado correctamente.','good'); }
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
  if(busy) return;
  if(draft) {status('Completa las tres bases del triplete antes de transcribir.','warn');return;}
  if(!dna) {status('La ARN polimerasa necesita una cadena de ADN.','warn');return;}
  molecules?.clear();setDone(false);setBusy(true);rna=protein='';folded=false;placeRNA('nucleus');renderRNA();renderProtein();clearAnimation();
  const e=epoch, coding=dna, template=complement(coding), seq=transcribeTemplate(template), count=coding.length/3;
  const canvas=$('transcriptionCanvas');
  const paint=(position,released=0)=>drawTranscription(canvas,coding,template,rna,position,released);
  $('polStage').classList.add('processing');$('pol').classList.add('working');
  status('Se abre el ADN. Solo la hebra molde se lee (3′ → 5′).');
  paint(-4);
  if(!await animate(500,e,p=>paint(-4+3.5*p)))return;
  for(let i=0;i<count;i++) {
    markDNA(i);$('polCounter').textContent=(i+1)+' / '+count;
    let made=0;
    if(!await animate(1000,e,p=>{
      const n=Math.min(3,Math.floor(p*3+0.001));
      if(n>made){rna+=seq.slice(i*3+made,i*3+n);made=n;renderRNA(true);if(n===3)soundFx.play('process');}
      paint(i*3+3*p-.5);
    })) return;
  }
  document.querySelectorAll('.reading,.opening').forEach(el=>el.classList.remove('reading','opening'));
  status('El ADN vuelve a aparearse y se libera el ARNm.');
  if(!await animate(650,e,p=>paint(coding.length-.5+5.5*p,p)))return;
  clearAnimation();setBusy(false);renderRNA();result('rna');
}
async function exportRNA(viaDrop=false){
  if(busy)return;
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
    const a=viaDrop?center($('pore')):center({getBoundingClientRect:()=>origin});
    const b=center($('pore')),d=center($('transportNote'));
    if(viaDrop){a.x-=35;a.y-=10;}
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
  placeRNA('cyto');setBusy(false);renderRNA();soundFx.play('join');
  status('ARNm exportado. Llévalo al ribosoma.','good');
}
async function translation(viaDrag=false) {
  if(busy) return;
  if(draft) {status('Completa o deshaz el triplete pendiente antes de traducir.','warn');return;}
  if(!rna) {status('El ribosoma necesita ARNm, no ADN ni aminoácidos como molde.','warn');return;}
  if(rnaRegion!=='cyto'){status('El ARNm está en el núcleo. Llévalo primero al poro nuclear.','warn');return;}
  if(!free && missions[level].type==='protein') setDone(false);
  const origin=molecules?.getAnchorRect('rna')||$('rna').getBoundingClientRect();
  molecules?.dock('rna');molecules?.dock('protein');setBusy(true);protein='';folded=false;renderProtein();clearAnimation();const e=epoch;
  $('ribStage').classList.add('processing');$('rib').classList.add('working');
  const canvas=$('translationCanvas');
  const paint=(i,p,a,anti,release=false)=>drawTranslation(canvas,rna,protein,i,p,a,anti,colorFor,names,release);
  if(viaDrag!==true) {
    const transport=make('div','transported-chain');
    for(let i=0;i<rna.length;i+=3) transport.append(tripletDisplay(rna.slice(i,i+3)));
    const carrier=flight('rna-flight',transport);
    status('El ARNm se une al ribosoma.');
    if(!await animate(500,e,p=>{positionFlight(carrier,{getBoundingClientRect:()=>origin},$('ribStage'),p,18);carrier.style.opacity=String(Math.min(1,(1-p)*4));}))return;
    carrier.remove();
  }
  status('Traduciendo el ARNm (5′ → 3′)...');
  const count=Math.floor(rna.length/3);
  let lastIndex=0;
  for(let i=0;i<count;i++) {
    lastIndex=i;
    const c=rna.slice(i*3,i*3+3),a=code[c];
    $('ribCounter').textContent=(i+1)+' / '+count;
    $('rna').children[i]?.classList.add('reading');
    if(a==='*'||!a) {
      $('trna').textContent='Codón de parada';
      if(!await animate(650,e,p=>paint(i,p,'*','')))return;
      break;
    }
    const source=aminoButtons.get(a);source?.classList.add('chosen-amino');
    const anti=complement(c.replaceAll('U','T')).replaceAll('T','U');
    const adapter=make('div','flying-adapter');
    adapter.append(make('span','sprite trna-art'),bead(a));
    const carrier=flight('trna-flight',adapter);
    $('trna').textContent='ARNt · anticodón 3′–'+anti+'–5′ · '+names[a];
    let added=false;
    if(!await animate(1000,e,p=>{
      const r=$('ribStage').getBoundingClientRect();
      const dest={getBoundingClientRect:()=>({left:r.left+r.width*.5-12,top:r.top+r.height*.33-12,width:24,height:24})};
      positionFlight(carrier,source||$('aa'),dest,Math.min(1,p/.43),13);
      carrier.style.opacity=String(p<.43?1:0);
      if(p>=.70&&!added){added=true;protein+=a;renderProtein(true);soundFx.play('process');}
      paint(i,p,a,anti);
    }))return;
    carrier.remove();source?.classList.remove('chosen-amino');$('rna').children[i]?.classList.remove('reading');
  }
  if(!await animate(450,e,p=>paint(lastIndex,p,null,null,true)))return;
  clearAnimation();folded=protein.length>=3;setBusy(false);renderProtein();result('protein');
  if(finished && missions[level].type==='rna') setDone(true);
  molecules?.spawnNear('rna',$('ribStage'));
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
for(const a of Object.keys(names).filter(a=>a!=='*')) {
  const b=piece(names[a],'amino',()=>{if(!busy)status('El ARNt recoge '+names[a]+' durante la traducción.');});
  aminoButtons.set(a,b);$('aa').append(b);
}
$('pol').draggable=true;$('pol').ondragstart=e=>{if(busy){e.preventDefault();return;}e.dataTransfer.setData('text/plain','pol:');};
$('pol').onclick=()=>transcription();$('rib').onclick=()=>translation();$('pore').onclick=()=>exportRNA();
$('viewOverview').onclick=()=>setView('overview');$('viewNucleus').onclick=()=>setView('nucleus');$('viewCyto').onclick=()=>setView('cyto');
$('mapNucleus').onclick=()=>setView('nucleus');$('mapRib').onclick=()=>setView('cyto');
$('foldToggle').onclick=()=>{if(!busy){folded=!folded;refreshFold();}};
drop('dna',s=>{if(s.startsWith('nucleotide:'))addBase(s.slice(11));else if(s==='pol:')transcription();else status('El ADN se construye con los nucleótidos A, G, T y C.','warn');});
drop('rib',s=>s.startsWith('rna:')?translation(true):status('El ribosoma lee ARNm.','warn'));
drop('pol',s=>s.startsWith('dna:')||s.startsWith('template:')?transcription():status('La ARN polimerasa utiliza ADN como molde.','warn'));
$('undo').onclick=()=>{if(!busy&&draft){draft=draft.slice(0,-1);soundFx.play('drop');renderDraft();status('Base retirada del triplete en construcción.');}};
$('delete').onclick=removeSelected;
$('clearDNA').onclick=clearDNA;
$('levels').onclick=()=>{free=false;load();};$('free').onclick=()=>{free=true;load();};
$('skip').onclick=()=>next(true);$('next').onclick=()=>next();$('reset').onclick=load;
$('pause').onclick=()=>{if(busy){paused=!paused;document.body.classList.toggle('paused',paused);controls();}};
$('designRun').onclick=()=>{
  const p=$('design').value.toUpperCase().replace(/\s/g,''),out=$('designResult');out.replaceChildren();
  if(!p||![...p].every(a=>names[a]&&a!=='*')){out.textContent='Introduce una secuencia válida de aminoácidos.';return;}
  reverseDesign(p).forEach((cs,i)=>{out.append(make('p','', (i+1)+'. '+names[p[i]]+': '+cs.join(' / ')));});
};
molecules=createMoleculePhysics({
  scene:$('cellScene'),layer:$('moleculeLayer'),homes:{dna:$('dna'),rna:$('rna'),protein:$('protein')},
  pol:$('polStage'),rib:$('ribStage'),pore:$('pore'),nucleus:document.querySelector('.nucleus'),cyto:document.querySelector('.cyto'),collect:$('collect'),getRNARegion:()=>rnaRegion,
  getSequence:kind=>({dna,rna,protein})[kind],
  buildSegment:(kind,part)=>kind==='dna'?duplexUnit(part):kind==='rna'?tripletDisplay(part):bead(part),
  canDrag:()=>!busy,
  onLift:()=>soundFx.play('lift'),
  onCollect:()=>{soundFx.play('drop');status('Cadenas recogidas.');},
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
  }
});
paintCellAtlas($('atlasCanvas'));
setView('overview',false);load();
