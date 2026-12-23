// ทุกเฟรมคำนวณจากเวลา t อย่างเดียว: window.seek(t) -> วาดภาพ ณ วินาทีที่ t
const INK='#0E1230',YEL='#FFB91F',BLU='#2F50FF',WHT='#F7F8FF',RED='#FF4B3E',MINT='#4CF0B8',SKIN='#F4BE92',PANEL='#171C44';
const L=TL.lines,D=(i,k)=>L[i].s+(L[i].e-L[i].s)*k;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pr=(t,a,d)=>cl((t-a)/d);
const out=x=>1-Math.pow(1-x,4),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,back=x=>x<=0?0:x>=1?1:1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2);
const mix=(a,b,k)=>a+(b-a)*k,S=Math.sin;
const cx=document.createElement('canvas').getContext('2d');
const wid=(s,z,w,f='K')=>{cx.font=`${w} ${z}px ${f}`;return cx.measureText(s).width};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/ /g,'\u00a0');
function T(x,y,s,z,o={}){const w=o.w||800,f=o.f||'K',m=o.max;if(m){const q=wid(s,z,w,f);if(q>m)z*=m/q}
 return `<text x="${x}" y="${y}" font-family="${f}" font-weight="${w}" font-size="${z}" fill="${o.c||INK}" text-anchor="${o.a||'middle'}" ${o.x||''}>${esc(s)}</text>`}
