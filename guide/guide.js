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

/* ---------- typed answers (workbook items: k = [[label, expected], ...]) ---------- */
const SUP = {'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-'};
const nrm = s => {
  s = String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')')
    .replace(/[−–—‐‑]/g, '-').replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '').replace(/\*\*/g, '^')
    .replace(/sqrt/gi, '√').replace(/cbrt/gi, '∛').replace(/infinity|inf/gi, '∞').replace(/<=/g, '≤').replace(/>=/g, '≥')
    .replace(/[øØ]/g, '∅').replace(/([\])])[uU](?=[\[(])/g, '$1∪').replace(/^\+/, '');
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  return s === '{}' || s === 'เซตว่าง' ? '∅' : s;
};
const splitTop = (s, sep = ',') => { const out = []; let d = 0, cur = ''; for (const c of s) { if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; if (d === 0 && c === sep) { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out.filter(x => x !== ''); };
/* small expression parser -> function of variables (numbers, a-z, + - * / ^, ( ), |x|, √ ∛, !, root(n,x), abs, P(n,r), C(n,r), implicit ×) */
const compile = src => {
  const t = src.match(/\d+\.?\d*|\.\d+|root|abs|[PCF](?=\()|[a-zπ]|[-+*/^()|√∛!,]/g);
  if (!t || t.join('') !== src) return null;
  let i = 0, absD = 0; const peek = () => t[i], eat = x => t[i] === x ? (i++, true) : false;
  const fact = n => Number.isInteger(n) && n >= 0 && n < 171 ? F(n) : NaN;
  const starts = k => k !== undefined && (/^[\d.a-zπ√∛(]/.test(k) || ['root', 'abs', 'P', 'C', 'F'].includes(k) || (k === '|' && absD === 0));
  const expr = () => { let a = term(); for (;;) { if (eat('+')) { const x = a, y = term(); a = v => x(v) + y(v); } else if (eat('-')) { const x = a, y = term(); a = v => x(v) - y(v); } else return a; } };
  const term = () => { let a = unary(); for (;;) { if (eat('*')) { const x = a, y = unary(); a = v => x(v) * y(v); } else if (eat('/')) { const x = a, y = unary(); a = v => x(v) / y(v); } else if (starts(peek())) { const x = a, y = power(); a = v => x(v) * y(v); } else return a; } };
  const unary = () => { if (eat('-')) { const x = unary(); return v => -x(v); } if (eat('+')) return unary(); return power(); };
  const power = () => { const b = post(); if (eat('^')) { const e = unary(); return v => { const x = b(v), y = e(v); if (x < 0 && !Number.isInteger(y)) { const q = Math.round(1 / y); return Math.abs(1 / y - q) < 1e-9 && q % 2 ? -Math.pow(-x, y) : NaN; } return Math.pow(x, y); }; } return b; };
  const post = () => { let a = prim(); while (eat('!')) { const x = a; a = v => fact(x(v)); } return a; };
  const args = () => { if (!eat('(')) throw 0; const a = [expr()]; while (eat(',')) a.push(expr()); if (!eat(')')) throw 0; return a; };
  const prim = () => {
    const k = t[i++];
    if (k === undefined) throw 0;
    if (/^[\d.]/.test(k)) { const n = +k; return () => n; }
    if (k === 'π') return () => Math.PI;
    if (/^[a-z]$/.test(k)) return v => v[k];
    if (k === '(') { const e = expr(); if (!eat(')')) throw 0; return e; }
    if (k === '|') { absD++; const e = expr(); absD--; if (!eat('|')) throw 0; return v => Math.abs(e(v)); }
    if (k === '√') { const e = post(); return v => Math.sqrt(e(v)); }
    if (k === '∛') { const e = post(); return v => Math.cbrt(e(v)); }
    const a = args();
    if (k === 'root' && a.length === 2) return v => { const n = a[0](v), x = a[1](v); return x < 0 && n % 2 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n); };
    if (k === 'abs' && a.length === 1) return v => Math.abs(a[0](v));
    if (k === 'F' && a.length === 1) return v => fact(a[0](v));
    if ((k === 'P' || k === 'C') && a.length === 2) return v => { const n = a[0](v), r = a[1](v); return Number.isInteger(n) && Number.isInteger(r) && r >= 0 && r <= n ? (k === 'P' ? P(n, r) : C(n, r)) : NaN; };
    throw 0;
  };
  try { const f = expr(); if (i !== t.length) return null; return {f, vars: [...new Set(t.filter(x => /^[a-z]$/.test(x)))]}; } catch (e) { return null; }
};
const PTS = [1.37, 2.71, 0.53, -0.81, 3.3, -1.9, 0.29];
const sameVal = (x, y) => {
  const A = compile(x), B = compile(y); if (!A || !B) return false;
  const vs = [...new Set([...A.vars, ...B.vars])];
  const dp = (y.match(/^-?\d+\.(\d+)$/) || [])[1];
  let ok = 0;
  for (let p = 0; p < (vs.length ? PTS.length : 1); p++) {
    const v = Object.fromEntries(vs.map((k, j) => [k, PTS[(p + 2 * j) % PTS.length] + 0.11 * j]));
    const b = B.f(v); if (!isFinite(b)) continue;
    const a = A.f(v); if (!isFinite(a)) return false;
    const tol = dp && !vs.length ? 0.5 * 10 ** -dp.length + 1e-9 : 1e-7 * Math.max(1, Math.abs(b));
    if (Math.abs(a - b) > tol) return false; ok++;
  }
  return ok > 0;
};
const LBL = /^(?:[a-z]|[pn]\([a-z]′?\)|[dr]_[^=]{1,8}|\(?[fgh](?:[∘/\-+·][fgh])?\)?(?:\^\(?-1\)?)?\([^()]{1,4}\))=/i;
const el = (x, y) => {
  x = x.replace(LBL, ''); y = y.replace(LBL, '');
  if (x === y || x.toLowerCase() === y.toLowerCase()) return true;
  if (/[<>≤≥]/.test(y)) { const a = x.split(/([<>≤≥])/), b = y.split(/([<>≤≥])/); return a.length === b.length && b.every((p, k) => k % 2 ? p === a[k] : el(a[k], p)); }
  const u = splitTop(y, '∪'); if (u.length > 1) { const w = splitTop(x, '∪'); return w.length === u.length && u.every((p, k) => el(w[k], p)); }
  const e = splitTop(y, '='); if (e.length === 2) { const w = splitTop(x, '='); return w.length === 2 && el(w[0], e[0]) && el(w[1], e[1]); }
  if (/^[(\[].*[)\]]$/.test(y) && splitTop(y.slice(1, -1)).length > 1) {
    if (x[0] !== y[0] || x.at(-1) !== y.at(-1)) return false;
    const a = splitTop(x.slice(1, -1)), b = splitTop(y.slice(1, -1)); return a.length === b.length && b.every((p, k) => el(a[k], p));
  }
  if (/^\{.*\}$/.test(y) && /^\{.*\}$/.test(x)) return listEq(x.slice(1, -1), y.slice(1, -1));
  const sy = y.match(/^([^{}]+)\{(.*)\}$/), sx = x.match(/^([^{}]+)\{(.*)\}$/); // R-{a,b}
  if (sy) return !!sx && sx[1].toLowerCase() === sy[1].toLowerCase() && listEq(sx[2], sy[2]);
  return sameVal(x, y);
};
const listEq = (x, y, ord) => {
  const a = splitTop(x), b = splitTop(y); if (a.length !== b.length) return false;
  if (ord) return b.every((p, k) => el(a[k], p));
  const used = []; return b.every(p => { const k = a.findIndex((q, j) => !used[j] && el(q, p)); if (k < 0) return false; used[k] = 1; return true; });
};
/* simplest form (exponent unit): no radical/power left when the answer has none, and no radicand the answer does not use */
const rads = s => [...nrm(s).matchAll(/√\(?(\d+)|∛\(?(\d+)|root\(\d+,(\d+)/g)].map(m => m[1] || m[2] || m[3]);
const formOK = (inp, exp) => {
  const hard = s => /[√∛^!]|root/.test(nrm(s)); if (!hard(exp) && hard(inp)) return false;
  const e = new Set(rads(exp)); return rads(inp).every(r => e.has(r));
};
const cmpAns = (inp, exp, ord) => {
  let a = nrm(inp), b = nrm(exp); if (!a) return false;
  if (a === b) return true;
  a = a.replace(LBL, ''); b = b.replace(LBL, '');
  const wrapped = s => { if (s[0] !== '{' || s.at(-1) !== '}') return false; let d = 0; for (let k = 0; k < s.length; k++) { d += s[k] === '{'; d -= s[k] === '}'; if (d === 0 && k < s.length - 1) return false; } return true; };
  if (wrapped(b)) { b = b.slice(1, -1); if (wrapped(a)) a = a.slice(1, -1); if (a === '∅') a = ''; if (!b) return !a; }
  return listEq(a, b, ord);
};

/* turn data items into a uniform question: {html, kind, check, answerHtml, sol[], hint, lv} */
const build = it => {
  const q = build0(it); if (it.g) q.html = `<span class="qg">${L(it.g)}</span>` + q.html; return q;
};
const build0 = it => {
  const q = {lv: it.lv || 1, hint: it.h || '', sol: (it.s || []).map(L)};
  if (it.k) { q.html = L(it.q); q.kind = 'in'; q.parts = it.k; q.ord = it.ord; q.kp = it.kp; q.sf = it.sf; q.answerHtml = L(it.d); return q; }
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
  <div class="cards">${Object.entries(D.units).filter(([k]) => topicsOf(k).length).map(([k, u]) => { const ts = topicsOf(k), all = ts.reduce((s, t) => s + t.qs.length, 0), d = ts.reduce((s, t) => s + doneN(t), 0);
    return `<a class="gcard" href="#${k}"><span class="n">${esc(u.term)}</span><h3>${esc(u.name)}</h3><p>${ts.length} หัวข้อ · แบบฝึก ${all} ข้อ</p><div class="pbar"><b style="width:${Math.round(d / all * 100)}%"></b></div></a>`; }).join('')}</div>${foot}`;
}
function unit(k) {
  const u = D.units[k]; document.body.dataset.u = u.du;
  const ts = topicsOf(k), card = (t, i) => `<a class="gcard" href="#${k}/${i + 1}"><span class="n">${t.wb ? 'แบบฝึกทักษะ ' : ''}หัวข้อที่ ${t.wb ? t.id.replace(/\D/g, '') : i + 1}</span><h3>${esc(t.t)}</h3><p>${L(t.tag)}</p><div class="pbar"><b style="width:${pct(t)}%"></b></div></a>`;
  const lesson = ts.filter(t => !t.wb), wb = ts.filter(t => t.wb);
  app.innerHTML = `${bar(`<a href="#${k}">หน้าแรกบทเรียน</a>${u.page ? `<a href="${u.page}">บทเรียนออนไลน์</a>` : ''}${u.game ? '<a href="../game/">เกมเกาะแห่งโอกาส</a>' : ''}`)}
  <h1 class="gh">${esc(u.name)}</h1><p class="gsub">${esc(u.term)} · เรียงจากง่ายไปยาก ทำตามลำดับได้เลย</p>
  ${lesson.length ? `<div class="cards">${lesson.map(t => card(t, ts.indexOf(t))).join('')}</div>` : ''}
  ${wb.length ? `<h2 class="wbh">แบบฝึกทักษะ (ชุดเดียวกับเอกสาร PDF)</h2><p class="gsub">ทำออนไลน์ ตรวจคำตอบทันที${u.pdf ? ` หรือดาวน์โหลดไปทำบนกระดาษ: <span class="pdfs"><a href="../downloads/${u.pdf}-workbook-student.pdf" download>แบบฝึก PDF ฉบับนักเรียน</a><a href="../downloads/${u.pdf}-workbook-key.pdf" download>ฉบับเฉลย</a></span>` : ''}</p>
  <div class="cards">${wb.map(t => card(t, ts.indexOf(t))).join('')}</div>` : ''}${foot}`;
}
function topic(k, i) {
  const u = D.units[k], ts = topicsOf(k), t = ts[i - 1]; if (!t) return unit(k);
  document.body.dataset.u = u.du;
  const Q = t.qs.map(build);
  const nav = `<a href="#${k}">หน้าแรกบทเรียน</a>${i > 1 ? `<a href="#${k}/${i - 1}">ก่อนหน้า</a>` : ''}${i < ts.length ? `<a href="#${k}/${i + 1}">ถัดไป</a>` : ''}<span class="sp"></span><button id="prn">พิมพ์ใบงาน</button>`;
  let sn = 0; const sec = (title, body, np) => body ? `<section class="sec${np ? ' noprint' : ''}"><h2><i>${++sn}</i>${title}</h2>${body}</section>` : '';
  app.innerHTML = `${bar(nav)}<p class="gsub" style="margin:0">${esc(u.name)} · ${t.wb ? 'แบบฝึกทักษะ ' : ''}หัวข้อที่ ${t.wb ? t.id.replace(/\D/g, '') : i}</p><h1 class="gh">${esc(t.t)}</h1>
  ${sec(t.wb ? 'สรุปสาระ' : 'แนวทาง', `<div class="idea">${t.goal ? `<p class="goal"><b>จุดประสงค์</b> ${L(t.goal)}</p>` : ''}${t.idea.map(p => p.startsWith('<t') ? L(p) : `<p>${L(p)}</p>`).join('')}</div>`)}
  ${sec('ผังคิด', t.flow && `<div class="flow">${t.flow.map((f, n) => `${n ? '<span>→</span>' : ''}<div><b>ขั้นที่ ${n + 1}</b>${L(f)}</div>`).join('')}</div>`, 1)}
  ${sec('กับดักที่พบบ่อย', t.traps && `<ul class="traps">${t.traps.map(x => `<li>${L(x)}</li>`).join('')}</ul>`, 1)}
  ${sec('ตัวอย่าง', t.ex.length && t.ex.map((e, n) => `<div class="exb"><div><b class="m">ตัวอย่าง ${n + 1}</b> ${L(e.q)}</div>${e.s.map(s => `<div class="st">${L(s)}</div>`).join('')}<div class="ans" style="margin-top:8px"><button class="go" data-more>ดูขั้นต่อไป</button></div></div>`).join(''), 1)}
  ${sec('แบบฝึก', `<div class="lv" id="lv"><button aria-pressed="true" data-l="0">ทั้งหมด</button><button aria-pressed="false" data-l="1">พื้นฐาน</button><button aria-pressed="false" data-l="2">${t.wb ? 'ฝึกคิด' : 'กลาง'}</button><button aria-pressed="false" data-l="3">ท้าทาย</button></div>
  <div id="qs">${Q.map((q, n) => qHtml(q, n, t)).join('')}</div><div class="score" id="sc"></div>`)}
  ${sec('ฝึกเขียนเพิ่มเติม (ทำในกระดาษ แล้วกดดูเฉลย)', t.rv && t.rv.length && t.rv.map((r, n) => `<div class="qi rv"><div class="qt"><span class="qn">ข้อ ${n + 1}</span>${r.g ? `<span class="qg">${L(r.g)}</span>` : ''}${L(r.q)}</div><div class="ans"><button class="show">ดูเฉลย</button></div><div class="sol"><b>คำตอบ</b> ${L(r.r)}</div></div>`).join(''))}${foot}`;
  $$('.qi.rv .show').forEach(b => b.onclick = () => b.closest('.qi').querySelector('.sol').classList.toggle('on'));
  $$('[data-more]').forEach(b => b.onclick = () => { const st = [...b.closest('.exb').querySelectorAll('.st:not(.on)')]; if (st[0]) st[0].classList.add('on'); if (st.length <= 1) { b.textContent = 'ครบทุกขั้นแล้ว'; b.disabled = true; } });
  $$('#lv button').forEach(b => b.onclick = () => { $$('#lv button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.qi').forEach(x => x.hidden = b.dataset.l !== '0' && x.dataset.l !== b.dataset.l); });
  $('#prn').onclick = () => print();
  const score = () => { $('#sc').textContent = `ทำถูกแล้ว ${doneN(t)} / ${Q.length} ข้อ`; };
  score();
  $$('#qs .qi').forEach(box => {
    const n = +box.dataset.i, q = Q[n], fb = box.querySelector('.fb'); let tries = 0;
    const good = () => { box.classList.add('ok'); fb.className = 'fb good'; fb.textContent = 'ถูกต้อง!'; box.querySelector('.sol').classList.add('on'); mark(t.id, n); score(); };
    const bad = () => { tries++; fb.className = 'fb bad'; fb.innerHTML = tries === 1 && q.hint ? 'ยังไม่ถูก คำใบ้: ' + L(q.hint) : tries === 1 ? 'ยังไม่ถูก ลองอีกครั้ง' : 'ยังไม่ถูก กด “ดูเฉลย” ได้'; };
    if (q.kind === 'in') {
      const ins = [...box.querySelectorAll('input')], chk = () => { if (ins.some(x => !x.value.trim())) { fb.className = 'fb bad'; fb.textContent = 'กรอกคำตอบให้ครบทุกช่อง'; return; } if (!ins.every((x, k) => cmpAns(x.value, q.parts[k][1], q.ord))) return bad(); if (q.sf && !ins.every((x, k) => formOK(x.value, q.parts[k][1]))) { fb.className = 'fb bad'; fb.textContent = 'ค่าถูกแล้ว แต่ยังไม่อยู่ในรูปอย่างง่าย ลองจัดรูปต่ออีกนิด'; return; } good(); };
      box.querySelector('.go').onclick = chk; ins.forEach(x => x.onkeydown = e => { if (e.key === 'Enter') chk(); });
      let last = ins[0]; ins.forEach(x => x.onfocus = () => last = x);
      box.querySelectorAll('.kp button').forEach(b => b.onclick = () => { const s = last.selectionStart ?? last.value.length, k = b.dataset.k; last.value = last.value.slice(0, s) + k + last.value.slice(last.selectionEnd ?? s); last.focus(); last.selectionStart = last.selectionEnd = s + k.length - (k.length === 2 ? 1 : 0); });
    } else if (q.kind === 'num') {
      const inp = box.querySelector('input'), chk = () => { const x = evalExpr(inp.value); if (isNaN(x)) { fb.className = 'fb bad'; fb.textContent = 'พิมพ์เป็นตัวเลข เศษส่วน เช่น 3/8 หรือทศนิยม'; return; } Math.abs(x - q.val) < 1e-9 * Math.max(1, Math.abs(q.val)) ? good() : bad(); };
      box.querySelector('.go').onclick = chk; inp.onkeydown = e => { if (e.key === 'Enter') chk(); };
    } else box.querySelectorAll('.pick').forEach((b, k) => b.onclick = () => { if (k === q.right) { b.classList.add('right'); good(); } else { b.classList.add('wrong'); bad(); } });
    box.querySelector('.show').onclick = () => box.querySelector('.sol').classList.toggle('on');
  });
}
const LV = ['', 'พื้นฐาน', 'กลาง', 'ท้าทาย'];
const qHtml = (q, n, t) => `<div class="qi ${SV[t.id] && SV[t.id][n] ? 'ok' : ''}" data-i="${n}" data-l="${q.lv}"><div class="qt"><span class="qn">ข้อ ${n + 1}</span>${q.html}<span class="tag l${q.lv}">${LV[q.lv]}</span></div>
  <div class="ans">${q.kind === 'in' ? q.parts.map((p, k) => `<label class="pt">${p[0] ? `<span>${L(p[0])}</span>` : ''}<input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="คำตอบข้อ ${n + 1}${q.parts.length > 1 ? ' ช่องที่ ' + (k + 1) : ''}" placeholder="คำตอบ"></label>`).join('') + '<button class="go">ตรวจ</button>' + (q.kp ? `<span class="kp" aria-label="แป้นสัญลักษณ์">${['√', '∛', '^', '()', '/', '{}', '∞', '∪', '∅'].map(c => `<button type="button" data-k="${c}">${c}</button>`).join('')}</span>` : '') : q.kind === 'num' ? `<input inputmode="decimal" autocomplete="off" aria-label="คำตอบข้อ ${n + 1}" placeholder="คำตอบ"><button class="go">ตรวจ</button>` : q.opts.map(o => `<button class="pick">${o === 'T' || o === 'F' ? `<b>${o}</b>&nbsp;${o === 'T' ? 'จริง' : 'เท็จ'}` : L(o)}</button>`).join('')}<button class="show">ดูเฉลย</button></div>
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
window.GT = {build, evalExpr, frac, cmpAns, compile};
})();
