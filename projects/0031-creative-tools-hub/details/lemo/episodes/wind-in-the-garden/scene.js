/* Original film direction, garden generators and performance by this study.
   Brush material and plant utilities: Lemo-Opuscar by Lemomo, MIT; see CREDITS. */
const cv = document.getElementById('film'), ctx = cv.getContext('2d');
const params = new URLSearchParams(location.search);
let CFG, PAPER_IMG, CAM, trees = [], herbs = [], stones = [], flowers = [], stillLayers = [], pondStrokes = [];
const TAU = Math.PI * 2;
const off = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const brush = (S, pts, width, color, a = .7, extra = {}) => S.push(mk(pts, width, color, {a, ...extra}));
const stroke = (S,x0,y0,x1,y1,bend,w,col,a=.7,extra={}) => brush(S,qcurve(x0,y0,x1,y1,bend,14),w,col,a,extra);
const stamp = S => ({S, cache:sprite(S)});
const revised = () => CFG.material === 'pooled-wash';
function washSheet(polygons){
  const c=off(3500,1450),g=c.getContext('2d');g.translate(400,0);
  withSeed(983,()=>{for(const {points,color,alpha} of polygons)for(let j=0;j<3;j++){
    g.beginPath();points.forEach(([x,y],i)=>{const xx=x+rnd(-11,11),yy=(i===0||i===points.length-1?1450:y)+rnd(-9,9);i?g.lineTo(xx,yy):g.moveTo(xx,yy);});g.closePath();g.fillStyle=rgba(color,alpha/3);g.fill();
  }});
  const mist=g.createLinearGradient(0,565,0,815);mist.addColorStop(0,'rgba(0,0,0,1)');mist.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=mist;g.fillRect(-400,0,3500,1450);
  return {S:[],cache:{cv:c,x0:-400,y0:0}};
}
function paintObj(c,o,p=1){if(p<=0)return;if(p>=1)c.drawImage(o.cache.cv,o.cache.x0,o.cache.y0);else drawList(c,o.S,p);}

function makeTree(sc,seed,willow=false){return withSeed(seed,()=>{
  const S=[], woody=[], leaves=[], h=470*sc, palette=CFG.palette.leaf;
  stroke(woody,0,0,-20*sc,-h*.76,25*sc,26*sc,'#756853',.72,{prof:'trunk'});
  stroke(woody,3*sc,-5*sc,-8*sc,-h*.71,11*sc,7*sc,'#a69c7b',.6,{prof:'tip'});
  for(let j=0;j<8;j++){
    const x=(j-3.3)*42*sc, y=-h*(.6+Math.sin(j/7*Math.PI)*.35);
    stroke(woody,-16*sc,-h*.44,x,y,25*sc,9*sc,'#736950',.62,{prof:'tip'});
    for(let k=0;k<3;k++){
      const tx=x+rnd(-65,65)*sc, ty=y+rnd(-36,30)*sc;
      stroke(woody,x,y,tx,ty,rnd(-15,15),3*sc,'#6c7155',.48,{prof:'tip'});
      clump(leaves,tx,ty,62*sc,30,palette,{l0:14*sc,l1:37*sc,w0:9*sc,w1:19*sc,sy:.57,a0:.34,a1:.69});
      if(willow)for(let r=0;r<4;r++){
        let xx=tx+rnd(-37,37)*sc, yy=ty+rnd(0,20)*sc, len=rnd(60,160)*sc;
        stroke(leaves,xx,yy,xx+12*sc,yy+len,-18*sc,2.1*sc,'#7d9067',.6,{prof:'tip',nb:0});
        for(let z=0;z<5;z++){let f=z/5;stroke(leaves,xx+f*12*sc,yy+len*f,xx+f*12*sc+14*sc,yy+len*f+19*sc,3,5.2*sc,pick(palette),.6,{prof:'leaf',nb:0});}
      }
    }
  }
  S.push(...woody,...leaves);return stamp(S);
});}

