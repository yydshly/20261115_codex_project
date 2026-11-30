// Original background and composition. Actual effects are imported from PixelFX.
import {hex,mix,rand,createFrame,clearFrame,createFx,composite,backdrop} from './vendor/pixelfx/core/index.js';
import * as fireflies from './vendor/pixelfx/fx/weather/fireflies.js';
import * as rain from './vendor/pixelfx/fx/weather/rain.js';
import * as petals from './vendor/pixelfx/fx/weather/cherry-blossoms.js';
import * as ripples from './vendor/pixelfx/fx/water/ripples.js';
import * as campfire from './vendor/pixelfx/fx/fire/campfire.js';
import * as bloom from './vendor/pixelfx/fx/nature/healing-bloom.js';
export const W=320,H=180;
export const EFFECTS={
  fireflies:{module:fireflies,name:'萤火虫',id:'weather/fireflies',desc:'远近不同的光点，自由游动，亮起后慢慢熄灭。',use:'夜间草地、树林与安静的引导'},
  rain:{module:rain,name:'小雨',id:'weather/rain',desc:'四层斜雨与近处溅水，密度可以调整。',use:'天气、湿润氛围与前后景'},
  ripples:{module:ripples,name:'水纹',id:'water/ripples',desc:'水环向外展开，波峰迎光，逐渐归于平静。',use:'池塘、落水和点击回应'},
  campfire:{module:campfire,name:'篝火',id:'fire/campfire',desc:'焰舌、余烬、火星与烟，同时照亮脚边。',use:'庭院生活、营地与暖光焦点'},
  petals:{module:petals,name:'花瓣',id:'weather/cherry-blossoms',desc:'花瓣随风翻转、飘落，近大远小。',use:'季节、风与柔和的空间运动'},
  bloom:{module:bloom,name:'花开',id:'nature/healing-bloom',desc:'从新芽到花苞，再绽放为光点并退场。',use:'照料、恢复和完成时刻'}
};
export const PALETTES={
  native:null,
  garden:['#14291b','#315435','#6c8450','#a6b46b','#d9d99c','#fff0c4'],
  moon:['#10233d','#195575','#349cb0','#7ed2df','#c4f1ee','#f6fff8'],
  rose:['#311a34','#743457','#b2627c','#e49aa6','#ffcec5','#fff0de']
};
export const PRESETS={night:{name:'萤火夜',weather:'fireflies',fire:true},rain:{name:'小雨庭院',weather:'rain',fire:true},petals:{name:'花瓣时节',weather:'petals',fire:false},moon:{name:'蓝焰之夜',weather:'fireflies',fire:true}};
const color=h=>hex(h)>>>0;
function pixelTools(buf){
  const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)buf[y*W+x]=typeof c==='number'?c:color(c);};
  const rect=(x,y,w,h,c)=>{c=typeof c==='number'?c:color(c);for(let yy=Math.max(0,Math.round(y));yy<Math.min(H,Math.round(y+h));yy++)for(let xx=Math.max(0,Math.round(x));xx<Math.min(W,Math.round(x+w));xx++)buf[yy*W+xx]=c;};
  const line=(x0,y0,x1,y1,c)=>{const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));for(let i=0;i<=n;i++){const u=n?i/n:0;put(x0+(x1-x0)*u,y0+(y1-y0)*u,c);}};
  const ellipse=(cx,cy,rx,ry,c)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)put(x,y,c);};
  return{put,rect,line,ellipse};
}
export function pondAt(x,y){return ((x-207)/83)**2+((y-150)/24)**2<1;}
export function makeGarden(season='night'){
  const bg=new Uint32Array(W*H),fg=new Uint32Array(W*H),warm=season==='petals';let p=pixelTools(bg);
  const sky=warm?['#292844','#34324e','#41415a','#5d5b68']:['#0b1c2c','#102737','#163241','#203e48'];
  const grass=warm?['#243b3b','#2d4b45','#3b5b4c','#577153']:['#102d30','#193b36','#244b3e','#365e48'];
  for(let y=0;y<H;y++)p.rect(0,y,W,1,y<94?sky[Math.min(3,Math.floor(y/27))]:grass[Math.min(3,Math.floor((y-94)/25))]);
  // Pixel moon, stars and distant ridges. Fixed seed: the scene is reproducible.
  p.ellipse(257,30,10,10,warm?'#f0c8a4':'#c9d9c0');p.ellipse(262,26,9,10,sky[0]);
  for(let i=0;i<42;i++)if(rand(19,i,2)>.3)p.put(rand(19,i,1)*W,8+rand(19,i,3)*67,mix(hex(sky[1]),hex('#bacdbb'),.35));
  for(let x=0;x<W;x++){const y=76+Math.sin(x*.028)*9+Math.sin(x*.065)*4;p.line(x,y,x,100,'#18383d');}
  for(let i=0;i<24;i++){
    const x=i*17+rand(3,i,1)*12,y=94+rand(3,i,2)*8,h=12+rand(3,i,3)*19;
    p.rect(x-1,y-h,2,h,'#17332f');for(let j=0;j<5;j++)p.ellipse(x,y-h+j*4,8-j,4,'#1a3d36');
  }
  // The path bends towards a warm house rather than a flat grid.
  for(let y=104;y<180;y++){const x=158-((y-130)*.38),w=10+(y-104)*.17;p.rect(x-w,y,w*2,1,'#696e56');}
  for(let i=0;i<430;i++){
    const x=Math.floor(rand(7,i,1)*W),y=98+Math.floor(rand(7,i,2)*82);if(pondAt(x,y))continue;
    if(rand(7,i,4)>.64)p.line(x,y,x+1,y-2,grass[3]);else p.put(x,y,grass[1]);
  }
  // Pond shore and stepped water highlights.
  p.ellipse(207,150,87,27,'#4c6755');p.ellipse(207,150,83,24,'#0d3446');
  for(let y=128;y<174;y++)for(let x=124;x<291;x++)if(pondAt(x,y)){
    const n=rand(81,Math.floor(x/5),Math.floor(y/2));p.put(x,y,n>.72?'#245666':n>.4?'#1b4859':'#12394d');
  }
  for(let i=0;i<15;i++){const x=140+rand(11,i,1)*122,y=133+rand(11,i,2)*32;if(pondAt(x,y))p.line(x,y,x+rand(11,i,3)*9,y,'#367082');}
  // Cottage: layered eaves, roof tiles, warm shutters, plants and a small chimney.
  p.rect(157,77,58,36,'#897d5c');p.rect(157,80,4,33,'#6f7157');p.rect(204,80,11,33,'#6c674d');
  for(let y=59;y<82;y++){const width=(y-58)*1.4;p.rect(185-width,y,width*2+7,1,y%4===0?'#54726d':'#365651');}
  p.rect(151,80,72,3,'#223b37');p.rect(159,84,54,2,'#aa9771');p.rect(203,54,7,12,'#6d7666');p.rect(201,53,11,3,'#263e3a');
  p.rect(180,92,14,21,'#334a3d');p.rect(182,94,9,18,'#485c44');p.put(190,104,'#c4b46e');
  for(const x of [164,199]){p.rect(x,89,11,12,'#253d35');p.rect(x+1,90,9,10,'#deb66c');p.rect(x+5,90,1,10,'#6b7454');p.rect(x+1,95,9,1,'#7c8156');}
  p.rect(151,113,76,3,'#263d31');p.rect(156,112,5,2,'#a8a078');p.rect(214,111,6,3,'#aa9971');
  // Bridge over the pond's left inlet.
  for(let x=124;x<165;x++){let y=135-Math.round(Math.sin((x-124)/41*Math.PI)*5);p.rect(x,y,1,10,x%4===0?'#9c9169':'#736f51');}
  for(const x of [125,137,151,163])p.rect(x,124-Math.round(Math.sin((x-124)/41*Math.PI)*5),2,18,'#485e46');
  p.line(125,124,143,118,'#a59c71');p.line(143,118,164,124,'#a59c71');
  // The fire sits on a gravel patch. Flowers await the click-triggered bloom.
  p.ellipse(78,143,31,9,'#59614c');for(let i=0;i<35;i++)p.put(51+rand(17,i,1)*55,139+rand(17,i,2)*8,i%2?'#748069':'#424e40');
  for(let i=0;i<16;i++){const x=258+rand(45,i,1)*45,y=112+rand(45,i,2)*21;p.line(x,y,x,y-5,'#618456');p.put(x-1,y-5,'#caa5a0');p.put(x+1,y-5,'#e1c2ad');}
  for(const x of [24,111,290]){p.rect(x,129,2,11,'#61765b');p.rect(x-2,126,6,4,'#c1bb74');p.rect(x-3,125,8,2,'#3d5845');}
  // Foreground plants occlude back-layer VFX; their glow remains a screen-space approximation.
  p=pixelTools(fg);
  function tree(x,y,h,seed){
    p.rect(x-3,y-h,7,h,'#1b302a');p.rect(x+1,y-h,2,h,'#4d5c3b');
    for(let j=0;j<14;j++){
      const xx=x+(rand(seed,j,1)-.5)*48,yy=y-h+rand(seed,j,2)*40;
      p.ellipse(xx,yy,9+rand(seed,j,3)*7,6+rand(seed,j,4)*5,'#16392e');
      p.ellipse(xx-1,yy-3,8+rand(seed,j,3)*5,4,'#285140');p.line(xx-6,yy-5,xx+2,yy-5,'#3c674a');
    }
  }
  tree(25,123,52,112);tree(301,112,55,113);
  for(let i=0;i<25;i++){const x=rand(91,i,1)*W,y=174+rand(91,i,2)*7;p.line(x,y,x-2,y-7,'#2a573d');p.line(x,y,x+3,y-5,'#467249');}
  return{bg,fg};
}
function optionFor(key,settings,overlay){
  const o={overlay,light:settings.glow??.7};
  if(settings.palette==='garden'){
    if(key==='fireflies')o.palette=PALETTES.garden;
    if(key==='ripples')o.palette=['#0c2231','#173b49','#265563','#4a8790','#8fc4c6','#d2e7d5'];
    if(key==='petals')o.palette=['#412c3b','#77505d','#ac7d84','#d6a7a7','#efd0bb','#fff0da'];
  }else if(settings.palette!=='native'&&PALETTES[settings.palette])o.palette=PALETTES[settings.palette];
  if(key==='rain')o.density=settings.density??.5;
  if(key==='campfire')o.height=20;
  if(key==='bloom'&&settings.palette==='moon')o.petal=['#193657','#3f8ba8','#91cbd0','#e5f7ec'];
  return o;
}
export class Garden{
  constructor(settings={}){this.configure(settings);}
  configure(settings={}){
    this.settings={preset:'night',palette:'garden',glow:.7,density:.5,...settings};this.time=0;this.events=[];this.nodes=[];this.clickCount=0;
    const s=this.settings,pre=PRESETS[s.preset]||PRESETS.night;this.base=makeGarden(s.preset);this.frame=createFrame(W,H);this.rgba=new Uint8ClampedArray(W*H*4);this.scratch=createFrame(W,H);
    this.nodes.push({key:pre.weather,fx:createFx(EFFECTS[pre.weather].module,{x:160,y:170,...optionFor(pre.weather,s,true)})});
    if(pre.fire)this.nodes.push({key:'campfire',fx:createFx(campfire,{x:78,y:143,...optionFor('campfire',s,true)})});
    this.nodes.push({key:'ripples',water:true,fx:createFx(ripples,{x:209,y:150,...optionFor('ripples',s,true),light:.4})});
  }
  trigger(x,y){
    if(pondAt(x,y)){this.events.push({key:'ripples',water:true,life:1.7,fx:createFx(ripples,{x,y,...optionFor('ripples',this.settings,true),light:.45})});}
    else{this.events.push({key:'bloom',fx:createFx(bloom,{x:Math.min(294,Math.max(48,x)),y:Math.min(170,Math.max(110,y)),...optionFor('bloom',this.settings,true)})});}
    this.clickCount++;return pondAt(x,y)?'water':'bloom';
  }
  step(dt){
    this.time+=dt;for(const n of [...this.nodes,...this.events]){n.fx.update(dt);if(n.life&&n.fx.t>=n.life)n.fx.stop();}
    this.events=this.events.filter(n=>!n.fx.done());return this.draw();
  }
  draw(){
    const f=clearFrame(this.frame),s=clearFrame(this.scratch);
    const nodes=[...this.nodes,...this.events];
    for(const n of nodes)if(!n.water)n.fx.draw(f,'back');
    for(let i=0;i<f.color.length;i++)if(this.base.fg[i])f.color[i]=this.base.fg[i];
    for(const n of nodes)if(!n.water)n.fx.draw(f,'front');
    for(const n of nodes)if(n.water)n.fx.draw(s);
    for(let i=0;i<f.color.length;i++)if(pondAt(i%W,Math.floor(i/W))){if(s.color[i])f.color[i]=s.color[i];if(s.light[i])f.light[i]=s.light[i];}
    return composite(f,this.rgba,this.base.bg);
  }
}
export function makeOriginal(key,settings={}){
  const m=EFFECTS[key].module,[w,h]=m.meta.size,[x,y]=m.meta.origin,frame=createFrame(w,h),rgba=new Uint8ClampedArray(w*h*4),bg=backdrop(m.meta.bg,w,h,y);
  const s={palette:'native',glow:1,...settings};const opts=optionFor(key,s,false);
  // Native view retains all effect defaults, including fire height and rain density.
  delete opts.height;delete opts.density;
  const fx=createFx(m,{x,y,...opts});return{w,h,fx,rgba,frame,draw(){clearFrame(frame);fx.draw(frame);return composite(frame,rgba,bg);},step(dt){fx.update(dt);return this.draw();}};
}
