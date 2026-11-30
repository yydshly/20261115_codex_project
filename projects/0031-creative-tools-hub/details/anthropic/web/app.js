"use strict";
const cases={
 saas:{before:"5096e4e90054d8456dce2c8caa8c39e55e912119",after:"0b9a125ecab8f3a75aaf877ac838dc371185ed5e",
 beforeDesc:"浅底、紫色强调，左侧标题配右侧界面占位图。",afterDesc:"深色背景和光晕，大标题成为首屏中心。",
 beforeAlt:"官方未使用技能的项目管理首页：浅底、紫色渐变标题和界面占位图",afterAlt:"官方使用技能的项目管理首页：深底、宽大的居中标题与彩色光晕",
 observation:"可见变化：标题的大小、形状、位置和背景组织都变了。两版品牌名也不同，因此应当作为两次生成的设计差异来理解，不能据此推断同一网页的返修过程。"},
 blog:{before:"9d54f9ef7943105e514ec63f9d609684a895f46d",after:"c55b327ad4e7242889786067087a907c5ccf386c",
 beforeDesc:"紫色页眉，正文配作者和相关文章侧栏。",afterDesc:"衬线大标题与米色底，单栏排版和留白更突出。",
 beforeAlt:"官方未使用技能的博客：紫色页眉与正文侧栏",afterAlt:"官方使用技能的博客：米色底、衬线标题和单栏排版",
 observation:"可见变化：字体、色调与文章区域的组织呈现了另一种编辑方向；文章标题和内容也不同。是否适合我们的阅读任务，还要结合中文内容、信息密度和使用体验判断。"}
};
const images=["before","after"].map(id=>document.getElementById(id));
const status=document.getElementById("media-status");
function updateMedia(){
 let failed=0,ready=0;
 for(const img of images){
  const done=img.complete&&img.naturalWidth>0;
  img.classList.toggle("loading",!done);
  if(done)ready++; else if(img.complete)failed++;
 }
 status.textContent=failed?"部分官方原图未加载，请使用每张图下的原图链接或官方文章查看。":ready===2?"两张官方原图已加载；均完整等比例展示。":"正在加载官方原图……";
}
for(const img of images){img.addEventListener("load",updateMedia);img.addEventListener("error",updateMedia);}
for(const button of document.querySelectorAll("[data-case]")){
 button.addEventListener("click",()=>{
  const c=cases[button.dataset.case];
  document.querySelectorAll("[data-case]").forEach(x=>x.setAttribute("aria-pressed",String(x===button)));
  for(const id of ["before","after"]){
   const img=document.getElementById(id),url="https://assets.claude.com/"+c[id]+".png";
   img.classList.add("loading");img.alt=c[id+"Alt"];img.src=url;
   document.getElementById(id+"-link").href=url;
   document.getElementById(id+"-desc").textContent=c[id+"Desc"];
  }
  document.getElementById("observation").textContent=c.observation;
  updateMedia();
 });
}
const layers={
 metadata:{title:"名称与用途说明",body:"先用简短的名称和描述判断是否相关。例如“库研究页”技能说明何时使用、会交付什么。"},
 instructions:{title:"本次任务的工作说明",body:"任务相关时，再读完整说明。例如先展示作者效果，接着说明价值，最后整理参考、目标与改写；同时明确哪些结果需要验证。"},
 resources:{title:"按需查资料或运行检查",body:"需要时再读署名模板、风格案例或检查办法。对于已具备环境的机械步骤，可调用相应脚本；一份说明本身不会提供工具或安装依赖。"}
};
for(const button of document.querySelectorAll("[data-layer]")){
 button.addEventListener("click",()=>{
  const l=layers[button.dataset.layer],box=document.getElementById("layer-detail");
  document.querySelectorAll("[data-layer]").forEach(x=>x.setAttribute("aria-pressed",String(x===button)));
  box.querySelector("h3").textContent=l.title;box.querySelector("p").textContent=l.body;
 });
}
document.getElementById("select-brief").addEventListener("click",()=>{
 const input=document.getElementById("brief");input.focus();input.select();
 document.getElementById("brief-status").textContent="已全选，可按 Ctrl+C 复制；草案尚未执行。";
});
updateMedia();

