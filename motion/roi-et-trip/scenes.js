// วารสารทัศนศึกษาร้อยเอ็ด: ทุกเฟรมคำนวณจากเวลา t -> window.seek(t)
// ภาพจริง: วางไฟล์ photos/scene2.jpg ... scene7.jpg แล้วเรนเดอร์ใหม่ ภาพจะแทนภาพวาดในกรอบของฉากนั้น
const INK='#4A2F0A',GOLD='#8A6412',LINE='#D9B25A',CREAM='#FFFBF0',WHT='#fff',RED='#D9482B',SKY='#BFE6F5',GRN='#4CA24A',LEAF='#7FB53F',BLU='#2A5BD0',PUR='#8E2B55',OLV='#5B7A1C',YEL='#FFC93C';
const L=TL.lines,SCN=[];L.forEach((l,i)=>{(SCN[l.sc]=SCN[l.sc]||[]).push(i)});
const D=(i,k)=>L[i].s+(L[i].e-L[i].s)*k;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pr=(t,a,d)=>cl((t-a)/d);
const out=x=>1-Math.pow(1-x,4),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,back=x=>x<=0?0:x>=1?1:1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2);
const mix=(a,b,k)=>a+(b-a)*k,S=Math.sin,Co=Math.cos;
const cx=document.createElement('canvas').getContext('2d');
const wid=(s,z,w)=>{cx.font=`${w} ${z}px K`;return cx.measureText(s).width};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/ /g,'\u00a0');
function T(x,y,s,z,o={}){const w=o.w||800;if(o.max){const q=wid(s,z,w);if(q>o.max)z*=o.max/q}
 return `<text x="${x}" y="${y}" font-family="K" font-weight="${w}" font-size="${z}" fill="${o.c||INK}" text-anchor="${o.a||'middle'}" ${o.x||''}>${esc(s)}</text>`}