function makeHouse(){return withSeed(101,()=>{
  const S=[];
  for(let i=0;i<18;i++){let y=-90+i*6;stroke(S,-104,y,106,y,4,14,'#c8b88f',.42,{prof:'even'});}
  for(let i=0;i<12;i++){let d=i*6;stroke(S,-137+d*.4,-86-d*.7,20,-180+d*.3,-5,13,'#687a74',.54,{prof:'even'});stroke(S,20,-180+d*.3,140-d*.25,-91-d*.6,6,13,'#78857d',.52,{prof:'even'});}
  for(const x of [-65,50]){for(let i=0;i<6;i++)stroke(S,x,-66+i*7,x+33,-66+i*7,0,10,'#665f4b',.64,{prof:'even'});stroke(S,x+3,-49,x+30,-49,0,6,'#d7ba76',.74,{prof:'even'});}
  stroke(S,-14,0,-14,-60,0,25,'#6b725e',.7,{prof:'even'});
  stroke(S,-103,0,106,0,0,10,'#857f65',.55,{prof:'even'});
  return stamp(S);
});}
function makeBridge(){return withSeed(182,()=>{
  const S=[];
  for(let i=0;i<15;i++)stroke(S,-140,-10-i*3,140,-10-i*3,-40,9,'#a9a68d',.42,{prof:'even'});
  stroke(S,-140,-55,140,-55,-62,8,'#727e70',.65,{prof:'even'});
  for(let i=0;i<7;i++){let x=-126+i*42,y=-55-30*(1-(x/140)**2);stroke(S,x,y,x,y+40,0,5,'#727e70',.62,{prof:'even'});}
  stroke(S,-140,-84,140,-84,-57,5,'#7d8774',.7,{prof:'even'});
  return stamp(S);
});}
function makeRock(sc){return withSeed(Math.round(sc*1000),()=>{
  let S=[];for(let i=0;i<9;i++){let y=-i*4*sc,w=Math.sqrt(Math.max(0,1-(i/10)**2))*40*sc;stroke(S,-w,y,w,y,-5*sc,10*sc,pick(['#a6aaa0','#929e94','#bac0b0']),.48,{prof:'leaf'});}return stamp(S);
});}
function makeFlower(sc,seed){return withSeed(seed,()=>{
  const S=[], h=rnd(70,125)*sc,x=rnd(-16,16)*sc;
  stroke(S,0,0,x,-h,9*sc,2.4*sc,'#697f57',.8,{prof:'tip',nb:0});
  for(let k=0;k<3;k++){const y=-h*(.25+k*.15),side=k%2?-1:1;stroke(S,x*.4,y,x*.4+side*25*sc,y-16*sc,2,8*sc,'#819364',.7,{prof:'leaf',nb:0});}
  const cols=['#d3b17b','#e2cc9d','#c8a678'];
  for(let k=0;k<7;k++){let a=k/7*TAU;stroke(S,x,-h,x+Math.cos(a)*14*sc,-h+Math.sin(a)*14*sc,3,10*sc,pick(cols),.72,{prof:'leaf',nb:0});}
  stroke(S,x-3*sc,-h,x+4*sc,-h,0,7*sc,'#8d8052',.8,{prof:'leaf',nb:0});
  return stamp(S);
});}
function makeLand(){return withSeed(CFG.seed,()=>{
  const sky=[],hill=[],ground=[],bank=[],river=[];
  for(let i=0;i<38;i++){let y=175+i*9;stroke(sky,-450,y,3050,y,rnd(-50,50),25,'#d0d8cc',.05,{prof:'leaf',rough:.35});}
  for(let z=0;!revised()&&z<3;z++)for(let i=0;i<22;i++){
    const x=-400+i*170, h=100+80*fbm(i*.6+z*12), y=585-z*60;
    stroke(hill,x,y,x+340,y,-h,94-z*12,['#9eafa2','#b3bdb0','#c7cbbb'][z],.13,{prof:'leaf'});
  }
  if(revised()){
    for(let i=0;i<330;i++){const x=rnd(-200,2900),y=rnd(690,1160),len=rnd(65,230);stroke(ground,x,y,x+len,y+rnd(-12,12),rnd(-28,28),rnd(18,47),pick(['#a6b18b','#bbc29b','#cabc97','#8fa182']),rnd(.07,.18),{prof:'leaf',rough:.4});}
  }else for(let i=0;i<55;i++){const y=670+i*8;stroke(ground,-300,y,3000,y,rnd(-65,50),24,pick(['#a3b18b','#bbc09c','#d3c7a0']),.12,{prof:'leaf'});}
  const riverX=y=>1480-(y-680)*.95+Math.sin((y-680)/210)*95;
  for(let y=680;y<1300;y+=7){let x=riverX(y),w=35+(y-680)*.48;stroke(river,x-w,y,x+w,y,rnd(-4,4),18,CFG.palette.water,.25,{prof:'leaf',rough:.4});}
  for(let side of [-1,1])for(let y=700;y<1280;y+=15){let x=riverX(y)+side*(45+(y-680)*.48);stroke(bank,x-15,y,x+55,y,-8,20,pick(CFG.palette.leaf),.22,{prof:'leaf'});}
  const path=[];for(let y=700;y<1100;y+=10){let x=620+(y-700)*.42;stroke(path,x-68,y,x+85,y,-7,20,'#d0b78b',.22,{prof:'leaf'});}
  stillLayers=[stamp(sky),stamp(hill),stamp(ground),stamp(river),stamp(bank),stamp(path)];
  if(revised()){
    stillLayers[1]=washSheet([
      {points:[[-400,620],[-400,480],[-80,420],[180,435],[390,335],[620,380],[870,310],[1130,350],[1360,285],[1550,365],[1830,300],[2120,370],[2480,340],[2940,420],[3100,620]],color:'#b9c2b2',alpha:.43},
      {points:[[-400,645],[-400,540],[-90,450],[180,505],[470,435],[720,485],[965,395],[1280,470],[1530,410],[1740,460],[2020,390],[2320,480],[2600,445],[3100,535],[3100,645]],color:'#9cad9c',alpha:.30},
      {points:[[-400,680],[-400,610],[-70,555],[230,590],[510,530],[800,580],[1060,540],[1370,605],[1690,560],[2010,600],[2400,540],[2740,600],[3100,575],[3100,680]],color:'#91a58c',alpha:.18}
    ]);
  }
  for(let i=0;i<62;i++){let x=rnd(1050,1560),y=rnd(765,1110);pondStrokes.push(mk(qcurve(x-20,y,x+40,y,1,10),rnd(1,3),'#587f88',{a:rnd(.15,.4),prof:'leaf',nb:0}));}
});}
let HOUSE, BRIDGE;
function buildGarden(){
  makeLand();HOUSE=makeHouse();BRIDGE=makeBridge();
  trees=[{x:2040,y:780,s:1.12,o:makeTree(1.12,123,true),start:13.8,end:17.8},{x:1730,y:705,s:.47,o:makeTree(.47,456),start:9.8,end:11.3},{x:195,y:745,s:.52,o:makeTree(.52,789),start:-1,end:.8}];
  withSeed(521,()=>{
    for(let i=0;i<(revised()?230:160);i++){
      const x=rnd(80,2500),y=rnd(752,1110);if(x>960&&x<1550&&y>810)continue;
      const s=rnd(.45,1.25)*(y/1000);let p=revised()&&i%4===0?shrub(s*.45,CFG.palette.leaf):tussock(s,CFG.palette.leaf,Math.round(rnd(11,19)));
      herbs.push({x,y,s,phase:rnd(0,TAU),o:stamp(p.S),start:Math.max(0,(x-600)/180+2),end:Math.max(1,(x-600)/180+3.2)});
    }
    for(let i=0;i<48;i++){const x=rnd(700,1090),y=rnd(820,1015),s=rnd(.45,.95);flowers.push({x,y,s,phase:rnd(0,TAU),o:makeFlower(s,800+i)});}
    for(let i=0;i<13;i++){const x=rnd(1160,1660),y=rnd(780,1060),s=rnd(.4,.8);stones.push({x,y,o:makeRock(s)});}
  });
  herbs.sort((a,b)=>a.y-b.y);flowers.sort((a,b)=>a.y-b.y);
}

