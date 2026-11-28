/**
 * Honor Roll — Device allow-list service (Google Apps Script Web App)
 * ម៉ាស៊ីនណាដែល admin អនុញ្ញាត ទើបអាចចូលប្រើប្រព័ន្ធបាន។
 * 1) បិទភ្ជាប់កូដនេះក្នុង Apps Script (ចាប់ពី Google Sheet: Extensions > Apps Script)
 * 2) ប្តូរ ADMIN_PASSWORD ខាងក្រោម
 * 3) Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone
 */
const ADMIN_PASSWORD = 'ប្តូរពាក្យសម្ងាត់នេះ';
const SHEET_NAME = 'Devices';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(['deviceId', 'name', 'status', 'requested', 'lastSeen']); }
  return sh;
}
function all_() {
  const v = sheet_().getDataRange().getValues(); const out = [];
  for (let i = 1; i < v.length; i++) if (v[i][0]) out.push({ deviceId: String(v[i][0]), name: String(v[i][1] || ''), status: String(v[i][2] || 'pending'), requested: String(v[i][3] || ''), lastSeen: String(v[i][4] || '') });
  return out;
}
function rowOf_(id) {
  const v = sheet_().getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === id) return i + 1;
  return 0;
}
const now_ = () => Utilities.formatDate(new Date(), 'Asia/Phnom_Penh', 'yyyy-MM-dd HH:mm');
const validId_ = id => /^[A-Za-z0-9-]{8,64}$/.test(String(id || ''));

function doPost(e) {
  let out;
  try {
    const q = JSON.parse(e.postData.contents);
    const a = q.action, sh = sheet_();
    if (a === 'check' || a === 'request') {
      if (!validId_(q.deviceId)) return json_({ ok: false, error: 'bad-id' });
      let r = rowOf_(q.deviceId);
      if (!r && a === 'request') {
        sh.appendRow([q.deviceId, String(q.name || '').slice(0, 60), 'pending', now_(), now_()]); r = rowOf_(q.deviceId);
      }
      if (!r) out = { ok: true, status: 'unknown' };
      else { sh.getRange(r, 5).setValue(now_()); const row = sh.getRange(r, 1, 1, 3).getValues()[0]; out = { ok: true, status: String(row[2]), name: String(row[1]) }; }
    } else {
      if (String(q.password).trim() !== String(ADMIN_PASSWORD).trim()) { Utilities.sleep(800); return json_({ ok: false, error: 'bad-password' }); }
      if (a === 'adminLogin') out = { ok: true };
      else if (a === 'list') out = { ok: true, devices: all_() };
      else if (a === 'upsert') {
        if (!validId_(q.deviceId)) return json_({ ok: false, error: 'bad-id' });
        const st = ['approved', 'pending', 'denied'].indexOf(q.status) >= 0 ? q.status : 'pending';
        const r = rowOf_(q.deviceId);
        if (r) { if (q.name !== undefined) sh.getRange(r, 2).setValue(String(q.name).slice(0, 60)); sh.getRange(r, 3).setValue(st); }
        else sh.appendRow([q.deviceId, String(q.name || '').slice(0, 60), st, now_(), '']);
        out = { ok: true, devices: all_() };
      } else if (a === 'remove') { const r = rowOf_(q.deviceId); if (r) sh.deleteRow(r); out = { ok: true, devices: all_() }; }
      else out = { ok: false, error: 'bad-action' };
    }
  } catch (err) { out = { ok: false, error: String(err) }; }
  return json_(out);
}
const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function doGet() { return ContentService.createTextOutput('Honor Roll device service OK'); }
