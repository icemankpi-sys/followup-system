// Iceman IMS v20.1 (2027-01-02, Oshan): Account > Daily Collection = "where the money came from", read from the bank statements (Supabase/131, 132).
// Nobody types and nobody decides: the database finds the fund transfers between Iceman accounts (same amount out of one, into another) and leaves them out.
// The older typed pages stay in ims-cash.js and their data in the database; they are not reachable. No account number, name or figure is kept in this public file.
(function () {
  const css = document.createElement('style');
  css.textContent = `
.bn{--b1:#257de0;--b2:#f47230;--b3:#00b894;--b4:#f2a600;--b5:#ee7fac;--tint:37,125,224;display:grid;gap:16px;max-width:1500px}
@media(prefers-color-scheme:dark){.bn{--b1:#338ced;--b2:#e76624;--b3:#00a888;--b4:#d28e05;--b5:#e24d8b;--tint:51,140,237}}
.bn button{font:inherit}.bn .n{font-variant-numeric:tabular-nums;white-space:nowrap}.bn h3{margin:0;font-size:15px;color:var(--ink)}.bn-rc .x,.bn-rc b.n,.bn-way{color:var(--ink)}.bn .sub{color:var(--muted);font-size:12px}
.bn-hero{--b1:#338ced;--b2:#e76624;--b3:#00a888;--b4:#d28e05;--b5:#e24d8b;position:relative;color:#fff;border-radius:20px;padding:20px 24px 14px;background:radial-gradient(900px 320px at 88% -20%,#2f5fd0 0,transparent 70%),linear-gradient(135deg,#0c0f3a,#1d1f63 60%,#14245c);overflow:hidden}
.bn-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bn-top .sp{flex:1}
.bn-g{border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:7px 14px;cursor:pointer}.bn-g:hover{background:rgba(255,255,255,.18)}.bn-g:disabled{opacity:.35;cursor:default}.bn-g.hot{background:#fff;color:#1d1f63;font-weight:700}.bn-g:focus-visible,.bn-bar:focus-visible,.bn-op:focus-visible,.bn td[role=button]:focus-visible{outline:3px solid #8fc0ff;outline-offset:2px}
.bn-seg{display:inline-flex;background:rgba(255,255,255,.1);border-radius:999px;padding:3px}.bn-seg button{border:0;background:none;color:#dfe6ff;border-radius:999px;padding:5px 14px;cursor:pointer}.bn-seg button[aria-pressed=true]{background:#fff;color:#1d1f63;font-weight:700}
.bn-own input{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.28);color:#fff;color-scheme:dark;border-radius:999px;padding:6px 10px}
.bn-sum{display:flex;gap:28px;align-items:flex-end;flex-wrap:wrap;margin:20px 0 4px}.bn-sum .l{color:#c6d0f5;font-size:13px}.bn-sum .big{font-size:clamp(28px,4.4vw,50px);font-weight:800;line-height:1.1;letter-spacing:-.5px}
.bn-f{border-left:1px solid rgba(255,255,255,.22);padding-left:16px}.bn-f b{display:block;font-size:17px}.bn-f span{color:#c6d0f5;font-size:12px}
.bn-flt{display:inline-flex;gap:8px;align-items:center;background:#fff;color:#1d1f63;font-weight:700;border:0;border-radius:999px;padding:5px 12px;cursor:pointer;margin-left:10px;font-size:13px}
.bn-sky{display:flex;gap:3px;align-items:stretch;height:210px;margin-top:14px}.bn-bar{flex:1;min-width:0;border:0;background:none;padding:0;cursor:pointer;display:flex;flex-direction:column;color:#c6d0f5;border-radius:8px}
.bn-bar:hover,.bn-bar.on{background:rgba(255,255,255,.1)}.bn-bar .st{border:0;border-radius:0;padding:0;flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;align-items:center;min-height:0}.bn-bar .st i{display:block;width:62%;max-width:26px;animation:bnUp .7s cubic-bezier(.2,.8,.2,1) both;transform-origin:bottom}.bn-bar .st i:first-of-type{border-radius:4px 4px 0 0}
.bn .bn-bar,.bn .bn-bar:hover{border:0;box-shadow:none}.bn-bar .t{position:relative;z-index:1;font-size:11px;color:#fff;font-weight:700;white-space:nowrap}.bn-bar .d{font-size:11px;line-height:1.25;padding:4px 0}.bn-bar.we .d{opacity:.55}.bn-bar.on .d{color:#fff;font-weight:800}.bn-dim .bn-bar:not(.on) .st{opacity:.35}
@keyframes bnUp{from{transform:scaleY(0)}}.bn-still .bn-bar .st i{animation:none}@media(prefers-reduced-motion:reduce){.bn-bar .st i{animation:none}}
.bn-key{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:#c6d0f5;margin-top:6px}.bn-key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}
.bn-two{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:16px}@media(max-width:1050px){.bn-two{grid-template-columns:minmax(0,1fr)}}
.bn-c{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px 18px;min-width:0}.bn-hd{display:flex;gap:10px;align-items:baseline;justify-content:space-between;flex-wrap:wrap;margin-bottom:10px}
.bn-way{display:grid;grid-template-columns:92px 1fr auto;gap:10px;align-items:center;font-size:13px;margin:9px 0}.bn-way .tr{height:10px;border-radius:5px;background:var(--surface2)}.bn-way .tr i{display:block;height:100%;background:var(--b1);border-radius:5px}
.bn-rc{list-style:none;margin:0;padding:0}.bn-rc li{display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:10px;padding:8px 0;border-top:1px solid var(--line);align-items:center}.bn-rc li:first-child{border:0}.bn-rc .k{color:var(--muted);font-weight:700}.bn-rc .x{overflow-wrap:anywhere;font-size:13px}.bn-rc b.n{font-size:14px}
.bn-sc{overflow-x:auto;margin:0 -18px -16px;border-radius:0 0 18px 18px}table.bn-gr{border-collapse:separate;border-spacing:0;font-size:12.5px;color:var(--ink);min-width:100%}
table.bn-gr th,table.bn-gr td{background:var(--surface);border:0;border-bottom:1px solid var(--line);padding:7px 10px;text-align:right;vertical-align:bottom;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--ink);font-weight:400;min-width:84px}
table.bn-gr th:first-child{position:sticky;left:0;z-index:2;text-align:left;width:236px;min-width:236px;max-width:236px;padding-left:18px;white-space:normal}table.bn-gr .sum{position:sticky;left:236px;z-index:2;font-weight:800;min-width:112px;border-right:2px solid var(--line2)}
table.bn-gr thead th{color:var(--muted);font-size:12px;padding:4px 4px 6px;border-bottom:2px solid var(--line2)}table.bn-gr thead th:first-child{padding-left:18px}table.bn-gr thead th.sum{padding-right:10px}table.bn-gr thead button{border:0;background:none;color:inherit;cursor:pointer;padding:4px 6px;border-radius:8px}table.bn-gr thead button b{font-size:15px;color:var(--ink)}table.bn-gr thead button:hover{background:var(--line)}
table.bn-gr tr.op th,table.bn-gr tr.op td{font-weight:700}table.bn-gr tr.op td i{display:block;width:22px;margin:0 0 3px auto;background:var(--b1);border-radius:4px 4px 0 0}table.bn-gr .nm{border:0;background:none;color:var(--ink);font-weight:800;font-size:14px;cursor:pointer;padding:0;text-align:left}table.bn-gr .nm:hover{text-decoration:underline}table.bn-gr tr.off th{color:var(--muted);font-size:14px}
table.bn-gr tr.ac th,table.bn-gr tr.ac td{color:var(--ink2);padding-top:4px;padding-bottom:4px}table.bn-gr tr.ac th:first-child{padding-left:32px}table.bn-gr tr.ac th i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:8px}table.bn-gr tr.ac .sum{font-weight:600}
table.bn-gr td.no,table.bn-gr td.q{color:var(--muted);font-weight:400}table.bn-gr td.no{font-size:11.5px}table.bn-gr td.no[colspan]{text-align:left}table.bn-gr td.no[colspan] span{position:sticky;left:372px}table.bn-gr td.we,table.bn-gr th.we{background:var(--surface2)}table.bn-gr tr.on th,table.bn-gr tr.on td,table.bn-gr td.dy,table.bn-gr th.dy{background:linear-gradient(rgba(var(--tint),.16),rgba(var(--tint),.16)),var(--surface)}
table.bn-gr td[role=button]{cursor:pointer}table.bn-gr td[role=button]:hover{box-shadow:inset 0 0 0 2px var(--b1)}table.bn-gr tr.all th,table.bn-gr tr.all td{font-weight:800;border-top:2px solid var(--ink2);border-bottom:0;padding-top:10px;padding-bottom:10px}
@media(max-width:700px){table.bn-gr th{background:var(--surface)!important}table.bn-gr th:first-child{width:130px;min-width:130px;max-width:130px;padding-left:12px}table.bn-gr tr.ac th:first-child{padding-left:16px}table.bn-gr .sum{position:static}}
.bn-seg2{display:inline-flex;border:1px solid var(--line2);border-radius:999px;overflow:hidden}.bn-seg2 button{border:0;background:none;color:var(--ink2);padding:5px 13px;cursor:pointer}.bn-seg2 button[aria-pressed=true]{background:var(--primary);color:var(--primary-ink)}
.bn-chips{display:flex;gap:8px;flex-wrap:wrap}.bn-chips span{border:1px solid var(--line2);border-radius:999px;padding:5px 11px;font-size:12.5px;color:var(--ink2)}.bn-chips .ok::before{content:'\\2713  ';color:var(--ok);font-weight:800}.bn-chips .old::before{content:'\\25F4  ';color:var(--warn);font-weight:800}.bn-chips .no{border-style:dashed;color:var(--muted)}
.bn-drop{border:2px dashed rgba(255,255,255,.45);border-radius:16px;padding:20px;text-align:center;margin-top:14px;background:rgba(255,255,255,.06)}.bn-drop.on{background:rgba(255,255,255,.2)}.bn-ur{margin:5px 0;padding:6px 12px;border-radius:10px;background:rgba(255,255,255,.1);font-size:13px;text-align:left}.bn-ur.g::before{content:'\\2713  '}.bn-ur.r{background:#7f1d2b}.bn-ur.a{background:#7a4a00}
.bn-tip{position:fixed;z-index:9000;pointer-events:none;background:#0b1030;color:#fff;border-radius:12px;padding:9px 12px;font-size:12.5px;box-shadow:0 10px 28px rgba(0,0,0,.35);max-width:280px}.bn-tip b{display:block;font-size:14px;margin-bottom:3px}.bn-tip i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px}
@media(max-width:600px){.bn-hero{padding:16px 14px 10px;border-radius:16px}.bn-sky{height:170px;gap:1px}.bn-bar .t{display:none}.bn-many .d span{display:none}}
#bkDoc{display:none}@media print{body.bkPr #bkDoc{display:block!important}body.bkPr #page>*:not(#bkDoc){display:none!important}@page{size:A4 landscape;margin:9mm}
 #bkDoc{color:#000}#bkDoc h1{font-size:15pt;margin:0}#bkDoc .s{font-size:9.5pt;margin:2px 0 6px}#bkDoc table{width:100%;border-collapse:collapse;font-size:8.5pt;line-height:1.15}#bkDoc th,#bkDoc td{border:1px solid #777;padding:2px 5px;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}#bkDoc th{background:#1d1f63!important;color:#fff!important}#bkDoc .n{text-align:right;white-space:nowrap}#bkDoc tr.sub td{background:#eef3ff!important;font-weight:700}#bkDoc tr.tot td{background:#1d1f63!important;color:#fff!important;font-weight:700}#bkDoc tr{break-inside:avoid}}`;
  document.head.appendChild(css);
  const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], p2 = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const pd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); }, add = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return ymd(d); }, mon = k => add(k, -((pd(k).getDay() + 6) % 7)), dw = k => DOW[(pd(k).getDay() + 6) % 7];
  const dm = k => k.slice(8) + '-' + k.slice(5, 7) + '-' + k.slice(0, 4), today = () => ymd(new Date()), r2 = v => Math.round(v * 100) / 100, sum = a => r2(a.reduce((s, v) => s + (v || 0), 0)), mn = v => (v / 1e6).toFixed(v >= 1e7 ? 1 : 2) + ' Mn';
  const S = {mode: 'month', a: '', b: '', op: '', day: '', by: 'acc', lane: 0, gx: null, D: null, seq: 0, up: [], open: false};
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
    S.up = []; S.busy = true; const ok = []; up();
    for (const f of files) { try { ok.push([f, await readFile(f)]); } catch (e) { S.up.push(['r', f.name + ': ' + e.message]); } }
    ok.sort((x, y) => x[1].acc < y[1].acc ? -1 : x[1].acc > y[1].acc ? 1 : x[1].from < y[1].from ? -1 : 1); let last = ''; const warn = {};
    for (const [f, P] of ok) { try { const r = await rpc('bk_put', {p_acc: P.acc, p_from: P.from, p_to: P.to, p_file: f.name, p_rows: P.rows}); S.up.push(['g', r.name + ': ' + dm(r.from) + ' to ' + dm(r.to) + ', ' + r.n + ' lines']); delete warn[r.name]; if (r.warn) warn[r.name] = r.warn; if (r.to > last) last = r.to; } catch (e) { S.up.push(['r', f.name + ': ' + e.message]); } up(); }
    Object.keys(warn).forEach(n => S.up.push(['a', n + ': ' + warn[n] + 'Download that period from the bank and upload it.']));
    S.busy = false; S.day = S.op = ''; S.lane = 0; S.gx = null; if (last) setRange(S.mode === 'own' ? 'month' : S.mode, last); await load();
  }
  const up = () => { const e = $('bkUp'); if (e) e.innerHTML = (S.busy ? '<div class="bn-ur">Reading and saving...</div>' : '') + S.up.map(u => '<div class="bn-ur ' + u[0] + '">' + esc(u[1]) + '</div>').join(''); };

  // ---------- data ----------
  const BANKS = ['Commercial', 'DFCC', 'Seylan', 'HNB', 'NDB'], bank = l => BANKS.find(b => new RegExp(b, 'i').test(l.name)) || 'Commercial', col = b => 'var(--b' + (BANKS.indexOf(b) + 1) + ')';
  const WAYS = {cheque: 'Cheque', online: 'Bank transfer', cash: 'Cash', card: 'Card', other: 'Not clear'};
  function setRange(mode, k) { S.mode = mode; if (mode === 'week') { S.a = mon(k); S.b = add(S.a, 6); } else if (mode === 'month') { S.a = k.slice(0, 8) + '01'; const d = pd(S.a); S.b = ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); } }
  const prevOf = k => { if (S.mode === 'week') return add(k, -7); const d = pd(k), m = new Date(d.getFullYear(), d.getMonth() - 1, d.getDate()); return m.getDate() === d.getDate() ? ymd(m) : ''; };
  async function load() {
    const my = ++S.seq; if (!S.a) setRange('month', today()); if (!$('bkPg')) $('page').innerHTML = '<div class="hint">Loading...</div>';
    const from = S.mode === 'own' ? S.a : S.mode === 'week' ? add(S.a, -7) : prevOf(S.a);
    try { const D = await rpc('bk_view', {p_from: from, p_to: S.b}); if (my !== S.seq) return; S.D = D; D.v = {}; D.days.forEach(x => { const k = x[0] + '|' + x[1], o = D.v[k] = D.v[k] || {s: 0, n: 0, w: {}}; o.s = r2(o.s + Number(x[3])); o.n += x[4]; o.w[x[2]] = Number(x[3]); });
      const last = D.files.map(f => f[2]).sort().pop();
      if (!S.first) { S.first = true; if (last && last < S.a) { setRange(S.mode, last); return load(); } } }   // open on the newest period that has a statement
    catch (e) { if (my === S.seq) $('page').innerHTML = '<div class="card err">Could not load: ' + esc(e.message) + '</div>'; return; }
    if (mod === 'collection') paint();
  }
  const cov = (l, k) => S.D.files.some(f => f[0] === l.id && f[1] <= k && f[2] >= k), cell = (l, k) => S.D.v[l.id + '|' + k], val = (l, k) => { const v = cell(l, k); return v ? v.s : cov(l, k) ? 0 : null; };
  const days = () => { const o = []; for (let k = S.a; k <= S.b && o.length < 92; k = add(k, 1)) o.push(k); return o; };
  const groups = () => { const m = new Map(); S.D.lanes.forEach(l => { if (!m.has(l.operation)) m.set(l.operation, []); m.get(l.operation).push(l); }); return [...m.entries()]; };
  const ONM = {MT: 'Modern Trade Colombo', MTK: 'Modern Trade Kandy', ICE: 'Ice Tube', AMB: 'Ambewela', CBL: 'CBL (all)', DEP: 'GT Gothatuwa', KDY: 'GT Kandy', PLT: 'PLT', JFN: 'Jaffna'}, opName = o => { if (ONM[o]) return ONM[o]; const x = ops.find(z => z.code === o); return x ? x.name : o; }, tot = (ls, ks) => { const v = ls.flatMap(l => ks.map(k => val(l, k))).filter(x => x != null); return v.length ? sum(v) : null; };
  const title = () => S.mode === 'month' ? MN[Number(S.a.slice(5, 7)) - 1] + ' ' + S.a.slice(0, 4) : dm(S.a) + ' to ' + dm(S.b), lastDay = l => S.D.files.filter(f => f[0] === l.id).map(f => f[2]).sort().pop() || '';

  const inSel = l => (!S.op || l.operation === S.op) && (!S.lane || l.id === S.lane), selName = () => { const l = S.lane && S.D.lanes.find(x => x.id === S.lane); return l ? l.name : opName(S.op); };
  // ---------- the page ----------
  function paint() {
    const K = days(), G = groups(), ed = canAny('edit'), all = S.D.lanes, L = all.filter(inSel), Q = S.day ? [S.day] : K;
    const T = tot(L, Q) || 0, dayT = K.map(k => tot(L, [k]) || 0), busy = K.filter((k, i) => dayT[i] > 0), best = dayT.indexOf(Math.max(...dayT, 0)), n = L.reduce((s, l) => s + Q.reduce((z, k) => z + ((cell(l, k) || {}).n || 0), 0), 0);
    let now = 0, old = 0, pairs = 0; if (S.mode !== 'own') L.forEach(l => Q.forEach(k => { const p = prevOf(k); if (p && cov(l, k) && cov(l, p)) { now += val(l, k); old += val(l, p); pairs++; } }));   // only days that both periods have
    const ch = pairs > L.length * 2 && old > 0 ? Math.round((now / old - 1) * 100) : null;
    const fact = (b, s) => '<div class="bn-f"><b class="n">' + b + '</b><span>' + s + '</span></div>';
    $('page').innerHTML = '<div class="bn" id="bkPg"><section class="bn-hero" aria-label="Collection"><div class="bn-top"><div class="bn-seg" role="group" aria-label="Period">' + [['week', 'Week'], ['month', 'Month'], ['own', 'My dates']].map(m => '<button data-m="' + m[0] + '" aria-pressed="' + (S.mode === m[0]) + '">' + m[1] + '</button>').join('') + '</div>'
      + (S.mode === 'own' ? '<span class="bn-own"><input type="date" id="bkF" aria-label="From" value="' + S.a + '"> <input type="date" id="bkE" aria-label="To" value="' + S.b + '"></span>' : '<button class="bn-g" id="bkP" aria-label="Earlier">&lsaquo;</button><b>' + title() + '</b><button class="bn-g" id="bkN" aria-label="Later"' + (S.b >= today() ? ' disabled' : '') + '>&rsaquo;</button>')
      + '<span class="sp"></span>' + (ed ? '<button class="bn-g hot" id="bkU">+ Bank statements</button>' : '') + '<button class="bn-g" id="bkX">Excel</button><button class="bn-g" id="bkR">Print</button></div>'
      + (ed ? '<div id="bkBox"' + (S.open ? '' : ' hidden') + '><div class="bn-drop" id="bkDrop"><b>Drop all the bank files here</b> &nbsp;or&nbsp; <label class="bn-g hot" style="cursor:pointer">Choose files<input type="file" id="bkFiles" multiple accept=".csv,.xls,.xlsx" hidden></label><div style="margin-top:10px;color:#c6d0f5;font-size:12.5px">Commercial .xlsx, DFCC .xls, Seylan .csv, with the names the bank gives. The same days again are replaced, never doubled.</div></div><div id="bkUp" role="status"></div></div>' : '')
      + '<div class="bn-sum"><div><div class="l">Customer money in, ' + (S.day ? dw(S.day) + ' ' + dm(S.day) : title()) + (S.op ? ', ' + esc(selName()) : '') + (S.day || S.op ? '<button class="bn-flt" id="bkAll">Show everything &times;</button>' : '') + '</div><div class="big n" id="bkBig">Rs ' + money(T) + '</div></div>'
      + (S.day ? '' : fact(mn(busy.length ? sum(dayT) / busy.length : 0), 'average of ' + busy.length + ' days with money') + (dayT[best] ? fact(dw(K[best]) + ' ' + Number(K[best].slice(8)) + ', ' + mn(dayT[best]), 'strongest day') : '')) + fact(n.toLocaleString('en-US'), 'receipts') + (ch == null ? '' : fact((ch >= 0 ? '&#9650; +' : '&#9660; ') + ch + '%', 'against the same days last ' + S.mode)) + '</div>'
      + sky(K, L, dayT) + '<div class="bn-key">' + BANKS.filter(b => all.some(l => bank(l) === b && tot([l], K))).map(b => '<span><i style="background:' + col(b) + '"></i>' + b + '</span>').join('') + '<span>Click a day to open it</span></div></section>'
      + '<section class="bn-c"><div class="bn-hd"><h3>Collection by operation, day by day</h3><span class="bn-seg2" role="group" aria-label="Rows"><button data-by="acc" aria-pressed="' + (S.by === 'acc') + '">With bank accounts</button><button data-by="op" aria-pressed="' + (S.by === 'op') + '">Operations only</button></span></div><div class="bn-sc" id="bkGr" tabindex="0" role="region" aria-label="Collection by operation and day">' + grid(G, K) + '</div></section>'
      + '<div class="bn-two"><section class="bn-c"><div class="bn-hd"><h3>Biggest receipts</h3><span class="sub" id="bkTs"></span></div><div id="bkTop"><div class="hint">Loading...</div></div></section>'
      + '<section class="bn-c"><div class="bn-hd"><h3>How customers paid</h3><span class="sub">read from the bank text</span></div>' + ways(L, Q, T) + '</section></div>'
      + '<section class="bn-c"><div class="bn-hd"><h3>Statements in the system</h3><span class="sub">last day of each account</span></div>' + chips(all) + foot() + '</section></div><div id="bkDoc"></div>';
    bind(K); top(); if (S.T !== T) count(T); S.T = T;
  }
  function sky(K, L, dayT) {
    const mx = Math.max(...dayT, 1), tall = dayT.indexOf(Math.max(...dayT)), few = K.length <= 10;
    const same = S.drawn === S.a + S.b; S.drawn = S.a + S.b; return '<div class="bn-sky' + (same ? ' bn-still' : '') + (S.day ? ' bn-dim' : '') + (K.length > 20 ? ' bn-many' : '') + '">' + K.map((k, i) => { const B = BANKS.map(b => [b, sum(L.filter(l => bank(l) === b).map(l => val(l, k)))]).filter(x => x[1] > 0);
      return '<button class="bn-bar' + (S.day === k ? ' on' : '') + (pd(k).getDay() % 6 ? '' : ' we') + '" data-k="' + k + '" aria-pressed="' + (S.day === k) + '" aria-label="' + dw(k) + ' ' + dm(k) + ', Rs ' + money(dayT[i]) + '"><span class="st">' + (dayT[i] && (few || i === tall) ? '<span class="t">' + mn(dayT[i]) + '</span>' : '') + B.reverse().map(x => '<i style="height:' + Math.max(x[1] / mx * 88, .6).toFixed(2) + '%;background:' + col(x[0]) + ';animation-delay:' + i * 14 + 'ms"></i>').join('') + '</span><span class="d">' + Number(k.slice(8)) + '<br><span>' + dw(k).slice(0, few ? 3 : 1) + '</span></span></button>'; }).join('') + '</div>';
  }
  function ways(L, Q, T) {
    const w = {}; L.forEach(l => Q.forEach(k => { const c = cell(l, k); if (c) Object.keys(c.w).forEach(x => w[x] = (w[x] || 0) + c.w[x]); })); const A = Object.keys(w).sort((a, b) => w[b] - w[a]), mx = Math.max(...A.map(a => w[a]), 1);
    return A.map(a => '<div class="bn-way"><span>' + WAYS[a] + '</span><span class="tr"><i style="width:' + Math.max(w[a] / mx * 100, .8) + '%"></i></span><span class="n"><b>' + mn(w[a]) + '</b> <span class="sub">' + (w[a] / T * 100).toFixed(w[a] / T < .01 ? 1 : 0) + '%</span></span></div>').join('') || '<div class="hint">No customer money in these days.</div>';
  }
  // operations and their bank accounts down the left side, one column per day; every operation row is a small vertical chart of its own
  function grid(G, K) {
    const all = S.D.lanes, hot = k => S.day === k ? ' dy' : '', we = k => pd(k).getDay() % 6 ? '' : ' we';
    const td = (ls, k, o, l, mx) => { const v = tot(ls, [k]), c = hot(k) + we(k); if (v == null) return '<td class="no' + c + '">no file</td>'; if (!v) return '<td class="q' + c + '">-</td>';
      return '<td role="button" tabindex="0" class="' + c + '" data-k="' + k + '" data-o="' + esc(o) + '" data-l="' + (l || '') + '">' + (mx ? '<i style="height:' + Math.max(v / mx * 30, 1.5).toFixed(1) + 'px"></i>' : '') + money0(v) + '</td>'; };
    const row = (cls, name, ls, o, l, mx) => '<tr class="' + cls + '"><th scope="row">' + name + '</th><td class="sum">' + (tot(ls, K) == null ? '' : money0(tot(ls, K))) + '</td>' + K.map(k => td(ls, k, o, l, mx)).join('') + '</tr>';
    return '<table class="bn-gr"><thead><tr><th>Operation</th><th class="sum">Total</th>' + K.map(k => '<th class="' + hot(k) + we(k) + '"><button data-dk="' + k + '" aria-pressed="' + (S.day === k) + '"><b>' + Number(k.slice(8)) + '</b> ' + dw(k) + '</button></th>').join('') + '</tr></thead><tbody>'
      + G.map(([o, ls]) => { const has = ls.some(l => lastDay(l)), d = K.map(k => tot(ls, [k]) || 0), nm = '<button class="nm" data-o="' + esc(o) + '" aria-pressed="' + (S.op === o) + '">' + esc(opName(o)) + '</button>';
        if (!has) return '<tr class="op off"><th scope="row">' + esc(opName(o)) + '</th><td class="sum">-</td><td class="no" colspan="' + K.length + '"><span>No bank statement yet: ' + esc(ls.map(l => l.name).join(', ')) + '</span></td></tr>';
        return row('op' + (S.op === o ? ' on' : ''), nm, ls, o, '', Math.max(...d, 1)) + (S.by === 'acc' ? ls.map(l => lastDay(l) ? row('ac', '<i style="background:' + col(bank(l)) + '"></i>' + esc(l.name), [l], o, l.id) : '<tr class="ac"><th scope="row"><i style="background:' + col(bank(l)) + '"></i>' + esc(l.name) + '</th><td class="sum">-</td><td class="no" colspan="' + K.length + '"><span>not uploaded</span></td></tr>').join('') : ''); }).join('')
      + '<tr class="all"><th scope="row">Total</th><td class="sum">' + money0(tot(all, K) || 0) + '</td>' + K.map(k => { const v = tot(all, [k]); return '<td class="' + hot(k) + '">' + (v ? money0(v) : '-') + '</td>'; }).join('') + '</tr></tbody></table>';
  }
  const chips = all => { const mx = all.map(lastDay).sort().pop() || ''; return '<div class="bn-chips">' + all.map(l => { const d = lastDay(l); return d ? '<span class="' + (d >= add(mx, -2) ? 'ok' : 'old') + '">' + esc(l.name) + ' <b>' + dm(d) + '</b></span>' : '<span class="no">' + esc(l.name) + ', not uploaded</span>'; }).join('') + '</div>'; };
  function foot() {
    const O = S.D.other.filter(x => x[1] >= S.a && x[1] <= S.b);
    return '<p class="sub" style="margin:12px 0 0">Money that only moved between Iceman accounts is not counted. A DFCC cheque counts on the day it cleared.</p>' + (O.length ? '<details style="margin-top:8px"><summary class="sub" style="cursor:pointer">' + O.length + ' other amounts that are not from customers, Rs ' + money(sum(O.map(x => Number(x[2])))) + ' (not counted)</summary><ul class="bn-rc">' + O.map(x => '<li><span class="k"></span><span class="x">' + esc(x[3]) + '<div class="sub">' + esc((S.D.lanes.find(l => l.id === x[0]) || {}).name || '') + ', ' + dm(x[1]) + '</div></span><b class="n">' + money(Number(x[2])) + '</b></li>').join('') + '</ul></details>' : '');
  }
  async function top() {
    const my = S.tq = (S.tq || 0) + 1; $('bkTs').textContent = (S.op ? selName() + ', ' : '') + (S.day ? dm(S.day) : title());
    try { const r = await rpc('bk_top', {p_from: S.day || S.a, p_to: S.day || S.b, p_op: S.op || null, p_lane: S.lane || null, p_n: S.day ? 300 : 12}); if (my !== S.tq || !$('bkTop')) return;
      $('bkTop').innerHTML = r.length ? '<ul class="bn-rc">' + r.map((x, i) => { const l = S.D.lanes.find(z => z.id === x.lane) || {name: ''}; return '<li><span class="k">' + (i + 1) + '</span><span class="x">' + esc(x.txt) + '<div class="sub">' + esc(l.name) + ', ' + dm(x.day) + ', ' + (WAYS[x.way] || '') + '</div></span><b class="n">' + money(x.cr) + '</b></li>'; }).join('') + '</ul>' : '<div class="hint">No receipts.</div>'; }
    catch (e) { if ($('bkTop')) $('bkTop').innerHTML = '<div class="err">' + esc(e.message) + '</div>'; }
  }
  function count(T) {   // the total runs up once when it changes
    const e = $('bkBig'), t0 = performance.now(); if (!T || matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden) return;
    const f = t => { const p = Math.min((t - t0) / 800, 1); if (!e.isConnected) return; e.textContent = 'Rs ' + money(p === 1 ? T : r2(T * (1 - Math.pow(1 - p, 4)))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(() => e.textContent = 'Rs ' + money(T), 1200);
  }
  let tip = null;
  const showTip = (h, e) => { if (!tip) { tip = document.createElement('div'); tip.className = 'bn-tip bn noprint'; tip.style.display = 'block'; document.body.appendChild(tip); } tip.hidden = false; tip.style.display = 'block'; tip.innerHTML = h; const w = tip.offsetWidth, x = Math.min(e.clientX + 14, innerWidth - w - 8); tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, Math.min(e.clientY + 16, innerHeight - tip.offsetHeight - 8)) + 'px'; }, hideTip = () => { if (tip) { tip.hidden = true; tip.style.display = 'none'; } };
  function bind(K) {
    hideTip(); const P = $('bkPg'), go2 = (m, k) => { S.day = ''; S.gx = null; setRange(m, k); load(); }, pick = (k, o, l) => { S.day = k; S.op = o; S.lane = l || 0; paint(); };
    P.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const m = b.dataset.m; if (m === 'own') { S.mode = 'own'; S.day = ''; load(); } else go2(m, S.day || (S.b > today() ? (S.D.files.map(f => f[2]).filter(d => d >= S.a && d <= S.b).sort().pop() || S.a) : m === 'week' ? (S.D.files.map(f => f[2]).filter(d => d >= S.a && d <= S.b).sort().pop() || S.b) : S.b)); });
    if ($('bkP')) { $('bkP').onclick = () => go2(S.mode, add(S.a, -1)); $('bkN').onclick = () => go2(S.mode, add(S.b, 1)); }
    if ($('bkF')) { const rg = () => { const a = $('bkF').value, b = $('bkE').value; if (a < '2020' || b < '2020') return; S.a = a; S.b = b < a ? a : b > add(a, 91) ? add(a, 91) : b; S.day = ''; S.gx = null; load(); }; $('bkF').onchange = rg; $('bkE').onchange = rg; }
    if ($('bkAll')) $('bkAll').onclick = () => pick('', '');
    $('bkX').onclick = xlsx; $('bkR').onclick = () => window.print();
    P.querySelectorAll('.bn-bar').forEach(b => { const k = b.dataset.k; b.onclick = () => pick(S.day === k ? '' : k, S.op, S.lane); b.onmouseleave = hideTip;
      b.onmousemove = e => { const L = S.D.lanes.filter(inSel), t = tot(L, [k]); showTip('<b>' + dw(k) + ' ' + dm(k) + '</b>' + (t == null ? 'No statement' : 'Rs ' + money(t) + BANKS.map(x => [x, tot(L.filter(l => bank(l) === x), [k])]).filter(x => x[1]).map(x => '<div><i style="background:' + col(x[0]) + '"></i>' + x[0] + ' ' + money0(x[1]) + '</div>').join('')), e); }; });
    P.querySelectorAll('.bn-gr .nm').forEach(b => b.onclick = () => pick(S.day, S.op === b.dataset.o && !S.lane ? '' : b.dataset.o)); P.querySelectorAll('[data-dk]').forEach(b => b.onclick = () => pick(S.day === b.dataset.dk ? '' : b.dataset.dk, S.op, S.lane));
    const gr = $('bkGr'); if (S.gx == null) { const th = K.reduce((m, k, i) => S.D.lanes.some(l => val(l, k)) ? i : m, 0); S.gx = Math.max(0, (th + 1) * 88 + 360 - gr.clientWidth); } gr.scrollLeft = S.gx; gr.onscroll = () => S.gx = gr.scrollLeft;   // opens at the newest day
    P.querySelectorAll('[data-by]').forEach(b => b.onclick = () => { S.by = b.dataset.by; paint(); });
    P.querySelectorAll('.bn-gr td[role=button]').forEach(t => { t.onclick = () => { pick(t.dataset.k, t.dataset.o, Number(t.dataset.l)); $('bkTop').parentElement.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }; t.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.onclick(); } }; });
    if ($('bkU')) { $('bkU').onclick = () => { S.open = !S.open; $('bkBox').hidden = !S.open; }; const take = f => { f = [...f]; if (f.length && !S.busy) upload(f); }; $('bkFiles').onchange = e => take(e.target.files);
      const d = $('bkDrop'); d.ondragover = e => { e.preventDefault(); d.classList.add('on'); }; d.ondragleave = () => d.classList.remove('on'); d.ondrop = e => { e.preventDefault(); d.classList.remove('on'); take(e.dataTransfer.files); }; up(); }
  }

  // ---------- Excel and print ----------
  function book() {
    const G = groups().filter(g => !S.op || g[0] === S.op), K = days(), n = K.length, cn = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; }, A = 4, T = (t, s) => ({t, s}), subs = []; let r = 5, z = 0;
    const grid = [[T('Iceman - Customer collection from the bank statements', 1)], [T(title() + '. Rs. Fund transfers between Iceman accounts are not included. Blank = no statement for that day.', 2)], [], [], ['Account', 'A/C No', 'Operation', 'Accountant'].map(x => T(x, 3)).concat(K.map(k => T(dw(k) + ' ' + dm(k).slice(0, 5), 3)), [T('Total', 3)])];
    G.forEach(([o, ls]) => { const a = r + 1; ls.forEach(l => { r++; grid.push([T(l.name, 4), T(l.acc_no, 4), T(l.operation, 4), T(l.officer || '', 4)].concat(K.map(k => { const v = val(l, k); return v == null ? T('', 4) : {v, s: 5}; }), [{f: 'SUM(' + cn(A) + r + ':' + cn(A + n - 1) + r + ')', v: tot([l], K) || 0, s: 5}])); }); r++; subs.push(r);
      grid.push([T(opName(o) + ' total', 17), T('', 17), T('', 17), T('', 17)].concat(K.map((k, i) => ({f: 'SUM(' + cn(A + i) + a + ':' + cn(A + i) + (r - 1) + ')', v: tot(ls, [k]) || 0, s: 18})), [{f: 'SUM(' + cn(A) + r + ':' + cn(A + n - 1) + r + ')', v: tot(ls, K) || 0, s: 18}])); });
    const all = G.flatMap(g => g[1]); grid.push([T('Total', 10), T('', 10), T('', 10), T('', 10)].concat([...K, null].map((k, i) => ({f: subs.map(x => cn(A + i) + x).join('+'), v: tot(all, k ? [k] : K) || 0, s: 11}))));
    return ['Collection ' + S.a + ' to ' + S.b + '.xlsx', 'Collection', grid, [], [30, 20, 11, 18].concat(Array(n).fill(15), [17]), 5];
  }
  const xlsx = () => { if (S.D && S.D.lanes.length) ccXlsx(...book()); };
  function doc() {   // page 1 = days by operation, page 2 = totals by account
    const G = groups().filter(g => (!S.op || g[0] === S.op) && tot(g[1], days()) != null), K = days().filter(k => G.some(g => tot(g[1], [k]) != null)), all = G.flatMap(g => g[1]), c = v => '<td class="n">' + (v == null ? '' : v ? money(v) : '-') + '</td>';
    const hd = (t, s) => '<h1>' + t + '</h1><div class="s">' + title() + '. ' + s + ' Rs, from the bank statements. Fund transfers between Iceman accounts are not included. Blank = no statement.</div>';
    return hd('Customer Collection', 'Day by day.') + '<table><thead><tr><th>Day</th>' + G.map(g => '<th class="n">' + esc(opName(g[0])) + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>' + K.map(k => '<tr><td>' + dw(k) + ' ' + dm(k) + '</td>' + G.map(g => c(tot(g[1], [k]))).join('') + c(tot(all, [k])) + '</tr>').join('') + '<tr class="tot"><td>Total</td>' + G.map(g => c(tot(g[1], K))).join('') + c(tot(all, K)) + '</tr></tbody></table>'
      + '<div style="break-before:page">' + hd('Customer Collection by Account', 'Totals.') + '<table><thead><tr><th>Account</th><th>A/C No</th><th>Accountant</th><th>Last statement day</th><th class="n">Collection</th></tr></thead><tbody>' + G.map(([o, ls]) => ls.map(l => '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.acc_no) + '</td><td>' + esc(l.officer || '') + '</td><td>' + (lastDay(l) ? dm(lastDay(l)) : 'not uploaded') + '</td>' + c(tot([l], K)) + '</tr>').join('') + '<tr class="sub"><td colspan="4">' + esc(opName(o)) + ' total</td>' + c(tot(ls, K)) + '</tr>').join('') + '<tr class="tot"><td colspan="4">Total</td>' + c(tot(all, K)) + '</tr></tbody></table></div>';
  }
  window.addEventListener('beforeprint', () => { if (mod === 'collection' && $('bkDoc') && S.D) { $('bkDoc').innerHTML = doc(); document.body.classList.add('bkPr'); } });
  window.addEventListener('afterprint', () => document.body.classList.remove('bkPr'));
  function card(m) {
    setTimeout(async () => { try { const k = today(), D = await rpc('bk_view', {p_from: add(k, -14), p_to: k}), by = {}; D.days.forEach(x => by[x[1]] = (by[x[1]] || 0) + Number(x[3])); const t = Object.keys(by).sort().pop(), el = $('card-collection'); if (el && t) el.innerHTML += '<div style="font-size:20px;font-weight:700;margin-top:6px">Rs ' + money0(by[t]) + '</div><div class="hint">customer money in on ' + dm(t) + '</div>'; } catch (e) {} }, 0);
    return '<div class="card mcard" data-mod="collection" data-go="items" id="card-collection"><b>Account &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div></div>';
  }
  window.BK_TEST = {S, parse, csvRows, readFile, book, doc, setRange};
  window.MODULE_PAGES.collection = {items: load, dash: load, report: load, card};
})();
