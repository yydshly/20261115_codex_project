'use strict';
const COMMIT='d41d9860b0094dcb68030657da63461212835aaa';
const raw='https://raw.githubusercontent.com/pbakaus/impeccable/'+COMMIT+'/docs/images/';
const beforeURL=raw+'readme-without.webp',afterURL=raw+'readme-with.webp';
document.querySelector('#without-image').src=beforeURL;
document.querySelector('#with-image').src=afterURL;
document.querySelector('#without-source').href=beforeURL;
document.querySelector('#with-source').href=afterURL;
document.querySelector('#readme-source').href='https://github.com/pbakaus/impeccable/blob/'+COMMIT+'/README.md';
document.querySelector('#skill-source').href='https://github.com/pbakaus/impeccable/blob/'+COMMIT+'/skill/SKILL.src.md';
const neoCases=[
 {url:'https://impeccable.style/assets/cases/neo-mirai/live-fold.webp',alt:'官方Neo Mirai实际网页首屏截图：城市插画、巨大大会标题和下方深色议程区',caption:'已实现网页首屏 · 官方案例截图',description:'官方发布的网页首屏截图。城市插画、标题和下方议程区建立层级；图像、代码实现和浏览器返修分别贡献效果。'},
 {url:'https://impeccable.style/assets/openai_image_2_hifi.jpg',alt:'官方Neo Mirai整页设计参考图：从城市首屏、议程到票务区的整体构图',caption:'整页设计参考图 · 官方说明为GPT Image 2生成',description:'这张图先确定页面的视觉方向与分区关系；它是设计参考，不包含可操作导航或轮播。与前一张首屏截图范围不同，请通过原图查看细节。'}
];
const neoTabs=[...document.querySelectorAll('[data-neo]')];
const neoImage=document.querySelector('#neo-image'),neoStatus=document.querySelector('#neo-status');
neoImage.addEventListener('load',()=>{neoImage.classList.remove('loading');neoStatus.hidden=true;});
neoImage.addEventListener('error',()=>{neoImage.classList.add('loading');neoStatus.hidden=false;neoStatus.textContent='原站案例图暂未载入，可通过原图链接查看。';});
function selectNeo(index){const d=neoCases[index];neoImage.classList.add('loading');neoStatus.hidden=false;neoStatus.textContent='正在载入官方案例图…';neoImage.src=d.url;neoImage.alt=d.alt;document.querySelector('#neo-caption').textContent=d.caption;document.querySelector('#neo-source').href=d.url;document.querySelector('#neo-observed').textContent=d.description;document.querySelector('#neo-panel').setAttribute('aria-labelledby','neo-tab-'+index);neoTabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});}
neoTabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectNeo(index));tab.addEventListener('keydown',event=>{if(event.ctrlKey||event.altKey||event.metaKey)return;let next=index;if(event.key==='ArrowRight')next=(index+1)%neoTabs.length;else if(event.key==='ArrowLeft')next=(index+neoTabs.length-1)%neoTabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=neoTabs.length-1;else return;event.preventDefault();selectNeo(next);neoTabs[next].focus();});});selectNeo(0);
const commandData={
 audit:{label:'检查实施质量',title:'先找到问题，按影响排序。',description:'audit检查可访问性、性能、主题、响应式和实施一致性，并输出发现与建议；官方说明此步骤不直接改代码。设计清晰度、主次和风格还需要相应设计审查。',ours:'对我们：检查效果切换按钮有没有可见焦点、手机是否溢出、素材失败时能否继续查看来源。这里不捏造已经存在的问题或审查分数。',url:'https://impeccable.style/docs/audit/'},
 clarify:{label:'改清楚界面文字',title:'说明发生了什么，下一步能做什么。',description:'clarify围绕整段交互处理标签、说明、错误和状态文案，保留事实与产品术语；不能为了让文本更顺而编造失败原因。',ours:'对我们：来源视频未载入时，说明当前状态，并提供能实际打开的作者来源；按钮名称与真实动作一致。',url:'https://impeccable.style/docs/clarify/'},
 distill:{label:'简化复杂信息',title:'减少重复，让主要任务先被看见。',description:'distill关注重复信息、竞争的控件、过多装饰与不清楚的层级。简化应保留页面事实和必要功能，不是删除越多就越好。',ours:'对我们：效果、用途和证据先看；长篇字段、版本细节可在后面展开，作者署名与未验证状态继续可见。',url:'https://impeccable.style/docs/distill/'},
 document:{label:'记录已有设计系统',title:'把已经采用的规则留给下一次。',description:'document从现有实现记录字体、颜色、组件与设计规则到DESIGN.md；PRODUCT.md另外记录用户、目标与约束。这些文件需要核对更新。',ours:'对我们：研究页保持阅读一致，世界展示页也能保留自身方向；不必让每个新页面都重新选择一套皮肤。',url:'https://impeccable.style/docs/context/'}
};
const commandButtons=[...document.querySelectorAll('[data-command]')];
function selectCommand(key){const d=commandData[key];commandButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.command===key)));document.querySelector('#command-label').textContent=d.label;document.querySelector('#command-title').textContent=d.title;document.querySelector('#command-description').textContent=d.description;document.querySelector('#command-ours').textContent=d.ours;document.querySelector('#command-source').href=d.url;}
commandButtons.forEach(x=>x.addEventListener('click',()=>selectCommand(x.dataset.command)));selectCommand('audit');
document.querySelector('#select-prompt').addEventListener('click',()=>{const p=document.querySelector('#our-prompt');p.focus();p.select();document.querySelector('#selection-status').textContent='已选中全部任务草案，按Ctrl+C复制。';});
