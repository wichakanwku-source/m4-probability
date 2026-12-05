(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* text with $tex$ segments -> html */
const L = s => String(s).split(/(\$[^$]+\$)/).map(p => p.length > 1 && p[0] === '$' && p.at(-1) === '$'
  ? (window.katex ? katex.renderToString(p.slice(1, -1), {throwOnError:false, strict:false}) : esc(p.slice(1, -1)))
  : esc(p)).join('');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);

/* ---------- saved progress ---------- */
const SKEY = 'm4-chance-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(SKEY)) || null; } catch (e) { return null; } };
let S = Object.assign({name:'', xp:0, done:{}, boss:0, sound:true, teacher:false}, load() || {});
const save = () => { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- sound and haptics ---------- */
let AC = null;
const tone = (fs, dur = .11, type = 'triangle', vol = .18) => {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    fs.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * dur * .8;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .02);
    });
  } catch (e) {}
};
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const sfx = {
  tap: () => tone([620], .05, 'sine', .08),
  ok: () => { tone([660, 880, 1175]); buzz(25); },
  no: () => { tone([220, 165], .16, 'sawtooth', .1); buzz([40, 40, 40]); },
  win: () => { tone([523, 659, 784, 1047, 1319], .14); buzz([30, 30, 60]); },
  pop: () => tone([880, 1320], .06, 'sine', .1)
};
const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1000); };

/* ---------- confetti ---------- */
const cv = $('#confetti');
const confetti = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dpr = devicePixelRatio || 1, W = innerWidth, H = innerHeight, c = cv.getContext('2d');
  cv.width = W * dpr; cv.height = H * dpr; c.scale(dpr, dpr);
  const cols = ['#ff7a59', '#ffc93c', '#2ec4b6', '#7b6cff', '#ffffff', '#1f9d55'];
  const P = Array.from({length: 140}, () => ({x: W / 2 + (Math.random() - .5) * 200, y: H * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)]}));
  const t0 = performance.now();
  const step = t => {
    c.clearRect(0, 0, W, H);
    P.forEach(p => { p.vy += .45; p.x += p.vx; p.y += p.vy; p.a += p.va; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); });
    if (t - t0 < 2600) requestAnimationFrame(step); else c.clearRect(0, 0, W, H);
  };
  requestAnimationFrame(step);
};

