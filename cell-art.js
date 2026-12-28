/* A deliberately schematic pixel-art plant cell viewed from above. The
   low-resolution map is decorative; HTML targets provide keyboard navigation. */
function paintCellAtlas(canvas) {
  const c=canvas.getContext('2d');if(!c)return;
  const w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);
  function poly(points,color,stroke=null,width=1) {
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function line(points,color,width=2) {
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineJoin='miter';c.stroke();
  }
  const boundary=[[10,17],[18,10],[45,7],[311,7],[338,13],[351,26],[353,192],[342,213],[316,224],[37,224],[13,214],[7,190],[7,32]];
  poly(boundary,'#173c2c','#192d1d',4);
  poly([[13,22],[22,14],[45,11],[311,11],[337,18],[346,30],[348,189],[338,208],[314,219],[39,219],[19,209],[12,189],[12,35]],'#b2c76e');
  poly([[20,26],[29,20],[46,17],[309,17],[331,23],[339,34],[341,187],[331,202],[311,212],[40,212],[25,203],[19,186],[19,35]],'#5a894a');
  poly([[25,29],[33,25],[50,22],[307,22],[327,28],[334,38],[336,184],[326,198],[309,207],[42,207],[30,198],[24,183],[24,39]],'#3a7359','#265643',2);
  // Thick wall has a highlight and a darker inner membrane.
  line([[15,34],[21,25],[34,18],[309,15],[333,23]],'#d6df8e',2);
  line([[19,195],[35,211],[309,214],[331,204],[341,188]],'#315d35',2);
  // Deliberately deterministic texture (no artwork fetched from external sources).
  let seed=341;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  for(let i=0;i<100;i++){let x=30+random()*299,y=29+random()*174;c.fillStyle=i%4?'#70a67170':'#204c4780';c.fillRect(Math.floor(x),Math.floor(y),i%7===0?2:1,1);}
  // Tonoplast and the large central vacuole.
  c.save();c.globalAlpha=.30;c.translate(225,95);c.scale(.62,.62);c.translate(-225,-95);
  const vac=[[152,43],[172,30],[251,30],[281,43],[302,66],[308,102],[303,132],[284,152],[253,162],[181,165],[156,153],[145,131],[142,103],[145,72]];
  poly(vac,'#184f51','#173e3e',4);
  poly([[156,46],[174,34],[249,34],[278,47],[298,68],[304,102],[299,130],[280,148],[251,158],[183,160],[160,149],[150,128],[147,103],[151,72]],'#66b7b0','#a4d5ba',2);
  poly([[160,49],[179,39],[246,39],[275,51],[294,72],[299,103],[294,127],[276,143],[247,153],[185,155],[164,145],[155,126],[153,104],[156,76]],'#4b9eaa');
  poly([[165,54],[185,43],[245,43],[272,55],[281,65],[263,57],[245,53],[184,52],[167,63]],'#8bd1cc');
  poly([[160,123],[176,141],[205,148],[249,146],[281,135],[290,121],[285,139],[275,146],[248,153],[185,155],[164,145]],'#397d93');
  for(const [x,y,a,b] of [[189,68,35,3],[205,74,16,2],[264,114,15,2],[226,133,30,2],[170,100,10,2],[244,62,7,2]]){c.fillStyle='#87cec76b';c.fillRect(x,y,a,b);}
  c.restore();c.save();c.globalAlpha=.3;
  // Rough endoplasmic reticulum around the nucleus.
  for(let k=0;k<4;k++){
    const x=42+k*4,y=54-k*5;
    line([[x,y+9],[x+10,y],[x+34,y-2],[x+64,y+7],[x+75,y+19],[x+76,y+37]],'#174b41',5);
    line([[x,y+9],[x+10,y],[x+34,y-2],[x+64,y+7],[x+75,y+19],[x+76,y+37]],'#8bc69b',2);
    for(let i=0;i<5;i++){c.fillStyle='#ebcc8b';c.fillRect(x+12+i*9,y-1+Math.floor(i*i/4),2,2);}
  }
  // Mitochondria, recognisable internal cristae rather than generic dots.
  function mito(x,y,flip=false) {
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    poly([[-17,-6],[-11,-11],[8,-11],[16,-6],[19,1],[14,9],[4,12],[-12,9],[-18,4]],'#854b3c','#234d41',2);
    poly([[-14,-5],[-10,-8],[7,-8],[13,-4],[15,1],[11,7],[4,9],[-10,7],[-14,3]],'#eea66d','#ffd18a',1);
    line([[-11,-3],[-7,-6],[-6,5],[-1,5],[0,-5],[4,-5],[5,6],[9,4],[12,-2]],'#a95543',2);
    c.restore();
  }
  mito(75,159);mito(297,177,true);mito(111,35,true);
  // Golgi stack and its small transport vesicles.
  for(let k=0;k<4;k++){
    line([[107,183+k*4],[118,180+k*4],[132,180+k*4],[143,186+k*4]],'#394e45',5);
    line([[107,183+k*4],[118,180+k*4],[132,180+k*4],[143,186+k*4]],k%2?'#e4ad65':'#c78355',2);
  }
  c.fillStyle='#e6ac73';for(const [x,y] of [[103,180],[149,195],[151,182],[105,202]])c.fillRect(x,y,3,3);
  // Free ribosomes and vesicles in the peripheral cytoplasm.
  for(const [x,y] of [[38,106],[40,124],[129,104],[134,133],[168,183],[199,191],[219,176],[308,148],[319,109],[317,70],[304,42],[90,200],[63,41]]){
    c.fillStyle='#2e5650';c.fillRect(x-1,y-1,5,4);c.fillStyle='#c2df9d';c.fillRect(x,y,2,2);c.fillStyle='#e3bb72';c.fillRect(x+2,y+2,2,1);
  }
  c.restore();
}
function drawFoldedPeptide(canvas,sequence,colorFor,names) {
  const c=canvas.getContext('2d');if(!c)return;
  const w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);
  const pts=[],n=sequence.length;
  // Serpentine, explicitly an illustration rather than a prediction.
  const count=Math.max(1,Math.min(n,30)),cols=Math.min(10,Math.max(3,Math.ceil(Math.sqrt(count*2.7)))),rows=Math.ceil(count/cols);
  const dx=Math.min(21,(w-32)/Math.max(1,cols-1)),dy=Math.min(20,(h-18)/Math.max(1,rows-1));
  for(let i=0;i<count;i++){
    if(count<=6){const angle=-Math.PI*.82+i/(count-1||1)*Math.PI*1.4;pts.push([w/2+Math.cos(angle)*27,h/2+Math.sin(angle)*23]);}
    else {const row=Math.floor(i/cols),col=i%cols,x=(w-(cols-1)*dx)/2+(row%2?cols-1-col:col)*dx,y=(h-(rows-1)*dy)/2+row*dy+Math.sin(i*1.6)*3;pts.push([x,y]);}
  }
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle='#d4c896';c.lineWidth=4;c.stroke();
  for(let i=0;i<pts.length;i++){const [x,y]=pts[i],r=Math.min(9,dx/2);c.fillStyle='#263f37';c.fillRect(x-r-1,y-r-1,r*2+2,r*2+2);c.fillStyle=colorFor(sequence[i]);c.fillRect(x-r,y-r,r*2,r*2);c.fillStyle='#183221';c.font='bold 8px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(sequence[i],x,y);}
}
