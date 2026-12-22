(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tex = s => window.katex ? katex.renderToString(s, {throwOnError:false, strict:false}) : esc(s);
const L = s => String(s).split(/(\$[^$]+\$)/).map(p => p.length > 1 && p[0] === '$' && p.at(-1) === '$' ? tex(p.slice(1, -1)) : p).join('');
const CREDIT = 'จัดทำโดย Kru peng โรงเรียนวรคุณอุปถัมภ์ อำเภอเมืองจันทร์ จังหวัดศรีสะเกษ';

/* ---------- counting math ---------- */
const F = n => { let x = 1; for (let i = 2; i <= n; i++) x *= i; return x; };
const P = (n, r) => F(n) / F(n - r);
const C = (n, r) => Math.round(F(n) / (F(r) * F(n - r)));
const evalExpr = s => {
  s = String(s).replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  if (!/^[\d+\-*/().!,PCF^]*$/.test(s) || !s) return NaN;
  s = s.replace(/(\d+|\))!/g, (m, a) => a === ')' ? ')!' : `F(${a})`).replace(/\^/g, '**');
  if (s.includes('!')) return NaN;
  try { const v = Function('F', 'P', 'C', `return (${s})`)(F, P, C); return typeof v === 'number' ? v : NaN; } catch (e) { return NaN; }
};
/* ค่าที่นักเรียนพิมพ์แทนตัวแปร: จำนวนเต็ม ทศนิยม เศษส่วน √n หรือ π */
const subVal = raw => {
  const s = String(raw).trim().replace(/\s+/g, '').replace(/−/g, '-');
  const m = s.match(/^(-?)(?:(\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?|√(\d+(?:\.\d+)?)|(π))$/);
  if (!m) return null;
  const sg = m[1] ? -1 : 1;
  if (m[4]) return {x: sg * Math.sqrt(+m[4]), tex: `${m[1]}\\sqrt{${m[4]}}`};
  if (m[5]) return {x: sg * Math.PI, tex: `${m[1]}\\pi`};
  if (m[3]) return +m[3] === 0 ? null : {x: sg * m[2] / m[3], tex: `${m[1]}\\tfrac{${m[2]}}{${m[3]}}`};
  return {x: sg * +m[2], tex: s};
};
const frac = x => {
  if (Number.isInteger(x)) return String(x);
  for (let d = 2; d <= 20000; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-12) return `${n}/${d}`; }
  return String(+x.toFixed(6));
};
const fracTex = x => { const f = frac(x); return f.includes('/') ? `\\dfrac{${f.split('/')[0]}}{${f.split('/')[1]}}` : f; };

/* ---------- logic ---------- */
const lex = s => s.match(/<->|->|[pqr~&|()]/g);
const parse = s => {
  const t = lex(s); let i = 0;
  const atom = () => { const k = t[i++]; if (k === '~') return {o:'~', a:atom()}; if (k === '(') { const e = iff(); i++; return e; } return {o:'v', n:k}; };
  const bin = (next, op, right) => () => { let a = next(); while (t[i] === op) { i++; const b = right ? bin(next, op, right)() : next(); a = {o:op, a, b}; if (right) break; } return a; };
  const and = bin(atom, '&'), or = bin(and, '|'), imp = bin(or, '->', true), iff = bin(imp, '<->');
  return iff();
};
const ev = (n, v) => {
  switch (n.o) {
    case 'v': return v[n.n]; case '~': return !ev(n.a, v);
    case '&': return ev(n.a, v) && ev(n.b, v); case '|': return ev(n.a, v) || ev(n.b, v);
    case '->': return !ev(n.a, v) || ev(n.b, v); default: return ev(n.a, v) === ev(n.b, v);
  }
};
const OPS = {'&':'\\land', '|':'\\lor', '->':'\\to', '<->':'\\leftrightarrow'};
const ntex = (n, top) => {
  if (n.o === 'v') return n.n;
  if (n.o === '~') return '\\sim ' + ntex(n.a);
  const s = `${ntex(n.a)} ${OPS[n.o]} ${ntex(n.b)}`; return top ? s : `(${s})`;
};
const stex = s => s.replace(/<->/g, ' \\leftrightarrow ').replace(/->/g, ' \\to ').replace(/&/g, ' \\land ').replace(/\|/g, ' \\lor ').replace(/~/g, '\\sim ');
const TF = b => b ? 'T' : 'F';
const vars = s => [...new Set(s.match(/[pqr]/g))].sort();
const allAssign = vs => Array.from({length: 1 << vs.length}, (_, m) => Object.fromEntries(vs.map((x, k) => [x, !(m >> (vs.length - 1 - k) & 1)])));
const showV = a => Object.keys(a).sort().map(k => `${k}\\text{ เป็น }${TF(a[k])}`).join(',\\;');
const steps = (n, v, out = []) => { if (n.o === 'v') return out; if (n.a) steps(n.a, v, out); if (n.b) steps(n.b, v, out); out.push(`$${ntex(n, true)}$ เป็น <b>${TF(ev(n, v))}</b>`); return out; };