/* ---------- small drawings ---------- */
const STAR = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${on ? '#ffc93c' : 'rgba(0,0,0,.18)'}" stroke="#1b1f2a" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const HEART = on => `<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="${on ? '#e63946' : 'rgba(255,255,255,.2)'}" stroke="#fff" stroke-width="1.5"/></svg>`;
const ANIMAL = {
  cat: c => `<svg viewBox="0 0 60 60"><path d="M12 22 L16 6 L26 16 M48 22 L44 6 L34 16" fill="${c}" stroke="#1b1f2a" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="34" r="20" fill="${c}" stroke="#1b1f2a" stroke-width="3"/><circle cx="23" cy="31" r="3" fill="#1b1f2a"/><circle cx="37" cy="31" r="3" fill="#1b1f2a"/><path d="M26 40 q4 4 8 0" fill="none" stroke="#1b1f2a" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  dog: c => `<svg viewBox="0 0 60 60"><ellipse cx="12" cy="28" rx="7" ry="14" fill="#8a5a3c" stroke="#1b1f2a" stroke-width="3"/><ellipse cx="48" cy="28" rx="7" ry="14" fill="#8a5a3c" stroke="#1b1f2a" stroke-width="3"/><circle cx="30" cy="32" r="19" fill="${c}" stroke="#1b1f2a" stroke-width="3"/><circle cx="23" cy="29" r="3" fill="#1b1f2a"/><circle cx="37" cy="29" r="3" fill="#1b1f2a"/><ellipse cx="30" cy="39" rx="5" ry="4" fill="#1b1f2a"/></svg>`,
  rabbit: c => `<svg viewBox="0 0 60 60"><ellipse cx="22" cy="14" rx="6" ry="14" fill="${c}" stroke="#1b1f2a" stroke-width="3"/><ellipse cx="38" cy="14" rx="6" ry="14" fill="${c}" stroke="#1b1f2a" stroke-width="3"/><circle cx="30" cy="37" r="18" fill="${c}" stroke="#1b1f2a" stroke-width="3"/><circle cx="24" cy="35" r="3" fill="#1b1f2a"/><circle cx="36" cy="35" r="3" fill="#1b1f2a"/><path d="M27 43 h6" stroke="#1b1f2a" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  kid: (c, t) => `<svg viewBox="0 0 60 60"><path d="M10 58 q20 -26 40 0z" fill="${c}" stroke="#1b1f2a" stroke-width="3"/><circle cx="30" cy="24" r="15" fill="#ffd9b8" stroke="#1b1f2a" stroke-width="3"/><path d="M15 22 q15 -18 30 0 q-6 -6 -15 -5 q-9 -1 -15 5z" fill="#1b1f2a"/><circle cx="25" cy="26" r="2.4" fill="#1b1f2a"/><circle cx="35" cy="26" r="2.4" fill="#1b1f2a"/><path d="M26 32 q4 3 8 0" fill="none" stroke="#1b1f2a" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  shirt: c => `<svg viewBox="0 0 60 60"><path d="M20 8 L8 16 L13 27 L18 24 L18 54 L42 54 L42 24 L47 27 L52 16 L40 8 Q30 16 20 8z" fill="${c}" stroke="#1b1f2a" stroke-width="3" stroke-linejoin="round"/></svg>`,
  pants: c => `<svg viewBox="0 0 60 60"><path d="M16 6 H44 L48 56 H34 L30 24 L26 56 H12z" fill="${c}" stroke="#1b1f2a" stroke-width="3" stroke-linejoin="round"/></svg>`
};

/* ---------- content ---------- */
const ISL = [
  {id:'i1', name:'เกาะนักนับ', topic:'กฎเกณฑ์เบื้องต้นเกี่ยวกับการนับ', color:'#ff7a59', pos:[170, 360],
   cards:[
    {h:'หลักการคูณ', big:'$n_1\\times n_2\\times\\cdots\\times n_k$', p:'งานที่ทำเป็นขั้นตอนต่อเนื่องกัน ให้นำจำนวนวิธีของแต่ละขั้นมาคูณกัน', ex:'เสื้อ 3 ตัว กางเกง 2 ตัว แต่งได้ $3\\times2=6$ แบบ'},
    {h:'หลักการบวก', big:'$n_1+n_2$', p:'งานที่เลือกทำได้หลายกรณีที่ไม่ซ้อนกัน ให้นำจำนวนวิธีของแต่ละกรณีมาบวกกัน', ex:'ไปโรงเรียนด้วยรถเมล์ 3 สาย หรือรถไฟฟ้า 2 สาย ได้ $3+2=5$ วิธี'},
    {h:'แผนภาพต้นไม้', p:'วาดแต่ละขั้นเป็นกิ่ง ปลายกิ่งทุกปลายคือผลลัพธ์หนึ่งแบบ ใช้ตรวจว่านับครบหรือไม่', ex:'โยนเหรียญ 2 ครั้ง ได้ HH, HT, TH, TT รวม $2\\times2=4$ แบบ'},
    {h:'ระวังเงื่อนไข', p:'ถ้าห้ามใช้ซ้ำ ตัวเลือกจะลดลงทีละ 1 ถ้าหลักแรกห้ามเป็น 0 ให้นับหลักนั้นก่อน', ex:'จำนวนสามหลักที่เลขไม่ซ้ำกัน $9\\times9\\times8=648$ จำนวน'}],
   acts:[
    {type:'outfit', title:'ร้านแต่งตัว', q:'แตะเสื้อ 1 ตัว แล้วแตะกางเกง 1 ตัว เพื่อสร้างชุด หาให้ครบทุกแบบที่ไม่ซ้ำกัน', hint:'เสื้อแต่ละตัวจับคู่กับกางเกงได้ 2 แบบ ลองไล่ทีละตัว', exp:'เสื้อ 3 ตัว แต่ละตัวมีกางเกงให้เลือก 2 ตัว จึงได้ $3\\times2=6$ แบบ ตรงกับปลายกิ่ง 6 ปลาย',
     shirts:[['แดง','#e63946'],['ฟ้า','#4aa3ff'],['เหลือง','#ffc93c']], pants:[['ยีนส์','#2f4a8a'],['ขาสั้น','#8a6a3c']]},
    {type:'fill', title:'ไขรหัสลับ', q:'ลากตัวเลขลงช่อง (หรือแตะตัวเลขแล้วแตะช่อง) ให้ได้จำนวนรหัสที่ถูกต้อง', hint:'คิดทีละหลัก: หลักนี้มีตัวเลือกกี่ตัว ถ้าห้ามซ้ำ หลักต่อไปจะเหลือน้อยลง 1',
     rounds:[
      {q:'รหัส 3 หลัก จากเลข 0–9 ใช้ซ้ำได้', parts:['หลักที่ 1',0,'×',1,'×',2,'=',3], ans:['10','10','10','1000'], tiles:['10','10','10','9','8','1000','720','30'], exp:'ทุกหลักเลือกได้ 10 ตัว จึงได้ $10\\times10\\times10=1000$ รหัส'},
      {q:'รหัส 3 หลัก จากเลข 0–9 ห้ามใช้ซ้ำ', parts:[0,'×',1,'×',2,'=',3], ans:['10','9','8','720'], tiles:['10','9','8','7','720','1000','27'], exp:'ใช้ไปแล้วหลักละ 1 ตัว จึงได้ $10\\times9\\times8=720$ รหัส'},
      {q:'จำนวนสามหลัก ห้ามใช้เลขซ้ำ (หลักร้อยห้ามเป็น 0)', parts:['ร้อย',0,'× สิบ',1,'× หน่วย',2,'=',3], ans:['9','9','8','648'], tiles:['9','9','10','8','648','720','729'], exp:'หลักร้อยเลือกได้ 9 ตัว (ไม่มี 0) หลักสิบใช้ 0 ได้แต่ห้ามซ้ำหลักร้อย จึงเหลือ 9 ได้ $9\\times9\\times8=648$'}]},
    {type:'match', title:'โยงสถานการณ์', q:'ลากเส้นจากสถานการณ์ไปหาวิธีนับที่ถูกต้อง (หรือแตะซ้ายแล้วแตะขวา)', hint:'“หรือ” เลือกทางใดทางหนึ่ง ใช้การบวก ส่วน “แล้ว” ทำต่อเนื่อง ใช้การคูณ', exp:'ถ้าเลือกทางใดทางหนึ่งใช้หลักการบวก ถ้าทำเป็นขั้นตอนต่อเนื่องใช้หลักการคูณ',
     pairs:[['ไปตลาดด้วยรถเมล์ 3 สาย หรือรถไฟ 2 ขบวน','$3+2=5$'],['เลือกเสื้อ 3 ตัว แล้วเลือกกางเกง 2 ตัว','$3\\times2=6$'],['ทอยลูกเต๋า 2 ลูก','$6\\times6=36$'],['โยนเหรียญ 3 ครั้ง','$2\\times2\\times2=8$'],['สั่งข้าว 4 เมนู หรือก๋วยเตี๋ยว 3 เมนู','$4+3=7$']]}]},
  {id:'i2', name:'เกาะเรียงแถว', topic:'การเรียงสับเปลี่ยน', color:'#ffc93c', pos:[380, 180],
   cards:[
    {h:'แฟกทอเรียล', big:'$n!=n\\times(n-1)\\times\\cdots\\times2\\times1$', p:'จำนวนวิธีเรียงของที่ต่างกัน n สิ่งเป็นแถวครบทุกชิ้น และกำหนดให้ $0!=1$', ex:'$4!=4\\times3\\times2\\times1=24$'},
    {h:'เรียงทีละ r สิ่ง', big:'$P(n,r)=\\dfrac{n!}{(n-r)!}$', p:'เลือกมา r สิ่งจาก n สิ่งแล้วเรียง เมื่อลำดับมีความหมาย', ex:'เลือกประธานและรองประธานจาก 6 คน $P(6,2)=6\\times5=30$'},
    {h:'เมื่อมีของซ้ำ', big:'$\\dfrac{n!}{n_1!\\,n_2!\\cdots n_k!}$', p:'หารด้วยแฟกทอเรียลของจำนวนที่ซ้ำกันแต่ละกลุ่ม', ex:'BOOK มี O ซ้ำ 2 ตัว ได้ $\\dfrac{4!}{2!}=12$ แบบ'},
    {h:'ต้องอยู่ติดกัน', p:'มัดของที่ต้องติดกันเป็นก้อนเดียว เรียงก้อนกับของที่เหลือ แล้วคูณด้วยวิธีสลับภายในก้อน', ex:'5 คน ก กับ ข ติดกัน $4!\\times2!=48$ วิธี'}],
   acts:[
    {type:'seats', title:'จัดที่นั่ง', q:'ลากสัตว์ลงเก้าอี้ 3 ตัว (หรือแตะสัตว์แล้วแตะเก้าอี้) เมื่อนั่งครบ ระบบจะบันทึกการเรียง หาให้ครบทุกแบบ', hint:'ลองให้แมวนั่งเก้าอี้แรกก่อน แล้วสลับอีกสองตัว จากนั้นเปลี่ยนตัวที่นั่งเก้าอี้แรก', exp:'เก้าอี้แรกเลือกได้ 3 ตัว เก้าอี้ที่สอง 2 ตัว เก้าอี้สุดท้าย 1 ตัว จึงได้ $3!=3\\times2\\times1=6$ แบบ',
     chars:[['แมว','cat','#ffb26b'],['หมา','dog','#f3d6a4'],['กระต่าย','rabbit','#ffffff']]},
    {type:'fill', title:'ประกอบสูตร', q:'ลากตัวเลขลงช่องให้สมการถูกต้อง', hint:'แฟกทอเรียลคือคูณลดลงทีละ 1 จนถึง 1 ส่วน $P(n,r)$ คูณลดลงแค่ r ตัว',
     rounds:[
      {q:'หาค่า $4!$', parts:['$4!=$',0,'×',1,'×',2,'×',3,'=',4], ans:['4','3','2','1','24'], tiles:['4','3','2','1','24','10','12'], exp:'$4!=4\\times3\\times2\\times1=24$'},
      {q:'เลือกประธานและรองประธานจากนักเรียน 5 คน', parts:['$P(5,2)=$',0,'×',1,'=',2], ans:['5','4','20'], tiles:['5','4','3','20','10','25'], exp:'ตำแหน่งประธานเลือกได้ 5 คน รองประธานเหลือ 4 คน $P(5,2)=20$'},
      {q:'เรียงตัวอักษรของคำ BANANA (A ซ้ำ 3 ตัว N ซ้ำ 2 ตัว)', parts:['$6!\\div($',0,'$!\\times$',1,'$!)=$',2], ans:['3','2','60'], any:[[0,1]], tiles:['3','2','1','60','120','720'], exp:'$\\dfrac{6!}{3!\\,2!}=\\dfrac{720}{12}=60$ แบบ'}]},
    {type:'match', title:'โยงโจทย์กับคำตอบ', q:'ลากเส้นจากโจทย์ไปหาวิธีคิดที่ถูกต้อง', hint:'ดูว่ามีของซ้ำหรือไม่ และเลือกมาเรียงทั้งหมดหรือแค่บางส่วน', exp:'เรียงครบใช้ $n!$ เลือกมาเรียงบางส่วนใช้ $P(n,r)$ มีของซ้ำให้หารด้วยแฟกทอเรียลของตัวที่ซ้ำ',
     pairs:[['เรียงตัวอักษรของคำ MATH','$4!=24$'],['เลือกประธานและรองประธานจาก 6 คน','$P(6,2)=30$'],['เรียงตัวอักษรของคำ BOOK','$\\dfrac{4!}{2!}=12$'],['5 คนยืนเรียงแถวถ่ายรูป','$5!=120$'],['5 คนเรียงแถว โดย ก กับ ข ติดกัน','$4!\\cdot2!=48$']]}]},
  {id:'i3', name:'เกาะจัดทีม', topic:'การจัดหมู่', color:'#2ec4b6', pos:[610, 370],
   cards:[
    {h:'การจัดหมู่', big:'$\\binom{n}{r}=\\dfrac{n!}{r!\\,(n-r)!}$', p:'เลือก r สิ่งจาก n สิ่งที่ต่างกัน โดยไม่สนใจลำดับ', ex:'ทีม {ต้น, ฝน} คือทีมเดียวกับ {ฝน, ต้น}'},
    {h:'เรียงหรือจัดหมู่', big:'$P(n,r)=\\binom{n}{r}\\times r!$', p:'สลับตำแหน่งแล้วได้ผลใหม่ ใช้การเรียงสับเปลี่ยน สลับแล้วได้ผลเดิม ใช้การจัดหมู่', ex:'เลือกประธานกับเลขา (เรียง) ต่างจากเลือกกรรมการ 2 คน (จัดหมู่)'},
    {h:'สามเหลี่ยมปาสกาล', big:'$\\binom{n}{r}=\\binom{n-1}{r-1}+\\binom{n-1}{r}$', p:'แต่ละช่องเท่ากับผลบวกของสองช่องที่อยู่เหนือมัน ค่าในแถว n ตำแหน่ง r คือ $\\binom{n}{r}$', ex:'แถวที่ 4: 1 4 6 4 1'},
    {h:'เลือกจากสองกลุ่ม', p:'เลือกแต่ละกลุ่มแยกกัน แล้วใช้หลักการคูณ', ex:'ชาย 2 จาก 5 คน และหญิง 3 จาก 4 คน $\\binom52\\times\\binom43=10\\times4=40$'}],
   acts:[
    {type:'team', title:'เลือกทีมคู่หู', q:'แตะเพื่อน 2 คนเพื่อจับคู่เป็นทีม หาทีมที่ต่างกันให้ครบทุกทีม', hint:'ทีม {ต้น, ฝน} กับ {ฝน, ต้น} เป็นทีมเดียวกัน ลองจับคู่ต้นกับทุกคนก่อน', exp:'เลือก 2 คนจาก 5 คน โดยไม่สนใจลำดับ $\\binom{5}{2}=\\dfrac{5\\times4}{2\\times1}=10$ ทีม',
     kids:[['ต้น','#ff7a59'],['ฝน','#4aa3ff'],['ภู','#2ec4b6'],['มิว','#ffc93c'],['เจ','#7b6cff']], r:2},
    {type:'bins', title:'แยกกล่อง', q:'ลากการ์ดลงกล่องที่ถูกต้อง (หรือแตะการ์ดแล้วแตะกล่อง)', hint:'ถามตัวเองว่า ถ้าสลับลำดับแล้วได้ผลใหม่หรือเปล่า', exp:'สนใจลำดับใช้การเรียงสับเปลี่ยน ไม่สนใจลำดับใช้การจัดหมู่',
     bins:['สนใจลำดับ (เรียงสับเปลี่ยน)','ไม่สนใจลำดับ (จัดหมู่)'],
     cards:[['เลือกประธานและเลขานุการ',0,'ประธานกับเลขาเป็นตำแหน่งต่างกัน สลับแล้วได้ผลใหม่'],['เลือกกรรมการ 3 คน',1,'กรรมการทุกคนมีหน้าที่เท่ากัน'],['ตั้งรหัส ATM 4 หลัก',0,'1234 กับ 4321 เป็นรหัสต่างกัน'],['เลือกผลไม้ 2 อย่างใส่สลัด',1,'ใส่มะม่วงก่อนหรือหลังก็ได้สลัดเดิม'],['จัดคนยืนเรียงแถวถ่ายรูป',0,'ตำแหน่งในแถวต่างกัน'],['จับมือทักทายกันคนละครั้ง',1,'ก จับมือ ข คือครั้งเดียวกับ ข จับมือ ก'],['เลือกเพลง 3 เพลงจัดลำดับเล่น',0,'ลำดับการเล่นมีความหมาย'],['เลือกหนังสือ 2 เล่มยืมกลับบ้าน',1,'ได้หนังสือชุดเดียวกันไม่ว่าหยิบเล่มไหนก่อน']]},
    {type:'fill', title:'ปีนสามเหลี่ยมปาสกาล', q:'เติมตัวเลขที่หายไปในสามเหลี่ยมปาสกาล', hint:'ช่องว่างแต่ละช่อง เท่ากับผลบวกของสองช่องที่อยู่เหนือมัน',
     rounds:[
      {q:'เติมแถวที่ 4 และ 5', pas:1, parts:['1',{br:1},'1','1',{br:1},'1','2','1',{br:1},'1','3','3','1',{br:1},'1',0,1,'4','1',{br:1},'1','5',2,3,'5','1'], ans:['4','6','10','10'], tiles:['4','6','10','10','5','8','15'], exp:'$1+3=4$, $3+3=6$, $4+6=10$, $6+4=10$'},
      {q:'ใช้สูตรหาค่า $\\binom{6}{2}$', parts:['$\\binom{6}{2}=\\dfrac{6\\times5}{2\\times1}=$',0], ans:['15'], tiles:['15','30','12','6'], exp:'$\\binom{6}{2}=\\dfrac{30}{2}=15$ ตรงกับแถวที่ 6 ของสามเหลี่ยมปาสกาล 1 6 15 20 15 6 1'}]}]},
  {id:'i4', name:'เกาะลูกเต๋า', topic:'ความน่าจะเป็น', color:'#7b6cff', pos:[810, 170],
   cards:[
    {h:'การทดลองสุ่ม', p:'รู้ว่าผลลัพธ์เป็นอะไรได้บ้าง แต่บอกล่วงหน้าไม่ได้ เซตของผลลัพธ์ทั้งหมดเรียกว่าปริภูมิตัวอย่าง $S$', ex:'ทอยลูกเต๋า 2 ลูก $n(S)=6\\times6=36$'},
    {h:'เหตุการณ์', p:'สับเซตของ $S$ ที่เราสนใจ เรียกว่าเหตุการณ์ $E$', ex:'ผลรวมเป็น 4: $E=\\{(1,3),(2,2),(3,1)\\}$'},
    {h:'ความน่าจะเป็น', big:'$P(E)=\\dfrac{n(E)}{n(S)}$', p:'เมื่อทุกผลลัพธ์มีโอกาสเกิดเท่ากัน ค่าอยู่ระหว่าง 0 ถึง 1', ex:'$P(\\text{ผลรวม }4)=\\dfrac{3}{36}=\\dfrac{1}{12}$'},
    {h:'ส่วนเติมเต็ม', big:"$P(E')=1-P(E)$", p:'โจทย์ “อย่างน้อยหนึ่ง” มักคิดจากเหตุการณ์ตรงข้ามได้ง่ายกว่า', ex:'โยนเหรียญ 3 ครั้ง ได้หัวอย่างน้อย 1 ครั้ง $1-\\frac18=\\frac78$'}],
   acts:[
    {type:'grid', title:'แตะปริภูมิตัวอย่าง', q:'แตะช่องทุกช่องที่อยู่ในเหตุการณ์ แล้วกดตรวจ', hint:'แถวคือลูกเต๋าลูกที่ 1 คอลัมน์คือลูกที่ 2 ไล่ดูทีละแถว',
     rounds:[['ผลรวมของแต้มเป็น 7', (a, b) => a + b === 7], ['ผลรวมของแต้มเป็น 4', (a, b) => a + b === 4], ['มีเลข 6 อย่างน้อยหนึ่งลูก', (a, b) => a === 6 || b === 6], ['แต้มเหมือนกันทั้งสองลูก', (a, b) => a === b]]},
    {type:'roll', title:'ทายก่อนทอย', q:'ทอยลูกเต๋า 2 ลูก 300 ครั้ง ผลรวมใดจะออกบ่อยที่สุด แตะแท่งที่ทายก่อน แล้วกดทอย', hint:'นับดูว่าผลรวมแต่ละค่าเกิดได้กี่แบบในตาราง 6 × 6', exp:'ผลรวม 7 เกิดได้ 6 แบบ มากที่สุดในทั้งหมด 36 แบบ จึงมี $P=\\dfrac{6}{36}=\\dfrac16$'},
    {type:'fill', title:'สร้างเศษส่วน', q:'ลากตัวเลขไปเป็นเศษและส่วน ให้ได้ความน่าจะเป็นที่ถูกต้อง (ไม่ต้องตัดทอนก็ได้)', hint:'ส่วน คือจำนวนผลลัพธ์ทั้งหมด เศษ คือจำนวนผลลัพธ์ที่ตรงกับเหตุการณ์',
     rounds:[
      {q:'โยนเหรียญ 2 เหรียญ ได้หัวทั้งสองเหรียญ', parts:['$P=$',{frac:[0,1]}], val:1/4, tiles:['1','2','3','4','8'], exp:'$S=\\{HH,HT,TH,TT\\}$ มี HH แบบเดียว $P=\\dfrac14$'},
      {q:'ถุงมีลูกแดง 3 ลูก น้ำเงิน 2 ลูก หยิบ 1 ลูกได้สีแดง', parts:['$P=$',{frac:[0,1]}], val:3/5, tiles:['2','3','5','6'], exp:'มีลูกบอลทั้งหมด 5 ลูก เป็นสีแดง 3 ลูก $P=\\dfrac35$'},
      {q:'สุ่มไพ่ 1 ใบจาก 52 ใบ ได้คิง', parts:['$P=$',{frac:[0,1]}], val:4/52, tiles:['1','4','12','13','52'], exp:'มีคิง 4 ใบ $P=\\dfrac{4}{52}=\\dfrac{1}{13}$'},
      {q:'ทอยลูกเต๋า 1 ลูก ได้แต้มมากกว่า 4', parts:['$P=$',{frac:[0,1]}], val:2/6, tiles:['1','2','3','5','6'], exp:'แต้มมากกว่า 4 คือ 5 กับ 6 $P=\\dfrac26=\\dfrac13$'}]}]}
];
const BOSS = [
  ['$6!$ มีค่าเท่าใด', ['120', '360', '720', '36'], 2],
  ['$P(7,2)$ มีค่าเท่าใด', ['14', '21', '42', '49'], 2],
  ['$\\binom{7}{2}$ มีค่าเท่าใด', ['14', '21', '42', '49'], 1],
  ['เสื้อ 5 ตัว กางเกง 4 ตัว แต่งได้กี่แบบ', ['9', '20', '25', '45'], 1],
  ['ไปตลาดด้วยรถ 4 สาย หรือเรือ 2 ลำ ได้กี่วิธี', ['6', '8', '2', '16'], 0],
  ['เรียงตัวอักษรของคำ LEVEL ได้กี่แบบ', ['30', '60', '120', '20'], 0],
  ['เลือกกรรมการ 3 คนจาก 6 คน', ['18', '20', '120', '216'], 1],
  ['โยนเหรียญ 3 เหรียญ ได้หัวทั้งหมด', ['$\\frac18$', '$\\frac16$', '$\\frac38$', '$\\frac12$'], 0],
  ['ทอยลูกเต๋า 2 ลูก ผลรวมเป็น 7', ['$\\frac16$', '$\\frac{7}{36}$', '$\\frac{1}{12}$', '$\\frac{1}{36}$'], 0],
  ['ทอยลูกเต๋า 2 ลูก ได้แต้มเหมือนกัน', ['$\\frac{1}{36}$', '$\\frac16$', '$\\frac13$', '$\\frac{1}{12}$'], 1],
  ["ถ้า $P(E)=0.3$ แล้ว $P(E')$ เท่ากับ", ['0.3', '0.7', '1.3', '0'], 1],
  ['จุด 6 จุดบนวงกลม ลากส่วนของเส้นตรงได้กี่เส้น', ['12', '15', '30', '36'], 1],
  ['10 คน จับมือกันคนละครั้งกับทุกคน', ['20', '45', '90', '100'], 1],
  ['ถุงมีแดง 2 ขาว 3 หยิบ 2 ลูกพร้อมกัน ได้ขาวทั้งคู่', ['$\\frac{3}{10}$', '$\\frac{9}{25}$', '$\\frac35$', '$\\frac15$'], 0],
  ['รหัส 4 หลักจากเลข 0–9 ใช้ซ้ำได้', ['5040', '10000', '40', '9999'], 1],
  ['$0!$ มีค่าเท่าใด', ['0', '1', 'ไม่นิยาม', '10'], 1],
  ['ข้อใดใช้การจัดหมู่', ['เลือกประธานและเลขา', 'ตั้งรหัสผ่าน', 'เลือกผลไม้ 3 อย่างใส่สลัด', 'จัดคนยืนเรียงแถว'], 2]
];

/* ---------- progress helpers ---------- */
const key = (i, a) => `${ISL[i].id}-${a}`;
const islandStars = i => ISL[i].acts.reduce((s, _, a) => s + (S.done[key(i, a)] || 0), 0);
const islandDone = i => ISL[i].acts.every((_, a) => S.done[key(i, a)]);
const unlocked = i => S.teacher || i === 0 || islandDone(i - 1);
const bossOpen = () => S.teacher || ISL.every((_, i) => islandDone(i));
const totalStars = () => ISL.reduce((s, _, i) => s + islandStars(i), 0) + (S.boss || 0);
const level = () => Math.floor(S.xp / 100) + 1;

/* ---------- HUD ---------- */
const hud = (title, extra = '') => `<header class="hud">
  <a class="ibtn" href="../index.html" aria-label="หน้าแรกเว็บไซต์">หน้าแรกเว็บ</a><div class="ttl">${title}</div>${extra}
  <span class="chipx">${STAR(1).replace('<svg', '<svg width="22" height="22"')} ${totalStars()}</span>
  <span class="chipx xp">เลเวล ${level()}</span><div class="xpbar" title="XP ${S.xp}"><b style="width:${S.xp % 100}%"></b></div>
  <button class="ibtn" data-act="sound" aria-pressed="${S.sound}" aria-label="เสียง">${S.sound ? 'เสียงเปิด' : 'เสียงปิด'}</button>
</header>`;
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'sound') { S.sound = !S.sound; save(); b.setAttribute('aria-pressed', S.sound); b.textContent = S.sound ? 'เสียงเปิด' : 'เสียงปิด'; sfx.tap(); }
  if (a === 'map') { sfx.tap(); showMap(); }
  if (a === 'pad') openPad();
});

/* ---------- home ---------- */
function showHome() {
  app.innerHTML = `<section class="scr"><div class="home">
    <div><h1>เกาะแห่งโอกาส</h1><p style="margin:16px 0 24px">ผจญภัยข้าม 4 เกาะ ฝึกหลักการนับและความน่าจะเป็นด้วยการลาก โยง แตะ และทอยลูกเต๋า แล้วไปท้าบอสที่ภูเขาไฟ</p>
      <div class="card">
        <label for="nm" class="m" style="font-size:20px">ชื่อนักผจญภัย</label>
        <input id="nm" maxlength="24" autocomplete="off" placeholder="พิมพ์ชื่อเล่น" value="${esc(S.name)}">
        <button class="btn big" id="go">เริ่มผจญภัย</button>
        <label style="display:flex;gap:10px;align-items:center;font-size:16px;color:var(--soft)"><input type="checkbox" id="tch" style="width:26px;height:26px;min-height:0" ${S.teacher ? 'checked' : ''}> โหมดครู: เปิดทุกเกาะให้เลือกสอนได้ทันที</label>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn alt" href="../index.html" style="text-decoration:none">หน้าแรกเว็บไซต์</a><a class="btn alt" href="../guide/#count" style="text-decoration:none">ใบความรู้และแบบฝึก</a></div>
        <small style="color:var(--soft)">จัดทำโดย Kru peng โรงเรียนวรคุณอุปถัมภ์ อำเภอเมืองจันทร์ จังหวัดศรีสะเกษ</small>
      </div></div>
    <svg viewBox="0 0 400 320" aria-hidden="true">${miniWorld()}</svg>
  </div></section>`;
  $('#tch').onchange = e => { S.teacher = e.target.checked; save(); };
  $('#go').onclick = () => { S.name = $('#nm').value.trim().slice(0, 24); save(); sfx.win(); showMap(); };
  $('#nm').addEventListener('keydown', e => { if (e.key === 'Enter') $('#go').click(); });
}
const miniWorld = () => `<circle cx="200" cy="170" r="150" fill="#0f5274"/><path d="M60 170 q35 -14 70 0 t70 0 t70 0 t70 0" stroke="#16698f" stroke-width="6" fill="none"/>
  <ellipse cx="130" cy="210" rx="70" ry="26" fill="#ffe2b0"/><path d="M80 205 q50 -70 100 0z" fill="#ff7a59"/>
  <ellipse cx="270" cy="130" rx="62" ry="22" fill="#ffe2b0"/><path d="M226 126 q44 -60 88 0z" fill="#7b6cff"/>
  <g transform="translate(248 72) rotate(-12)"><rect width="56" height="56" rx="12" fill="#fff" stroke="#1b1f2a" stroke-width="4"/><circle cx="16" cy="16" r="5"/><circle cx="28" cy="28" r="5"/><circle cx="40" cy="40" r="5"/></g>
  <g transform="translate(112 150)"><path d="M18 4 L10 24 h16z" fill="#2ec4b6" stroke="#1b1f2a" stroke-width="3"/><rect x="15" y="24" width="6" height="14" fill="#8a5a3c"/></g>`;

/* ---------- map ---------- */
function islandArt(i, col) {
  const icons = [
    `<path d="M0 -38 V-8 M0 -24 L-22 -8 M0 -24 L22 -8" stroke="#1b1f2a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="0" cy="-40" r="8" fill="#fff" stroke="#1b1f2a" stroke-width="3"/><circle cx="-24" cy="-6" r="7" fill="#fff" stroke="#1b1f2a" stroke-width="3"/><circle cx="24" cy="-6" r="7" fill="#fff" stroke="#1b1f2a" stroke-width="3"/>`,
    `<g font-family="Mitr" font-size="26" font-weight="600" text-anchor="middle"><rect x="-48" y="-46" width="30" height="34" rx="6" fill="#fff" stroke="#1b1f2a" stroke-width="3"/><text x="-33" y="-20">A</text><rect x="-15" y="-52" width="30" height="34" rx="6" fill="#fff" stroke="#1b1f2a" stroke-width="3"/><text x="0" y="-26">B</text><rect x="18" y="-46" width="30" height="34" rx="6" fill="#fff" stroke="#1b1f2a" stroke-width="3"/><text x="33" y="-20">C</text></g>`,
    `<circle cx="-20" cy="-26" r="14" fill="#fff" stroke="#1b1f2a" stroke-width="3"/><circle cx="20" cy="-26" r="14" fill="#fff" stroke="#1b1f2a" stroke-width="3"/><circle cx="0" cy="-44" r="14" fill="#ffc93c" stroke="#1b1f2a" stroke-width="3"/>`,
    `<g transform="rotate(-10) translate(-24 -62)"><rect width="48" height="48" rx="10" fill="#fff" stroke="#1b1f2a" stroke-width="3.5"/><circle cx="13" cy="13" r="4.5" fill="#1b1f2a"/><circle cx="24" cy="24" r="4.5" fill="#1b1f2a"/><circle cx="35" cy="35" r="4.5" fill="#1b1f2a"/></g>`
  ];
  return `<ellipse cx="0" cy="30" rx="112" ry="30" fill="#0b3d5c" opacity=".5"/><ellipse class="ring" cx="0" cy="16" rx="104" ry="36" fill="#ffe2b0" stroke="#fff" stroke-width="4"/>
    <path d="M-80 16 Q-40 -64 0 -50 Q40 -64 80 16z" fill="${col}" stroke="#1b1f2a" stroke-width="3"/>${icons[i]}`;
}
const PORT = [[290, 260], [720, 520], [290, 800], [720, 1060]], PBOSS = [500, 1320];
const isPort = () => innerHeight > innerWidth * 1.15;
function showMap() {
  const port = isPort(), VB = port ? '0 0 1000 1500' : '0 0 1000 600', BP = port ? PBOSS : [860, 460], SC = port ? 1.35 : 1;
  const P = i => port ? PORT[i] : ISL[i].pos;
  const pts = ISL.map((_, i) => P(i)).concat([BP]);
  const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + (p[1] + 20)).join(' ');
  const isl = ISL.map((s, i) => {
    const open = unlocked(i), st = islandStars(i);
    return `<g class="isl ${open ? '' : 'lock'}" data-i="${i}" tabindex="0" role="button" aria-label="${s.name} ${s.topic} ${open ? `ได้ ${st} จาก 9 ดาว` : 'ยังล็อกอยู่'}" transform="translate(${P(i)[0]} ${P(i)[1]}) scale(${SC})">
      <g class="bob">${islandArt(i, open ? s.color : '#9aa3ad')}</g>
      <rect x="-96" y="56" width="192" height="58" rx="14" fill="#fff" stroke="#1b1f2a" stroke-width="3"/>
      <text x="0" y="80" text-anchor="middle" font-family="Mitr" font-size="20" font-weight="500" fill="#1b1f2a">${s.name}</text>
      <text x="0" y="104" text-anchor="middle" font-family="Mitr" font-size="16" fill="#5b6170">${open ? `ดาว ${st}/9` : 'ล็อกอยู่'}</text></g>`;
  }).join('');
  const bo = bossOpen();
  app.innerHTML = `<section class="scr">${hud(`${S.name ? esc(S.name) + ' · ' : ''}แผนที่เกาะแห่งโอกาส`, `<button class="ibtn" data-act="home">ตั้งค่า</button>`)}
  <div class="mapwrap"><svg viewBox="${VB}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="แผนที่เกาะ">
    <defs><pattern id="wv" width="80" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 q20 -10 40 0 t40 0" stroke="#16698f" stroke-width="3" fill="none"/></pattern></defs>
    <rect width="1000" height="1500" fill="url(#wv)" opacity=".6"/>
    <path d="${path}" stroke="#ffffff" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round" fill="none" opacity=".75"/>
    ${isl}
    <g class="isl ${bo ? '' : 'lock'}" data-i="boss" tabindex="0" role="button" aria-label="ภูเขาไฟบอส ${bo ? 'เปิดแล้ว' : 'ผ่านครบ 4 เกาะก่อน'}" transform="translate(${BP[0]} ${BP[1]}) scale(${SC})">
      <g class="bob"><ellipse cx="0" cy="30" rx="100" ry="26" fill="#0b3d5c" opacity=".5"/><ellipse class="ring" cx="0" cy="18" rx="94" ry="30" fill="#ffe2b0" stroke="#fff" stroke-width="4"/>
      <path d="M-70 18 L-22 -64 H22 L70 18z" fill="${bo ? '#6b3a2e' : '#9aa3ad'}" stroke="#1b1f2a" stroke-width="3"/><path d="M-22 -64 q22 18 44 0 l-8 22 q-14 -8 -28 0z" fill="${bo ? '#e63946' : '#c5ccd3'}"/></g>
      <rect x="-86" y="52" width="172" height="58" rx="14" fill="${bo ? '#e63946' : '#fff'}" stroke="#1b1f2a" stroke-width="3"/>
      <text x="0" y="76" text-anchor="middle" font-family="Mitr" font-size="20" font-weight="500" fill="${bo ? '#fff' : '#1b1f2a'}">ภูเขาไฟบอส</text>
      <text x="0" y="100" text-anchor="middle" font-family="Mitr" font-size="16" fill="${bo ? '#ffe3e5' : '#5b6170'}">${bo ? (S.boss ? `ดาว ${S.boss}/3` : 'ท้าบอสได้') : 'ผ่านครบ 4 เกาะก่อน'}</text></g>
  </svg></div></section>`;
  const go = el => {
    const i = el.dataset.i;
    if (i === 'boss') { if (bossOpen()) { sfx.tap(); showBoss(); } else { sfx.no(); toast('ผ่านครบ 4 เกาะก่อนนะ'); } return; }
    if (!unlocked(+i)) { sfx.no(); toast(`ผ่าน${ISL[+i - 1].name}ก่อน`); return; }
    sfx.tap(); showLesson(+i);
  };
  $$('.isl').forEach(el => { el.addEventListener('click', () => go(el)); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(el); } }); });
  $('[data-act=home]').onclick = () => { sfx.tap(); showHome(); };
}

