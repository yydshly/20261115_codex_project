// A controlled comparison in the existing world. No navigation, save or artwork changes.
import {World,VIEW_W,VIEW_H} from './world.mjs';
export {VIEW_W,VIEW_H};
export const COMPARISON={duration:12,fps:30,camera:{x:183,y:92},player:{x:365,y:248,facing:'right'},cat:{x:346,y:251,facing:1},weather:'rain',seed:4,manualRippleSeconds:[3,8]};
export const MODES={off:{name:'A · 关闭 PixelFX',description:'保留人物、撑伞、树动、湿地面和灯窗'},current:{name:'B · 当前效果',description:'此前小庭的雨和水纹设置'},refined:{name:'C · 自然风格返修',description:'雨更疏、更缓；冷灰雨线，水纹和光更克制'}};
export const REFINEMENT={rainDensity:.22,rainSpeed:.72,rainLight:.14,rainOpacity:.78,waterLight:.08,waterOpacity:.55,rainPalette:['#172b35','#29414e','#3f5966','#5b7380','#7d9299','#a0b0b1','#c0c9c0','#d9ddcf'],waterPalette:['#173540','#264955','#3c6370','#527d88','#749b9e','#a5b8ad']};
const originalDraw=new WeakMap();
function soften(frame,opacity){
  for(let i=0;i<frame.color.length;i++){
    const c=frame.color[i],l=frame.light[i];
    if(c)frame.color[i]=(Math.round((c>>>24)*opacity)<<24)|(c&0xffffff);
    if(l)frame.light[i]=(255<<24)|(Math.round(((l>>>16)&255)*opacity)<<16)|(Math.round(((l>>>8)&255)*opacity)<<8)|Math.round((l&255)*opacity);
  }
}
function wrapDraw(fx,opacity=1,off=false){if(!originalDraw.has(fx))originalDraw.set(fx,fx.draw.bind(fx));const draw=originalDraw.get(fx);fx.draw=off?()=>{}:(frame,layer)=>{draw(frame,layer);if(opacity<1)soften(frame,opacity);};}
export class EffectComparison{
  constructor(mode='current'){
    if(!MODES[mode])throw Error(`Unknown comparison mode: ${mode}`);
    this.mode=mode;this.time=0;this.events=new Set();
    this.world=new World({version:1,player:COMPARISON.player,weather:'rain',lamps:['lamp-home','lamp-pond'],flowers:1,catBond:false,tea:false,visited:[]});
    Object.assign(this.world.player,COMPARISON.player);Object.assign(this.world.cat,COMPARISON.cat);this.world.wet=.8;
    // Advance the original simulation but hold this one camera for every version.
    this.renderWorld=this.world.draw.bind(this.world);this.world.draw=()=>null;this.holdCamera();
    if(mode==='refined'){const update=this.world.weatherFx.update.bind(this.world.weatherFx);this.world.weatherFx.update=dt=>update(dt*REFINEMENT.rainSpeed);}
  }
  holdCamera(){Object.assign(this.world.camera,COMPARISON.camera);}
  prepare(){
    const w=this.world;
    if(this.mode==='off'){for(const fx of [w.weatherFx,w.pondFx,w.fireFx,...w.events.map(e=>e.fx)])if(fx)wrapDraw(fx,1,true);return;}
    if(this.mode!=='refined')return;
    Object.assign(w.weatherFx.options,{density:REFINEMENT.rainDensity,light:REFINEMENT.rainLight,palette:REFINEMENT.rainPalette});wrapDraw(w.weatherFx,REFINEMENT.rainOpacity);
    const water=[w.pondFx,...w.events.filter(e=>e.type==='water').map(e=>e.fx)];
    for(const [i,fx]of water.entries()){Object.assign(fx.options,{light:REFINEMENT.waterLight,palette:REFINEMENT.waterPalette});wrapDraw(fx,i===water.length-1?REFINEMENT.waterOpacity:1);}
  }
  draw(){this.holdCamera();this.prepare();return this.renderWorld();}
  step(dt){
    const before=this.time;this.time+=dt;
    for(const t of COMPARISON.manualRippleSeconds)if(before<t&&this.time>=t&&!this.events.has(t)){this.world.ripple(447,250);this.events.add(t);}
    this.world.step(dt);return this.draw();
  }
}
