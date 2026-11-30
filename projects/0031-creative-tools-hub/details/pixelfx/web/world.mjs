// A small persistent world. Original pixel scenery and simulation; six real PixelFX recipes.
import {hex,rand,createFrame,clearFrame,createFx,composite,painterFor} from './vendor/pixelfx/core/index.js';
import {EFFECTS,PALETTES} from './garden.mjs';

export const VIEW_W=320,VIEW_H=180,WORLD_W=704,WORLD_H=448;
const CELL=8,COLS=WORLD_W/CELL,ROWS=WORLD_H/CELL;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const colors=new Map();
const col=c=>typeof c==='number'?c:colors.get(c)??(colors.set(c,hex(c)>>>0),colors.get(c));
export const PLACES=[
  {id:'home',name:'檐下小院',x:300,y:204,description:'窗里有热茶，门外还有几盏等你点亮的灯。'},
  {id:'orchard',name:'果树长椅',x:139,y:248,description:'坐一会儿，看风穿过树叶。小猫也喜欢这里。'},
  {id:'flowers',name:'晚花小圃',x:275,y:356,description:'一壶水或一场小雨，都能让花留下来。'},
  {id:'pond',name:'听雨池塘',x:405,y:286,description:'走到栈桥尽头，水纹会接住你的目光。'},
  {id:'hill',name:'山径望台',x:605,y:155,description:'过桥上山，给晚归的人留一盏远处的灯。'}
];
export const OBJECTS=[
  {id:'lamp-home',type:'lamp',name:'檐下灯',x:319,y:197,approach:{x:312,y:209}},
  {id:'lamp-pond',type:'lamp',name:'池畔灯',x:363,y:296,approach:{x:354,y:308}},
  {id:'lamp-hill',type:'lamp',name:'山径灯',x:618,y:153,approach:{x:609,y:165}},
  {id:'flowers',type:'flowers',name:'晚花小圃',x:272,y:353,approach:{x:273,y:377}},
  {id:'bench',type:'bench',name:'果树长椅',x:130,y:237,approach:{x:133,y:252}},
  {id:'cat',type:'cat',name:'檐下的小猫',x:285,y:197,approach:{x:284,y:211}},
  {id:'pond',type:'pond',name:'听雨栈桥',x:417,y:286,approach:{x:416,y:286}},
  {id:'home',type:'home',name:'小屋的门',x:271,y:176,approach:{x:272,y:191}},
  {id:'fire',type:'fire',name:'露天小火',x:199,y:274,approach:{x:200,y:296}}
];
const paths=[
  [[83,403],[119,360],[193,338],[251,287],[280,214],[271,181]],
  [[137,245],[179,249],[230,224],[280,214],[345,204],[396,224],[594,224],[620,183],[606,148]],
  [[251,287],[299,290],[360,287],[418,287]],
  [[193,338],[259,380],[334,370],[427,385],[509,385],[609,353],[638,288],[620,235]],
  [[334,370],[333,327],[345,288]],[[179,249],[199,278],[251,287]]
];
export const TREES=[
  ...Array.from({length:13},(_,i)=>({x:25+i*56,y:48+rand(22,i,1)*14,h:42+rand(22,i,2)*16,seed:40+i})),
  ...Array.from({length:7},(_,i)=>({x:20+rand(18,i,1)*16,y:103+i*48,h:43,seed:70+i})),
  ...Array.from({length:7},(_,i)=>({x:679+rand(19,i,1)*9,y:108+i*49,h:49,seed:90+i})),
  {x:93,y:151,h:46,seed:131},{x:150,y:137,h:51,seed:132},{x:186,y:180,h:46,seed:133},
  {x:93,y:220,h:43,seed:134},{x:169,y:224,h:45,seed:135},
  {x:365,y:115,h:54,seed:141},{x:429,y:145,h:48,seed:142},
  {x:554,y:107,h:48,seed:151},{x:641,y:109,h:48,seed:152},
  {x:184,y:386,h:46,seed:161},{x:350,y:423,h:53,seed:162},
  {x:571,y:403,h:52,seed:163},{x:105,y:319,h:43,seed:164}
];
export function inPond(x,y){return ((x-495)/124)**2+((y-278)/66)**2<1;}
const onBridge=(x,y)=>x>=391&&x<=598&&y>=217&&y<=234;
const onPier=(x,y)=>x>=355&&x<=425&&y>=280&&y<=294;
export function walkable(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<42||y<66||x>661||y>423)return false;
  if(inPond(x,y)&&!onBridge(x,y)&&!onPier(x,y))return false;
  if(x>215&&x<327&&y>114&&y<179)return false;
  if(x>110&&x<151&&y>231&&y<243)return false;
  if(x>246&&x<299&&y>336&&y<365)return false;
  if(TREES.some(t=>Math.abs(x-t.x)<7&&Math.abs(y-t.y)<6))return false;
  return true;
}
export function canStand(x,y){return [[0,0],[-3,0],[3,0],[0,-2],[0,2]].every(([dx,dy])=>walkable(x+dx,y+dy));}
const nodeIndex=(x,y)=>y*COLS+x;
const cellPoint=i=>({x:(i%COLS)*CELL+CELL/2,y:Math.floor(i/COLS)*CELL+CELL/2});
const navigation=Uint8Array.from({length:COLS*ROWS},(_,i)=>{const p=cellPoint(i);return canStand(p.x,p.y)?1:0;});
function segmentClear(a,b){const n=Math.max(1,Math.ceil(distance(a,b)*2));for(let i=0;i<=n;i++){const u=i/n;if(!canStand(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u))return false;}return true;}
function nearestCell(x,y,from=null){
  let best=-1,d=Infinity;
  for(let i=0;i<navigation.length;i++)if(navigation[i]){const p=cellPoint(i),dd=(p.x-x)**2+(p.y-y)**2;if(dd<d&&(!from||segmentClear(from,p))){best=i;d=dd;}}
  return best;
}
// Eight-neighbour A*, with corner checks. A click chooses reachable ground, never teleports.
const edgeCache=new Map();
export function findPath(from,to){
  const start=nearestCell(from.x,from.y,from),goal=nearestCell(to.x,to.y);if(start<0||goal<0)return null;
  const g=new Float64Array(navigation.length).fill(Infinity),parent=new Int32Array(navigation.length).fill(-1),closed=new Uint8Array(navigation.length);
  const open=[start];g[start]=0;const end=cellPoint(goal),score=i=>g[i]+distance(cellPoint(i),end);
  while(open.length){
    let k=0;for(let j=1;j<open.length;j++)if(score(open[j])<score(open[k]))k=j;
    const cur=open.splice(k,1)[0];if(cur===goal){const route=[];for(let i=goal;i!==start;i=parent[i])route.unshift(cellPoint(i));if(distance(from,cellPoint(start))>.2)route.unshift(cellPoint(start));if(canStand(to.x,to.y)&&distance(end,to)<7&&segmentClear(end,to))route.push({...to});return route;}
    closed[cur]=1;const x=cur%COLS,y=Math.floor(cur/COLS);
    for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]){
      const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=COLS||ny>=ROWS)continue;
      const ni=nodeIndex(nx,ny);if(!navigation[ni]||closed[ni])continue;
      if(dx&&dy&&(!navigation[nodeIndex(x+dx,y)]||!navigation[nodeIndex(x,y+dy)]))continue;
      const edge=Math.min(cur,ni)*navigation.length+Math.max(cur,ni);if(!edgeCache.has(edge))edgeCache.set(edge,segmentClear(cellPoint(cur),cellPoint(ni)));if(!edgeCache.get(edge))continue;
      const cost=g[cur]+CELL*Math.hypot(dx,dy);if(cost<g[ni]){g[ni]=cost;parent[ni]=cur;if(!open.includes(ni))open.push(ni);}
    }
  }
  return null;
}

