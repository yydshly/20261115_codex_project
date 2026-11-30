import {EffectComparison,MODES,VIEW_W,VIEW_H,COMPARISON} from './effect-comparison.mjs';
const $=s=>document.querySelector(s),modes=Object.keys(MODES),contexts=modes.map(m=>$('#'+m).getContext('2d'));
const off=document.createElement('canvas');off.width=VIEW_W;off.height=VIEW_H;const oc=off.getContext('2d');
let scenes,frame=0,paused=false,last=performance.now(),accumulator=0;
function reset(){scenes=modes.map(m=>new EffectComparison(m));frame=0;accumulator=0;last=performance.now();paint(scenes.map(s=>s.draw()));}
function paint(pixels){for(let i=0;i<modes.length;i++){oc.putImageData(new ImageData(pixels[i],VIEW_W,VIEW_H),0,0);contexts[i].imageSmoothingEnabled=false;contexts[i].drawImage(off,0,0,640,360);}$('#time').textContent=`${(frame/30).toFixed(1)} / 12.0 s`;}
function advance(){if(frame>=COMPARISON.duration*30)reset();frame++;paint(scenes.map(s=>s.step(1/30)));}
function setPaused(value){paused=value;$('#pause').textContent=paused?'继续':'暂停';$('#pause').setAttribute('aria-pressed',String(paused));last=performance.now();accumulator=0;}
$('#pause').onclick=()=>setPaused(!paused);$('#restart').onclick=()=>{reset();setPaused(false);};
$('#freeze4').onclick=()=>{setPaused(true);reset();for(let i=0;i<120;i++)advance();};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const mode=b.dataset.view;$('#panels').classList.toggle('single',mode!=='all');document.querySelectorAll('[data-mode]').forEach(p=>p.hidden=mode!=='all'&&p.dataset.mode!==mode);document.querySelectorAll('[data-view]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));});
document.addEventListener('visibilitychange',()=>{last=performance.now();accumulator=0;});
function tick(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(!paused&&!document.hidden){accumulator+=dt;while(accumulator>=1/30){advance();accumulator-=1/30;}}requestAnimationFrame(tick);}
reset();requestAnimationFrame(tick);