/* ---------- lesson cards ---------- */
function showLesson(i) {
  const s = ISL[i];
  document.documentElement.style.setProperty('--uc', s.color);
  const cards = s.cards.map((c, k) => `<article class="lcard" aria-label="การ์ดที่ ${k + 1}">
      <span class="m" style="color:${s.color};font-size:18px">${esc(s.topic)} · การ์ด ${k + 1}/${s.cards.length}</span>
      <h2>${esc(c.h)}</h2>${c.big ? `<div class="big">${L(c.big)}</div>` : ''}<p>${L(c.p)}</p>${c.ex ? `<p class="ex"><b class="m">ตัวอย่าง</b> ${L(c.ex)}</p>` : ''}</article>`).join('');
  const acts = s.acts.map((a, k) => `<button class="btn ${S.done[key(i, k)] ? 'alt' : ''}" data-a="${k}">${k + 1}. ${esc(a.title)} ${S.done[key(i, k)] ? '★'.repeat(S.done[key(i, k)]) : ''}</button>`).join('');
  app.innerHTML = `<section class="scr">${hud(`<button class="ibtn" data-act="map" aria-label="กลับแผนที่">แผนที่</button> ${esc(s.name)}`)}
    <div class="deck" id="deck">${cards}
      <article class="lcard" style="justify-content:center"><h2>พร้อมลุยภารกิจแล้ว</h2><p>เลือกภารกิจ ทำได้ไม่ผิดเลยรับ 3 ดาว</p><div style="display:grid;gap:12px">${acts}</div></article></div>
    <div class="lfoot"><button class="ibtn" id="pv" aria-label="การ์ดก่อนหน้า">ก่อนหน้า</button><div class="pips" id="pips">${s.cards.map(() => '<i></i>').join('')}<i></i></div><button class="ibtn" id="nx" aria-label="การ์ดถัดไป">ถัดไป</button></div></section>`;
  const deck = $('#deck'), pips = $$('#pips i');
  const cur = () => Math.round(deck.scrollLeft / (deck.firstElementChild.offsetWidth + 24));
  const upd = () => pips.forEach((p, k) => p.classList.toggle('on', k === cur()));
  deck.addEventListener('scroll', upd, {passive: true}); upd();
  const goTo = k => { const c = deck.children[Math.max(0, Math.min(deck.children.length - 1, k))]; c.scrollIntoView({behavior: 'smooth', inline: 'center', block: 'nearest'}); sfx.tap(); };
  $('#pv').onclick = () => goTo(cur() - 1); $('#nx').onclick = () => goTo(cur() + 1);
  document.onkeydown = e => { if (!$('#deck')) return; if (e.key === 'ArrowRight') goTo(cur() + 1); if (e.key === 'ArrowLeft') goTo(cur() - 1); };
  $$('[data-a]').forEach(b => b.onclick = () => { sfx.tap(); play(i, +b.dataset.a); });
}

