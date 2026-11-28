/**
 * Honor Roll — Gmail allow-list service (Google Apps Script Web App)
 * 1) បិទភ្ជាប់កូដនេះក្នុង Apps Script (ចាប់ពី Google Sheet: Extensions > Apps Script)
 * 2) ដាក់ CLIENT_ID ខាងក្រោម
 * 3) Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone
 */
const ADMIN_EMAIL = 'imreun.ai@gmail.com';              // admin ចម្បង (អនុញ្ញាតជានិច្ច)
const CLIENT_ID   = 'PASTE_YOUR_CLIENT_ID.apps.googleusercontent.com';
const SHEET_NAME  = 'Users';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(['email', 'role', 'active', 'note']); sh.appendRow([ADMIN_EMAIL, 'admin', true, 'main admin']); }
  return sh;
}
function all_() {
  const v = sheet_().getDataRange().getValues(); const out = [];
  for (let i = 1; i < v.length; i++) {
    const email = String(v[i][0] || '').trim().toLowerCase(); if (!email) continue;
    out.push({ email, role: String(v[i][1] || 'user').toLowerCase() === 'admin' ? 'admin' : 'user', active: !(v[i][2] === false || String(v[i][2]).toUpperCase() === 'FALSE'), note: v[i][3] || '' });
  }
  return out;
}
function find_(email) {
  if (email === ADMIN_EMAIL.toLowerCase()) return { email, role: 'admin', active: true };
  return all_().find(u => u.email === email) || null;
}
function verify_(token) {
  if (!token) return null;
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  const j = JSON.parse(r.getContentText());
  if (j.aud !== CLIENT_ID || String(j.email_verified) !== 'true' || !j.email) return null;
  if (Number(j.exp) * 1000 < Date.now()) return null;
  return j;
}
function rowOf_(email) {
  const v = sheet_().getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]).trim().toLowerCase() === email) return i + 1;
  return 0;
}
function doPost(e) {
  let out;
  try {
    const q = JSON.parse(e.postData.contents);
    const t = verify_(q.token);
    if (!t) out = { ok: false, error: 'expired' };
    else {
      const email = String(t.email).toLowerCase(), u = find_(email);
      if (q.action === 'check') out = (u && u.active) ? { ok: true, email, role: u.role, name: t.name || '' } : { ok: false, email, error: 'denied' };
      else if (!u || !u.active || u.role !== 'admin') out = { ok: false, error: 'forbidden' };
      else if (q.action === 'list') out = { ok: true, users: all_() };
      else if (q.action === 'upsert') {
        const target = String(q.email || '').trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(target)) out = { ok: false, error: 'bad-email' };
        else if (target === ADMIN_EMAIL.toLowerCase()) out = { ok: false, error: 'main-admin' };
        else {
          const row = [target, q.role === 'admin' ? 'admin' : 'user', q.active !== false, q.note || ''];
          const r = rowOf_(target); const sh = sheet_();
          if (r) sh.getRange(r, 1, 1, 4).setValues([row]); else sh.appendRow(row);
          out = { ok: true, users: all_() };
        }
      } else if (q.action === 'remove') {
        const target = String(q.email || '').trim().toLowerCase();
        if (target === ADMIN_EMAIL.toLowerCase()) out = { ok: false, error: 'main-admin' };
        else { const r = rowOf_(target); if (r) sheet_().deleteRow(r); out = { ok: true, users: all_() }; }
      } else out = { ok: false, error: 'bad-action' };
    }
  } catch (err) { out = { ok: false, error: String(err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('Honor Roll auth service OK'); }
