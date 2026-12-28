/* Translation schematic: the mRNA runs between the large and small subunits,
   a cognate tRNA pairs its anticodon, the chain is transferred and emerges. */
let ribAtlas=null;
if(typeof Image!=='undefined'){ribAtlas=new Image();ribAtlas.src='assets/molecular-sprites.webp';}
function drawTranslation(canvas,rna,protein,index,progress,amino,anti,colorFor,names,release=false) {
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const scale=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*scale),H=Math.round(h*scale);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  const c=canvas.getContext('2d');if(!c)return;
  c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
  const cx=w/2, step=w<280?45:53, pitch=(step-5)/3, yRNA=h*.66, yAnti=yRNA-24;
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const shift=release?1.8*progress:ease((progress-.77)/.23);
  const xOf=i=>cx+(i-index-shift)*step;
  const colors={A:'#b8dc70',U:'#f7d789',G:'#67c9b2',C:'#e99c92'};
  function text(t,x,y,col='#d8efc9',align='left',size=10){
    c.fillStyle=col;c.font='bold '+size+'px ui-monospace, monospace';c.textAlign=align;c.textBaseline='middle';c.fillText(typeof L==='function'?L(t):t,x,y);
  }
  function tile(x,y,b,hi=false){
    const l=Math.round(x-(pitch-2)/2),top=Math.round(y-8),bw=Math.round(pitch-2);
    c.fillStyle=hi?'#fff5b6':'#18312a';c.fillRect(l-1,top-1,bw+2,18);
    c.fillStyle=colors[b]||'#98c8ba';c.fillRect(l,top,bw,16);
    c.fillStyle='#ffffff45';c.fillRect(l+1,top+1,bw-2,2);
    text(b,x,y,'#142d22','center',11);
  }
  function codon(s,x,y,hi=false){for(let n=0;n<s.length;n++)tile(x+(n-1)*pitch,y,s[n],hi);}
  function connect(points,col,width){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=width;c.lineJoin='round';c.stroke();
  }
  function bead(x,y,a,r=10){
    c.fillStyle='#1f392e';c.fillRect(Math.round(x-r-1),Math.round(y-r-1),r*2+2,r*2+2);
    c.fillStyle=colorFor(a);c.fillRect(Math.round(x-r),Math.round(y-r),r*2,r*2);
    c.fillStyle='#ffffff48';c.fillRect(x-r+1,y-r+1,r*2-2,2);
    text(names[a]||a,x,y,'#193124','center',r<10?8:9);
  }
  // Existing original pixel artwork, separated into the two physical subunits.
  const subW=Math.min(185,w*.56);
  if(ribAtlas?.complete&&ribAtlas.naturalWidth){
    const sw=ribAtlas.width/3,sh=ribAtlas.height/2,cut=sh*.58;
    c.drawImage(ribAtlas,sw*2,0,sw,cut,cx-subW/2,yRNA-92,subW,88);
    c.drawImage(ribAtlas,sw*2,cut,sw,sh-cut,cx-subW*.43,yRNA+9,subW*.86,58);
  }else{
    c.fillStyle='#387e6a';c.beginPath();c.ellipse(cx,yRNA-45,subW*.47,39,0,0,Math.PI*2);c.fill();
    c.fillStyle='#a1bd64';c.beginPath();c.ellipse(cx,yRNA+32,subW*.39,23,0,0,Math.PI*2);c.fill();
  }
  const triplets=rna.match(/.{1,3}/g)||[];
  if(triplets.length){const left=xOf(0)-step/2,right=xOf(triplets.length-1)+step/2;connect([[left,yRNA+10],[right,yRNA+10]],'#b9dbcf',3);}
  // RNA is fed in 5′→3′ (the molecule moves left under the stationary machine).
  triplets.forEach((s,j)=>{const x=xOf(j);if(x>-step&&x<w+step)codon(s,x,yRNA,j===index&&!release);});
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
  if(!release&&prev>=0&&progress<.68)tRNA(prevX,complement(prevC.replaceAll('U','T')).replaceAll('T','U'),prevA,1,0,false);
  if(!release&&amino&&amino!=='*'&&progress>=.43){
    tRNA(currentX,anti,amino,1,0,progress<.70);
  }
  if(!release&&prev>=0&&progress>=.68&&progress<.92){
    const exit=(progress-.68)/.24;
    tRNA(prevX-20*exit,complement(prevC.replaceAll('U','T')).replaceAll('T','U'),prevA,1-exit,36*exit,false);
  }
  // The peptide's newest residue is at the acceptor end; older residues lead
  // out of the large subunit. The N-terminus precedes the growing C-terminus.
  const tail=[...protein.slice(-6)],latest=release?cx-24-progress*55:progress<.70&&prev>=0?prevX:currentX;
  const anchorY=yAnti-56-(release?20*progress:0);
  const points=tail.map((a,j)=>{const d=tail.length-1-j;return [latest-Math.min(d,4)*17-(d>4?9:0),Math.max(33,anchorY-d*8-Math.sin(d*1.35)*5),a];});
  if(points.length){
    connect(points.map(([x,y])=>[x,y]),'#e4cd9a',5);
    points.forEach(([x,y,a])=>bead(x,y,a,10));
  }
  text('ARNm · 5′ → 3′',8,h-12,'#b5e5e3');
  if(w>310){text('Subunidad grande',w-8,43,'#a5e0bb','right');text('Subunidad pequeña',w-8,h-12,'#e7d99c','right');}
  else text('Grande',w-8,43,'#a5e0bb','right');
  if(tail.length)text('Péptido',8,30,'#f3d9a1');
  if(amino==='*')text('STOP',cx,yAnti-10,'#ffc6aa','center',12);
  else if(progress>=.43&&!release)text('ARNt',Math.min(w-25,currentX+30),yAnti-34,'#d7e9ae');
}
