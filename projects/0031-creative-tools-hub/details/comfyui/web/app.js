'use strict';
const examplesCommit='5a7f3a85528002b735a869cb659ef88e18fd326e';
const templatesCommit='37da976016cf4a83105e66280f916d13fabc25ac';
const templateURL='https://github.com/Comfy-Org/workflow_templates/blob/'+templatesCommit+'/templates/video_wan2_2_14B_i2v.json';
const cases=[
 {identity:'官方基础图生图教程：蓝色人物插画作为参考，生成另一种图像表现。两张均为官方教程素材，非本轮作品。',input:'https://mintcdn.com/dripart/OltlUSVBSNcJsDMs/images/tutorial/basic/img2img/input.jpeg?w=1650&fit=max&auto=format&n=OltlUSVBSNcJsDMs&q=85&s=7dcb3f779c1a36505bde2f7f50828ea3',inputAlt:'官方输入：蓝发人物的侧脸插画',inputCaption:'蓝发人物侧脸插画',output:'https://raw.githubusercontent.com/Comfy-Org/example_workflows/'+examplesCommit+'/image_to_image/workflow.png',outputAlt:'官方图生图结果：云天空构成头部与颈部的轮廓',outputCaption:'云天空与侧脸轮廓',video:false,source:'https://docs.comfy.org/tutorials/basic/image-to-image',workflow:'https://github.com/Comfy-Org/example_workflows/blob/'+examplesCommit+'/image_to_image/workflow.png',observed:'已观察：输入是蓝发人物插画，结果以云天空重新组织头部与颈部，仍能看见侧脸轮廓。它展示“参考图＋模型＋提示词”的作用，不代表任意改图都能准确保持构图。'},
 {identity:'官方Wan2.2 14B图生视频教程：输入一张白龙战士图片，再通过视频模型生成约5秒片段。素材与结果均为官方发布，非本轮生成。',input:'https://raw.githubusercontent.com/Comfy-Org/workflow_templates/'+templatesCommit+'/input/video_wan2_2_14B_i2v_input_image.jpg',inputAlt:'官方输入：白色龙形盔甲战士',inputCaption:'白龙战士参考图',output:'https://raw.githubusercontent.com/Comfy-Org/workflow_templates/'+templatesCommit+'/output/video_wan2_2_14B_i2v.mp4',outputCaption:'Wan2.2图生视频 · 约5秒',video:true,source:'https://docs.comfy.org/tutorials/video/wan/wan2_2',workflow:templateURL,observed:'官方样片已实播：白色龙形战士近景与背景光线可见。可播放对照输入，观察生成后的视角与细节变化；本轮未逐帧评估形象一致性，也未重跑模板。'}
];
const tabs=[...document.querySelectorAll('[data-case]')];
const inputImage=document.querySelector('#input-image');const outputImage=document.querySelector('#output-image');const video=document.querySelector('#output-video');
const mediaError=document.querySelector('#media-error');const seek=document.querySelector('#seek-video');
function selectCase(index){const c=cases[index];video.pause();video.removeAttribute('src');video.load();tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});document.querySelector('#case-panel').setAttribute('aria-labelledby','case-tab-'+index);document.querySelector('#case-identity').textContent=c.identity;inputImage.src=c.input;inputImage.alt=c.inputAlt;document.querySelector('#input-caption').textContent=c.inputCaption;document.querySelector('#output-caption').textContent=c.outputCaption;document.querySelector('#case-source').href=c.source;document.querySelector('#case-workflow').href=c.workflow;document.querySelector('#case-observed').textContent=c.observed;outputImage.hidden=c.video;video.hidden=!c.video;document.querySelector('#video-controls').hidden=!c.video;seek.disabled=true;mediaError.hidden=true;if(c.video){outputImage.removeAttribute('src');video.src=c.output;video.load();}else{outputImage.src=c.output;outputImage.alt=c.outputAlt;}}
tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectCase(index));tab.addEventListener('keydown',event=>{if(event.ctrlKey||event.altKey||event.metaKey)return;let next=index;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();selectCase(next);tabs[next].focus();});});
[inputImage,outputImage].forEach(img=>img.addEventListener('error',()=>{if(!img.hidden&&img.getAttribute('src'))mediaError.hidden=false;}));
video.addEventListener('loadedmetadata',()=>{seek.disabled=false;});video.addEventListener('error',()=>{if(!video.hidden&&video.getAttribute('src'))mediaError.hidden=false;});
document.querySelector('#play-video').addEventListener('click',async()=>{try{if(video.ended)video.currentTime=0;video.scrollIntoView({block:'center',behavior:'auto'});await video.play();}catch{mediaError.hidden=false;}});
seek.addEventListener('click',()=>{video.pause();video.currentTime=Math.min(2.5,Math.max(0,video.duration-.1));video.scrollIntoView({block:'center',behavior:'auto'});});
document.querySelector('#template-source').href=templateURL;
selectCase(0);
const nodeDetails={
 model:{label:'01 / 模型与组件',title:'先选对能完成任务的模型。',description:'基础教程用Load Checkpoint提供生成模型、文字编码与图像编解码组件。其他模型可能需要分开载入文件，不能只换一个名称就假设兼容。',ours:'对我们：先确认所需风格、模型支持和设备条件，再固定模型与版本。画面能力主要由这些模型提供。'},
 prompt:{label:'02 / 文字条件',title:'提示词决定我们希望模型关注什么。',description:'文字编码节点把提示词转换为生成过程能使用的条件。基础流程有正向与负向连接，不同模型的提示词方式可能不同。',ours:'对我们：雨后光线、灰绿配色、湿石和宁静节奏应写清楚；复制别人提示词只是输入的一部分，不等于复制了完整制作方法。'},
 reference:{label:'03 / 参考图片',title:'让图像成为条件，而不只是文字描述。',description:'载入参考图，再由匹配的VAE编码到潜空间，交给后续图生图过程。示意把载入与编码合在一格。',ours:'对我们：使用自有庭院参考，检查人物、建筑与植物的位置。想严格控制结构，可能需要匹配的控制或编辑流程，基础图生图不能保证。'},
 sample:{label:'04 / 采样与生成',title:'把模型、文字与图像条件合起来生成。',description:'采样器根据模型与条件执行生成。种子、步数、算法和denoise等设置会影响结果；参数含义需放在具体工作流中理解。',ours:'对我们：先固定其他条件，只比较一项参数。基础图生图的denoise通常影响偏离参考的程度，但降低它并不直接等于更快或完全保形。'},
 decode:{label:'05 / 解码',title:'把潜空间结果还原成可看的图片。',description:'VAE Decode把潜空间中的生成结果转换为图像。它需要与所选模型及工作流匹配。',ours:'对我们：模型、编码器和VAE要一起核对；不能把组件不匹配造成的异常，直接当作提示词写得不好。'},
 save:{label:'06 / 保存与复用',title:'留下结果，也留下做法。',description:'保存节点输出图片；支持的内置保存方式可在媒体中记录工作流信息。也可以单独保存工作流JSON，再次载入或分享。',ours:'对我们：另存基线流程、模型与节点版本、输入文件、种子和改动记录。媒体被平台压缩或去除元数据后，不能只依赖它恢复流程。'}
};
const nodeButtons=[...document.querySelectorAll('[data-node]')];
function selectNode(key){const d=nodeDetails[key];nodeButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.node===key)));document.querySelector('#node-label').textContent=d.label;document.querySelector('#node-title').textContent=d.title;document.querySelector('#node-description').textContent=d.description;document.querySelector('#node-ours').textContent=d.ours;}
nodeButtons.forEach(button=>button.addEventListener('click',()=>selectNode(button.dataset.node)));selectNode('model');
const editDetails={
 atmosphere:{title:'先改文字意图，再看是否需要换生成或编辑方法。',description:'保留输入与基线设置，先把雨后光线、湿石和配色写清楚，另存一份流程比较。若只想改局部，应该选择相应的局部编辑流程。',limit:'提示词改动可能影响整张图；它不是只改变光线的确定性滤镜。'},
 composition:{title:'参考图与保留程度是重点，必要时加入额外控制。',description:'基础图生图可比较不同denoise，让我们观察结果与参考的差异。若要求建筑、姿态或局部严格对应，还需考虑匹配的ControlNet、蒙版或专用编辑流程。',limit:'本轮未测试这些控制路线；较低denoise不等于人物、构图和细节被锁定。'},
 motion:{title:'切换到图生视频工作流，输入已确认的关键帧。',description:'选择支持的图生视频模型和模板，描述镜头与运动，设置尺寸、帧数或时长，再创建并保存视频。静态图生图模板不会自动变成视频流程。',limit:'人物稳定、叶动、水纹和闪烁仍需验片。ComfyUI保存流程，不保证视频模型一次就完成意图。'}
};
const editButtons=[...document.querySelectorAll('[data-edit]')];
function selectEdit(key){const d=editDetails[key];editButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.edit===key)));document.querySelector('#edit-title').textContent=d.title;document.querySelector('#edit-description').textContent=d.description;document.querySelector('#edit-limit').textContent=d.limit;}
editButtons.forEach(button=>button.addEventListener('click',()=>selectEdit(button.dataset.edit)));selectEdit('atmosphere');
const prompt=document.querySelector('#our-prompt');document.querySelector('#select-prompt').addEventListener('click',()=>{prompt.focus();prompt.select();document.querySelector('#selection-status').textContent='已选中全部任务草案，按Ctrl+C复制。';});
document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();});