function raster(buf,w,h,ox=0,oy=0){
  const put=(x,y,c)=>{x=Math.round(x-ox);y=Math.round(y-oy);if(x>=0&&y>=0&&x<w&&y<h)buf[y*w+x]=col(c);};
  const rect=(x,y,rw,rh,c)=>{const xx=Math.round(x-ox),yy=Math.round(y-oy),v=col(c),left=Math.max(0,xx),right=Math.min(w,Math.ceil(xx+rw));if(left>=right)return;for(let j=Math.max(0,yy);j<Math.min(h,yy+rh);j++)buf.fill(v,j*w+left,j*w+right);};
  const line=(x,y,tx,ty,c,thick=1)=>{const n=Math.ceil(Math.max(Math.abs(tx-x),Math.abs(ty-y)));for(let i=0;i<=n;i++){const u=n?i/n:0;rect(x+(tx-x)*u,y+(ty-y)*u,thick,thick,c);}};
  const ellipse=(x,y,rx,ry,c)=>{const cc=col(c);for(let yy=Math.max(Math.floor(y-ry),oy);yy<=Math.min(y+ry,oy+h-1);yy++)for(let xx=Math.max(Math.floor(x-rx),ox);xx<=Math.min(x+rx,ox+w-1);xx++)if(((xx-x)/rx)**2+((yy-y)/ry)**2<=1)put(xx,yy,cc);};
  return{put,rect,line,ellipse};
}
function stroke(p,points,width,c){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1]));for(let j=0;j<=n;j++){const u=j/n;p.ellipse(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,width,width*.58,c);}}}
function makeGround(){
  const buf=new Uint32Array(WORLD_W*WORLD_H),p=raster(buf,WORLD_W,WORLD_H);buf.fill(col('#244d42'));
  for(let i=0;i<200;i++)p.ellipse(rand(21,i,1)*WORLD_W,rand(21,i,2)*WORLD_H,12+rand(21,i,3)*50,8+rand(21,i,4)*18,i%3?'#2a5345':'#2e5949');
  // Raised, terraced earth under the north-east lookout.
  p.ellipse(600,131,78,52,'#1b3c35');p.ellipse(600,125,77,49,'#536b50');p.ellipse(600,119,72,44,'#48694f');p.ellipse(600,114,66,38,'#537457');
  for(const path of paths){stroke(p,path,13,'#203f36');stroke(p,path,10,'#7a8060');stroke(p,path,7,'#8f9070');}
  // Small stones and moss break up the paths and grass, at a fixed seed.
  for(let i=0;i<14000;i++){
    const x=Math.floor(rand(8,i,1)*WORLD_W),y=Math.floor(rand(8,i,2)*WORLD_H),base=buf[y*WORLD_W+x];
    if(base===col('#8f9070')||base===col('#7a8060')){if(i%3===0)p.rect(x,y,2,1,i%2?'#a1a07c':'#707b5a');}
    else if(i%5===0){p.line(x,y,x-1,y-2,'#467454');p.put(x+2,y-1,'#375f46');}else p.put(x,y,i%3?'#305c49':'#3b6650');
  }
  p.ellipse(495,278,131,72,'#1b3b38');p.ellipse(495,277,128,69,'#6d8162');p.ellipse(495,277,125,67,'#36625c');
  for(let y=211;y<345;y++)for(let x=370;x<620;x++)if(inPond(x,y))p.put(x,y,rand(61,Math.floor(x/7),Math.floor(y/3))>.6?'#275566':'#204b5d');
  for(let i=0;i<56;i++){const x=373+rand(3,i,1)*244,y=219+rand(3,i,2)*119;if(inPond(x,y))p.line(x,y,x+3+rand(3,i,3)*12,y,i%2?'#3d7180':'#315f70');}
  // Water lilies, reeds, and smooth shore stones.
  for(const [x,y]of [[468,312],[476,315],[559,260],[568,264],[521,333]]){p.ellipse(x,y,5,2,'#4a795d');p.line(x,y,x+3,y,'#284f4b');p.put(x-1,y-2,'#d0b49e');}
  for(let i=0;i<35;i++){const a=rand(38,i,1)*Math.PI*2,x=495+Math.cos(a)*130,y=278+Math.sin(a)*71;if(onBridge(x,y)||onPier(x,y))continue;p.ellipse(x,y,3,2,'#78816c');if(i%2===0){p.line(x-3,y,x-4,y-9,'#628166');p.line(x,y,x+1,y-7,'#8c966b');}}
  // The long bridge is the only walkable crossing of the pool.
  p.rect(391,217,208,18,'#263e37');p.rect(391,218,208,15,'#766c4d');
  for(let x=392;x<599;x+=6){p.rect(x,218,4,15,'#a08c60');p.line(x,221,x+3,221,'#b9a474');}
  p.line(391,217,598,217,'#c1ad7b');p.line(391,233,598,233,'#4c5844');
  for(let x=393;x<599;x+=29){p.rect(x,210,2,12,'#465741');p.rect(x,229,2,12,'#465741');p.put(x,209,'#b4a276');}
  p.line(393,211,597,211,'#aaa077');p.line(393,230,597,230,'#9c936a');
  p.rect(354,280,73,15,'#263d35');p.rect(355,281,71,12,'#8b7954');for(let x=358;x<426;x+=5)p.line(x,282,x,291,'#b2a076');
  for(const x of [358,422]){p.rect(x,278,3,18,'#4c5b44');p.rect(x-1,277,5,2,'#b4a37c');}
  p.ellipse(199,278,24,12,'#53624c');for(let i=0;i<30;i++)p.rect(181+rand(5,i,1)*36,271+rand(5,i,2)*12,2,1,'#8a8a6c');
  for(const y of [340,354]){p.rect(248,y,49,9,'#1e3f33');p.rect(249,y,47,2,'#847552');for(let x=252;x<296;x+=8)p.line(x,y+4,x+3,y+4,'#5b6b44');}
  // Fences, a gate, mushrooms, and scattered stones belong to the ground, not the HUD.
  for(let x=48;x<658;x+=16)if(x<62||x>105){p.rect(x,412,2,11,'#607357');p.put(x,411,'#a6a078');}
  p.line(48,415,62,415,'#91a080');p.line(106,415,657,415,'#91a080');
  for(const x of [61,105]){p.rect(x,392,4,28,'#425d45');p.rect(x-1,390,6,4,'#a19b70');}p.line(63,390,106,390,'#78845b');
  for(let i=0;i<65;i++){const x=55+rand(48,i,1)*595,y=76+rand(48,i,2)*320;if(!walkable(x,y)||inPond(x,y))continue;if(i%3){p.ellipse(x,y,3,2,'#74846b');p.put(x-1,y-1,'#9ca184');}else{p.rect(x,y-2,1,3,'#c0b998');p.ellipse(x,y-3,3,1,'#b07f66');}}
  return buf;
}
const GROUND=makeGround();

