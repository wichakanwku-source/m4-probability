// node pages.js -> output/pages/page-1..8.png, output/newsletter.pdf, output/characters/*.png (พื้นใส)
const {chromium}=require('playwright'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch(),url='file://'+path.resolve('index.html')+'#render';
 const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto(url);await p.evaluate(()=>ready);
 const svgs=[];
 for(let n=1;n<=8;n++){svgs.push(await p.evaluate(n=>{ // หน้านิ่ง: เนื้อความแทนคำบรรยาย
   const t=PV[n-1]-(n==1?.3:0);TL.env.fill(0);window.CAPOFF=true;seek(t);let z=44,lh=64,rows;do{z-=2;lh=z*1.45;rows=[''];
   for(const i of n==8?SCN[8].slice(0,3):SCN[n]){const x=L[i].x,c=rows[rows.length-1];if(c&&wid(c+' '+x,z,500)>880)rows.push(x);else rows[rows.length-1]=c?c+' '+x:x}}while(rows.length*lh+40>300&&z>30);
   const h=rows.length*lh+40;let s=R(50,1548,980,h,28,'#FFFBF0','stroke="#D9B25A" stroke-width="5"')+rows.map((r,i)=>T(540,1548+20+lh*.68+i*lh,r,z,{w:500,max:900})).join('');
   const e=document.querySelector('svg');e.insertAdjacentHTML('beforeend',s);return e.outerHTML},n));
  await p.screenshot({path:`output/pages/page-${n}.png`})}
 await p.evaluate(s=>{const st=document.createElement('style');st.textContent='@page{size:1080px 1920px;margin:0}html,body{overflow:visible!important}svg{break-after:page}svg:last-child{break-after:auto}';document.head.append(st);
   // เลี่ยง id ซ้ำข้ามหน้า
   document.getElementById('v').innerHTML=s.map((x,k)=>x.replace(/id="(\w+)"/g,`id="p${k}$1"`).replace(/url\(#(\w+)\)/g,`url(#p${k}$1)`)).join('')},svgs);
 await p.pdf({path:'output/newsletter.pdf',width:'1080px',height:'1920px',printBackground:true});
 const q=await b.newPage({viewport:{width:640,height:760},deviceScaleFactor:2});await q.goto(url);await q.evaluate(()=>ready);
 const pose={'durian-wave':`durian(.9,{R:[150,-150],L:[-150,140]})`,'durian-point':`durian(.9,{R:[150,-110],stk:['R',215,-270],lk:.6})`,'shallot-wave':`shallot(.9,{R:[150,-150],L:[-150,140]})`,'shallot-point':`shallot(.9,{L:[-150,-110],stk:['L',-215,-270],lk:-.6})`};
 for(const k in pose){await q.evaluate(c=>{document.documentElement.style.background=document.body.style.background='transparent';document.getElementById('v').innerHTML='<svg style="width:640px;height:760px" viewBox="-320 -640 640 760">'+G(eval(c),0,60,1.1)+'</svg>'},pose[k]);await q.screenshot({path:`output/characters/${k}.png`,omitBackground:true})}
 await b.close()})();
