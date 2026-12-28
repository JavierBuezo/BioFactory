/* Translation schematic: the mRNA runs between the large and small subunits,
   a cognate tRNA pairs its anticodon, the chain is transferred and emerges. */
let ribAtlas=null;
if(typeof Image!=='undefined'){ribAtlas=new Image();ribAtlas.src='assets/molecular-sprites.webp';}
function drawTranslation(canvas,rna,protein,index,progress,amino,anti,colorFor,names,release=false,assembly=null) {
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const scale=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*scale),H=Math.round(h*scale);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  const c=canvas.getContext('2d');if(!c)return;
  c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
  const cx=w/2, step=w<280?45:53, pitch=(step-5)/3, yRNA=h*.66, yAnti=yRNA-24;
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const stopping=amino==='*';
  const assembling=assembly!==null,ap=assembly?.progress??1;
  const dockRNA=assembling?ease((ap-.12)/.38):1;
  const smallDock=assembling?ease(ap/.34):1;
  const largeDock=assembling?ease((ap-.53)/.47):1;
  const shift=assembling?-1.65*(1-dockRNA):stopping?0:release?1.8*progress:ease((progress-.77)/.23);
  const opening=stopping&&release?ease(progress):0;
  const xOf=i=>cx+(i-index-shift)*step;
  const colors={A:'#b8dc70',U:'#f7d789',G:'#67c9b2',C:'#e99c92'};
  function text(t,x,y,col='#d8efc9',align='left',size=11,mono=false){
    c.fillStyle=col;c.font='600 '+size+'px '+(mono?'ui-monospace, monospace':'system-ui, sans-serif');c.textAlign=align;c.textBaseline='middle';c.fillText(typeof L==='function'?L(t):t,x,y);
  }
  function tile(x,y,b,hi=false){
    const l=Math.round(x-(pitch-2)/2),top=Math.round(y-8),bw=Math.round(pitch-2);
    c.fillStyle=hi?'#fff5b6':'#18312a';c.fillRect(l-1,top-1,bw+2,18);
    c.fillStyle=colors[b]||'#98c8ba';c.fillRect(l,top,bw,16);
    c.fillStyle='#ffffff45';c.fillRect(l+1,top+1,bw-2,2);
    text(b,x,y,'#142d22','center',11,true);
  }
  function codon(s,x,y,hi=false){for(let n=0;n<s.length;n++)tile(x+(n-1)*pitch,y,s[n],hi);}
  function connect(points,col,width){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=width;c.lineJoin='round';c.stroke();
  }
  function bead(x,y,a,r=10){
    c.fillStyle='#1f392e';c.fillRect(Math.round(x-r-1),Math.round(y-r-1),r*2+2,r*2+2);
    c.fillStyle=colorFor(a);c.fillRect(Math.round(x-r),Math.round(y-r),r*2,r*2);
    c.fillStyle='#ffffff48';c.fillRect(x-r+1,y-r+1,r*2-2,2);
    text(names[a]||a,x,y,'#193124','center',r<10?9:10);
  }
  // The small subunit arrives first; the larger subunit joins only after RNA docking.
  const subW=Math.min(185,w*.56);
  const sx=cx-36*(1-smallDock),sy=yRNA+9+opening*16+20*(1-smallDock);
  const lx=cx+Math.min(85,w*.2)*(1-largeDock),ly=yRNA-92-opening*20-46*(1-largeDock);
  if(ribAtlas?.complete&&ribAtlas.naturalWidth){
    const sw=ribAtlas.width/3,sh=ribAtlas.height/2,cut=sh*.58;
    c.save();c.globalAlpha=assembling ? .4+.6*smallDock : 1;
    c.drawImage(ribAtlas,sw*2,cut,sw,sh-cut,sx-subW*.43,sy,subW*.86,58);c.restore();
    c.save();c.globalAlpha=largeDock;
    c.drawImage(ribAtlas,sw*2,0,sw,cut,lx-subW/2,ly,subW,88);c.restore();
  }else{
    c.save();c.globalAlpha=assembling ? .4+.6*smallDock : 1;
    c.fillStyle='#a1bd64';c.beginPath();c.ellipse(sx,sy+23,subW*.39,23,0,0,Math.PI*2);c.fill();c.restore();
    c.save();c.globalAlpha=largeDock;
    c.fillStyle='#387e6a';c.beginPath();c.ellipse(lx,ly+47,subW*.47,39,0,0,Math.PI*2);c.fill();c.restore();
  }
  const triplets=rna.match(/.{1,3}/g)||[];
  if(triplets.length){const left=xOf(0)-step/2,right=xOf(triplets.length-1)+step/2;connect([[left,yRNA+10],[right,yRNA+10]],'#b9dbcf',3);}
  // RNA is fed in 5′→3′ (the molecule moves left under the stationary machine).
  triplets.forEach((s,j)=>{
    const x=xOf(j);if(x<=-step||x>=w+step)return;
    c.save();if(stopping&&j>index)c.globalAlpha=.38;
    if(stopping&&j===index){
      c.fillStyle='#ffae96';c.fillRect(Math.round(x-step/2),Math.round(yRNA-13),step,26);
      c.fillStyle='#743e38';c.fillRect(Math.round(x-step/2+2),Math.round(yRNA-11),step-4,22);
    }
    codon(s,x,yRNA,j===index&&(!release||stopping));c.restore();
  });
  function tRNA(x,s,a,alpha=1,depart=0,loaded=true){
    if(!s||!a||a==='*')return;
    c.save();c.globalAlpha=alpha;
    const top=yAnti-51-depart,stemBottom=yAnti-10-depart;
    // Stylised cloverleaf, acceptor stem at top and anticodon loop at bottom.
    const stem=[[x,top],[x,stemBottom]],left=[[x,top+18],[x-12,top+14],[x-17,top+24],[x-12,top+31],[x,top+26]],right=[[x,top+18],[x+12,top+14],[x+17,top+24],[x+12,top+31],[x,top+26]];
    for(const pts of [stem,left,right]){connect(pts,'#1b493c',7);connect(pts,'#aed680',4);}
    codon(s,x,yAnti-depart);
    if(depart===0){c.setLineDash([2,2]);for(let k=-1;k<=1;k++){const xx=x+k*pitch;connect([[xx,yAnti+9],[xx,yRNA-9]],'#edf3b1',1);}c.setLineDash([]);}
    if(loaded)bead(x,top-5,a,9);c.restore();
  }
  const prev=index-1,prevC=triplets[prev],prevA=prevC?code[prevC]:null;
  const currentX=xOf(index),prevX=xOf(prev);
  if(!assembling&&!release&&prev>=0&&(stopping||progress<.68))tRNA(prevX,complement(prevC.replaceAll('U','T')).replaceAll('T','U'),prevA,1,0,false);
  if(!assembling&&!release&&amino&&amino!=='*'&&progress>=.43){
    tRNA(currentX,anti,amino,1,0,progress<.70);
  }
  if(!release&&!stopping&&prev>=0&&progress>=.68&&progress<.92){
    const exit=(progress-.68)/.24;
    tRNA(prevX-20*exit,complement(prevC.replaceAll('U','T')).replaceAll('T','U'),prevA,1-exit,36*exit,false);
  }
  if(assembling&&assembly.initiator){
    // For AUG, the charged initiator tRNA joins the small subunit before the
    // large subunit closes. It is not charged a second time during elongation.
    const arrival=ease(ap/.27);
    const tx=cx-36*(1-smallDock);
    tRNA(tx,'UAC','M',arrival,24*(1-dockRNA),true);
  }
  // The peptide's newest residue is at the acceptor end; older residues lead
  // out of the large subunit. The N-terminus precedes the growing C-terminus.
  const tail=[...protein.slice(-6)],latest=stopping?(prevX-opening*63):release?cx-24-progress*55:progress<.70&&prev>=0?prevX:currentX;
  const anchorY=yAnti-56-(stopping?opening*35:release?20*progress:0);
  const points=tail.map((a,j)=>{const d=tail.length-1-j;return [latest-Math.min(d,4)*17-(d>4?9:0),Math.max(33,anchorY-d*8-Math.sin(d*1.35)*5),a];});
  if(points.length){
    connect(points.map(([x,y])=>[x,y]),'#e4cd9a',5);
    points.forEach(([x,y,a])=>bead(x,y,a,10));
  }
  if(stopping){
    // Protein release factor: distinct from a cloverleaf tRNA; no anticodon,
    // no amino acid. It occupies the stop site and leaves during release.
    const arrival=release?1:ease(progress/.50);
    const fx=currentX+Math.min(96,w*.24)*(1-arrival+opening*.85);
    const fy=yAnti-25-(1-arrival)*34-opening*32;
    c.save();c.globalAlpha=1-opening*.75;
    function chunk(pts,fill,stroke){
      c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(fx+x,fy+y):c.moveTo(fx+x,fy+y));c.closePath();
      c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke();
    }
    chunk([[-12,-17],[-5,-22],[7,-22],[14,-15],[12,-6],[5,-3],[6,10],[1,19],[-6,16],[-6,0],[-13,-6]],'#d59aa9','#523c47');
    chunk([[-8,-16],[-2,-19],[6,-19],[10,-14],[8,-9],[-6,-8]],'#f6c4bd','#c492a1');
    chunk([[-3,1],[4,1],[4,11],[-1,15],[-4,10]],'#b988a6','#754b6a');
    c.restore();
    // Connector highlights recognition of the complete stop triplet.
    if(!release&&arrival>.8){c.setLineDash([2,3]);connect([[currentX,fy+21],[currentX,yRNA-15]],'#f8b49f',2);c.setLineDash([]);}
  }
  if(triplets.length){const first=xOf(0)-step/2-3,last=xOf(triplets.length-1)+step/2+3;
    if(first>9&&first<w-12)text('5′',first,yRNA,'#d7f0e2','right',11,true);
    if(last>8&&last<w-12)text('3′',last,yRNA,'#d7f0e2','left',11,true);
  }
  if(points.length){
    const [nx,ny]=points[0],[ex,ey]=points.at(-1);
    if(tail.length===protein.length&&nx>19)text('N',nx-14,ny,'#f9dfad','right',10,true);
    if((!amino||release)&&ex<w-20)text('C',ex+14,ey,'#f9dfad','left',10,true);
  }
  text('ARNm · 5′ → 3′',8,h-12,'#b5e5e3');
  if(w>310){if(!assembling||largeDock>0)text('Subunidad grande',w-8,43,'#a5e0bb','right');text('Subunidad pequeña',w-8,h-12,'#e7d99c','right');}
  else text('Grande',w-8,43,'#a5e0bb','right');
  if(tail.length)text('Péptido',8,30,'#f3d9a1');
  if(stopping)text('STOP',currentX,yRNA+30+(opening*4),'#ffc6aa','center',12,true);
  else if(!assembling&&progress>=.43&&!release)text('ARNt',Math.min(w-25,currentX+30),yAnti-34,'#d7e9ae');
}
