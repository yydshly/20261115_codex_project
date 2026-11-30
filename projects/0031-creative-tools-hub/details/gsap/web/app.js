'use strict';
const authorCases = [
  {name:'GSAP Showreel 2025 · 官网集锦',url:'https://gsap.com/community/uploads/pages_media/showreel-2-25-small.mp4?_cb=1769447017',source:'https://gsap.com/',identity:'GSAP官网展示的2025作品集锦，包含多位创作者的作品。这不是本轮制作的片子。',observed:'已实播观察：开场为GSAP标识，8秒处是多图排列的网页画廊。可继续播放，观察文字、图片与场景怎样衔接；本轮只核对选定画面，未逐项验证原作品实现。'},
  {name:'Nocturnal Dream · Liubomyr Ulytskyi',url:'https://gsap.com/community/uploads/monthly_2026_10/NocturnalDream-site-of-the-week.mp4.51a593f6882a8603f6ae6ad8c2c81d31.mp4',source:'https://gsap.com/text/',identity:'GSAP官网推荐的社区作品Nocturnal Dream，作者Liubomyr Ulytskyi。演示完整网页效果，不能将所有效果归给GSAP。',observed:'已实播观察：8秒处为深色页面、扇形卡片与上方标题。可看已有素材怎样组成浏览体验；具体三维与转场实现，不能单凭画面归因。'}
];
const authorVideo=document.querySelector('#author-video');
const authorTabs=[...document.querySelectorAll('[data-case]')];
const authorMoments=[document.querySelector('#author-start'),document.querySelector('#author-middle')];
const mediaError=document.querySelector('#media-error');
function selectCase(index){
  authorVideo.pause();
  authorTabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
  const c=authorCases[index];
  document.querySelector('#author-panel').setAttribute('aria-labelledby','author-tab-'+index);
  document.querySelector('#author-identity').textContent=c.identity;
  document.querySelector('#author-name').textContent=c.name;
  document.querySelector('#author-source').href=c.source;
  document.querySelector('#author-observed').textContent=c.observed;
  mediaError.hidden=true;authorMoments.forEach(x=>x.disabled=true);
  authorVideo.src=c.url;authorVideo.load();
}
authorTabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectCase(index));tab.addEventListener('keydown',event=>{if(event.ctrlKey||event.altKey||event.metaKey)return;let next=index;if(event.key==='ArrowRight')next=(index+1)%authorTabs.length;else if(event.key==='ArrowLeft')next=(index+authorTabs.length-1)%authorTabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=authorTabs.length-1;else return;event.preventDefault();selectCase(next);authorTabs[next].focus();});});
authorVideo.addEventListener('loadedmetadata',()=>authorMoments.forEach(x=>x.disabled=false));
authorVideo.addEventListener('error',()=>{mediaError.hidden=false;authorMoments.forEach(x=>x.disabled=true);});
document.querySelector('#play-author').addEventListener('click',async()=>{try{if(sequence)sequence.pause();if(authorVideo.ended)authorVideo.currentTime=0;authorVideo.scrollIntoView({block:'center',behavior:'auto'});await authorVideo.play();}catch{mediaError.hidden=false;}});
authorMoments.forEach((button,i)=>button.addEventListener('click',()=>{authorVideo.pause();authorVideo.currentTime=Math.min([1,8][i],Math.max(0,authorVideo.duration-.1));authorVideo.scrollIntoView({block:'center',behavior:'auto'});}));
selectCase(0);
const task=document.querySelector('#our-prompt');
document.querySelector('#select-prompt').addEventListener('click',()=>{task.focus();task.select();document.querySelector('#selection-status').textContent='已选中全部任务文字，按Ctrl+C复制。';});
const modeButtons=[...document.querySelectorAll('[data-mode]')];
const status=document.querySelector('#engine-status');
const seek=document.querySelector('#demo-seek');
const time=document.querySelector('#demo-time');
const demoButtons=['demo-play','demo-pause','demo-reverse','demo-reset'].map(id=>document.getElementById(id));
const descriptions={quiet:'我们的克制版：标题上移12像素，1.15秒柔和减速；标签移动8像素、逐个错开0.6秒。背景、文案与标签保持相同。',lively:'动感示意：标题上移80像素并带弹性回摆；标签移动50像素、逐个错开0.25秒。用于比较动作语气，不作为我们的最终风格。'};
let mode='quiet';let sequence=null;
function updateTime(){const t=sequence?sequence.time():0;seek.value=t.toFixed(2);time.value=t.toFixed(2)+' / 8.00秒';}
function buildSequence(){
  document.querySelector('#mode-description').textContent=descriptions[mode];
  modeButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
  if(!window.gsap)return;
  if(sequence){sequence.revert();sequence.kill();}
  const quiet=mode==='quiet';
  sequence=gsap.timeline({paused:true,onUpdate:updateTime});
  sequence.fromTo('#stage-heading',{y:quiet?12:80,rotation:quiet?0:-4,opacity:0},{y:0,rotation:0,opacity:1,duration:quiet?1.15:.7,ease:quiet?'sine.out':'back.out(1.6)'},0);
  sequence.fromTo('#guide-line',{opacity:0},{opacity:.65,duration:1.1},1.2);
  sequence.fromTo('#water-rings',{scale:.65,opacity:0,transformOrigin:'center'},{scale:quiet?1.12:1.65,opacity:.75,duration:quiet?1.8:.8,ease:'sine.out'},1.6);
  sequence.to('#water-rings',{scale:quiet?1.25:1.9,opacity:.25,duration:2,ease:'sine.inOut'},3.4);
  sequence.fromTo('.stage-label',{x:quiet?8:50,opacity:0},{x:0,opacity:1,duration:quiet?.7:.45,stagger:quiet?.6:.25,ease:quiet?'sine.out':'back.out(1.4)'},2.4);
  sequence.fromTo('#stage-footer',{y:quiet?6:25,opacity:0},{y:0,opacity:1,duration:1,ease:'sine.out'},5.6);
  sequence.to(['#stage-heading','#guide-line','#water-rings','.stage-label','#stage-footer'],{opacity:0,duration:1,ease:'sine.inOut'},7);
  sequence.pause(0);updateTime();
}
modeButtons.forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.mode;buildSequence();}));
buildSequence();
if(window.gsap&&gsap.version==='3.15.1'){
  demoButtons.forEach(x=>x.disabled=false);seek.disabled=false;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){sequence.progress(.75).pause();status.textContent='GSAP 3.15.1已载入。检测到减少动态偏好，先显示静态内容；仅在主动操作时播放。';}
  else status.textContent='GSAP 3.15.1已载入。点击播放，或拖动时间查看同一条时间线。';
  document.querySelector('#demo-play').addEventListener('click',()=>{authorVideo.pause();document.querySelector('#stage').scrollIntoView({block:'center',behavior:'auto'});if(sequence.time()>=7.99)sequence.restart();else sequence.play();});
  document.querySelector('#demo-pause').addEventListener('click',()=>sequence.pause());
  document.querySelector('#demo-reverse').addEventListener('click',()=>{if(sequence.time()<=.01)sequence.seek(8);sequence.reverse();});
  document.querySelector('#demo-reset').addEventListener('click',()=>{sequence.pause(0);updateTime();});
  seek.addEventListener('input',()=>{sequence.pause().time(Number(seek.value));updateTime();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){sequence.pause();authorVideo.pause();}});
}else{status.textContent='动画库未载入或版本不符：示意保留静态内容，动画控制不可用。官方效果可通过官网出处查看。';}