/* turn data items into a uniform question: {html, kind, check, answerHtml, sol[], hint, lv} */
const build = it => {
  const q = {lv: it.lv || 1, hint: it.h || '', sol: (it.s || []).map(L)};
  if (it.e !== undefined && it.v) { // logic value with given values
    const tree = parse(it.e), vs = vars(it.e), given = it.v, known = Object.keys(given);
    const res = allAssign(vs.filter(x => !known.includes(x))).map(a => ev(tree, Object.assign({}, a, given)));
    if (new Set(res).size > 1) console.warn('not determined', it.e);
    const val = res[0];
    q.html = L(`${it.q ? it.q + ' ' : ''}${known.length ? `ให้ $${showV(given)}$ ` : ''}จงหาค่าความจริงของ $${stex(it.e)}$`); q.kind = 'pick'; q.opts = ['T', 'F']; q.right = val ? 0 : 1; q.answerHtml = TF(val);
    if (!it.s && known.length === vs.length) q.sol = steps(tree, given).map(L);
  } else if (it.e !== undefined) { // find the values from a known result
    const tree = parse(it.e), vs = vars(it.e), sols = allAssign(vs).filter(a => ev(tree, a) === it.t);
    if (sols.length !== 1) console.warn('not unique', it.e, sols.length);
    const good = sols[0], cand = [good];
    for (const a of allAssign(vs)) { if (cand.length >= 4) break; if (!cand.some(c => vs.every(k => c[k] === a[k]))) cand.push(a); }
    const order = cand.map((a, k) => [a, k]).sort((x, y) => (x[1] * 7 + 3) % 5 - (y[1] * 7 + 3) % 5);
    q.html = L(`ถ้า $${stex(it.e)}$ มีค่าความจริงเป็น <b>${TF(it.t)}</b> จงหาค่าความจริงของ $${vs.join(',\\,')}$`);
    q.kind = 'pick'; q.opts = order.map(([a]) => `$${showV(a)}$`); q.right = order.findIndex(([, k]) => k === 0); q.answerHtml = L(`$${showV(good)}$`);
  } else if (it.sub) { // แทนค่าตัวแปรเองแล้วบอกค่าความจริง
    q.html = L(it.q); q.kind = 'sub'; q.v = it.sub; q.tpl = it.tpl; q.vals = it.vals || null;
    q.f = it.f ? Function('x', `return (${it.f})`) : null;
    q.answerHtml = L(it.a || '');
  } else if (it.o) { q.html = L(it.q); q.kind = 'pick'; q.opts = it.o; q.right = it.c; q.answerHtml = L(it.o[it.c]); }
  else if (it.t !== undefined) { q.html = L(it.q); q.kind = 'pick'; q.opts = ['T', 'F']; q.right = it.t ? 0 : 1; q.answerHtml = TF(it.t); }
  else {
    const val = evalExpr(it.a); if (isNaN(val)) console.warn('bad answer', it.a);
    q.html = L(it.q); q.kind = 'num'; q.val = val;
    q.answerHtml = L(`$${fracTex(val)}$` + (/[PCF!]/.test(it.a) ? ` &nbsp;(จาก ${esc(it.a)})` : ''));
  }
  return q;
};