/* ---------- drag helper: pointer events for finger, S Pen and mouse ---------- */
function draggable(el, {onDrop, onTap, accept = '[data-drop]'}) {
  el.addEventListener('pointerdown', e => {
    if (e.button > 0 || el.disabled) return;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY; let g = null, hot = null;
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    const target = ev => { const t = document.elementFromPoint(ev.clientX, ev.clientY); return t && t.closest(accept); };
    const mv = ev => {
      if (!g && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
        const r = el.getBoundingClientRect(); g = el.cloneNode(true); g.classList.add('ghost'); g.classList.remove('sel');
        Object.assign(g.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0});
        g._ox = sx - r.left; g._oy = sy - r.top; document.body.appendChild(g); el.style.opacity = .35;
      }
      if (g) {
        g.style.left = ev.clientX - g._ox + 'px'; g.style.top = ev.clientY - g._oy + 'px';
        const t = target(ev); if (t !== hot) { hot && hot.classList.remove('hot'); hot = t; hot && hot.classList.add('hot'); }
      }
    };
    const end = (ev, cancel) => {
      el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', cc);
      hot && hot.classList.remove('hot'); el.style.opacity = '';
      if (g) { g.remove(); const t = !cancel && target(ev); if (t) onDrop(t); }
      else if (!cancel && onTap) onTap();
    };
    const up = ev => end(ev, false), cc = ev => end(ev, true);
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', cc);
  });
  el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && onTap) { e.preventDefault(); onTap(); } });
}

