// Offline artifact renderer. Only serves this film's source; no external browser/profile data.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import crypto from 'node:crypto';
const HERE=path.dirname(fileURLToPath(import.meta.url)), require=createRequire(import.meta.url);
const args=process.argv.slice(2),mode=args.shift()||'stills',version=args.shift()||'v1';
if(!/^v[12]$/.test(version))throw Error('Expected v1 or v2');
let pw;
try{pw=require('playwright-core');}catch{pw=require(path.join(HERE,'../../../../.local/lemo-render-runtime/node_modules/playwright-core'));}
const chrome=process.env.PLAYWRIGHT_CHROME||['〈本机路径已隐去〉 Files/Google/Chrome/Application/chrome.exe','〈本机路径已隐去〉 Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const W=1280,H=720,CFG=JSON.parse(fs.readFileSync(path.join(HERE,`versions/${version}.json`)));
const OUT=path.join(HERE,mode==='video'?`.cache/${version}`:`renders/${version}/stills`);fs.mkdirSync(OUT,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
  let u=new URL(req.url,'http://localhost'),file=path.resolve(HERE,'.'+decodeURIComponent(u.pathname));
  if(!file.startsWith(HERE+path.sep)&&file!==HERE){res.writeHead(403).end();return;}
  if(file===HERE)file=path.join(HERE,'index.html');
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(data);});
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
let browsers=[],children=[];let errors=[];
const open=async(model=false)=>{
  const b=await pw.chromium.launch({headless:true,executablePath:chrome,args:['--font-render-hinting=none','--force-color-profile=srgb','--disable-background-timer-throttling']});browsers.push(b);
  const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push('HTTP '+r.status()+' '+r.url());});
  await p.goto(`http://127.0.0.1:${port}/?capture=1&version=${version}${model?'&model=1':''}`);
  await p.waitForFunction(()=>window.READY,null,{timeout:60000});
  if(errors.length)throw Error(errors.join('\n'));
  return{b,p};
};
const frames=CFG.fps*CFG.duration,started=performance.now();
try{
  if(mode==='video'){
    const workers=3;
    await Promise.all(Array.from({length:workers},async(_,w)=>{
      const a=Math.floor(frames*w/workers),b=Math.floor(frames*(w+1)/workers),{p}=await open();
      const out=path.join(OUT,`seg-${w}.mp4`),enc=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(CFG.fps),'-c:v','mjpeg','-i','-','-an','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit'],windowsHide:true});
      children.push(enc);let failure;enc.on('error',e=>failure=e);enc.stdin.on('error',e=>failure=e);
      const done=new Promise((resolve,reject)=>enc.once('close',code=>code===0?resolve():reject(Error(`ffmpeg worker ${w}: ${code}`))));
      for(let f=a;f<b;f++){
        if(failure)throw failure;if(errors.length)throw Error(errors.join('\n'));
        await p.evaluate(t=>window.render(t),f/CFG.fps);const bytes=await p.screenshot({type:'jpeg',quality:94});
        if(!enc.stdin.write(bytes))await new Promise(r=>enc.stdin.once('drain',r));
        if((f-a)%120===0)console.log(`${version} worker ${w}: ${f-a}/${b-a}`);
      }
      enc.stdin.end();await done;
    }));
    const list=path.join(OUT,'concat.txt');fs.writeFileSync(list,[0,1,2].map(w=>`file 'seg-${w}.mp4'`).join('\n'));
    const output=path.join(HERE,`renders/${version}/picture.mp4`);fs.mkdirSync(path.dirname(output),{recursive:true});
    await new Promise((resolve,reject)=>{const p=spawn('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',list,'-c','copy',output],{stdio:'inherit',windowsHide:true});p.on('close',c=>c===0?resolve():reject(Error('concat failed')));});
    const record={version,mode,width:W,height:H,fps:CFG.fps,frames,duration:CFG.duration,wallSeconds:+((performance.now()-started)/1000).toFixed(3),browser:chrome,node:process.version,output,sha256:crypto.createHash('sha256').update(fs.readFileSync(output)).digest('hex')};
    fs.writeFileSync(path.join(HERE,`renders/${version}/render-record.json`),JSON.stringify(record,null,2));console.log(JSON.stringify(record));
  }else{
    const model=mode==='model',{p}=await open(model),times=args.length?args.map(Number):[0,2,4,6,8,10,12,14,16,18,20,22,23.8];
    for(const t of times){await p.evaluate(t=>window.render(t),t);await p.screenshot({path:path.join(OUT,`${model?'model':'t'}-${t.toFixed(1)}.jpg`),type:'jpeg',quality:96});}
    // Out-of-order access must produce the same pixels; this checks the artifact's actual render contract.
    await p.evaluate(()=>window.render(5.3));let first=await p.screenshot({type:'png'});await p.evaluate(()=>window.render(19.1));await p.evaluate(()=>window.render(5.3));let second=await p.screenshot({type:'png'});
    const determinism=first.equals(second);if(!determinism)throw Error('Frame depends on previous time');
    console.log(JSON.stringify({version,mode,count:times.length,determinism,errors,out:OUT,wallSeconds:((performance.now()-started)/1000).toFixed(2)}));
  }
}finally{for(const b of browsers)await b.close();for(const p of children)if(p.exitCode===null)p.kill();await new Promise(r=>server.close(r));}
