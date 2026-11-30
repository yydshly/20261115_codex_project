'use strict';
const COMMIT='620163eedb3529d9cd23a3994ed8d287d06f760d';
const rawBase='https://raw.githubusercontent.com/heydamir/unslop/'+COMMIT+'/skills/unslop/references/refs/';
const blobBase='https://github.com/heydamir/unslop/blob/'+COMMIT+'/skills/unslop/';
const sheetURL=rawBase+'story-dashboard-frames.webp';
document.querySelector('#frame-before').src=sheetURL;
document.querySelector('#frame-current').src=sheetURL;
document.querySelector('#story-sheet').src=sheetURL;
document.querySelector('#sheet-source').href=sheetURL;
document.querySelector('#refs-source').href=blobBase+'references/refs.md';
document.querySelector('#skill-source').href=blobBase+'SKILL.md';
document.querySelector('#signs-source').href=blobBase+'references/signs.md';
document.querySelector('#tokens-source').href=blobBase+'references/tokens.md';
const frameCopy={
 0:{label:'作者起点 · 第1帧',caption:'界面外壳有较多高亮和装饰。',description:'与左侧相同。可见紫色界面、问候语、发光边缘与柱状图。这里只观察视觉，不对原页面功能下结论。'},
 1:{label:'作者过程 · 第2帧',caption:'用测量标注指出界面里的问题。',description:'可见红色引导线与间距标记。这是作者的过程呈现，不是本轮运行自动检查工具得到的结果。'},
 4:{label:'作者过程 · 第5帧',caption:'外壳已转为安静的深色。',description:'可见紫色大面积表面被收敛，问候语与原有卡片仍在。它是中间过程，不应只用这一帧概括最终设计。'},
 7:{label:'作者完成状态 · 第8帧',caption:'月份、付款卡片和数据图区形成重点。',description:'已观察：完成状态以深色为主，标题改为月份，卡片与曲线图承担较多视觉细节。图表表达也有变化；本轮未审计数据含义或业务功能是否等价。'}
};
const frameButtons=[...document.querySelectorAll('[data-frame]')];
function selectFrame(index){const d=frameCopy[index];const img=document.querySelector('#frame-current');img.style.left=-(index%4)*100+'%';img.style.top=-Math.floor(index/4)*100+'%';img.alt=d.label+'：'+d.caption;document.querySelector('#frame-label').textContent=d.label;document.querySelector('#frame-caption').textContent=d.caption;document.querySelector('#frame-observed').textContent=d.description;frameButtons.forEach(x=>x.setAttribute('aria-pressed',String(Number(x.dataset.frame)===index)));}
frameButtons.forEach(x=>x.addEventListener('click',()=>selectFrame(Number(x.dataset.frame))));selectFrame(7);
const finished=[
 {file:'unslop-dashboard-after.webp',alt:'作者财务面板完成稿：深色界面，付款卡片与彩色曲线图',caption:'财务面板完成稿 · Damir Sokolovsky',observation:'已观察作者另外发布的完成图：石墨灰界面、侧栏、月份标题、付款卡片，以及带比较区域的彩色曲线图。这是静态设计完成稿，不是本轮改造后的网页。'},
 {file:'meadow-3d.webp',alt:'作者Meadow页脚完成稿：草地、天空、大字标与柔和几何物体',caption:'Meadow草地页脚 · Damir Sokolovsky',observation:'已观察：顶部说明与链接留在浅色空间，下方由草地、天空、大字标和几何物体承担主要视觉。这更接近我们的自然氛围；可借鉴主次关系，不照搬题材或物件。'}
];
const finishTabs=[...document.querySelectorAll('[data-finish]')];
const finishedImage=document.querySelector('#finished-image');
const finishedStatus=document.querySelector('#finished-status');
finishedImage.addEventListener('load',()=>{finishedImage.classList.remove('loading');finishedStatus.hidden=true;});
finishedImage.addEventListener('error',()=>{finishedImage.classList.add('loading');finishedStatus.hidden=false;finishedStatus.textContent='原站图片暂未载入，可通过原图链接查看。';});

function selectFinished(index){const d=finished[index];const img=document.querySelector('#finished-image');img.classList.add('loading');finishedStatus.hidden=false;finishedStatus.textContent='正在载入作者完成稿…';img.src=rawBase+d.file;img.alt=d.alt;document.querySelector('#finished-caption').textContent=d.caption;document.querySelector('#finished-source').href=rawBase+d.file;document.querySelector('#finished-observed').textContent=d.observation;document.querySelector('#finish-panel').setAttribute('aria-labelledby','finish-tab-'+index);finishTabs.forEach((x,i)=>{x.setAttribute('aria-selected',String(i===index));x.tabIndex=i===index?0:-1;});}
finishTabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectFinished(index));tab.addEventListener('keydown',event=>{if(event.ctrlKey||event.altKey||event.metaKey)return;let next=index;if(event.key==='ArrowRight')next=(index+1)%finishTabs.length;else if(event.key==='ArrowLeft')next=(index+finishTabs.length-1)%finishTabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=finishTabs.length-1;else return;event.preventDefault();selectFinished(next);finishTabs[next].focus();});});selectFinished(0);
const passes={
 direction:{title:'页面为谁服务，主要内容是什么？',description:'作者要求先看真实页面、列出具体问题，再决定改多少；用产品、气质、内容世界、视觉重点和识别细节来描述方向。已有成熟设计时应以现有方向为基础。',ours:'对我们：研究页服务理解与判断，主角是作者效果、验证证据与具体用途；世界展示页的主角可以是场景和人物。'},
 craft:{title:'把每一层修完整，再处理下一层。',description:'作者的顺序为间距、颜色、图标、文案、字体、布局、细节、视觉与动作。它让助手先解决基础做工，再加入必要的视觉表现。',ours:'对我们：统一文字角色、说明字号、图片留白、来源位置和控件反馈。实际值仍应适合中文、内容密度及现有组件。'},
 verify:{title:'回到浏览器，确认变化是否解决了问题。',description:'检查修改后的页面并对照原问题，保留改动说明。作者提供的截图和故事视频脚本只是可选工具链，不能替代对可读性、交互和内容准确性的判断。',ours:'对我们：看手机与桌面、操作按钮与链接、检查归因与阅读顺序；不凭一张完成图声称功能全部保留或用户体验已经提升。'}
};
const passButtons=[...document.querySelectorAll('[data-pass]')];
function selectPass(key){const d=passes[key];passButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.pass===key)));document.querySelector('#pass-title').textContent=d.title;document.querySelector('#pass-description').textContent=d.description;document.querySelector('#pass-ours').textContent=d.ours;}
passButtons.forEach(x=>x.addEventListener('click',()=>selectPass(x.dataset.pass)));selectPass('direction');
document.querySelector('#select-prompt').addEventListener('click',()=>{const prompt=document.querySelector('#our-prompt');prompt.focus();prompt.select();document.querySelector('#selection-status').textContent='已选中全部返修草案，按Ctrl+C复制。';});
