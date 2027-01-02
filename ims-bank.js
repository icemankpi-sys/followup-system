// Iceman IMS v21.0 (2027-01-02, Oshan): Account > Daily Collection. This file reads the bank statements (Commercial .xlsx, DFCC .xls, Seylan .csv; Supabase/131, 132)
// and shows the reports with the Outstanding interface: dashboard.html?set=col (ims-coldash.js). Nobody types and nobody decides: the database finds the fund
// transfers between Iceman accounts and leaves them out. No account number, name or figure is kept in this public file.
(function () {
  const css = document.createElement('style');
  css.textContent = `.bn-box{background:linear-gradient(135deg,#0c0f3a,#1d1f63 60%,#14245c);color:#fff;border-radius:12px;padding:14px;margin-bottom:10px}
.bn-drop{border:2px dashed rgba(255,255,255,.45);border-radius:12px;padding:18px;text-align:center;background:rgba(255,255,255,.06)}.bn-drop.on{background:rgba(255,255,255,.2)}.bn-drop label{display:inline-block;background:#fff;color:#1d1f63;font-weight:700;border-radius:999px;padding:7px 14px;cursor:pointer}.bn-drop label:focus-within{outline:3px solid #8fc0ff}
.bn-ur{margin:6px 0 0;padding:6px 12px;border-radius:8px;background:rgba(255,255,255,.1);font-size:13px}.bn-ur.g::before{content:'\\2713  '}.bn-ur.r{background:#7f1d2b}.bn-ur.a{background:#7a4a00}`;
  document.head.appendChild(css);
  const p2 = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const pd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); }, add = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return ymd(d); };
  const dm = k => k.slice(8) + '-' + k.slice(5, 7) + '-' + k.slice(0, 4), today = () => ymd(new Date()), r2 = v => Math.round(v * 100) / 100, sum = a => r2(a.reduce((s, v) => s + (v || 0), 0));
  const S = {up: [], open: false, busy: false};
  const rpc = (f, b) => api('/rest/v1/rpc/' + f, {method: 'POST', body: b || {}}), canUp = () => ops.some(o => rank(lvl(o.code, 'collection')) >= 2);

  // ---------- reading a statement ----------
  const MON = {jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12};
  const num = v => { if (typeof v === 'number') return r2(v); const s = String(v == null ? '' : v).replace(/[,\s]/g, ''); if (!s || s === '-') return 0; const n = Number(s); if (!isFinite(n)) throw new Error('An amount could not be read: ' + s.slice(0, 20)); return r2(n); };
  const day = v => { if (v instanceof Date) return ymd(v); const s = String(v == null ? '' : v).trim(); let m = s.match(/^(\d{4})-(\d\d)-(\d\d)$/); if (m) return s; m = s.match(/^(\d\d)\/(\d\d)\/(\d{4})$/); if (m) return m[3] + '-' + m[2] + '-' + m[1]; m = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/); if (m && MON[m[2].toLowerCase()]) return m[3] + '-' + p2(MON[m[2].toLowerCase()]) + '-' + p2(m[1]); m = s.match(/^(\d{4}) ([A-Za-z]{3}) (\d{1,2})$/); return m && MON[m[2].toLowerCase()] ? m[1] + '-' + p2(MON[m[2].toLowerCase()]) + '-' + p2(m[3]) : ''; };
  const clean = v => String(v == null ? '' : v).replace(/\s+/g, ' ').trim(), dig = s => String(s || '').replace(/\D/g, '');
  // a = rows of cells; -> {acc, from, to, rows:[{t,e,y,x,q,c,d,b}] oldest first, tc, td}
  function parse(a, name) {
    const at = a.findIndex(r => r.some(c => /^Transaction Date$/i.test(clean(c)))); if (at < 0) throw new Error('This is not a bank statement the system knows (no Transaction Date heading)');
    const H = a[at].map(clean), ix = t => H.findIndex(h => h.toLowerCase() === t.toLowerCase()), has = t => ix(t) >= 0, head = a.slice(0, at).map(r => r.map(clean)), g = (r, t) => { const i = ix(t); return i < 0 ? '' : r[i]; }, P = {rows: []};
    const body = a.slice(at + 1).filter(r => day(g(r, 'Transaction Date')));
    if (has('CR /DR') && has('Transaction Amount')) {   // Seylan (.csv): newest first
      P.bank = 'Seylan'; P.acc = dig((head[0] || []).join(' ').split(' - ')[0]);
      const pr = head.map(r => r.join(' ')).map(s => s.match(/(\d{4} [A-Za-z]{3} \d{1,2}) to (\d{4} [A-Za-z]{3} \d{1,2})/)).find(Boolean); if (pr) { P.from = day(pr[1]); P.to = day(pr[2]); }
      P.rows = body.map(r => { const cr = clean(g(r, 'CR /DR')) === 'CR', v = num(g(r, 'Transaction Amount')), x = clean(clean(g(r, 'Transaction Description')) + ' ' + clean(g(r, 'Reference Number'))), y = clean(g(r, 'Transaction Type'));
        return {t: day(g(r, 'Transaction Date')), y, x, q: y === 'OUTWARD CLEARING' ? dig(x.split('-').pop()) : '', c: cr ? v : 0, d: cr ? 0 : v, b: num(g(r, 'Running Balance'))}; }).reverse();
    } else if (has('Transaction Type') && has('Effective Date') && has('Credit')) {   // DFCC (.xls): oldest first; a cheque counts on the day it cleared (Effective Date)
      P.bank = 'DFCC'; const hv = t => { const r = head.find(r => r[0] && r[0].toLowerCase() === t.toLowerCase()); return r ? r.slice(1).find(Boolean) || '' : ''; }; P.acc = dig(hv('Account No:')); P.from = day(hv('From Date:')); P.to = day(hv('To Date:'));
      P.rows = body.map(r => { const y = clean(g(r, 'Transaction Type')), q = clean(g(r, 'Reference/Cheque No.')); return {t: day(g(r, 'Transaction Date')), e: day(g(r, 'Effective Date')), y, x: clean([q, clean(g(r, 'Other Reference')), clean(g(r, 'Narrative'))].join(' ').replace(/(\s-)+\s*/g, ' ').replace(/^-\s*/, '')), q: /cheque|chq/i.test(y) && /^\d+$/.test(q) ? q : '', c: num(g(r, 'Credit')), d: num(g(r, 'Debit')), b: num(g(r, 'Running Balance'))}; });
      const T = a.slice(at + 1).find(r => r.some(c => clean(c) === 'Total') && !day(g(r, 'Transaction Date'))); if (T) { P.tc = num(g(T, 'Credit')); P.td = num(g(T, 'Debit')); }
    } else if (has('Description') && has('Debit') && has('Credit')) {   // Commercial Bank (.xlsx): newest first, the account number is only in the file name
      P.bank = 'Commercial'; P.acc = (String(name).match(/^\D*(\d{10})(?!\d)/) || [])[1] || ''; if (!P.acc) throw new Error('The account number is not in the file name. Keep the name the bank gives, e.g. 1000123456.xlsx');
      P.rows = body.map(r => { const x = clean(g(r, 'Description')).replace(/( -)+$/, ''), q = dig(g(r, 'Cheque No:')), m = x.match(/^TRANSFER CHQ (\d+)/i); return {t: day(g(r, 'Transaction Date')), y: '', x, q: q || (m ? m[1] : ''), c: num(g(r, 'Credit')), d: num(g(r, 'Debit')), b: num(g(r, 'Running Balance'))}; }).reverse();
    } else throw new Error('The layout of this bank statement is not known yet');
    if (!P.rows.length) throw new Error('No transactions in this file'); if (!P.acc) throw new Error('No account number in this file');
    const ds = P.rows.map(r => r.t).sort(); P.from = P.from && P.from < ds[0] ? P.from : ds[0]; P.to = P.to && P.to > ds[ds.length - 1] ? P.to : ds[ds.length - 1]; if (P.to > today()) P.to = ds[ds.length - 1];
    let bad = 0; P.rows.forEach((r, i) => { if (i && Math.abs(P.rows[i - 1].b + r.c - r.d - r.b) > 0.005) bad++; }); if (bad) throw new Error('The running balance does not agree on ' + bad + ' lines: the file is not complete');
    if (P.tc != null && (Math.abs(P.tc - sum(P.rows.map(r => r.c))) > 0.01 || Math.abs(P.td - sum(P.rows.map(r => r.d))) > 0.01)) throw new Error('The lines do not add up to the Total row of the file');
    return P;
  }
  function csvRows(t) { const R = []; let r = [], c = '', q = false; for (let i = 0; i < t.length; i++) { const h = t[i]; if (q) { if (h === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += h; } else if (h === '"') q = true; else if (h === ',') { r.push(c); c = ''; } else if (h === '\n') { r.push(c); R.push(r); r = []; c = ''; } else if (h !== '\r') c += h; } if (c || r.length) { r.push(c); R.push(r); } return R; }
  let libP = null;
  const lib = () => window.XLSX ? Promise.resolve() : libP || (libP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = () => ok(); s.onerror = () => { libP = null; no(new Error('The Excel reader could not be loaded. Check the internet and try again.')); }; document.head.appendChild(s); }));
  async function readFile(f) {
    if (/\.(csv|txt)$/i.test(f.name)) return parse(csvRows(await f.text()), f.name);
    if (!/\.xlsx?$/i.test(f.name)) throw new Error('Only the .csv, .xls or .xlsx file from the bank');
    await lib(); const wb = XLSX.read(await f.arrayBuffer(), {type: 'array', cellFormula: false, cellHTML: false});
    return parse(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header: 1, raw: true, defval: ''}), f.name);
  }
  async function upload(files) {
    S.up = []; S.busy = true; const ok = []; up();
    for (const f of files) { try { ok.push([f, await readFile(f)]); } catch (e) { S.up.push(['r', f.name + ': ' + e.message]); } }
    ok.sort((x, y) => x[1].acc < y[1].acc ? -1 : x[1].acc > y[1].acc ? 1 : x[1].from < y[1].from ? -1 : 1); const warn = {};
    for (const [f, P] of ok) { try { const r = await rpc('bk_put', {p_acc: P.acc, p_from: P.from, p_to: P.to, p_file: f.name, p_rows: P.rows}); S.up.push(['g', r.name + ': ' + dm(r.from) + ' to ' + dm(r.to) + ', ' + r.n + ' lines']); delete warn[r.name]; if (r.warn) warn[r.name] = r.warn; } catch (e) { S.up.push(['r', f.name + ': ' + e.message]); } up(); }
    Object.keys(warn).forEach(n => S.up.push(['a', n + ': ' + warn[n] + 'Download that period from the bank and upload it.']));
    S.busy = false; up(); if (ok.length) frame();
  }
  const up = () => { const e = $('bkUp'); if (e) e.innerHTML = (S.busy ? '<div class="bn-ur">Reading and saving...</div>' : '') + S.up.map(u => '<div class="bn-ur ' + u[0] + '">' + esc(u[1]) + '</div>').join(''); };

  // ---------- the page: the reports in the Outstanding interface ----------
  const SRC = 'dashboard.html?set=col';
  const frame = () => { const f = $('colframe'); if (f) f.src = SRC + '&embed=1&v=' + Date.now(); };
  function page() {
    const ed = canUp();
    $('page').innerHTML = '<div class="row2" style="justify-content:space-between;align-items:center;margin-bottom:8px"><h2 class="pt" style="margin:0">Daily Collection <span class="hint">customer money in the bank, by operation and day</span></h2><div class="row2">' + (ed ? '<button class="btn p" id="bkU" aria-expanded="' + S.open + '">+ Bank statements</button>' : '') + '<a class="btn" href="' + SRC + '" target="_blank" rel="noopener" title="Open in a new tab (for the projector)">Open in new tab &#8599;</a></div></div>'
      + (ed ? '<div class="bn-box" id="bkBox"' + (S.open ? '' : ' hidden') + '><div class="bn-drop" id="bkDrop"><b>Drop all the bank files here</b> &nbsp;or&nbsp; <label>Choose files<input type="file" id="bkFiles" multiple accept=".csv,.xls,.xlsx" style="position:absolute;opacity:0;width:1px;height:1px"></label><div style="margin-top:10px;color:#c6d0f5;font-size:12.5px">Commercial .xlsx, DFCC .xls, Seylan .csv, with the names the bank gives. The same days again are replaced, never doubled.</div></div><div id="bkUp" role="status"></div></div>' : '')
      + '<iframe id="colframe" title="Daily Collection" allow="fullscreen" allowfullscreen style="width:100%;height:calc(100vh - 170px);min-height:520px;border:1px solid var(--line);border-radius:12px;background:var(--surface)"></iframe>';
    frame(); if (!ed) return; const take = f => { f = [...f]; if (f.length && !S.busy) upload(f); };
    $('bkU').onclick = () => { S.open = !S.open; $('bkBox').hidden = !S.open; $('bkU').setAttribute('aria-expanded', S.open); }; $('bkFiles').onchange = e => { take(e.target.files); e.target.value = ''; };
    const d = $('bkDrop'); d.ondragover = e => { e.preventDefault(); d.classList.add('on'); }; d.ondragleave = () => d.classList.remove('on'); d.ondrop = e => { e.preventDefault(); d.classList.remove('on'); take(e.dataTransfer.files); }; up();
  }
  function card(m) {
    setTimeout(async () => { try { const k = today(), D = await rpc('bk_view', {p_from: add(k, -14), p_to: k}), by = {}; D.days.forEach(x => by[x[1]] = (by[x[1]] || 0) + Number(x[3])); const t = Object.keys(by).sort().pop(), el = $('card-collection'); if (el && t) el.innerHTML += '<div style="font-size:20px;font-weight:700;margin-top:6px">Rs ' + money0(by[t]) + '</div><div class="hint">customer money in on ' + dm(t) + '</div>'; } catch (e) {} }, 0);
    return '<div class="card mcard" data-mod="collection" data-go="items" id="card-collection"><b>Account &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div></div>';
  }
  window.BK_TEST = {S, parse, csvRows, readFile};
  window.MODULE_PAGES.collection = {items: page, dash: page, report: page, card};
})();