/* ---------- progress ---------- */
const KEY = 'm4-guide-v1';
let SV = {}; try { SV = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const mark = (tid, i) => { (SV[tid] = SV[tid] || {})[i] = 1; try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) {} };
const doneN = t => Object.keys(SV[t.id] || {}).length;

/* ---------- views ---------- */
const D = window.GD, app = $('#app');
const topicsOf = u => D.topics.filter(t => t.u === u);
const bar = extra => `<div class="gbar"><a class="main" href="../index.html">หน้าแรกเว็บไซต์</a><a href="#">หน้าแรกใบความรู้</a>${extra || ''}</div>`;
const foot = `<p class="credit">${CREDIT}</p>`;
const pct = t => Math.round(doneN(t) / t.qs.length * 100);

function home() {
  document.body.dataset.u = '0';
  app.innerHTML = `${bar()}<h1 class="gh">ใบความรู้และแบบฝึก</h1><p class="gsub">เลือกหน่วย อ่านแนวทาง ดูตัวอย่างทีละขั้น แล้วลองทำแบบฝึกที่ตรวจคำตอบให้ทันที</p>
  <div class="cards">${Object.entries(D.units).map(([k, u]) => { const ts = topicsOf(k), all = ts.reduce((s, t) => s + t.qs.length, 0), d = ts.reduce((s, t) => s + doneN(t), 0);
    return `<a class="gcard" href="#${k}"><span class="n">${esc(u.term)}</span><h3>${esc(u.name)}</h3><p>${ts.length} หัวข้อ · แบบฝึก ${all} ข้อ</p><div class="pbar"><b style="width:${Math.round(d / all * 100)}%"></b></div></a>`; }).join('')}</div>${foot}`;
}
function unit(k) {
  const u = D.units[k]; document.body.dataset.u = u.du;
  app.innerHTML = `${bar(`<a href="#${k}">หน้าแรกบทเรียน</a><a href="${u.page}">บทเรียนออนไลน์</a>${k !== 'logic' ? '<a href="../game/">เกมเกาะแห่งโอกาส</a>' : ''}`)}
  <h1 class="gh">${esc(u.name)}</h1><p class="gsub">${esc(u.term)} · เรียงจากง่ายไปยาก ทำตามลำดับได้เลย</p>
  <div class="cards">${topicsOf(k).map((t, i) => `<a class="gcard" href="#${k}/${i + 1}"><span class="n">หัวข้อที่ ${i + 1}</span><h3>${esc(t.t)}</h3><p>${L(t.tag)}</p><div class="pbar"><b style="width:${pct(t)}%"></b></div></a>`).join('')}</div>${foot}`;
}
function topic(k, i) {
  const u = D.units[k], ts = topicsOf(k), t = ts[i - 1]; if (!t) return unit(k);
  document.body.dataset.u = u.du;
  const Q = t.qs.map(build);
  const nav = `<a href="#${k}">หน้าแรกบทเรียน</a>${i > 1 ? `<a href="#${k}/${i - 1}">ก่อนหน้า</a>` : ''}${i < ts.length ? `<a href="#${k}/${i + 1}">ถัดไป</a>` : ''}<span class="sp"></span><button id="prn">พิมพ์ใบงาน</button>`;
  app.innerHTML = `${bar(nav)}<p class="gsub" style="margin:0">${esc(u.name)} · หัวข้อที่ ${i}</p><h1 class="gh">${esc(t.t)}</h1>
  <section class="sec"><h2><i>1</i>แนวทาง</h2><div class="idea">${t.idea.map(p => p.startsWith('<t') ? L(p) : `<p>${L(p)}</p>`).join('')}</div></section>
  <section class="sec noprint"><h2><i>2</i>ผังคิด</h2><div class="flow">${t.flow.map((f, n) => `${n ? '<span>→</span>' : ''}<div><b>ขั้นที่ ${n + 1}</b>${L(f)}</div>`).join('')}</div></section>
  <section class="sec noprint"><h2><i>3</i>กับดักที่พบบ่อย</h2><ul class="traps">${t.traps.map(x => `<li>${L(x)}</li>`).join('')}</ul></section>
  <section class="sec noprint"><h2><i>4</i>ตัวอย่าง</h2>${t.ex.map((e, n) => `<div class="exb"><div><b class="m">ตัวอย่าง ${n + 1}</b> ${L(e.q)}</div>${e.s.map(s => `<div class="st">${L(s)}</div>`).join('')}<div class="ans" style="margin-top:8px"><button class="go" data-more>ดูขั้นต่อไป</button></div></div>`).join('')}</section>
  <section class="sec"><h2><i>5</i>แบบฝึก</h2><div class="lv" id="lv"><button aria-pressed="true" data-l="0">ทั้งหมด</button><button aria-pressed="false" data-l="1">พื้นฐาน</button><button aria-pressed="false" data-l="2">กลาง</button><button aria-pressed="false" data-l="3">ท้าทาย</button></div>
  <div id="qs">${Q.map((q, n) => qHtml(q, n, t)).join('')}</div><div class="score" id="sc"></div></section>${foot}`;
  $$('[data-more]').forEach(b => b.onclick = () => { const st = [...b.closest('.exb').querySelectorAll('.st:not(.on)')]; if (st[0]) st[0].classList.add('on'); if (st.length <= 1) { b.textContent = 'ครบทุกขั้นแล้ว'; b.disabled = true; } });
  $$('#lv button').forEach(b => b.onclick = () => { $$('#lv button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.qi').forEach(x => x.hidden = b.dataset.l !== '0' && x.dataset.l !== b.dataset.l); });
  $('#prn').onclick = () => print();
  const score = () => { $('#sc').textContent = `ทำถูกแล้ว ${doneN(t)} / ${Q.length} ข้อ`; };
  score();
  $$('.qi').forEach(box => {
    const n = +box.dataset.i, q = Q[n], fb = box.querySelector('.fb'); let tries = 0;
    const good = () => { box.classList.add('ok'); fb.className = 'fb good'; fb.textContent = 'ถูกต้อง!'; box.querySelector('.sol').classList.add('on'); mark(t.id, n); score(); };
    const bad = () => { tries++; fb.className = 'fb bad'; fb.innerHTML = tries === 1 && q.hint ? 'ยังไม่ถูก คำใบ้: ' + L(q.hint) : tries === 1 ? 'ยังไม่ถูก ลองอีกครั้ง' : 'ยังไม่ถูก กด “ดูเฉลย” ได้'; };
    if (q.kind === 'num') {
      const inp = box.querySelector('input'), chk = () => { const x = evalExpr(inp.value); if (isNaN(x)) { fb.className = 'fb bad'; fb.textContent = 'พิมพ์เป็นตัวเลข เศษส่วน เช่น 3/8 หรือทศนิยม'; return; } Math.abs(x - q.val) < 1e-9 * Math.max(1, Math.abs(q.val)) ? good() : bad(); };
      box.querySelector('.go').onclick = chk; inp.onkeydown = e => { if (e.key === 'Enter') chk(); };
    } else if (q.kind === 'sub') {
      let pv = -1;
      box.querySelectorAll('.val').forEach((b, k) => b.onclick = () => { pv = k; box.querySelectorAll('.val').forEach((x, j) => x.setAttribute('aria-pressed', j === k)); });
      box.querySelectorAll('.tf').forEach(b => b.onclick = () => {
        let truth, put;
        if (q.vals) {
          if (pv < 0) { fb.className = 'fb bad'; fb.textContent = `เลือกค่าที่จะแทน ${q.v} ก่อน`; return; }
          [put, truth] = q.vals[pv];
        } else {
          const r = subVal(box.querySelector('input').value);
          if (!r) { fb.className = 'fb bad'; fb.textContent = `พิมพ์ค่าของ ${q.v} เป็นตัวเลข เช่น 2, -3, 1/2, √2 หรือ π`; return; }
          truth = !!q.f(r.x); put = r.tex;
        }
        const prop = L(q.tpl.split('#').join(put)), said = b.dataset.t === '1';
        box.querySelectorAll('.tf').forEach(x => { x.classList.toggle('right', false); x.classList.toggle('wrong', false); });
        if (said === truth) { b.classList.add('right'); good(); fb.innerHTML = `ถูกต้อง! แทน ${esc(q.v)} แล้วได้ประพจน์ “${prop}” ซึ่งเป็น<b>${truth ? 'จริง' : 'เท็จ'}</b> · ลองแทนค่าอื่นให้ได้ค่าความจริงตรงข้ามดูด้วย`; }
        else { b.classList.add('wrong'); tries++; fb.className = 'fb bad'; fb.innerHTML = `ยังไม่ถูก ลองคิดใหม่: “${prop}” เป็นจริงหรือเท็จ`; }
      });
    } else box.querySelectorAll('.pick').forEach((b, k) => b.onclick = () => { if (k === q.right) { b.classList.add('right'); good(); } else { b.classList.add('wrong'); bad(); } });
    box.querySelector('.show').onclick = () => box.querySelector('.sol').classList.toggle('on');
  });
}
const LV = ['', 'พื้นฐาน', 'กลาง', 'ท้าทาย'];
const qHtml = (q, n, t) => `<div class="qi ${SV[t.id] && SV[t.id][n] ? 'ok' : ''}" data-i="${n}" data-l="${q.lv}"><div class="qt">${q.html.startsWith('<b>ข้อ ') ? '' : `<span class="qn">ข้อ ${n + 1}</span>`}${q.html}<span class="tag l${q.lv}">${LV[q.lv]}</span></div>
  <div class="ans">${q.kind === 'sub' ? (q.vals ? `<span class="subl">แทน ${esc(q.v)} ด้วย</span>${q.vals.map(v => `<button class="val" aria-pressed="false">${/[ก-๙]/.test(v[0]) ? esc(v[0]) : L('$' + v[0] + '$')}</button>`).join('')}` :
    `<label class="subl">${esc(q.v)} =<input inputmode="text" autocomplete="off" aria-label="ค่าของ ${esc(q.v)} ข้อ ${n + 1}" placeholder="ค่าที่แทน"></label>`) + '<span class="subl">ได้ประพจน์ที่เป็น</span><button class="tf" data-t="1"><b>T</b>&nbsp;จริง</button><button class="tf" data-t="0"><b>F</b>&nbsp;เท็จ</button>' : q.kind === 'num' ? `<input inputmode="decimal" autocomplete="off" aria-label="คำตอบข้อ ${n + 1}" placeholder="คำตอบ"><button class="go">ตรวจ</button>` : q.opts.map(o => `<button class="pick">${o === 'T' || o === 'F' ? `<b>${o}</b>&nbsp;${o === 'T' ? 'จริง' : 'เท็จ'}` : L(o)}</button>`).join('')}<button class="show">ดูเฉลย</button></div>
  <div class="fb" aria-live="polite"></div><div class="sol"><b>คำตอบ</b> ${q.answerHtml}${q.sol.length ? '<br>' + q.sol.join('<br>') : ''}</div></div>`;

const route = () => {
  const h = decodeURIComponent(location.hash.slice(1)), [k, i] = h.split('/');
  if (D.units[k]) i ? topic(k, +i) : unit(k); else home();
  let hb = $('.homebar'); if (!hb) { hb = document.createElement('div'); hb.className = 'homebar'; hb.style.cssText = 'left:16px;right:auto'; document.body.appendChild(hb); }
  hb.innerHTML = `<a href="../index.html">หน้าแรกเว็บไซต์</a><a href="#${D.units[k] ? k : ''}">หน้าแรกบทเรียน</a>`;
  scrollTo({top: 0, behavior: 'instant'});
};
addEventListener('hashchange', route);
route();
window.GT = {build, evalExpr, frac};
})();
