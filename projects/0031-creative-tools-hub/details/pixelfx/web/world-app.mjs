import {World,PLACES,VIEW_W,VIEW_H,WORLD_W,WORLD_H} from './world.mjs';
const $=s=>document.querySelector(s),storageKey='yingyu-garden-world:v1';
let saved=null,storageAvailable=true;try{saved=JSON.parse(localStorage.getItem(storageKey)||'null');}catch{storageAvailable=false;}
const world=new World(saved),canvas=$('#world'),ctx=canvas.getContext('2d'),off=document.createElement('canvas'),oc=off.getContext('2d');off.width=VIEW_W;off.height=VIEW_H;
const keys=new Set(),touch=new Set();let last=performance.now(),paused=false,begun=!!saved,seenNotice=-1,lastRevision=-1,lastSave=0,lastPosition='',mapLast=0;
if(begun)$('#arrival').hidden=true;
const dir={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
const touchDir={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function begin(){begun=true;$('#arrival').hidden=true;canvas.focus({preventScroll:true});last=performance.now();}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(world.snapshot()));$('#save-state').textContent='足迹已记住';storageAvailable=true;}catch{storageAvailable=false;$('#save-state').textContent='当前浏览器无法保存足迹';}$('#save-note').textContent=storageAvailable?'足迹保存在当前浏览器。下次回来，点亮的灯和照料过的花还在。':'当前浏览器无法保存足迹，本次仍可自由散步。';}
function draw(pixels){
  oc.putImageData(new ImageData(pixels,VIEW_W,VIEW_H),0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0,canvas.width,canvas.height);
  // Keep the traveller visible in the closer mobile crop, including both world edges.
  const relativeX=world.player.x-world.camera.x,shift=relativeX<78?78-relativeX:relativeX>242?242-relativeX:0;
  canvas.style.setProperty('--camera-shift',`${shift/VIEW_W*100}%`);
}
function journal(){
  const s=world.state;$('#journal-intro').textContent=s.tea?'灯都亮过，花也有人照料。此后每一次回来，都有一处熟悉的暖。':'灯、花，还有一只愿意跟你散步的小猫。慢慢来。';
  const entries=[['晚归灯',`${s.lamps.length} / 3 盏已亮`],['晚花小圃',s.flowers?'花已经留下':'等一壶水或一场雨'],['檐下的小猫',s.catBond?'愿意陪你散步':'还在等一个招呼'],['窗里的热茶',s.tea?'已经泡好':'等你点亮归途']];
  $('#journal-progress').replaceChildren(...entries.map(([label,value])=>{const a=document.createElement('article'),span=document.createElement('span'),strong=document.createElement('strong');span.textContent=label;strong.textContent=value;a.append(span,strong);return a;}));
  $('#journal-places').replaceChildren(...PLACES.map(p=>{const visited=s.visited.includes(p.id),a=document.createElement('article'),h=document.createElement('h4'),text=document.createElement('p');a.className='journal-place'+(visited?'':' unvisited');h.textContent=`${visited?'✓':'○'} ${p.name}`;text.textContent=visited?p.description:'沿着小路，等你亲自走到这里。';a.append(h,text);return a;}));
}
function ui(){
  $('#place').textContent=world.place?.name||'晚归小路';$('#lamps').textContent=`${world.state.lamps.length} / 3`;
  $('#quest').textContent=world.state.tea?'灯亮着，今晚安心住下':world.state.lamps.length===3?'灯都亮了，回家泡一壶茶':'沿路点亮三盏晚归灯';
  const near=world.nearest();$('#action-label').textContent=world.actionLabel(near);$('#interact').disabled=!begun||(!near&&!world.sitting);
  if(world.notice.id!==seenNotice){$('#notice').textContent=world.notice.text;seenNotice=world.notice.id;}
  for(const b of document.querySelectorAll('[data-weather]'))b.setAttribute('aria-pressed',String(b.dataset.weather===world.state.weather));
  $('#journal-count').textContent=world.state.visited.length;
  if(world.revision!==lastRevision){lastRevision=world.revision;journal();if(begun)save();}
}
function setPause(value){paused=value;keys.clear();touch.clear();$('#paused-overlay').hidden=!paused;$('#pause').setAttribute('aria-pressed',String(paused));$('#pause').textContent=paused?'继续':'暂停';if(!paused)canvas.focus({preventScroll:true});last=performance.now();}
function paintMap(){const m=$('#map').getContext('2d');m.putImageData(new ImageData(world.renderMap(),WORLD_W,WORLD_H),0,0);m.strokeStyle='#efe5b1';m.lineWidth=2;m.beginPath();m.arc(world.player.x,world.player.y-7,11,0,Math.PI*2);m.stroke();m.fillStyle='#f9e3a5';m.fillRect(world.player.x-3,world.player.y-10,6,6);}
function openDialog(id){keys.clear();touch.clear();if(id==='map-dialog')paintMap();else journal();$('#'+id).showModal();}
$('#begin').onclick=begin;$('#interact').onclick=()=>{world.interact();ui();canvas.focus({preventScroll:true});};
$('#pause').onclick=()=>setPause(!paused);$('#resume').onclick=()=>setPause(false);
$('#open-map').onclick=()=>openDialog('map-dialog');$('#open-journal').onclick=()=>openDialog('journal-dialog');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).close());
document.querySelectorAll('dialog').forEach(d=>{d.addEventListener('close',()=>{keys.clear();touch.clear();last=performance.now();canvas.focus({preventScroll:true});});d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
const destinations=[['lamp-home','檐下灯'],['lamp-pond','池畔灯'],['lamp-hill','山径灯'],['bench','果树长椅'],['flowers','晚花小圃'],['pond','听雨栈桥'],['cat','檐下的小猫'],['home','回到小屋']];
for(const [i,[id,name]]of destinations.entries()){const b=document.createElement('button'),n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0');b.append(n,document.createTextNode(name));b.setAttribute('aria-label',`走向${name}`);b.onclick=()=>{$('#map-dialog').close();begin();world.goToObject(id);ui();};$('#destinations').append(b);}
$('#map').addEventListener('pointerdown',e=>{const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*WORLD_W,y=(e.clientY-r.top)/r.height*WORLD_H;$('#map-dialog').close();begin();world.click(x,y);ui();});
document.querySelectorAll('[data-weather]').forEach(b=>b.onclick=()=>{world.setWeather(b.dataset.weather);ui();});
canvas.addEventListener('pointerdown',e=>{if(!begun)begin();if(paused)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*VIEW_W+Math.round(world.camera.x),y=(e.clientY-r.top)/r.height*VIEW_H+Math.round(world.camera.y);world.click(x,y);canvas.focus({preventScroll:true});ui();});
window.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  const key=e.key.length===1?e.key.toLowerCase():e.key,target=e.target;
  if(key==='Escape'&&begun){e.preventDefault();setPause(!paused);return;}
  const control=target instanceof HTMLElement&&target.closest('button,a,input,select,textarea');
  if(control&&key!=='Escape')return;
  if(dir[key]){e.preventDefault();if(!begun)begin();if(!paused)keys.add(key);}
  else if((key==='e'||key===' ')&&begun&&!paused){e.preventDefault();if(!e.repeat){world.interact();ui();}}
  else if(key==='m'&&begun){e.preventDefault();openDialog('map-dialog');}
});
window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',()=>{keys.clear();touch.clear();});document.addEventListener('visibilitychange',()=>{keys.clear();touch.clear();last=performance.now();if(begun)save();});window.addEventListener('pagehide',()=>{if(begun)save();});
for(const b of document.querySelectorAll('[data-direction]')){b.addEventListener('pointerdown',e=>{e.preventDefault();begin();b.setPointerCapture(e.pointerId);touch.add(b.dataset.direction);});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>touch.delete(b.dataset.direction));}
function tick(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;const dialog=!!document.querySelector('dialog[open]');
  if(!document.hidden&&!paused&&!dialog){let x=0,y=0;if(begun){for(const k of keys){x+=dir[k][0];y+=dir[k][1];}for(const k of touch){x+=touchDir[k][0];y+=touchDir[k][1];}}draw(world.step(begun?dt:0,{x,y}));ui();
    if(begun&&now-lastSave>2500){const pos=`${Math.round(world.player.x)},${Math.round(world.player.y)}`;if(pos!==lastPosition){save();lastPosition=pos;}lastSave=now;}}
  if(dialog&&$('#map-dialog').open&&now-mapLast>500){paintMap();mapLast=now;}
  requestAnimationFrame(tick);
}
draw(world.draw());ui();requestAnimationFrame(tick);
