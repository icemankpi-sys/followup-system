// Iceman IMS v20.0 (2027-01-02, Oshan): Account > Daily Collection comes from the bank statements (Supabase/131), not from typing.
// It takes the place of Daily Collection (typed), Monthly target by operation and Account Report. Those pages stay in ims-cash.js and their data stays in the database:
// to bring them back, take this script out of index.html and put the three views of the module 'collection' back.
// Fund transfers between Iceman accounts are kept in the database under their own kind and are never shown or added here.
// No account number, name or figure is kept in this file (it is public).
(function () {
  const css = document.createElement('style');
  css.textContent = `
.bkb{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px}.bkb b.w{min-width:220px;text-align:center}.bkb .sp{flex:1}
table.bk td.n,table.bk th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}table.bk td.nf{color:var(--muted);font-size:12px}table.bk td.go{cursor:pointer}table.bk td.go:hover{text-decoration:underline}
table.bk tr.z td{color:#14181f}table.bk tr.z td .hint{color:#4b5563}table.bk tr.z td.nf{color:#6b7280}
.bkdrop{border:2px dashed var(--line2);border-radius:10px;padding:18px;text-align:center;margin:8px 0}.bkdrop.on{border-color:var(--primary);background:var(--surface2)}
.bkr{margin:4px 0;padding:6px 10px;border-radius:8px;background:var(--surface2);font-size:13px}.bkr.g{border-left:4px solid var(--ok)}.bkr.r{border-left:4px solid var(--danger)}.bkr.a{border-left:4px solid var(--accent)}
#bkDoc{display:none}@media print{body.bkPr #bkDoc{display:block!important}body.bkPr #page>*:not(#bkDoc){display:none!important}@page{size:A4 landscape;margin:10mm}
 #bkDoc{color:#000}#bkDoc h1{font-size:15pt;margin:0}#bkDoc .s{font-size:9.5pt;margin:2px 0 8px}#bkDoc table{width:100%;border-collapse:collapse;font-size:8.5pt;line-height:1.2}#bkDoc th,#bkDoc td{border:1px solid #777;padding:2px 5px;color:#000}#bkDoc th{background:#1d1f63!important;color:#fff!important}
 #bkDoc .n{text-align:right;white-space:nowrap}#bkDoc tr.sub td{background:#fff1c2!important;font-weight:700}#bkDoc tr.tot td{background:#1d1f63!important;color:#fff!important;font-weight:700}#bkDoc th,#bkDoc td{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
  document.head.appendChild(css);
  const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], p2 = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const pd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); }, add = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return ymd(d); }, mon = k => add(k, -((pd(k).getDay() + 6) % 7));
  const dm = k => k.slice(8) + '-' + k.slice(5, 7) + '-' + k.slice(0, 4), today = () => ymd(new Date()), r2 = v => Math.round(v * 100) / 100, sum = a => r2(a.reduce((s, v) => s + (v || 0), 0));
  const S = {wk: '', from: '', to: '', D: null, seq: 0, up: [], open: false};
  const rpc = (f, b) => api('/rest/v1/rpc/' + f, {method: 'POST', body: b || {}}), canAny = need => S.D && S.D.lanes.some(l => rank(lvl(l.operation, 'collection')) >= rank(need));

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
    S.up = []; S.busy = true; const ok = []; paint();
    for (const f of files) { try { ok.push([f, await readFile(f)]); } catch (e) { S.up.push(['r', f.name + ': ' + e.message]); } }
    ok.sort((x, y) => x[1].acc < y[1].acc ? -1 : x[1].acc > y[1].acc ? 1 : x[1].from < y[1].from ? -1 : 1); let last = '';
    const warn = {};
    for (const [f, P] of ok) { try { const r = await rpc('bk_put', {p_acc: P.acc, p_from: P.from, p_to: P.to, p_file: f.name, p_rows: P.rows}); S.up.push(['g', r.name + ': ' + dm(r.from) + ' to ' + dm(r.to) + ', ' + r.n + ' lines saved']); delete warn[r.name]; if (r.warn) warn[r.name] = r.warn; if (r.to > last) last = r.to; } catch (e) { S.up.push(['r', f.name + ': ' + e.message]); } up(); }
    Object.keys(warn).forEach(n => S.up.push(['a', n + ': ' + warn[n] + 'Download that period from the bank and upload it.']));
    S.busy = false; if (last) S.wk = mon(last); await load();
  }
  const up = () => { const e = $('bkUp'); if (e) e.innerHTML = (S.busy ? '<div class="bkr">Reading and saving...</div>' : '') + S.up.map(u => '<div class="bkr ' + u[0] + '">' + esc(u[1]) + '</div>').join(''); };

  // ---------- the page ----------
  async function load() {
    const my = ++S.seq; S.wk = S.wk || mon(today()); if (!$('bkTab')) $('page').innerHTML = '<div class="hint">Loading...</div>';
    const a = S.from || S.wk, b = S.to || add(S.wk, 6);
    try { const D = await rpc('bk_days', {p_from: a, p_to: b}); if (my !== S.seq) return; S.D = D; D.m = {}; D.days.forEach(x => D.m[x[0] + '|' + x[1]] = [Number(x[2]), x[3]]); D.w = {n: D.wait.reduce((s, x) => s + x[1], 0), s: sum(D.wait.map(x => Number(x[2])))};
      if (!S.first && !D.days.length) { S.first = true; const t = D.files.map(f => f[2]).sort().pop(); if (t && mon(t) < S.wk && !S.from) { S.wk = mon(t); return load(); } } S.first = true; }   // no statement for this week yet: open the newest week that has one
    catch (e) { if (my === S.seq) $('page').innerHTML = '<div class="card err">Could not load: ' + esc(e.message) + '</div>'; return; }
    if (mod === 'collection') paint();
  }
  // the day has a statement; DFCC cheques clear the next working day, so a first day without the days before it is only a part
  const cov = (l, k) => S.D.files.some(f => f[0] === l.id && f[1] <= k && f[2] >= k), val = (l, k) => { const v = S.D.m[l.id + '|' + k]; return v ? v[0] : cov(l, k) ? 0 : null; };
  const isPart = (l, k) => /DFCC/i.test(l.name) && val(l, k) != null && (!cov(l, k) || !cov(l, add(k, -1)));
  const groups = () => { const m = new Map(); S.D.lanes.filter(l => !op || l.operation === op).forEach(l => { if (!m.has(l.operation)) m.set(l.operation, []); m.get(l.operation).push(l); }); return [...m.entries()]; };
  const days = () => { const a = S.from || S.wk, b = S.to || add(S.wk, 6), o = []; for (let k = a; k <= b && o.length < 62; k = add(k, 1)) o.push(k); return o; };
  const tot = (ls, ks) => { const v = ls.flatMap(l => ks.map(k => val(l, k))).filter(x => x != null); return v.length ? sum(v) : null; };
  const title = () => S.from ? dm(S.from) + ' to ' + dm(S.to) : dm(S.wk) + ' to ' + dm(add(S.wk, 6));
  function paint() {
    const G = groups(), K = days(), all = G.flatMap(g => g[1]), ed = canAny('edit'), fu = canAny('full'), miss = all.filter(l => K.some(k => k < today() && !cov(l, k))); let z = 0;
    const c = (v, x) => '<td class="n">' + (v == null ? '' : x ? '<b>' + money(v) + '</b>' : money(v)) + '</td>';
    const dc = (l, k) => { const v = val(l, k), n = (S.D.m[l.id + '|' + k] || [])[1]; return v == null ? '<td class="n nf">' + (k >= today() ? '' : 'no statement') + '</td>' : !v ? '<td class="n"><span class="hint">-</span></td>' : '<td class="n go" tabindex="0" role="button" data-l="' + l.id + '" data-k="' + k + '" title="' + n + ' receipts: click to see them">' + money(v) + (isPart(l, k) ? '<span title="Part of the day only: the statement does not cover the day before or after">*</span>' : '') + '</td>'; };
    $('page').innerHTML = '<h2 class="pt">Daily Collection <span class="hint">from the bank statements, fund transfers not included</span></h2>'
      + '<div class="bkb noprint"><button class="btn" id="bkP">&lsaquo; Previous week</button><b class="w">' + title() + '</b><button class="btn" id="bkN">Next week &rsaquo;</button><button class="btn" id="bkT">This week</button><label>From <input type="date" id="bkF" value="' + K[0] + '"></label><label>To <input type="date" id="bkE" value="' + K[K.length - 1] + '"></label><span class="sp"></span>' + (ed ? '<button class="btn p" id="bkU">Upload bank statements</button>' : '') + '<button class="btn" id="bkX">&#11015; Excel</button><button class="btn" id="bkR">Print A4</button></div>'
      + (ed ? '<div id="bkBox" class="noprint"' + (S.open ? '' : ' hidden') + '><div class="bkdrop" id="bkDrop"><b>Drop the bank files here</b> or <label class="btn" style="cursor:pointer">Choose files<input type="file" id="bkFiles" multiple accept=".csv,.xls,.xlsx" hidden></label><div class="hint">All accounts together, as the bank gives them (Commercial .xlsx, DFCC .xls, Seylan .csv). Put all files in at once, so that transfers between accounts are found. The same days can be uploaded again: they are replaced, not doubled.</div></div><div id="bkUp" role="status"></div></div>' : '')
      + (S.D.w.n && fu ? '<div class="bkr a noprint">' + S.D.w.n + ' amount' + (S.D.w.n > 1 ? 's' : '') + ' (Rs ' + money(S.D.w.s) + ') not added yet: is it customer collection? <button class="btn" id="bkW">Decide</button></div><div id="bkWait" class="noprint"></div>' : fu ? '<div class="noprint" style="text-align:right"><button class="btn q" id="bkW">Decided amounts</button></div><div id="bkWait" class="noprint"></div>' : '')
      + '<div class="wrap" id="bkTab"><table class="ccGrid bk" style="min-width:' + (420 + K.length * 112) + 'px"><thead><tr><th>Collection account</th><th>Accountant</th>' + K.map(k => '<th class="n">' + DOW[(pd(k).getDay() + 6) % 7] + ' ' + Number(k.slice(8)) + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>'
      + (all.length ? G.map(([o, ls]) => ls.map(l => '<tr' + (z++ % 2 ? ' class="z"' : '') + '><td><b>' + esc(l.name) + '</b> <span class="tag t-b">' + esc(l.operation) + '</span><div class="hint" style="margin:2px 0 0;white-space:nowrap">A/C ' + esc(l.acc_no) + '</div></td><td>' + esc(l.officer || '') + '</td>' + K.map(k => dc(l, k)).join('') + c(tot([l], K), 1) + '</tr>').join('')
        + '<tr class="sub"><td colspan="2">' + esc(o) + ' total</td>' + K.map(k => c(tot(ls, [k]))).join('') + c(tot(ls, K)) + '</tr>').join('') + '<tr class="tot"><td colspan="2">Total</td>' + K.map(k => c(tot(all, [k]))).join('') + c(tot(all, K)) + '</tr>' : '<tr><td colspan="' + (K.length + 3) + '" class="hint">No collection accounts for your access. The Admin gives access in Permission (Daily Collection).</td></tr>')
      + '</tbody></table></div><div id="bkDet" class="noprint"></div>'
      + '<div class="hint noprint">A cheque counts on the day it cleared in DFCC, and on the statement day in the other banks. "-" = nothing came in on that day. * = only a part of the day is in the statements.' + (miss.length ? ' Statement missing for some days: ' + miss.map(l => esc(l.name)).join(', ') + '.' : '') + '</div><div id="bkDoc"></div>';
    const wk = k => { S.from = S.to = ''; S.wk = k; load(); };
    $('bkP').onclick = () => wk(add(mon(K[0]), -7)); $('bkN').onclick = () => wk(add(mon(K[0]), 7)); $('bkT').onclick = () => wk(mon(today())); $('bkN').disabled = mon(K[0]) >= mon(today());
    const rg = () => { const a = $('bkF').value, b = $('bkE').value; if (a < '2020' || b < '2020' || !a || !b) return; S.from = a; S.to = b < a ? a : b > add(a, 61) ? add(a, 61) : b; load(); }; $('bkF').onchange = rg; $('bkE').onchange = rg;
    $('bkX').onclick = xlsx; $('bkR').onclick = () => window.print();
    document.querySelectorAll('#page td.go').forEach(t => { t.onclick = () => detail(Number(t.dataset.l), t.dataset.k); t.onkeydown = e => { if (e.key === 'Enter') t.onclick(); }; });
    if ($('bkW')) $('bkW').onclick = wait;
    if (ed) { $('bkU').onclick = () => { S.open = !S.open; $('bkBox').hidden = !S.open; }; $('bkFiles').onchange = e => { const f = [...e.target.files]; if (f.length && !S.busy) upload(f); };
      const d = $('bkDrop'); d.ondragover = e => { e.preventDefault(); d.classList.add('on'); }; d.ondragleave = () => d.classList.remove('on'); d.ondrop = e => { e.preventDefault(); d.classList.remove('on'); const f = [...e.dataTransfer.files]; if (f.length && !S.busy) upload(f); }; up(); }
  }
  async function detail(id, k) {
    const l = S.D.lanes.find(x => x.id === id), e = $('bkDet'); e.innerHTML = '<div class="hint">Loading...</div>';
    try { const r = await rpc('bk_day_lines', {p_lane: id, p_day: k}); e.innerHTML = '<div class="card" style="margin-top:10px"><h3>' + esc(l.name) + ', ' + dm(k) + ' <button class="btn q" id="bkC">Close</button></h3><div class="wrap"><table class="bk"><thead><tr><th>Kind</th><th>Bank text</th><th class="n">Rs</th></tr></thead><tbody>' + r.map(x => '<tr><td>' + esc(x.typ) + '</td><td style="white-space:normal">' + esc(x.txt) + '</td><td class="n">' + money(x.cr) + '</td></tr>').join('') + '<tr class="tot"><td colspan="2">Total (' + r.length + ')</td><td class="n">' + money(sum(r.map(x => Number(x.cr)))) + '</td></tr></tbody></table></div></div>'; $('bkC').onclick = () => e.innerHTML = ''; e.scrollIntoView({block: 'nearest'}); }
    catch (x) { e.innerHTML = '<div class="card err">' + esc(x.message) + '</div>'; }
  }
  const WHY = {own_cheque: 'Iceman cheque: the same cheque was paid out of an Iceman account', check: 'Large round amount, no customer seen'};
  async function wait() {
    const e = $('bkWait'), K = days(); e.innerHTML = '<div class="hint">Loading...</div>';
    try { const r = await rpc('bk_wait', {p_from: K[0], p_to: K[K.length - 1]});
      e.innerHTML = '<div class="card"><h3>Is it customer collection?' + (r.filter(x => !x.by && x.kind === 'own_cheque').length > 1 ? ' <button class="btn" data-all="1">All Iceman cheques: Collection</button> <button class="btn" data-all="">All Iceman cheques: Not collection</button>' : '') + '</h3><div class="wrap"><table class="bk"><thead><tr><th>Account</th><th>Day</th><th>Bank text</th><th>Why it is asked</th><th class="n">Rs</th><th></th></tr></thead><tbody>' + (r.map(x => '<tr><td>' + esc(x.lane) + '</td><td>' + dm(x.day) + '</td><td style="white-space:normal">' + esc(x.typ + ' ' + x.txt) + '</td><td style="white-space:normal">' + (x.by ? (x.kind === 'collection' ? 'Collection' : 'Not collection') + ', by ' + esc(x.by) : WHY[x.kind] || '') + '</td><td class="n">' + money(x.cr) + '</td><td style="white-space:nowrap">' + (x.by && x.kind === 'collection' ? '' : '<button class="btn" data-id="' + x.id + '" data-y="1">Collection</button> ') + (x.by && x.kind !== 'collection' ? '' : '<button class="btn" data-id="' + x.id + '" data-y="">Not collection</button>') + '</td></tr>').join('') || '<tr><td colspan="6" class="hint">Nothing to decide in these days.</td></tr>') + '</tbody></table></div><div class="err" id="bkWE"></div></div>';
      e.querySelectorAll('[data-all]').forEach(b => b.onclick = async () => { e.querySelectorAll('button').forEach(z => z.disabled = true); try { for (const x of r.filter(x => !x.by && x.kind === 'own_cheque')) await rpc('bk_decide', {p_id: x.id, p_collection: !!b.dataset.all}); await load(); if ($('bkW')) wait(); } catch (x) { $('bkWE').textContent = x.message; } });
      e.querySelectorAll('[data-id]').forEach(b => b.onclick = async () => { b.disabled = true; try { await rpc('bk_decide', {p_id: Number(b.dataset.id), p_collection: !!b.dataset.y}); await load(); if ($('bkW')) wait(); } catch (x) { $('bkWE').textContent = x.message; b.disabled = false; } }); }
    catch (x) { e.innerHTML = '<div class="card err">' + esc(x.message) + '</div>'; }
  }

  // ---------- Excel and print ----------
  function book() {
    const G = groups(), K = days(), n = K.length, col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; }, A = 4, T = (t, s) => ({t, s}), grid = [[T('Iceman - Daily Collection from the bank statements', 1)], [T(title() + '. Rs. Fund transfers between Iceman accounts are not included. Blank = no statement for that day.', 2)], [], []], subs = []; let r = 5;
    grid.push(['Collection account', 'A/C No', 'Operation', 'Accountant'].map(x => T(x, 3)).concat(K.map(k => T(DOW[(pd(k).getDay() + 6) % 7] + ' ' + dm(k).slice(0, 5), 3)), [T('Total', 3)])); let z = 0;
    G.forEach(([o, ls]) => { const a = r + 1; ls.forEach(l => { r++; const s = z++ % 2 ? 1 : 0; grid.push([T(l.name, 4), T(l.acc_no, 4), T(l.operation, 4), T(l.officer || '', 4)].concat(K.map(k => { const v = val(l, k); return v == null ? T('', 4) : {v, s: 5}; }), [{f: 'SUM(' + col(A) + r + ':' + col(A + n - 1) + r + ')', v: tot([l], K) || 0, s: 5}])); }); r++; subs.push(r);
      grid.push([T(o + ' total', 17), T('', 17), T('', 17), T('', 17)].concat(K.map((k, i) => ({f: 'SUM(' + col(A + i) + a + ':' + col(A + i) + (r - 1) + ')', v: tot(ls, [k]) || 0, s: 18})), [{f: 'SUM(' + col(A) + r + ':' + col(A + n - 1) + r + ')', v: tot(ls, K) || 0, s: 18}])); });
    r++; const all = G.flatMap(g => g[1]), sm = c => subs.map(x => c + x).join('+'); grid.push([T('Total', 10), T('', 10), T('', 10), T('', 10)].concat([...K, null].map((k, i) => ({f: sm(col(A + i)), v: tot(all, k ? [k] : K) || 0, s: 11}))));
    return ['Daily Collection ' + K[0] + ' to ' + K[n - 1] + '.xlsx', 'Daily Collection', grid, [], [30, 20, 11, 18].concat(Array(n).fill(15), [17]), 5];
  }
  const xlsx = () => { if (S.D && S.D.lanes.length) ccXlsx(...book()); };
  function doc() {   // the days of one week fit one A4 landscape page; a longer period prints one table per week
    const G = groups(), K = days(), all = G.flatMap(g => g[1]), c = v => '<td class="n">' + (v == null ? '' : v ? money(v) : '-') + '</td>', P = []; for (let i = 0; i < K.length; i += 7) P.push(K.slice(i, i + 7));
    return P.map((W, i) => '<div' + (i ? ' style="break-before:page"' : '') + '><h1>Daily Collection</h1><div class="s">' + dm(W[0]) + ' to ' + dm(W[W.length - 1]) + '. From the bank statements, Rs. Fund transfers between Iceman accounts are not included. Blank = no statement for that day.</div><table><thead><tr><th>Collection account</th><th>Accountant</th>' + W.map(k => '<th class="n">' + DOW[(pd(k).getDay() + 6) % 7] + ' ' + dm(k).slice(0, 5) + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>'
      + G.map(([o, ls]) => ls.map(l => '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.officer || '') + '</td>' + W.map(k => c(val(l, k))).join('') + c(tot([l], W)) + '</tr>').join('') + '<tr class="sub"><td colspan="2">' + esc(o) + ' total</td>' + W.map(k => c(tot(ls, [k]))).join('') + c(tot(ls, W)) + '</tr>').join('') + '<tr class="tot"><td colspan="2">Total</td>' + W.map(k => c(tot(all, [k]))).join('') + c(tot(all, W)) + '</tr></tbody></table></div>').join('');
  }
  window.addEventListener('beforeprint', () => { if (mod === 'collection' && $('bkDoc') && S.D) { $('bkDoc').innerHTML = doc(); document.body.classList.add('bkPr'); } });
  window.addEventListener('afterprint', () => document.body.classList.remove('bkPr'));
  function card(m) {
    setTimeout(async () => { try { const k = today(), D = await rpc('bk_days', {p_from: add(k, -14), p_to: k}), by = {}; D.days.forEach(x => by[x[1]] = (by[x[1]] || 0) + Number(x[2])); const t = Object.keys(by).sort().pop(), el = $('card-collection'); if (el && t) el.innerHTML += '<div style="font-size:20px;font-weight:700;margin-top:6px">Rs ' + money0(by[t]) + '</div><div class="hint">bank collection on ' + dm(t) + '</div>'; } catch (e) {} }, 0);
    return '<div class="card mcard" data-mod="collection" data-go="items" id="card-collection"><b>Account &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div></div>';
  }
  window.BK_TEST = {S, parse, csvRows, readFile, book, doc};
  window.MODULE_PAGES.collection = {items: load, dash: load, report: load, card};
})();