/* ---------- play frame ---------- */
function play(ii, ai) {
  const isl = ISL[ii], act = isl.acts[ai];
  document.documentElement.style.setProperty('--uc', isl.color);
  document.onkeydown = null; clearPad();
  const dots = isl.acts.map((_, k) => `<i class="${k === ai ? 'on' : S.done[key(ii, k)] ? 'done' : ''}"></i>`).join('');
  app.innerHTML = `<section class="scr">${hud(`<button class="ibtn" data-act="map" aria-label="กลับแผนที่">แผนที่</button> ${esc(isl.name)} · ${esc(act.title)}`, `<div class="dots" aria-label="ภารกิจที่ ${ai + 1} จาก ${isl.acts.length}">${dots}</div><button class="ibtn" data-act="pad" aria-label="เปิดกระดาษทด">กระดาษทด</button>`)}
    <div class="play"><aside class="prompt"><span class="round" id="rnd"></span><h2>${esc(act.title)}</h2><div class="q" id="q">${L(act.q)}</div><div class="hint" id="hint" hidden></div><div class="exp" id="exp" hidden></div></aside>
    <div class="stage" id="stage"></div></div>
    <div class="bar"><span class="msg" id="msg"></span><button class="btn alt" id="hintB">คำใบ้</button><span id="extra"></span></div></section>`;
  const ctx = {
    stage: $('#stage'), miss: 0, act,
    msg(t, good) { const m = $('#msg'); m.textContent = t; m.style.color = good === true ? '#9ff0c0' : good === false ? '#ffb3ba' : '#fff'; },
    round(t) { $('#rnd').textContent = t; },
    q(h) { $('#q').innerHTML = h; },
    exp(h) { const x = $('#exp'); if (!h) { x.hidden = true; return; } x.hidden = false; x.innerHTML = h; },
    hint(h) { const x = $('#hint'); x.innerHTML = L(h); },
    wrong(t) { ctx.miss++; sfx.no(); ctx.msg(t || 'ยังไม่ถูก ลองใหม่อีกครั้ง', false); },
    right(t) { sfx.ok(); ctx.msg(t || 'ถูกต้อง!', true); },
    extra(html) { $('#extra').innerHTML = html; return $('#extra'); },
    finish() { finish(ii, ai, ctx.miss); }
  };
  ctx.hint(act.hint || '');
  $('#hintB').onclick = () => { const h = $('#hint'); h.hidden = !h.hidden; sfx.tap(); };
  ENG[act.type](act, ctx);
}

function finish(ii, ai, miss) {
  const stars = miss === 0 ? 3 : miss <= 2 ? 2 : 1, k = key(ii, ai), first = !S.done[k];
  S.done[k] = Math.max(S.done[k] || 0, stars); const gained = stars * 10 + (first ? 10 : 0); S.xp += gained; save();
  const isl = ISL[ii], act = isl.acts[ai], all = islandDone(ii), next = ai + 1 < isl.acts.length ? ai + 1 : null;
  setTimeout(() => {
    app.innerHTML = `<section class="scr">${hud(`<button class="ibtn" data-act="map">แผนที่</button> ${esc(isl.name)}`)}<div class="result"><div class="rcard">
      <h2 style="font-size:34px">${stars === 3 ? 'สุดยอด!' : stars === 2 ? 'เก่งมาก!' : 'ผ่านแล้ว!'}</h2>
      <div class="stars">${[1, 2, 3].map(n => STAR(n <= stars)).join('')}</div>
      <p class="m" style="font-size:22px">+${gained} XP · ตอบผิด ${miss} ครั้ง</p>
      ${act.exp ? `<p style="font-size:19px;margin:0">${L(act.exp)}</p>` : ''}
      ${all ? `<p class="m" style="font-size:22px;color:${isl.color}">ผ่าน${esc(isl.name)}ครบทุกภารกิจแล้ว</p>` : ''}
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn alt" id="again">เล่นอีกครั้ง</button>${next !== null ? `<button class="btn go" id="next">ภารกิจต่อไป</button>` : `<button class="btn go" data-act="map">กลับแผนที่</button>`}</div>
    </div></div></section>`;
    $('#again').onclick = () => { sfx.tap(); play(ii, ai); };
    if (next !== null) $('#next').onclick = () => { sfx.tap(); play(ii, next); };
    sfx.win(); if (stars === 3 || all) confetti();
  }, 650);
}

/* ---------- engines ---------- */
const ENG = {};

/* fill: drag tiles into slots */
ENG.fill = (act, ctx) => {
  let r = 0;
  const run = () => {
    const R = act.rounds[r];
    ctx.round(`รอบ ${r + 1} จาก ${act.rounds.length}`); ctx.q(L(act.q) + `<div style="margin-top:10px;font:500 22px Mitr,sans-serif">${L(R.q)}</div>`); ctx.exp(''); ctx.msg('');
    const slotHtml = n => `<button class="slot" data-drop data-s="${n}" aria-label="ช่องที่ ${n + 1}"></button>`;
    const part = p => typeof p === 'number' ? slotHtml(p) : p.br ? '<span style="flex-basis:100%;height:0"></span>' : p.frac ? `<span class="frac">${slotHtml(p.frac[0])}<hr>${slotHtml(p.frac[1])}</span>` : `<span>${L(p)}</span>`;
    ctx.stage.innerHTML = `<div class="eq${R.pas ? ' pas' : ''}">${R.parts.map(part).join('')}</div><div class="tray" id="tray">${shuffle(R.tiles).map((t, k) => `<button class="tile" data-t="${k}" data-v="${esc(t)}">${L(t)}</button>`).join('')}</div>`;
    const slots = $$('.slot', ctx.stage), tiles = $$('.tile', ctx.stage), fill = {};
    let sel = null;
    const place = (tile, slot) => {
      const s = +slot.dataset.s;
      if (fill[s] !== undefined) unplace(slot);
      fill[s] = tile; tile.classList.add('used'); tile.classList.remove('sel'); slot.innerHTML = tile.innerHTML; slot.classList.add('full'); sel = null; sfx.pop();
      if (Object.keys(fill).length === slots.length) setTimeout(check, 250);
    };
    const unplace = slot => { const s = +slot.dataset.s, t = fill[s]; if (!t) return; t.classList.remove('used'); delete fill[s]; slot.innerHTML = ''; slot.classList.remove('full', 'ok', 'bad'); };
    const check = () => {
      const v = s => fill[s].dataset.v; let bad = [];
      if (R.val !== undefined) {
        const [a, b] = R.parts.find(p => p.frac).frac, x = +v(a), y = +v(b);
        if (!(y && Math.abs(x / y - R.val) < 1e-9)) bad = [a, b];
      } else {
        const grouped = new Set((R.any || []).flat());
        R.ans.forEach((ans, s) => { if (!grouped.has(s) && v(s) !== ans) bad.push(s); });
        (R.any || []).forEach(g => { const want = g.map(s => R.ans[s]).sort().join(), got = g.map(v).sort().join(); if (want !== got) bad.push(...g); });
      }
      if (bad.length) {
        ctx.wrong(bad.length === 1 ? 'มีช่องที่ยังไม่ถูก 1 ช่อง' : `มีช่องที่ยังไม่ถูก ${bad.length} ช่อง`);
        bad.forEach(s => slots[s].classList.add('bad'));
        setTimeout(() => bad.forEach(s => unplace(slots[s])), 650);
      } else {
        slots.forEach(s => s.classList.add('ok')); ctx.right(); ctx.exp(L(R.exp || ''));
        setTimeout(() => { r++; if (r < act.rounds.length) run(); else ctx.finish(); }, 1800);
      }
    };
    tiles.forEach(t => draggable(t, {onDrop: slot => place(t, slot), onTap: () => { tiles.forEach(x => x.classList.remove('sel')); sel = sel === t ? null : t; if (sel) { t.classList.add('sel'); sfx.tap(); } }}));
    slots.forEach(s => s.addEventListener('click', () => { if (sel) place(sel, s); else if (fill[+s.dataset.s]) { unplace(s); sfx.tap(); } }));
  };
  run();
};