const G=(s,x=0,y=0,k=1,r=0,o=1)=>o<=0||k<=0?'':`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" opacity="${o}">${s}</g>`;
const R=(x,y,w,h,r,c,e='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${c}" ${e}/>`;
const C=(x,y,r,c,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`;
const P=(d,c,e='')=>`<path d="${d}" fill="${c}" ${e}/>`,LN=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// ป้ายข้อความ
function tag(x,y,s,z,bg,c,o={}){const w=Math.min(wid(s,z,o.w||800)+z*1.1,o.max||940);return G(R(-w/2,-z*.95,w,z*1.7,z*.32,bg)+T(0,z*.27,s,z,{c,max:w-z*.7}),x,y,o.k??1,o.r||0)}

function arm(sx,sy,hx,hy,b,c,h){const mx=(sx+hx)/2,my=(sy+hy)/2,dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||1;
 return LN(`M${sx} ${sy}Q${mx-dy/d*b} ${my+dx/d*b} ${hx} ${hy}`,c,52)+C(hx,hy,32,h)}
const blink=t=>{const m=(t+.7)%3.1;return m<.13?.1:1};
// โปรแกรมเมอร์: จุดอ้างอิงคือกลางไหล่ ยืนสูงประมาณ -300 ถึง +350
function dev(t,o={}){const m=o.m||0,b=blink(t),lk=o.lk||0,by=S(t*3)*5,mood=o.mood||'ok',HR='#2A1B3D',tilt=(o.tilt||0)+S(t*1.7)*1.6;
 const [lx,ly]=o.L||[-165,170],[rx,ry]=o.R||[165,170];
 let s=o.noleg?'':LN('M-52 235L-56 325',INK,62)+LN('M52 235L56 325',INK,62)+P('M-112 352q0-44 50-44h36v44zM112 352q0-44-50-44h-36v44z','#fff');
 let u=P('M-128 60Q-125 -8 -50 -14H50Q125 -8 128 60L118 262Q0 284 -118 262Z',RED)+P('M-62 190H62L74 250Q0 262 -74 250Z','#D93228')+LN('M-26 6V74M26 6V70','#fff',8);
 let mo=m>.12?`<ellipse cx="0" cy="58" rx="${24+m*6}" ry="${7+m*21}" fill="#6B1A28"/>`+(m>.45?`<ellipse cx="0" cy="${62+m*12}" rx="16" ry="${m*8}" fill="#FF8A80"/>`:''):
  mood=='bad'?LN('M-22 64Q0 44 22 64','#6B1A28',8):LN('M-26 50Q0 74 26 50','#6B1A28',8);
 const bw=mood=='bad'?10:0,up=mood=='wow'?-10:0;
 let h=R(-30,70,60,60,20,'#E3A578')+C(-112,4,24,SKIN)+C(112,4,24,SKIN)+R(-112,-104,224,212,92,SKIN)
  +P('M-122 -8Q-140 -150 -18 -150Q30 -176 82 -138Q134 -112 120 -6Q104 -30 98 -66Q44 -52 8 -82Q-40 -50 -94 -62Q-108 -40 -122 -8Z',HR)
  +G(C(0,0,40,'#fff',`stroke="${INK}" stroke-width="9"`)+`<ellipse cx="${lk*13}" cy="2" rx="13" ry="${16*b}" fill="${INK}"/>`,-48,2)
  +G(C(0,0,40,'#fff',`stroke="${INK}" stroke-width="9"`)+`<ellipse cx="${lk*13}" cy="2" rx="13" ry="${16*b}" fill="${INK}"/>`,48,2)+LN('M-9 -2Q0 -8 9 -2',INK,9)
  +LN(`M-76 ${-54+up-bw}L-28 ${-54+up+bw}`,HR,11)+LN(`M28 ${-54+up+bw}L76 ${-54+up-bw}`,HR,11)+mo;
 if(mood=='bad')h+=P('M128 -86q22 34 0 46q-22 -12 0 -46z','#8FD8FF');
 return s+G(arm(-104,42,lx,ly-by,o.bl??34,'#E63E32',SKIN)+(o.back?arm(104,42,rx,ry-by,o.br??-34,'#E63E32',SKIN):'')+u+G(h,0,-128+by*.4,1,tilt)+(o.back?'':arm(104,42,rx,ry-by,o.br??-34,'#E63E32',SKIN)),0,by)}
function bot(t,o={}){const by=S(t*3+1.4)*7,b=blink(t+1.3),mood=o.mood||'ok',lk=(o.lk||0)*12,E=mood=='bad'?'#FF8A80':MINT;
 const [lx,ly]=o.L||[-160,165],[rx,ry]=o.R||[160,165],A='#C9D2FF';
 let s=o.noleg?'':LN('M-46 235V318',A,44)+LN('M46 235V318',A,44)+R(-96,304,82,48,22,INK)+R(14,304,82,48,22,INK);
 let u=R(-108,0,216,252,64,'#fff')+R(-58,74,116,84,24,'#DDE3FF')+[0,1,2].map(i=>R(-38+i*28,136-(16+14*(1+S(t*9+i*1.9))),20,16+14*(1+S(t*9+i*1.9)),6,BLU)).join('');
 const eye=x=>mood=='happy'?LN(`M${x-22} 6Q${x} -26 ${x+22} 6`,E,13):mood=='bad'?LN(`M${x-16} -16L${x+16} 14M${x+16} -16L${x-16} 14`,E,12):R(x-17+lk,-24*b,34,48*b,17,E);
 let h=LN('M0 -112V-146',A,12)+C(0,-160,18,S(t*6)>0?MINT:YEL)+R(-158,-34,40,70,18,A)+R(118,-34,40,70,18,A)+R(-138,-116,276,226,82,'#fff')+R(-108,-78,216,148,56,INK)+eye(-46)+eye(46)
  +(mood=='bad'?LN('M-20 46Q0 32 20 46',E,8):LN('M-20 38Q0 54 20 38',E,8));
 return s+G(arm(-96,46,lx,ly-by,o.bl??34,A,'#fff')+(o.back?arm(96,46,rx,ry-by,o.br??-34,A,'#fff'):'')+u+G(h,0,-122,1,(o.tilt||0)+S(t*1.9)*2)+(o.back?'':arm(96,46,rx,ry-by,o.br??-34,A,'#fff')),0,by)}
// หน้าต่างโค้ด: n = จำนวนตัวอักษรที่พิมพ์แล้ว
const KW=/^(def|return|for|in|range|sum)$/;
function win(x,y,w,title,lines,n,t,o={}){const z=o.z||46,lh=z*1.62,h=84+lines.length*lh+34,cw=wid('0',z,700,'M');let s=R(10,14,w,h,30,'#00000030')+R(0,0,w,h,30,PANEL)+R(0,0,w,64,30,'#262D66')+R(0,34,w,30,0,'#262D66')+C(38,32,10,RED)+C(68,32,10,YEL)+C(98,32,10,MINT)+T(w/2,43,title,30,{w:500,c:'#C9D2FF'});
 let k=n,cur=null;lines.forEach((ln,i)=>{const yy=84+(i+.72)*lh;if(o.hl&&o.hl.i==i&&o.hl.k>0){const q=o.hl;s+=R(36+q.a*cw-10,yy-z*.98,((q.b-q.a)*cw+20)*q.k,z*1.36,10,q.c)}
  if(k>0){const sh=ln.slice(0,Math.floor(k));let col=0;sh.split(/(\W)/).forEach(w0=>{if(w0&&w0!=' ')s+=T(36+col*cw,yy,w0,z,{f:'M',w:700,a:'start',c:KW.test(w0)?YEL:/^\d+$/.test(w0)?MINT:/^\w+$/.test(w0)?'#F7F8FF':'#9FB0FF'});col+=w0.length});
   if(k<=ln.length||i==lines.length-1)cur=cur||[36+Math.min(sh.length,ln.length)*cw,yy]}k-=ln.length});
 if(cur&&(n>0)&&(t*2.4%1<.6||!o.idle))s+=R(cur[0]+2,cur[1]-z*.8,6,z,2,MINT);
 return G(s,x,y,o.k??1,o.r||0)}
const len=a=>a.join('').length;
const GOOD=['def total(n):','  s = 0','  for i in range(1, n+1):','    s += i','  return s'];
const ERR=['def total(n):','  s = 0','  for i in range(1, n+1)','    s += i','  return s'];
const BUG=['def total(n):','  s = 0','  for i in range(1, n):','    s += i','  return s'];
const bg=(c,t,p,q)=>{let s=R(-200,-200,1480,2320,0,c);for(let i=0;i<9;i++){const x=(i*263+t*26*(1+i%3))%1400-160,y=i*233+60;s+=T(x,y,['{ }','</>','( )','==','+1','[ ]','if','&&','fn'][i],120+i%3*40,{f:'M',w:700,c:q||'#fff',x:`opacity="${p}"`})}return s};
const cam=(s,t,a,d,z0=1,z1=1.05,y=900)=>{const k=mix(z0,z1,io(pr(t,a,d)));return `<g transform="translate(${540-540*k} ${y-y*k}) scale(${k})">${s}</g>`};
const shadow=(x,y,w)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="24" fill="${INK}" opacity=".16"/>`;

const m=t=>TL.env[cl(Math.floor(t*30+.01),0,TL.frames-1)]||0;
function s1(t){const j=S(t*13)*(1-pr(t,0,.5))*10,k=mix(.72,1,back(pr(t,-.12,.45))),q=pr(t,D(0,.6),.35);
 let s=bg(YEL,t,.2)+P('M640 -200H1300V2200H440Z',BLU);
 s+=G(T(0,0,'มนุษย์',165),285+j,500,k,-4)+G(T(0,0,'AI',230,{c:'#fff'}),812-j,510,k,4);
 s+=shadow(270,1318,150)+shadow(812,1318,150);
 const pt=S(t*5)*12;
 s+=G(dev(t,{m:m(t),lk:1,R:[172,-6+pt],br:-46,mood:q>.2?'wow':'ok'}),270,975,1)+G(bot(t,{lk:-1,L:[-172,-6-pt],bl:46}),812,975,1);
 s+=G(P('M0 -104L28 -66L74 -78L68 -30L104 0L68 30L74 78L28 66L0 104L-28 66L-74 78L-68 30L-104 0L-68 -30L-74 -78L-28 -66Z',INK)+T(0,25,'VS',74,{c:'#fff'}),540,640,k*(1+.05*S(t*7)),S(t*2)*7);
 s+=G(R(-470,-76,940,128,28,INK)+T(0,14,'ใครเขียนโปรแกรมเร็วกว่ากัน?',72,{c:'#fff',max:880}),540,250,1+.05*S(q*Math.PI),-1.5);
 return cam(s,t,0,5,1,1.07,760)}
function card(t,k){return G(R(12,16,820,360,36,'#0E123025')+R(0,0,820,360,36,'#fff',`stroke="${INK}" stroke-width="8"`)+R(0,0,210,72,30,INK)+T(105,50,'โจทย์',42,{c:'#fff',w:700})+T(410,170,'บวกเลข 1 ถึง n',88,{max:740})+R(60,226,700,92,20,'#E6EAFF')+T(410,290,'total(5)  →  15',54,{f:'M',w:700,c:BLU}),-410*k,-180*k,k)}
function s2(t){const a=L[1].s,b=L[2].s,drop=back(pr(t,a+.25,.5)),sp=io(pr(t,b-.35,.55)),eq=back(pr(t,D(2,.72),.35));
 let s=bg('#E4E9FF',t,.7);
 s+=G(T(0,0,'โจทย์เดียวกัน',148,{max:900}),540,360,back(pr(t,a+.05,.45)))+G(T(0,0,'เป้าหมายเดียวกัน',116,{c:BLU,max:900}),540,510,back(pr(t,a+1.5,.45)));
 s+=shadow(255,1328,150)+shadow(825,1328,150);
 const h=sp*150;
 s+=G(dev(t,{m:m(t),lk:mix(1,.2,sp),L:[-165,mix(160,10,sp)],R:[165,mix(160,10,sp)],mood:sp>.5?'wow':'ok'}),mix(-250,255,out(pr(t,a-.1,.6))),1085,.76)+G(bot(t,{lk:-.5,L:[-165,mix(160,10,sp)],R:[165,mix(160,10,sp)],mood:sp>.6?'happy':'ok'}),mix(1330,825,out(pr(t,a-.1,.6))),1085,.76);
 if(sp<=0)s+=G(card(t,1),540,mix(-300,718,drop),.86,mix(-14,-2,drop)+S(t*2));
 else s+=G(card(t,1),mix(540,276,sp),mix(718,680,sp)+S(t*3)*5,mix(.86,.56,sp),-3)+G(card(t,1),mix(540,804,sp),mix(718,680,sp)-S(t*3)*5,mix(.86,.56,sp),3);
 s+=G(C(0,0,64,YEL,`stroke="${INK}" stroke-width="8"`)+T(0,34,'=',100),540,840,eq);
 return cam(s,t,a-.3,6,1,1.04,900)}
function desk(x,y,w){return R(x-w/2,y,w,30,12,INK)}
const laptop=(x,y,k,c)=>G(R(-150,-190,300,190,20,c)+C(0,-95,24,'#ffffff66')+R(-180,-6,360,24,12,'#8791C9'),x,y,k);
function s3(t){const a=L[3].s,b=L[4].s,er=D(4,.42),fx=L[4].e+.08,isE=t>er&&t<fx,ty=pr(t,b-.05,er-b)*len(ERR);
 const st=t<b-.05?0:t<er?1:2,sh=isE?S(t*70)*9*(1-pr(t,er,.45)):0;
 let s=bg(YEL,t,.22)+T(540,300,'ฝั่งมนุษย์',120);
 ['คิด Logic','เขียน Code','แก้ Error'].forEach((w,i)=>{const on=i<=st,x=[190,540,890][i],p=back(pr(t,a+.1+i*.1,.35));s+=G(R(-138,-50,276,100,26,on?(i==2&&isE?RED:INK):'#ffffff80')+T(0,18,(i<st||(i==2&&t>fx)?'✓ ':'')+w,48,{w:700,c:on?'#fff':INK,max:248}),x,412,p*(i==st?1.05:1));if(i<2)s+=T(x+175,428,'→',44,{f:'M',w:700})});
 if(st==0){const q=['1+2+3+4+5','(1+5)','n+1 ?'];q.forEach((w,i)=>{const p=back(pr(t,a+.15+i*.35,.4));s+=G(R(-(110+w.length*17),-64,220+w.length*34,128,64,'#fff')+T(0,20,w,62,{f:'M',w:700,c:[BLU,INK,RED][i]}),[400,760,520][i],[620,760,880][i]+S(t*3+i)*8,p)})}
 else s+=win(75+sh,490,930,'human.py',t>fx?GOOD:ERR,t>fx?999:ty,t,{z:42,k:1,hl:{i:2,a:24,b:25,k:t>fx?1:pr(t,er,.2),c:t>fx?'#1F9D73':RED}});
 if(isE)s+=tag(540+sh,990,'SyntaxError: ลืมใส่ :',44,RED,'#fff',{k:back(pr(t,er,.25)),w:700,r:-2});
 if(t>fx)s+=tag(540,990,'แก้แล้ว ผ่าน! total(5) = 15',48,'#12805B','#fff',{k:back(pr(t,fx,.3)),w:700});
 const hit=S(t*34)*9;
 s+=G(dev(t,{noleg:1,m:m(t),mood:isE?'bad':'ok',lk:st?0:S(t*2)*.8,tilt:st?0:7,L:st?[-75,165+(st==1?hit:0)]:[-140,170],R:st?[75,165-(st==1?hit:0)]:[62,-32],br:st?-34:-80}),540,1262,.69)+laptop(540,1372,.72,'#4B5590')+desk(540,1372,760)+R(0,1402,1080,560,0,'#F2A600');
 return cam(s,t,a-.3,5.5,1,1.04,800)}
function s4(t){const a=L[5].s,b=L[6].s,c=L[7].s;let s=bg(BLU,t,.09);
 if(t<c-.12){const PT='เขียนฟังก์ชันบวกเลข 1 ถึง n',seg=[...new Intl.Segmenter('th',{granularity:'grapheme'}).segment(PT)].map(x=>x.segment),n=Math.floor(pr(t,D(5,.1),L[5].e-.1-D(5,.1))*seg.length),snd=back(pr(t,L[5].e,.25));
  s+=T(540,300,'ฝั่ง AI',130,{c:'#fff'})+G(T(0,0,t<b?'แค่รับ Prompt':'เริ่มเขียน Code ได้ทันที',88,{c:MINT,max:900}),540,420,back(pr(t,t<b?a:b-.05,.3)));
  s+=R(75,480,930,130,40,'#fff')+T(120,562,seg.slice(0,n).join('')+(t*3%1<.5&&n<seg.length?'|':''),54,{a:'start',w:500,max:740})+G(C(0,0,46,snd>0?'#12805B':INK)+LN('M0 20V-18M-17 -2L0 -20L17 -2','#fff',10),932,545,1+.25*S(cl(snd)*Math.PI));
  if(t>b-.1)s+=win(75,638,930,'ai.py',BUG,pr(t,b,.95)*len(BUG),t,{z:42,k:1});
  const w=t>b-.1;s+=G(bot(t,{noleg:1,mood:w?'happy':'ok',L:[-90,165+(w?S(t*50)*13:0)],R:[90,165-(w?S(t*50)*13:0)]}),540,w?1262:mix(1262,1040,1-io(pr(t,b-.35,.3))),w?.69:mix(1.15,.69,io(pr(t,b-.35,.3))))
  +laptop(540,1372,.72,INK)+desk(540,1372,760)+R(0,1402,1080,560,0,'#2440D6')}
 else{ // แข่งวิ่ง
  const g=pr(t,c+.35,D(7,.72)-c-.35),bx=mix(210,840,io(g)),hx=mix(210,400,pr(t,c+.35,2.6)),w=t>D(7,.72);
  s+=T(540,300,'เรื่องความเร็ว',110,{c:'#fff'});
  s+=R(0,560,1080,390,0,YEL)+R(0,950,1080,390,0,'#1A34C4')+`<path d="M0 950H1080" stroke="#fff" stroke-width="10" stroke-dasharray="46 34" stroke-dashoffset="${t*160}"/>`;
  for(let i=0;i<13;i++)for(let j=0;j<2;j++)s+=R(960+j*30,560+i*60,30,60,0,(i+j)%2?INK:'#fff');
  if(g>0&&g<1)for(let i=0;i<6;i++)s+=LN(`M${bx-150-i%3*30} ${1040+i*44}h${-120-60*S(i*3+t*20)}`,'#ffffff90',10);
  const ru=S(t*22)*60;
  s+=G(dev(t,{m:m(t),lk:1,L:[-130,120+ru],R:[130,120-ru],mood:w?'bad':'ok'}),hx,790,.5,5)+G(bot(t,{mood:w?'happy':'ok',lk:1,L:w?[-150,-150]:[-130,120-ru],R:w?[150,-150]:[130,120+ru]}),bx,1180,.5,w?0:10*S(g*Math.PI));
  if(w){s+=G(T(0,0,'AI ชนะขาด!',160,{c:MINT,max:900}),540,470,back(pr(t,D(7,.72),.35)));for(let i=0;i<34;i++){const q=t-D(7,.72),an=i*2.4,v=300+i*37%500;s+=G(R(-11,-18,22,36,5,[YEL,RED,MINT,'#fff'][i%4]),840+Math.cos(an)*v*q,1050-Math.abs(S(an))*v*1.5*q+900*q*q,1,q*400+i*30,cl(2.4-q*1.6))}}}
 return cam(s,t,a-.3,7,1,1.03,850)}
function s5(t){const a=L[8].s,h=D(8,.4),z=io(pr(t,h,.6));let s=bg(INK,t,.05);
 s+=G(T(0,0,'แต่ AI ไม่ได้เขียน',104,{c:'#fff',max:920}),540,300,back(pr(t,a,.4)))+G(T(0,0,'ถูกเสมอไป!',168,{c:RED,max:920}),540,470,back(pr(t,D(8,.62),.35)),-2);
 s+=win(75,540,930,'ai.py',BUG,999,t,{z:46,k:1,idle:1,hl:{i:2,a:20,b:21,k:pr(t,h,.25),c:RED}});
 const cw=wid('0',46,700,'M'),x=75+36+20.5*cw,y=540+84+2.5*74.5;
 s+=G(C(0,0,92,'none',`stroke="${YEL}" stroke-width="16"`)+LN('M66 66L132 132',YEL,28),mix(1200,x,z)+S(t*2.5)*5,mix(1500,y,z),1);
 const p=back(pr(t,D(8,.6),.35));
 s+=G(R(-420,-66,840,170,30,RED)+T(0,4,'total(5) ได้ 10',62,{c:'#fff',w:700})+T(0,74,'ที่ถูกต้องคือ 15 (ลืมบวก n)',48,{c:'#fff',w:500}),540,1115,p,-1.5);
 s+=G(bot(t,{noleg:1,mood:t>h+.2?'bad':'happy',L:[-70,-20],R:[70,-20],bl:70,br:-70}),540,1350,.48)+R(0,1408,1080,600,0,INK);
 return cam(s,t,a-.3,4,1,1.05,800)}
function s6(t){const a=L[9].s,b=L[10].s,jn=back(pr(t,D(9,.5),.4)),j=b+.25,hp=t>j;let s=bg(YEL,t,.2)+P('M640 -200H1300V2200H440Z',BLU);
 const dx=mix(130,285,out(pr(t,a-.1,1.2))),bx=mix(950,795,out(pr(t,a-.1,1.2))),jump=Math.abs(S(pr(t,j-.15,.55)*Math.PI))*70,u=hp?1:io(pr(t,j-.4,.4));
 s+=G(R(-460,-92,920,190,40,INK)+T(0,34,'Programmer + AI',108,{c:'#fff',max:850}),540,330,jn);
 if(t>b-.05)s+=tag(540,540,'= ทำงานได้เร็วขึ้น',96,'#fff',INK,{k:back(pr(t,b,.4)),max:920});
 s+=shadow(285,1338,150)+shadow(795,1338,150);
 s+=G(dev(t,{m:m(t),lk:1,R:[mix(165,232,u),mix(170,-90,u)],br:-40,mood:hp?'wow':'ok'}),dx,1010-jump,1)+G(bot(t,{lk:-1,mood:hp?'happy':'ok',L:[mix(-160,-232,u),mix(165,-90,u)],bl:40}),bx,1010-jump,1);
 if(hp){const q=pr(t,j,.5);for(let i=0;i<10;i++){const an=i*.628;s+=LN(`M${540+Math.cos(an)*(50+130*out(q))} ${915+S(an)*(50+130*out(q))}l${Math.cos(an)*50*(1-q)} ${S(an)*50*(1-q)}`,q<1?'#fff':'none',14)}}
 return cam(s,t,a-.3,6,1,1.05,900)}
function s7(t){const a=L[11].s,b=L[12].s;let s=bg(MINT,t,.35);
 s+=G(T(0,0,'อย่ากลัว AI',164,{max:900}),540,380,back(pr(t,a,.45)))+(t>b-.1?tag(540,545,'ใช้มันให้เป็น',116,INK,'#fff',{k:back(pr(t,b,.4)),r:-2}):'');
 const w=win(0,0,520,'team.py',GOOD,pr(t,b,1.9)*len(GOOD),t,{z:27});
 s+=G(w,280,mix(1000,660,back(pr(t,b-.1,.5))),t>b-.1?1:0);
 const hit=t>b?S(t*34)*9:0,wv=S(t*9)*34;
 s+=G(bot(t,{noleg:1,mood:'happy',lk:-1,L:[-160,165],R:[176+wv*.5,-96]}),800,1235,.74)+G(dev(t,{noleg:1,m:m(t),lk:t>b?0:1,L:[-80,175+hit],R:[80,175-hit]}),390,1235,.74)+laptop(390,1372,.76,BLU)+desk(540,1372,920)+R(0,1402,1080,560,0,'#25C08C');
 return cam(s,t,a-.3,6,1,1.04,900)}
function s8(t){const a=L[13].s,ck=D(13,.56),on=t>ck,pp=1-.1*S(pr(t,ck-.08,.22)*Math.PI);let s=bg(BLU,t,.09);
 s+=G(T(0,0,'อยากเรียนรู้เพิ่ม?',124,{c:'#fff',max:900}),540,350,back(pr(t,a,.4)));
 s+=G(R(-370,-98,740,196,98,on?'#fff':RED)+T(0,38,on?'✓ ติดตามแล้ว':'กดติดตาม',110,{c:on?BLU:'#fff'}),540,560,back(pr(t,a+.35,.45))*pp*(1+.02*S(t*7)));
 if(on){const q=t-ck;for(let i=0;i<30;i++){const an=i*2.4,v=280+i*53%560;s+=G(R(-11,-18,22,36,5,[YEL,RED,MINT,'#fff'][i%4]),540+Math.cos(an)*v*q*1.3,560+S(an)*v*q+520*q*q,1,q*300+i*30,cl(1.9-q))}}
 s+=shadow(310,1340,150)+shadow(790,1340,150);const jp=on?Math.abs(S((t-ck)*6))*36*(1-pr(t,ck+1.4,.6)):0;
 s+=G(dev(t,{m:m(t),lk:.3,L:on?[-190,-150]:[-165,170],R:[150,-130],mood:on?'wow':'ok'}),310,1015-jp,.95)+G(bot(t,{mood:'happy',lk:-.3,L:[-150,-130],R:on?[190,-150]:[160,165]}),790,1015-jp*.8,.95);
 const k=io(pr(t,a+.7,ck-a-.75));if(k>0)s+=G(P('M0 0L0 92L24 70L42 110L62 100L44 62L76 60Z','#fff',`stroke="${INK}" stroke-width="8" stroke-linejoin="round"`),mix(1000,740,k),mix(1100,585,k),pp,0,1-pr(t,ck+.5,.3));
 return cam(s,t,a-.3,4,1,1.05,900)}

const SC=[[s1,0],[s2,L[1].s-.3],[s3,L[3].s-.3],[s4,L[5].s-.3],[s5,L[8].s-.3],[s6,L[9].s-.3],[s7,L[11].s-.3],[s8,L[13].s-.3]];
// คำบรรยาย: ตัดเป็นช่วงสั้น บรรทัดเดียว
const CAP=[['ถ้าให้มนุษย์แข่งกับ AI เขียนโปรแกรม',.6,'ใครจะเร็วกว่ากัน?'],0,0,0,0,0,0,0,['แต่ปัญหาคือ Code ที่ AI เขียน',.62,'ไม่ได้ถูกเสมอไป'],0,0,0,0,0];
function cap(t){for(let i=0;i<L.length;i++){const l=L[i],n=L[i+1];if(t>=l.s-.05&&t<Math.min(l.e+.3,n?n.s-.05:99)){let x=l.x,s=l.s;if(CAP[i]){const c=D(i,CAP[i][1]);if(t<c)x=CAP[i][0];else{x=CAP[i][2];s=c}}
 return tag(540,1482,x,50,INK,'#fff',{w:500,max:900,k:mix(.9,1,out(pr(t,s-.05,.16)))})}}return ''}
window.seek=t=>{let i=SC.length-1;while(i&&t<SC[i][1])i--;let s=SC[i][0](t);const q=i?pr(t,SC[i][1],.42):1;
 if(q<1){const x=mix(1500,-420,io(q)),d=`M${x} -10H2000V1930H${x-300}Z`;s=SC[i-1][0](t)+P(`M${x-70} -10H2000V1930H${x-370}Z`,'#fff')+`<clipPath id="w"><path d="${d}"/></clipPath><g clip-path="url(#w)">${s}</g>`}
 document.getElementById('v').innerHTML=`<svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">${s}${cap(t)}</svg>`};
window.ready=Promise.all(['500 20px K','700 20px K','800 20px K','700 20px M'].map(f=>document.fonts.load(f,'กA✓→'))).then(()=>{seek(0);return true});
// เปิดในเบราว์เซอร์ตรง ๆ: แตะเพื่อเล่นพร้อมเสียง
if(!location.hash.includes('render')){document.body.classList.add('live');const au=new Audio('audio/mix.wav');onclick=()=>au.paused?au.play():au.pause();(function f(){if(!au.paused)seek(au.currentTime);requestAnimationFrame(f)})()}