function drawTree(p,t,time,petals){
  const {x,y,h,seed}=t,sway=Math.round(Math.sin(time*.8+x*.04)*(petals?1.8:.8));
  p.ellipse(x+4,y,19,6,'#1c4036');p.rect(x-4,y-h+12,8,h-12,'#3d4d36');p.rect(x,y-h+16,3,h-16,'#7e7b52');
  p.line(x,y-17,x-13,y-35,'#5b6342',3);p.line(x+2,y-20,x+13,y-35,'#69704a',2);
  for(let i=0;i<13;i++){
    const xx=x+(rand(seed,i,1)-.5)*37+sway,yy=y-h+rand(seed,i,2)*23;
    p.ellipse(xx,yy,12+rand(seed,i,3)*5,7+rand(seed,i,4)*4,petals&&seed===132?'#8c776c':'#224f3d');
    p.ellipse(xx-2,yy-3,10+rand(seed,i,3)*4,6,petals&&seed===132?'#b39a86':'#3b6d4c');
    p.line(xx-6,yy-6,xx+1,yy-6,petals&&seed===132?'#d4b59a':'#66875b');
    p.put(xx+5,yy-4,'#8e9c65');if(seed<136&&i%3===0)p.rect(xx+2,yy+2,2,2,'#b89362');
  }
}
function drawHouse(p,tea,time){
  p.ellipse(274,181,66,12,'#1c3b32');p.rect(219,129,106,47,'#9e9871');p.rect(219,130,8,46,'#777e5c');p.rect(314,132,11,44,'#7b7e5d');
  for(let y=137;y<174;y+=8)p.line(228,y,313,y,'#8c8966');
  for(let y=93;y<135;y++){const v=(y-92)*1.35;p.rect(271-v,y,v*2+6,1,y%5===0?'#6d8b79':y%5===1?'#355b50':'#476f5d');}
  p.rect(213,133,120,4,'#2b4a3c');p.line(216,132,330,132,'#91a181');p.rect(305,87,10,23,'#7e8267');p.rect(303,86,14,4,'#425b47');
  for(const x of [234,295]){p.rect(x-2,144,18,19,'#4b5b42');p.rect(x,145,14,15,tea?'#f0d293':'#d0b276');p.rect(x+6,145,2,16,'#757555');p.rect(x,152,14,2,'#8b8058');p.rect(x-3,164,20,3,'#516b48');}
  p.rect(261,145,22,30,'#334d3e');p.rect(264,147,16,27,tea?'#d6bb80':'#586d4d');p.rect(266,149,2,24,'#7b8260');p.put(277,162,'#e8cb89');
  p.rect(255,176,34,3,'#b5aa7c');p.rect(251,179,42,3,'#647153');
  // A little roof over the firewood and a washing line.
  p.rect(325,149,20,5,'#496c54');p.rect(328,154,2,20,'#6e7752');for(let i=0;i<4;i++)p.rect(327+i*4,167-i%2,3,6,'#9c855a');
  p.line(219,165,188,175,'#a1a17a');p.rect(196,171,7,9,'#b4bc96');p.rect(205,168,6,8,'#8da28b');
  // Smoke is original ambient scenery; PixelFX supplies the separate campfire.
  for(let i=0;i<4;i++){const u=(time*.3+i*.25)%1;p.ellipse(309+Math.sin(u*7)*3,85-u*24,2+u*3,1+u*2,u>.65?'#416557':'#698274');}
  p.rect(335,184,8,14,'#6e7d59');p.rect(332,182,14,3,'#b5a479');p.rect(334,185,10,7,'#254a3d');p.line(339,198,339,203,'#5d7152');
}
function drawLamp(p,o,lit,time){
  p.ellipse(o.x,o.y+2,6,2,'#203f34');p.rect(o.x-1,o.y-16,3,18,'#6c7855');p.rect(o.x-4,o.y-22,9,8,'#344d3a');p.rect(o.x-3,o.y-21,7,6,lit?'#e9c478':'#778567');
  p.rect(o.x-5,o.y-24,11,2,'#9e9d6c');p.put(o.x,o.y-25,'#d4bd7e');if(lit)p.put(o.x-1+(Math.sin(time*3)>0?1:0),o.y-19,'#fff1b8');
}
function drawBench(p){p.ellipse(131,242,23,6,'#1d4034');for(const x of [113,144]){p.rect(x,229,3,14,'#485b3e');p.rect(x,219,2,11,'#62714c');}p.rect(110,221,40,5,'#a29265');p.rect(109,232,43,5,'#9f8e60');p.line(110,232,150,232,'#c1ad7d');}
function drawFlowers(p,stage,time){for(let i=0;i<12;i++){const x=253+(i%6)*7,y=346+Math.floor(i/6)*14,lean=Math.round(Math.sin(time*1.5+i)*.7);p.line(x,y,x+lean,y-4-stage*2,'#6a9a62');p.put(x-2,y-2,'#8aab6e');if(stage){const cy=y-6;p.put(x-2+lean,cy,'#d0a5a0');p.rect(x-1+lean,cy-2,3,4,i%2?'#d2b29d':'#b9b98a');p.rect(x-2+lean,cy-1,5,2,i%2?'#e3c7aa':'#c4c99e');p.put(x+lean,cy-1,'#f5d491');}}}
function drawCat(p,cat,time,bonded){
  const {x,y}=cat,flip=cat.facing===-1?-1:1;
  p.ellipse(x,y+1,7,2,'#1c3e35');p.ellipse(x,y-3,6,3,'#ae9e78');p.rect(x+flip*2,y-9,6,7,'#d0bd91');p.put(x+flip*3,y-10,'#e0c8a1');p.put(x+flip*6,y-10,'#e0c8a1');p.put(x+flip*4,y-6,'#354d3c');
  p.line(x-flip*5,y-4,x-flip*8,y-7+Math.round(Math.sin(time*3)),'#b7a37e',2);if(bonded){p.rect(x-4,y-2,2,3,'#d2bd93');p.rect(x+2,y-1,2,2,'#d2bd93');}
}
function drawPlayer(p,player,time,rain,sitting){
  const {x,y,facing,moving}=player,bob=moving?Math.round(Math.sin(time*15)):0,step=moving?Math.round(Math.sin(time*15)*2):0,yy=y+bob;
  p.ellipse(x,y,7,2,'#15382f');p.rect(x-4,yy-3,3,3,'#a79970');p.rect(x+1,yy-3,3,3,'#c6b58b');
  if(!sitting){p.rect(x-3,yy-5,2,4+Math.max(0,step),'#384d3d');p.rect(x+1,yy-5,2,4-Math.min(0,step),'#384d3d');}
  p.rect(x-5,yy-13,10,sitting?9:10,'#627d59');p.rect(x-4,yy-13,7,8,'#8fa078');p.rect(x-6,yy-11,2,6,'#bcbd91');p.rect(x+4,yy-11,2,6,'#b4b78a');
  p.rect(x-4,yy-20,8,8,'#d5bb91');p.rect(x-5,yy-21,10,4,'#49563d');p.rect(x-4,yy-18,2,3,'#635d40');
  if(facing==='up'){p.rect(x-4,yy-19,8,6,'#56603f');p.rect(x-3,yy-12,7,7,'#af9363');p.rect(x-2,yy-12,5,1,'#d1b67d');}
  else{p.put(x+(facing==='left'?-3:facing==='right'?3:-2),yy-16,'#33483b');if(facing==='down')p.put(x+2,yy-16,'#33483b');p.rect(x-5,yy-13,10,2,'#c0a478');p.line(x+4,yy-11,x+7+Math.sin(time*2)*2,yy-9,'#c0a478',2);}
  if(rain){
    p.line(x+6,yy-31,x+6,yy-11,'#b5a57a');
    for(let j=0;j<8;j++){const half=Math.round(14*Math.sqrt(1-(j/8)**2));p.rect(x+2-half,yy-30-j,half*2+1,1,j<2?'#ac9e6e':'#d0bd8b');}
    p.line(x+2,yy-37,x-7,yy-30,'#b4a577');p.line(x+2,yy-37,x+11,yy-30,'#e0cc9b');p.put(x+2,yy-38,'#f2dba6');
  }
}