const G=(s,x=0,y=0,k=1,r=0,o=1)=>o<=0||k<=0?'':`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" opacity="${o}">${s}</g>`;
const R=(x,y,w,h,r,c,e='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${c}" ${e}/>`;
const C=(x,y,r,c,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`,EL=(x,y,a,b,c,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${e}/>`;
const P=(d,c,e='')=>`<path d="${d}" fill="${c}" ${e}/>`,LN=(d,c,w,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const st=(c,w)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
function tag(x,y,s,z,bg,c,o={}){const w=Math.min(wid(s,z,o.w||700)+z*1.1,o.max||920);return G(R(-w/2,-z*.92,w,z*1.66,z*.5,bg,o.b?st(o.b,5):'')+T(0,z*.28,s,z,{c,w:o.w||700,max:w-z*.7}),x,y,o.k??1,o.r||0)}

/* ---------- ตัวละคร (ตามภาพต้นแบบ) จุดอ้างอิงอยู่ที่พื้นระหว่างเท้า ---------- */
const blink=(t,p)=>{const m=(t+p)%3.4;return m<.13?.12:1};
function eyes(xs,y,r,sc,t,p,lk){const b=blink(t,p);return xs.map(x=>b<1?LN(`M${x-r} ${y}Q${x} ${y+12} ${x+r} ${y}`,sc,6):C(x,y,r,'#fff',st(sc,5))+C(x+4+lk*7,y+5,14,'#222')+C(x+9+lk*7,y-2,5,'#fff')).join('')}
const armP=(sx,sy,hx,hy,b,c,w)=>{const dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||1;return LN(`M${sx} ${sy}Q${(sx+hx)/2-dy/d*b} ${(sy+hy)/2+dx/d*b} ${hx} ${hy}`,c,w)};
const stick=(hx,hy,tx,ty)=>LN(`M${hx-(tx-hx)*.12} ${hy-(ty-hy)*.12}L${tx} ${ty}`,'#8B5A2B',13)+LN(`M${hx} ${hy}L${tx} ${ty}`,'#C98B4A',6)+C(tx,ty,9,RED);
const SPK=(()=>{let s='';const n=26;for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2,e=.085;s+=`M${134*Co(a-e*1.3)} ${171*S(a-e*1.3)}L${181*Co(a)} ${225*S(a)}L${134*Co(a+e*1.3)} ${171*S(a+e*1.3)}`}return s})();
function limbs(o,c,hc,hs,sl,sr,by,front){const [lx,ly]=o.L,[rx,ry]=o.R;const l=armP(sl[0],sl[1],lx,ly-by,o.bl??16,c,26)+(o.stk&&o.stk[0]=='L'?stick(lx,ly-by,o.stk[1],o.stk[2]):'')+C(lx,ly-by,22,hc,st(hs,4)),r=armP(sr[0],sr[1],rx,ry-by,o.br??-16,c,26)+(o.stk&&o.stk[0]=='R'?stick(rx,ry-by,o.stk[1],o.stk[2]):'')+C(rx,ry-by,22,hc,st(hs,4));return l+r}
function durian(t,o={}){const by=Math.abs(S(t*4.2))*7,m=o.m||0,sq=1+S(t*8.4)*.008;o={L:[-132,157],R:[132,157],...o};
 const legs=[-44,44].map((x,i)=>LN(`M${x} 160L${x+(i?17:-17)} 222`,'#6E8C2A',22)+EL(x+(i?17:-17),231,31,15,'#3B66C8')).join('');
 const mo=m>.12?P(`M-40 29Q0 44 40 29Q${30-m*4} ${60+m*36} 0 ${60+m*38}Q${-30+m*4} ${60+m*36} -40 29Z`,'#7A1F35',st('#7A1F35',5))+EL(0,56+m*26,17,6+m*7,'#E8607A'):P('M-40 29Q0 44 40 29Q0 82 -40 29Z','#C23B55',st('#7A1F35',5));
 return G(legs+G(P(SPK,'#8FAE3A',st('#6E8C2A',5))+EL(0,0,142,179,'#E3E86B',st('#8FAE3A',7))+EL(-40,-75,48,75,'#EDF0A0')
  +eyes([-49,48],-37,29,'#4A5518',t,.4,o.lk||0)+C(-84,25,20,'#F8A99A')+C(83,25,20,'#F8A99A')+mo+P('M-30 86L0 97L30 86L0 121Z','#2A5BD0',st('#1C3C96',5)),0,-by,sq,(o.tilt||0)+S(t*2.1)*2)
  +limbs(o,'#D3DA58','#F5EBA2','#8FAE3A',[-124,46],[122,46],by),0,-246)}
function shallot(t,o={}){const by=Math.abs(S(t*4.2+1))*7,m=o.m||0;o={L:[-132,152],R:[132,152],...o};
 const legs=[-44,44].map((x,i)=>LN(`M${x} 150L${x+(i?13:-13)} 202`,'#7E2A4B',22)+EL(x+(i?13:-13),209,31,15,'#3B66C8')).join(''),w=S(t*3.3)*7;
 const mo=m>.12?P(`M-36 77Q0 90 36 77Q${27-m*4} ${102+m*30} 0 ${103+m*32}Q${-27+m*4} ${102+m*30} -36 77Z`,'#7A1F35',st('#5E1830',5))+EL(0,100+m*22,15,5+m*6,'#F08BA4'):P('M-36 77Q0 90 36 77Q0 122 -36 77Z','#fff',st('#5E1830',5));
 const body='M0 -215C40 -110 155 -10 155 70C155 130 70 154 0 154C-70 154 -155 130 -155 70C-155 -10 -40 -110 0 -215Z';
 return G(legs+G(LN(`M0 -218Q-30 -272 ${-67+w} -302M0 -218Q2 -280 ${26+w} -310M0 -218Q32 -262 ${88+w} -280`,'#4CA24A',20)+P(body,'#C24B76',st('#7E2A4B',6))
  +LN('M-2 -196C-30 -90 -82 20 -84 140M2 -196C30 -90 82 20 84 140','#DC7BA4',11)+eyes([-49,48],15,28,'#5E1830',t,1.9,o.lk||0)+C(-84,68,20,'#FF92A0')+C(83,68,20,'#FF92A0')+mo+P('M-27 126L0 134L27 126L0 152Z','#2A5BD0',st('#1C3C96',5)),0,-by,1,(o.tilt||0)+S(t*2.3+1)*2)
  +limbs(o,'#B7456F','#F4B8CE','#7E2A4B',[-128,52],[128,52],by),0,-224)}

/* ---------- ภาพประกอบ ---------- */
const cloud=(x,y,k,o=1)=>G(EL(0,0,70,30,'#fff')+EL(-46,8,42,22,'#fff')+EL(48,8,46,22,'#fff')+EL(8,-20,40,28,'#fff'),x,y,k,0,o);
const tree=(x,y,k,c=GRN)=>G(R(-9,-50,18,54,6,'#8B5A2B')+C(0,-86,48,c)+C(-32,-62,34,c)+C(34,-60,36,c)+C(-10,-96,20,'#ffffff30'),x,y,k);
const sky=(t,a='#A9DCF2',b='#FFF4D6',w=1080,h=700)=>R(-60,-60,w+120,h+120,0,'url(#sk)')+cloud((120+t*14)%1300-100,90,1.1)+cloud((620+t*9)%1300-100,160,.8,.9)+cloud((950+t*12)%1300-100,60,.9);
function temple(x,y,k){const RO='#D9552B',GD='#E9B32E';const roof=(w,h,yy)=>P(`M${-w} ${yy}Q${-w*.45} ${yy-h*.45} 0 ${yy-h}Q${w*.45} ${yy-h*.45} ${w} ${yy}L${w-22} ${yy+16}H${-w+22}Z`,RO,st(GD,9))+LN(`M${-w} ${yy}q-26 -6 -30 -36M${w} ${yy}q26 -6 30 -36`,GD,9);
 return G(R(-235,-24,470,26,4,'#E8DCC3')+R(-210,-50,420,28,4,'#F4EAD4')+R(-180,-190,360,142,4,'#FFFDF6',st('#E3D3AE',4))+[-165,-95,95,165].map(p=>R(p-9,-195,18,146,3,GD)).join('')+P('M-42 -50V-130Q0 -182 42 -130V-50Z','#9C2E1E',st(GD,8))+LN('M0 -52V-152',GD,5)+[-130,130].map(p=>P(`M${p-20} -76V-128Q${p} -156 ${p+20} -128V-76Z`,'#7FB7D6',st(GD,5))).join('')
 +roof(232,120,-186)+roof(170,120,-246)+roof(108,130,-306)+LN('M0 -436Q-14 -468 10 -492',GD,10)+C(0,-352,13,GD),x,y,k)}
// พญานาคปูนปั้นหน้าบันได
function naga(x,y,k,f=1){return G(`<g transform="scale(${f} 1)">`+R(-70,-26,140,28,6,'#E8DCC3')+LN('M-46 -36Q-66 -96 -8 -110Q48 -126 22 -176Q2 -206 30 -232','#2E8F6B',44)+LN('M-46 -36Q-66 -96 -8 -110Q48 -126 22 -176Q2 -206 30 -232','#6CCBA0',14,'stroke-dasharray="2 20"')+P('M8 -226Q0 -286 44 -290Q92 -288 100 -250L74 -244L96 -226Q60 -204 30 -210Z','#2E8F6B',st('#E9B32E',6))+P('M14 -262Q-22 -300 6 -344Q12 -306 36 -290ZM36 -286Q28 -330 58 -350Q56 -314 70 -288Z','#E9B32E')+C(58,-262,9,'#fff')+C(61,-261,5,'#222')+LN('M98 -238q20 4 26 18','#D9482B',6)+'</g>',x,y,k)}
// หอโหวด: ทรงมัดท่อไม้ไผ่แบบโหวด
function wotTower(x,y,k,t){let s=EL(0,2,120,16,'#0000001c');s+=P('M-110 0L-84 -46H84L110 0Z','#E8DCC3');const c=['#D79A1E','#EDB62F','#FFCF4D','#FFDD74','#FFCF4D','#EDB62F','#D79A1E'];for(let i=0;i<7;i++)s+=R(-63+i*18,-560,19,520,4,c[i]);
 for(const yy of[-150,-270,-390])s+=R(-70,yy,140,14,5,'#A66A12');s+=P('M-66 -540L-104 -600H104L66 -540Z','#C98B1C')+R(-108,-676,216,80,12,'#8FD0E8',st('#A66A12',7))+[-72,-36,0,36,72].map(p=>R(p-3,-674,6,76,0,'#A66A12')).join('')+R(-116,-694,232,22,8,'#D79A1E');
 const h=[46,74,100,122,100,74,46];for(let i=0;i<7;i++)s+=R(-77+i*22,-692-h[i],23,h[i]+4,8,c[i]);s+=LN('M0 -814V-862','#A66A12',7)+P(`M2 -862Q30 ${-872+S(t*5)*5} 56 -854Q30 ${-846+S(t*5)*5} 2 -838Z`,RED);return G(s,x,y,k)}
// เครื่องดนตรีโหวด
function wot(x,y,k,r){let s='';const h=[120,150,185,225,185,150,120],c=['#C98B4A','#DDA45E','#E9B872','#F2C98A','#E9B872','#DDA45E','#C98B4A'];for(let i=0;i<7;i++)s+=R(-70+i*20,-h[i]+110,20,h[i],8,c[i],st('#8B5A2B',4));s+=R(-78,20,156,20,8,RED)+R(-78,66,156,20,8,RED)+EL(0,-118,18,12,'#3A2410');return G(s,x,y,k,r)}
function science(x,y,k,t){let s=R(-300,-10,600,14,4,'#CFC7B2')+R(-290,-170,580,162,10,'#F5F7FB',st('#B9C6DA',4));for(let i=0;i<8;i++)s+=R(-272+i*70,-104,54,70,6,i%2?'#7CC4E6':'#9AD6F0');s+=P('M-120 -168A120 120 0 0 1 120 -168Z','#4E86D8',st('#2C5AA8',6))+LN('M0 -288V-168M-60 -272Q-86 -220 -86 -170M60 -272Q86 -220 86 -170','#A9CBF5',5)+R(-46,-86,92,80,6,'#2C5AA8')+LN('M0 -84V-8','#A9CBF5',4)+R(-250,-160,500,42,8,'#2C5AA8')+T(0,-130,'ศูนย์วิทยาศาสตร์ร้อยเอ็ด',30,{c:'#fff',w:700});
 s+=G(atom(t),216,-226,.62);return G(s,x,y,k)}
const atom=t=>[0,60,120].map(a=>`<g transform="rotate(${a})">`+EL(0,0,74,28,'none',st('#D9482B',7))+C(74*Co(t*3+a),28*S(t*3+a),9,'#FFC93C')+'</g>').join('')+C(0,0,13,'#D9482B');
function bus(x,y,k,t,o={}){const n=o.n??6;let s=EL(0,34,330,16,'#0000001c')+R(-320,-190,640,190,34,'#FFC93C',st('#A66A12',7))+R(-320,-62,640,24,0,'#D9482B')+R(232,-160,72,90,10,'#BFE6F5',st('#A66A12',5));for(let i=0;i<6;i++){s+=R(-298+i*87,-164,74,78,10,'#DFF3FB',st('#A66A12',5));if(i<n)s+=G(C(0,6,24,'#F6CBA0')+P('M-26 4Q-24 -26 0 -26Q24 -26 26 4Q0 -14 -26 4Z','#3A2410')+C(-8,8,3,'#222')+C(8,8,3,'#222')+LN('M-7 16Q0 22 7 16','#A0402A',3),-261+i*87,-122+Math.abs(S(t*6+i))*-5,back(pr(t,(o.a||0)+i*.16,.3)))}
 s+=T(-2,-10,'ทัศนศึกษา ร้อยเอ็ด',34,{c:'#7A3E08',w:700,max:290});for(const p of[-200,196])s+=C(p,4,42,'#3A2F2A')+C(p,4,20,'#D8D2C6')+LN(`M${p+17*Co(t*9)} ${4+17*S(t*9)}L${p-17*Co(t*9)} ${4-17*S(t*9)}`,'#8C8578',6);return G(s,x,y+S(t*13)*2,k)}
const stu=(x,y,k,t,i,o={})=>{const HR=['#3A2410','#241A30','#4A2C14'][i%3],g=i%2,b=Math.abs(S(t*3.5+i*1.3))*6;return G(R(-34,-70,68,74,14,o.te?'#E9C98F':'#fff',st('#D8CDB4',3))+(o.te?'':R(-34,-12,68,22,4,'#2B3F73'))+LN(`M-30 -54L${o.up?-52:-44} ${o.up?-104:-16}`,o.te?'#E9C98F':'#fff',17)+LN(`M30 -54L${o.pt?66:44} ${o.pt?-84:-16}`,o.te?'#E9C98F':'#fff',17)+C(o.up?-52:-44,o.up?-112:-12,10,'#F6CBA0')+C(o.pt?70:44,o.pt?-88:-12,10,'#F6CBA0')+(g?EL(0,-100,45,50,HR):'')+C(0,-108,38,'#F6CBA0')+P('M-41 -108Q-42 -154 0 -154Q42 -154 41 -108Q20 -134 -41 -108Z',HR)+C(-13,-104,4.5,'#222')+C(13,-104,4.5,'#222')+LN('M-10 -91Q0 -82 10 -91','#A0402A',4),x,y-b,k)};
const wall=t=>R(-60,-60,1100,760,0,'#DCEBFA')+[0,1,2,3,4].map(i=>R(40+i*200,-60,8,480,0,'#C6DCF2')).join('');
const SYM=[['#FFC93C',s=>C(0,0,19,'#fff')+[0,1,2,3,4,5,6,7].map(i=>LN(`M${29*Co(i*.785)} ${29*S(i*.785)}L${41*Co(i*.785)} ${41*S(i*.785)}`,'#fff',8)).join('')],['#4AA3DF',t=>LN('M0 0V44','#fff',7)+[0,1,2].map(i=>`<g transform="rotate(${t*120+i*120})">`+P('M-6 0Q-10 -34 0 -46Q10 -34 6 0Z','#fff')+'</g>').join('')],['#2F7FC1',()=>P('M0 -42Q32 0 26 20A27 27 0 0 1 -26 20Q-32 0 0 -42Z','#fff')],['#4CA24A',()=>P('M-34 30Q-38 -34 36 -36Q38 34 -24 28Z','#fff')+LN('M-36 40Q-14 0 16 -16','#4CA24A',6)],['#D9482B',()=>P('M10 -46L-26 8H-2L-10 46L28 -10H4Z','#fff')]];

/* ---------- โครงหน้าวารสาร ---------- */
const PH={};let uid=0;
const DEFS=`<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF0"/><stop offset="1" stop-color="#F6E2B8"/></linearGradient><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD8F2"/><stop offset="1" stop-color="#FFF6DC"/></linearGradient><linearGradient id="su" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9E5E"/><stop offset=".6" stop-color="#FFD98A"/><stop offset="1" stop-color="#FFF1C4"/></linearGradient><linearGradient id="fold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#00000038"/><stop offset="1" stop-color="#00000000"/></linearGradient></defs>`;
const page=(n)=>R(-40,-40,1160,2000,0,'url(#bg)')+LN('M70 196H1010',LINE,4)+T(70,176,'วารสารทัศนศึกษาร้อยเอ็ด',34,{a:'start',c:GOLD,w:700})+T(1010,176,'โรงเรียนวรคุณอุปถัมภ์',34,{a:'end',c:GOLD,w:500})+P('M-40 1512Q270 1470 540 1512T1120 1500V2000H-40Z','#EBCB87')+P('M-40 1560Q300 1520 620 1560T1120 1548V2000H-40Z','#E0B968');
const head=(t,a,s,sub,c=GOLD)=>G(T(0,0,s,96,{c,max:930}),540,308,back(pr(t,a-.25,.45)))+(sub?G(T(0,0,sub,46,{c:INK,w:500,max:930}),540,378,1,0,out(pr(t,a+.1,.4))):'');
// กรอบภาพ 940x560 ซูมช้า ๆ
function frame(t,sc,art,a,z1=1.08){const y=412,id='f'+(uid++),z=mix(1,PH[sc]?1.04:z1,pr(t,a,12)),k=back(pr(t,a-.35,.5));
 const inner=PH[sc]?`<image href="${PH[sc]}" width="940" height="560" preserveAspectRatio="xMidYMid slice"/>`:art;
 return G(R(-478,-288,956,592,30,'#00000018')+R(-486,-296,972,592,30,'#fff',st(LINE,6))+`<clipPath id="${id}"><rect x="-470" y="-280" width="940" height="560" rx="18"/></clipPath><g clip-path="url(#${id})"><g transform="scale(${z}) translate(-470 -280)">${inner}</g></g>`,540,y+296,k)}
const ring=(t,a,x,y,r)=>{const q=pr(t,a,.35);return q<=0?'':C(x,y,r*back(q)*(1+.04*S(t*7)),'none',st(RED,9)+' stroke-dasharray="26 16" stroke-dashoffset="'+(-t*30)+'"')};
const chips=(t,arr,y0,x=540)=>arr.map(([s,i,c,yy,xx,z],j)=>tag(xx??x,y0+(yy??j*92),s,z||46,c,'#fff',{k:back(pr(t,L[i].s-.05,.35)),max:900})).join('');
const mO=(t,w)=>{const e=TL.env[cl(Math.floor(t*30+.01),0,TL.frames-1)]||0;for(const l of L)if(t>=l.s-.05&&t<=l.e+.05)return l.sp==w||l.sp=='B'?e:0;return 0};
const du=(t,x,y,k,o={})=>G(EL(0,0,130,16,'#0000001c')+durian(t,{m:mO(t,'D'),...o}),x,y,k),sh=(t,x,y,k,o={})=>G(EL(0,0,125,16,'#0000001c')+shallot(t,{m:mO(t,'H'),...o}),x,y,k);
const wv=(t,p=0)=>[150+S(t*9+p)*16,-150+Co(t*9+p)*6];
const hills=(c1='#A8D26B',c2='#7FB53F',w=1080)=>P(`M-60 470Q200 380 470 450T${w+60} 420V760H-60Z`,c1)+P(`M-60 530Q300 470 600 530T${w+60} 510V760H-60Z`,c2);
const A=n=>L[SCN[n][0]].s;

function s1(t){const a=A(1),I=SCN[1],z=mix(1,1.07,io(pr(t,0,10)));
 let s=R(-40,-40,1160,2000,0,'url(#sk)')+cloud((150+t*14)%1300-100,560,1.2)+cloud((760+t*10)%1300-100,650,1)+P('M-40 1090Q260 980 560 1070T1120 1030V2000H-40Z','#B9DC82')+temple(240,1080,.72)+wotTower(560,1075,.58,t)+science(870,1100,.52,t)+tree(410,1090,.8)+tree(690,1096,.7,LEAF)+tree(60,1110,.9,LEAF)+P('M-40 1150Q300 1080 620 1150T1120 1120V2000H-40Z','#7FB53F')+P('M400 2000Q470 1500 520 1140H570Q640 1500 760 2000Z','#F1DDA8');
 s=`<g transform="translate(${540-540*z} ${1100-1100*z}) scale(${z})">${s}</g>`;
 const q=back(pr(t,-.35,.5));
 s+=G(R(-480,-150,960,316,40,'#FFFBF0',st(LINE,8))+T(0,-92,'วารสารโรงเรียนวรคุณอุปถัมภ์',42,{c:GOLD,w:700})+T(0,48,'ทัศนศึกษา',128,{c:RED})+T(0,134,'จังหวัดร้อยเอ็ด',72,{c:GOLD}),540,350,q);
 const e1=back(pr(t,-.3,.5)),e2=back(pr(t,-.22,.5));
 s+=du(t,290,mix(2300,1420,e1),1.05,{R:wv(t),L:[-150,140],lk:.3})+sh(t,790,mix(2300,1420,e2),1.05,{R:wv(t,1),L:[-150,140],lk:-.3});
 const n=back(pr(t,L[I[2]].s+.3,.35)),n2=back(pr(t,D(I[2],.55),.35));
 s+=tag(290,1492,'น้องทุเรียน',46,'#FFFBF0',OLV,{k:n,b:'#8FAE3A'})+tag(790,1492,'น้องหอมแดง',46,'#FFFBF0',PUR,{k:n2,b:'#C24B76'});return s}
function s2(t){const a=A(2),I=SCN[2];
 const art=sky(t)+hills('#B9DC82','#8CC152')+[0,1,2,3,4].map(i=>tree((i*260-t*120%260+1300)%1300-140,500,.8,i%2?GRN:LEAF)).join('')+R(-60,500,1100,120,0,'#8A8F98')+LN(`M-60 560H1040`,'#fff',8,`stroke-dasharray="60 44" stroke-dashoffset="${t*260}"`)+bus(mix(-420,470,out(pr(t,a-.4,1.1))),500,1.12,t,{a:L[I[3]].s});
 let s=page()+head(t,a,'คณะเดินทาง','ผู้บริหาร คณะครู บุคลากร และนักเรียน')+frame(t,2,art,a,1.04);
 const card=(i,r,n,c,x)=>G(R(-226,-74,452,148,26,'#fff',st(c,6))+T(0,-18,r,36,{c,w:700,max:410})+T(0,42,n,52,{max:410}),x,1096,back(pr(t,L[i].s-.05,.4)));
 s+=card(I[0],'ผู้อำนวยการ','สีลา มะเค็ง',OLV,300)+card(I[1],'รองผู้อำนวยการ','ไกรสร คำชีลอง',PUR,780);
 s+=tag(300,1222,'คณะครู · บุคลากร',44,GOLD,'#fff',{k:back(pr(t,L[I[2]].s,.35))})+tag(780,1222,'นักเรียน ม.1 – ม.6',44,BLU,'#fff',{k:back(pr(t,L[I[3]].s,.35))});
 return s+du(t,430,1482,.41,{R:wv(t),lk:1})+sh(t,650,1482,.4,{L:[-150-S(t*9)*16,-150],lk:-1})}
function s3(t){const a=A(3),I=SCN[3],pt=[[270,1010],[800,790],[330,560]],at=[I[1],I[2],I[3]].map(i=>L[i].s);
 let s=page()+head(t,a,'3 จุดสำคัญ',null,RED);
 s+=R(60,350,960,850,36,'#CDE8A6',st(LINE,6))+P('M63 700Q300 620 520 720T1017 640V1000Q700 1080 500 980T63 1040Z','#B9DC82')+[[130,760],[930,480],[560,420],[940,1040],[520,1120],[110,480]].map(([x,y],i)=>tree(x,y,.55,i%2?GRN:LEAF)).join('');
 const rd='M100 1160Q180 1090 270 1060Q560 1010 640 900Q700 850 800 845Q960 800 760 690Q520 640 330 615';s+=LN(rd,'#fff',34)+LN(rd,'#E0B968',6,'stroke-dasharray="22 20"');
 const RP=s3.p||(s3.p=(()=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',rd);const n=e.getTotalLength();return k=>e.getPointAtLength(n*k)})());
 const k=pr(t,a,.8)*.24+io(pr(t,at[1]-.55,.6))*.36+io(pr(t,at[2]-.55,.6))*.4,b=RP(k);
 const ic=[temple(270,1040,.4),wotTower(800,825,.33,t),science(330,600,.5,t)],nm=['วัดป่าโนนสวรรค์','หอโหวด 101','ศูนย์วิทยาศาสตร์ร้อยเอ็ด'],lp=[[560,960],[555,760],[690,520]];
 ic.forEach((x,i)=>{const q=back(pr(t,at[i]-.05,.4));s+=G(x,pt[i][0]*(1-q)+0,pt[i][1]*(1-q),q);});
 s+=G(bus(0,0,.2,t),b.x,b.y-4);
 nm.forEach((n,i)=>{const q=back(pr(t,at[i],.4)),x=[660,440,690][i],y=[1000,770,412][i];s+=G(R(-wid(n,42,800)/2-62,-42,wid(n,42,800)+96,84,42,'#fff',st([OLV,GOLD,BLU][i],6))+C(-wid(n,42,800)/2-28,0,30,[OLV,GOLD,BLU][i])+T(-wid(n,42,800)/2-28,14,i+1,40,{c:'#fff'})+T(18,14,n,42),x,y,q)});
 const go=t>L[I[4]].s-.05;
 return s+du(t,250,1440,.5,{R:go?wv(t):[190,-60],lk:go?0:.6,stk:go?0:['R',250,-190],L:go?[-150,-140]:[-132,157]})+sh(t,840,1440,.52,{L:go?[-150,-150]:[-132,152],R:go?wv(t,1):[132,152],lk:-.5})+(go?tag(545,1330,'ไปกันเลย!',64,RED,'#fff',{k:back(pr(t,L[I[4]].s,.3)),r:-3}):'')}
// ฉากชี้จุดเด่น: ตัวชี้ถือไม้ แตะ 2 ครั้ง
const tapK=(t,a)=>{const q=t-a;return q<0?0:Math.abs(S(cl(q,0,.62)/.62*Math.PI*2))};
function s4(t){const a=A(4),I=SCN[4],h=a+.7;
 const art=sky(t)+hills('#B9DC82','#8CC152')+tree(70,470,1.2)+tree(880,480,1.2,LEAF)+P('M330 580L430 470H610L710 580Z','#F1E3C2')+temple(520,480,.86)+naga(290,556,.86,-1)+naga(750,556,.86)+[0,1,2,3,4,5].map(i=>C(120+i*150,545+i%2*14,9,['#FF8FA8','#FFC93C'][i%2])).join('');
 let s=page()+head(t,a,'วัดป่าโนนสวรรค์','จุดที่ 1 · ธรรมะ ศิลปะ และวัฒนธรรม',OLV)+frame(t,4,art,a,1.04);
 if(!PH[4])s+=ring(t,h,345,852,150);
 s+=chips(t,[['พระพุทธศาสนา · ศิลปวัฒนธรรม',I[2],OLV,0,690,42],['สถาปัตยกรรมอันโดดเด่น',I[3],GOLD,90,665,42],['ปลูกฝังคุณธรรม',I[4],PUR,180,640,42],['อนุรักษ์วัฒนธรรมไทย',I[5],BLU,270,640,42]],1080);
 const p=tapK(t,h),on=pr(t,a-.1,.5);
 return s+du(t,190,1440,.72,{lk:.5,R:[150,-110],stk:['R',175+p*8,mix(-60,-300,on)+p*22],br:-26})+sh(t,990,1440,.36,{L:[-150-S(t*8)*14,-150],lk:-1})}
function s5(t){const a=A(5),I=SCN[5],h=a+.7,w=pr(t,L[I[3]].s-.1,.45);
 const art=sky(t)+hills('#B9DC82','#8CC152')+wotTower(690,470,.5,t)+tree(560,474,.8)+tree(840,480,.9,LEAF)+tree(60,480,1.1)+EL(520,560,620,86,'#6FC0E4')+[0,1,2,3].map(i=>LN(`M${120+i*220+S(t*2+i)*16} ${535+i%2*24}h90`,'#ffffffa0',6)).join('')+[-1,0,1].map(j=>LN(`M880 540Q${880+j*36} ${430-S(t*6)*6} ${880+j*70} 530`,'#ffffffd0',7)).join('')
  +LN('M190 480V330M430 480V330','#8B5A2B',16)+R(130,232,360,124,18,'#2E8F6B',st('#fff',7))+T(310,316,'บึงพลาญชัย',62,{c:'#fff',max:320})+[70,380,600].map((x,i)=>G(EL(0,0,44,13,'#4CA24A')+P('M0 -4Q-26 -20 -16 -34Q-4 -30 0 -4Q4 -30 16 -34Q26 -20 0 -4Z','#FF8FB1')+P('M0 -4Q-12 -28 0 -44Q12 -28 0 -4Z','#FFB6CC'),x,540+S(t*2+i)*4,1)).join('');
 let s=page()+head(t,a,'หอโหวด 101','จุดที่ 2 · แลนด์มาร์คเมืองร้อยเอ็ด',GOLD)+frame(t,5,art,a,1.03);
 if(!PH[5])s+=ring(t,h,380,722,205*.93);
 s+=chips(t,[['ใจกลางเมืองร้อยเอ็ด',I[1],BLU,0,410],['แลนด์มาร์คของจังหวัด',I[2],OLV,96,410]],1090);
 const q=back(w);s+=G(R(-255,-88,510,176,30,'#fff',st(GOLD,6))+wot(-170,6,.62,S(t*3)*6)+T(50,-10,'แรงบันดาลใจจาก',36,{w:500})+T(50,46,'“โหวด” ดนตรีอีสาน',38,{c:RED,max:310}),430,1328,q);
 for(let i=0;i<3;i++)if(w>=1)s+=G(P('M0 0V-44L26 -52V-10',"none",`stroke="${PUR}" stroke-width="7"`)+EL(-9,2,11,8,PUR)+EL(17,-8,11,8,PUR),64+i*46+S(t*3+i)*8,1240-((t*50+i*40)%120),.8,0,1-((t*50+i*40)%120)/120);
 const p=tapK(t,h),on=pr(t,a-.1,.5);
 return s+sh(t,870,1440,.74,{lk:-.6,L:[-150,-120],stk:['L',-250-p*10,mix(-80,-340,on)+p*26],bl:26})+du(t,90,1440,.36,{L:[-60+S(t*14)*24,20],R:[60-S(t*14)*24,20],lk:1})}
function s6(t){const a=A(6),I=SCN[6],h=a+.7;
 let art=wall(t)+G(atom(t),130,130,1.1)+R(330,40,280,170,14,'#1E2C5A',st('#8FA9D8',8))+C(470,125,46,'#4AA3DF')+P('M436 110q30 -24 46 6q24 0 14 26q-30 20 -44 -4q-26 -6 -16 -28Z','#6CC07A')+EL(470,125,84,20,'none',st('#FFC93C',5))+G(C(0,0,58,'#8FA9D8')+[0,1,2,3,4,5,6,7].map(i=>`<g transform="rotate(${i*45+t*30})">`+R(-13,-76,26,30,5,'#8FA9D8')+'</g>').join('')+C(0,0,24,'#DCEBFA'),800,130)+P('M-60 270H1000V640H-60Z','#EBD9B4')+[-3,-2,-1,0,1,2,3].map(i=>LN(`M${470+i*130} 270L${470+i*300} 640`,'#D8C08F',4)).join('')+LN('M-60 350H1000M-60 460H1000','#D8C08F',4);
 const pos=[[270,440],[490,345],[700,440],[480,510],[850,345]];pos.forEach(([x,y],i)=>{const q=i?back(pr(t,L[I[1]].s+i*.22,.35)):1,b=1+(i?0:.04*S(t*7));art+=G(`<g transform="scale(1 .66)">`+C(0,0,82,'#fff')+C(0,0,72,SYM[i][0])+SYM[i][1](t)+'</g>',x,y,q*b*(i==1||i==4?.85:1.02))});
 let s=page()+head(t,a,'ศูนย์วิทยาศาสตร์','จุดที่ 3 · ร้อยเอ็ด',BLU)+frame(t,6,art,a,1.03);
 if(!PH[6])s+=ring(t,h,340,870,112);
 s+=chips(t,[['แหล่งพลังงานรอบตัว',I[1],GOLD,0,620],['วิทยาศาสตร์และเทคโนโลยี',I[3],BLU,96,620],['คิดวิเคราะห์ · สังเกต',I[4],PUR,192,620]],1096);
 const p=tapK(t,h),on=pr(t,a-.1,.5);
 return s+du(t,190,1440,.72,{lk:.6,R:[150,-110],stk:['R',195+p*8,mix(-60,-290,on)+p*22],br:-26})+sh(t,972,1440,.42,{tilt:8+S(t*2)*4,R:[70,30],lk:-.8})}
function s7(t){const a=A(7),I=SCN[7];
 const art=wall(t)+R(60,60,240,150,12,'#1E2C5A')+G(atom(t),180,135,.8)+R(640,60,240,150,12,'#fff',st('#8FA9D8',7))+[40,80,58,100].map((h,i)=>R(672+i*48,190-h*pr(t,a+i*.15,.6),32,h*pr(t,a+i*.15,.6),4,['#4AA3DF','#FFC93C','#4CA24A','#D9482B'][i])).join('')+P('M-60 400H1000V640H-60Z','#EBD9B4')+G(R(-16,40,32,90,4,'#8B5A2B')+R(-64,124,128,18,8,'#8B5A2B')+C(0,-30,86,'#4AA3DF')+`<clipPath id="gl"><circle cx="0" cy="-30" r="86"/></clipPath><g clip-path="url(#gl)">`+[0,1,2].map(i=>P('M-40 -60q40 -34 66 4q34 6 14 40q-44 30 -62 -4q-34 -10 -18 -40Z','#6CC07A',`transform="translate(${((i*150+t*40)%450)-190} ${i%2*30-10})"`)).join('')+'</g>'+LN('M-60 -108A104 104 0 0 0 20 74','#A66A12',8),470,340)
  +stu(130,520,1.15,t,1,{pt:1})+stu(270,560,1.2,t,0,{pt:1})+stu(660,550,1.2,t,3,{up:1})+stu(790,520,1.15,t,2)+stu(890,565,1.3,t,4,{te:1,up:1});
 let s=page()+head(t,a,'เรียนรู้ไปด้วยกัน','ครูและนักเรียนร่วมกันเรียนรู้',PUR)+frame(t,7,art,a,1.05);
 s+=chips(t,[['สังเกต',I[1],BLU,0,360,52]],1090)+tag(690,1090,'คิดวิเคราะห์',52,OLV,'#fff',{k:back(pr(t,D(I[1],.45),.35))});
 const po=(i,x,y,r,c,art)=>{const q=out(pr(t,L[I[2]].s+i*.35,.5));return G(R(-112,-112,224,240,10,'#fff',st('#E3D3AE',3))+R(-98,-98,196,170,4,c)+art+T(0,110,['วัดป่าโนนสวรรค์','หอโหวด 101','ศูนย์วิทย์ฯ'][i],25,{w:700,max:190}),x,mix(y-160,y,q),1,r,q)};
 s+=po(0,325,1290,-6,SKY,temple(0,64,.32))+po(1,540,1300,3,'#FFE7B0',wotTower(0,66,.18,t))+po(2,755,1290,7,'#CFE4FA',science(0,56,.3,t));
 return s+du(t,108,1440,.42,{R:[120,-90],lk:.7})+sh(t,975,1440,.44,{L:[-120,-90],lk:-.7})}
function s8(t){const a=A(8),I=SCN[8],sl=L[I[3]].s-.1,z=mix(1.08,1,io(pr(t,a-.5,9)));
 let b=R(-60,-60,1200,2040,0,'url(#su)')+C(540,900,170,'#FFF3C0')+C(540,900,230,'#FFF3C050')+P('M-60 1090Q260 990 560 1070T1140 1040V2000H-60Z','#D9A44A')+temple(200,1086,.6)+wotTower(560,1080,.3,t)+science(880,1100,.46,t)+tree(400,1092,.7,'#8A8F3A')+tree(720,1090,.7,'#8A8F3A')+P('M-60 1160Q300 1090 620 1160T1140 1130V2000H-60Z','#A9A03C');
 let s=`<g transform="translate(${540-540*z} ${1000-1000*z}) scale(${z})">${b}</g>`;
 for(let i=0;i<22;i++){const u=(t*.12+i*.137)%1;s+=G(P('M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z','#FFFBE0'),(i*173)%1080,1500-u*1300,.8+i%3*.4,0,S(u*Math.PI)*.9)}
 const q1=1-pr(t,sl-.25,.3);
 if(q1>0)s+=G(R(-470,-190,940,400,40,'#FFFBF0',st(LINE,8)),540,420,back(pr(t,a-.3,.45)),0,q1)+G(T(0,0,'ความรู้ · ความสุข',92,{c:RED,max:860}),540,370,back(pr(t,L[I[0]].s,.4)),0,q1)+G(T(0,0,'จุดประกายความใฝ่รู้',64,{c:GOLD,max:860}),540,470,back(pr(t,L[I[1]].s,.4)),0,q1)+G(T(0,0,'ผู้เรียนรู้ตลอดชีวิต',64,{c:OLV,max:860}),540,570,back(pr(t,L[I[2]].s,.4)),0,q1);
 if(t>sl)s+=G(R(-480,-220,960,470,40,'#FFFBF0',st(LINE,8)),540,430,back(pr(t,sl,.4)))+G(T(0,0,'ทุกการเดินทาง',58,{w:700}),540,300,back(pr(t,sl+.1,.35)))+G(T(0,0,'คือการเรียนรู้',92,{c:RED}),540,392,back(pr(t,D(I[3],.45),.35)))+G(T(0,0,'ทุกประสบการณ์',58,{w:700}),540,498,back(pr(t,L[I[4]].s,.35)))+G(T(0,0,'คือการเติบโต',92,{c:OLV}),540,596,back(pr(t,D(I[4],.45),.35)))+tag(540,760,'โรงเรียนวรคุณอุปถัมภ์',62,GOLD,'#fff',{k:back(pr(t,L[I[5]].s,.4)),max:920});
 return s+du(t,290,1430,1,{R:wv(t),L:[-150,140],lk:.3})+sh(t,790,1430,1,{L:t>sl?[-150-S(t*9)*16,-150]:[-150,140],R:wv(t,1),lk:-.3})}

const SC=[s1,s2,s3,s4,s5,s6,s7,s8].map((f,i)=>[f,i?A(i+1)-.75:0]);
window.PV=SC.map(([f,s],i)=>Math.min((i<7?SC[i+1][1]:TL.dur)-.3,TL.dur-.5));
function cap(t){if(window.CAPOFF)return "";for(let i=0;i<L.length;i++){const l=L[i],n=L[i+1];if(t>=l.s-.05&&t<Math.min(l.e+.3,n?n.s-.05:1e9)){const c=l.sp=='D'?OLV:l.sp=='H'?PUR:INK;return tag(540,1610,l.x,54,c,'#fff',{w:700,max:940,b:'#FFFBF0',k:mix(.92,1,out(pr(t,l.s-.05,.15)))})}}return ''}
window.seek=t=>{uid=0;let i=SC.length-1;while(i&&t<SC[i][1])i--;let s=SC[i][0](t);const q=i?pr(t,SC[i][1],.6):1;
 if(q<1){ // พลิกหน้ากระดาษจากขวาไปซ้าย
  const e=io(q),x=mix(1130,-260,e),w=mix(30,230,S(e*Math.PI)),sk=mix(0,60,S(e*Math.PI));s+=`<clipPath id="pg"><path d="M-50 -50H${x+sk}L${x-sk} 1970H-50Z"/></clipPath><g clip-path="url(#pg)">${SC[i-1][0](t)}</g><g transform="translate(${x} 0)">`+`<path d="M${sk} -50h${w}l${-2*sk} 2020h${-w}Z" fill="#FFF6DF"/><path d="M${sk} -50h${w}l${-2*sk} 2020h${-w}Z" fill="url(#fold)"/></g>`}
 document.getElementById('v').innerHTML=`<svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">${DEFS}${s}${cap(t)}</svg>`};
const load=n=>new Promise(r=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),k=Math.max(1880/im.width,1120/im.height);PH[n]=im.src;im.decode().then(r,r);window['_im'+n]=im};im.onerror=()=>r();im.src=`photos/scene${n}.jpg`});
window.ready=Promise.all([...[2,4,5,6,7].map(load),...['500 20px K','700 20px K','800 20px K'].map(f=>document.fonts.load(f,'กA·“”–'))]).then(()=>{seek(0);return true});
if(!location.hash.includes('render')){document.body.classList.add('live');const au=new Audio('audio/mix.wav');onclick=()=>au.paused?au.play():au.pause();(function f(){if(!au.paused)seek(au.currentTime);requestAnimationFrame(f)})()}
