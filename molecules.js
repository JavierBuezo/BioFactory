/* Lightweight, constraint-based soft chains. The DOM is the accessible interaction layer;
   positions and velocity belong to the simulation, not to the underlying sequence data. */
function clampNumber(n,min,max){return Math.max(min,Math.min(Math.max(min,max),n));}
function solveMolecule(points,rest,bounds,anchor=null) {
  const damp=.77, margin=bounds.margin||24;
  for(let i=0;i<points.length;i++){
    const p=points[i],x=p.x,y=p.y;
    if(!anchor||anchor.index!==i){
      p.x+=clampNumber((p.x-p.px)*damp,-18,18);
      p.y+=clampNumber((p.y-p.py)*damp,-18,18);
    }
    p.px=x;p.py=y;
  }
  function constrainPoint(p) {
    p.x=clampNumber(p.x,margin,bounds.w-margin);
    p.y=clampNumber(p.y,margin,bounds.h-margin);
  }
  for(let pass=0;pass<6;pass++){
    if(anchor){const p=points[anchor.index];p.x=anchor.x;p.y=anchor.y;constrainPoint(p);}
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];let dx=b.x-a.x,dy=b.y-a.y;
      if(Math.hypot(dx,dy)<.001){dx=i%2?1:-1;dy=0;}
      const len=Math.hypot(dx,dy),delta=(len-rest)/len;
      const fixedA=anchor&&anchor.index===i-1,fixedB=anchor&&anchor.index===i;
      const wa=fixedA?0:fixedB?1:.5,wb=fixedB?0:fixedA?1:.5;
      a.x+=dx*delta*wa;a.y+=dy*delta*wa;
      b.x-=dx*delta*wb;b.y-=dy*delta*wb;
      constrainPoint(a);constrainPoint(b);
    }
  }
  for(const p of points)constrainPoint(p);
}
function createMoleculePhysics({scene,layer,homes,pol,rib,pore,nucleus,map,mapNucleus,getView,collect,getRNARegion,getSequence,buildSegment,canDrag,onDrop,onLift,onCollect}){
  const molecules=new Map(), types=['dna','rna','protein'];
  const labels={dna:'ADN',rna:'ARNm',protein:'Péptido'};
  let pending=null,drag=null,raf=0,suppressUntil=0,lastTime=0;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function box(el){return el.getBoundingClientRect();}
  function within(x,y,el){if(!el)return false;const r=box(el);return r.width>0&&r.height>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;}
  function local(x,y){const r=box(layer);return {x:x-r.left,y:y-r.top};}
  function domCenter(el){const r=box(el);return local(r.left+r.width/2,r.top+r.height/2);}
  function bounds(m){const r=box(getView()==='overview'?map:layer);return {w:r.width,h:r.height,margin:m.kind==='dna'?32:25};}
  function updateCollect(){collect.hidden=molecules.size===0;}
  function dock(kind){
    const m=molecules.get(kind);if(!m)return;
    m.root.remove();molecules.delete(kind);homes[kind].classList.remove('detached');
    updateCollect();
  }
  function unHighlight(){pol.classList.remove('accepting','rejecting');rib.classList.remove('accepting','rejecting');pore?.classList.remove('accepting','rejecting');for(const h of Object.values(homes))h.classList.remove('docking');}
  function releaseCapture(id){try{if(scene.hasPointerCapture(id))scene.releasePointerCapture(id);}catch{}}
  function clear(){
    if(pending)releaseCapture(pending.id);
    pending=null;drag=null;unHighlight();scene.classList.remove('molecule-dragging');
    for(const k of types)dock(k);
    if(raf)cancelAnimationFrame(raf);raf=0;lastTime=0;updateCollect();
  }
  function makeObject(kind,sequence,positions=null){
    if(!sequence)return null;
    const root=document.createElement('div');root.className='floating-molecule floating-'+kind;root.dataset.molecule=kind;
    root.setAttribute('role','group');root.setAttribute('aria-label',L(labels[kind]+' desplazable'));
    const parts=kind==='protein'?[...sequence]:sequence.match(/.{1,3}/g)||[];
    const rest=kind==='dna'?57:kind==='rna'?54:42;
    const nodes=[],links=[],points=[];
    const home=homes[kind],origin=domCenter(home);
    for(let i=0;i<parts.length;i++){
      if(i){const line=document.createElement('span');line.className='molecule-link';root.append(line);links.push(line);}
      const segment=document.createElement('span');segment.className='float-segment';segment.dataset.part=String(i);
      segment.setAttribute('aria-label',L(labels[kind])+' '+parts[i]);segment.append(buildSegment(kind,parts[i]));
      // Labels travel with the physical terminal segment, never with screen coordinates.
      const end=(value,side,strand='')=>{
        const flag=document.createElement('span');flag.className='chain-end end-'+side+(strand?' end-'+strand:'');
        flag.textContent=value;flag.setAttribute('aria-hidden','true');segment.append(flag);
      };
      if(i===0){if(kind==='dna'){end('5′','first','coding');end('3′','first','template');}else end(kind==='rna'?'5′':'N','first');}
      if(i===parts.length-1){if(kind==='dna'){end('3′','last','coding');end('5′','last','template');}else end(kind==='rna'?'3′':'C','last');}
      root.append(segment);nodes.push(segment);
      const old=home.querySelector('[data-part="'+i+'"]');
      const p=positions?.[i] || (old?domCenter(old):{x:origin.x+i*rest,y:origin.y});
      points.push({x:p.x,y:p.y,px:p.x,py:p.y});
    }
    layer.append(root);home.classList.add('detached');
    const m={kind,root,nodes,links,points,rest,settle:0,anchor:null};molecules.set(kind,m);
    const b=bounds(m);for(const p of points){p.x=clampNumber(p.x,b.margin,b.w-b.margin);p.y=clampNumber(p.y,b.margin,b.h-b.margin);p.px=p.x;p.py=p.y;}
    paint(m);updateCollect();return m;
  }
  function paint(m){
    for(let i=0;i<m.points.length;i++){
      const p=m.points[i],n=m.nodes[i];n.style.left=p.x+'px';n.style.top=p.y+'px';
      // Physical orientation follows the local chain tangent; this keeps the
      // 5′/3′ and N/C labels on the outward-facing molecular ends even after
      // a chain reverses direction on the screen. Letters remain upright.
      const prev=m.points[Math.max(0,i-1)],next=m.points[Math.min(m.points.length-1,i+1)];
      const dx=next.x-prev.x,dy=next.y-prev.y;
      const angle=Math.hypot(dx,dy)>.1?Math.atan2(dy,dx):0;
      n.style.transform='translate(-50%,-50%) rotate('+angle+'rad)';
      n.style.setProperty('--counter-rotation',(-angle)+'rad');
      if(i){const a=m.points[i-1],l=m.links[i-1],dx=p.x-a.x,dy=p.y-a.y;
        l.style.left=a.x+'px';l.style.top=a.y+'px';l.style.width=Math.hypot(dx,dy)+'px';l.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';}
    }
  }
  function tick(now){
    raf=0;const dt=lastTime?Math.min(50,now-lastTime):16;lastTime=now;
    let more=false;
    for(const m of molecules.values()){
      if(m.anchor||m.settle>0){
        const steps=reduced?1:Math.max(1,Math.min(3,Math.round(dt/16)));
        for(let i=0;i<steps;i++)solveMolecule(m.points,m.rest,bounds(m),m.anchor);
        paint(m);
        if(!m.anchor)m.settle=Math.max(0,m.settle-steps);
        if(m.anchor||m.settle>0)more=true;
      }
    }
    if(more)raf=requestAnimationFrame(tick);else lastTime=0;
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(tick);}
  function hit(x,y,kind){
    if(getView()==='overview'){
      if(within(x,y,rib))return 'rib';
      if(within(x,y,mapNucleus))return kind==='rna'?'rna-return-nucleus':'outside';
      if(within(x,y,homes[kind]))return 'home';
      return within(x,y,map)?'cell':'outside';
    }
    if(within(x,y,pore))return 'pore';
    if(within(x,y,pol))return 'pol';
    if(within(x,y,homes[kind]))return 'home';
    if(!within(x,y,nucleus))return kind==='dna'?'outside-nucleus':'rna-needs-pore';
    return 'cell';
  }
  function highlight(target,kind){
    unHighlight();
    if(target==='pol')pol.classList.add(kind==='dna'?'accepting':'rejecting');
    if(target==='rib')rib.classList.add(kind==='rna'?'accepting':'rejecting');
    if(target==='pore')pore?.classList.add(kind==='rna'&&getRNARegion?.()==='nucleus'?'accepting':'rejecting');
    if(target==='rna-needs-pore')pore?.classList.add('accepting');
    if(target==='home')homes[kind].classList.add('docking');
  }
  function start(e){
    if(pending||!canDrag()||e.button!==0)return;
    const source=e.target.closest('[data-molecule]');
    if(!source||!scene.contains(source))return;
    const kind=source.dataset.molecule;
    if(!types.includes(kind)||!getSequence(kind))return;
    const idx=Number(e.target.closest('[data-part]')?.dataset.part||0);
    pending={id:e.pointerId,x:e.clientX,y:e.clientY,kind,index:idx,source};
  }
  function move(e){
    if(!pending||e.pointerId!==pending.id)return;
    if(!drag&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)<6)return;
    e.preventDefault();
    if(!drag){
      const m=molecules.get(pending.kind)||makeObject(pending.kind,getSequence(pending.kind));
      if(!m)return;
      const idx=clampNumber(pending.index,0,m.points.length-1);
      drag={m,index:idx};m.root.classList.add('dragged');scene.classList.add('molecule-dragging');
      try{scene.setPointerCapture(e.pointerId);}catch{}
      onLift?.(m.kind);
    }
    const p=local(e.clientX,e.clientY);drag.m.anchor={index:drag.index,x:p.x,y:p.y};
    solveMolecule(drag.m.points,drag.m.rest,bounds(drag.m),drag.m.anchor);paint(drag.m);
    highlight(hit(e.clientX,e.clientY,drag.m.kind),drag.m.kind);schedule();
  }
  function end(e,cancelled=false){
    if(!pending||e.pointerId!==pending.id)return;
    const id=pending.id;pending=null;
    if(!drag)return;
    e.preventDefault();suppressUntil=Date.now()+320;
    const {m}=drag;drag=null;m.anchor=null;m.root.classList.remove('dragged');
    scene.classList.remove('molecule-dragging');unHighlight();releaseCapture(id);
    const target=cancelled?'outside':hit(e.clientX,e.clientY,m.kind);
    if(target==='cell'){
      m.settle=reduced?0:28;schedule();onDrop?.(m.kind,target);
    }else{
      dock(m.kind);onDrop?.(m.kind,target);
    }
  }
  scene.addEventListener('pointerdown',start);
  window.addEventListener('pointermove',move,{passive:false});
  window.addEventListener('pointerup',e=>end(e),{passive:false});
  window.addEventListener('pointercancel',e=>end(e,true),{passive:false});
  scene.addEventListener('click',e=>{
    if(Date.now()<suppressUntil&&e.target.closest('[data-molecule]')){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  collect.addEventListener('click',()=>{if(canDrag()){clear();onCollect?.();}});
  window.addEventListener('resize',()=>{for(const m of molecules.values()){const b=bounds(m);for(const p of m.points){p.x=clampNumber(p.x,b.margin,b.w-b.margin);p.y=clampNumber(p.y,b.margin,b.h-b.margin);p.px=p.x;p.py=p.y;}paint(m);}});
  function getAnchorRect(kind){
    const m=molecules.get(kind);return m?box(m.nodes[Math.floor(m.nodes.length/2)]):null;
  }
  function spawnAt(kind,el,{dx=0,dy=0}={}){
    const sequence=getSequence(kind);if(!sequence)return;
    dock(kind);const r=box(el),lr=box(layer),mr=box(map),count=kind==='protein'?sequence.length:Math.ceil(sequence.length/3);
    const rest=kind==='rna'?54:42,cols=Math.max(1,Math.min(6,Math.floor((mr.width-72)/rest)));
    const width=(Math.min(count,cols)-1)*rest;
    const firstX=clampNumber(r.left-lr.left+r.width/2+dx-width/2,36,mr.width-36-width);
    const rows=Math.ceil(count/cols),firstY=clampNumber(r.top-lr.top+r.height/2+dy,30,mr.height-30-(rows-1)*rest);
    const positions=Array.from({length:count},(_,i)=>{const row=Math.floor(i/cols),col=i%cols;return {x:firstX+(row%2?cols-1-col:col)*rest,y:firstY+row*rest};});
    makeObject(kind,sequence,positions);
  }
  function relabel(){for(const m of molecules.values()){
    m.root.setAttribute('aria-label',L(labels[m.kind]+' desplazable'));
    const seq=getSequence(m.kind),parts=m.kind==='protein'?[...seq]:seq.match(/.{1,3}/g)||[];
    m.nodes.forEach((n,i)=>n.setAttribute('aria-label',L(labels[m.kind])+' '+parts[i]));
  }}
  return {clear,dock,getAnchorRect,spawnAt,relabel,isFloating:kind=>molecules.has(kind)};

}
if(typeof module!=='undefined')module.exports={solveMolecule,clampNumber};