const defaultState=()=>({version:1,player:{x:85,y:401},weather:'night',lamps:[],flowers:0,catBond:false,tea:false,visited:[]});
export function restoreState(raw){
  const s=defaultState();if(!raw||raw.version!==1)return s;
  if(raw.player&&canStand(raw.player.x,raw.player.y))s.player={x:raw.player.x,y:raw.player.y};
  if(['night','rain','petals'].includes(raw.weather))s.weather=raw.weather;
  if(Array.isArray(raw.lamps))s.lamps=[...new Set(raw.lamps.filter(x=>OBJECTS.some(o=>o.id===x&&o.type==='lamp')))];
  s.flowers=raw.flowers===1?1:0;s.catBond=raw.catBond===true;s.tea=raw.tea===true;
  if(Array.isArray(raw.visited))s.visited=[...new Set(raw.visited.filter(x=>PLACES.some(p=>p.id===x)))];return s;
}

export class World{
  constructor(saved=null){
    this.state=restoreState(saved);this.player={...this.state.player,facing:'up',moving:false};this.cat={x:285,y:198,facing:-1};
    this.time=0;this.rainTime=0;this.wet=0;this.sitting=false;this.path=[];this.arrival=null;this.events=[];this.lampTime={};this.traces=[];this.lastTrail=0;this.revision=0;
    this.camera={x:clamp(this.player.x-160,0,WORLD_W-VIEW_W),y:clamp(this.player.y-110,0,WORLD_H-VIEW_H)};
    this.frame=createFrame(VIEW_W,VIEW_H);this.waterFrame=createFrame(VIEW_W,VIEW_H);this.weatherFrame=createFrame(VIEW_W,VIEW_H);this.pixels=new Uint8ClampedArray(VIEW_W*VIEW_H*4);this.scene=new Uint32Array(VIEW_W*VIEW_H);
    this.notice={id:0,text:'沿着小路走走吧。三盏晚归灯，还在等一双手。'};this.setupEffects();this.draw();
  }
  say(text){this.notice={id:this.notice.id+1,text};}
  changed(){this.revision++;}
  snapshot(){return {...this.state,player:{x:+this.player.x.toFixed(2),y:+this.player.y.toFixed(2)}};}
  setupEffects(){
    const weather=this.state.weather,key=weather==='rain'?'rain':weather==='petals'?'petals':'fireflies';
    const palette=key==='fireflies'?PALETTES.garden:key==='petals'?['#493e42','#796462','#ac8e82','#c8ab98','#e0c7aa','#f7e2c2']:undefined;
    this.weatherFx=createFx(EFFECTS[key].module,{x:160,y:170,overlay:true,light:.45,density:.4,...(palette?{palette}:{})});
    this.fireFx=weather==='rain'?null:createFx(EFFECTS.campfire.module,{x:199,y:278,height:13,light:.55});
    this.pondFx=createFx(EFFECTS.ripples.module,{x:495,y:283,light:.25,palette:['#132e3d','#28535f','#3b7280','#5b9b9d','#91b7b0','#c2d5bf']});
  }
  setWeather(weather){if(!['night','rain','petals'].includes(weather)||weather===this.state.weather)return;this.state.weather=weather;this.rainTime=0;this.setupEffects();this.changed();this.say(weather==='rain'?'小雨来了。带上伞，花圃也正等着这一场雨。':weather==='petals'?'风过果树，花瓣正慢慢落到小路上。':'雨停了。湿润的小路上，萤火又亮了起来。');}
  goTo(x,y,arrival=null){
    const route=findPath(this.player,{x,y});if(!route){this.say('这条路暂时走不过去，换一处落脚点吧。');return false;}
    this.sitting=false;this.path=route;this.arrival=arrival;this.target=route.at(-1)||{x,y};return true;
  }
  goToObject(id){const o=OBJECTS.find(x=>x.id===id);if(!o)return false;const target=o.id==='cat'&&this.state.catBond?{x:this.cat.x,y:this.cat.y+10}:o.approach;const ok=this.goTo(target.x,target.y,id);if(ok)this.say(`正沿着小路，走向${o.name}。`);return ok;}
  nearest(){return OBJECTS.map(o=>({...o,...(o.id==='cat'?{x:this.cat.x,y:this.cat.y}:{}),d:distance(this.player,o.id==='cat'?this.cat:o.approach)})).filter(o=>o.d<25).sort((a,b)=>a.d-b.d)[0]||null;}
  actionLabel(o=this.nearest()){
    if(this.sitting)return '起身，继续走走';if(!o)return '走近灯、花圃或长椅';
    if(o.type==='lamp')return this.state.lamps.includes(o.id)?'看看这一盏暖光':`点亮${o.name}`;
    return {flowers:this.state.flowers?'看看留下的花':'给花圃浇水',bench:'坐下来听一会儿风',cat:this.state.catBond?'摸摸跟来的小猫':'和小猫打个招呼',pond:'在水面画一个圈',home:this.state.tea?'再喝一口热茶':this.state.lamps.length===3?'回家，泡一壶热茶':'推开小屋的门',fire:this.state.weather==='rain'?'看看被雨浇熄的小火':'在火边暖一暖手'}[o.type];
  }
  interact(id=null){
    if(this.sitting){this.sitting=false;this.say('歇够了，再去走走。');return true;}
    const o=id?OBJECTS.find(o=>o.id===id):this.nearest();if(!o)return false;
    const position=o.id==='cat'?{x:this.cat.x,y:this.cat.y+9}:o.approach;if(distance(this.player,position)>27)return false;
    this.path=[];this.arrival=null;
    if(o.type==='lamp'){
      if(!this.state.lamps.includes(o.id)){this.state.lamps.push(o.id);this.lampTime[o.id]=this.time;this.changed();this.say(this.state.lamps.length===3?'三盏灯都亮了。现在回家，给自己泡一壶茶吧。':`${o.name}亮了。光会留在这里，等你下一次经过。`);}
      else this.say('灯还亮着。来时的路，已经有了方向。');
    }else if(o.type==='flowers'){
      if(!this.state.flowers)this.growFlowers('水落进泥土。花开后，会一直留在小圃里。');else this.say('昨天照料过的花，今天还在。风吹来，它们轻轻点头。');
    }else if(o.type==='bench'){this.sitting=true;this.player.facing='down';const moment=this.state.weather==='rain'?'雨落在树叶和池塘。':this.state.weather==='petals'?'风穿过果树，花瓣落到脚边。':'风在树梢，萤火在脚边。';this.say(`坐一会儿。${moment}按方向键或再次互动就能起身。`);}
    else if(o.type==='cat'){this.state.catBond=true;this.changed();this.say('小猫蹭了蹭你的手。以后散步，它会沿着路跟过来。');}
    else if(o.type==='pond'){this.ripple(447,292);this.ripple(471,300);this.say('一个圈，接住另一个圈。池塘慢慢把它们收回去。');}
    else if(o.type==='home'){
      if(this.state.lamps.length===3){this.state.tea=true;this.changed();this.say('热茶泡好了。窗里多了一分暖，小猫和晚花也都还在。今晚可以安心住下。');}
      else this.say('屋里有茶叶和一只空杯。先沿路看看，三盏晚归灯还没全亮。');
    }else if(o.type==='fire')this.say(this.state.weather==='rain'?'小火被雨浇熄了。等雨停后，再围着火坐坐。':'把手伸近一点。火星升起，夜色退后了一小步。');
    return true;
  }
  bloom(x,y){this.events.push({fx:createFx(EFFECTS.bloom.module,{x:62,y:108,light:.45}),type:'flower',x,y,frame:createFrame(124,120)});}
  growFlowers(text){if(this.state.flowers)return;this.state.flowers=1;this.bloom(258,351);this.bloom(282,360);this.changed();this.say(text);}
  ripple(x,y){if(!inPond(x,y))return;this.events.push({fx:createFx(EFFECTS.ripples.module,{x,y,light:.3,palette:['#152f3d','#275565','#397884','#65a0a2','#9ec6bf','#d3dfc5']}),type:'water',life:1.35});}
  click(x,y){
    const o=OBJECTS.find(o=>distance(o.id==='cat'?this.cat:o,{x,y})<13);
    if(o){this.goToObject(o.id);return;}
    if(inPond(x,y)&&!onBridge(x,y)&&!onPier(x,y)){if(distance(this.player,{x,y})<95){this.ripple(x,y);this.say('指尖落下的地方，水纹正在散开。');}else{this.goToObject('pond');}return;}
    this.goTo(x,y);
  }
  step(dt,input={x:0,y:0}){
    dt=clamp(dt,0,.08);this.time+=dt;const p=this.player;let dx=0,dy=0;
    if(input.x||input.y){if(this.sitting)this.say(this.state.catBond?'起身了，小猫也跟过来。再沿着路走走。':'起身了，再沿着路走走。');this.path=[];this.arrival=null;this.target=null;this.sitting=false;const n=Math.hypot(input.x,input.y);dx=input.x/n*dt*64;dy=input.y/n*dt*64;}
    else if(this.path.length&&!this.sitting){const next=this.path[0],d=distance(p,next),step=dt*64;if(d<=step){dx=next.x-p.x;dy=next.y-p.y;this.path.shift();}else{dx=(next.x-p.x)/d*step;dy=(next.y-p.y)/d*step;}}
    const old={x:p.x,y:p.y};
    if(canStand(p.x+dx,p.y+dy)){p.x+=dx;p.y+=dy;}else{if(canStand(p.x+dx,p.y))p.x+=dx;if(canStand(p.x,p.y+dy))p.y+=dy;}
    p.moving=distance(p,old)>.01;
    if(p.moving){if(Math.abs(dx)>Math.abs(dy))p.facing=dx>0?'right':'left';else p.facing=dy>0?'down':'up';if(this.time-this.lastTrail>.22){this.traces.push({x:p.x,y:p.y,t:this.time,water:this.wet>.2});this.lastTrail=this.time;}}
    else if(this.path.length&&Math.hypot(dx,dy)>.1){this.path=[];this.arrival=null;this.say('前面有树或岸边，换一条小路试试。');}
    if(!this.path.length&&this.arrival){const id=this.arrival;this.arrival=null;this.target=null;this.interact(id);}
    if(this.state.catBond){
      if(!this.catPath||this.time-(this.lastCatRoute||0)>.65){this.catPath=distance(p,this.cat)>24?findPath(this.cat,p)||[]:[];this.lastCatRoute=this.time;}
      const n=this.catPath?.[0];if(n&&distance(p,this.cat)>22){const d=distance(this.cat,n),v=Math.min(d,dt*75);this.cat.facing=n.x<this.cat.x?-1:1;if(d<1)this.catPath.shift();else{const nx=this.cat.x+(n.x-this.cat.x)/d*v,ny=this.cat.y+(n.y-this.cat.y)/d*v;if(canStand(nx,ny)){this.cat.x=nx;this.cat.y=ny;}else this.catPath=[];}}
    }
    if(this.state.weather==='rain'){this.wet=Math.min(1,this.wet+dt*.13);this.rainTime+=dt;if(this.rainTime>8&&!this.state.flowers)this.growFlowers('这场雨替你浇了花。小圃里留下了新的花朵。');if(Math.floor(this.time*2)!==Math.floor((this.time-dt)*2))this.ripple(440+rand(24,Math.floor(this.time*2),1)*120,250+rand(24,Math.floor(this.time*2),2)*74);}
    else this.wet=Math.max(0,this.wet-dt*.006);
    this.weatherFx.update(dt);this.fireFx?.update(dt);this.pondFx.update(dt);
    for(const e of this.events){e.fx.update(dt);if(e.life&&e.fx.t>e.life)e.fx.stop();}this.events=this.events.filter(e=>!e.fx.done());this.traces=this.traces.filter(t=>this.time-t.t<5);
    const place=PLACES.filter(a=>distance(p,a)<75).sort((a,b)=>distance(p,a)-distance(p,b))[0];this.place=place||null;
    if(place&&!this.state.visited.includes(place.id)){this.state.visited.push(place.id);this.changed();this.say(`${place.name} · ${place.description}`);}
    const cx=clamp(p.x-160,0,WORLD_W-VIEW_W),cy=clamp(p.y-110,0,WORLD_H-VIEW_H),k=1-Math.exp(-dt*5);
    this.camera.x+=(cx-this.camera.x)*k;this.camera.y+=(cy-this.camera.y)*k;
    return this.draw();
  }
  drawScenery(buf,w,h,cx,cy,showPlayer=true){
    const p=raster(buf,w,h,cx,cy),time=this.time;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)buf[y*w+x]=GROUND[(y+cy)*WORLD_W+x+cx];
    // Slow water highlights and temporary wet footprints respond to the same world time.
    for(let i=0;i<18;i++){const x=405+rand(27,i,1)*181+Math.sin(time+i)*2,y=241+rand(27,i,2)*86;if(inPond(x,y)&&!onBridge(x,y))p.line(x,y,x+5,y,'#427a87');}
    if(this.wet>.2)for(const [x,y]of [[120,357],[275,211],[336,369],[598,352],[345,202]]){p.ellipse(x,y,8,2,'#4e7470');p.line(x-3,y-1,x+3,y-1,'#83a498');}
    for(const t of this.traces)if(t.water)p.line(t.x-1,t.y,t.x+1,t.y,'#537669');
    drawFlowers(p,this.state.flowers,time);
    // Target stays in the world rather than attached to the screen.
    if(this.path.length&&this.target){const r=3+Math.sin(time*4);p.line(this.target.x-r,this.target.y,this.target.x+r,this.target.y,'#d4c58c');p.put(this.target.x,this.target.y-3,'#eee1b2');}
    const drawables=TREES.map(t=>({y:t.y,draw:()=>drawTree(p,t,time,this.state.weather==='petals')}));
    drawables.push({y:179,draw:()=>drawHouse(p,this.state.tea,time)},{y:242,draw:()=>drawBench(p)},...OBJECTS.filter(o=>o.type==='lamp').map(o=>({y:o.y,draw:()=>drawLamp(p,o,this.state.lamps.includes(o.id),time)})),{y:this.cat.y,draw:()=>drawCat(p,this.cat,time,this.state.catBond)});
    if(!this.fireFx){p.ellipse(199,278,9,3,'#293e34');p.line(192,276,205,280,'#6d6b51',2);p.line(193,280,204,275,'#4a5140',2);}
    const avatar=this.sitting?{...this.player,x:132,y:236}:this.player;
    if(showPlayer)drawables.push({y:this.player.y,draw:()=>drawPlayer(p,avatar,time,this.state.weather==='rain'&&!(avatar.x>215&&avatar.x<330&&avatar.y<190),this.sitting)});
    for(const d of drawables.sort((a,b)=>a.y-b.y))if(d.y>cy-5&&d.y<cy+h+80)d.draw();
    if(this.state.tea){p.rect(291,184,8,2,'#b8a677');p.rect(292,181,3,3,'#dfd1a0');p.put(295,182,'#c7c4a0');}
    return p;
  }
  draw(){
    const cx=Math.round(this.camera.x),cy=Math.round(this.camera.y),f=clearFrame(this.frame),water=clearFrame(this.waterFrame),weather=clearFrame(this.weatherFrame);
    f.ox=water.ox=cx;f.oy=water.oy=cy;this.drawScenery(this.scene,VIEW_W,VIEW_H,cx,cy);
    this.pondFx.draw(water);for(const e of this.events)if(e.type==='water')e.fx.draw(water);
    for(let i=0;i<f.color.length;i++){const x=i%VIEW_W+cx,y=Math.floor(i/VIEW_W)+cy;if(inPond(x,y)&&!onBridge(x,y)&&!onPier(x,y)){f.color[i]=water.color[i];f.light[i]=water.light[i];}}
    this.fireFx?.draw(f);
    // Half-size flower animation matches the character's pixel scale; the source recipe is unchanged.
    for(const e of this.events)if(e.type==='flower'){
      clearFrame(e.frame);e.fx.draw(e.frame);
      for(let y=0;y<60;y++)for(let x=0;x<62;x++){
        const tx=Math.round(e.x+x-31-cx),ty=Math.round(e.y+y-54-cy);if(tx<0||ty<0||tx>=VIEW_W||ty>=VIEW_H)continue;
        const source=(y*2)*124+x*2,dest=ty*VIEW_W+tx;if(e.frame.color[source])f.color[dest]=e.frame.color[source];if(e.frame.light[source])f.light[dest]=e.frame.light[source];
      }
    }
    // Weather is view-relative; world lamps and one-shot events stay at their world coordinates.
    this.weatherFx.draw(weather);
    const avatar=this.sitting?{x:132,y:236}:this.player;
    for(let i=0;i<f.color.length;i++){
      const x=i%VIEW_W+cx,y=Math.floor(i/VIEW_W)+cy;
      // Shelter cuts rain under the cottage eaves; this is a host mask, not particle physics.
      const sheltered=this.state.weather==='rain'&&((x>214&&x<331&&y>132&&y<188)||(Math.abs(x-avatar.x-2)<13&&y>avatar.y-30&&y<avatar.y));
      if(!sheltered){if(weather.color[i])f.color[i]=weather.color[i];if(weather.light[i])f.light[i]=weather.light[i];}
    }
    const light=painterFor(f);light.place(0,0);for(const o of OBJECTS)if(o.type==='lamp'&&this.state.lamps.includes(o.id)){const pulse=Math.max(0,1-(this.time-(this.lampTime[o.id]??-10))/1.4);light.glow(o.x,o.y-16,23+pulse*8,col('#e9b95f'),.17+pulse*.12);}
    light.glow(241,153,21,col('#edbe76'),this.state.tea?.18:.09);light.glow(302,153,21,col('#edbe76'),this.state.tea?.18:.09);
    return composite(f,this.pixels,this.scene);
  }
  renderMap(){const buf=new Uint32Array(WORLD_W*WORLD_H);this.drawScenery(buf,WORLD_W,WORLD_H,0,0);return new Uint8ClampedArray(buf.buffer);}
}
