import {Garden,EFFECTS,PRESETS,makeOriginal,W,H} from './garden.mjs';
const $=s=>document.querySelector(s),canvas=$('#scene'),ctx=canvas.getContext('2d'),off=document.createElement('canvas'),oc=off.getContext('2d');
off.width=W;off.height=H;ctx.imageSmoothingEnabled=false;
let settings={preset:'night',palette:'garden',glow:.7,density:.5},garden=new Garden(settings),selected='fireflies',mode='garden',paused=false,speed=1,original=makeOriginal(selected),last=performance.now(),clock=0;
const stateText=()=>mode==='garden'?`${PRESETS[settings.preset].name} · 点击庭院，让它回应`:`${EFFECTS[selected].name} · 完整原效果，保留默认背景与地面`;
function reset(text){garden=new Garden(settings);original=makeOriginal(selected,{palette:settings.palette,glow:settings.glow});clock=0;$('#status').textContent=text||stateText();}
function setMode(next){mode=next;$('#garden-tab').classList.toggle('active',mode==='garden');$('#original-tab').classList.toggle('active',mode==='original');$('#garden-tab').setAttribute('aria-pressed',String(mode==='garden'));$('#original-tab').setAttribute('aria-pressed',String(mode==='original'));$('#scene-note').textContent=mode==='garden'?'点击池塘，看水纹散开 · 点击花圃，让一朵花亮起':'原效果完整预览 · 同一份代码，可更改配色与速度';$('#scene-name').textContent=mode==='garden'?PRESETS[settings.preset].name:EFFECTS[selected].name;reset();}
function showPixels(rgba,w,h){off.width=w;off.height=h;oc.putImageData(new ImageData(rgba,w,h),0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#10151f';ctx.fillRect(0,0,canvas.width,canvas.height);const s=Math.min(canvas.width/w,canvas.height/h),x=(canvas.width-w*s)/2,y=(canvas.height-h*s)/2;ctx.drawImage(off,x,y,w*s,h*s);}
function draw(dt){if(mode==='garden')showPixels(garden.step(dt),W,H);else{if(original.fx.done())original=makeOriginal(selected,{palette:settings.palette,glow:settings.glow});showPixels(original.step(dt),original.w,original.h);}}
for(const [key,e] of Object.entries(EFFECTS)){
  const b=document.createElement('button');b.className='fx-card'+(key===selected?' selected':'');b.dataset.effect=key;b.setAttribute('aria-label',`选择${e.name}效果`);b.setAttribute('aria-pressed',String(key===selected));
  const c=document.createElement('canvas');c.width=320;c.height=200;c.setAttribute('aria-hidden','true');const preview=makeOriginal(key),t=key==='bloom'?1.15:key==='fireflies'?2.4:1;preview.fx.update(t);const pixels=preview.draw(),tmp=document.createElement('canvas');tmp.width=preview.w;tmp.height=preview.h;tmp.getContext('2d').putImageData(new ImageData(pixels,preview.w,preview.h),0,0);const cc=c.getContext('2d');cc.imageSmoothingEnabled=false;cc.fillStyle='#11121c';cc.fillRect(0,0,c.width,c.height);const scale=Math.min(320/preview.w,200/preview.h);cc.drawImage(tmp,(320-preview.w*scale)/2,(200-preview.h*scale)/2,preview.w*scale,preview.h*scale);
  const label=document.createElement('div');label.innerHTML=`<strong>${e.name}</strong><small>${e.module.meta.loop?'LOOP':'ONE SHOT'} · ${e.module.meta.duration}s</small>`;b.append(c,label);b.onclick=()=>{selected=key;document.querySelectorAll('[data-effect]').forEach(n=>{const on=n.dataset.effect===key;n.classList.toggle('selected',on);n.setAttribute('aria-pressed',String(on));});$('#effect-name').textContent=e.name;$('#effect-desc').textContent=e.desc;$('#effect-use').textContent=e.use;if(mode==='original')setMode('original');};$('#effect-grid').append(b);
}
$('#garden-tab').onclick=()=>setMode('garden');$('#original-tab').onclick=()=>{settings.palette='native';$('#palette').value='native';setMode('original');};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{settings.preset=b.dataset.preset;settings.palette=b.dataset.preset==='moon'?'moon':'garden';$('#palette').value=settings.palette;document.querySelectorAll('[data-preset]').forEach(n=>{const on=n===b;n.classList.toggle('selected',on);n.setAttribute('aria-pressed',String(on));});setMode('garden');});
$('#palette').onchange=e=>{settings.palette=e.target.value;reset('新的光色已就绪。');};
$('#speed').oninput=e=>{speed=+e.target.value;$('#speed-value').textContent=`${speed.toFixed(1).replace('.0','')}×`;};
$('#glow').oninput=e=>{settings.glow=+e.target.value;$('#glow-value').textContent=settings.glow===0?'关闭':settings.glow>.9?'明亮':'柔和';reset();};
$('#density').oninput=e=>{settings.density=+e.target.value;$('#density-value').textContent=settings.density>.7?'密雨':'小雨';reset();};
$('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'继续播放':'暂停画面';$('#pause').setAttribute('aria-pressed',String(paused));};
$('#reset').onclick=()=>{paused=false;$('#pause').textContent='暂停画面';$('#pause').setAttribute('aria-pressed','false');reset('小庭回到最初，重新碰一碰池塘。');};
function trigger(x,y){if(mode!=='garden')setMode('garden');const kind=garden.trigger(x,y);$('#status').textContent=kind==='water'?'水纹散开了。再试一次，看看水环相遇。':'一朵花正在亮起，等它绽放、散去。';}
canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect();trigger((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H);});
canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();trigger(274,134);}});
$('#bloom').onclick=()=>trigger(274,134);
document.addEventListener('visibilitychange',()=>{last=performance.now();});
function tick(now){const dt=Math.min(.06,(now-last)/1000);last=now;if(!document.hidden&&!paused){clock+=dt*speed;draw(dt*speed);}requestAnimationFrame(tick);}draw(0);requestAnimationFrame(tick);
