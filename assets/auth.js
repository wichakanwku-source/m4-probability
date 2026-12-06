/* ลงชื่อและบันทึกความก้าวหน้า: ใช้ร่วมกันระหว่างใบความรู้ (m4-guide-v1) และเกม (m4-chance-v1)
   ข้อมูลส่งไป Google Sheet ของครูผ่าน Apps Script (window.M4_API) */
(function () {
  'use strict';
  const KEYS = { guide: 'm4-guide-v1', game: 'm4-chance-v1' };
  const UKEY = 'm4-user', PEND = 'm4-sync-pending';
  const api = () => (window.M4_API || '').trim();
  const ls = window.localStorage, rawSet = ls.setItem.bind(ls);
  const get = k => { try { return JSON.parse(ls.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { rawSet(k, JSON.stringify(v)); } catch (e) {} };
  let user = get(UKEY), timer = 0, busy = false, state = '';

  /* รวมข้อมูลสองชุด: ใบความรู้ใช้ผลรวมข้อที่ถูก, เกมใช้ค่าที่มากกว่า */
  function merge(a, b) {
    a = a || {}; b = b || {};
    const g = {}, ga = a.guide || {}, gb = b.guide || {};
    [ga, gb].forEach(s => Object.keys(s).forEach(t => { g[t] = Object.assign(g[t] || {}, s[t]); }));
    const x = a.game || null, y = b.game || null;
    let m = x || y;
    if (x && y) {
      m = Object.assign({}, y, x);
      m.xp = Math.max(x.xp || 0, y.xp || 0); m.boss = Math.max(x.boss || 0, y.boss || 0);
      m.done = Object.assign({}, y.done || {});
      Object.keys(x.done || {}).forEach(k => { m.done[k] = Math.max(m.done[k] || 0, x.done[k]); });
    }
    return { guide: g, game: m };
  }
  const local = () => ({ guide: get(KEYS.guide) || {}, game: get(KEYS.game) });

  async function call(body) {
    const r = await fetch(api(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!j.ok) throw Object.assign(new Error(j.err || 'error'), { code: j.err });
    return j;
  }
  const cred = () => ({ room: user.room, no: user.no, name: user.name, pin: user.pin });

  async function push() {
    clearTimeout(timer);
    if (!user || !api()) return;
    if (busy) { timer = setTimeout(push, 2000); return; }
    if (!navigator.onLine) { put(PEND, 1); paint('offline'); return; }
    busy = true; paint('saving');
    try { await call(Object.assign({ act: 'save', data: local() }, cred())); ls.removeItem(PEND); paint('saved'); }
    catch (e) { put(PEND, 1); paint(e.code === 'pin' ? 'pin' : 'offline'); }
    busy = false;
  }
  const later = () => { if (user) { put(PEND, 1); clearTimeout(timer); timer = setTimeout(push, 2500); } };

  // เมื่อหน้าเว็บบันทึกความก้าวหน้าลงเครื่อง ให้ตั้งเวลาส่งขึ้นชีตด้วย
  ls.setItem = function (k, v) { rawSet(k, v); if (k === KEYS.guide || k === KEYS.game) later(); };
  window.addEventListener('online', () => { if (get(PEND)) push(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && get(PEND)) push(); });

  /* ---------- หน้าตา ---------- */
  const css = `
.m4a-chip{position:fixed;z-index:50;left:50%;transform:translateX(-50%);bottom:max(14px,env(safe-area-inset-bottom));font:500 15px Mitr,sans-serif;min-height:44px;display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:99px;border:2px solid #1e1a26;background:#fff;color:#1e1a26;box-shadow:0 3px 0 #1e1a26;cursor:pointer;max-width:calc(100vw - 32px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.m4a-chip i{width:10px;height:10px;border-radius:50%;background:#9aa0ac;flex:none}
.m4a-chip[data-s=saved] i{background:#1f9d55}.m4a-chip[data-s=saving] i{background:#ffc93c}.m4a-chip[data-s=offline] i,.m4a-chip[data-s=pin] i{background:#e63946}
.m4a-chip.top{left:max(10px,env(safe-area-inset-left));right:auto;transform:none;bottom:max(10px,env(safe-area-inset-bottom));font-size:13px;min-height:36px;padding:4px 12px;opacity:.92}
.m4a-bg{position:fixed;inset:0;z-index:60;background:rgba(15,12,20,.55);display:grid;place-items:center;padding:16px}
.m4a-box{width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#fff;color:#1e1a26;border:2px solid #1e1a26;border-radius:20px;box-shadow:0 6px 0 #1e1a26;padding:20px 22px;font:16px/1.6 "IBM Plex Sans Thai",sans-serif}
.m4a-box h2{font:600 24px Mitr,sans-serif;margin:0 0 4px}
.m4a-box p{margin:4px 0 12px;color:#5d566b}
.m4a-box label{display:block;font:500 15px Mitr,sans-serif;margin:10px 0 4px}
.m4a-box input{font:500 20px Mitr,sans-serif;width:100%;box-sizing:border-box;min-height:50px;border-radius:12px;border:2px solid #1e1a26;padding:4px 12px;background:#fff;color:#1e1a26}
.m4a-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.m4a-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.m4a-btns button{font:500 17px Mitr,sans-serif;min-height:50px;padding:4px 18px;border-radius:12px;border:2px solid #1e1a26;background:#fff;color:#1e1a26;cursor:pointer;box-shadow:0 3px 0 #1e1a26}
.m4a-btns .go{background:#ffc93c;color:#2a1a00;flex:1}
.m4a-msg{min-height:1.4em;margin-top:10px;font:500 15px Mitr,sans-serif}
.m4a-msg.bad{color:#d7263d}.m4a-msg.good{color:#1f9d55}
.m4a-note{font-size:13px;color:#5d566b;margin-top:12px}
@media print{.m4a-chip,.m4a-bg{display:none!important}}`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let chip;
  const LABEL = { saved: 'บันทึกขึ้นชีตแล้ว', saving: 'กำลังบันทึก…', offline: 'ยังไม่ได้ส่ง (จะส่งเมื่อออนไลน์)', pin: 'PIN ไม่ตรง แตะเพื่อลงชื่อใหม่', local: 'บันทึกในเครื่อง' };
  function paint(s) {
    if (s) state = s;
    if (!chip) return;
    if (!user) { chip.dataset.s = ''; chip.innerHTML = '<i></i>' + (chip.classList.contains('top') ? 'ลงชื่อ' : 'ลงชื่อเพื่อบันทึกความก้าวหน้า'); return; }
    const st = !api() ? 'local' : state || (get(PEND) ? 'offline' : 'saved');
    chip.dataset.s = st;
    chip.innerHTML = chip.classList.contains('top') ? `<i></i>${esc(user.room)}-${esc(user.no)} ${esc(user.name)}` : `<i></i>${esc(user.room)} เลขที่ ${esc(user.no)} ${esc(user.name)} · ${LABEL[st]}`; chip.title = LABEL[st];
  }

  function dialog() {
    const bg = document.createElement('div'); bg.className = 'm4a-bg';
    const signed = !!user;
    bg.innerHTML = signed ? `<div class="m4a-box" role="dialog" aria-modal="true" aria-labelledby="m4a-h">
      <h2 id="m4a-h">${esc(user.name)}</h2>
      <p>ห้อง ${esc(user.room)} เลขที่ ${esc(user.no)}<br>${api() ? 'ความก้าวหน้าถูกส่งไปที่ Google Sheet ของครู' : 'ยังไม่ได้เชื่อม Google Sheet ความก้าวหน้าบันทึกในเครื่องนี้เท่านั้น'}</p>
      <div class="m4a-btns"><button class="go" data-a="sync">ส่งความก้าวหน้าตอนนี้</button><button data-a="out">ออกจากระบบ</button><button data-a="x">ปิด</button></div>
      <div class="m4a-msg" aria-live="polite"></div>
      <p class="m4a-note">ถ้าใช้เครื่องร่วมกับเพื่อน ให้กด "ออกจากระบบ" ทุกครั้ง ระบบจะส่งผลขึ้นชีตก่อน แล้วล้างความก้าวหน้าในเครื่องนี้</p></div>`
      : `<form class="m4a-box" role="dialog" aria-modal="true" aria-labelledby="m4a-h" novalidate>
      <h2 id="m4a-h">ลงชื่อเข้าเรียน</h2>
      <p>ใช้ห้อง เลขที่ และ PIN เดิมทุกครั้ง เพื่อเรียกความก้าวหน้ากลับมาบนเครื่องไหนก็ได้</p>
      <div class="m4a-row"><div><label for="m4a-r">ห้อง</label><input id="m4a-r" placeholder="เช่น 4/1" maxlength="8" autocomplete="off" required></div>
      <div><label for="m4a-n">เลขที่</label><input id="m4a-n" inputmode="numeric" maxlength="2" autocomplete="off" required></div></div>
      <label for="m4a-m">ชื่อเล่น</label><input id="m4a-m" maxlength="24" autocomplete="off" required>
      <label for="m4a-p">PIN 4 หลัก (ตั้งเองครั้งแรก แล้วจำไว้)</label><input id="m4a-p" type="password" inputmode="numeric" maxlength="4" autocomplete="off" required>
      <div class="m4a-btns"><button class="go" type="submit">ลงชื่อ</button><button type="button" data-a="x">ไว้ทีหลัง</button></div>
      <div class="m4a-msg" aria-live="polite"></div>
      <p class="m4a-note">ระบบเก็บเฉพาะห้อง เลขที่ ชื่อเล่น และคะแนน ไว้ใน Google Sheet ของครูผู้สอนเท่านั้น</p></form>`;
    document.body.appendChild(bg);
    const msg = (t, c) => { const m = bg.querySelector('.m4a-msg'); m.textContent = t; m.className = 'm4a-msg ' + (c || ''); };
    const close = () => { bg.remove(); chip && chip.focus(); };
    bg.addEventListener('click', e => { if (e.target === bg || (e.target.dataset && e.target.dataset.a === 'x')) close(); });
    bg.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    const first = bg.querySelector('input,button'); first && first.focus();

    if (signed) {
      bg.querySelector('[data-a=sync]').onclick = async () => {
        if (!api()) { msg('ยังไม่ได้เชื่อม Google Sheet', 'bad'); return; }
        msg('กำลังส่ง…'); await push(); msg(state === 'saved' ? 'ส่งเรียบร้อย' : LABEL[state], state === 'saved' ? 'good' : 'bad');
      };
      bg.querySelector('[data-a=out]').onclick = async () => {
        if (api() && get(PEND)) { msg('กำลังส่งผลก่อนออก…'); await push(); if (get(PEND) && !confirm('ยังส่งผลขึ้นชีตไม่สำเร็จ ถ้าออกตอนนี้ความก้าวหน้าล่าสุดจะหายไป ออกเลยไหม')) { msg(LABEL[state], 'bad'); return; } }
        [UKEY, PEND, KEYS.guide, KEYS.game].forEach(k => ls.removeItem(k));
        location.reload();
      };
      return;
    }
    bg.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const room = bg.querySelector('#m4a-r').value.trim().replace(/^ม\.?\s*/, '').replace(/\s+/g, '');
      const no = parseInt(bg.querySelector('#m4a-n').value, 10);
      const name = bg.querySelector('#m4a-m').value.trim().slice(0, 24);
      const pin = bg.querySelector('#m4a-p').value.trim();
      if (!/^\d{1,2}\/\d{1,2}$/.test(room)) return msg('ห้องให้พิมพ์แบบ 4/1', 'bad');
      if (!(no >= 1 && no <= 60)) return msg('เลขที่ต้องเป็น 1 ถึง 60', 'bad');
      if (!name) return msg('กรอกชื่อเล่นด้วย', 'bad');
      if (!/^\d{4}$/.test(pin)) return msg('PIN ต้องเป็นตัวเลข 4 หลัก', 'bad');
      const u = { room, no: String(no), name, pin };
      const btn = bg.querySelector('.go'); btn.disabled = true;
      if (api()) {
        msg('กำลังลงชื่อ…');
        try {
          user = u;
          const j = await call(Object.assign({ act: 'login', data: local() }, cred()));
          const m = merge(local(), j.data);
          put(KEYS.guide, m.guide); if (m.game) { m.game.name = m.game.name || name; put(KEYS.game, m.game); }
          put(UKEY, u); ls.removeItem(PEND);
          msg(j.isNew ? 'ลงชื่อครั้งแรกเรียบร้อย' : 'ยินดีต้อนรับกลับ ดึงความก้าวหน้าแล้ว', 'good');
          setTimeout(() => location.reload(), 700);
        } catch (err) {
          user = null; btn.disabled = false;
          msg(err.code === 'pin' ? 'PIN ไม่ตรงกับที่เคยตั้งไว้ ถ้าลืม PIN ให้แจ้งครู' : 'เชื่อมต่อชีตไม่ได้ ลองใหม่อีกครั้ง', 'bad');
        }
      } else {
        user = u; put(UKEY, u);
        const g = get(KEYS.game); if (g && !g.name) { g.name = name; put(KEYS.game, g); }
        close(); paint();
      }
    };
  }

  function mount() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    chip = document.createElement('button'); chip.type = 'button'; chip.className = 'm4a-chip';
    if (pos === 'top') chip.classList.add('top');
    chip.onclick = dialog; document.body.appendChild(chip); paint();
    if (user && api() && get(PEND)) push();
  }
  const pos = document.currentScript && document.currentScript.dataset.pos;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  window.M4Auth = { user: () => user, push, merge, open: dialog };
})();
