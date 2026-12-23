// node render.js preview  -> output/preview-*.png (5 ภาพ)
// node render.js at 1.2 3 -> output/preview-*.png ตามวินาทีที่ระบุ
// node render.js          -> output/promo.mp4
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
process.chdir(__dirname);
const url='file://'+path.resolve('index.html')+'#render',mode=process.argv[2];
(async()=>{const b=await chromium.launch();
 const open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto(url);await p.evaluate(()=>ready);return p};
 fs.mkdirSync('output',{recursive:true});
 if(mode){const p=await open(),T=mode=='at'?process.argv.slice(3).map(Number):await p.evaluate(()=>[0,2,3,4,7].map(i=>PV[i]));
  for(const t of T){await p.evaluate(t=>seek(t),t);await p.screenshot({path:`output/preview-${t.toFixed(1).padStart(4,'0')}.png`})}
  return b.close()}
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mg-')),N=4;
 const p0=await open(),{frames,fps}=await p0.evaluate(()=>({frames:TL.frames,fps:TL.fps}));await p0.close();
 // แบ่งเรนเดอร์เป็น 4 ช่วงพร้อมกัน แล้วต่อกันแบบไม่เข้ารหัสซ้ำ
 await Promise.all([...Array(N)].map(async(_,k)=>{const p=await open(),a=Math.floor(frames*k/N),z=Math.floor(frames*(k+1)/N);
  const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','18','-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`${tmp}/${k}.mp4`],{stdio:['pipe','inherit','inherit']});
  const done=new Promise((ok,no)=>ff.on('close',c=>c?no(Error('ffmpeg '+c)):ok()));
  for(let i=a;i<z;i++){await p.evaluate(t=>seek(t),i/fps);const s=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end();await done}));
 fs.writeFileSync(`${tmp}/l.txt`,[...Array(N)].map((_,k)=>`file '${tmp}/${k}.mp4'`).join('\n'));
 execFileSync('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',`${tmp}/l.txt`,'-i','audio/mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','output/promo.mp4'],{stdio:'inherit'});
 fs.rmSync(tmp,{recursive:true});await b.close();console.log('output/promo.mp4',frames,'frames')})();