/* match: draw lines between columns */
ENG.match = (act, ctx) => {
  const pairs = act.pairs.map((p, k) => ({l: p[0], r: p[1], k})), rights = shuffle(pairs);
  ctx.round(`จับคู่ ${pairs.length} คู่`);
  ctx.stage.innerHTML = `<div class="match" id="mt"><div class="mcol">${pairs.map(p => `<button class="mitem L" data-k="${p.k}">${L(p.l)}<span class="dot"></span></button>`).join('')}</div><div></div>
    <div class="mcol">${rights.map(p => `<button class="mitem R" data-drop data-k="${p.k}"><span class="dot"></span>${L(p.r)}</button>`).join('')}</div><svg class="lines" id="ln"></svg></div>`;
  const mt = $('#mt'), ln = $('#ln'), done = new Set();
  let sel = null, live = null;
  const ctr = (el, side) => { const a = mt.getBoundingClientRect(), d = el.querySelector('.dot').getBoundingClientRect(); return [d.left + d.width / 2 - a.left, d.top + d.height / 2 - a.top]; };
  const draw = () => {
    ln.innerHTML = [...done].map(k => { const a = ctr($(`.L[data-k="${k}"]`, mt)), b = ctr($(`.R[data-k="${k}"]`, mt)); return `<path d="M${a[0]} ${a[1]} C${(a[0] + b[0]) / 2} ${a[1]} ${(a[0] + b[0]) / 2} ${b[1]} ${b[0]} ${b[1]}" stroke="#1f9d55" stroke-width="6" fill="none" stroke-linecap="round"/>`; }).join('') + (live || '');
  };
  const ro = new ResizeObserver(draw); ro.observe(mt);
  const tryPair = (L1, R1) => {
    if (L1.dataset.k === R1.dataset.k) {
      done.add(L1.dataset.k); L1.classList.add('done'); R1.classList.add('done'); L1.disabled = true; R1.disabled = true; ctx.right(`ถูกต้อง! เหลืออีก ${pairs.length - done.size} คู่`); live = null; draw();
      if (done.size === pairs.length) { ctx.exp(L(act.exp)); setTimeout(() => ctx.finish(), 1200); }
    } else {
      const a = ctr(L1), b = ctr(R1); live = `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#e63946" stroke-width="6" stroke-dasharray="10 8" fill="none" stroke-linecap="round"/>`; draw();
      L1.classList.add('bad'); R1.classList.add('bad'); ctx.wrong('ยังไม่ใช่คู่กัน');
      setTimeout(() => { L1.classList.remove('bad'); R1.classList.remove('bad'); live = null; draw(); }, 600);
    }
  };
  $$('.mitem.L', mt).forEach(el => {
    el.addEventListener('pointerdown', e => {
      if (el.disabled) return; e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      const a = ctr(el); let moved = false, hot = null;
      const mv = ev => {
        const r = mt.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
        if (Math.hypot(x - a[0], y - a[1]) > 12) moved = true;
        if (!moved) return;
        live = `<path d="M${a[0]} ${a[1]} L${x} ${y}" stroke="#ffc93c" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="10" fill="#ffc93c"/>`; draw();
        const t = document.elementFromPoint(ev.clientX, ev.clientY), R1 = t && t.closest('.mitem.R');
        if (R1 !== hot) { hot && hot.classList.remove('sel'); hot = R1 && !R1.disabled ? R1 : null; hot && hot.classList.add('sel'); }
      };
      const up = ev => {
        el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        hot && hot.classList.remove('sel');
        if (moved) { live = null; if (hot) tryPair(el, hot); else draw(); }
        else { $$('.mitem.L', mt).forEach(x => x.classList.remove('sel')); sel = sel === el ? null : el; sel && el.classList.add('sel'); sfx.tap(); }
      };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  });
  $$('.mitem.R', mt).forEach(el => el.addEventListener('click', () => { if (sel && !el.disabled) { sel.classList.remove('sel'); const s = sel; sel = null; tryPair(s, el); } }));
};

/* bins: sort cards */
ENG.bins = (act, ctx) => {
  const cards = shuffle(act.cards.map((c, k) => ({t: c[0], b: c[1], why: c[2], k})));
  let left = cards.length, sel = null;
  ctx.round(`คัดแยก ${cards.length} ใบ`);
  ctx.stage.innerHTML = `<div class="cards">${cards.map(c => `<button class="scard" data-k="${c.k}">${esc(c.t)}</button>`).join('')}</div>
    <div class="bins">${act.bins.map((b, i) => `<div class="bin" data-drop data-b="${i}" role="button" tabindex="0"><h3>${esc(b)}</h3><div class="got"></div></div>`).join('')}</div>`;
  const put = (card, bin) => {
    const c = cards.find(x => x.k === +card.dataset.k), b = +bin.dataset.b;
    $$('.scard', ctx.stage).forEach(x => x.classList.remove('sel')); sel = null;
    if (c.b === b) { card.remove(); left--; $('.got', bin).insertAdjacentHTML('beforeend', `<span>${esc(c.t)}</span>`); ctx.right(`ถูกต้อง! ${c.why}`); if (!left) { ctx.exp(L(act.exp)); setTimeout(() => ctx.finish(), 1400); } }
    else { card.classList.add('bad'); card.style.animation = 'shake .4s'; setTimeout(() => card.style.animation = '', 420); ctx.wrong(`ยังไม่ใช่ ${c.why}`); }
  };
  $$('.scard', ctx.stage).forEach(card => draggable(card, {onDrop: bin => put(card, bin), onTap: () => { $$('.scard', ctx.stage).forEach(x => x.classList.remove('sel')); sel = sel === card ? null : card; if (sel) { card.classList.add('sel'); card.style.background = '#ffc93c'; sfx.tap(); } $$('.scard', ctx.stage).forEach(x => { if (x !== sel) x.style.background = ''; }); }}));
  $$('.bin', ctx.stage).forEach(bin => { const go = () => sel && put(sel, bin); bin.addEventListener('click', go); bin.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); });
};

/* outfit: collect pairs and grow a tree */
ENG.outfit = (act, ctx) => {
  const A = act.shirts, B = act.pants, goal = A.length * B.length, got = new Set();
  let pickA = null;
  ctx.round(`หาให้ครบ ${goal} ชุด`);
  ctx.stage.innerHTML = `<div class="cgame"><div class="cpanel"><h3>เสื้อ</h3><div class="pick">${A.map((s, i) => `<button class="av" data-a="${i}">${ANIMAL.shirt(s[1])}${esc(s[0])}</button>`).join('')}</div>
      <h3>กางเกง</h3><div class="pick">${B.map((p, j) => `<button class="av" data-b="${j}">${ANIMAL.pants(p[1])}${esc(p[0])}</button>`).join('')}</div>
      <div class="meter"><b id="mtr" style="width:0"></b></div><div class="found" id="fd"></div></div>
    <div class="cpanel"><h3>แผนภาพต้นไม้</h3><div class="treefig"><svg id="tr" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet"></svg></div></div></div>`;
  const tree = () => {
    let s = `<circle cx="30" cy="150" r="12" fill="#fff"/>`;
    A.forEach((a, i) => {
      const y = 50 + i * 100;
      s += `<path d="M42 150 C100 150 100 ${y} 150 ${y}" stroke="#cfe6f2" stroke-width="4" fill="none"/><g transform="translate(130 ${y - 22})">${ANIMAL.shirt(a[1]).replace('<svg', '<svg width="44" height="44"')}</g>`;
      B.forEach((b, j) => {
        const yy = y - 25 + j * 50, on = got.has(`${i}-${j}`);
        s += `<path d="M176 ${y} C230 ${y} 230 ${yy} 280 ${yy}" stroke="${on ? '#ffc93c' : 'rgba(255,255,255,.25)'}" stroke-width="${on ? 5 : 3}" fill="none"/>
          <circle cx="292" cy="${yy}" r="12" fill="${on ? '#ffc93c' : 'rgba(255,255,255,.15)'}" stroke="#fff" stroke-width="2"/>
          <text x="312" y="${yy + 6}" font-family="Mitr" font-size="17" fill="${on ? '#fff' : 'rgba(255,255,255,.4)'}">${esc(b[0])}</text>`;
      });
    });
    $('#tr').innerHTML = s;
  };
  tree();
  const btnA = $$('[data-a]', ctx.stage), btnB = $$('[data-b]', ctx.stage);
  btnA.forEach(b => b.onclick = () => { btnA.forEach(x => x.classList.remove('sel')); pickA = +b.dataset.a; b.classList.add('sel'); sfx.tap(); ctx.msg(`เลือกเสื้อสี${A[pickA][0]} แล้วแตะกางเกง`); });
  btnB.forEach(b => b.onclick = () => {
    if (pickA === null) { ctx.msg('แตะเสื้อก่อน แล้วค่อยแตะกางเกง'); sfx.tap(); return; }
    const j = +b.dataset.b, k = `${pickA}-${j}`;
    if (got.has(k)) { sfx.no(); ctx.msg(`ชุดเสื้อ${A[pickA][0]} + ${B[j][0]} มีแล้ว ลองชุดอื่น`, false); }
    else {
      got.add(k); sfx.ok(); $('#fd').insertAdjacentHTML('beforeend', `<span>เสื้อ${esc(A[pickA][0])} + ${esc(B[j][0])}</span>`);
      $('#mtr').style.width = got.size / goal * 100 + '%'; ctx.msg(`ได้ ${got.size} จาก ${goal} ชุด`, true); tree();
      if (got.size === goal) { ctx.exp(L(act.exp)); toast('ครบทุกชุด!'); setTimeout(() => ctx.finish(), 1500); }
    }
    btnA.forEach(x => x.classList.remove('sel')); pickA = null;
  });
};

/* seats: permutations by dragging animals into chairs */
ENG.seats = (act, ctx) => {
  const C = act.chars, n = C.length, goal = [...Array(n)].reduce((p, _, i) => p * (i + 1), 1), got = new Set(), seat = Array(n).fill(null);
  let sel = null;
  ctx.round(`หาให้ครบ ${goal} แบบ`);
  ctx.stage.innerHTML = `<div class="cgame"><div class="cpanel"><h3>ตัวละคร</h3><div class="pick" id="pk">${C.map((c, i) => `<button class="av" data-c="${i}">${ANIMAL[c[1]](c[2])}${esc(c[0])}</button>`).join('')}</div>
      <h3 style="margin-top:8px">เก้าอี้</h3><div class="seats">${C.map((_, s) => `<div class="seat" data-drop data-s="${s}" role="button" tabindex="0"><small>ที่ ${s + 1}</small></div>`).join('')}</div></div>
    <div class="cpanel"><h3>การเรียงที่พบ</h3><div class="meter"><b id="mtr" style="width:0"></b></div><div class="found" id="fd"></div></div></div>`;
  const avs = $$('[data-c]', ctx.stage), seats = $$('.seat', ctx.stage);
  const paint = () => {
    seats.forEach((el, s) => { const c = seat[s]; el.innerHTML = (c === null ? '' : `<div class="av" style="width:80px;height:92px;box-shadow:none">${ANIMAL[C[c][1]](C[c][2])}${esc(C[c][0])}</div>`) + `<small>ที่ ${s + 1}</small>`; });
    avs.forEach((a, i) => { a.style.opacity = seat.includes(i) ? .3 : 1; a.disabled = seat.includes(i); });
  };
  const sit = (c, s) => {
    const old = seat.indexOf(c); if (old > -1) seat[old] = null;
    seat[s] = c; sel = null; avs.forEach(x => x.classList.remove('sel')); sfx.pop(); paint();
    if (seat.every(x => x !== null)) setTimeout(record, 350);
  };
  const record = () => {
    const k = seat.join('-'), label = seat.map(c => C[c][0]).join(' · ');
    if (got.has(k)) { sfx.no(); ctx.msg(`${label} มีแล้ว ลองสลับใหม่`, false); }
    else {
      got.add(k); sfx.ok(); $('#fd').insertAdjacentHTML('beforeend', `<span>${esc(label)}</span>`);
      $('#mtr').style.width = got.size / goal * 100 + '%'; ctx.msg(`ได้ ${got.size} จาก ${goal} แบบ`, true);
      if (got.size === goal) { ctx.exp(L(act.exp)); toast('ครบทุกแบบ!'); setTimeout(() => ctx.finish(), 1500); }
    }
    setTimeout(() => { seat.fill(null); paint(); }, 500);
  };
  avs.forEach(a => draggable(a, {onDrop: s => sit(+a.dataset.c, +s.dataset.s), onTap: () => { avs.forEach(x => x.classList.remove('sel')); sel = sel === +a.dataset.c ? null : +a.dataset.c; if (sel !== null) { a.classList.add('sel'); sfx.tap(); } }}));
  seats.forEach((el, s) => { const go = () => { if (sel !== null) sit(sel, s); else if (seat[s] !== null) { seat[s] = null; paint(); sfx.tap(); } }; el.addEventListener('click', go); el.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); });
  paint();
};

