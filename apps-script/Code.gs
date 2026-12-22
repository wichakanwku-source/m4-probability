/**
 * ระบบบันทึกความก้าวหน้า ห้องเรียนคณิตศาสตร์ ม.4
 * วางโค้ดนี้ใน Google Sheet > ส่วนขยาย > Apps Script แล้วทำให้ใช้งานได้เป็น "เว็บแอป"
 * (ดำเนินการในฐานะ: ฉัน / ผู้ที่มีสิทธิ์เข้าถึง: ทุกคน)
 */
var SHEET = 'นักเรียน';
var TOPICS = ['lg1', 'lg2', 'lg3', 'lg4', 'lg5', 'ct1', 'ct2', 'ct3', 'ct4', 'ct5', 'ct6', 'ct7', 'pb1', 'pb2'];
var TOPIC_NAMES = ['ประพจน์', 'ตัวเชื่อม', 'หาค่าความจริง', 'ทางลัด', 'สืบย้อน', 'กฎการคูณ', 'กฎการบวก', 'แฟกทอเรียล', 'เรียงสับเปลี่ยน', 'ติดกัน', 'คิดแบบตรงข้าม', 'จัดหมู่', 'แซมเปิลสเปซ', 'ความน่าจะเป็น'];
/* หัวข้อที่เพิ่มภายหลัง เก็บไว้ต่อท้ายคอลัมน์ข้อมูลดิบ เพื่อไม่ให้คอลัมน์ PIN และข้อมูลเดิมเลื่อน */
var EXTRA = ['lg6', 'lg7'], EXTRA_NAMES = ['ประโยคเปิด', 'ตัวบ่งปริมาณ'];
var GUIDE_TOTAL = 205, GAME_MAX = 39;
var HEAD = ['ห้อง', 'เลขที่', 'ชื่อเล่น', 'อัปเดตล่าสุด', 'ใบความรู้ (ข้อ)', 'ใบความรู้ (%)', 'เกม (ดาว)', 'เกม XP', 'บอส (ดาว)']
  .concat(TOPIC_NAMES).concat(['PIN (เข้ารหัส)', 'ข้อมูลดิบ']);
var C_PIN = HEAD.length - 1, C_DATA = HEAD.length; // เลขคอลัมน์ (นับจาก 1)

function doGet() {
  return out({ ok: true, msg: 'ระบบบันทึกความก้าวหน้าทำงานอยู่' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var b = JSON.parse(e.postData.contents);
    var room = String(b.room || '').trim(), no = String(parseInt(b.no, 10) || '');
    var name = String(b.name || '').trim().slice(0, 24), pin = String(b.pin || '');
    if (!/^\d{1,2}\/\d{1,2}$/.test(room) || !no || !/^\d{4}$/.test(pin)) return out({ ok: false, err: 'bad' });
    var sh = sheet_(), row = find_(sh, room, no), h = hash_(room + '|' + no + '|' + pin);
    var isNew = !row, old = {};
    if (row) {
      var v = sh.getRange(row, C_PIN, 1, 2).getValues()[0];
      if (v[0] && v[0] !== h) return out({ ok: false, err: 'pin' });
      try { old = JSON.parse(v[1] || '{}'); } catch (x) { old = {}; }
    } else {
      row = sh.getLastRow() + 1;
    }
    var data = merge_(old, b.data || {});
    sh.getRange(row, 1, 1, HEAD.length).setValues([summary_(room, no, name, data, h)]);
    sh.getRange(row, HEAD.length + 1, 1, EXTRA.length).setValues([EXTRA.map(function (t) { return Object.keys((data.guide || {})[t] || {}).length; })]);
    if (isNew) sortRows_(sh);
    return out({ ok: true, isNew: isNew, data: data });
  } catch (err) {
    return out({ ok: false, err: 'server', msg: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function summary_(room, no, name, d, h) {
  var g = d.guide || {}, game = d.game || {}, per = [], total = 0;
  TOPICS.forEach(function (t) { var n = Object.keys(g[t] || {}).length; per.push(n); total += n; });
  EXTRA.forEach(function (t) { total += Object.keys(g[t] || {}).length; });
  var stars = 0, done = game.done || {};
  Object.keys(done).forEach(function (k) { stars += Number(done[k]) || 0; });
  stars += Number(game.boss) || 0;
  return [room, Number(no), name, new Date(), total, Math.round(total * 100 / GUIDE_TOTAL) / 100,
    stars, Number(game.xp) || 0, Number(game.boss) || 0].concat(per).concat([h, JSON.stringify(d)]);
}

function merge_(a, b) {
  var g = {}, ga = a.guide || {}, gb = b.guide || {};
  [ga, gb].forEach(function (s) { Object.keys(s).forEach(function (t) { g[t] = g[t] || {}; Object.keys(s[t] || {}).forEach(function (i) { g[t][i] = 1; }); }); });
  var x = a.game || null, y = b.game || null, m = x || y;
  if (x && y) {
    m = {}; Object.keys(x).forEach(function (k) { m[k] = x[k]; }); Object.keys(y).forEach(function (k) { m[k] = y[k]; });
    m.xp = Math.max(x.xp || 0, y.xp || 0); m.boss = Math.max(x.boss || 0, y.boss || 0); m.done = {};
    [x.done || {}, y.done || {}].forEach(function (s) { Object.keys(s).forEach(function (k) { m.done[k] = Math.max(m.done[k] || 0, s[k]); }); });
  }
  return { guide: g, game: m };
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#ffc93c');
    sh.setFrozenRows(1); sh.setFrozenColumns(3);
    sh.getRange('D:D').setNumberFormat('d/m/yyyy HH:mm');
    sh.getRange('F:F').setNumberFormat('0%');
    sh.hideColumns(C_PIN, 2);
  }
  if (sh.getRange(1, HEAD.length + 1).getValue() === '')
    sh.getRange(1, HEAD.length + 1, 1, EXTRA.length).setValues([EXTRA_NAMES]).setFontWeight('bold').setBackground('#ffc93c');
  return sh;
}

function find_(sh, room, no) {
  var n = sh.getLastRow();
  if (n < 2) return 0;
  var v = sh.getRange(2, 1, n - 1, 2).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]) === room && String(v[i][1]) === no) return i + 2;
  return 0;
}

function sortRows_(sh) {
  var n = sh.getLastRow();
  if (n > 2) sh.getRange(2, 1, n - 1, HEAD.length + EXTRA.length).sort([{ column: 1, ascending: true }, { column: 2, ascending: true }]);
}

function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** ครูลืม PIN ของนักเรียน: เลือกแถวของนักเรียนคนนั้น แล้วรันฟังก์ชันนี้ นักเรียนจะตั้ง PIN ใหม่ได้ตอนลงชื่อครั้งถัดไป */
function resetPinOfSelectedRow() {
  var sh = sheet_(), r = sh.getActiveRange().getRow();
  if (r > 1) sh.getRange(r, C_PIN).setValue('');
}
