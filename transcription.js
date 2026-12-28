/* A schematic, nucleotide-resolved transcription bubble. DNA moves under a
   stationary enzyme; in the DNA frame the enzyme advances 3′ → 5′ on the template.
   The non-template strand is diverted, and the short DNA–RNA hybrid dissociates
   as the growing RNA emerges. All positions are in CSS pixels. */
const bubbleSmooth = t => {t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
function bubbleGeometry(dx,pitch) {
  const opening=bubbleSmooth((5.4*pitch-Math.abs(dx))/(3.1*pitch));
  return {opening,coding:66-23*opening,template:100-7*opening};
}
let polAtlas=null;
if(typeof Image!=='undefined'){polAtlas=new Image();polAtlas.src='assets/molecular-sprites.webp';}
function drawTranscription(canvas,coding,template,rna,position,released=0,phase={}) {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(2,window.devicePixelRatio||1);
  const W=Math.round(w*scale),H=Math.round(h*scale);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
  const cx=w/2,pitch=w<260?14:17,tw=pitch-2,th=17;
  const colors={A:'#b8dc70',T:'#e6ae6e',U:'#f7d789',G:'#67c9b2',C:'#e99c92'};
  const engagement=(phase.binding??1)*(1-(phase.leaving??0));
  const xOf=i=>cx+(i-position)*pitch;
  const geometry=x=>{
    const g=bubbleGeometry(x-cx,pitch),opening=g.opening*engagement;
    return {opening,coding:66-23*opening,template:100-7*opening};
  };
  const strandColor={coding:'#86ccb5',template:'#e3c17b',rna:'#a8dcea'};
  const visible=x=>x>-pitch*3&&x<w+pitch*3;
  const dnaPoints=[...coding].map((base,i)=>{
    const x=xOf(i),g=geometry(x);
    return {x,...g,base,templateBase:template[i]};
  });
  const rnaPoints=[...rna].map((base,i)=>{
    const x=xOf(i),distance=Math.max(0,cx-x);
    const t=bubbleSmooth((distance-1.6*pitch)/(2.9*pitch));
    const out=t+(1-t)*released;
    const g=geometry(x);
    return {x,y:(g.template+25)*(1-out)+153*out,base,out};
  });
  function stroke(points,key,color,offset=0,width=3) {
    if(!points.length)return;
    ctx.beginPath();
    for(let i=0;i<points.length;i++){
      const p=points[i],x=p.x,y=p[key]+offset;
      if(i===0)ctx.moveTo(x-tw/2,y);else ctx.lineTo(x,y);
      if(i===points.length-1)ctx.lineTo(x+tw/2,y);
    }
    ctx.lineWidth=width;ctx.lineJoin='round';ctx.strokeStyle=color;ctx.stroke();
  }
  function tile(x,y,b,active=false){
    if(!visible(x))return;
    const l=Math.round(x-tw/2),top=Math.round(y-th/2);
    ctx.fillStyle=active?'#fff5b6':'#142b28';ctx.fillRect(l-1,top-1,tw+2,th+2);
    ctx.fillStyle=colors[b]||'#b7c8ac';ctx.fillRect(l,top,tw,th);
    ctx.fillStyle='#ffffff45';ctx.fillRect(l+1,top+1,tw-2,2);
    ctx.fillStyle='#10271e';ctx.font='bold 11px ui-monospace, monospace';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b,x,y+.5);
  }
  function bonds(x,y1,y2,n,alpha){
    if(alpha<.04||!visible(x)||y2<=y1)return;
    ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle='#c8e3b2';ctx.lineWidth=1;
    ctx.setLineDash([2,2]);
    for(let j=0;j<n;j++){
      const xx=Math.round(x+(j-(n-1)/2)*3)+.5;
      ctx.beginPath();ctx.moveTo(xx,y1);ctx.lineTo(xx,y2);ctx.stroke();
    }
    ctx.restore();
  }
  function label(t,x,y,color,align='left'){
    ctx.font='600 11px system-ui, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.fillStyle='#183c3b';const size=ctx.measureText(t).width;
    ctx.fillRect(x-(align==='right'?size:0)-2,y-6,size+4,12);
    ctx.fillStyle=color;ctx.fillText(typeof L==='function'?L(t):t,x,y);
  }
  // The enzyme physically approaches, holds the template in its active region,
  // and departs at the end of the coding fragment.
  const bound=phase.binding??1,leave=phase.leaving??0;
  const px=cx-58*(1-bound)+52*leave,py=107+43*(1-bound)-33*leave;
  const pw=112,ph=102;
  ctx.save();ctx.globalAlpha=1-.55*leave;ctx.imageSmoothingEnabled=false;
  if(polAtlas?.complete&&polAtlas.naturalWidth){
    const sw=polAtlas.width/3,sh=polAtlas.height/2;
    ctx.drawImage(polAtlas,sw,0,sw,sh,Math.round(px-pw/2),Math.round(py-ph/2),pw,ph);
  }else{
    ctx.fillStyle='#397869';ctx.beginPath();ctx.ellipse(px,py,pw*.41,ph*.40,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#a1c574';ctx.beginPath();ctx.ellipse(px+17,py-13,25,20,0,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
  // The helix opens locally; the unpaired coding strand passes above the enzyme.
  for(const p of dnaPoints)bonds(p.x,p.coding+10,p.template-10,
    p.base==='A'||p.base==='T'?2:3,1-p.opening);
  stroke(dnaPoints,'coding','#1a3831',-11,6);
  stroke(dnaPoints,'coding',strandColor.coding,-11);
  stroke(dnaPoints,'template','#302d23',10,6);
  stroke(dnaPoints,'template',strandColor.template,10);
  // Only nascent RNA still within the active region remains paired to the template.
  for(let i=0;i<rnaPoints.length;i++){
    const p=rnaPoints[i],d=dnaPoints[i];
    if(d&&d.opening>.3)bonds(p.x,d.template+10,p.y-10,
      p.base==='A'||p.base==='U'?2:3,(1-p.out)*d.opening);
  }
  stroke(rnaPoints,'y','#193a37',11,6);stroke(rnaPoints,'y',strandColor.rna,11);
  // Active site: indicate one currently read nucleotide, not a codon-sized slit.
  const active=Math.floor(position+.5);
  for(let i=0;i<dnaPoints.length;i++){
    const p=dnaPoints[i];
    tile(p.x,p.coding,p.base);
    tile(p.x,p.template,p.templateBase,i===active&&p.opening>.8&&released===0);
  }
  for(const p of rnaPoints)tile(p.x,p.y,p.base);
  const incoming=phase.incoming;
  if(incoming&&incoming.base&&incoming.p<1){
    const q=bubbleSmooth(incoming.p),x0=cx+Math.min(78,w*.22),y0=Math.min(h-22,165);
    const targetX=xOf(incoming.index),targetY=geometry(targetX).template+25;
    const x=x0+(targetX-x0)*q,y=y0+(targetY-y0)*q-Math.sin(Math.PI*q)*8;
    ctx.save();ctx.globalAlpha=.55+.45*q;tile(x,y,incoming.base,true);ctx.restore();
    if(w>360&&incoming.p<.35)label('Ribonucleótido',Math.min(w-8,x0+13),y0-12,'#d3ead5','right');
  }
  const first=dnaPoints[0],last=dnaPoints[dnaPoints.length-1];
  if(first&&first.x>22&&first.x<w-8){label('5′',first.x-12,first.coding,strandColor.coding,'right');label('3′',first.x-12,first.template,strandColor.template,'right');}
  if(last&&last.x<w-22&&last.x>8){label('3′',last.x+12,last.coding,strandColor.coding);label('5′',last.x+12,last.template,strandColor.template);}
  const rFirst=rnaPoints[0],rLast=rnaPoints[rnaPoints.length-1];
  if(rFirst&&rFirst.x>22&&rFirst.x<w-8)label('5′',rFirst.x-12,rFirst.y,strandColor.rna,'right');
  if(rLast&&rLast.x<w-22&&rLast.x>8)label('3′',rLast.x+12,rLast.y,strandColor.rna);
  label('ADN codificante',8,27,strandColor.coding);
  label('ADN molde',8,121,strandColor.template);
  label('ARNm · 5′ → 3′',8,h-12,strandColor.rna);
}
if(typeof module!=='undefined')module.exports={bubbleGeometry};