/* team: combinations by tapping r friends */
ENG.team = (act, ctx) => {
  const K = act.kids, r = act.r, n = K.length;
  const nCr = (a, b) => { let x = 1; for (let i = 1; i <= b; i++) x = x * (a - b + i) / i; return Math.round(x); };
  const goal = nCr(n, r), got = new Set(); let pick = [];
  ctx.round(`หาให้ครบ ${goal} ทีม`);
  ctx.stage.innerHTML = `<div class="cgame"><div class="cpanel"><h3>เพื่อน ${n} คน เลือกทีมละ ${r} คน</h3><div class="pick">${K.map((k, i) => `<button class="av" data-k="${i}">${ANIMAL.kid(k[1])}${esc(k[0])}</button>`).join('')}</div>
      <p style="margin:6px 0 0;color:#cfe6f2;font-size:16px">ทีมที่สลับลำดับแล้วได้คนเดิม นับเป็นทีมเดียวกัน</p></div>
    <div class="cpanel"><h3>ทีมที่พบ</h3><div class="meter"><b id="mtr" style="width:0"></b></div><div class="found" id="fd"></div></div></div>`;
  const avs = $$('[data-k]', ctx.stage);
  avs.forEach(a => a.onclick = () => {
    const i = +a.dataset.k;
    if (pick.includes(i)) { pick = pick.filter(x => x !== i); a.classList.remove('sel'); sfx.tap(); return; }
    pick.push(i); a.classList.add('sel'); sfx.pop();
    if (pick.length === r) {
      const ks = [...pick].sort((x, y) => x - y).join('-'), label = pick.map(x => K[x][0]).join(' + ');
      if (got.has(ks)) { sfx.no(); ctx.msg(`ทีม ${label} มีแล้ว ลำดับไม่สำคัญ`, false); }
      else {
        got.add(ks); sfx.ok(); $('#fd').insertAdjacentHTML('beforeend', `<span>${esc([...pick].sort((x, y) => x - y).map(x => K[x][0]).join(' + '))}</span>`);
        $('#mtr').style.width = got.size / goal * 100 + '%'; ctx.msg(`ได้ ${got.size} จาก ${goal} ทีม`, true);
        if (got.size === goal) { ctx.exp(L(act.exp)); toast('ครบทุกทีม!'); setTimeout(() => ctx.finish(), 1500); }
      }
      setTimeout(() => { pick = []; avs.forEach(x => x.classList.remove('sel')); }, 350);
    }
  });
};

/* grid: tap the sample space */
ENG.grid = (act, ctx) => {
  let r = 0;
  const run = () => {
    const [name, test] = act.rounds[r], target = new Set();
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (test(a, b)) target.add(`${a},${b}`);
    ctx.round(`รอบ ${r + 1} จาก ${act.rounds.length}`); ctx.q(L(act.q) + `<div style="margin-top:10px;font:500 22px Mitr,sans-serif">${L('เหตุการณ์ $E$: ' + name)}</div>`); ctx.exp(''); ctx.msg('ลูกที่ 1 อยู่ทางซ้าย ลูกที่ 2 อยู่ด้านบน');
    let h = '<div class="dgrid"><span class="h"></span>' + [1, 2, 3, 4, 5, 6].map(b => `<span class="h">${b}</span>`).join('');
    for (let a = 1; a <= 6; a++) { h += `<span class="h">${a}</span>`; for (let b = 1; b <= 6; b++) h += `<button class="cell" data-c="${a},${b}" aria-label="ลูกที่ 1 ได้ ${a} ลูกที่ 2 ได้ ${b}">${a},${b}</button>`; }
    ctx.stage.innerHTML = h + '</div>';
    const sel = new Set();
    let painting = null;
    const cells = $$('.cell', ctx.stage);
    const setCell = (el, on) => { const c = el.dataset.c; if (on) sel.add(c); else sel.delete(c); el.classList.toggle('on', on); el.classList.remove('miss'); };
    cells.forEach(el => {
      el.addEventListener('pointerdown', e => { e.preventDefault(); painting = !sel.has(el.dataset.c); setCell(el, painting); sfx.tap(); });
      el.addEventListener('pointerenter', () => { if (painting !== null) setCell(el, painting); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCell(el, !sel.has(el.dataset.c)); } });
    });
    ctx.stage.addEventListener('pointerup', () => painting = null);
    ctx.stage.addEventListener('pointerleave', () => painting = null);
    const ex = ctx.extra(`<button class="btn go" id="chk">ตรวจ (${'0'})</button>`);
    const upd = () => { $('#chk').textContent = `ตรวจ (${sel.size} ช่อง)`; };
    ctx.stage.addEventListener('pointerup', upd); ctx.stage.addEventListener('pointermove', upd); ctx.stage.addEventListener('keyup', upd); upd();
    $('#chk').onclick = () => {
      const extra = [...sel].filter(c => !target.has(c)), missing = [...target].filter(c => !sel.has(c));
      if (!extra.length && !missing.length) {
        const g = gcd(target.size, 36);
        cells.forEach(el => { if (sel.has(el.dataset.c)) el.classList.add('ok'); });
        ctx.right(`ถูกต้อง! n(E) = ${target.size}`);
        ctx.exp(L(`$n(E)=${target.size}$ จาก $n(S)=36$ จึงได้ $P(E)=\\dfrac{${target.size}}{36}` + (g > 1 ? `=\\dfrac{${target.size / g}}{${36 / g}}$` : '$')));
        ex.innerHTML = '';
        setTimeout(() => { r++; if (r < act.rounds.length) run(); else ctx.finish(); }, 2200);
      } else {
        extra.forEach(c => { const el = cells.find(x => x.dataset.c === c); el.classList.add('miss'); });
        ctx.wrong(`${extra.length ? `เลือกเกิน ${extra.length} ช่อง (สีแดง)` : ''}${extra.length && missing.length ? ' และ' : ''}${missing.length ? `ยังขาดอีก ${missing.length} ช่อง` : ''}`);
      }
    };
  };
  run();
};

/* roll: predict then simulate */
ENG.roll = (act, ctx) => {
  const cnt = Array(13).fill(0); let total = 0, pred = null, phase = 0;
  ctx.round('ทายก่อน แล้วทอย');
  const faces = {1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]};
  const dieHtml = v => `<div class="die spin">${[...Array(9)].map((_, i) => `<i class="${faces[v].includes(i) ? 'v' : ''}"></i>`).join('')}</div>`;
  ctx.stage.innerHTML = `<div class="dicepair" id="dp">${dieHtml(3)}${dieHtml(4)}</div><div class="rolls" id="rb"></div>`;
  const bars = () => {
    const mx = Math.max(1, ...cnt);
    $('#rb').innerHTML = [...Array(11)].map((_, i) => { const s = i + 2; return `<div class="rbar ${pred === s ? 'pred' : ''}" data-s="${s}" role="button" tabindex="0"><span>${s}</span><i><b style="width:${cnt[s] / mx * 100}%"></b></i><span>${cnt[s]}</span></div>`; }).join('');
  };
  bars();
  $('#rb').addEventListener('click', e => { const b = e.target.closest('.rbar'); if (!b || phase) return; pred = +b.dataset.s; sfx.tap(); bars(); ctx.msg(`ทายว่าผลรวม ${pred} ออกบ่อยที่สุด`); $('#rl').disabled = false; });
  ctx.extra(`<button class="btn go" id="rl" disabled>ทอย 300 ครั้ง</button>`);
  $('#rl').onclick = () => {
    if (phase) return; phase = 1; $('#rl').disabled = true; let n = 0; const t0 = performance.now();
    const step = t => {
      const want = Math.min(300, Math.floor((t - t0) / 2400 * 300) + 1);
      let a = 1, b = 1;
      while (n < want) { a = 1 + Math.floor(Math.random() * 6); b = 1 + Math.floor(Math.random() * 6); cnt[a + b]++; n++; }
      if (n % 6 === 0 || n === 300) { $('#dp').innerHTML = dieHtml(a) + dieHtml(b); }
      bars();
      if (n < 300) requestAnimationFrame(step); else after();
    };
    requestAnimationFrame(step);
  };
  const after = () => {
    const top = cnt.indexOf(Math.max(...cnt));
    if (pred === 7) { sfx.ok(); ctx.msg(`ทายถูก! ผลรวม 7 ออก ${cnt[7]} ครั้ง`, true); }
    else { ctx.miss++; sfx.no(); ctx.msg(`ผลรวมที่ออกบ่อยที่สุดคือ ${top} (ตามทฤษฎีคือ 7)`, false); }
    setTimeout(quiz, 1400);
  };
  const quiz = () => {
    ctx.round('คำถามปิดท้าย'); ctx.q(L('จากตาราง 6 × 6 ความน่าจะเป็นที่ผลรวมเป็น 7 เท่ากับเท่าใด'));
    const opts = shuffle([['$\\frac16$', 1], ['$\\frac{7}{36}$', 0], ['$\\frac{1}{12}$', 0], ['$\\frac{1}{11}$', 0]]);
    ctx.extra('');
    ctx.stage.innerHTML = `<div class="mcq">${opts.map(([t, ok]) => `<button class="opt" data-ok="${ok}">${L(t.replace(/\\frac/g, '\\dfrac'))}</button>`).join('')}</div>`;
    $$('.opt', ctx.stage).forEach(b => b.onclick = () => {
      if (b.dataset.ok === '1') { b.classList.add('ok'); ctx.right(); ctx.exp(L(act.exp)); $$('.opt', ctx.stage).forEach(x => x.disabled = true); setTimeout(() => ctx.finish(), 1600); }
      else { b.classList.add('no'); b.disabled = true; ctx.wrong('ลองนับคู่ที่รวมได้ 7 ใหม่'); }
    });
  };
};

