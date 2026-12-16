// Dina Collection: catat pesanan ke Google Sheets.
// Tempel di Extensions > Apps Script pada spreadsheet pesanan, lalu Deploy > Web app.
const HEAD = ['Waktu','Kode','Nama','WhatsApp','Alamat','Kota/Kecamatan','Pesanan','Total (Rp)','Pembayaran'];
const safe = v => { v = String(v == null ? '' : v).slice(0, 500); return /^[=+\-@]/.test(v) ? "'" + v : v; };

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.name || !d.wa) return out({ ok: false, error: 'data kurang' });
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Pesanan') ||
               SpreadsheetApp.getActiveSpreadsheet().insertSheet('Pesanan');
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold'); }
    sh.appendRow([new Date(), safe(d.id), safe(d.name), safe(d.wa), safe(d.address), safe(d.city),
                  safe(d.items), Number(d.total) || 0, safe(d.method)]);
    lock.releaseLock();
    return out({ ok: true });
  } catch (err) { return out({ ok: false, error: String(err) }); }
}
function doGet() { return out({ ok: true, info: 'Dina Collection order endpoint' }); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