function wind(t,x){const w=CFG.wind;const at=w.gustAt+(x-600)/1800*w.travelSeconds;return (.3+.7*Math.exp(-(((t-at)/2.3)**2)))*(.72+Math.sin(t*1.3-x*.002)*.28);}
function placed(o,x,y,t,p,sway=0,phase=0){ctx.save();ctx.translate(x,y);const flow=revised()?(.65+.25*Math.sin(t*1.15+phase*.2)+.1*Math.sin(2.7*t+phase)):(.75*Math.sin(t*1.15+phase)+.25*Math.sin(2.7*t+phase*2));ctx.transform(1,0,sway*flow,1,0,0);paintObj(ctx,o,p);ctx.restore();}
function traveler(c,t,model=false){return withSeed(707,()=>{
  const S=[], walk=model?0:1-ss(seg(t,1.0,2.6)),phase=t*7.2;
  const reach=ss(seg(t,3.0,5.0))*CFG.person.armReach;
  const sway=wind(t,610), bob=Math.sin(phase)*3*walk;
  const limb=(ax,ay,bx,by,w,col)=>stroke(S,ax,ay,bx,by,2,w,col,.83,{prof:'even',nb:3});
  limb(-10,-68, -15+Math.sin(phase)*15*walk,-5,16,'#52676a');limb(10,-68,15-Math.sin(phase)*15*walk,-5,17,'#637779');
  limb(-18+Math.sin(phase)*15*walk,-3,-2+Math.sin(phase)*15*walk,-3,9,'#56584e');limb(12-Math.sin(phase)*15*walk,-3,31-Math.sin(phase)*15*walk,-3,9,'#56584e');
  for(let i=0;i<8;i++)stroke(S,-25+i*7,-71, -19+i*5,-160+bob,-2,15,'#7f947c',.57,{prof:'even'});
  limb(-15,-144, -31,-109+Math.sin(phase)*7*walk,14,'#687f6e');limb(-31,-109,-22,-81,12,'#7d9279');
  const handX=lerp(24,76,reach), handY=lerp(-88,-152,reach), elbowX=lerp(32,42,reach),elbowY=lerp(-114,-126,reach);
  limb(19,-145,elbowX,elbowY,17,'#7e957c');limb(elbowX,elbowY,handX,handY,13,'#8c9f82');limb(handX,handY,handX+12,handY-3,8,'#c8a782');
  stroke(S,-3,-162,8,-181,-1,17,'#c5a987',.85,{prof:'even',nb:0});
  for(let i=0;i<5;i++)stroke(S,-15+i*6,-181, -15+i*6,-208,-3,13,'#cbb391',.58,{prof:'leaf',nb:0});
  stroke(S,-16,-195,10,-211,-13,22,'#5a5a4d',.82,{prof:'leaf'});stroke(S,-17,-193,-19,-175,-2,16,'#626151',.8,{prof:'leaf'});
  stroke(S,13,-193,19,-192,0,4,'#b29474',.8,{prof:'leaf',nb:0});stroke(S,12,-199,15,-199,0,2,'#4d5147',.8,{prof:'even',nb:0});
  stroke(S,-14,-164,21,-164,0,10,CFG.palette.accent,.85,{prof:'even'});
  const scarf=[];for(let k=0;k<7;k++){let u=k/6;scarf.push([5+u*62,-162+u*24+(Math.sin(t*2.4-u*3)*8*sway)*u]);}brush(S,scarf,12,CFG.palette.accent,.83,{prof:'tip'});
  stroke(S,-26,-125,14,-78,0,3,'#97875e',.6,{prof:'even',nb:0});stroke(S,-26,-94,-13,-80,0,29,'#b8a077',.7,{prof:'leaf'});
  drawList(c,S,model?1:lerp(.6,1,ss(seg(t,0,1.5))));
});}
function camera(t){return CAM.map(f=>f(t));}
function lettering(t){
  const title=CFG.title, endFade=1-ss(seg(t,23.5,24));
  const text=(str,x,y,size,alpha,progress=1)=>{
    ctx.save();ctx.globalAlpha=alpha;ctx.font=`400 ${size}px GardenSerif`;ctx.fillStyle=INK;ctx.textAlign='left';ctx.shadowColor=PAPER;ctx.shadowBlur=15;
    const width=ctx.measureText(str).width;ctx.beginPath();ctx.rect(x-18,y-size-12,(width+45)*progress,size+40);ctx.clip();ctx.fillText(str,x,y);ctx.restore();
  };
  const a=ss(seg(t,title.start,title.start+.8))*(1-ss(seg(t,title.end-.6,title.end)));
  text('风来小庭',title.x,title.y,title.size,a,ss(seg(t,title.start,title.start+1.4)));
  if(a>.01){ctx.save();ctx.globalAlpha=a*.45;ctx.font='23px GardenSerif';ctx.fillStyle=INK2;ctx.fillText('手记 · 2026',title.x+3,title.y+46);ctx.restore();}
  for(const n of CFG.notes){let p=ss(seg(t,n.start,n.start+.9)),alpha=p*(1-ss(seg(t,n.end-.5,n.end)))*endFade;
    text(n.text,n.x,n.y,34,alpha*.78,p);
    if(alpha>.01){ctx.save();ctx.globalAlpha=alpha*.4;ctx.strokeStyle=INK2;ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(n.x,n.y+18);ctx.quadraticCurveTo(n.x+85,n.y+23,n.x+180,n.y+19);ctx.stroke();ctx.restore();}
  }
}
function render(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(PAPER_IMG,0,0,cv.width,cv.height);ctx.scale(cv.width/W,cv.height/H);
  if(params.has('model')){
    const tt=[0,3.6,5.8];for(let i=0;i<3;i++){ctx.save();ctx.translate(420+i*520,815);ctx.scale(2.4,2.4);traveler(ctx,tt[i],true);ctx.restore();}return;
  }
  let [cx,cy,z]=camera(t);ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-cx,-cy);
  for(let i=0;i<stillLayers.length;i++){ctx.save();ctx.globalAlpha=i<2?1:.94;paintObj(ctx,stillLayers[i]);ctx.restore();}
  for(const tr of trees.filter(x=>x.s<.6))placed(tr.o,tr.x,tr.y,t,ss(seg(t,tr.start,tr.end)),.004);
  placed(HOUSE,1645,717,t,ss(seg(t,7.5,9.2)));placed(BRIDGE,1340,840,t,ss(seg(t,8.3,10.2)));
  for(const r of stones)placed(r.o,r.x,r.y,t,ss(seg(t,8,9.5)));
  for(let i=0;i<pondStrokes.length;i++){const s=pondStrokes[i];ctx.save();ctx.globalAlpha=.25+.6*(.5+.5*Math.sin(t*1.5+i));ctx.translate(Math.sin(t*.6+i)*5,0);drawS(ctx,s);ctx.restore();}
  const waves=[{x:1290,y:942,at:10.2},{x:1455,y:815,at:11.5}];
  for(const w of waves){for(let k=0;k<4;k++){let u=((t-w.at+k*.9)%4+4)%4/4;ctx.save();ctx.globalAlpha=(1-u)*.3*ss(seg(t,8,10));
    if(revised())withSeed(992+k,()=>{const pts=[];for(let j=0;j<20;j++){const a=.1+j/19*Math.PI*1.8;pts.push([w.x+Math.cos(a)*(14+u*66),w.y+Math.sin(a)*(2+u*12)]);}drawS(ctx,mk(pts,1.9,'#6f9397',{prof:'leaf',nb:2,rough:.4}));});
    else{ctx.strokeStyle='#6f9397';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(w.x,w.y,14+u*66,2+u*12,0,.1,Math.PI*1.9);ctx.stroke();}ctx.restore();}}
  for(const h of herbs){let p=ss(seg(t,h.start,h.end));placed(h.o,h.x,h.y,t,p,-CFG.wind.amplitude*wind(t,h.x),h.phase);}
  for(const f of flowers)placed(f.o,f.x,f.y,t,ss(seg(t,5.4+(f.x-700)/260,7.2+(f.x-700)/260)),-.032*wind(t,f.x),f.phase);
  const px=590+25*ss(seg(t,0,2.6));ctx.save();ctx.translate(px,795);ctx.scale(CFG.person.scale,CFG.person.scale);traveler(ctx,t);ctx.restore();
  const tr=trees[0];placed(tr.o,tr.x,tr.y,t,ss(seg(t,...CFG.treeReveal)),-(revised()?.012:.007)*wind(t,tr.x),.3);
  // Sparse carried leaves connect the person's gesture to the garden; no unmotivated particle overlay.
  for(let i=0;i<5;i++){const u=seg(t,5+i*.28,12+i*.28);if(u<=0||u>=1)continue;const x=690+u*990,y=605+Math.sin(u*TAU+i)*28-u*30;ctx.save();ctx.translate(x,y);ctx.rotate(u*6+i);withSeed(900+i,()=>drawS(ctx,mk(qcurve(-7,0,8,0,2,5),6,'#a5ac77',{prof:'leaf',nb:0,a:.65})));ctx.restore();}
  ctx.restore();
  // Paper margins grow from the painting's own unpainted ground, without a frame or UI chrome.
  const top=ctx.createLinearGradient(0,0,0,100);top.addColorStop(0,rgba(PAPER,.75));top.addColorStop(1,rgba(PAPER,0));ctx.fillStyle=top;ctx.fillRect(0,0,W,100);
  lettering(t);
  window.FRAME_META={t,camera:[cx,cy,z],version:CFG.version};
}
window.render=render;window.READY=false;
(async()=>{
  const ver=params.get('version')||'v1';if(!/^v[12]$/.test(ver))throw Error('Unknown version');
  CFG=await(await fetch(`versions/${ver}.json`)).json();window.DUR=CFG.duration;window.FPS=CFG.fps;
  cv.width=innerWidth;cv.height=innerHeight;
  PAPER_IMG=new Image();PAPER_IMG.src='paper.jpg';await PAPER_IMG.decode();await document.fonts.load('40px GardenSerif');await document.fonts.ready;
  CAM=[1,2,3].map(j=>monotone(CFG.camera.map(k=>[k[0],k[j]])));buildGarden();window.READY=true;render(0);
  if(!params.has('capture')){let at=performance.now();function play(){render(((performance.now()-at)/1000)%CFG.duration);requestAnimationFrame(play);}requestAnimationFrame(play);}
})();