/* ---------- boss ---------- */
function showBoss() {
  document.documentElement.style.setProperty('--uc', '#e63946');
  document.onkeydown = null; clearPad();
  const Q = shuffle(BOSS).slice(0, 10).map(([q, o, c]) => { const opts = shuffle(o.map((t, i) => ({t, ok: i === c}))); return {q, opts}; });
  let i = 0, hearts = 3, combo = 0, score = 0, timer = null, tStart = 0;
  const LIMIT = 20000;
  app.innerHTML = `<section class="scr" style="background:#3a1416">${hud(`<button class="ibtn" data-act="map">แผนที่</button> ภูเขาไฟบอส`, `<div class="hearts" id="hs"></div><button class="ibtn" data-act="pad">กระดาษทด</button>`)}
    <div class="play" style="grid-template-columns:minmax(0,1fr)"><div class="stage" id="stage" style="background:#5a1e22"></div></div>
    <div class="bar"><span class="msg" id="msg"></span><span class="chipx" id="sc" style="background:#ffc93c;color:#1b1f2a">คะแนน 0</span></div></section>`;
  const st = $('#stage');
  const hs = () => { $('#hs').innerHTML = [0, 1, 2].map(k => HEART(k < hearts)).join(''); };
  const msg = (t, g) => { const m = $('#msg'); m.textContent = t; m.style.color = g ? '#9ff0c0' : '#ffb3ba'; };
  const next = () => {
    if (hearts <= 0 || i >= Q.length) return end();
    const q = Q[i];
    st.innerHTML = `<div class="timer"><b id="tb"></b></div><div class="round m" style="color:#ffd0d4">ข้อ ${i + 1} จาก ${Q.length}</div><div class="bq">${L(q.q)}</div><div class="mcq">${q.opts.map((o, k) => `<button class="opt" data-k="${k}">${L(o.t.replace(/\\frac/g, '\\dfrac'))}</button>`).join('')}</div>`;
    tStart = performance.now();
    const tick = t => { const p = 1 - (t - tStart) / LIMIT; const tb = $('#tb'); if (!tb) return; tb.style.transform = `scaleX(${Math.max(0, p)})`; tb.style.background = p < .3 ? '#e63946' : '#ffc93c'; if (p <= 0) answer(null); else timer = requestAnimationFrame(tick); };
    timer = requestAnimationFrame(tick);
    $$('.opt', st).forEach(b => b.onclick = () => answer(b));
  };
  const answer = b => {
    cancelAnimationFrame(timer); const q = Q[i];
    $$('.opt', st).forEach((x, k) => { x.disabled = true; if (q.opts[k].ok) x.classList.add('ok'); });
    if (b && q.opts[+b.dataset.k].ok) {
      combo++; const fast = Math.max(0, Math.round((LIMIT - (performance.now() - tStart)) / 1000)); const pts = 10 + fast + (combo > 1 ? combo * 5 : 0); score += pts;
      sfx.ok(); msg(`ถูก! +${pts}${combo > 1 ? ` คอมโบ x${combo}` : ''}`, true);
      if (combo > 1) st.insertAdjacentHTML('beforeend', `<div class="combo">คอมโบ x${combo}</div>`);
    } else { combo = 0; hearts--; hs(); sfx.no(); if (b) b.classList.add('no'); msg(b ? 'ผิด เสียหัวใจ 1 ดวง' : 'หมดเวลา เสียหัวใจ 1 ดวง', false); }
    $('#sc').textContent = `คะแนน ${score}`; i++;
    setTimeout(next, 1300);
  };
  const end = () => {
    const win = hearts > 0, stars = win ? hearts : 0;
    if (win) { S.boss = Math.max(S.boss || 0, stars); }
    S.xp += score; save();
    app.innerHTML = `<section class="scr">${hud(`<button class="ibtn" data-act="map">แผนที่</button> ภูเขาไฟบอส`)}<div class="result"><div class="rcard">
      <h2 style="font-size:34px">${win ? 'ปราบบอสสำเร็จ!' : 'บอสยังไม่ล้ม'}</h2><div class="stars">${[1, 2, 3].map(n => STAR(n <= stars)).join('')}</div>
      <p class="m" style="font-size:22px">คะแนน ${score} · หัวใจเหลือ ${Math.max(0, hearts)} ดวง</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn alt" id="again">ท้าบอสอีกครั้ง</button>${win ? '<button class="btn go" id="cert">รับใบประกาศ</button>' : '<button class="btn go" data-act="map">กลับไปทบทวน</button>'}</div></div></div></section>`;
    $('#again').onclick = () => { sfx.tap(); showBoss(); };
    if (win) { $('#cert').onclick = () => { sfx.tap(); showCert(); }; sfx.win(); confetti(); } else sfx.no();
  };
  hs(); next();
}

function showCert() {
  const d = new Date(), date = d.toLocaleDateString('th-TH', {year: 'numeric', month: 'long', day: 'numeric'});
  app.innerHTML = `<section class="scr">${hud(`<button class="ibtn" data-act="map">แผนที่</button> ใบประกาศ`)}<div class="result"><div class="rcard cert">
    <p class="m" style="font-size:20px;color:var(--soft);margin:0">ใบประกาศนักผจญภัย</p>
    <h2 style="font-size:44px">${esc(S.name || 'นักผจญภัย')}</h2>
    <p style="font-size:20px;margin:0">ผ่านครบทั้ง 4 เกาะและปราบภูเขาไฟบอส ในหน่วยหลักการนับเบื้องต้นและความน่าจะเป็น ชั้นมัธยมศึกษาปีที่ 4</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">${ISL.map((s, i) => `<div style="border:2px solid ${s.color};border-radius:12px;padding:6px"><b class="m">${esc(s.name)}</b><br>ดาว ${islandStars(i)}/9</div>`).join('')}<div style="border:2px solid #e63946;border-radius:12px;padding:6px"><b class="m">บอส</b><br>ดาว ${S.boss || 0}/3</div></div>
    <p class="m" style="font-size:20px;margin:0">รวม ${totalStars()} ดาว · เลเวล ${level()} · ${date}</p>
    <p style="font-size:15px;color:var(--soft);margin:0">แคปหน้าจอนี้ส่งครูได้เลย</p></div></div></section>`;
  confetti();
}

/* ---------- scratch pad for S Pen ---------- */
const pad = $('#pad'), pc = $('#padCanvas'), pctx = pc.getContext('2d');
let tool = 'pen', lastPen = 0, drawing = null, padSized = false;
const sizePad = () => {
  const dpr = devicePixelRatio || 1, snap = padSized ? pctx.getImageData(0, 0, pc.width, pc.height) : null;
  padSized = true; pc.width = innerWidth * dpr; pc.height = innerHeight * dpr; pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (snap) pctx.putImageData(snap, 0, 0);
};
function openPad() { pad.hidden = false; if (!padSized) sizePad(); sfx.tap(); }
function clearPad() { if (padSized) pctx.clearRect(0, 0, pc.width, pc.height); }
let lastPort = isPort();
addEventListener('resize', () => { if (padSized) sizePad(); const p = isPort(); if (p !== lastPort) { lastPort = p; if ($('.mapwrap')) showMap(); } });
pc.addEventListener('pointerdown', e => {
  if (e.pointerType === 'pen') lastPen = Date.now();
  else if (e.pointerType === 'touch' && Date.now() - lastPen < 3000) return; /* palm rejection while the S Pen is in use */
  e.preventDefault(); try { pc.setPointerCapture(e.pointerId); } catch (err) {}
  drawing = {id: e.pointerId, x: e.clientX, y: e.clientY};
});
pc.addEventListener('pointermove', e => {
  if (!drawing || e.pointerId !== drawing.id) return;
  let evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!evs.length) evs = [e];
  evs.forEach(ev => {
    const p = ev.pressure || .5;
    pctx.lineCap = 'round'; pctx.lineJoin = 'round';
    if (tool === 'er') { pctx.globalCompositeOperation = 'destination-out'; pctx.strokeStyle = '#000'; pctx.lineWidth = 34; }
    else if (tool === 'hl') { pctx.globalCompositeOperation = 'source-over'; pctx.strokeStyle = 'rgba(255,201,60,.35)'; pctx.lineWidth = 24; }
    else { pctx.globalCompositeOperation = 'source-over'; pctx.strokeStyle = '#1b1f2a'; pctx.lineWidth = 1.5 + p * 5; }
    pctx.beginPath(); pctx.moveTo(drawing.x, drawing.y); pctx.lineTo(ev.clientX, ev.clientY); pctx.stroke();
    drawing.x = ev.clientX; drawing.y = ev.clientY;
  });
});
['pointerup', 'pointercancel'].forEach(t => pc.addEventListener(t, () => drawing = null));
$$('.pbtn').forEach(b => b.onclick = () => {
  const t = b.dataset.tool;
  if (t === 'close') { pad.hidden = true; return; }
  if (t === 'clear') { clearPad(); return; }
  tool = t; $$('.pbtn').forEach(x => x.classList.toggle('on', x === b));
});

/* ---------- start ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
const start = () => (S.name ? showMap() : showHome());
if (window.katex) start(); else addEventListener('load', start);
})();
