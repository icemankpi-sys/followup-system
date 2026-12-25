// Iceman IMS - Daily Collection and Cash Flow sections (2026-11-01)
// Loaded before the main script. Uses the main script's globals at run time only (api, $, esc, money, money0, op, lvl, rank, opsFor, bars, go).
(function () {
  const css = document.createElement('style');
  css.textContent = `
.chart{width:100%;height:auto;display:block}.chart .gl{stroke:var(--line)}.chart .ax{fill:var(--muted);font-size:11px}.chart .pl{fill:var(--ink2);font-size:10px}
.chart .b-ok{fill:var(--primary)}.chart .b-bad{fill:var(--accent)}.chart .b-out{fill:var(--danger)}.chart .ln{fill:none;stroke:var(--danger);stroke-width:2;stroke-dasharray:5 4}
.chart .s1{fill:none;stroke:var(--primary);stroke-width:2.2}.chart .s2{fill:none;stroke:var(--accent);stroke-width:2.2;stroke-dasharray:6 4}.chart .s3{fill:none;stroke:var(--ok);stroke-width:2.2}
.chart .dt{fill:var(--danger)}.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:4px}.legend i{display:inline-block;width:14px;height:4px;border-radius:2px;margin-right:5px;vertical-align:middle}
.cin,.tin{width:100px;text-align:right;padding:4px 6px}.cin.ok,.tin.ok{border-color:var(--ok);background:var(--ok-soft)}.cin.bad,.tin.bad{border-color:var(--danger);background:var(--danger-soft)}
.wknav{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px}.wknav b{min-width:220px;text-align:center}
.hm td{text-align:center;font-size:12px;padding:5px 4px;min-width:44px}.hm .h-g{background:var(--ok-soft);color:var(--ok);font-weight:700}.hm .h-a{background:var(--warn-soft);color:var(--warn);font-weight:700}.hm .h-r{background:var(--danger-soft);color:var(--danger);font-weight:700}.hm .h-n{color:var(--muted)}
.subtabs{display:flex;gap:6px;margin:8px 0}.subtabs button{border:1px solid var(--line2);background:var(--surface);border-radius:20px;padding:5px 14px;cursor:pointer}.subtabs button.on{background:var(--primary);color:var(--primary-ink);border-color:var(--primary)}
.ins{margin:4px 0;padding:6px 10px;border-radius:8px;background:var(--surface2);font-size:13px}.ins.r{border-left:4px solid var(--danger)}.ins.g{border-left:4px solid var(--ok)}.ins.a{border-left:4px solid var(--accent)}
.up{color:var(--ok);font-weight:700}.down{color:var(--danger);font-weight:700}
tr.tot td{font-weight:700;background:var(--surface2)}tr.grp td{background:var(--primary-soft);color:var(--primary);font-weight:700}tr.sub td{background:#fff1c2;color:#5a3d00;font-weight:700;border-top:1px solid #e6c766;border-bottom:2px solid #e6c766}
/* v7.24 (Oshan, 2026-12-10): coloured totals + every second account row highlighted */
tr.csh td,table.adoc-t tr.csh td{background:#e3f4e8;color:#0b4d2c;font-weight:700}tr.z td{background:#eef3ff}table.ccGrid tr.tot td{background:#1d1f63;color:#fff}table.ccGrid tr.tot td .up,table.ccGrid tr.tot td .down{color:#fff}
table.adoc-t tr.z td{background:#eef3ff}table.adoc-t tr.sub td{background:#fff1c2;color:#5a3d00;font-weight:700}
table.adoc-t tr.sub td,table.adoc-t tr.csh td,table.adoc-t tr.z td,table.adoc-t tr.tot td,table.ccGrid tr td{-webkit-print-color-adjust:exact;print-color-adjust:exact}
/* v5.9 (2026-11-17): Account reports as professional documents: document number, period, scope, summary table, numbered sections, notes, signatures */
.adoc{background:#fff;color:#14181f;border:1px solid #c9cfdb;border-radius:6px;padding:22px 26px 18px;margin:8px 0 14px;max-width:1180px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.adoc-h{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;flex-wrap:wrap;border-bottom:3px double #1d1f63;padding-bottom:10px;margin-bottom:6px}
.adoc-co{font-size:11px;letter-spacing:.8px;text-transform:uppercase;color:#2e3192;font-weight:700}
.adoc h2.pt{margin:3px 0 2px;color:#1d1f63}.adoc .hint{color:#4b5563}
table.adoc-meta{width:auto;border-collapse:collapse;font-size:12px;margin:0}table.adoc-meta td{border:0;padding:2px 0 2px 12px;background:none}
table.adoc-meta td:first-child{color:#5b6475;text-align:right}table.adoc-meta td:last-child{font-weight:700;color:#14181f}
h3.adoc-s{font-size:12.5px;text-transform:uppercase;letter-spacing:.6px;color:#1d1f63;margin:16px 0 5px;padding-bottom:3px;border-bottom:1px solid #c9cfdb}
table.adoc-t{width:100%;border-collapse:collapse;font-size:12.5px;margin:2px 0 6px;color:#14181f}
table.adoc-t th{background:#eceff7;color:#1d1f63;border:1px solid #9aa3b5;padding:5px 7px;text-align:left;font-weight:700;white-space:normal;position:static}
table.adoc-t td{border:1px solid #c9cfdb;padding:4px 7px;background:#fff;color:#14181f}
table.adoc-t .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
table.adoc-t tr.grp td{background:#f3f5fa;color:#1d1f63;font-weight:700}
table.adoc-t tr.tot td{font-weight:700;background:#1d1f63;color:#fff;border-top:2px solid #1d1f63}
table.adoc-t td.sm{font-size:11px;color:#374151}
table.adoc-sum th{text-align:center;font-size:11.5px}table.adoc-sum td{text-align:center;font-size:15px;font-weight:700;padding:7px 6px}
.adoc-n{font-size:11.5px;color:#374151;margin-top:12px}.adoc-n ol{margin:3px 0 0 18px;padding:0}.adoc-n li{margin:1px 0}
.adoc-sign{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin-top:38px;font-size:12px;color:#14181f}
.adoc-sign div{border-top:1px dotted #444;padding-top:4px;font-weight:700}.adoc-sign small{display:block;font-weight:400;color:#5b6475;margin-top:12px}
.adoc-f{font-size:10.5px;color:#6b7280;border-top:1px solid #dde1ea;margin-top:16px;padding-top:6px}
@media print{
  .adoc{border:0!important;border-radius:0;padding:0!important;margin:0!important;max-width:none;box-shadow:none!important}
  table.adoc-t{font-size:9.5pt}table.adoc-t th,table.adoc-t td{padding:3px 5px!important}
  table.adoc-t th{background:#e9e9e9!important;color:#000!important;border:1px solid #555!important}
  table.adoc-t td{border:1px solid #777!important;color:#000!important}
  table.adoc-t tr.grp td{background:#f2f2f2!important;color:#000!important}table.adoc-t tr.tot td{background:#1d1f63!important;color:#fff!important;border-top:2px solid #000!important}
  table.adoc-t tr.sub td{background:#fff1c2!important;color:#000!important}table.adoc-t tr.csh td{background:#e3f4e8!important;color:#000!important}table.adoc-t tr.z td{background:#eef3ff!important}
  h3.adoc-s{color:#000;border-bottom-color:#777;break-after:avoid}.adoc-co,.adoc-n,.adoc-sign,.adoc-sign small,.adoc-f,table.adoc-meta td{color:#000!important}
  .adoc-h{border-bottom-color:#000}.adoc-sign{break-inside:avoid}
}`;
  document.head.appendChild(css);

  // ---------- v7.18 (2026-12-05): Daily Collection "Print A4" = an official company document ----------
  // On print, the week table is rebuilt as a plain document (#ccDoc, .adoc[data-official]: logo, document number, summary, table, notes;
  // no tiles, buttons, IMS header or signature block); everything else on the page is hidden. It is fitted to ONE A4 page below.
  const ccCss = document.createElement('style');
  ccCss.textContent = '#ccDoc{display:none}body.ofMs #ccDoc{display:block}@media print{body.ccPr #ccDoc{display:block!important}body.ccPr #page>*:not(#ccDoc){display:none!important}}';
  document.head.appendChild(ccCss);
  // v7.17 (2026-12-05): official one-page report (Finance week report): .adoc[data-official] prints as a plain company document on ONE A4 page,
  // without the IMS print header / footer (ims-print.js skips them), with the Iceman logo, portrait or landscape (whichever gives the larger print).
  const ofR = ['.adoc[data-official]{border:0!important;border-radius:0;padding:0!important;margin:0!important;max-width:none!important;box-shadow:none!important}',
    '.adoc[data-official] .adoc-h{flex-wrap:nowrap!important;align-items:center!important}', '.adoc[data-official] .adoc-h>div{flex:1}', '#page .adoc[data-official] table.adoc-meta{flex:none;width:auto!important;min-width:0!important}', '.adoc[data-official] .adoc-logo{display:block!important;height:50px;width:auto;flex:none}',
    '.adoc[data-official] table.adoc-t{font-size:9.5pt}', '.adoc[data-official] table.adoc-t th{padding:3px 5px!important}', '.adoc[data-official] table.adoc-t td{padding:3px 5px!important}',
    '.adoc[data-official] .adoc-n{margin-top:8px}'];
  const ofCss = document.createElement('style');
  ofCss.textContent = '.adoc-logo{display:none}@media print{' + ofR.map(r => 'body.ofPr ' + r).join('') + '}' + ofR.map(r => 'body.ofMs ' + r).join('');
  document.head.appendChild(ofCss);
  // px inside the page margins (12 / 10 / 14 mm): landscape 277 x 184 mm, portrait 190 x 271 mm
  const PG = {landscape: {w: 1047, h: 695, mh: '182mm'}, portrait: {w: 718, h: 1024, mh: '269mm'}};
  // zoom that fits el on one page of W x H px; the width is widened as the zoom drops so the block still fills the page width
  function fitTo(el, W, H) {
    let z = 1, zw = 1;   // zw (v11.2): a table that is wider than the page also makes the print smaller, so no column is cut
    for (let k = 0; k < 4; k++) { el.style.width = Math.round(W / z) + 'px'; if (el.scrollWidth > el.clientWidth + 1) zw = Math.min(zw, W / el.scrollWidth); z = Math.min(zw, H / el.scrollHeight); }
    el.style.width = Math.round(W / z) + 'px'; z = Math.min(z, zw, H / el.scrollHeight) * 0.93;   // screen measure runs a little short of the printed height
    el.style.width = ''; return z;
  }
  window.addEventListener('beforeprint', () => {
    if ($('ccSheet') && C.pr && $('page')) {   // Daily Collection week table: print the official document instead of the entry screen
      const d = document.createElement('div'); d.id = 'ccDoc'; d.innerHTML = ccDocHtml(); $('page').appendChild(d); document.body.classList.add('ccPr');
    }
    const off = document.querySelector('#page .adoc[data-official]');
    if (!off) return;
    let sel, z, orient;
    {
      const logo = document.querySelector('#app header .brand img'), hd = off.querySelector('.adoc-h');
      if (logo && hd && !hd.querySelector('.adoc-logo')) { const im = document.createElement('img'); im.className = 'adoc-logo'; im.alt = 'Iceman'; im.src = logo.getAttribute('src'); hd.insertBefore(im, hd.firstChild); }
      document.body.classList.add('ofPr', 'ofMs');
      const zp = fitTo(off, PG.portrait.w, PG.portrait.h), zl = fitTo(off, PG.landscape.w, PG.landscape.h);
      orient = zp >= zl * 0.92 ? 'portrait' : 'landscape'; z = orient === 'portrait' ? zp : zl;   // portrait when it is about as large
      document.body.classList.remove('ofMs'); sel = 'body.ofPr #page .adoc[data-official]';
    }
    document.body.dataset.printOrient = orient;   // ims-print.js uses it for @page size
    const st = document.createElement('style'); st.id = 'ccPrSt';
    // Chrome paginates a zoomed block by its unzoomed height, which left a blank 2nd page: the page box is held to one A4 height
    st.textContent = '@media print{' + sel + '{width:' + Math.round(PG[orient].w / z) + 'px!important;zoom:' + z.toFixed(3) + '}'
      + '.shell,html #content,#page{padding:0!important;margin:0!important}body,#app,#content,#page{max-height:' + PG[orient].mh + '!important;overflow:hidden!important}}';
    document.head.appendChild(st);
  });
  window.addEventListener('afterprint', () => {
    document.querySelectorAll('#ccDoc, #page .adoc-logo').forEach(s => s.remove());
    const st = $('ccPrSt'); if (st) st.remove();
    document.body.classList.remove('ccPr', 'ofPr', 'ofMs'); delete document.body.dataset.printOrient;
  });

  // ---------- v5.9 document helpers (Account reports) ----------
  // Amounts in Rs; a negative amount is shown in brackets, accounting style. Every report gets a document number from its type and period.
  const am = v => v == null || v === '' ? '' : Number(v) < 0 ? '(' + money0(-Number(v)) + ')' : money0(Number(v));
  const tdA = v => '<td class="n"' + (v == null || v === '' || !isFinite(v) ? '' : ' data-v="' + Number(v) + '"') + '>' + am(v) + '</td>';   // v7.26: data-v = exact amount for the Excel download
  function docOpen(o) {
    const meta = [['Document No', o.ref], ['Period', o.period], ['Scope', o.scope], ['Basis', o.basis]].filter(x => x[1]);
    return '<div class="adoc"' + (o.official ? ' data-official' : '') + '><div class="adoc-h"><div><div class="adoc-co">Iceman Cold Chain Services · Iceman Distributors · ' + esc(o.dept || 'Accounts') + '</div><h2 class="pt">' + o.title + '</h2><div class="hint">' + o.sub + '</div></div>'
      + '<table class="adoc-meta">' + meta.map(x => '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td></tr>').join('') + '</table></div>';
  }
  const docSum = items => '<table class="adoc-t adoc-sum"><tr>' + items.map(x => '<th>' + x[0] + '</th>').join('') + '</tr><tr>' + items.map(x => '<td>' + x[1] + '</td>').join('') + '</tr></table>';
  const docSec = (n, t) => '<h3 class="adoc-s">' + n + '. ' + t + '</h3>';
  const docNotes = a => '<div class="adoc-n"><b>Notes</b><ol>' + a.map(x => '<li>' + x + '</li>').join('') + '</ol></div>';
  const docSign = roles => '<div class="adoc-sign">' + roles.map(r => '<div>' + r + '<small>Name / Signature / Date</small></div>').join('') + '</div>';
  const docEnd = () => '<div class="adoc-f">System-generated document from Iceman IMS. Figures are as entered by the accounts teams up to the time of printing. Amounts in Sri Lankan Rupees; amounts in brackets are negative.</div></div>';
  const SIGN_ACC = ['Prepared by (Accountant)', 'Checked by (Finance Manager)', 'Approved by (Director)'];
  const SIGN_FIN = ['Prepared by (Finance)', 'Checked by (Finance Manager)', 'Approved by (Director)'];
  const scopeTxt = () => op ? 'Operation ' + esc(op) : 'All operations';

  // ---------- dates ----------
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const pd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const monday = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
  const isoW = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + 3 - (x.getDay() + 6) % 7); const w1 = new Date(x.getFullYear(), 0, 4); return 1 + Math.round(((x - w1) / 864e5 - 3 + (w1.getDay() + 6) % 7) / 7); };
  const wkLabel = ws => 'W' + isoW(ws);
  const fmtD = d => d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'});
  const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const short = v => { const a = Math.abs(v); return a >= 1e6 ? (v / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e3 ? Math.round(v / 1e3) + 'K' : String(Math.round(v)); };
  const pct = (a, b) => b ? Math.round(100 * a / b) : null;
  const sumA = a => a.reduce((s, v) => s + (Number(v) || 0), 0);
  const weeksBack = n => { const cur = monday(new Date()); return [...Array(n)].map((_, i) => addD(cur, -7 * (n - 1 - i))); };

  // ---------- state ----------
  const C = {loaded: false, lanes: [], dmap: {}, tmap: {}, wk: null, n: 13, mgr: '', lane: '', dept: ''};
  const F = {loaded: false, week: {}, out: [], chq: [], wk: null, sub: 'out', n: 13, from: '', to: ''};
  // v4.8: Daily Collection is the first sub category of the main category "Account". Admin and the Director Board (all-module access or a Director job title) get the Board dashboard.
  const isBoard = () => !!me && (me.role === 'admin' || (access || []).some(a => a.module === '*') || /director/i.test(me.job_title || ''));
  const canC = (o, need) => rank(lvl(o, 'collection')) >= rank(need);
  const canF = (o, need) => rank(lvl(o, 'cashflow')) >= rank(need);
  // v5.2: one collection line = one bank account (Oshan's account list, 2026-11-13): acc_no + department (company) + officer = responsible accountant.
  // The two columns come with Supabase/38 collection accounts.sql; until it is run, hasAcc() is false and the app neither shows nor saves them.
  const hasAcc = () => C.lanes.length > 0 && Object.prototype.hasOwnProperty.call(C.lanes[0], 'acc_no');
  const DEPTS = ['Iceman Cold Chain', 'Iceman Distributors'];
  const accInfo = l => [l.acc_no ? 'A/C ' + l.acc_no : '', l.department || ''].filter(Boolean).join(' · ');

  async function cLoad(force) {
    if (C.loaded && !force) return;
    const from = ymd(addD(monday(new Date()), -7 * 53));
    // v5.7: the Finance Manager's daily figures per account (cc_fm_daily) replace the v5.6 weekly payments; until Supabase/41 is run the table is missing and the app hides them.
    const [ln, t, d, fm] = await Promise.all([api('/rest/v1/cc_lanes?select=*&order=sort,name'), api('/rest/v1/cc_targets?select=lane_id,week_start,target&week_start=gte.' + from),
      fetchAll('/rest/v1/cc_daily?select=lane_id,day,amount,customers,note,by_name,updated_at&day=gte.' + from + '&order=lane_id,day'),
      fetchAll('/rest/v1/cc_fm_daily?select=*&day=gte.' + from + '&order=lane_id,day').then(r => { C.hasFm = !FM_OFF; return r; }, () => { C.hasFm = false; return []; })]);
    // v7.28: monthly collection target per operation (Supabase/62); missing table = no monthly targets yet
    C.otmap = {}; C.hasOt = false;
    try { (await api('/rest/v1/cc_op_targets?select=op_group,month,target,by_name&month=gte.' + from.slice(0, 7) + '-01')).forEach(x => { if (x.target != null) C.otmap[x.op_group + '|' + x.month] = Number(x.target); }); C.hasOt = true; } catch (e) {}
    // v7.29: weekly target per operation (Supabase/63): owmap[group|week] = target, owper[week] = its target month
    C.owmap = {}; C.owper = {}; C.hasOw = false;
    try { (await fetchAll('/rest/v1/cc_op_week_targets?select=op_group,week_start,period,target&week_start=gte.' + from + '&order=week_start')).forEach(x => { C.owper[x.week_start] = x.period; if (x.target != null) C.owmap[x.op_group + '|' + x.week_start] = Number(x.target); }); C.hasOw = true; } catch (e) {}
    // v13.4 (Oshan, 2026-12-25): Cash on Hand per operation and day (Supabase/102). A balance, never added to the collection; missing table = rows hidden
    C.cash = {}; C.hasCash = false;
    try { (await fetchAll('/rest/v1/cc_cash_hand?select=operation,day,amount,by_name&day=gte.' + from + '&order=operation,day')).forEach(x => C.cash[x.operation + '|' + x.day] = x); C.hasCash = true; } catch (e) {}
    C.lanes = ln;
    C.tmap = {}; t.forEach(x => { if (x.target != null) C.tmap[x.lane_id + '|' + x.week_start] = Number(x.target); });
    C.dmap = {}; d.forEach(x => C.dmap[x.lane_id + '|' + x.day] = x);
    C.fm = {}; fm.forEach(x => C.fm[x.lane_id + '|' + x.day] = x);
    C.loaded = true;
  }
  async function fLoad(force) {
    if (F.loaded && !force) return;
    const from = ymd(addD(monday(new Date()), -7 * 53));
    const [w, out, chq] = await Promise.all([api('/rest/v1/cf_week?select=*&week_start=gte.' + from), fetchAll('/rest/v1/cf_outflow?select=*&deleted=eq.false&day=gte.' + from + '&order=day.desc,id'),
      fetchAll('/rest/v1/cf_cheques?select=*&order=cheque_date.asc.nullslast,id'), opsFor('collection').length ? cLoad() : null]);
    F.week = {}; w.forEach(x => F.week[x.operation + '|' + x.week_start] = x);
    F.out = out; F.chq = chq;
    F.loaded = true;
  }
  // v7.23 (Oshan, 2026-12-10): accounts grouped by operation (first-appearance order = cc_lanes.sort), for the operation total rows
  // v7.27 / v7.27.1 (Oshan, 2026-12-11): the 9 operations of the Operation-wise report and the monthly targets; same list as Supabase/62 cc_group_codes()
  const OPW = [['MT - Colombo', ['MT', 'MTH']], ['MT - Kandy', ['MTK']], ['CBL', ['CBL', 'CBK', 'CBG']], ['AMB', ['AMB', 'JFN']], ['IT', ['ICE']], ['PLT', ['PLT']], ['GT - Gothatuwa', ['DEP']], ['GT - Kandy', ['KDY']], ['GT - Madawala', ['MDW']]];
  const byOp = ls => { const m = new Map(); ls.forEach(l => { if (!m.has(l.operation)) m.set(l.operation, []); m.get(l.operation).push(l); }); return [...m.entries()]; };
  const lanesF = () => C.lanes.filter(l => l.active && (!op || l.operation === op) && (!C.mgr || (l.officer || l.manager || '') === C.mgr) && (!C.lane || String(l.id) === C.lane));
  const amt = (l, day) => { const r = C.dmap[l.id + '|' + day]; return r && r.amount != null ? Number(r.amount) : null; };
  const cashV = (o, day) => { const r = (C.cash || {})[o + '|' + day]; return r && r.amount != null ? Number(r.amount) : null; };
  const cashLast = (o, days) => days.reduce((v, d) => { const x = cashV(o, ymd(d)); return x == null ? v : x; }, null);   // the week's figure = the last balance entered, not a sum
  const cashSum = vs => vs.some(v => v != null) ? sumA(vs) : null;
  const wkSum = (ls, ws) => { let s = 0; ls.forEach(l => { for (let i = 0; i < 7; i++) s += amt(l, ymd(addD(ws, i))) || 0; }); return s; };
  const wkTgtAcc = (ls, ws) => sumA(ls.map(l => C.tmap[l.id + '|' + ymd(ws)] || 0));
  // v7.29: a week with operation weekly targets (cc_op_week_targets) uses them: an operation whose active accounts are all in ls counts
  // its weekly target; accounts of operations only partly in ls (or with no weekly target) keep their own account targets
  const wkTgt = (ls, ws) => {
    const k = ymd(ws); if (!C.owper || !C.owper[k]) return wkTgtAcc(ls, ws);
    const act = C.lanes.filter(l => l.active), done = new Set(); let s = 0;
    OPW.forEach(([n, cs]) => { const gl = act.filter(l => cs.includes(l.operation)), t = C.owmap[n + '|' + k];
      if (t != null && gl.length && gl.every(l => ls.includes(l))) { s += t; gl.forEach(l => done.add(l.id)); } });
    return s + wkTgtAcc(ls.filter(l => !done.has(l.id)), ws);
  };
  // v7.22 (2026-12-10, Oshan): Finance daily entry + Finance week report TEMPORARILY OFF. true = tabs, dashboard buttons, the
  // "Finance this week" row and the Payments / Net columns are hidden (data in cc_fm_daily is kept). Set false to bring them back.
  const FM_OFF = true;
  // Finance Manager daily entry (v5.7): money in = Pure Collection + Fund Transfers in; money out = Genuine Suppliers + Fund Transfers out
  const FMF = [['pec_collection', 'Pure Collection', 'in'], ['fund_in', 'Fund Transfers', 'in'], ['genuine_suppliers', 'Genuine Suppliers', 'out'], ['fund_out', 'Fund Transfers', 'out']];
  const fmv = (l, day, f) => { const r = (C.fm || {})[l.id + '|' + day]; return r && r[f] != null ? Number(r[f]) : null; };
  const fmIn = (l, day) => (fmv(l, day, 'pec_collection') || 0) + (fmv(l, day, 'fund_in') || 0);
  const fmOut = (l, day) => (fmv(l, day, 'genuine_suppliers') || 0) + (fmv(l, day, 'fund_out') || 0);
  // payments of the week (n days from Monday; 7 = whole week) = the Finance Manager's money out
  const wkPay = (ls, ws, n) => { let s = 0; ls.forEach(l => { for (let i = 0; i < (n || 7); i++) s += fmOut(l, ymd(addD(ws, i))); }); return s; };
  const fmFull = () => C.lanes.some(l => canC(l.operation, 'full'));
  async function run(load, fn) {
    $('page').innerHTML = '<div class="hint">Loading...</div>';
    try { await load(); fn(); } catch (e) { $('page').innerHTML = '<div class="card err">Could not load: ' + esc(e.message) + '<div class="hint">If this is new, the database section may not be set up yet.</div></div>'; }
  }
  const sel = (id, label, opts, v) => '<select id="' + id + '">' + (label ? '<option value="">' + label + '</option>' : '') + opts.map(o => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
  const csvDl = (name, head, rowsArr) => {
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + [head].concat(rowsArr).map(r => r.map(q).join(',')).join('\r\n')], {type: 'text/csv'}));
    a.download = name + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  };

  // ---------- charts ----------
  function svgCombo(labels, barsV, lineV, opt) {
    opt = opt || {};
    const W = 680, H = 240, pl = 50, pr = 10, pt = 18, pb = 30, n = labels.length, mx = Math.max(1, ...barsV, ...lineV) * 1.12;
    const x = i => pl + (i + 0.5) * (W - pl - pr) / n, bw = Math.max(5, (W - pl - pr) / n * 0.62), y = v => pt + (H - pt - pb) * (1 - v / mx);
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img">';
    for (let g = 0; g <= 4; g++) { const yy = y(mx * g / 4); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" class="gl"/><text x="' + (pl - 6) + '" y="' + (yy + 4) + '" class="ax" text-anchor="end">' + short(mx * g / 4) + '</text>'; }
    barsV.forEach((v, i) => {
      const okb = opt.cls ? opt.cls : (!lineV[i] || v >= lineV[i] ? 'b-ok' : 'b-bad');
      s += '<rect x="' + (x(i) - bw / 2) + '" y="' + y(v) + '" width="' + bw + '" height="' + Math.max(0, y(0) - y(v)) + '" rx="3" class="' + okb + '"><title>' + esc(labels[i]) + ': ' + money0(v) + (lineV[i] ? ' of ' + money0(lineV[i]) : '') + '</title></rect>';
      if (opt.pct && lineV[i] && n <= 20) s += '<text x="' + x(i) + '" y="' + (y(Math.max(v, 0)) - 4) + '" class="pl" text-anchor="middle">' + pct(v, lineV[i]) + '%</text>';
    });
    if (lineV.some(v => v)) { s += '<polyline points="' + lineV.map((v, i) => x(i) + ',' + y(v)).join(' ') + '" class="ln"/>'; lineV.forEach((v, i) => s += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="2.6" class="dt"/>'); }
    const step = Math.ceil(n / 14); labels.forEach((l, i) => { if (i % step === 0) s += '<text x="' + x(i) + '" y="' + (H - 10) + '" class="ax" text-anchor="middle">' + esc(l) + '</text>'; });
    return s + '</svg>';
  }
  function svgLines(labels, series) {
    const W = 680, H = 230, pl = 50, pr = 10, pt = 14, pb = 30, n = labels.length, all = [].concat(...series.map(s => s.v.filter(v => v != null))), mx = Math.max(1, ...all) * 1.12, mn = Math.min(0, ...all);
    const x = i => pl + (n < 2 ? 0.5 : i / (n - 1)) * (W - pl - pr), y = v => pt + (H - pt - pb) * (1 - (v - mn) / (mx - mn));
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img">';
    for (let g = 0; g <= 4; g++) { const v = mn + (mx - mn) * g / 4, yy = y(v); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" class="gl"/><text x="' + (pl - 6) + '" y="' + (yy + 4) + '" class="ax" text-anchor="end">' + short(v) + '</text>'; }
    series.forEach(se => { let d = '', pen = false; se.v.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i) + ' ' + y(v) + ' '; pen = true; }); if (d) s += '<path d="' + d + '" class="' + se.cls + '"><title>' + esc(se.name) + '</title></path>'; });
    const step = Math.ceil(n / 12); labels.forEach((l, i) => { if (i % step === 0) s += '<text x="' + x(i) + '" y="' + (H - 10) + '" class="ax" text-anchor="middle">' + esc(l) + '</text>'; });
    return s + '</svg>';
  }
  const legend = items => '<div class="legend">' + items.map(i => '<span><i style="background:' + i[1] + '"></i>' + esc(i[0]) + '</span>').join('') + '</div>';
  function slope(vals) { const p = vals.map((v, i) => [i, v]).filter(a => a[1] != null); if (p.length < 3) return 0; const mx = sumA(p.map(a => a[0])) / p.length, my = sumA(p.map(a => a[1])) / p.length; let nu = 0, de = 0; p.forEach(a => { nu += (a[0] - mx) * (a[1] - my); de += (a[0] - mx) ** 2; }); return de ? nu / de : 0; }

  // ================= DAILY COLLECTION =================
  function cFilters(withLane) {
    const accs = [...new Set(C.lanes.filter(l => !op || l.operation === op).map(l => l.officer || l.manager).filter(Boolean))].sort();
    return '<div class="filters">' + (accs.length ? sel('ccMgr', 'All accountants', accs.map(m => [m, m]), C.mgr) : '')
      + (withLane ? sel('ccLane', 'All collection accounts', C.lanes.filter(l => l.active && (!op || l.operation === op)).map(l => [l.id, l.name]), C.lane) : '') + '</div>';
  }
  function bindCF(again) { const m = $('ccMgr'); if (m) m.onchange = () => { C.mgr = m.value; again(); }; const l = $('ccLane'); if (l) l.onchange = () => { C.lane = l.value; again(); }; }

  // v7.31 (2026-12-11, Oshan): Daily Collection = only the accountants' week table (enter the amounts). Targets moved to
  // Account > Monthly target by operation (cTarget), reports to Account > Account Report (cAccRep).
  function cEntry() {
    const ws = C.wk || monday(new Date()); C.wk = ws;
    const days = [...Array(7)].map((_, i) => addD(ws, i)), today = ymd(new Date()), ls = lanesF();
    const anyFull = C.lanes.some(l => canC(l.operation, 'full'));
    let h = '<h2 class="pt">Daily Collection <span class="hint">accountants enter what each collection account collected, day by day</span></h2><div id="ccSheet">'
      + '<div class="wknav"><button class="btn" id="ccPrev">&lsaquo; Previous week</button><b>' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(addD(ws, 6)) + ' ' + addD(ws, 6).getFullYear() + '</b><button class="btn" id="ccNext">Next week &rsaquo;</button><button class="btn" id="ccNow">This week</button>'
      + (anyFull ? '<button class="btn" id="ccLanes">Manage collection accounts</button>' : '') + '</div>' + cFilters(false)
      + '<div class="wrap"><table class="ccGrid" data-print-land style="min-width:1000px"><thead><tr><th>Collection account</th><th>Accountant</th>' + days.map((d, i) => '<th class="n">' + DOW[i] + ' ' + d.getDate() + '</th>').join('')
      + '<th class="n">Total</th><th class="ccAct"></th></tr></thead><tbody>';
    if (!ls.length) h += '<tr><td colspan="11" class="hint">No collection accounts for your access. The Admin gives access in Permission (Daily Collection).</td></tr>';
    let zi = 0;
    byOp(ls).forEach(([o, gl], gi) => { gl.forEach(l => {
      const e = canC(l.operation, 'edit'), f = canC(l.operation, 'full');
      h += '<tr' + (zi++ % 2 ? ' class="z"' : '') + '><td><b>' + esc(l.name) + '</b> <span class="tag t-b">' + esc(l.operation) + '</span>' + (accInfo(l) ? '<div class="hint" style="margin:2px 0 0;white-space:nowrap">' + esc(accInfo(l)) + '</div>' : '') + '</td><td>' + esc(l.officer || '') + '</td>'
        + days.map(d => {
          const k = ymd(d), r = C.dmap[l.id + '|' + k], v = r && r.amount != null ? r.amount : '', old = (new Date() - d) / 864e5 > 7.99, lock = k > today || (old && !f);
          return '<td class="n">' + (e && !lock ? '<input class="cin" type="number" step="0.01" min="0" data-l="' + l.id + '" data-d="' + k + '" value="' + v + '"' + (v === '' && k < today ? ' style="background:var(--danger-soft)" placeholder="not entered"' : '') + (r && r.customers ? ' title="' + esc(r.customers) + '"' : '') + '>' : (v === '' ? '<span class="hint">' + (k > today ? '' : '-') + '</span>' : money0(v))) + '</td>';
        }).join('')
        + '<td class="n"><b id="ccT' + l.id + '"></b></td><td class="ccAct"><button class="btn q" data-cdet="' + l.id + '" title="Customers and notes for the week">&#128221;</button></td></tr>';
    });
      h += '<tr class="sub"><td colspan="2">' + esc(o) + ' total</td>' + days.map((d, i) => '<td class="n" id="ccS' + gi + 'D' + i + '"></td>').join('') + '<td class="n" id="ccS' + gi + 'T"></td><td class="ccAct"></td></tr>';
      if (C.hasCash) { const e = canC(o, 'edit'), f = canC(o, 'full');
        h += '<tr class="csh"><td colspan="2">' + esc(o) + ' Cash on Hand</td>' + days.map(d => { const k = ymd(d), r = C.cash[o + '|' + k], v = cashV(o, k), old = (new Date() - d) / 864e5 > 7.99, lock = k > today || (old && !f);
          return '<td class="n">' + (e && !lock ? '<input class="cin cch" type="number" step="0.01" min="0" aria-label="' + esc(o) + ' Cash on Hand ' + k + '" data-o="' + esc(o) + '" data-d="' + k + '" value="' + (v == null ? '' : v) + '"' + (r && r.by_name ? ' title="by ' + esc(r.by_name) + '"' : '') + '>' : v == null ? '<span class="hint">' + (k > today ? '' : '-') + '</span>' : money0(v)) + '</td>'; }).join('')
          + '<td class="n" id="ccH' + gi + '"></td><td class="ccAct"></td></tr>'; }
    });
    h += '<tr class="tot"><td colspan="2">Total</td>' + days.map((d, i) => '<td class="n" id="ccD' + i + '"></td>').join('') + '<td class="n" id="ccTT"></td><td class="ccAct"></td></tr>' + (C.hasCash && ls.length ? '<tr class="csh"><td colspan="2">Total Cash on Hand</td>' + days.map((d, i) => '<td class="n" id="ccHD' + i + '"></td>').join('') + '<td class="n" id="ccHT"></td><td class="ccAct"></td></tr>' : '') + '</tbody></table></div></div>'
      + '<div class="hint noprint">Type the amount and press Tab: it saves at once. Blank = not entered. Future days are locked; entries older than 7 days need Full access. &#128221; adds the customers collected from. ' + (C.hasCash ? 'Cash on Hand = the cash still in hand on that day, one figure per operation; it is not added to the collection, and its Total column is the last balance entered in the week. ' : '')
      + 'Targets: Account &rsaquo; Monthly target by operation. Reports and Excel: Account &rsaquo; Account Report.</div><div class="err" id="ccMsg"></div>';
    $('page').innerHTML = h;
    C.pr = {ws, ls};
    calcRows(ls, days);
    $('ccPrev').onclick = () => { C.wk = addD(ws, -7); cEntry(); };
    $('ccNext').onclick = () => { C.wk = addD(ws, 7); cEntry(); };
    $('ccNow').onclick = () => { C.wk = monday(new Date()); cEntry(); };
    if ($('ccLanes')) $('ccLanes').onclick = lanesPanel;
    bindCF(cEntry);
    document.querySelectorAll('#page .cin').forEach(i => i.onchange = () => (i.dataset.o ? saveCash : saveCell)(i, ls, days));
    document.querySelectorAll('#page [data-cdet]').forEach(b => b.onclick = () => detPanel(Number(b.dataset.cdet), ws));
  }
  // v7.31: Account > Monthly target by operation (the v7.28-v7.30 panel, now its own page)
  function cTarget() {
    $('page').innerHTML = '<h2 class="pt">Monthly target by operation <span class="hint">each operation\'s collection target, week by week, and the month\'s progress</span></h2><div class="card" id="ccMoCard"></div>';
    opMonthCard();
  }
  // v7.28 / v7.29 (2026-12-11, Oshan): monthly collection target per operation on the Daily Collection tab.
  // v7.29: the target is set WEEK BY WEEK in a sub form (Weekly targets; cc_op_week_targets, Supabase/63). A target month (period)
  // is a list of weeks that may run past the calendar month (December 2026 = weeks 07-12 .. 04-01); its target = the sum of its weeks.
  // The same weekly figures feed the week tiles, dashboard charts, Print A4 and the Operation-wise report (wkTgt / cOpDoc).
  // A month without weekly targets falls back to the v7.28 monthly figure (cc_op_targets) over the calendar month.
  const owWeeks = mk => Object.keys(C.owper || {}).filter(w => C.owper[w] === mk).sort();
  const wkLab = w => { const a = pd(w), e = addD(a, 4); return pad(a.getDate()) + ' to ' + pad(e.getDate()) + ' ' + e.toLocaleDateString('en-GB', {month: 'short'}); };
  function owDefaultWeeks(mk) {
    const q = mk.split('-').map(Number), prev = owWeeks(ymd(new Date(q[0], q[1] - 2, 1)));
    let s = prev.length ? addD(pd(prev[prev.length - 1]), 7) : new Date(q[0], q[1] - 1, 1 + (8 - new Date(q[0], q[1] - 1, 1).getDay()) % 7);
    const last = new Date(q[0], q[1], 0), out = [];
    while (s <= last || out.length < 4) { out.push(ymd(s)); s = addD(s, 7); if (out.length >= 6) break; }
    return out;
  }
  function opMonthCard() {
    const box = $('ccMoCard'); if (!box) return;
    if (C.moEdit) return owForm();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const mo = C.mo || (C.mo = ymd(today).slice(0, 7)), q = mo.split('-').map(Number), mk = mo + '-01', WK = owWeeks(mk), byW = WK.length > 0;
    const a = byW ? pd(WK[0]) : new Date(q[0], q[1] - 1, 1), b = byW ? addD(pd(WK[WK.length - 1]), 6) : new Date(q[0], q[1], 0);
    const D = []; for (let d = new Date(a); d <= b; d = addD(d, 1)) D.push(d);
    const W = D.filter(d => d.getDay() !== 0), past = W.filter(d => d <= today).length, left = W.length - past;
    const act = C.lanes.filter(l => l.active), colD = (gl, from, to) => sumA(D.filter(d => d >= from && d <= to && d <= today).map(d => sumA(gl.map(l => amt(l, ymd(d)) || 0))));
    const G = OPW.filter(([n, cs]) => cs.some(c => canC(c, 'view')) && (!op || cs.includes(op))).map(([n, cs]) => {
      const gl = act.filter(l => cs.includes(l.operation)), wt = WK.map(w => C.owmap[n + '|' + w]);
      const t = byW ? (wt.some(v => v != null) ? sumA(wt.map(v => v || 0)) : null) : (C.otmap[n + '|' + mk] == null ? null : C.otmap[n + '|' + mk]);
      return {n, cs, gl, t, wt, c: colD(gl, a, b), wc: WK.map(w => colD(gl, pd(w), addD(pd(w), 6))), f: cs.some(x => canC(x, 'full'))};
    });
    if (!G.length) { box.innerHTML = ''; return; }
    const anyF = G.some(g => g.f), T = sumA(G.map(g => g.t || 0)), Ca = sumA(G.map(g => g.c)), Cc = sumA(G.filter(g => g.t != null).map(g => g.c)), nT = G.filter(g => g.t != null).length;
    const cur = a <= today && today <= b, fut = a > today;
    const pace = t => t == null ? null : W.length ? t * past / W.length : 0;
    const need = (t, c) => t == null ? null : left ? Math.max(0, t - c) / left : null;
    const cell = v => '<td class="n">' + (v == null ? '<span class="hint">-</span>' : am(v)) + '</td>';
    const pc = (c, t) => '<td class="n">' + (t ? '<b class="' + (c >= (pace(t) || 0) ? 'up' : 'down') + '">' + pct(c, t) + '%</b>' : '<span class="hint">-</span>') + '</td>';
    const rowH = g => { const p = pace(g.t), gap = g.t == null ? null : g.c - p;
      return '<tr><td><b>' + esc(g.n) + '</b>' + (g.gl.length ? '<div class="hint" style="margin:1px 0 0">' + g.gl.length + ' account' + (g.gl.length > 1 ? 's' : '') + '</div>' : '<div class="hint" style="margin:1px 0 0">no collection account in IMS</div>') + '</td>'
        + '<td class="n">' + (g.t == null ? '<span class="hint">not set</span>' : money0(g.t)) + '</td>'
        + cell(g.gl.length ? g.c : null) + pc(g.c, g.t) + cell(g.t == null ? null : g.t - g.c) + cell(cur ? p : null) + (cur && gap != null ? '<td class="n"><span class="' + (gap >= 0 ? 'up' : 'down') + '">' + (gap >= 0 ? 'ahead ' : 'behind ') + money0(Math.abs(gap)) + '</span></td>' : '<td></td>') + cell(cur || fut ? need(g.t, g.c) : null) + '</tr>'; };
    const P = pace(T), gapT = Cc - P, perTxt = byW ? fmtD(a) + ' to ' + fmtD(b) + ' ' + b.getFullYear() + ' (' + WK.length + ' weeks)' : 'calendar month';
    // week by week: collected / target per operation (the target sheet's layout)
    const wkCell = (c, t, w) => { const fu = pd(w) > today; return '<td class="n">' + (t == null ? '<span class="hint">-</span>' : money0(t)) + '<div class="hint" style="margin:1px 0 0;white-space:nowrap">' + (fu ? 'not started' : money0(c) + (t ? ' &middot; <b class="' + (c >= t ? 'up' : 'down') + '">' + pct(c, t) + '%</b>' : '')) + '</div></td>'; };
    const wkTbl = byW ? '<h3 style="margin:14px 0 4px">Week by week &middot; target, then collected &middot; %</h3><div class="wrap" style="box-shadow:none"><table><thead><tr><th>Operation</th>' + WK.map(w => '<th class="n">' + wkLab(w) + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>'
      + G.map(g => '<tr><td><b>' + esc(g.n) + '</b></td>' + WK.map((w, i) => wkCell(g.wc[i], g.wt[i], w)).join('') + wkCell(g.c, g.t, WK[0]) + '</tr>').join('')
      + '<tr class="tot"><td>Total</td>' + WK.map((w, i) => { const t = sumA(G.map(g => g.wt[i] || 0)), c = sumA(G.map(g => g.wc[i])); return '<td class="n">' + money0(t) + '<div style="font-weight:400;font-size:11px">' + (pd(w) > today ? 'not started' : money0(c) + (t ? ' &middot; ' + pct(c, t) + '%' : '')) + '</div></td>'; }).join('')
      + '<td class="n">' + money0(T) + '<div style="font-weight:400;font-size:11px">' + money0(Ca) + (T ? ' &middot; ' + pct(Ca, T) + '%' : '') + '</div></td></tr></tbody></table></div>' : '';
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">Monthly target by operation &middot; ' + new Date(q[0], q[1] - 1, 1).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}) + ' <span class="hint" style="font-weight:400">' + perTxt + '</span></h3>'
      + '<div class="wknav" style="margin:0"><button class="btn" id="ccMoPrev">&lsaquo; Previous month</button><button class="btn" id="ccMoNow">This month</button><button class="btn" id="ccMoNext">Next month &rsaquo;</button><button class="btn" id="ccMoXl" title="Download this panel (month summary and week by week) as an Excel file">&#11015; Excel</button>' + (anyF && C.hasOw ? '<button class="btn p" id="ccMoEdit" title="Set each operation\'s target week by week; the month target is the sum">&#9998; Weekly targets</button>' : '') + '</div></div>'
      + (C.hasOw ? '' : '<div class="ins a">Weekly operation targets are not set up in the database yet (Supabase/63).</div>')
      + (!byW && C.hasOw ? '<div class="ins a">No weekly targets for this month yet.' + (anyF ? ' Click &#9998; Weekly targets to set them.' : ' They are set by Full access (Financial Controller or Admin).') + '</div>' : '')
      + '<div class="grid" style="margin-top:8px"><div class="tile"><b>' + money0(T) + '</b><span>Month target (all operations)</span></div><div class="tile ' + (T && Cc >= (P || 0) ? 'g' : 'a') + '"><b>' + money0(Ca) + '</b><span>Collected ' + (cur ? 'to date' : fut ? '(not started)' : 'in the period') + (nT && nT < G.length ? '; ' + money0(Cc) + ' in the ' + nT + ' operation' + (nT > 1 ? 's' : '') + ' with a target' : '') + '</span></div>'
      + '<div class="tile"><b>' + (T ? pct(Cc, T) + '%' : '-') + '</b><span>Achievement</span></div><div class="tile ' + (T - Cc > 0 ? 'r' : 'g') + '"><b>' + am(T - Cc) + '</b><span>Balance to target</span></div>'
      + '<div class="tile"><b>' + past + ' of ' + W.length + '</b><span>Working days passed (Mon to Sat)</span></div>' + (cur || fut ? '<div class="tile a"><b>' + (left && T ? money0(Math.max(0, T - Cc) / left) : '-') + '</b><span>Needed per working day (' + left + ' left)</span></div>' : '') + '</div>'
      + '<div class="wrap" style="box-shadow:none"><table><thead><tr><th>Operation</th><th class="n">Month target</th><th class="n">Collected</th><th class="n">%</th><th class="n">Balance</th><th class="n">Expected by today</th><th class="n">Ahead / behind</th><th class="n">Needed per working day</th></tr></thead><tbody>'
      + G.map(rowH).join('')
      + '<tr class="tot"><td>Total' + (nT && nT < G.length ? '<div style="font-weight:400;font-size:11px">% / balance / pace: the ' + nT + ' operation' + (nT > 1 ? 's' : '') + ' with a target</div>' : '') + '</td>' + cell(T || null) + cell(Ca) + pc(Cc, T) + cell(T ? T - Cc : null) + cell(cur && T ? P : null) + (cur && T ? '<td class="n">' + (gapT >= 0 ? 'ahead ' : 'behind ') + money0(Math.abs(gapT)) + '</td>' : '<td></td>') + cell((cur || fut) && T && left ? Math.max(0, T - Cc) / left : null) + '</tr></tbody></table></div>'
      + wkTbl
      + '<div class="hint">Month target = the sum of the operation\'s weekly targets' + (byW ? ' (' + WK.map(wkLab).join(', ') + ')' : '') + '. Collected = what the accountants entered in Daily Collection for the operation\'s bank accounts in those weeks' + (cur ? ', up to today' : '') + '. Expected by today = month target &times; working days passed &divide; working days in the period (Monday to Saturday). '
      + 'The weekly targets also set the week target on this page, the dashboard charts and the Operation-wise report. AMB includes Jaffna (NDB).</div><div class="err" id="ccMoMsg"></div>';
    const mv = n => { C.mo = ymd(new Date(q[0], q[1] - 1 + n, 1)).slice(0, 7); opMonthCard(); };
    $('ccMoPrev').onclick = () => mv(-1); $('ccMoNext').onclick = () => mv(1); $('ccMoNow').onclick = () => { C.mo = null; opMonthCard(); };
    $('ccMoXl').onclick = () => { try { opMoXlsx({mo, q, WK, G, past, left, W: W.length, cur, fut, perTxt, pace, need, today}); } catch (e) { $('ccMoMsg').textContent = 'Excel not made: ' + e.message; } };
    if ($('ccMoEdit')) $('ccMoEdit').onclick = () => { C.moEdit = true; C.moWeeks = WK.length ? WK.slice() : owDefaultWeeks(mk); opMonthCard(); };
  }
  const xlCol = n => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
  // v7.30 (2026-12-11, Oshan): Monthly target panel -> .xlsx: 1. month summary, 2. week by week (target, collected, %).
  // %, balance, ahead / behind, needed per day and all totals are formulas; total % / balance use only operations with a target (as on screen).
  function opMoXlsx(X) {
    const nW = X.WK.length, nc = Math.max(9, 1 + 3 * (nW + 1)), L = xlCol(nc - 1), mName = new Date(X.q[0], X.q[1] - 1, 1).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'});
    const grid = [[{t: 'Monthly collection target by operation · ' + mName, s: 1}],
      [{t: 'Period ' + X.perTxt.replace(/&middot;/g, '·') + ' · working days passed ' + X.past + ' of ' + X.W + ' (Monday to Saturday)' + (op ? ' · Operation ' + op : '') + ' · downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', s: 2}],
      [], [{t: '1. Month summary', s: 16}]];
    const merges = ['A1:' + L + '1', 'A2:' + L + '2'], sty = i => i % 2 ? {tx: 6, nu: 7, pc: 13} : {tx: 4, nu: 5, pc: 12};
    grid.push(['Operation', 'Accounts', 'Month target', 'Collected', '%', 'Balance', 'Expected by today', 'Ahead / (behind)', 'Needed per working day'].map(t => ({t, s: 3}))); grid[grid.length - 1].ht = 30;
    const f1 = grid.length + 1, live = X.cur || X.fut;
    X.G.forEach((g, i) => { const R = grid.length + 1, y = sty(i), has = g.t != null, p = X.pace(g.t);
      grid.push([{t: g.n, s: y.tx}, {t: g.gl.length ? g.gl.length + ' account' + (g.gl.length > 1 ? 's' : '') : 'no account in IMS', s: y.tx}, has ? {v: g.t, s: y.nu} : {s: y.nu}, g.gl.length ? {v: g.c, s: y.nu} : {s: y.nu},
        {f: 'IF(N(C' + R + ')=0,"",N(D' + R + ')/C' + R + ')', v: g.t ? g.c / g.t : null, s: y.pc},
        {f: 'IF(C' + R + '="","",C' + R + '-N(D' + R + '))', v: has ? g.t - g.c : null, s: y.nu},
        X.cur && has ? {v: p, s: y.nu} : {s: y.nu},
        {f: 'IF(G' + R + '="","",N(D' + R + ')-G' + R + ')', v: X.cur && has ? g.c - p : null, s: y.nu},
        live && has && X.left ? {f: 'MAX(0,F' + R + ')/' + X.left, v: X.need(g.t, g.c), s: y.nu} : {s: y.nu}]); });
    const l1 = grid.length, R1 = l1 + 1, rg = c => xlCol(c) + f1 + ':' + xlCol(c) + l1, cWt = 'SUMIF(' + rg(2) + ',"<>",' + rg(3) + ')';
    grid.push([{t: 'Total', s: 10}, {s: 10}, {f: 'SUM(' + rg(2) + ')', s: 11}, {f: 'SUM(' + rg(3) + ')', s: 11}, {f: 'IF(C' + R1 + '=0,"",' + cWt + '/C' + R1 + ')', s: 15}, {f: 'IF(C' + R1 + '=0,"",C' + R1 + '-' + cWt + ')', s: 11},
      X.cur ? {f: 'SUM(' + rg(6) + ')', s: 11} : {s: 11}, X.cur ? {f: 'IF(G' + R1 + '=0,"",' + cWt + '-G' + R1 + ')', s: 11} : {s: 11}, live && X.left ? {f: 'IF(C' + R1 + '=0,"",MAX(0,F' + R1 + ')/' + X.left + ')', s: 11} : {s: 11}]);
    const notes = ['Month target = the sum of the operation\'s weekly targets' + (nW ? '' : ' (no weekly targets: the monthly figure is used)') + '. Collected = Daily Collection entries for the operation\'s bank accounts in the period' + (X.cur ? ', up to today' : '') + '.',
      'Expected by today = month target × working days passed ÷ working days in the period. Needed per working day = balance ÷ ' + X.left + ' working days left. Total % and balance count only operations with a target. AMB includes Jaffna (NDB).'];
    if (nW) {
      grid.push([], [{t: '2. Week by week · target, collected, %', s: 16}]);
      const r0 = grid.length + 1, hA = [{t: 'Operation', s: 3}], hB = [{s: 3}];
      X.WK.concat(['T']).forEach((w, i) => { const c = 1 + 3 * i; hA[c] = {t: w === 'T' ? 'Total (month)' : wkLab(w) + ' (' + wkLabel(pd(w)) + ')', s: 3}; hA[c + 1] = {s: 3}; hA[c + 2] = {s: 3};
        hB[c] = {t: 'Target', s: 3}; hB[c + 1] = {t: 'Collected', s: 3}; hB[c + 2] = {t: '%', s: 3}; merges.push(xlCol(c) + r0 + ':' + xlCol(c + 2) + r0); });
      grid.push(hA, hB); merges.push('A' + r0 + ':A' + (r0 + 1)); hA.ht = 22;
      const f2 = grid.length + 1, pcF = (c, R) => ({f: 'IF(OR(N(' + xlCol(c) + R + ')=0,' + xlCol(c + 1) + R + '=""),"",' + xlCol(c + 1) + R + '/' + xlCol(c) + R + ')'});
      X.G.forEach((g, i) => { const R = grid.length + 1, y = sty(i), row = [{t: g.n, s: y.tx}];
        X.WK.forEach((w, j) => { const t = g.wt[j], fu = pd(w) > X.today; row.push(t == null ? {s: y.nu} : {v: t, s: y.nu}, fu || !g.gl.length ? {s: y.nu} : {v: g.wc[j], s: y.nu}, Object.assign(pcF(1 + 3 * j, R), {s: y.pc})); });
        const c = 1 + 3 * nW; row.push({f: 'SUM(' + X.WK.map((w, j) => xlCol(1 + 3 * j) + R).join(',') + ')', s: y.nu}, {f: 'SUM(' + X.WK.map((w, j) => xlCol(2 + 3 * j) + R).join(',') + ')', s: y.nu}, Object.assign(pcF(c, R), {s: y.pc}));
        grid.push(row); });
      const l2 = grid.length, R2 = l2 + 1, tr = [{t: 'Total', s: 10}];
      for (let j = 0; j <= nW; j++) { const c = 1 + 3 * j; tr.push({f: 'SUM(' + xlCol(c) + f2 + ':' + xlCol(c) + l2 + ')', s: 11}, j < nW && pd(X.WK[j]) > X.today ? {s: 11} : {f: 'SUM(' + xlCol(c + 1) + f2 + ':' + xlCol(c + 1) + l2 + ')', s: 11}, Object.assign(pcF(c, R2), {s: 15})); }
      grid.push(tr);
      notes.push('Week by week: blank Collected = the week has not started. Week % = collected ÷ that week\'s target.');
    }
    grid.push([], [{t: 'Notes', s: 16}]);
    notes.forEach((t, i) => { const R = grid.length + 1; grid.push([{t: (i + 1) + '. ' + t, s: 22}]); grid[R - 1].ht = 15 * Math.ceil(t.length / 150) + 4; merges.push('A' + R + ':' + L + R); });
    return ccXlsx('Collection target by operation ' + X.mo + '.xlsx', 'Monthly target', grid, merges, [22, 15].concat([...Array(nc - 2)].map(() => 14)), 0);
  }
  // v7.29: the weekly target sub form (Full access): rows = operations, columns = the month's weeks, live row / column totals
  function owForm() {
    const box = $('ccMoCard'), mo = C.mo, q = mo.split('-').map(Number), mk = mo + '-01', WKs = owWeeks(mk), WK = C.moWeeks;
    const G = OPW.filter(([n, cs]) => cs.some(c => canC(c, 'view')) && (!op || cs.includes(op))).map(([n, cs]) => ({n, f: cs.some(x => canC(x, 'full'))}));
    const other = WK.filter(w => C.owper[w] && C.owper[w] !== mk);
    const val = (g, w) => { const v = C.owmap[g + '|' + w]; return v == null || (C.owper[w] && C.owper[w] !== mk) ? '' : v; };
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">&#9998; Weekly targets &middot; ' + new Date(q[0], q[1] - 1, 1).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}) + '</h3>'
      + '<div class="wknav" style="margin:0"><button class="btn" id="owAdd">+ Add week</button><button class="btn" id="owDel"' + (WK.length > 1 ? '' : ' disabled') + '>&minus; Remove last week</button><button class="btn" id="owCopy" title="Fill the empty cells with the previous month\'s weekly figures, week by week">Copy previous month</button><button class="btn" id="owXl" title="Download the weekly targets as they are in the form now (row and column totals as formulas)">&#11015; Excel</button><button class="btn" id="owCancel">Cancel</button><button class="btn p" id="owSave">Save</button></div></div>'
      + '<div class="hint">Type each operation\'s collection target for each week (Rs). The month target is the row total. Weeks run Monday to Sunday; the heading shows Monday to Friday like the target sheet. Blank = no target for that week.</div>'
      + (other.length ? '<div class="ins a">' + other.map(w => wkLab(w) + ' is in the ' + pd(C.owper[w]).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}) + ' targets').join('; ') + '. Saving moves it to this month.</div>' : '')
      + '<div class="wrap" style="box-shadow:none"><table id="owT"><thead><tr><th>Operation</th>' + WK.map(w => '<th class="n">' + wkLab(w) + '<div class="hint" style="margin:0;font-weight:400">' + wkLabel(pd(w)) + '</div></th>').join('') + '<th class="n">Total</th></tr></thead><tbody>'
      + G.map(g => '<tr><td><b>' + esc(g.n) + '</b></td>' + WK.map(w => '<td class="n">' + (g.f ? '<input class="owin" type="number" step="1" min="0" data-g="' + esc(g.n) + '" data-w="' + w + '" value="' + val(g.n, w) + '" style="width:118px;text-align:right">' : (val(g.n, w) === '' ? '<span class="hint">-</span>' : money0(val(g.n, w)))) + '</td>').join('') + '<td class="n"><b data-rt="' + esc(g.n) + '"></b></td></tr>').join('')
      + '<tr class="tot"><td>Total</td>' + WK.map(w => '<td class="n" data-ct="' + w + '"></td>').join('') + '<td class="n" data-ct="all"></td></tr></tbody></table></div><div class="err" id="owMsg"></div>';
    const num = i => { const v = i ? (i.tagName === 'INPUT' ? i.value : '') : ''; return v === '' ? 0 : Number(v) || 0; };
    const cellV = (g, w) => { const i = box.querySelector('.owin[data-g="' + g + '"][data-w="' + w + '"]'); return i ? num(i) : Number(val(g, w)) || 0; };
    const tot = () => { G.forEach(g => box.querySelector('[data-rt="' + g.n + '"]').textContent = money0(sumA(WK.map(w => cellV(g.n, w)))));
      WK.forEach(w => box.querySelector('[data-ct="' + w + '"]').textContent = money0(sumA(G.map(g => cellV(g.n, w)))));
      box.querySelector('[data-ct="all"]').textContent = money0(sumA(G.map(g => sumA(WK.map(w => cellV(g.n, w)))))); };
    tot(); box.querySelectorAll('.owin').forEach(i => i.oninput = tot);
    const keep = () => box.querySelectorAll('.owin').forEach(i => { (C.owDraft = C.owDraft || {})[i.dataset.g + '|' + i.dataset.w] = i.value; });
    const restore = () => { if (!C.owDraft) return; box.querySelectorAll('.owin').forEach(i => { const k = i.dataset.g + '|' + i.dataset.w; if (k in C.owDraft) i.value = C.owDraft[k]; }); tot(); };
    restore();
    $('owAdd').onclick = () => { keep(); C.moWeeks.push(ymd(addD(pd(WK[WK.length - 1]), 7))); opMonthCard(); };
    $('owDel').onclick = () => { keep(); C.moWeeks.pop(); opMonthCard(); };
    $('owCancel').onclick = () => { C.moEdit = false; C.owDraft = null; opMonthCard(); };
    $('owXl').onclick = () => {   // v7.30: the form as it is now (saved or not) -> .xlsx
      const nc = WK.length + 2, L = xlCol(nc - 1), mName = new Date(q[0], q[1] - 1, 1).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'});
      const grid = [[{t: 'Weekly collection targets by operation · ' + mName, s: 1}], [{t: WK.length + ' weeks, ' + fmtD(pd(WK[0])) + ' to ' + fmtD(addD(pd(WK[WK.length - 1]), 4)) + ' (Monday to Friday headings) · downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', s: 2}], [],
        [{t: 'Operation', s: 3}].concat(WK.map(w => ({t: wkLab(w) + ' (' + wkLabel(pd(w)) + ')', s: 3})), [{t: 'Total (month target)', s: 3}])];
      grid[3].ht = 30;
      G.forEach((g, i) => { const R = grid.length + 1, z = i % 2;
        grid.push([{t: g.n, s: z ? 6 : 4}].concat(WK.map(w => { const i2 = box.querySelector('.owin[data-g="' + g.n + '"][data-w="' + w + '"]'), raw = i2 ? i2.value : String(val(g.n, w)); return raw === '' ? {s: z ? 7 : 5} : {v: Number(raw), s: z ? 7 : 5}; }),
          [{f: 'SUM(B' + R + ':' + xlCol(WK.length) + R + ')', v: sumA(WK.map(w => cellV(g.n, w))), s: z ? 7 : 5}])); });
      const R = grid.length + 1, tr = [{t: 'Total', s: 10}];
      for (let c = 1; c < nc; c++) tr.push({f: 'SUM(' + xlCol(c) + '5:' + xlCol(c) + (R - 1) + ')', s: 11});
      grid.push(tr, [], [{t: 'Blank = no target for that week. Weeks run Monday to Sunday; the heading shows Monday to Friday like the target sheet. Row and column totals are formulas.', s: 2}]);
      ccXlsx('Weekly collection targets ' + mo + '.xlsx', 'Weekly targets', grid, ['A1:' + L + '1', 'A2:' + L + '2', 'A' + (R + 2) + ':' + L + (R + 2)], [20].concat(WK.map(() => 17), [19]), 4);
    };
    $('owCopy').onclick = () => { const pw = owWeeks(ymd(new Date(q[0], q[1] - 2, 1))); if (!pw.length) { $('owMsg').textContent = 'The previous month has no weekly targets to copy.'; return; }
      let n = 0; box.querySelectorAll('.owin').forEach(i => { const ix = WK.indexOf(i.dataset.w), src = pw[Math.min(ix, pw.length - 1)], v = C.owmap[i.dataset.g + '|' + src]; if (i.value === '' && v != null) { i.value = v; n++; } });
      tot(); $('owMsg').textContent = n ? n + ' cells filled from the previous month. Check them, then Save.' : 'No empty cells to fill.'; };
    $('owSave').onclick = async () => {
      const ins = [...box.querySelectorAll('.owin')], bad = ins.find(i => i.value !== '' && (!isFinite(Number(i.value)) || Number(i.value) < 0));
      if (bad) { bad.classList.add('bad'); $('owMsg').textContent = 'Targets must be 0 or more.'; return; }
      const rows = ins.map(i => ({op_group: i.dataset.g, week_start: i.dataset.w, period: mk, target: i.value === '' ? null : Number(i.value)}));
      const gone = WKs.filter(w => !WK.includes(w)), eg = [...new Set(ins.map(i => i.dataset.g))];
      $('owSave').disabled = true; $('owMsg').textContent = 'Saving...';
      try {
        if (rows.length) await api('/rest/v1/cc_op_week_targets?on_conflict=op_group,week_start', {method: 'POST', body: rows, headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}});
        for (const w of gone) await api('/rest/v1/cc_op_week_targets?period=eq.' + mk + '&week_start=eq.' + w + '&op_group=in.' + encodeURIComponent('(' + eg.map(g => '"' + g + '"').join(',') + ')'), {method: 'DELETE', headers: {Prefer: 'return=minimal'}});
        rows.forEach(r => { C.owper[r.week_start] = mk; if (r.target == null) delete C.owmap[r.op_group + '|' + r.week_start]; else C.owmap[r.op_group + '|' + r.week_start] = r.target; });
        gone.forEach(w => { eg.forEach(g => delete C.owmap[g + '|' + w]); if (!Object.keys(C.owmap).some(k => k.endsWith('|' + w))) delete C.owper[w]; });
        C.moEdit = false; C.owDraft = null; cTarget();
      } catch (e) { $('owSave').disabled = false; $('owMsg').textContent = 'Not saved: ' + e.message; }
    };
  }
  // v7.18: the Daily Collection week as an official document (built from the saved figures at print time; one row per collection account)
  function ccDocHtml() {
    const ws = C.pr.ws, ls = C.pr.ls, hp = !!C.hasFm, we = addD(ws, 6), days = [...Array(7)].map((_, i) => addD(ws, i)), today = ymd(new Date());
    const lab = wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear();
    const tg = wkTgt(ls, ws), col = wkSum(ls, ws), pay = hp ? wkPay(ls, ws) : 0, ent = ls.filter(l => days.some(d => amt(l, ymd(d)) != null)).length;
    const cell = d => v => v == null ? '<td class="n">' + (ymd(d) > today ? '' : '-') + '</td>' : tdA(v);
    const pc = (a, b) => '<td class="n">' + (b ? pct(a, b) + '%' : '') + '</td>';
    const cashR = (t, f, last) => C.hasCash ? '<tr class="csh"><td colspan="3">' + esc(t) + '</td>' + days.map(d => cell(d)(f(ymd(d)))).join('') + (last == null ? '<td class="n">-</td>' : tdA(last)) + '<td></td><td></td><td></td>' + (hp ? '<td></td><td></td>' : '') + '</tr>' : '';
    let zi = 0;
    let rows = byOp(ls).map(([o, gl]) => gl.map(l => {
      const tot = sumA(days.map(d => amt(l, ymd(d)) || 0)), t = C.tmap[l.id + '|' + ymd(ws)], p = hp ? wkPay([l], ws) : 0;
      return '<tr' + (zi++ % 2 ? ' class="z"' : '') + '><td><b>' + esc(l.name) + '</b>' + (l.acc_no ? '<span style="font-size:8pt;color:#4b5563"> &middot; A/C ' + esc(l.acc_no) + '</span>' : '') + '</td><td>' + esc(l.operation) + '</td><td>' + esc(l.officer || '') + '</td>'
        + days.map(d => cell(d)(amt(l, ymd(d)))).join('') + tdA(tot) + (t == null ? '<td class="n">-</td>' : tdA(t)) + (t ? tdA(tot - t) : '<td></td>') + pc(tot, t) + (hp ? tdA(p) + tdA(tot - p) : '') + '</tr>';
    }).join('') + (() => { const gT = wkSum(gl, ws), gG = wkTgt(gl, ws), gP = hp ? wkPay(gl, ws) : 0;
      return '<tr class="sub"><td colspan="3">' + esc(o) + ' total</td>' + days.map(d => tdA(sumA(gl.map(l => amt(l, ymd(d)) || 0)))).join('') + tdA(gT) + (gG ? tdA(gG) : '<td class="n">-</td>') + (gG ? tdA(gT - gG) : '<td></td>') + pc(gT, gG) + (hp ? tdA(gP) + tdA(gT - gP) : '') + '</tr>' + cashR(o + ' Cash on Hand', d => cashV(o, d), cashLast(o, days)); })()).join('');
    rows += '<tr class="tot"><td colspan="3">Total</td>' + days.map(d => tdA(sumA(ls.map(l => amt(l, ymd(d)) || 0)))).join('') + tdA(col) + tdA(tg) + (tg ? tdA(col - tg) : '<td></td>') + pc(col, tg) + (hp ? tdA(pay) + tdA(col - pay) : '') + '</tr>';
    const cos = byOp(ls).map(x => x[0]); rows += cashR('Total Cash on Hand', d => cashSum(cos.map(o => cashV(o, d))), cashSum(cos.map(o => cashLast(o, days))));
    const sum = [['Week target', am(tg)], ['Collected', am(col)], ['Excess / (Short)', am(col - tg)], ['Achievement', tg ? pct(col, tg) + '%' : 'no target']].concat(hp ? [['Payments (out)', am(pay)], ['Net (collected - payments)', am(col - pay)]] : []);
    const scope = scopeTxt() + (C.mgr ? ' &middot; Accountant ' + esc(C.mgr) : '');
    return docOpen({title: 'Daily Collection Week Report &middot; ' + lab, sub: 'Collection banked to each collection account, Monday to Sunday &middot; ' + scope, dept: 'Accounts', official: true,
        ref: 'IMS/ACC/DCW/' + we.getFullYear() + '-' + wkLabel(ws), period: fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear(), scope: scope, basis: 'Accountants\' daily entry, ' + ent + ' of ' + ls.length + ' accounts entered'})
      + docSec(1, 'Summary for the week') + docSum(sum)
      + docSec(2, 'By collection account') + '<table class="adoc-t"><thead><tr><th>Collection account</th><th>Op</th><th>Accountant</th>' + days.map((d, i) => '<th class="n">' + DOW[i] + ' ' + d.getDate() + '</th>').join('')
      + '<th class="n">Total</th><th class="n">Target</th><th class="n">Excess / (Short)</th><th class="n">%</th>' + (hp ? '<th class="n">Payments</th><th class="n">Net</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table>'
      + docNotes(['"-" = no amount entered for that day; a blank day is still to come.', 'Excess / (Short) = collected this week minus the week target.' + (hp ? ' Payments = Genuine Suppliers + Fund Transfers out (Finance daily entry); Net = collected minus payments.' : '')].concat(C.hasCash ? ['Cash on Hand = the cash still in hand on that day, one figure per operation. It is not part of the collection; its Total column is the last balance entered in the week.'] : []))
      + docEnd();
  }
  // v7.25 (2026-12-11): "⬇ Excel" on Daily Collection = a real .xlsx built in the page (no library): the week's saved figures,
  // operation total rows (amber), Total (dark blue), striped rows, formulas for totals / excess / %, A4 landscape fit.
  function ccZip(files) {   // [[name, string]] -> Uint8Array zip (stored)
    const enc = new TextEncoder(), T = ccZip.t || (ccZip.t = [...Array(256)].map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }));
    const crc = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = T[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    const parts = [], cen = []; let off = 0;
    const h = (n, a) => { const b = new Uint8Array(n), v = new DataView(b.buffer); let p = 0; a.forEach(([s, x]) => { s === 2 ? v.setUint16(p, x, true) : v.setUint32(p, x, true); p += s; }); return b; };
    files.forEach(([name, str]) => { const nm = enc.encode(name), d = enc.encode(str), c = crc(d);
      const lh = h(30, [[4, 0x04034b50], [2, 20], [2, 0x0800], [2, 0], [2, 0], [2, 0x21], [4, c], [4, d.length], [4, d.length], [2, nm.length], [2, 0]]);
      parts.push(lh, nm, d); cen.push(h(46, [[4, 0x02014b50], [2, 20], [2, 20], [2, 0x0800], [2, 0], [2, 0], [2, 0x21], [4, c], [4, d.length], [4, d.length], [2, nm.length], [2, 0], [2, 0], [2, 0], [2, 0], [4, 0], [4, off]]), nm);
      off += lh.length + nm.length + d.length; });
    const cl = cen.reduce((a, b) => a + b.length, 0), all = [...parts, ...cen, h(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, cl], [4, off], [2, 0]])];
    const out = new Uint8Array(all.reduce((a, b) => a + b.length, 0)); let p = 0; all.forEach(b => { out.set(b, p); p += b.length; }); return out;
  }
  // grid: rows of cells {t: text} | {v: number} | {f: formula, v: cached}, each with s = style no. (see XS below); merges ['A1:B1']; widths [chars]
  // v11.8: ext (optional) = extra styles {fmts: [[id, code]], fonts: [xml], fills: [xml], xs: [[nf, font, fill, border, h-align, wrap, v-align]]}; ext fonts count from 6, fills from 6, xs from 23
  function ccXlsx(file, sheet, grid, merges, widths, freeze, ext) {
    ext = ext || {};
    const xe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
    const col = n => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
    const NUM = '#,##0.00;[Red](#,##0.00);"-"', NUMT = '#,##0.00;(#,##0.00);"-"';
    // fonts: 0 normal, 1 bold, 2 title, 3 white bold, 4 italic grey, 5 amber bold | fills: 2 navy, 3 zebra, 4 amber | border 1 thin
    const XS = [[0, 0, 0, 0, 'left'], [0, 2, 0, 0, 'left'], [0, 4, 0, 0, 'left'], [0, 3, 2, 1, 'center', 1], [0, 0, 0, 1, 'left'], [164, 0, 0, 1, 'right'], [0, 0, 3, 1, 'left'], [164, 0, 3, 1, 'right'],
      [0, 5, 4, 1, 'left'], [164, 5, 4, 1, 'right'], [0, 3, 2, 1, 'left'], [165, 3, 2, 1, 'right'], [9, 0, 0, 1, 'right'], [9, 0, 3, 1, 'right'], [9, 5, 4, 1, 'right'], [9, 3, 2, 1, 'right'], [0, 1, 0, 0, 'left'],
      [0, 1, 5, 1, 'left'], [164, 1, 5, 1, 'right'], [9, 1, 5, 1, 'right'], [0, 0, 0, 1, 'left', 1], [0, 0, 3, 1, 'left', 1], [0, 4, 0, 0, 'left', 1]].concat(ext.xs || []);   // 17-19 group rows (blue-grey), 20-21 wrapped text, 22 long note (wrapped)
    const EF = ext.fmts || [], EO = ext.fonts || [], EL = ext.fills || [];
    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<numFmts count="' + (2 + EF.length) + '"><numFmt numFmtId="164" formatCode="' + xe(NUM) + '"/><numFmt numFmtId="165" formatCode="' + xe(NUMT) + '"/>' + EF.map(([i, c]) => '<numFmt numFmtId="' + i + '" formatCode="' + xe(c) + '"/>').join('') + '</numFmts>'
      + '<fonts count="' + (6 + EO.length) + '"><font><sz val="10"/><name val="Calibri"/></font><font><b/><sz val="10"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FF1D1F63"/><name val="Calibri"/></font>'
      + '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><i/><sz val="9"/><color rgb="FF5A6B7D"/><name val="Calibri"/></font><font><b/><sz val="10"/><color rgb="FF5A3D00"/><name val="Calibri"/></font>' + EO.join('') + '</fonts>'
      + '<fills count="' + (6 + EL.length) + '"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1D1F63"/><bgColor indexed="64"/></patternFill></fill>'
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFEEF3FF"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF1C2"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCE3EE"/><bgColor indexed="64"/></patternFill></fill>' + EL.join('') + '</fills>'
      + '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFC9D1DC"/></left><right style="thin"><color rgb="FFC9D1DC"/></right><top style="thin"><color rgb="FFC9D1DC"/></top><bottom style="thin"><color rgb="FFC9D1DC"/></bottom><diagonal/></border></borders>'
      + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="' + XS.length + '">'
      + XS.map(([nf, fo, fi, bo, ha, wr, va]) => '<xf numFmtId="' + nf + '" fontId="' + fo + '" fillId="' + fi + '" borderId="' + bo + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="' + ha + '" vertical="' + (va || 'center') + '"' + (wr ? ' wrapText="1"' : '') + '/></xf>').join('')
      + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    const rows = grid.map((rw, ri) => '<row r="' + (ri + 1) + '"' + (rw.ht ? ' ht="' + rw.ht + '" customHeight="1"' : '') + '>' + rw.map((c, ci) => { if (!c) return ''; const ref = col(ci) + (ri + 1), s = ' s="' + (c.s || 0) + '"';
      if (c.f) return '<c r="' + ref + '"' + s + '><f>' + xe(c.f) + '</f>' + (c.v != null && isFinite(c.v) ? '<v>' + c.v + '</v>' : '') + '</c>';
      if (typeof c.v === 'number' && isFinite(c.v)) return '<c r="' + ref + '"' + s + '><v>' + c.v + '</v></c>';
      return '<c r="' + ref + '"' + s + (c.t != null && c.t !== '' ? ' t="inlineStr"><is><t xml:space="preserve">' + xe(c.t) + '</t></is></c>' : '/>'); }).join('') + '</row>').join('');
    const nc = Math.max(...grid.map(r => r.length)), last = col(nc - 1) + grid.length;
    const ws = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      + '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:' + last + '"/><sheetViews><sheetView workbookViewId="0" zoomScale="90">' + (freeze ? '<pane ySplit="' + freeze + '" topLeftCell="A' + (freeze + 1) + '" activePane="bottomLeft" state="frozen"/>' : '') + '</sheetView></sheetViews>'
      + '<sheetFormatPr defaultRowHeight="15"/><cols>' + widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols>'
      + '<sheetData>' + rows + '</sheetData>' + (merges.length ? '<mergeCells count="' + merges.length + '">' + merges.map(m => '<mergeCell ref="' + m + '"/>').join('') + '</mergeCells>' : '')
      + '<pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>'
      + '<headerFooter><oddFooter>&amp;8' + xe(sheet) + ' - Page &amp;P of &amp;N</oddFooter></headerFooter></worksheet>';
    const wb = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + xe(sheet) + '" sheetId="1" r:id="rId1"/></sheets>'
      + (freeze ? '<definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">\'' + xe(sheet) + '\'!$' + freeze + ':$' + freeze + '</definedName></definedNames>' : '') + '<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>';
    const z = ccZip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', wb],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', styles], ['xl/worksheets/sheet1.xml', ws]]);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([z], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})); a.download = file;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return z;
  }
  window.ccXlsx = ccXlsx; window.ccZip = ccZip;   // v10.0: also used by ims-locerp.js
  // v7.31 (2026-12-11, Oshan): Account > Account Report. Two reports from Daily Collection + Monthly target by operation:
  //  1. Target vs collection by operation (Oshan's layout: one column per week of the target month, Total, Target, Collections, Difference value / %)
  //  2. Daily collection by account for a week (the Daily Collection Excel layout), grouped into the 9 operations with their weekly targets
  const accLanes = () => C.lanes.filter(l => l.active && (!op || l.operation === op));
  function opGroups(ls, ws) {   // the 9 operations (+ any other code), accounts in ls, the operation's weekly target for week ws
    const k = ws ? ymd(ws) : null, G = OPW.filter(([n, cs]) => cs.some(c => canC(c, 'view')) && (!op || cs.includes(op))).map(([n, cs]) => {
      const ot = k && C.owmap ? C.owmap[n + '|' + k] : undefined; return {n, cs, gl: ls.filter(l => cs.includes(l.operation)), ot: ot == null ? null : ot}; });
    const known = [].concat(...OPW.map(x => x[1]));
    byOp(ls.filter(l => !known.includes(l.operation))).forEach(([o, gl]) => G.push({n: o + ' (not in the operation list)', cs: [o], gl, ot: null}));
    return G.filter(g => g.gl.length || g.ot != null);
  }
  const wk5 = w => { const a = pd(w), e = addD(a, 4); return pad(a.getDate()) + ' to ' + pad(e.getDate()) + ' Week'; };
  function cAccRep() {
    const R = C.ar = C.ar || {sub: 'op'};
    const tabs = '<div class="subtabs noprint"><button data-ars="op" class="' + (R.sub === 'op' ? 'on' : '') + '">Target vs collection by operation</button><button data-ars="wk" class="' + (R.sub === 'wk' ? 'on' : '') + '">Weekly target vs daily collection</button><button data-ars="opw" class="' + (R.sub === 'opw' ? 'on' : '') + '">Daily collection by operation (week)</button><button data-ars="opd" class="' + (R.sub === 'opd' ? 'on' : '') + '">Daily Target</button><button data-ars="dc" class="' + (R.sub === 'dc' ? 'on' : '') + '">Daily Collection</button><button data-ars="acc" class="' + (R.sub === 'acc' ? 'on' : '') + '">Daily collection by account (week)</button></div>';
    $('page').innerHTML = tabs + '<div id="arBody"></div>';
    document.querySelectorAll('[data-ars]').forEach(b => b.onclick = () => { R.sub = b.dataset.ars; cAccRep(); });
    ({acc: arAcc, wk: arWk, opw: arOpw, opd: arOpd, dc: arDc}[R.sub] || arOp)();
  }
  // ---- report 1 ----
  function arData() {
    const R = C.ar, today = new Date(); today.setHours(0, 0, 0, 0);
    const mo = R.mo || ymd(today).slice(0, 7), q = mo.split('-').map(Number), mk = mo + '-01', WK = owWeeks(mk);
    const started = WK.filter(w => pd(w) <= today), asOf = R.as && WK.includes(R.as) ? R.as : (started.length ? started[started.length - 1] : WK[0]), upto = WK.indexOf(asOf);
    const act = accLanes();
    const G = OPW.filter(([n, cs]) => cs.some(c => canC(c, 'view')) && (!op || cs.includes(op))).map(([n, cs]) => {
      const gl = act.filter(l => cs.includes(l.operation)), wt = WK.map(w => C.owmap[n + '|' + w]), wc = WK.map(w => pd(w) > today || !gl.length ? null : wkSum(gl, pd(w)));
      const T = sumA(wt.slice(0, upto + 1).map(v => v || 0)), Cc = sumA(wc.slice(0, upto + 1).map(v => v || 0)), hasT = wt.slice(0, upto + 1).some(v => v != null);
      return {n, gl, wt, wc, T: hasT ? T : null, C: Cc, M: sumA(wt.map(v => v || 0))};
    });
    return {mo, q, mk, WK, asOf, upto, G, today, col: R.col || 'c', mName: new Date(q[0], q[1] - 1, 1).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'})};
  }
  function arOp() {
    const X = arData(), R = C.ar, {WK, G, upto} = X;
    const wv = (g, j) => X.col === 'c' ? g.wc[j] : g.wt[j];
    const n0 = v => v == null ? '<span class="hint">-</span>' : money0(v);
    const diffC = (c, t) => t == null ? '<td class="n"><span class="hint">-</span></td><td class="n"><span class="hint">-</span></td>' : '<td class="n"><b class="' + (c - t >= 0 ? 'up' : 'down') + '">' + am(c - t) + '</b></td><td class="n"><b class="' + (c - t >= 0 ? 'up' : 'down') + '">' + (t ? Math.round((c - t) / t * 100) + '%' : '-') + '</b></td>';
    let h = '<div class="wknav noprint" style="flex-wrap:wrap"><button class="btn" id="arPrev">&lsaquo; Previous month</button><button class="btn" id="arNow">This month</button><button class="btn" id="arNext">Next month &rsaquo;</button>'
      + (WK.length ? '<label class="hint">As at ' + sel('arAs', '', WK.map(w => [w, wk5(w) + ' (' + wkLabel(pd(w)) + ')']), X.asOf) + '</label><label class="hint">Week columns ' + sel('arCol', '', [['c', 'Weekly collection'], ['t', 'Weekly target']], X.col) + '</label>' : '')
      + '<button class="btn" id="arXl">&#11015; Excel</button><button class="btn p" id="arPr">Print / PDF</button></div>'
      + '<h2 class="pt" style="margin-bottom:2px">Target vs collection by operation &middot; ' + esc(X.mName) + '</h2>'
      + '<div class="hint">' + (WK.length ? WK.length + ' weeks, ' + fmtD(pd(WK[0])) + ' to ' + fmtD(addD(pd(WK[WK.length - 1]), 6)) + ' ' + addD(pd(WK[WK.length - 1]), 6).getFullYear() + ' &middot; as at ' + wk5(X.asOf) + ' (' + wkLabel(pd(X.asOf)) + ') &middot; week columns = ' + (X.col === 'c' ? 'collection' : 'target') : 'no weeks') + (op ? ' &middot; ' + esc(op) : '') + ' &middot; Iceman IMS</div>';
    if (!WK.length) { $('arBody').innerHTML = h + '<div class="card">No weekly targets for ' + esc(X.mName) + ' yet. They are set in Account &rsaquo; Monthly target by operation &rsaquo; &#9998; Weekly targets.</div>'; arOpBind(X); return; }
    h += '<div class="wrap"><table style="min-width:1100px"><thead><tr><th rowspan="2">Operation</th>' + WK.map((w, j) => '<th rowspan="2" class="n"' + (j > upto ? ' style="opacity:.75"' : '') + '>' + wk5(w) + '<div style="font-weight:400;font-size:11px">' + wkLabel(pd(w)) + '</div></th>').join('')
      + '<th rowspan="2" class="n">Total</th><th rowspan="2" class="n">Target</th><th rowspan="2" class="n">Collections</th><th colspan="2" style="text-align:center">Difference</th></tr><tr><th class="n">Value</th><th class="n">%</th></tr></thead><tbody>'
      + G.map((g, i) => '<tr' + (i % 2 ? ' class="z"' : '') + '><td><b>' + esc(g.n) + '</b>' + (g.gl.length ? '' : '<div class="hint" style="margin:0">no collection account</div>') + '</td>' + WK.map((w, j) => '<td class="n">' + n0(wv(g, j)) + '</td>').join('')
        + '<td class="n"><b>' + money0(sumA(WK.map((w, j) => wv(g, j) || 0))) + '</b></td><td class="n">' + n0(g.T) + '</td><td class="n">' + (g.gl.length ? money0(g.C) : '<span class="hint">-</span>') + '</td>' + diffC(g.C, g.T) + '</tr>').join('');
    const TT = G.some(g => g.T != null) ? sumA(G.map(g => g.T || 0)) : null, CC = sumA(G.map(g => g.C));
    h += '<tr class="tot"><td>Total</td>' + WK.map((w, j) => '<td class="n">' + (G.some(g => wv(g, j) != null) ? money0(sumA(G.map(g => wv(g, j) || 0))) : '-') + '</td>').join('') + '<td class="n">' + money0(sumA(G.map(g => sumA(WK.map((w, j) => wv(g, j) || 0))))) + '</td><td class="n">' + n0(TT) + '</td><td class="n">' + money0(CC) + '</td>'
      + (TT == null ? '<td></td><td></td>' : '<td class="n">' + am(CC - TT) + '</td><td class="n">' + (TT ? Math.round((CC - TT) / TT * 100) + '%' : '-') + '</td>') + '</tr></tbody></table></div>'
      + '<div class="hint">Week columns: ' + (X.col === 'c' ? 'what the accountants entered in Daily Collection for the operation\'s bank accounts in each week (blank = week not started); Total = collected in the month so far.' : 'the operation\'s weekly targets (Monthly target by operation); Total = the month target.')
      + ' Target = the weekly targets from the first week to the "as at" week (' + (upto + 1) + ' of ' + WK.length + ' weeks). Collections = Daily Collection entries in the same weeks' + (pd(X.asOf) <= X.today && X.today <= addD(pd(X.asOf), 6) ? ', up to today' : '') + '. Difference = Collections minus Target; % = Difference &divide; Target. AMB includes Jaffna (NDB). GT - Madawala has no collection account in IMS yet.</div>';
    $('arBody').innerHTML = h; arOpBind(X);
  }
  function arOpBind(X) {
    const R = C.ar, mv = n => { R.mo = ymd(new Date(X.q[0], X.q[1] - 1 + n, 1)).slice(0, 7); R.as = null; arOp(); };
    $('arPrev').onclick = () => mv(-1); $('arNext').onclick = () => mv(1); $('arNow').onclick = () => { R.mo = null; R.as = null; arOp(); };
    if ($('arAs')) $('arAs').onchange = e => { R.as = e.target.value; arOp(); };
    if ($('arCol')) $('arCol').onchange = e => { R.col = e.target.value; arOp(); };
    $('arPr').onclick = () => window.print();
    $('arXl').onclick = () => { try { if (!X.WK.length) throw new Error('no weekly targets for this month'); arOpXlsx(X); } catch (e) { alert('Excel not made: ' + e.message); } };
  }
  function arOpXlsx(X) {
    const {WK, G, upto} = X, nW = WK.length, cT = nW + 1, cG = nW + 2, cC = nW + 3, cD = nW + 4, cP = nW + 5, L = xlCol(cP), wv = (g, j) => X.col === 'c' ? g.wc[j] : g.wt[j];
    const grid = [[{t: 'Target vs collection by operation · ' + X.mName, s: 1}],
      [{t: nW + ' weeks, ' + fmtD(pd(WK[0])) + ' to ' + fmtD(addD(pd(WK[nW - 1]), 6)) + ' · as at ' + wk5(X.asOf) + ' (' + wkLabel(pd(X.asOf)) + ') · week columns = weekly ' + (X.col === 'c' ? 'collection' : 'target') + (op ? ' · ' + op : '') + ' · downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', s: 2}], []];
    const hA = [{t: 'Operation', s: 3}].concat(WK.map(w => ({t: wk5(w) + ' (' + wkLabel(pd(w)) + ')', s: 3})), [{t: 'Total', s: 3}, {t: 'Target', s: 3}, {t: 'Collections', s: 3}, {t: 'Difference', s: 3}, {s: 3}]);
    const hB = [...Array(cP + 1)].map(() => ({s: 3})); hB[cD] = {t: 'Value', s: 3}; hB[cP] = {t: '%', s: 3};
    grid.push(hA, hB); hA.ht = 30;
    const merges = ['A1:' + L + '1', 'A2:' + L + '2', xlCol(cD) + '4:' + xlCol(cP) + '4'];
    for (let c = 0; c < cD; c++) merges.push(xlCol(c) + '4:' + xlCol(c) + '5');
    const f = grid.length + 1;
    G.forEach((g, i) => { const R = grid.length + 1, z = i % 2, tx = z ? 6 : 4, nu = z ? 7 : 5, pc = z ? 13 : 12;
      grid.push([{t: g.n, s: tx}].concat(WK.map((w, j) => wv(g, j) == null ? {s: nu} : {v: wv(g, j), s: nu}),
        [{f: 'SUM(B' + R + ':' + xlCol(nW) + R + ')', s: nu}, g.T == null ? {s: nu} : {v: g.T, s: nu}, g.gl.length ? {v: g.C, s: nu} : {s: nu},
         {f: 'IF(' + xlCol(cG) + R + '="","",N(' + xlCol(cC) + R + ')-' + xlCol(cG) + R + ')', s: nu}, {f: 'IF(N(' + xlCol(cG) + R + ')=0,"",' + xlCol(cD) + R + '/' + xlCol(cG) + R + ')', s: pc}])); });
    const l = grid.length, R = l + 1, tr = [{t: 'Total', s: 10}];
    for (let c = 1; c <= cC; c++) tr.push({f: 'SUM(' + xlCol(c) + f + ':' + xlCol(c) + l + ')', s: 11});
    tr.push({f: 'IF(' + xlCol(cG) + R + '=0,"",SUMIF(' + xlCol(cG) + f + ':' + xlCol(cG) + l + ',"<>",' + xlCol(cC) + f + ':' + xlCol(cC) + l + ')-' + xlCol(cG) + R + ')', s: 11}, {f: 'IF(' + xlCol(cG) + R + '=0,"",' + xlCol(cD) + R + '/' + xlCol(cG) + R + ')', s: 15});
    grid.push(tr, []);
    ['Week columns: ' + (X.col === 'c' ? 'collection entered in Daily Collection for each week (blank = not started); Total = collected in the month so far.' : 'the operation\'s weekly targets; Total = the month target.'),
     'Target = weekly targets from the first week to the "as at" week (' + (upto + 1) + ' of ' + nW + '). Collections = Daily Collection entries in the same weeks. Difference = Collections minus Target; % = Difference ÷ Target. Totals and differences are formulas. AMB includes Jaffna (NDB).']
      .forEach((t, i) => { const r = grid.length + 1; grid.push([{t: (i + 1) + '. ' + t, s: 22}]); grid[r - 1].ht = 30; merges.push('A' + r + ':' + L + r); });
    return ccXlsx('Target vs collection by operation ' + X.mo + ' as at ' + X.asOf + '.xlsx', 'Target vs collection', grid, merges, [20].concat(WK.map(() => 15), [16, 15, 15, 15, 8]), 5);
  }
  // ---- v7.32 (2026-12-11, Oshan): Weekly target vs daily collection: one week, per operation: what the accountants entered each day
  // (Daily Collection) against the operation's weekly target (Monthly target by operation); running total vs target pace (1/6 per working day)
  const grpTgt = (g, k) => g.ot != null ? g.ot : (g.gl.some(l => C.tmap[l.id + '|' + k] != null) ? sumA(g.gl.map(l => C.tmap[l.id + '|' + k] || 0)) : null);
  function arWkData() {
    const R = C.ar, ws = R.wws || monday(new Date()), k = ymd(ws), today = new Date(); today.setHours(0, 0, 0, 0);
    const days = [...Array(7)].map((_, i) => addD(ws, i)), tk = ymd(today), G = opGroups(accLanes(), ws);
    const rows = G.map(g => { const dv = days.map(d => ymd(d) > tk || !g.gl.length ? null : sumA(g.gl.map(l => amt(l, ymd(d)) || 0)));
      return {n: g.n, gl: g.gl, dv, tot: sumA(dv.map(v => v || 0)), t: grpTgt(g, k), ent: g.gl.filter(l => amt(l, tk) != null).length}; });
    const wd = days.filter(d => d.getDay() !== 0), past = wd.filter(d => d <= today).length, cur = days[0] <= today && today <= days[6];
    const per = C.owper && C.owper[k] ? pd(C.owper[k]).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}) : null;
    return {ws, k, days, rows, past, left: 6 - past, cur, tk, per, today};
  }
  function arWk() {
    const X = arWkData(), R = C.ar, {ws, days, rows, past, left, cur} = X, we = days[6];
    const T = rows.some(r => r.t != null) ? sumA(rows.map(r => r.t || 0)) : null, Cc = sumA(rows.map(r => r.tot)), Ct = sumA(rows.filter(r => r.t != null).map(r => r.tot));
    const pace = T == null ? null : T * past / 6, D = days.map((d, i) => rows.some(r => r.dv[i] != null) ? sumA(rows.map(r => r.dv[i] || 0)) : null);
    const run = []; let acc = 0; D.forEach((v, i) => { if (v == null) { run.push(null); return; } acc += v; run.push(acc); });
    const pc = (c, t) => t ? '<b class="' + (c >= t ? 'up' : 'down') + '">' + pct(c, t) + '%</b>' : '<span class="hint">-</span>';
    const df = (c, t) => t == null ? '<span class="hint">-</span>' : '<span class="' + (c - t >= 0 ? 'up' : 'down') + '">' + am(c - t) + '</span>';
    const n0 = v => v == null ? '' : money0(v);
    let h = '<div class="wknav noprint"><button class="btn" id="awPrev">&lsaquo; Previous week</button><b>' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear() + '</b><button class="btn" id="awNext">Next week &rsaquo;</button><button class="btn" id="awNow">This week</button><button class="btn" id="awXl">&#11015; Excel</button><button class="btn p" id="awPr">Print / PDF</button></div>'
      + '<h2 class="pt" style="margin-bottom:2px">Weekly target vs daily collection &middot; ' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear() + '</h2>'
      + '<div class="hint">' + (X.per ? 'Week of the ' + esc(X.per) + ' targets' : 'No operation weekly targets for this week (account targets used where set)') + (op ? ' &middot; ' + esc(op) : '') + ' &middot; collection = what the accountants entered in Daily Collection &middot; Iceman IMS</div>'
      + '<div class="grid"><div class="tile"><b>' + n0(T) + '</b><span>Week target</span></div><div class="tile ' + (T && Ct >= (pace || 0) ? 'g' : 'a') + '"><b>' + money0(Cc) + '</b><span>Collected ' + (cur ? 'so far' : 'in the week') + '</span></div>'
      + '<div class="tile"><b>' + (T ? pct(Ct, T) + '%' : '-') + '</b><span>Achievement</span></div>'
      + (cur && T ? '<div class="tile"><b>' + money0(pace) + '</b><span>Expected by today (' + past + ' of 6 working days)</span></div><div class="tile ' + (Ct - pace >= 0 ? 'g' : 'r') + '"><b>' + am(Ct - pace) + '</b><span>Ahead / (behind)</span></div><div class="tile a"><b>' + (left ? money0(Math.max(0, T - Ct) / left) : '-') + '</b><span>Needed per working day (' + left + ' left)</span></div>' : '<div class="tile ' + (T == null || Ct - T >= 0 ? 'g' : 'r') + '"><b>' + (T == null ? '-' : am(Ct - T)) + '</b><span>Difference</span></div>') + '</div>'
      + '<div class="wrap"><table style="min-width:1150px"><thead><tr><th>Operation</th>' + (cur ? '<th class="n" title="Accounts with today\'s amount entered">Entered today</th>' : '') + days.map((d, i) => '<th class="n">' + DOW[i] + ' ' + d.getDate() + '</th>').join('')
      + '<th class="n">Week total</th><th class="n">Weekly target</th><th class="n">%</th><th class="n">Difference</th></tr></thead><tbody>'
      + rows.map((r, i) => '<tr' + (i % 2 ? ' class="z"' : '') + '><td><b>' + esc(r.n) + '</b>' + (r.gl.length ? '' : '<div class="hint" style="margin:0">no collection account</div>') + '</td>'
        + (cur ? '<td class="n">' + (r.gl.length ? '<span class="' + (r.ent === r.gl.length ? 'up' : 'down') + '">' + r.ent + ' of ' + r.gl.length + '</span>' : '') + '</td>' : '')
        + r.dv.map(v => '<td class="n">' + n0(v) + '</td>').join('') + '<td class="n"><b>' + (r.gl.length ? money0(r.tot) : '-') + '</b></td><td class="n">' + n0(r.t) + '</td><td class="n">' + pc(r.tot, r.t) + '</td><td class="n">' + df(r.tot, r.t) + '</td></tr>').join('')
      + '<tr class="tot"><td>Total</td>' + (cur ? '<td></td>' : '') + D.map(v => '<td class="n">' + n0(v) + '</td>').join('') + '<td class="n">' + money0(Cc) + '</td><td class="n">' + n0(T) + '</td><td class="n">' + (T ? pct(Ct, T) + '%' : '') + '</td><td class="n">' + (T == null ? '' : am(Ct - T)) + '</td></tr>'
      + (T ? '<tr class="sub"><td>Running total</td>' + (cur ? '<td></td>' : '') + run.map(v => '<td class="n">' + n0(v) + '</td>').join('') + '<td colspan="4"></td></tr>'
        + '<tr class="sub"><td>Target pace</td>' + (cur ? '<td></td>' : '') + days.map((d, i) => '<td class="n">' + money0(T * Math.min(6, i + 1) / 6) + '</td>').join('') + '<td colspan="4"></td></tr>'
        + '<tr class="sub"><td>Ahead / (behind)</td>' + (cur ? '<td></td>' : '') + run.map((v, i) => '<td class="n">' + (v == null ? '' : df(v, T * Math.min(6, i + 1) / 6)) + '</td>').join('') + '<td colspan="4"></td></tr>' : '')
      + '</tbody></table></div>'
      + '<div class="hint">Day columns = what the accountants entered in Daily Collection for the operation\'s bank accounts (blank = day still to come). Weekly target = the operation\'s target for this week (Account &rsaquo; Monthly target by operation); where an operation has none, its accounts\' own weekly targets are used. % = week total &divide; weekly target; Difference = week total minus target. '
      + 'Target pace = weekly target &divide; 6 per working day (Monday to Saturday). Total % and difference count only operations with a target. AMB includes Jaffna (NDB).</div>';
    $('arBody').innerHTML = h;
    $('awPrev').onclick = () => { R.wws = addD(ws, -7); arWk(); }; $('awNext').onclick = () => { R.wws = addD(ws, 7); arWk(); }; $('awNow').onclick = () => { R.wws = monday(new Date()); arWk(); };
    $('awPr').onclick = () => window.print();
    $('awXl').onclick = () => { try { arWkXlsx(X); } catch (e) { alert('Excel not made: ' + e.message); } };
  }
  function arWkXlsx(X) {
    const {ws, days, rows} = X, we = days[6], D0 = 1, cT = 8, cG = 9, cP = 10, cD = 11, L = xlCol(cD), col = xlCol;
    const grid = [[{t: 'Weekly target vs daily collection · ' + wkLabel(ws) + ' · ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear(), s: 1}],
      [{t: (X.per ? 'Week of the ' + X.per + ' targets' : 'No operation weekly targets for this week') + (op ? ' · ' + op : '') + ' · collection = Daily Collection entries · downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', s: 2}], [],
      [{t: 'Operation', s: 3}].concat(days.map((d, i) => ({t: DOW[i] + ' ' + d.getDate() + ' ' + fmtD(d).replace(/^\d+\s*/, ''), s: 3})), [{t: 'Week total', s: 3}, {t: 'Weekly target', s: 3}, {t: '%', s: 3}, {t: 'Difference', s: 3}])];
    grid[3].ht = 30;
    const f = grid.length + 1;
    rows.forEach((r, i) => { const R = grid.length + 1, z = i % 2, tx = z ? 6 : 4, nu = z ? 7 : 5, pc = z ? 13 : 12;
      grid.push([{t: r.n + (r.gl.length ? '' : ' (no collection account)'), s: tx}].concat(r.dv.map(v => v == null ? {s: nu} : {v, s: nu}),
        [{f: 'SUM(B' + R + ':H' + R + ')', s: nu}, r.t == null ? {s: nu} : {v: r.t, s: nu}, {f: 'IF(N(' + col(cG) + R + ')=0,"",' + col(cT) + R + '/' + col(cG) + R + ')', s: pc}, {f: 'IF(' + col(cG) + R + '="","",' + col(cT) + R + '-' + col(cG) + R + ')', s: nu}])); });
    const l = grid.length, R = l + 1, rg = c => col(c) + f + ':' + col(c) + l, cWt = 'SUMIF(' + rg(cG) + ',"<>",' + rg(cT) + ')', tr = [{t: 'Total', s: 10}];
    for (let c = D0; c <= cG; c++) tr.push({f: 'SUM(' + rg(c) + ')', s: 11});
    tr.push({f: 'IF(' + col(cG) + R + '=0,"",' + cWt + '/' + col(cG) + R + ')', s: 15}, {f: 'IF(' + col(cG) + R + '=0,"",' + cWt + '-' + col(cG) + R + ')', s: 11});
    grid.push(tr);
    const merges = ['A1:' + L + '1', 'A2:' + L + '2'];
    if (rows.some(r => r.t != null)) {
      const RR = grid.length + 1, RP = RR + 1;
      grid.push([{t: 'Running total', s: 8}].concat(days.map((d, i) => ymd(d) > X.tk ? {s: 9} : {f: 'SUM($B' + R + ':' + col(D0 + i) + R + ')', s: 9})));
      grid.push([{t: 'Target pace (1/6 per working day)', s: 8}].concat(days.map((d, i) => ({f: '$' + col(cG) + '$' + R + '*' + Math.min(6, i + 1) + '/6', s: 9}))));
      grid.push([{t: 'Ahead / (behind)', s: 8}].concat(days.map((d, i) => ymd(d) > X.tk ? {s: 9} : {f: col(D0 + i) + RR + '-' + col(D0 + i) + RP, s: 9})));
    }
    grid.push([]);
    const nt = 'Day columns = Daily Collection entries for the operation\'s bank accounts (blank = day still to come). Weekly target = the operation\'s target for the week (Monthly target by operation), else its accounts\' own targets. % = week total ÷ target; Difference = week total minus target; Total % and difference count only operations with a target. Target pace = weekly target ÷ 6 per working day. All totals are formulas. AMB includes Jaffna (NDB).';
    const r = grid.length + 1; grid.push([{t: nt, s: 22}]); grid[r - 1].ht = 45; merges.push('A' + r + ':' + L + r);
    return ccXlsx('Weekly target vs daily collection ' + ymd(ws) + '.xlsx', 'Weekly target vs collection', grid, merges, [30].concat(days.map(() => 13), [15, 15, 8, 15]), 4);
  }
  // ---- v7.33 (2026-12-11, Oshan): Daily collection by operation (week) = the "by account" report with the operation totals only (no bank accounts)
  // v10.8 (2026-12-20, Oshan): Weekly Collection Target = outstanding over the operation's limit at the Monday of the week (rpc cc_week_collect_target, Supabase/82; operation totals only)
  function wctLoad(k) {
    C.wct = C.wct || {}; if (C.wct[k]) return;
    C.wct[k] = {m: {}, wait: true};
    api('/rest/v1/rpc/cc_week_collect_target', {method: 'POST', body: {p_week: k}}).then(a => { const w = {m: {}}; (a || []).forEach(x => { w.m[x.op_group] = {d: x.over_days, v: Number(x.amount), r: Number(x.reach)}; w.as = x.as_of; }); C.wct[k] = w; }, () => { C.wct[k] = {m: {}, err: true}; })
      .then(() => { if ($('aoXl') && C.ar && C.ar.sub === 'opw' && ymd(C.ar.wws) === k) arOpw(); if (C.wct[k].err) delete C.wct[k]; });
  }
  const wctNote = X => 'Weekly Collection Target = the C40 outstanding (invoices and returned cheques, without journals) that was already over the operation\'s limit ' + (X.W.as ? 'in the export of ' + fmtD(pd(X.W.as)) + (X.W.as < X.k ? ' (no export of the Monday yet; the days are counted up to the Monday)' : ', the Monday of the week') : 'on the Monday of the week') + ': MT, AMB and IT over 60 days, CBL over 45, GT over 30, PLT over 17. GT - Kandy includes GT - Madawala.';
  function arOpw() {
    const R = C.ar; R.wws = R.wws || R.ws || monday(new Date());
    const X = arWkData(); wctLoad(X.k); X.W = C.wct[X.k];
    X.rows = X.rows.filter(r => r.gl.length || r.n !== 'GT - Madawala');   // v8.9.1 (2026-12-17, Oshan): not shown in this report (row, its target, Excel) while it has no collection account
    X.rows.forEach(r => { r.w = X.W.m[r.n] || null; });
    const {ws, days, rows} = X, we = days[6], anyW = rows.some(r => r.w), WT = sumA(rows.map(r => r.w ? r.w.v : 0));
    const wc = r => '<td class="n">' + (r.w ? '<b>' + money0(r.w.v) + '</b><div class="hint" style="margin:0;font-size:11px">Over ' + r.w.d + ' days</div>' : '<span class="hint">' + (X.W.wait ? '...' : '-') + '</span>') + '</td>';
    const xs = (c, t) => t ? '<td class="n"><span class="' + (c - t >= 0 ? 'up' : 'down') + '">' + am(c - t) + '</span></td><td class="n">' + pct(c, t) + '%</td>' : '<td></td><td></td>';
    const dc = (v, d) => '<td class="n">' + (v == null ? '<span class="hint">' + (ymd(d) > X.tk ? '' : '-') + '</span>' : money0(v)) + '</td>';
    const D = days.map((d, i) => ymd(d) > X.tk ? null : sumA(rows.map(r => r.dv[i] || 0))), TT = sumA(rows.map(r => r.tot)), anyT = rows.some(r => r.t != null), TG = sumA(rows.map(r => r.t || 0));
    $('arBody').innerHTML = '<div class="wknav noprint"><button class="btn" id="aoPrev">&lsaquo; Previous week</button><b>' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear() + '</b><button class="btn" id="aoNext">Next week &rsaquo;</button><button class="btn" id="aoNow">This week</button><button class="btn" id="aoXl">&#11015; Excel</button><button class="btn p" id="aoPr">Print / PDF</button></div>'
      + '<h2 class="pt" style="margin-bottom:2px">Daily collection by operation &middot; ' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear() + '</h2><div class="hint">' + (op ? 'Operation ' + esc(op) : 'All operations') + ' &middot; Iceman IMS</div>'
      + '<div class="wrap"><table style="min-width:1120px"><thead><tr><th>Operation</th><th class="n">Weekly Collection<br>Target</th><th class="n">Accounts</th>' + days.map((d, i) => '<th class="n">' + DOW[i] + ' ' + d.getDate() + '</th>').join('') + '<th class="n">Total</th><th class="n">Target</th><th class="n">Excess / (Short)</th><th class="n">%</th></tr></thead><tbody>'
      + rows.map((r, i) => '<tr' + (i % 2 ? ' class="z"' : '') + '><td><b>' + esc(r.n) + '</b></td>' + wc(r) + '<td class="n">' + (r.gl.length || '<span class="hint">none</span>') + '</td>' + r.dv.map((v, j) => dc(v, days[j])).join('') + '<td class="n"><b>' + (r.gl.length ? money0(r.tot) : '-') + '</b></td><td class="n">' + (r.t == null ? '' : money0(r.t)) + '</td>' + xs(r.tot, r.t) + '</tr>').join('')
      + '<tr class="tot"><td>Total</td><td class="n">' + (anyW ? money0(WT) : '') + '</td><td class="n">' + sumA(rows.map(r => r.gl.length)) + '</td>' + D.map(v => '<td class="n">' + (v == null ? '' : money0(v)) + '</td>').join('') + '<td class="n">' + money0(TT) + '</td><td class="n">' + (anyT ? money0(TG) : '') + '</td>' + (anyT && TG ? '<td class="n">' + am(TT - TG) + '</td><td class="n">' + pct(TT, TG) + '%</td>' : '<td></td><td></td>') + '</tr></tbody></table></div>'
      + '<div class="hint">' + esc(wctNote(X)) + '</div><div class="hint">Each row = the total of the operation\'s bank accounts in Daily Collection (blank = day still to come). Target = the operation\'s weekly target (Monthly target by operation); where an operation has none, its accounts\' own weekly targets are used. Excess / (Short) = week total minus the target. AMB includes Jaffna (NDB). The accounts behind each row: Daily collection by account (week).</div>';
    $('aoPrev').onclick = () => { R.wws = addD(ws, -7); arOpw(); }; $('aoNext').onclick = () => { R.wws = addD(ws, 7); arOpw(); }; $('aoNow').onclick = () => { R.wws = monday(new Date()); arOpw(); };
    $('aoPr').onclick = () => window.print();
    $('aoXl').onclick = () => { try { arOpwXlsx(X); } catch (e) { alert('Excel not made: ' + e.message); } };
  }
  function arOpwXlsx(X) {
    const {ws, days, rows} = X, we = days[6], col = xlCol, D0 = 3, cT = 10, cG = 11, nc = 14, L = col(nc - 1), anyW = rows.some(r => r.w);
    const grid = [[{t: 'Daily collection by operation · ' + wkLabel(ws) + ' · ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear(), s: 1}], [{t: (op ? 'Operation ' + op : 'All operations') + ' · downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', s: 2}], [],
      ['Operation', 'Weekly Collection Target', 'Accounts'].concat(days.map((d, i) => DOW[i] + ' ' + d.getDate() + ' ' + fmtD(d).replace(/^\d+\s*/, '')), ['Total', 'Target', 'Excess / (Short)', '%']).map(t => ({t, s: 3}))];
    grid[3].ht = 30;
    const f = grid.length + 1;
    rows.forEach((r, i) => { const R = grid.length + 1, z = i % 2, tx = z ? 6 : 4, nu = z ? 7 : 5, pc = z ? 13 : 12;
      grid.push([{t: r.n + (r.w ? ' (over ' + r.w.d + ' days)' : ''), s: tx}, r.w ? {v: r.w.v, s: nu} : {s: nu}, {t: r.gl.length ? String(r.gl.length) : 'none', s: tx}].concat(r.dv.map(v => v == null ? {s: nu} : {v, s: nu}),
        [{f: 'SUM(' + col(D0) + R + ':' + col(D0 + 6) + R + ')', s: nu}, r.t == null ? {s: nu} : {v: r.t, s: nu}, {f: 'IF(' + col(cG) + R + '="","",' + col(cT) + R + '-' + col(cG) + R + ')', s: nu}, {f: 'IF(N(' + col(cG) + R + ')=0,"",' + col(cT) + R + '/' + col(cG) + R + ')', s: pc}])); });
    const l = grid.length, R = l + 1, tr = [{t: 'Total', s: 10}];
    tr.push(anyW ? {f: 'SUM(B' + f + ':B' + l + ')', s: 11} : {s: 11}, {t: String(sumA(rows.map(r => r.gl.length))), s: 10});
    for (let c = D0; c <= cG; c++) tr.push({f: 'SUM(' + col(c) + f + ':' + col(c) + l + ')', s: 11});
    tr.push({f: col(cT) + R + '-' + col(cG) + R, s: 11}, {f: 'IF(' + col(cG) + R + '=0,"",' + col(cT) + R + '/' + col(cG) + R + ')', s: 15});
    grid.push(tr, [], [{t: 'Each row = the total of the operation\'s bank accounts in Daily Collection (blank = day still to come). Target = the operation\'s weekly target (Monthly target by operation), else its accounts\' own targets. Excess / (Short) = week total minus target. Totals, excess and % are formulas. AMB includes Jaffna (NDB). ' + wctNote(X), s: 22}]);
    grid[grid.length - 1].ht = 56;
    return ccXlsx('Daily collection by operation ' + ymd(ws) + ' to ' + ymd(we) + '.xlsx', 'By operation', grid, ['A1:' + L + '1', 'A2:' + L + '2', 'A' + (R + 2) + ':' + L + (R + 2)], [32, 17, 9].concat(days.map(() => 13), [15, 15, 15, 8]), 4);
  }
  // ---- v11.5 / v11.6 (2026-12-21, Oshan): Daily Target. v11.7 (Oshan): Weekly Target of this report only = everything that completes 60 days by the Friday of the week, each bill once (rpc cc_week_60_target, Supabase/87); then every day split in two: Target = everything unpaid that has completed
  // 60 days or more on that day (rpc cc_day_collect_target, Supabase/86; every operation 60 days) and Actual Collection = the Daily Collection entry, with the difference % small.
  // v11.9 (2026-12-22, Oshan's layout): every operation split into its C40 lines (rpc cc_week_60_target_lines / cc_day_collect_target_lines, Supabase/88), then the
  // operation's TOTAL row (Finance entry, Diff %, Excess, %), single-line operations (PLT, GT - Gothatuwa) as one row, GRAND Total at the end. Lines show the target only:
  // collections are entered per bank account, not per C40 line; only a line with its own account (AMB JAFFNA = Jaffna (NDB)) also shows its actual.
  const LINE_LANE = {'AMB JAFFNA': 'JFN'};
  function dctLoad(k, ds) {   // one load per week (weekly target + each day up to today), one redraw
    C.dct = C.dct || {}; if (C.dct[k]) return;
    C.dct[k] = {w: {}, wl: {}, d: {}, wait: true};
    const N = {w: {}, wl: {}, d: {}}, bad = () => { N.err = true; };
    const put = (a, o, l) => (a || []).forEach(x => { const v = Number(x.amount); o.m[x.op_group] = (o.m[x.op_group] || 0) + v; (l[x.op_group] = l[x.op_group] || {})[x.line] = {v, s: x.sort}; if (x.as_of) o.as = x.as_of; });
    Promise.all([api('/rest/v1/rpc/cc_week_60_target_lines', {method: 'POST', body: {p_week: k}}).then(a => { const o = {m: {}}; put(a, o, N.wl); Object.keys(o.m).forEach(g => { N.w[g] = {v: o.m[g]}; }); N.was = o.as; }, bad)]
      .concat(ds.map(d => api('/rest/v1/rpc/cc_day_collect_target_lines', {method: 'POST', body: {p_date: d}}).then(a => { const o = N.d[d] = {m: {}, l: {}}; put(a, o, o.l); }, bad))))
      .then(() => { C.dct[k] = N; if ($('adXl') && C.ar && C.ar.sub === 'opd' && ymd(C.ar.wws) === k) arOpd(); if (N.err) delete C.dct[k]; });
  }
  const dNote = X => ['Weekly Target = the unpaid sales (C40 invoices and returned cheques, without journals) that have completed 60 days on the Monday, plus those that complete 60 days on Tuesday, Wednesday, Thursday and Friday of the week, every operation 60 days, from the Monday export' + (X.was && X.was < X.k ? ' (no export of the Monday yet: that of ' + fmtD(pd(X.was)) + ')' : '') + '. Each bill is counted once.',
    'Target (each day) = all sales still unpaid that have completed 60 days or more on that day, every operation 60 days, from that morning\'s C40 export' + (X.late.length ? ' (no export on ' + X.late.map(d => fmtD(pd(d))).join(', ') + ': the last one before it, days counted up to the day)' : '') + '. An unpaid bill is in the target of every day until it is paid, so the days are not added together.',
    'Lines = the C40 classes of the operation (MT: MMT / HORECA per customer). Actual Collection = the amount entered in Daily Collection for the operation\'s bank accounts (- = not entered yet); it is entered per bank account, so it is shown on the operation\'s TOTAL row only, except AMB JAFFNA (own account, Jaffna NDB). Difference % = (Actual - Target) / Target.',
    'Excess / (Short) = total actual collection of the week (Monday to Sunday) minus the Weekly Target; % = total actual / Weekly Target. GRAND Total = the operation totals (lines are not added twice).'];
  // one list for the screen and both Excel files: k = line | tot (operation total) | one (single-line operation); grand total = tot + one rows
  function dItems(X, W) {
    const {days, rows, tk} = X, dk = days.map(ymd), out = [];
    rows.forEach(r => {
      const wl = W.wl[r.n] || {}, ls = {}; Object.keys(wl).forEach(l => { ls[l] = wl[l].s; }); dk.forEach(d => { const o = W.d[d] && W.d[d].l[r.n]; if (o) Object.keys(o).forEach(l => { if (ls[l] == null) ls[l] = o[l].s; }); });
      const names = Object.keys(ls).sort((a, b) => ls[a] - ls[b] || a.localeCompare(b));
      const opI = {label: r.n, w: r.w ? r.w.v : null, dt: r.dt, da: r.da, hasA: r.gl.length > 0, tot: r.tot};
      if (names.length < 2) { out.push(Object.assign({k: 'one', op: r.n}, opI)); return; }
      names.forEach(l => { const gl = r.gl.filter(x => x.operation === LINE_LANE[l]), hasA = gl.length > 0;
        const da = dk.map(d => hasA && d <= tk && gl.some(x => amt(x, d) != null) ? sumA(gl.map(x => amt(x, d) || 0)) : null);
        out.push({k: 'line', op: r.n, label: l, w: wl[l] ? wl[l].v : null, dt: dk.map(d => W.d[d] && W.d[d].l[r.n] && W.d[d].l[r.n][l] ? W.d[d].l[r.n][l].v : (W.d[d] && W.d[d].l[r.n] ? 0 : null)), da, hasA, tot: hasA ? sumA(da.map(v => v || 0)) : null}); });
      out.push(Object.assign({k: 'tot', op: r.n}, opI, {label: r.n + ' TOTAL'}));
    });
    return out;
  }
  function arOpd() {
    const R = C.ar; R.wws = R.wws || R.ws || monday(new Date());
    const X = arWkData(), {ws, days, k, tk} = X, we = days[6], dk = days.map(ymd); dctLoad(k, dk.filter(d => d <= tk)); const W = C.dct[k];
    const rows = X.rows = X.rows.filter(r => r.gl.length || r.n !== 'GT - Madawala');
    X.was = W.was; X.late = dk.filter(d => W.d[d] && W.d[d].as && W.d[d].as < d);
    rows.forEach(r => { r.w = W.w[r.n] || null; r.t = r.w ? r.w.v : null; r.dt = dk.map(d => W.d[d] && W.d[d].m[r.n] != null ? W.d[d].m[r.n] : null); r.da = dk.map((d, i) => d <= tk && r.gl.some(l => amt(l, d) != null) ? r.dv[i] : null); });
    const IT = X.items = dItems(X, W);
    const some = f => rows.some(r => f(r) != null), tot = f => some(f) ? sumA(rows.map(r => f(r) || 0)) : null;
    const wait = '<span class="hint">' + (W.wait ? '...' : '-') + '</span>', bl = 'border-left:2px solid #b9c1d6;';
    const df = (a, t) => a == null || !t ? '' : '<div class="' + (a >= t ? 'up' : 'down') + '" style="font-size:11px;font-weight:600">' + ((a - t) / t * 100).toFixed(1) + '%</div>';
    const dayC = (t, a, i, noA) => dk[i] > tk ? '<td style="' + bl + '"></td><td></td>' : '<td class="n" style="' + bl + '">' + (t == null ? wait : money0(t)) + '</td><td class="n">' + (noA ? '' : a == null ? '<span class="hint">-</span>' : '<b>' + money0(a) + '</b>' + df(a, t)) + '</td>';
    const xs = (c, t) => t ? '<td class="n"><span class="' + (c - t >= 0 ? 'up' : 'down') + '">' + am(c - t) + '</span></td><td class="n">' + pct(c, t) + '%</td>' : '<td></td><td></td>';
    const TT = sumA(rows.map(r => r.tot)), TG = tot(r => r.t), now = d => d === tk ? 'background:#c98a00;color:#fff;' : '';
    let prev = '';
    const row = it => { const ln = it.k === 'line', first = it.op !== prev; prev = it.op;
      return '<tr class="' + (ln ? 'dl' : it.k === 'tot' ? 'dsub' : 'done') + (first ? ' dfirst' : '') + '"><td>' + (ln ? esc(it.label) : '<b>' + esc(it.label) + '</b>') + '</td><td class="n">' + (it.w == null ? wait : ln ? money0(it.w) : '<b>' + money0(it.w) + '</b>') + '</td>'
        + days.map((d, j) => dayC(it.dt[j], it.da[j], j, !it.hasA)).join('')
        + '<td class="n" style="' + bl + '">' + (it.hasA ? '<b>' + money0(it.tot) + '</b>' : ln ? '' : '-') + '</td>' + (it.hasA ? xs(it.tot, it.w) : '<td></td><td></td>') + '</tr>'; };
    $('arBody').innerHTML = '<div class="wknav noprint"><button class="btn" id="adPrev">&lsaquo; Previous week</button><b>' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear() + '</b><button class="btn" id="adNext">Next week &rsaquo;</button><button class="btn" id="adNow">This week</button><button class="btn" id="adXd">&#11015; Excel (with design)</button><button class="btn" id="adXl">&#11015; Excel (data)</button><button class="btn p" id="adPr">Print / PDF</button></div>'
      + '<h2 class="pt" style="margin-bottom:2px">Daily Target &middot; ' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear() + '</h2><div class="hint">' + (op ? 'Operation ' + esc(op) : 'All operations') + ' &middot; Target = unpaid sales that have completed 60 days on the day &middot; lines = C40 classes, actual on the TOTAL row &middot; Iceman IMS</div>'
      + (W.err ? '<div class="hint down">Some target figures could not be loaded. Open the report again.</div>' : '')
      + '<style>table.dtg tbody td:first-child{white-space:nowrap}table.dtg tr.dl td{background:#fff;color:#33415c}table.dtg tr.dl td:first-child{padding-left:22px}table.dtg tr.dsub td{background:#fff3d6}table.dtg tr.done td{background:#f4f7ff}table.dtg tr.dfirst td{border-top:2px solid #b9c1d6}'
      + '@media print{#page table.dtg{font-size:6.6pt!important;table-layout:auto}#page table.dtg th,#page table.dtg td{padding:2px 2px!important;font-size:6.7pt!important}#page table.dtg div{font-size:5.6pt!important}#page table.dtg td,#page table.dtg th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style><div class="wrap"><table class="dtg" data-print-land style="min-width:1250px"><thead><tr><th rowspan="2">Operation</th><th rowspan="2" class="n">Weekly Target<div style="font-weight:400;font-size:11px">60 days by ' + fmtD(days[4]) + '</div></th>' + days.map((d, i) => '<th colspan="2" style="text-align:center;' + bl + now(dk[i]) + '">' + DOW[i] + ' ' + d.getDate() + '</th>').join('')
      + '<th rowspan="2" class="n" style="' + bl + '">Total actual<br>collection</th><th rowspan="2" class="n">Excess / (Short)</th><th rowspan="2" class="n">%</th></tr><tr>' + days.map((d, i) => '<th class="n" style="' + bl + now(dk[i]) + '">Target</th><th class="n" style="' + now(dk[i]) + '">Actual</th>').join('') + '</tr></thead><tbody>'
      + IT.map(row).join('')
      + '<tr class="tot"><td>GRAND Total</td><td class="n">' + (TG == null ? '' : money0(TG)) + '</td>' + days.map((d, j) => dayC(tot(r => r.dt[j]), tot(r => r.da[j]), j)).join('') + '<td class="n" style="' + bl + '">' + money0(TT) + '</td>' + (TG ? '<td class="n">' + am(TT - TG) + '</td><td class="n">' + pct(TT, TG) + '%</td>' : '<td></td><td></td>') + '</tr></tbody></table></div>'
      + dNote(X).map(t => '<div class="hint">' + esc(t) + '</div>').join('');
    $('adPrev').onclick = () => { R.wws = addD(ws, -7); arOpd(); }; $('adNext').onclick = () => { R.wws = addD(ws, 7); arOpd(); }; $('adNow').onclick = () => { R.wws = monday(new Date()); arOpd(); };
    $('adPr').onclick = () => window.print();
    $('adXl').onclick = () => { try { if (W.wait) throw new Error('the figures are still loading'); arOpdXlsx(X); } catch (e) { alert('Excel not made: ' + e.message); } };
    $('adXd').onclick = () => { try { if (W.wait) throw new Error('the figures are still loading'); arOpdUiXlsx(X); } catch (e) { alert('Excel not made: ' + e.message); } };
  }
  // v11.8 (2026-12-22, Oshan): Daily Target "Excel (with design)" = the table as on the screen: day headings over Target / Actual (today gold), the difference % small
  // under each Actual (green up / red down), Excess / (Short) red when short. v11.9: lines (one row each, target only), then the operation's TOTAL row (value row + % row,
  // light amber), single-line operations as one row (value + %), GRAND Total = the TOTAL and single rows. Totals, differences and % are formulas.
  function arOpdUiXlsx(X) {
    const {ws, days, tk} = X, IT = X.items, we = days[6], col = xlCol, dk = days.map(ymd), D = i => 2 + i * 2, cG = 1, cT = 16, cX = 17, cP = 18, L = col(cP);
    const EXT = {fmts: [[166, '#,##0;[Red](#,##0);0'], [167, '[Color10]+0.0%;[Red]-0.0%;0.0%'], [168, '0%']],
      fonts: ['<font><b/><sz val="8"/><name val="Calibri"/></font>', '<font><sz val="10"/><color rgb="FF8A94A6"/><name val="Calibri"/></font>', '<font><sz val="10"/><color rgb="FF33415C"/><name val="Calibri"/></font>'],
      fills: ['<fill><patternFill patternType="solid"><fgColor rgb="FFC98A00"/><bgColor indexed="64"/></patternFill></fill>', '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF3D6"/><bgColor indexed="64"/></patternFill></fill>'],
      // 23-24 name, 25-26 number, 27-28 bold number, 29-30 %, 31 gold heading, 32-33 "-", 34-36 GRAND Total, 37-38 0%, 39 GRAND 0%  (index 0 = single row (zebra blue), 1 = TOTAL row (amber))
      xs: [[0, 1, 3, 1, 'left', 1, 'top'], [0, 1, 7, 1, 'left', 1, 'top'], [166, 0, 3, 1, 'right', 0, 'top'], [166, 0, 7, 1, 'right', 0, 'top'], [166, 1, 3, 1, 'right', 0, 'top'], [166, 1, 7, 1, 'right', 0, 'top'],
        [167, 6, 3, 1, 'right', 0, 'top'], [167, 6, 7, 1, 'right', 0, 'top'], [0, 3, 6, 1, 'center', 1], [0, 7, 3, 1, 'right', 0, 'top'], [0, 7, 7, 1, 'right', 0, 'top'],
        [0, 1, 5, 1, 'left', 0, 'top'], [166, 1, 5, 1, 'right', 0, 'top'], [167, 6, 5, 1, 'right', 0, 'top'], [168, 0, 3, 1, 'right', 0, 'top'], [168, 0, 7, 1, 'right', 0, 'top'], [168, 1, 5, 1, 'right', 0, 'top'],
        // 40 line name (indented look: plain), 41 line number, 42 line %, 43 line blank, 44 line 0%
        [0, 8, 0, 1, 'left', 0, 'top'], [166, 8, 0, 1, 'right', 0, 'top'], [167, 6, 0, 1, 'right', 0, 'top'], [0, 8, 0, 1, 'right', 0, 'top'], [168, 8, 0, 1, 'right', 0, 'top']]};
    const S = {op: [23, 24], num: [25, 26], bold: [27, 28], pc: [29, 30], gold: 31, dash: [32, 33], tT: 34, tN: 35, tP: 36, pp: [37, 38], tPP: 39, lT: 40, lN: 41, lP: 42, lB: 43, lPP: 44};
    const fut = j => dk[j] > tk, hs = j => dk[j] === tk ? S.gold : 3, dp = (t, a) => 'IF(OR(N(' + t + ')=0,NOT(ISNUMBER(' + a + '))),"",(' + a + '-' + t + ')/' + t + ')';
    const h1 = [{t: 'Operation', s: 3}, {t: 'Weekly Target', s: 3}], h2 = [{s: 3}, {t: '60 days by ' + DOW[4] + ' ' + fmtD(days[4]), s: 3}], merges = ['A1:' + L + '1', 'A2:' + L + '2', 'A4:A5'];
    days.forEach((d, i) => { h1.push({t: DOW[i] + ' ' + d.getDate(), s: hs(i)}, {s: hs(i)}); h2.push({t: 'Target', s: hs(i)}, {t: 'Actual', s: hs(i)}); merges.push(col(D(i)) + '4:' + col(D(i) + 1) + '4'); });
    ['Total actual collection', 'Excess / (Short)', '%'].forEach((t, i) => { h1.push({t, s: 3}); h2.push({s: 3}); merges.push(col(cT + i) + '4:' + col(cT + i) + '5'); });
    h1.ht = 20; h2.ht = 28;
    const grid = [[{t: 'Daily Target · ' + wkLabel(ws) + ' · ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear(), s: 1}],
      [{t: (op ? 'Operation ' + op : 'All operations') + ' · Target = unpaid sales that have completed 60 days on the day · lines = C40 classes, actual on the TOTAL row · downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', s: 2}], [], h1, h2];
    const vm = (c, n) => merges.push(col(c) + n + ':' + col(c) + (n + 1)), opRows = [];
    // two rows (value + %) for TOTAL / single / GRAND Total, one row for a line without its own actual, two for a line with one
    const put = (st, z, label, wk, dt, da, act, two) => {
      const n = grid.length + 1, ln = z === 'l', T = st ? S.tT : ln ? S.lT : S.op[z], N = st ? S.tN : ln ? S.lN : S.num[z], B = st ? S.tN : ln ? S.lN : S.bold[z], P = st ? S.tP : ln ? S.lP : S.pc[z], PP = st ? S.tPP : ln ? S.lPP : S.pp[z], a = [], b = [];
      const m = c => { if (two) vm(c, n); };
      a.push({t: label, s: T}); b.push({s: T}); m(0);
      a.push(wk); b.push({s: B}); m(cG);
      days.forEach((d, j) => { const tc = col(D(j)) + n, ac = col(D(j) + 1) + n;
        if (fut(j)) { a.push({s: N}, {s: N}); b.push({s: N}, {s: N}); m(D(j)); m(D(j) + 1); return; }
        a.push(dt(j)); b.push({s: N}); m(D(j));
        a.push(da(j)); b.push(act ? {f: dp(tc, ac), s: P} : {s: N}); if (!act) m(D(j) + 1); });
      if (act) { a.push({f: 'SUM(' + days.map((d, j) => col(D(j) + 1) + n).join(',') + ')', s: B}, {f: 'IF(N(' + col(cG) + n + ')=0,"",' + col(cT) + n + '-' + col(cG) + n + ')', s: B}, {f: 'IF(N(' + col(cG) + n + ')=0,"",' + col(cT) + n + '/' + col(cG) + n + ')', s: PP}); }
      else a.push({s: ln ? S.lB : N}, {s: ln ? S.lB : N}, {s: ln ? S.lB : N});
      b.push({s: B}, {s: B}, {s: PP}); m(cT); m(cX); m(cP);
      if (two) { b.ht = 13; grid.push(a, b); } else grid.push(a);
      return n; };
    IT.forEach(it => { const ln = it.k === 'line', z = ln ? 'l' : it.k === 'tot' ? 1 : 0, B = ln ? S.lN : S.bold[z], N = ln ? S.lN : S.num[z], DS = ln ? S.lB : S.dash[z];
      const n = put(false, z, it.label, it.w == null ? {t: '-', s: DS} : {v: it.w, s: B}, j => it.dt[j] == null ? {t: '-', s: DS} : {v: it.dt[j], s: N},
        j => !it.hasA ? {s: ln ? S.lB : N} : it.da[j] == null ? {t: '-', s: DS} : {v: it.da[j], s: B}, it.hasA, !ln || it.hasA);
      if (!ln) opRows.push(n); });
    const sm = c => ({f: 'IF(COUNT(' + opRows.map(x => col(c) + x).join(',') + ')=0,"",SUM(' + opRows.map(x => col(c) + x).join(',') + '))', s: S.tN});
    put(true, 0, 'GRAND Total', sm(cG), j => sm(D(j)), j => sm(D(j) + 1), true, true);
    // the GRAND Total row's total collection = sum of the operations' totals (not of the days), so the lines are never added twice
    grid[grid.length - 2][cT] = sm(cT);
    grid.push([]);
    dNote(X).concat('Totals, differences and % are formulas. The data version of this report is "Excel (data)".').forEach(t => { const r = grid.length + 1; grid.push([{t, s: 22}]); grid[r - 1].ht = 18; merges.push('A' + r + ':' + L + r); });
    return ccXlsx('Daily Target ' + ymd(ws) + ' to ' + ymd(we) + ' (design).xlsx', 'Daily Target', grid, merges, [22, 18].concat(...days.map((d, j) => fut(j) ? [9, 9] : [13, 13]), [15, 16, 7]), 5, EXT);
  }
  function arOpdXlsx(X) {   // A operation / line, B Weekly Target, then per day Target / Actual / Difference %, then the week; v11.9: lines, operation TOTAL rows, GRAND Total of the TOTAL rows
    const {ws, days, tk} = X, IT = X.items, we = days[6], col = xlCol, D = i => 2 + i * 3, cT = 23, cG = 1, cX = 24, cP = 25, L = col(cP), dp = (t, a) => 'IF(OR(N(' + t + ')=0,' + a + '=""),"",(' + a + '-' + t + ')/' + t + ')';
    const h1 = [{t: 'Operation / line', s: 3}, {t: 'Weekly Target (60 days by ' + fmtD(days[4]) + ')', s: 3}], h2 = [{s: 3}, {s: 3}], merges = ['A1:' + L + '1', 'A2:' + L + '2', 'A4:A5', 'B4:B5'];
    days.forEach((d, i) => { h1.push({t: DOW[i] + ' ' + fmtD(d), s: 3}, {s: 3}, {s: 3}); h2.push({t: 'Target', s: 3}, {t: 'Actual', s: 3}, {t: 'Diff %', s: 3}); merges.push(col(D(i)) + '4:' + col(D(i) + 2) + '4'); });
    ['Total actual collection', 'Excess / (Short)', '%'].forEach((t, i) => { h1.push({t, s: 3}); h2.push({s: 3}); merges.push(col(cT + i) + '4:' + col(cT + i) + '5'); });
    const grid = [[{t: 'Daily Target · ' + wkLabel(ws) + ' · ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear(), s: 1}], [{t: (op ? 'Operation ' + op : 'All operations') + ' · downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', s: 2}], [], h1, h2];
    h1.ht = 30;
    const acts = r => days.map((d, i) => col(D(i) + 1) + r).join(','), opRows = [];
    IT.forEach(it => { const n = grid.length + 1, ln = it.k === 'line', sb = it.k === 'tot', tx = ln ? 4 : sb ? 17 : 6, nu = ln ? 5 : sb ? 18 : 7, pc = ln ? 12 : sb ? 19 : 13, v = x => x == null ? {s: nu} : {v: x, s: nu}, g = [{t: it.label, s: tx}, v(it.w)];
      days.forEach((d, j) => g.push(v(it.dt[j]), it.hasA ? v(it.da[j]) : {s: nu}, it.hasA ? {f: dp(col(D(j)) + n, col(D(j) + 1) + n), s: pc} : {s: pc}));
      if (it.hasA) g.push({f: 'SUM(' + acts(n) + ')', s: nu}, {f: 'IF(' + col(cG) + n + '="","",' + col(cT) + n + '-' + col(cG) + n + ')', s: nu}, {f: 'IF(N(' + col(cG) + n + ')=0,"",' + col(cT) + n + '/' + col(cG) + n + ')', s: pc});
      else g.push({s: nu}, {s: nu}, {s: pc});
      grid.push(g); if (!ln) opRows.push(n); });
    const n = grid.length + 1, sm = c => ({f: 'IF(COUNT(' + opRows.map(x => col(c) + x).join(',') + ')=0,"",SUM(' + opRows.map(x => col(c) + x).join(',') + '))', s: 11}), tr = [{t: 'GRAND Total', s: 10}, sm(1)];
    days.forEach((d, j) => tr.push(sm(D(j)), sm(D(j) + 1), {f: dp(col(D(j)) + n, col(D(j) + 1) + n), s: 15}));
    tr.push(sm(cT), {f: 'IF(N(' + col(cG) + n + ')=0,"",' + col(cT) + n + '-' + col(cG) + n + ')', s: 11}, {f: 'IF(N(' + col(cG) + n + ')=0,"",' + col(cT) + n + '/' + col(cG) + n + ')', s: 15});
    grid.push(tr, []);
    dNote(X).concat('Totals, differences and % are formulas. GRAND Total = the operation TOTAL rows and the single-line operations.').forEach(t => { const r = grid.length + 1; grid.push([{t, s: 22}]); grid[r - 1].ht = 18; merges.push('A' + r + ':' + L + r); });
    return ccXlsx('Daily Target ' + ymd(ws) + ' to ' + ymd(we) + '.xlsx', 'Daily Target', grid, merges, [22, 18].concat(...days.map(d => ymd(d) > tk ? [8, 8, 7] : [15, 15, 8]), [16, 16, 8]), 5);
  }
  // ---- v12.1 (2026-12-24, Oshan's chart): Daily Collection. Monthly Collection = the sales of two months before (December = October) from C40 Sales By Customer Details,
  // credit notes taken off (rpc cc_month_collect, Supabase/94; loaded by Push-LocSalesToIMS.ps1); Daily Collection = that / working days of the month (26, admin can change);
  // then the days of one week with the amounts entered in Daily Collection (difference % small). A week that runs over a month end is split, because each month has its own sales month.
  // With VAT is the default: customers pay the invoice with VAT, so the bank collections include it.
  const dcSeg = d => { const m1 = new Date(d.getFullYear(), d.getMonth(), 1), m2 = new Date(d.getFullYear(), d.getMonth() + 1, 0), a = monday(d), b = addD(a, 6); return {a: a < m1 ? m1 : a, b: b > m2 ? m2 : b, m: m1}; };
  const dcMon = d => d.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}), dcDay = d => pad(d.getDate()) + '-' + d.toLocaleDateString('en-GB', {month: 'short'}).slice(0, 3) + '-' + String(d.getFullYear()).slice(2);
  // v12.5 (Oshan): the sales can be of any dates he chooses (R.sr = [from, to]; rpc cc_sales_range, Supabase/95) in place of the month two months before, with the number of working days typed by hand (R.sd);
  // v12.6 (Oshan: how much must be collected from the 21st to the 31st): with his own From / To dates two columns come after Daily Collection: To collect = Daily Collection x the target days shown, Still to collect = that - collected.
  // Target days (R.td): '' Monday to Saturday without 25 December, 's' Monday to Saturday, 'a' all 7 days. His own dates are kept in this browser (ccDcSel) until the last date has passed.
  const dcKeep = R => { try { if (R.dcr) localStorage.setItem('ccDcSel', JSON.stringify({dcr: R.dcr, sr: R.sr || null, sd: R.sd, td: R.td || '', dcv: R.dcv || ''})); else localStorage.removeItem('ccDcSel'); } catch (e) {} };
  const dcBack = R => { if (R.dcInit) return; R.dcInit = true; try { const s = JSON.parse(localStorage.getItem('ccDcSel') || 'null'), ok = x => Array.isArray(x) && x.length === 2 && x.every(v => /^\d{4}-\d\d-\d\d$/.test(v));
    if (s && ok(s.dcr) && s.dcr[1] >= ymd(new Date())) { R.dcr = s.dcr; if (ok(s.sr) && s.sd >= 1 && s.sd <= 400) { R.sr = s.sr; R.sd = Number(s.sd); } R.td = ['s', 'a'].includes(s.td) ? s.td : ''; R.dcv = s.dcv || undefined; } } catch (e) {} };
  const dcOff = d => d.getDay() === 0 || ymd(d).slice(5) === '12-25';
  const dcWdOf = (x, y) => { let n = 0; for (let d = x; d <= y; d = addD(d, 1)) if (!dcOff(d)) n++; return Math.max(1, n); };
  function dcLoad(mk, own) {
    C.dcm = C.dcm || {}; if (C.dcm[mk]) return;
    C.dcm[mk] = {wait: true, lines: [], days: 26};
    (own ? api('/rest/v1/rpc/cc_sales_range', {method: 'POST', body: {p_from: own[0], p_to: own[1]}}) : api('/rest/v1/rpc/cc_month_collect', {method: 'POST', body: {p_month: mk}})).then(o => { C.dcm[mk] = o; }, () => { C.dcm[mk] = {err: true, lines: [], days: 26}; })
      .then(() => { if ($('dcXl') && C.ar && C.ar.sub === 'dc') arDc(); if (C.dcm[mk] && C.dcm[mk].err) delete C.dcm[mk]; });
  }
  function dcData() {
    const R = C.ar, today = new Date(); today.setHours(0, 0, 0, 0);
    const own = R.sr || null, wk7 = d => ({a: monday(d), b: addD(monday(d), 6), m: new Date(d.getFullYear(), d.getMonth(), 1)});
    const S = R.dcr ? {a: pd(R.dcr[0]), b: pd(R.dcr[1]), m: new Date(pd(R.dcr[0]).getFullYear(), pd(R.dcr[0]).getMonth(), 1)} : (own ? wk7 : dcSeg)(R.dcd ? pd(R.dcd) : today), mk = own ? own.join('_') : ymd(S.m), tk = ymd(today), days = []; for (let d = S.a; d <= S.b; d = addD(d, 1)) days.push(d);
    dcLoad(mk, own); const W = C.dcm[mk] || {err: true, lines: [], days: 26}, vat = R.dcv !== 'net', val = x => x.net == null ? null : Number(x.net) + (vat ? Number(x.tax) : 0);
    const G = opGroups(accLanes(), null).concat(OPW.filter(([n, cs]) => n !== 'GT - Madawala' && cs.some(c => canC(c, 'view')) && (!op || cs.includes(op)) && !accLanes().some(l => cs.includes(l.operation))).map(([n, cs]) => ({n, cs, gl: []})));
    const act = gl => days.map(d => { const k = ymd(d); return k <= tk && gl.some(l => amt(l, k) != null) ? sumA(gl.map(l => amt(l, k) || 0)) : null; });
    const cashD = gl => { const os = [...new Set(gl.map(l => l.operation))]; return days.map(d => ymd(d) > tk ? null : cashSum(os.map(o => cashV(o, ymd(d))))); };
    const items = [];
    G.filter(g => g.gl.length || g.n !== 'GT - Madawala').sort((a, b) => OPW.findIndex(o => o[0] === a.n) - OPW.findIndex(o => o[0] === b.n)).forEach(g => {
      const ls = W.lines.filter(l => l.op_group === g.n).sort((a, b) => a.sort - b.sort), vs = ls.map(val), M = vs.some(v => v != null) ? sumA(vs.map(v => v || 0)) : null, da = act(g.gl), cash = C.hasCash && g.gl.length ? cashD(g.gl) : null;   // v13.5 (Oshan): Cash on Hand of the operation (AMB = AMB + Jaffna), shown under its total, never in the sums
      if (ls.length < 2) { items.push({k: 'one', label: g.n, n0: g.n, cash, m: M, da, hasA: g.gl.length > 0}); return; }
      ls.forEach(l => { const gl = g.gl.filter(x => x.operation === LINE_LANE[l.line]); items.push({k: 'line', label: l.line, m: val(l), da: act(gl), hasA: gl.length > 0}); });
      items.push({k: 'tot', n: ls.length, label: g.n + ' TOTAL', n0: g.n, cash, m: M, da, hasA: g.gl.length > 0});
    });
    // v12.4 (Oshan's layout): under the GRAND Total (the day's collection) Balance = collected - Daily Collection, Cumulative = collected from the first date shown, Cumulative Balance = the balances added up.
    // Sundays and 25 December have no Daily Collection target (the 26 working days of December 2026 = Monday to Saturday without the 25th). A past day with nothing entered counts as 0 once a later day is entered.
    const ml = G.flatMap(g => g.gl), noT = d => R.td === 'a' ? false : R.td === 's' ? d.getDay() === 0 : dcOff(d), tot = act(ml), lastJ = tot.reduce((p, v, j) => v != null ? j : p, -1), ex = [];
    const miss = items.filter(i => i.k !== 'line' && i.m == null).map(i => i.label.replace(' TOTAL', ''));   // operations whose sales are not loaded: no balance then
    G.forEach(g => { const M = sumA(W.lines.filter(l => l.op_group === g.n).map(l => val(l) || 0)); act(g.gl).forEach((x, j) => { if (!own && M > 0 && x > M) ex.push(g.n + ' ' + dcDay(days[j]) + ': ' + money0(x)); }); });
    const wd = own ? R.sd : Number(W.days) || 26, GT = miss.length ? null : sumA(items.filter(i => i.k !== 'line').map(i => i.m)) / wd; let c = 0, k = 0;
    const bal = days.map((d, j) => { const off = noT(d); if (j > lastJ) return {off, on: false}; c += tot[j] || 0; if (!off) k++; return {off, on: true, a: tot[j], t: off ? 0 : GT, c, k, ct: GT == null ? null : GT * k}; });
    const cs = items.filter(i => i.cash), cashT = cs.length ? days.map((d, j) => cashSum(cs.map(i => i.cash[j]))) : null;
    return {S, mk, tk, days, W, vat, items, cashT, ex, miss, bal, noT, wd, own, td: R.td || '', nT: days.filter(d => !noT(d)).length, col: !!R.dcr && !miss.length, src: own ? dcDay(pd(own[0])) + ' to ' + dcDay(pd(own[1])) : W.src ? dcMon(pd(W.src)) : '', mName: own ? '' : dcMon(S.m), cName: own ? 'Sales Collection' : 'Monthly Collection', late: own && W.upto && own[1] >= W.upto ? W.upto : ''};
  }
  const dcNote = X => [(X.own ? 'Sales Collection = the sales of ' : 'Monthly Collection of ' + X.mName + ' = the sales of ') + (X.src || 'two months before') + ' (C40 Sales By Customer Details, credit notes taken off, ' + (X.vat ? 'with VAT' : 'without VAT') + '). MT is split into MMT / HORECA by customer. YARA, Crysbro and MCC are not included.',
    'Daily Collection = ' + X.cName + ' / ' + X.wd + ' working days' + (X.own ? ' (typed on the page)' : '') + '.',
    'Days = the amounts entered in Daily Collection for the operation\'s bank accounts (- = not entered). They are entered per bank account, so they are on the TOTAL row only, except AMB JAFFNA (own account, Jaffna NDB). % = (collected - Daily Collection) / Daily Collection.',
    'Balance = GRAND Total of the day - Daily Collection. Cumulative = collected from ' + dcDay(X.S.a) + ' (the first date shown). Cumulative Balance = the balances of the days added up. Until every operation has entered a day, that day shows short.',
    X.td === 'a' ? 'Every day has a Daily Collection target, Sundays too.' : 'Sundays' + (X.td ? '' : ' and 25 December') + ' have no Daily Collection target, so a collection on those days is all balance.'].concat(X.col ? ['To collect = Daily Collection x ' + X.nT + ' target days from ' + dcDay(X.S.a) + ' to ' + dcDay(X.S.b) + '. Still to collect = To collect - collected on those days (+ = collected more).'] : [], X.cashT ? ['Cash on Hand = the cash still in hand on that day, as entered in Daily Collection (- = not entered). It is not part of the collection, the balances or Still to collect.'] : []);
  function arDc() {
    dcBack(C.ar); const R = C.ar, X = dcData(), {S, days, W, items, wd, tk} = X, main = items.filter(i => i.k !== 'line'), sum = f => main.some(i => f(i) != null) ? sumA(main.map(i => f(i) || 0)) : null;
    const wait = '<span class="hint">' + (W.wait ? '...' : '-') + '</span>', bl = 'border-left:2px solid #b9c1d6;', now = d => ymd(d) === tk ? 'background:#c98a00;color:#fff;' : '';
    const df = (a, t) => a == null || !t ? '' : '<div class="' + (a >= t ? 'up' : 'down') + '" style="font-size:11px;font-weight:600">' + ((a - t) / t * 100).toFixed(1) + '%</div>';
    const dc = (a, t, d, hasA) => '<td class="n" style="' + bl + '">' + (ymd(d) > tk || !hasA ? '' : a == null ? '<span class="hint">-</span>' : '<b>' + money0(a) + '</b>' + (X.noT(d) ? '' : df(a, t))) + '</td>';
    const pz = Math.min(1, 1040 / (170 + (X.col ? 4 : 2) * 85 + days.length * 78));   // print: more columns = smaller letters, so no day is cut on A4 landscape
    const pc = X.col ? 5 : 3, two = (T, da, bold) => { if (!X.col) return ''; const l = da == null ? null : T - da, w = v => bold ? '<b>' + v + '</b>' : v; return '<td class="n" style="' + bl + '">' + w(money0(T)) + '</td><td class="n">' + (l == null ? '' : '<b class="' + (Math.round(l) > 0 ? 'down' : 'up') + '">' + (Math.round(l) < 0 ? '+' : '') + money0(Math.abs(l)) + '</b>') + '</td>'; };
    const cRow = (label, a) => '<tr class="csh"><td colspan="' + pc + '">' + esc(label) + '</td>' + days.map((d, j) => '<td class="n" style="' + bl + '">' + (ymd(d) > tk ? '' : a[j] == null ? '<span class="hint">-</span>' : money0(a[j])) + '</td>').join('') + '</tr>';
    const row = i => { const ln = i.k === 'line', b = v => v == null ? wait : ln ? money0(v) : '<b>' + money0(v) + '</b>', t = i.m == null ? null : i.m / wd;
      return '<tr class="' + (ln ? 'dl' : i.k === 'tot' ? 'dsub' : 'done') + '"><td>' + (ln ? esc(i.label) : '<b>' + esc(i.label) + '</b>') + '</td><td class="n">' + b(i.m) + '</td><td class="n">' + b(t) + '</td>' + two(t * X.nT, i.hasA ? sumA(i.da) : null, !ln) + days.map((d, j) => dc(i.da[j], t, d, i.hasA)).join('') + '</tr>' + (i.cash ? cRow(i.n0 + ' Cash on Hand', i.cash) : ''); };
    const sg = (v, t) => { const r = Math.round(v); return '<b class="' + (r >= 0 ? 'up' : 'down') + '">' + (r > 0 ? '+' : '') + money0(r) + '</b>' + (t ? '<div class="' + (r >= 0 ? 'up' : 'down') + '" style="font-size:11px;font-weight:600">' + (v / t * 100).toFixed(1) + '%</div>' : ''); };
    const bRow = (label, small, f) => '<tr class="bal"><td colspan="' + pc + '"><b>' + label + '</b> <span class="hint" style="font-size:11px">' + small + '</span></td>' + X.bal.map((b, j) => '<td class="n" style="' + bl + '">' + (b.on ? f(b) : ymd(days[j]) > tk ? '' : '<span class="hint">-</span>') + '</td>').join('') + '</tr>';
    const GM = sum(i => i.m), GT = GM == null ? null : GM / wd, adm = me && me.role === 'admin', per = dcDay(S.a) + ' to ' + dcDay(S.b);
    $('arBody').innerHTML = '<div class="wknav noprint"><button class="btn" id="dcPrev">&lsaquo; Previous</button><b>' + per + '</b><button class="btn" id="dcNext">Next &rsaquo;</button><button class="btn" id="dcNow">This week</button>'
      + '<label>From <input id="dcFrom" type="date" value="' + ymd(S.a) + '"></label><label>To <input id="dcTo" type="date" value="' + ymd(S.b) + '"></label>'
      + '<select id="dcVat" title="Sales value"><option value="vat"' + (X.vat ? ' selected' : '') + '>Sales with VAT</option><option value="net"' + (X.vat ? '' : ' selected') + '>Sales without VAT</option></select>'
      + '<button class="btn" id="dcXl">&#11015; Excel</button><button class="btn p" id="dcPr">Print / PDF</button></div>'
      + '<div class="wknav noprint"><label>Sales used <select id="dcSm"><option value="m"' + (X.own ? '' : ' selected') + '>Month (two months before)</option><option value="r"' + (X.own ? ' selected' : '') + '>My own dates</option></select></label>'
      + (X.own ? '<label>Sales from <input id="dcSf" type="date" value="' + X.own[0] + '"></label><label>to <input id="dcSt" type="date" value="' + X.own[1] + '"></label>' : '')
      + '<label>Working days <input id="dcWd" type="number" min="1" max="' + (X.own ? 400 : 31) + '" style="width:64px" value="' + wd + '"' + (X.own || (adm && !W.wait && !W.err) ? '' : ' disabled') + '></label>'
      + '<label>Target days <select id="dcTd">' + [['', 'Mon to Sat, not 25 Dec'], ['s', 'Mon to Sat'], ['a', 'All 7 days']].map(([v, n]) => '<option value="' + v + '"' + (X.td === v ? ' selected' : '') + '>' + n + ' (' + days.filter(d => v === 'a' || (v === 's' ? d.getDay() !== 0 : !dcOff(d))).length + ')</option>').join('') + '</select></label>'
      + (R.dcr || X.own || X.td ? '<button class="btn" id="dcRs">Reset</button>' : '') + '</div>'
      + '<h2 class="pt" style="margin-bottom:2px">Daily Collection &middot; ' + (X.mName ? esc(X.mName) + ' &middot; ' : '') + per + '</h2><div class="hint">' + (op ? 'Operation ' + esc(op) : 'All operations') + ' &middot; ' + X.cName + ' = ' + esc(X.src || '...') + ' sales ' + (X.vat ? 'with' : 'without') + ' VAT &middot; ' + wd + ' working days &middot; Iceman IMS</div>'
      + (R.dcMsg ? '<div class="hint down">' + esc(R.dcMsg) + '</div>' : '')
      + (X.late ? '<div class="hint down">The sales are in the IMS only up to ' + dcDay(addD(pd(X.late), -1)) + ' (the last C40 export), so the last days of the sales dates are not complete.</div>' : '')
      + (W.err ? '<div class="hint down">The sales figures could not be loaded. Open the report again.</div>' : '')
      + (!W.wait && !W.err && GM == null ? '<div class="hint down">The sales of ' + esc(X.src) + ' are not loaded yet.</div>' : '')
      + (W.unplaced ? '<div class="hint">Not included: Rs ' + money0(Number(W.unplaced)) + ' (with VAT) of sales lines with no operation in C40 (no Ref No).</div>' : '')
      + '<style>table.dcg tbody td:first-child{white-space:nowrap}table.dcg tbody td{vertical-align:top}table.dcg tr.dl td{background:#fff;color:#33415c}table.dcg tr.dl td:first-child{padding-left:22px}table.dcg tr.dsub td{background:#fff3d6;border-bottom:2px solid #b9c1d6}table.dcg tr.done td{background:#f4f7ff;border-bottom:2px solid #b9c1d6}table.dcg tr.bal td{background:#e6ecfb;border-top:2px solid #b9c1d6}table.dcg tr.csh td{border-bottom:2px solid #b9c1d6}'
      + '@media print{#page table.dcg th,#page table.dcg td{padding:2px ' + (4 * pz).toFixed(1) + 'px!important;font-size:' + (8.5 * pz).toFixed(2) + 'pt!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}#page table.dcg td div,#page table.dcg th div{font-size:' + (7 * pz).toFixed(2) + 'pt!important}}</style>'
      + '<div class="wrap"><table class="dcg" data-print-land style="min-width:' + (900 + (X.col ? 250 : 0) + Math.max(0, days.length - 7) * 105) + 'px"><thead><tr><th>Operation</th><th class="n">' + X.cName + '<div style="font-weight:400;font-size:11px">' + esc(X.src) + ' sales</div></th><th class="n">Daily Collection<div style="font-weight:400;font-size:11px">/ ' + wd + ' days</div></th>' + (X.col && GM != null ? '<th class="n" style="' + bl + 'background:#7a1f3d">To collect<div style="font-weight:400;font-size:11px">' + dcDay(S.a).slice(0, 6) + ' to ' + dcDay(S.b).slice(0, 6) + ', ' + X.nT + ' days</div></th><th class="n" style="background:#7a1f3d">Still to collect<div style="font-weight:400;font-size:11px">as entered now</div></th>' : '')
      + days.map(d => '<th class="n" style="' + bl + now(d) + '">' + dcDay(d) + '<div style="font-weight:400;font-size:11px">' + d.toLocaleDateString('en-GB', {weekday: 'short'}) + '</div></th>').join('') + '</tr></thead><tbody>' + items.map(row).join('')
      + '<tr class="tot"><td>GRAND Total</td><td class="n">' + (GM == null ? wait : money0(GM)) + '</td><td class="n">' + (GT == null ? wait : money0(GT)) + '</td>' + (GT == null ? '' : two(GT * X.nT, sumA(days.map((d, j) => sum(i => i.da[j]))), true)) + days.map((d, j) => dc(sum(i => i.da[j]), null, d, true)).join('') + '</tr>'
      + (GM == null || X.miss.length ? '' : bRow('Balance', 'GRAND Total - Daily Collection', b => sg((b.a || 0) - b.t, b.t))
        + bRow('Cumulative', 'collected from ' + dcDay(S.a), b => '<b>' + money0(b.c) + '</b>') + bRow('Cumulative Balance', 'Cumulative - Daily Collection up to the day', b => sg(b.c - b.ct, b.ct))) + (X.cashT ? cRow('Total Cash on Hand', X.cashT) : '') + '</tbody></table></div>'
      + (GM != null && X.miss.length ? '<div class="down" style="margin:6px 0">The sales of ' + esc(X.src) + ' are not loaded for: ' + esc(X.miss.join(', ')) + '. So the Balance rows are not shown.</div>' : '')
      + (X.ex.length ? '<div class="down" style="font-weight:600;margin:6px 0">Check this entry: ' + esc(X.ex.join('; ')) + '. One day is more than the operation\'s whole Monthly Collection, so the totals and balances may be wrong.</div>' : '')
      + dcNote(X).map(t => '<div class="hint">' + esc(t) + '</div>').join('');
    const wk = d => { R.dcd = d; R.dcr = null; R.dcMsg = ''; arDc(); };
    $('dcPrev').onclick = () => wk(ymd(addD(S.a, -1))); $('dcNext').onclick = () => wk(ymd(addD(S.b, 1))); $('dcNow').onclick = () => wk(null);
    // v12.3: own dates (Oshan). One month at a time, because every month has its own sales month and working days
    const rng = isTo => { const f = $('dcFrom').value, u = $('dcTo').value; if (!f || !u || f < '2020' || u < '2020') return;
      let x = pd(f), y = pd(u); R.dcMsg = ''; if (y < x) { if (isTo) x = y; else y = addD(x, 6); } else if (!isTo && ymd(x).slice(0, 7) !== ymd(y).slice(0, 7)) y = addD(x, 6);
      const e = X.own ? addD(x, 61) : new Date(x.getFullYear(), x.getMonth() + 1, 0); if (y > e) { y = e; if (isTo) R.dcMsg = X.own ? 'The table shows 62 days at most.' : 'The dates stop at ' + dcDay(e) + ': the next month has its own Monthly Collection, so choose it separately.'; }
      R.dcr = [ymd(x), ymd(y)]; arDc(); };
    $('dcFrom').onchange = () => rng(false); $('dcTo').onchange = () => rng(true);
    $('dcVat').onchange = e => { R.dcv = e.target.value; arDc(); };
    $('dcSm').onchange = e => { R.dcMsg = ''; if (e.target.value === 'r') { const f = W.src ? pd(W.src) : new Date(S.m.getFullYear(), S.m.getMonth() - 2, 1), u = new Date(f.getFullYear(), f.getMonth() + 1, 0); R.sr = [ymd(f), ymd(u)]; R.sd = wd; }
      else { R.sr = null; if (R.dcr && R.dcr[0].slice(0, 7) !== R.dcr[1].slice(0, 7)) R.dcr = null; } arDc(); };
    if (X.own) { const sr = isTo => { const f = $('dcSf').value, u = $('dcSt').value; if (!f || !u || f < '2020' || u < '2020') return; let x = pd(f), y = pd(u); if (y < x) { if (isTo) x = y; else y = addD(x, 6); } if (y > addD(x, 400)) y = addD(x, 400);
      R.sr = [ymd(x), ymd(y)]; R.sd = dcWdOf(x, y); arDc(); }; $('dcSf').onchange = () => sr(false); $('dcSt').onchange = () => sr(true); }
    $('dcTd').onchange = e => { R.td = e.target.value; arDc(); }; if ($('dcRs')) $('dcRs').onclick = () => { R.sr = null; R.td = ''; R.dcv = undefined; wk(null); }; dcKeep(R);
    $('dcWd').onchange = e => { const v = parseInt(e.target.value, 10); if (!(v >= 1 && v <= (X.own ? 400 : 31))) { e.target.value = wd; return; }
      if (X.own) { R.sd = v; arDc(); return; }
      api('/rest/v1/rpc/cc_set_month_days', {method: 'POST', body: {p_month: X.mk, p_days: v}}).then(() => { delete C.dcm[X.mk]; arDc(); }, x => { alert('Not saved: ' + x.message); arDc(); }); };
    $('dcPr').onclick = () => window.print();
    $('dcXl').onclick = () => { try { if (W.wait) throw new Error('the figures are still loading'); arDcXlsx(X); } catch (e) { alert('Excel not made: ' + e.message); } };
  }
  function arDcXlsx(X) {   // the table as on the screen; the working days are one cell (B3), Daily Collection, totals and % are formulas
    const {S, days, items, wd, tk} = X, col = xlCol, o = X.col ? 5 : 3, nc = o + days.length, L = col(nc - 1), per = dcDay(S.a) + ' to ' + dcDay(S.b), merges = ['A1:' + L + '1', 'A2:' + L + '2'];
    const EXT = {fmts: [[166, '#,##0;[Red](#,##0);0'], [167, '[Color10]+0.0%;[Red]-0.0%;0.0%'], [168, '+0.0%;-0.0%;0.0%'], [169, '+#,##0;-#,##0;0'], [170, '[Color10]+#,##0;[Red]-#,##0;0'], [171, '#,##0;(#,##0);0']], fonts: ['<font><b/><sz val="8"/><name val="Calibri"/></font>', '<font><b/><sz val="8"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'],
      fills: ['<fill><patternFill patternType="solid"><fgColor rgb="FFC98A00"/><bgColor indexed="64"/></patternFill></fill>', '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF3D6"/><bgColor indexed="64"/></patternFill></fill>', '<fill><patternFill patternType="solid"><fgColor rgb="FFE3F4E8"/><bgColor indexed="64"/></patternFill></fill>'],
      // 23-25 line name / number / blank, 26-28 single row (blue) name / number / %, 29-31 TOTAL (amber), 32-34 GRAND Total (navy), 35 gold heading, 36 working days, 37 GRAND Total difference in Rs
      xs: [[0, 0, 0, 1, 'left'], [166, 0, 0, 1, 'right'], [167, 6, 0, 1, 'right'], [0, 1, 3, 1, 'left', 0, 'top'], [166, 1, 3, 1, 'right', 0, 'top'], [167, 6, 3, 1, 'right', 0, 'top'], [0, 1, 7, 1, 'left', 0, 'top'], [166, 1, 7, 1, 'right', 0, 'top'], [167, 6, 7, 1, 'right', 0, 'top'],
        [0, 3, 2, 1, 'left', 0, 'top'], [166, 3, 2, 1, 'right', 0, 'top'], [168, 7, 2, 1, 'right', 0, 'top'], [0, 3, 6, 1, 'center', 1], [0, 1, 4, 1, 'center'], [169, 7, 2, 1, 'right', 0, 'top'], [0, 1, 5, 1, 'left'], [166, 1, 5, 1, 'right'], [170, 1, 5, 1, 'right'], [167, 1, 5, 1, 'right'], [171, 3, 2, 1, 'right', 0, 'top'], [0, 1, 8, 1, 'left'], [166, 1, 8, 1, 'right']]};   // 38-41 balance / cumulative rows, 42 GRAND Total still to collect (white when over), 43-44 Cash on Hand
    const ST = {line: [23, 24, 25], one: [26, 27, 28], tot: [29, 30, 31], grand: [32, 33, 34]};
    const grid = [[{t: 'Daily Collection · ' + (X.mName ? X.mName + ' · ' : '') + per, s: 1}], [{t: (op ? 'Operation ' + op : 'All operations') + ' · ' + X.cName + ' = ' + X.src + ' sales ' + (X.vat ? 'with' : 'without') + ' VAT · downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', s: 2}],
      [{t: X.own ? 'Working days of the sales dates' : 'Working days of the month', s: 16}, {v: wd, s: 36}], [{t: 'Operation', s: 3}, {t: X.cName + ' (' + X.src + ' sales)', s: 3}, {t: 'Daily Collection', s: 3}].concat(X.col ? [{t: 'To collect ' + dcDay(S.a) + ' to ' + dcDay(S.b) + ' (' + X.nT + ' days)', s: 3}, {t: 'Still to collect (minus = over)', s: 3}] : [], days.map(d => ({t: dcDay(d), s: ymd(d) === tk ? 35 : 3})))];
    grid[3].ht = X.col ? 48 : 32; const mainR = [];
    const put = (k, label, m, da, two, has) => { const n = grid.length + 1, [A, N, P] = ST[k], a = [{t: label, s: A}, m || {t: '-', s: N}, m ? {f: 'B' + n + '/$B$3', s: N} : {t: '-', s: N}], b = [{s: A}, {s: N}, {s: N}];
      if (X.col) { a.push(m ? {f: 'C' + n + '*' + X.nT, s: N} : {s: N}, m && has ? {f: 'D' + n + '-SUM(' + col(o) + n + ':' + L + n + ')', s: N} : {s: N}); b.push({s: N}, {s: N}); }
      days.forEach((d, j) => { const c = col(o + j) + n; a.push(da(j) || {s: N}); b.push(da(j) && !X.noT(d) ? {f: 'IF(OR(NOT(ISNUMBER(' + c + ')),N(C' + n + ')=0),"",(' + c + '-C' + n + ')/C' + n + ')', s: P} : {s: N}); });
      grid.push(a); if (two) { b.ht = 13; grid.push(b); ['A', 'B', 'C', 'D', 'E'].slice(0, o).forEach(c => merges.push(c + n + ':' + c + (n + 1))); } return n; };
    const cashR = [], putC = (t, f) => { const n = grid.length + 1; grid.push([{t, s: 43}].concat([...Array(o - 1)].map(() => ({s: 43})), days.map((d, j) => ymd(d) > tk ? {s: 44} : f(j) || {t: '-', s: 44}))); merges.push('A' + n + ':' + col(o - 1) + n); return n; };
    let l0 = null;
    items.forEach(i => { const N = ST[i.k][1], da = j => ymd(days[j]) > tk || !i.hasA ? null : i.da[j] == null ? {t: '-', s: N} : {v: i.da[j], s: N};
      const rows = []; if (i.k === 'line') { const n = put('line', i.label, i.m == null ? null : {v: i.m, s: N}, da, i.hasA, i.hasA); (l0 = l0 || []).push(n); return; }
      mainR.push(put(i.k, i.label, i.m == null ? null : i.k === 'tot' ? {f: l0.map(n => 'B' + n).join('+'), s: N} : {v: i.m, s: N}, da, true, i.hasA)); l0 = null; if (i.cash) cashR.push(putC(i.n0 + ' Cash on Hand', j => i.cash[j] == null ? null : {v: i.cash[j], s: 44})); });
    const N = ST.grand[1], sm = c => ({f: 'SUM(' + mainR.map(n => c + n).join(',') + ')', s: N}), any = j => items.some(i => i.k !== 'line' && i.da[j] != null);
    const gr = put('grand', 'GRAND Total', items.some(i => i.m != null) ? sm('B') : null, j => any(j) ? sm(col(o + j)) : null, false, true); if (X.col) grid[gr - 1][4].s = 42;
    if (!X.miss.length && items.some(i => i.m != null)) { const T = '$C$' + gr, rB = gr + 1, rC = gr + 3, rD = gr + 4;   // rows: Balance, its %, Cumulative, Cumulative Balance, its %
      const add = (t, f, s) => { const n = grid.length + 1; grid.push([{t, s: 38}].concat([...Array(o - 1)].map(() => ({s: 38})), X.bal.map((b, j) => { const v = b.on ? f(col(o + j), b) : null; return v ? {f: v, s} : {s: 39}; }))); merges.push('A' + n + ':' + col(o - 1) + n); };
      add('Balance (GRAND Total - Daily Collection)', (c, b) => 'N(' + c + gr + ')' + (b.off ? '' : '-' + T), 40); add('Balance %', (c, b) => b.off ? '' : 'IF(' + T + '=0,"",' + c + rB + '/' + T + ')', 41);
      add('Cumulative (collected from ' + dcDay(S.a) + ')', c => 'SUM($' + col(o) + gr + ':' + c + gr + ')', 39); add('Cumulative Balance', (c, b) => c + rC + '-' + T + '*' + b.k, 40); add('Cumulative Balance %', (c, b) => b.k ? 'IF(' + T + '=0,"",' + c + rD + '/(' + T + '*' + b.k + '))' : '', 41); }
    if (cashR.length) putC('Total Cash on Hand', j => X.cashT[j] == null ? null : {f: 'SUM(' + cashR.map(n => col(o + j) + n).join(',') + ')', s: 44});
    if (X.ex.length) grid.push([{t: 'Check this entry: ' + X.ex.join('; ') + '. One day is more than the operation\'s whole Monthly Collection, so the totals may be wrong.', s: 16}]);
    grid.push([]); dcNote(X).concat('Change the working days in B3 and the daily figures follow.').forEach(t => { const r = grid.length + 1; grid.push([{t, s: 22}]); grid[r - 1].ht = 28; merges.push('A' + r + ':' + L + r); });
    return ccXlsx('Daily Collection ' + ymd(S.a) + ' to ' + ymd(S.b) + '.xlsx', 'Daily Collection', grid, merges, [36, 20, 24].concat(X.col ? [20, 18] : [], days.map(() => 14)), 4, EXT);
  }
  // ---- report 2 ----
  function arAcc() {
    const R = C.ar, ws = R.ws || monday(new Date()); R.ws = ws;
    const days = [...Array(7)].map((_, i) => addD(ws, i)), we = addD(ws, 6), ls = accLanes(), G = opGroups(ls, ws), k = ymd(ws), tk = ymd(new Date());
    const gT = g => g.ot != null ? g.ot : (g.gl.some(l => C.tmap[l.id + '|' + k] != null) ? sumA(g.gl.map(l => C.tmap[l.id + '|' + k] || 0)) : null);
    const xs = (c, t) => t ? '<td class="n"><span class="' + (c - t >= 0 ? 'up' : 'down') + '">' + am(c - t) + '</span></td><td class="n">' + pct(c, t) + '%</td>' : '<td></td><td></td>';
    const dayV = (l, d) => { const v = amt(l, ymd(d)); return v == null ? '<span class="hint">' + (ymd(d) > tk ? '' : '-') + '</span>' : money0(v); };
    let h = '<div class="wknav noprint"><button class="btn" id="aaPrev">&lsaquo; Previous week</button><b>' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear() + '</b><button class="btn" id="aaNext">Next week &rsaquo;</button><button class="btn" id="aaNow">This week</button><button class="btn" id="aaXl">&#11015; Excel</button><button class="btn p" id="aaPr">Print / PDF</button></div>'
      + '<h2 class="pt" style="margin-bottom:2px">Daily collection by account &middot; ' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear() + '</h2><div class="hint">' + (op ? 'Operation ' + esc(op) : 'All operations') + ' &middot; Iceman IMS</div>'
      + '<style>@media print{#page table.dtg{font-size:6.6pt!important;table-layout:auto}#page table.dtg th,#page table.dtg td{padding:3px 2px!important;font-size:6.7pt!important}#page table.dtg div{font-size:5.6pt!important}#page table.dtg td,#page table.dtg th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style><div class="wrap"><table class="dtg" data-print-land style="min-width:1250px"><thead><tr><th>Collection account</th><th>A/C No</th><th>Company / bank</th><th>Operation</th><th>Accountant</th>' + days.map((d, i) => '<th class="n">' + DOW[i] + ' ' + d.getDate() + '</th>').join('') + '<th class="n">Total</th><th class="n">Target</th><th class="n">Excess / (Short)</th><th class="n">%</th></tr></thead><tbody>';
    let zi = 0, TT = 0, TG = 0, anyT = false; const DT = days.map(() => 0);
    G.forEach(g => {
      g.gl.forEach(l => { const tot = wkSum([l], ws), t = g.ot == null ? C.tmap[l.id + '|' + k] : null;
        h += '<tr' + (zi++ % 2 ? ' class="z"' : '') + '><td>' + esc(l.name) + '</td><td>' + esc(l.acc_no || '') + '</td><td>' + esc(l.department || '') + '</td><td>' + esc(l.operation || '') + '</td><td>' + esc(l.officer || '') + '</td>' + days.map(d => '<td class="n">' + dayV(l, d) + '</td>').join('')
          + '<td class="n"><b>' + money0(tot) + '</b></td><td class="n">' + (t == null ? '' : money0(t)) + '</td>' + xs(tot, t) + '</tr>'; });
      const ds = days.map(d => sumA(g.gl.map(l => amt(l, ymd(d)) || 0))), tot = sumA(ds), t = gT(g);
      ds.forEach((v, i) => DT[i] += v); TT += tot; if (t != null) { TG += t; anyT = true; }
      h += '<tr class="sub"><td colspan="5">' + esc(g.n) + ' total' + (g.gl.length ? '' : ' <span style="font-weight:400">(no collection account)</span>') + '</td>' + ds.map(v => '<td class="n">' + money0(v) + '</td>').join('') + '<td class="n">' + money0(tot) + '</td><td class="n">' + (t == null ? '' : money0(t)) + '</td>' + xs(tot, t) + '</tr>';
    });
    h += '<tr class="tot"><td colspan="5">Total</td>' + DT.map(v => '<td class="n">' + money0(v) + '</td>').join('') + '<td class="n">' + money0(TT) + '</td><td class="n">' + (anyT ? money0(TG) : '') + '</td>' + (anyT && TG ? '<td class="n">' + am(TT - TG) + '</td><td class="n">' + pct(TT, TG) + '%</td>' : '<td></td><td></td>') + '</tr></tbody></table></div>'
      + '<div class="hint">Blank day = no amount entered (or a day still to come). Operation total target = the operation\'s weekly target (Monthly target by operation); where an operation has none, its accounts\' own weekly targets are used. Excess / (Short) = week total minus the target. AMB includes Jaffna (NDB).</div>';
    $('arBody').innerHTML = h;
    $('aaPrev').onclick = () => { R.ws = addD(ws, -7); arAcc(); }; $('aaNext').onclick = () => { R.ws = addD(ws, 7); arAcc(); }; $('aaNow').onclick = () => { R.ws = monday(new Date()); arAcc(); };
    $('aaPr').onclick = () => window.print();
    $('aaXl').onclick = () => { try { ccExcel(ws); } catch (e) { alert('Excel download failed: ' + e.message); } };
  }
  // v7.31: the week by account Excel (Daily Collection layout), grouped into the 9 operations; operation total target = its weekly target
  function ccExcel(ws) {
    ws = ws || (C.pr && C.pr.ws) || monday(new Date());
    const ls = accLanes(), G = opGroups(ls, ws), k = ymd(ws), we = addD(ws, 6), days = [...Array(7)].map((_, i) => addD(ws, i));
    const col = xlCol, head = ['Collection account', 'A/C No', 'Company / bank', 'Operation', 'Accountant'].concat(days.map((d, i) => DOW[i] + ' ' + d.getDate() + ' ' + fmtD(d).replace(/^\d+\s*/, '')), ['Total', 'Target', 'Excess / (Short)', '%']);
    const D0 = 5, cT = D0 + 7, cG = cT + 1, nc = head.length;
    const grid = [[{t: 'Daily collection by account · ' + wkLabel(ws) + ' · ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear(), s: 1}], [{t: (op ? 'Operation ' + op : 'All operations') + ' · downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', s: 2}], [], head.map(t => ({t, s: 3}))];
    grid[3].ht = 30;
    const merges = ['A1:' + col(nc - 1) + '1', 'A2:' + col(nc - 1) + '2'], subRows = [];
    const xP = (R, s1, s2) => [{f: 'IF(' + col(cG) + R + '="","",' + col(cT) + R + '-' + col(cG) + R + ')', s: s1}, {f: 'IF(N(' + col(cG) + R + ')=0,"",' + col(cT) + R + '/' + col(cG) + R + ')', s: s2}];
    let zi = 0;
    G.forEach(g => {
      const first = grid.length + 1;
      g.gl.forEach(l => { const z = zi++ % 2, tx = z ? 6 : 4, nu = z ? 7 : 5, pc = z ? 13 : 12, R = grid.length + 1, t = g.ot == null ? C.tmap[l.id + '|' + k] : null, vals = days.map(d => amt(l, ymd(d)));
        grid.push([{t: l.name, s: tx}, {t: l.acc_no || '', s: tx}, {t: l.department || '', s: tx}, {t: l.operation || '', s: tx}, {t: l.officer || '', s: tx}]
          .concat(vals.map(v => v == null ? {s: nu} : {v, s: nu}), [{f: 'SUM(' + col(D0) + R + ':' + col(D0 + 6) + R + ')', v: sumA(vals.map(v => v || 0)), s: nu}, t == null ? {s: nu} : {v: Number(t), s: nu}], xP(R, nu, pc))); });
      const last = grid.length, R = last + 1, has = g.gl.length > 0;
      const row = [{t: g.n + ' total' + (has ? '' : ' (no collection account)'), s: 8}, {s: 8}, {s: 8}, {s: 8}, {s: 8}];
      for (let c = D0; c <= cT; c++) row.push(has ? {f: 'SUM(' + col(c) + first + ':' + col(c) + last + ')', s: 9} : {v: 0, s: 9});
      row.push(g.ot != null ? {v: g.ot, s: 9} : has ? {f: 'IF(COUNT(' + col(cG) + first + ':' + col(cG) + last + ')=0,"",SUM(' + col(cG) + first + ':' + col(cG) + last + '))', s: 9} : {s: 9});
      grid.push(row.concat(xP(R, 9, 14))); merges.push('A' + R + ':E' + R); subRows.push(R);
    });
    const R = grid.length + 1, tot = [{t: 'Total', s: 10}, {s: 10}, {s: 10}, {s: 10}, {s: 10}];
    for (let c = D0; c <= cG; c++) tot.push({f: subRows.length ? 'SUM(' + subRows.map(r => col(c) + r).join(',') + ')' : '0', s: 11});
    tot.push({f: col(cT) + R + '-' + col(cG) + R, s: 11}, {f: 'IF(' + col(cG) + R + '=0,"",' + col(cT) + R + '/' + col(cG) + R + ')', s: 15});
    grid.push(tot); merges.push('A' + R + ':E' + R);
    grid.push([], [{t: 'Blank day = no amount entered (or a day still to come). Operation total target = the operation\'s weekly target (Monthly target by operation); where an operation has none, its accounts\' own targets are used. Excess / (Short) = week total minus the target. Totals, excess and % are formulas. AMB includes Jaffna (NDB).', s: 22}]);
    grid[grid.length - 1].ht = 30; merges.push('A' + (R + 2) + ':' + col(nc - 1) + (R + 2));
    return ccXlsx('Daily collection by account ' + ymd(ws) + ' to ' + ymd(we) + (op ? ' ' + op : '') + '.xlsx', 'Daily Collection', grid, merges, [30, 19, 20, 12, 13].concat(days.map(() => 12.5), [14, 13, 14, 8]), 4);
  }
  // v7.26 (2026-12-11): a report document on the page (.adoc: title, meta, numbered sections, tables, notes) -> .xlsx, as shown on screen;
  // amounts come from data-v (exact, with cents) where the cell has it, else from the text. Row colours: header navy, group blue-grey, sub amber, Total navy, striped.
  function ccDomXlsx(file, sheet) {
    const doc = document.querySelector('#page .adoc'); if (!doc) throw new Error('no report on the page');
    const txt = e => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim();
    const grid = [], merges = [], wmax = [];
    const col = n => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
    const parse = (cell, s) => {   // -> {v, pct} or null
      if (cell.dataset && cell.dataset.v != null && cell.dataset.v !== '' && isFinite(cell.dataset.v)) return {v: Number(cell.dataset.v)};
      const m = s.replace(/^Rs\.?\s*/i, '').match(/^(\()?(-)?([\d,]*\d(?:\.\d+)?)\)?(%)?$/);
      if (!m || (m[1] && !s.endsWith(')') && !m[4])) return null;
      if (!m[4] && /^0\d|^\d{7,}$/.test(m[3])) return null;   // v7.27: bank account numbers (no commas, 7+ digits or leading 0) stay text
      const n = Number(m[3].replace(/,/g, '')) * (m[1] || m[2] ? -1 : 1);
      return m[4] ? {v: n / 100, pct: 1} : {v: n};
    };
    const line = (t, s) => { if (!t) return; const r = [{t, s: s === 2 && t.length > 110 ? 22 : s}]; if (r[0].s === 22) r.ht = 15 * Math.ceil(t.length / 120); grid.push(r); };
    const h = doc.querySelector('.adoc-h');
    if (h) { const co = h.querySelector('.adoc-co'), t1 = h.querySelector('h2'), sub = h.querySelector('.hint');
      if (co) line(txt(co), 2); if (t1) line(txt(t1), 1); if (sub) line(txt(sub), 2);
      h.querySelectorAll('.adoc-meta tr').forEach(r => line([...r.cells].map(txt).join(': '), 2));
      line('Downloaded ' + new Date().toLocaleString('en-GB') + ' from Iceman IMS', 2); }
    [...doc.children].forEach(el => {
      if (el.classList.contains('adoc-h') || el.classList.contains('adoc-sign')) return;
      if (el.matches('h3, .adoc-s')) { grid.push([]); line(txt(el), 16); return; }
      if (el.classList.contains('adoc-n')) { grid.push([]); line((el.querySelector('b') ? txt(el.querySelector('b')) : '') || 'Notes', 16); el.querySelectorAll('li').forEach((li, i) => line((i + 1) + '. ' + txt(li), 2)); return; }
      if (el.classList.contains('adoc-f')) { grid.push([]); line(txt(el), 2); return; }
      if (el.tagName !== 'TABLE') return;
      const occ = {}, r0 = grid.length;
      [...el.rows].forEach((tr, ri) => {
        const R = r0 + ri, row = grid[R] = grid[R] || [], k = tr.classList, hd = [...tr.cells].every(c => c.tagName === 'TH');
        const sty = hd ? [3, 3, 3] : k.contains('tot') ? [10, 11, 15] : k.contains('sub') ? [8, 9, 14] : k.contains('grp') ? [17, 18, 19] : k.contains('z') ? [6, 7, 13] : [4, 5, 12];
        let c = 0;
        [...tr.cells].forEach(cell => {
          while (occ[R + ',' + c]) c++;
          const s = txt(cell), cs = cell.colSpan || 1, p = hd ? null : parse(cell, s);
          row[c] = p ? {v: p.v, s: p.pct ? sty[2] : sty[1]} : (s === '-' && !hd ? {s: sty[1]} : {t: s, s: s.length > 45 && cs === 1 && !hd ? (sty[0] === 6 ? 21 : 20) : sty[0]});
          for (let j = 1; j < cs; j++) { occ[R + ',' + (c + j)] = 1; row[c + j] = {s: row[c].s}; }
          if (cs > 1) merges.push(col(c) + (R + 1) + ':' + col(c + cs - 1) + (R + 1));
          if (cs === 1) wmax[c] = Math.max(wmax[c] || 0, p ? String(Math.round(Math.abs(p.v))).length * 1.35 + 5 : Math.min(s.length, 45) + 2);
          c += cs;
        });
        if (hd) row.ht = 30;
      });
    });
    if (!grid.some(r => r.length > 1)) throw new Error('this report has no table yet');
    const nc = Math.max(...grid.map(r => r.length)), widths = [...Array(nc)].map((_, i) => Math.max(9, Math.min(46, wmax[i] || 10)));
    grid.forEach((r, i) => { if (r.length === 1 && r[0] && r[0].t && nc > 1) merges.push('A' + (i + 1) + ':' + col(nc - 1) + (i + 1)); });
    return ccXlsx(file.replace(/[\\/:*?"<>|]/g, '-'), sheet, grid, merges, widths, 0);
  }
  // ================= FINANCE DAILY ENTRY (v5.7, 2026-11-16) =================
  // The Finance Manager (Daily Collection Full) opens Account on today's date, can pick any date, and enters per bank account:
  // money in = Pure Collection + Fund Transfers; money out = Genuine Suppliers + Fund Transfers. The week report shows the week of the chosen date.
  function fmTabs(on) {
    if (!fmFull()) return '';
    const t = [['acc', 'Accountants\' collection'], ['rep', 'Collection report (accountants)'], ['fm', 'Finance daily entry'], ['wk', 'Finance week report']].filter(x => !FM_OFF || (x[0] !== 'fm' && x[0] !== 'wk'));
    return '<div class="subtabs noprint">' + t.map(x => '<button data-fmt="' + x[0] + '" class="' + (on === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>';
  }
  function bindTabs() { document.querySelectorAll('#page [data-fmt]').forEach(b => b.onclick = () => ({fm: fmEntry, acc: cEntry, wk: fmWeek, rep: cReport})[b.dataset.fmt]()); }
  const fmLanes = () => C.lanes.filter(l => l.active && (!op || l.operation === op)).slice().sort((a, b) => ((a.department || '') < (b.department || '') ? -1 : (a.department || '') > (b.department || '') ? 1 : 0) || (a.sort - b.sort) || a.name.localeCompare(b.name));
  const fmGroups = ls => { const g = {}; ls.forEach(l => { const k = l.department || '(no department)'; (g[k] = g[k] || []).push(l); }); return g; };
  function fmEntry() {
    const today = ymd(new Date()), dk = C.fd || today; C.fd = dk;
    const d = pd(dk), dLab = DOW[(d.getDay() + 6) % 7] + ' ' + fmtD(d) + ' ' + d.getFullYear(), ls = fmLanes(), G = fmGroups(ls);
    let h = fmTabs('fm') + '<h2 class="pt">Finance daily entry &middot; ' + esc(dLab) + '</h2>'
      + '<div class="wknav noprint"><button class="btn" id="fmPrev">&lsaquo; Previous day</button><input type="date" id="fmDay" value="' + dk + '"><button class="btn" id="fmNext">Next day &rsaquo;</button><button class="btn" id="fmToday">Today</button><button class="btn" id="fmWk">Week report</button></div>';
    if (!C.hasFm) { $('page').innerHTML = h + '<div class="card err">The Finance daily entry table is not set up yet (Supabase/41 finance daily entry.sql).</div>'; bindTabs(); return; }
    h += '<div class="grid" id="fmTiles"></div>'
      + '<div class="wrap"><table style="min-width:1100px"><thead><tr><th rowspan="2">Bank account</th><th rowspan="2" class="n" title="What the accountant entered in Daily Collection for this day (for reference)">Accountant\'s collection</th>'
      + '<th colspan="3" style="text-align:center">Collection (money in)</th><th colspan="3" style="text-align:center">Payment (money out)</th><th rowspan="2" class="n">Net</th></tr>'
      + '<tr><th class="n">Pure Collection</th><th class="n">Fund Transfers</th><th class="n">Total in</th><th class="n">Genuine Suppliers</th><th class="n">Fund Transfers</th><th class="n">Total out</th></tr></thead><tbody>';
    if (!ls.length) h += '<tr><td colspan="9" class="hint">No bank accounts for your access.</td></tr>';
    Object.keys(G).sort().forEach((g, gi) => {
      h += '<tr class="grp"><td>' + esc(g) + '</td><td class="n" id="fmG' + gi + 'a"></td><td class="n" id="fmG' + gi + 'f0"></td><td class="n" id="fmG' + gi + 'f1"></td><td class="n" id="fmG' + gi + 'in"></td><td class="n" id="fmG' + gi + 'f2"></td><td class="n" id="fmG' + gi + 'f3"></td><td class="n" id="fmG' + gi + 'out"></td><td class="n" id="fmG' + gi + 'net"></td></tr>';
      G[g].forEach(l => {
        const f = canC(l.operation, 'full'), a = amt(l, dk);
        const cell = (fi) => { const v = fmv(l, dk, FMF[fi][0]); return '<td class="n">' + (f ? '<input class="cin fmin" type="number" step="0.01" min="0" data-l="' + l.id + '" data-f="' + FMF[fi][0] + '" value="' + (v == null ? '' : v) + '">' : (v == null ? '<span class="hint">-</span>' : money0(v))) + '</td>'; };
        h += '<tr><td><b>' + esc(l.name) + '</b> <span class="tag t-b">' + esc(l.operation) + '</span>' + (l.acc_no ? '<div class="hint" style="margin:2px 0 0">A/C ' + esc(l.acc_no) + '</div>' : '') + '</td><td class="n">' + (a == null ? '<span class="hint">not entered</span>' : money0(a)) + '</td>'
          + cell(0) + cell(1) + '<td class="n"><b id="fmIn' + l.id + '"></b></td>' + cell(2) + cell(3) + '<td class="n"><b id="fmOut' + l.id + '"></b></td><td class="n" id="fmNet' + l.id + '"></td></tr>';
      });
    });
    h += '<tr class="tot"><td>Total</td><td class="n" id="fmTa"></td><td class="n" id="fmTf0"></td><td class="n" id="fmTf1"></td><td class="n" id="fmTin"></td><td class="n" id="fmTf2"></td><td class="n" id="fmTf3"></td><td class="n" id="fmTout"></td><td class="n" id="fmTnet"></td></tr></tbody></table></div>'
      + '<div class="hint">Pick the date (today by default), type the amount and press Tab: it saves at once. Blank = not entered. Collection: Pure Collection and Fund Transfers received into the account. Payment: Genuine Suppliers and Fund Transfers paid out of the account. Net = total in minus total out. "Accountant\'s collection" is shown for reference only and is not added in.</div><div class="err" id="fmMsg"></div>';
    $('page').innerHTML = h;
    fmCalc(ls, G, dk);
    const goDay = k => { C.fd = k; fmEntry(); };
    $('fmDay').onchange = e => { if (e.target.value) goDay(e.target.value); };
    $('fmPrev').onclick = () => goDay(ymd(addD(d, -1))); $('fmNext').onclick = () => goDay(ymd(addD(d, 1))); $('fmToday').onclick = () => goDay(today);
    $('fmWk').onclick = () => fmWeek();
    bindTabs();
    document.querySelectorAll('#page .fmin').forEach(i => i.onchange = async () => {
      const v = i.value === '' ? null : Number(i.value), k = i.dataset.l + '|' + dk;
      if (v != null && (isNaN(v) || v < 0)) { i.classList.add('bad'); return; }
      const body = {lane_id: Number(i.dataset.l), day: dk}; body[i.dataset.f] = v;
      try {
        await api('/rest/v1/cc_fm_daily?on_conflict=lane_id,day', {method: 'POST', body, headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}});
        C.fm[k] = Object.assign(C.fm[k] || {lane_id: Number(i.dataset.l), day: dk}, body);
        i.classList.remove('bad'); i.classList.add('ok'); setTimeout(() => i.classList.remove('ok'), 1200); $('fmMsg').textContent = ''; fmCalc(ls, G, dk);
      } catch (e) { i.classList.add('bad'); $('fmMsg').textContent = e.message; }
    });
  }
  function fmCalc(ls, G, dk) {
    const sumF = (rs, f) => sumA(rs.map(l => fmv(l, dk, f) || 0)), netSpan = v => '<span class="' + (v >= 0 ? 'up' : 'down') + '">' + money0(v) + '</span>';
    const put = (pre, rs) => {
      const v = FMF.map(x => sumF(rs, x[0])), tin = v[0] + v[1], tout = v[2] + v[3];
      $(pre + 'a').textContent = money0(sumA(rs.map(l => amt(l, dk) || 0)));
      v.forEach((x, i) => $(pre + 'f' + i).textContent = money0(x));
      $(pre + 'in').textContent = money0(tin); $(pre + 'out').textContent = money0(tout); $(pre + 'net').innerHTML = netSpan(tin - tout);
      return {v, tin, tout};
    };
    ls.forEach(l => { const tin = fmIn(l, dk), tout = fmOut(l, dk), has = FMF.some(x => fmv(l, dk, x[0]) != null);
      $('fmIn' + l.id).textContent = has ? money0(tin) : ''; $('fmOut' + l.id).textContent = has ? money0(tout) : ''; $('fmNet' + l.id).innerHTML = has ? netSpan(tin - tout) : ''; });
    Object.keys(G).sort().forEach((g, gi) => put('fmG' + gi, G[g]));
    const T = put('fmT', ls), ent = ls.filter(l => FMF.some(x => fmv(l, dk, x[0]) != null)).length;
    $('fmTiles').innerHTML = '<div class="tile"><b>' + money0(T.v[0]) + '</b><span>Pure Collection</span></div><div class="tile"><b>' + money0(T.v[1]) + '</b><span>Fund Transfers in</span></div>'
      + '<div class="tile"><b>' + money0(T.v[2]) + '</b><span>Genuine Suppliers</span></div><div class="tile"><b>' + money0(T.v[3]) + '</b><span>Fund Transfers out</span></div>'
      + '<div class="tile ' + (T.tin - T.tout >= 0 ? 'g' : 'r') + '"><b>' + money0(T.tin - T.tout) + '</b><span>Net for the day</span></div><div class="tile ' + (ent ? 'g' : 'a') + '"><b>' + ent + ' of ' + ls.length + '</b><span>Accounts entered</span></div>';
  }
  function fmWeek() {
    const base = pd(C.fd || ymd(new Date())), ws = monday(base), we = addD(ws, 6), days = [...Array(7)].map((_, i) => ymd(addD(ws, i)));
    const ls = fmLanes(), G = fmGroups(ls), wsum = (l, f) => sumA(days.map(k => fmv(l, k, f) || 0));
    const rowOf = l => { const v = FMF.map(x => wsum(l, x[0])), tin = v[0] + v[1], tout = v[2] + v[3]; return [l.department || '', l.operation, l.name, l.acc_no || '', v[0], v[1], tin, v[2], v[3], tout, tin - tout]; };
    const td = tdA, tdn = tdA;
    const all = []; let body = '';
    Object.keys(G).sort().forEach(g => {
      const rs = G[g].map(rowOf); all.push(...rs); const s = i => sumA(rs.map(r => r[i]));
      body += '<tr class="grp"><td colspan="3">' + esc(g) + '</td>' + [4, 5, 6, 7, 8, 9].map(i => td(s(i))).join('') + tdn(s(10)) + '</tr>'
        + rs.map(r => '<tr><td>' + esc(r[2]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[3]) + '</td>' + [4, 5, 6, 7, 8, 9].map(i => td(r[i])).join('') + tdn(r[10]) + '</tr>').join('');
    });
    const S = i => sumA(all.map(r => r[i]));
    const dayRows = days.map((k, i) => { const v = FMF.map(x => sumA(ls.map(l => fmv(l, k, x[0]) || 0))), tin = v[0] + v[1], tout = v[2] + v[3]; return [DOW[i] + ' ' + fmtD(pd(k)), v[0], v[1], tin, v[2], v[3], tout, tin - tout]; });
    const lab = wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear();
    const ent = ls.filter(l => days.some(k => FMF.some(x => fmv(l, k, x[0]) != null))).length;
    $('page').innerHTML = fmTabs('wk') + '<div class="noprint row2"><button class="btn" id="fwPrev">&lsaquo; Previous week</button><input type="date" id="fwDay" value="' + ymd(base) + '" title="Any date in the week"><button class="btn" id="fwNext">Next week &rsaquo;</button><button class="btn" id="fwNow">This week</button><button class="btn p" id="rPrint">Print / Save as PDF</button><button class="btn" id="fwCsv">Download Excel (CSV)</button></div>'
      + (C.hasFm ? '' : '<div class="card err">The Finance daily entry table is not set up yet (Supabase/41 finance daily entry.sql).</div>')
      + (C.hasFm && !ent ? '<div class="card noprint" style="border-left:4px solid var(--accent)">This report shows the <b>Finance daily entry</b> (Pure Collection, Fund Transfers, Genuine Suppliers), not the accountants\' collection. No Finance daily entry has been made for this week yet. The accountants\' collection for the week is in <button class="btn q" data-fmt="rep">Collection report (accountants)</button>.</div>' : '')
      + docOpen({title: 'Finance Week Report &middot; ' + lab, sub: 'Money in and out of every bank account, Monday to Sunday &middot; ' + scopeTxt(), dept: 'Finance', official: true,
          ref: 'IMS/ACC/FWR/' + we.getFullYear() + '-' + wkLabel(ws), period: fmtD(ws) + ' to ' + fmtD(we) + ' ' + we.getFullYear(), scope: scopeTxt(), basis: 'Finance daily entry, ' + ent + ' of ' + ls.length + ' accounts entered'})
      + docSec(1, 'Summary for the week') + docSum([['Pure Collection', am(S(4))], ['Fund Transfers in', am(S(5))], ['Total in', am(S(6))], ['Genuine Suppliers', am(S(7))], ['Fund Transfers out', am(S(8))], ['Total out', am(S(9))], ['Net for the week', am(S(10))]])
      + docSec(2, 'Daily movement') + '<table class="adoc-t"><thead><tr><th>Day</th><th class="n">Pure Collection</th><th class="n">Fund Transfers in</th><th class="n">Total in</th><th class="n">Genuine Suppliers</th><th class="n">Fund Transfers out</th><th class="n">Total out</th><th class="n">Net</th></tr></thead><tbody>'
      + dayRows.map(r => '<tr><td>' + r[0] + '</td>' + [1, 2, 3, 4, 5, 6].map(i => td(r[i])).join('') + tdn(r[7]) + '</tr>').join('')
      + '<tr class="tot"><td>Week total</td>' + [4, 5, 6, 7, 8, 9].map(i => td(S(i))).join('') + tdn(S(10)) + '</tr></tbody></table>'
      + docSec(3, 'By bank account') + '<table class="adoc-t"><thead><tr><th>Bank account</th><th>Operation</th><th>Acc No</th><th class="n">Pure Collection</th><th class="n">Fund Transfers in</th><th class="n">Total in</th><th class="n">Genuine Suppliers</th><th class="n">Fund Transfers out</th><th class="n">Total out</th><th class="n">Net</th></tr></thead><tbody>' + body
      + '<tr class="tot"><td colspan="3">Total</td>' + [4, 5, 6, 7, 8, 9].map(i => td(S(i))).join('') + tdn(S(10)) + '</tr></tbody></table>'
      + docNotes(['Total in = Pure Collection + Fund Transfers received into the account.', 'Total out = payments to Genuine Suppliers + Fund Transfers paid out of the account.', 'Net = Total in minus Total out.', 'A day with no figure means the Finance daily entry was not made for that day.'])
      + docEnd();   // v7.17: no signature block (Oshan, 2026-12-05: one-page official print)
    const goWk = dt => { C.fd = ymd(dt); fmWeek(); };
    $('fwPrev').onclick = () => goWk(addD(ws, -7)); $('fwNext').onclick = () => goWk(addD(ws, 7)); $('fwNow').onclick = () => goWk(new Date());
    $('fwDay').onchange = e => { if (e.target.value) goWk(pd(e.target.value)); };
    $('fwCsv').onclick = () => csvDl('Finance week ' + wkLabel(ws) + ' ' + ymd(ws), ['Department', 'Operation', 'Bank account', 'Acc No', 'Pure Collection', 'Fund Transfers in', 'Total in', 'Genuine Suppliers', 'Fund Transfers out', 'Total out', 'Net'], all);
    bindTabs();
  }
  function calcRows(ls, days) {
    const $ = id => document.getElementById(id) || {};   // v7.31: the entry table no longer has the target / excess / % cells
    const ws = days[0];
    if (C.hasCash) { const os = byOp(ls).map(x => x[0]), n0 = v => v == null ? '-' : money0(v);
      os.forEach((o, gi) => $('ccH' + gi).textContent = n0(cashLast(o, days)));
      days.forEach((d, i) => { const v = cashSum(os.map(o => cashV(o, ymd(d)))); $('ccHD' + i).textContent = v == null && ymd(d) > ymd(new Date()) ? '' : n0(v); }); $('ccHT').textContent = n0(cashSum(os.map(o => cashLast(o, days)))); }
    ls.forEach(l => {
      const tot = sumA(days.map(d => amt(l, ymd(d)) || 0)), t = C.tmap[l.id + '|' + ymd(ws)];
      $('ccT' + l.id).textContent = money0(tot);
      $('ccX' + l.id).innerHTML = t ? '<span class="' + (tot - t >= 0 ? 'up' : 'down') + '">' + money0(tot - t) + '</span>' : '';
      $('ccP' + l.id).textContent = t ? pct(tot, t) + '%' : '';
      const p = wkPay([l], ws), n = $('ccN' + l.id);
      if (n) n.innerHTML = '<span class="' + (tot - p >= 0 ? 'up' : 'down') + '">' + money0(tot - p) + '</span>';
    });
    byOp(ls).forEach(([o, gl], gi) => { const s = $('ccS' + gi + 'T'); if (!s) return;
      days.forEach((d, i) => $('ccS' + gi + 'D' + i).textContent = money0(sumA(gl.map(l => amt(l, ymd(d)) || 0))));
      const T = wkSum(gl, ws), G = wkTgt(gl, ws), P = wkPay(gl, ws);
      s.textContent = money0(T); $('ccS' + gi + 'G').textContent = G ? money0(G) : ''; $('ccS' + gi + 'X').innerHTML = G ? '<span class="' + (T - G >= 0 ? 'up' : 'down') + '">' + money0(T - G) + '</span>' : ''; $('ccS' + gi + 'P').textContent = G ? pct(T, G) + '%' : '';
      const n = $('ccS' + gi + 'N'); if (n) { $('ccS' + gi + 'Pay').textContent = money0(P); n.innerHTML = '<span class="' + (T - P >= 0 ? 'up' : 'down') + '">' + money0(T - P) + '</span>'; }
    });
    days.forEach((d, i) => $('ccD' + i).textContent = money0(sumA(ls.map(l => amt(l, ymd(d)) || 0))));
    const T = wkSum(ls, ws), G = wkTgt(ls, ws), P = wkPay(ls, ws);
    $('ccTT').textContent = money0(T); $('ccTG').textContent = money0(G); $('ccTX').textContent = G ? money0(T - G) : ''; $('ccTP').textContent = G ? pct(T, G) + '%' : '';
    if ($('ccTPay')) {
      $('ccTPay').textContent = money0(P); $('ccTN').innerHTML = '<span class="' + (T - P >= 0 ? 'up' : 'down') + '">' + money0(T - P) + '</span>';
      $('ccPayT').textContent = money0(P); $('ccNetT').textContent = money0(T - P); $('ccNetTile').className = 'tile ' + (T - P >= 0 ? 'g' : 'r');
    }
  }
  async function saveCash(i, ls, days) {
    const v = i.value === '' ? null : Number(i.value), o = i.dataset.o, d = i.dataset.d, k = o + '|' + d;
    if (i.validity.badInput || (v != null && (isNaN(v) || v < 0))) { i.classList.add('bad'); return; }
    try {
      await api('/rest/v1/cc_cash_hand?on_conflict=operation,day', {method: 'POST', body: {operation: o, day: d, amount: v}, headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}});
      C.cash[k] = Object.assign(C.cash[k] || {operation: o, day: d}, {amount: v});
      i.classList.remove('bad'); i.classList.add('ok'); setTimeout(() => i.classList.remove('ok'), 1200); $('ccMsg').textContent = ''; calcRows(ls, days);
    } catch (e) { i.classList.add('bad'); $('ccMsg').textContent = e.message; }
  }
  async function saveCell(i, ls, days) {
    const v = i.value === '' ? null : Number(i.value), k = i.dataset.l + '|' + i.dataset.d;
    if (v != null && (isNaN(v) || v < 0)) { i.classList.add('bad'); return; }
    try {
      await api('/rest/v1/cc_daily?on_conflict=lane_id,day', {method: 'POST', body: {lane_id: Number(i.dataset.l), day: i.dataset.d, amount: v}, headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}});
      C.dmap[k] = Object.assign(C.dmap[k] || {lane_id: Number(i.dataset.l), day: i.dataset.d}, {amount: v});
      i.classList.remove('bad'); i.classList.add('ok'); setTimeout(() => i.classList.remove('ok'), 1200); $('ccMsg').textContent = ''; calcRows(ls, days);
    } catch (e) { i.classList.add('bad'); $('ccMsg').textContent = e.message; }
  }
  // v5.5 (2026-11-14): Full access (Financial Controller, Admin) can fill a week's empty targets from the week before in one step.
  // Only accounts with no target yet this week and with a target last week are written; nothing that is already set is changed.
  async function copyTargets(ws) {
    const k = ymd(ws), pk = ymd(addD(ws, -7));
    const rows = lanesF().filter(l => canC(l.operation, 'full') && C.tmap[l.id + '|' + k] == null && C.tmap[l.id + '|' + pk] != null)
      .map(l => ({lane_id: l.id, week_start: k, target: C.tmap[l.id + '|' + pk]}));
    if (!rows.length) { $('ccMsg').textContent = 'Nothing to copy: every account already has a target this week, or last week had none.'; return; }
    try {
      await api('/rest/v1/cc_targets?on_conflict=lane_id,week_start', {method: 'POST', body: rows, headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}});
      rows.forEach(r => C.tmap[r.lane_id + '|' + k] = r.target);
      cEntry(); toast('Targets copied for ' + rows.length + ' account' + (rows.length === 1 ? '' : 's'));
    } catch (e) { $('ccMsg').textContent = e.message; }
  }
  async function saveTarget(i, ws, ls, days) {
    const v = i.value === '' ? 0 : Number(i.value);
    try {
      await api('/rest/v1/cc_targets?on_conflict=lane_id,week_start', {method: 'POST', body: {lane_id: Number(i.dataset.l), week_start: ymd(ws), target: v}, headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}});
      C.tmap[i.dataset.l + '|' + ymd(ws)] = v; i.classList.add('ok'); setTimeout(() => i.classList.remove('ok'), 1200); $('ccMsg').textContent = ''; calcRows(ls, days);
    } catch (e) { i.classList.add('bad'); $('ccMsg').textContent = e.message; }
  }
  function detPanel(laneId, ws) {
    const l = C.lanes.find(x => x.id === laneId), e = canC(l.operation, 'edit'), today = ymd(new Date());
    $('panel').innerHTML = '<div style="display:flex;justify-content:space-between;gap:8px"><h3>' + esc(l.name) + ' &middot; ' + wkLabel(ws) + '</h3><button class="btn" id="pClose">Close</button></div><div class="hint">Customers collected from, per day (the sheet\'s Description column).</div>'
      + [...Array(7)].map((_, i) => { const d = ymd(addD(ws, i)), r = C.dmap[laneId + '|' + d] || {}, lock = !e || d > today;
        return '<div class="frm"><label>' + DOW[i] + ' ' + fmtD(addD(ws, i)) + ' &middot; ' + (r.amount != null ? money0(r.amount) : 'no amount') + (r.by_name ? ' &middot; by ' + esc(r.by_name) : '') + '</label><input data-cust="' + d + '" value="' + esc(r.customers || '') + '" placeholder="e.g. Laugfs, Spar, Arpico"' + (lock ? ' disabled' : '') + '></div>'; }).join('')
      + '<div class="err" id="pErr"></div>';
    $('panel').classList.add('open'); $('pClose').onclick = () => $('panel').classList.remove('open');
    $('panel').querySelectorAll('[data-cust]').forEach(inp => inp.onchange = async () => {
      try { await api('/rest/v1/cc_daily?on_conflict=lane_id,day', {method: 'POST', body: {lane_id: laneId, day: inp.dataset.cust, customers: inp.value.trim() || null}, headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}});
        const k = laneId + '|' + inp.dataset.cust; C.dmap[k] = Object.assign(C.dmap[k] || {lane_id: laneId, day: inp.dataset.cust, amount: null}, {customers: inp.value.trim() || null}); inp.style.borderColor = 'var(--ok)'; $('pErr').textContent = ''; }
      catch (er) { $('pErr').textContent = er.message; }
    });
  }
  function lanesPanel() {
    const fullOps = ops.filter(o => canC(o.code, 'full')), lanes = C.lanes.filter(l => canC(l.operation, 'full'));
    const opSel = (v, id) => '<select data-f="operation"' + (id ? '' : ' id="nlOp"') + '>' + fullOps.map(o => '<option value="' + o.code + '"' + (o.code === v ? ' selected' : '') + '>' + o.code + '</option>').join('') + '</select>';
    const depSel = (v, id) => '<select data-f="department"' + (id ? '' : ' id="nlDept"') + '><option value=""></option>' + DEPTS.map(d => '<option' + (d === v ? ' selected' : '') + '>' + d + '</option>').join('') + '</select>';
    $('panel').innerHTML = '<div style="display:flex;justify-content:space-between;gap:8px"><h3>Collection accounts</h3><button class="btn" id="pClose">Close</button></div><div class="hint">One line = one bank account collections are banked to. The responsible accountant name drives the filter.</div>'
      + lanes.map(l => '<div class="card" style="margin:8px 0;box-shadow:none;border:1px solid var(--line)" data-lid="' + l.id + '"><div class="frm"><label>Name</label><input data-f="name" value="' + esc(l.name) + '"><label>Operation</label>' + opSel(l.operation, 1)
        + (hasAcc() ? '<label>Acc No</label><input data-f="acc_no" value="' + esc(l.acc_no || '') + '"><label>Department</label>' + depSel(l.department, 1) : '')
        + '<label>Responsible accountant</label><input data-f="officer" value="' + esc(l.officer || '') + '"><label>Order</label><input data-f="sort" type="number" value="' + l.sort + '"><label><input type="checkbox" data-f="active"' + (l.active ? ' checked' : '') + ' style="width:auto"> Active</label></div><div class="row2"><button class="btn p" data-lsave="' + l.id + '">Save</button></div></div>').join('')
      + '<div class="card" style="margin:8px 0;box-shadow:none;border:1px dashed var(--line2)"><b>Add an account</b><div class="frm"><label>Name</label><input id="nlName"><label>Operation</label>' + opSel(fullOps[0] && fullOps[0].code) + (hasAcc() ? '<label>Acc No</label><input id="nlAcc"><label>Department</label>' + depSel('') : '') + '<label>Responsible accountant</label><input id="nlOff"></div><div class="row2"><button class="btn p" id="nlAdd">Add account</button></div></div><div class="err" id="pErr"></div>';
    $('panel').classList.add('open'); $('pClose').onclick = () => $('panel').classList.remove('open');
    $('panel').querySelectorAll('[data-lsave]').forEach(b => b.onclick = async () => {
      const box = b.closest('[data-lid]'), g = f => box.querySelector('[data-f="' + f + '"]');
      const body = {name: g('name').value.trim(), operation: g('operation').value, officer: g('officer').value.trim() || null, sort: Number(g('sort').value) || 0, active: g('active').checked};
      if (hasAcc()) { body.acc_no = g('acc_no').value.trim() || null; body.department = g('department').value || null; }
      try { await api('/rest/v1/cc_lanes?id=eq.' + b.dataset.lsave, {method: 'PATCH', body: body, headers: {Prefer: 'return=minimal'}});
        await cLoad(true); lanesPanel(); cEntry(); $('panel').classList.add('open'); } catch (e) { $('pErr').textContent = e.message; }
    });
    $('nlAdd').onclick = async () => {
      const body = {name: $('nlName').value.trim(), operation: $('nlOp').value, officer: $('nlOff').value.trim() || null, sort: 99};
      if (hasAcc()) { body.acc_no = $('nlAcc').value.trim() || null; body.department = $('nlDept').value || null; }
      try { await api('/rest/v1/cc_lanes', {method: 'POST', body: body, headers: {Prefer: 'return=minimal'}});
        await cLoad(true); lanesPanel(); cEntry(); $('panel').classList.add('open'); } catch (e) { $('pErr').textContent = e.message; }
    };
  }

  // v5.2.1 "Account Update": a one-page, PDF-printable update for one day: what every bank account
  // collected that day and in the week to date, grouped by department, with the day's customers.
  // The Print button uses the common print header / footer (ims-print.js); 7 columns = A4 portrait.
  function cUpdate() {
    const today = ymd(new Date()), dk = C.ud && C.ud <= today ? C.ud : today; C.ud = dk;
    const d = pd(dk), ws = monday(d), nDays = Math.round((d - ws) / 864e5) + 1;
    const ls = C.lanes.filter(l => l.active && (!op || l.operation === op)).slice().sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name));
    const wtd = l => { let s = 0; for (let i = 0; i < nDays; i++) s += amt(l, ymd(addD(ws, i))) || 0; return s; };
    const groups = {};
    ls.forEach(l => { const g = l.department || '(no department)'; (groups[g] = groups[g] || []).push(l); });
    const dayT = sumA(ls.map(l => amt(l, dk) || 0)), wT = sumA(ls.map(wtd)), tgT = wkTgt(ls, ws), ent = ls.filter(l => amt(l, dk) != null).length, hp = !!C.hasFm, pT = wkPay(ls, ws, nDays);
    // v5.6.1: the week's payments out of each account and Net = week to date minus those payments (only after Supabase/40)
    const net = (w, p) => p == null ? '' : am(w - p);
    const dLab = DOW[(d.getDay() + 6) % 7] + ' ' + fmtD(d) + ' ' + d.getFullYear();
    let body = '';
    Object.keys(groups).sort().forEach(g => {
      const rs = groups[g], gd = sumA(rs.map(l => amt(l, dk) || 0)), gw = sumA(rs.map(wtd)), gt = wkTgt(rs, ws), gp = wkPay(rs, ws, nDays);
      body += '<tr class="grp"><td colspan="4">' + esc(g) + '</td><td class="n">' + am(gd) + '</td><td class="n">' + am(gw) + '</td><td class="n">' + am(gt) + '</td><td class="n">' + (gt ? pct(gw, gt) + '%' : '') + '</td>' + (hp ? '<td class="n">' + am(gp) + '</td><td class="n">' + net(gw, gp) + '</td>' : '') + '<td></td></tr>'
        + rs.map(l => {
          const v = amt(l, dk), w = wtd(l), t = C.tmap[l.id + '|' + ymd(ws)] || 0, r = C.dmap[l.id + '|' + dk] || {}, p = wkPay([l], ws, nDays);
          return '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.operation) + '</td><td>' + esc(l.acc_no || '') + '</td><td>' + esc(l.officer || '') + '</td>'
            + '<td class="n">' + (v == null ? 'Not entered' : am(v)) + '</td><td class="n">' + am(w) + '</td><td class="n">' + (t ? am(t) : 'Not set') + '</td><td class="n">' + (t ? pct(w, t) + '%' : '') + '</td>' + (hp ? '<td class="n">' + (p == null ? '' : am(p)) + '</td><td class="n">' + net(w, p) + '</td>' : '') + '<td class="sm">' + esc(r.customers || '') + '</td></tr>';
        }).join('');
    });
    $('page').innerHTML = '<div class="noprint row2"><button class="btn" id="ccBk">&lsaquo; Back</button><input type="date" id="ccUday" value="' + dk + '" max="' + today + '"><button class="btn p" id="rPrint">Print / Save as PDF</button></div>'
      + docOpen({title: 'Account Update &middot; ' + esc(dLab), sub: 'Daily Collection by bank account &middot; ' + scopeTxt() + ' &middot; week ' + wkLabel(ws) + ', ' + nDays + ' day(s) to ' + fmtD(d) + ' &middot; Iceman IMS',
          ref: 'IMS/ACC/UPD/' + dk, period: esc(dLab) + ' (week to date from ' + fmtD(ws) + ')', scope: scopeTxt(), basis: 'Daily Collection, ' + ent + ' of ' + ls.length + ' accounts entered for ' + fmtD(d)})
      + docSec(1, 'Summary') + docSum([['Collected on ' + fmtD(d), am(dayT)], ['Week to date', am(wT)], ['Week target', am(tgT)], ['Achievement (week)', tgT ? pct(wT, tgT) + '%' : '-']].concat(hp ? [['Payments (week to date)', am(pT)], ['Net', am(wT - pT)]] : []).concat([['Accounts entered', ent + ' of ' + ls.length]]))
      + docSec(2, 'By bank account') + '<table class="adoc-t"><thead><tr><th>Bank account</th><th>Operation</th><th>Acc No</th><th>Accountant</th><th class="n">' + esc(dLab) + '</th><th class="n">Week to date</th><th class="n">Week target</th><th class="n">%</th>' + (hp ? '<th class="n">Payments (week to date)</th><th class="n">Net</th>' : '') + '<th>Customers (day)</th></tr></thead><tbody>' + body
      + '<tr class="tot"><td colspan="4">Total</td><td class="n">' + am(dayT) + '</td><td class="n">' + am(wT) + '</td><td class="n">' + am(tgT) + '</td><td class="n">' + (tgT ? pct(wT, tgT) + '%' : '') + '</td>' + (hp ? '<td class="n">' + am(pT) + '</td><td class="n">' + net(wT, pT) + '</td>' : '') + '<td></td></tr></tbody></table>'
      + docNotes(['Week to date = Monday to ' + fmtD(d) + '.', '% = week to date against the full week target.'].concat(hp ? ['Payments = Genuine Suppliers + Fund Transfers paid out (Finance daily entry). Net = week to date minus payments.'] : []).concat(['"Not entered" = the accountant has not entered the day\'s collection.']))
      + docSign(SIGN_ACC) + docEnd()
      + '<div class="hint noprint">Pick a date, then Print / Save as PDF: the printout gets the Iceman header, created date, user and page numbers.</div>';
    $('ccBk').onclick = () => go();
    $('ccUday').onchange = e => { C.ud = e.target.value; cUpdate(); };
  }

  function unitStats(units, W, full) {
    return units.map(u => {
      const p = W.map(ws => { const t = wkTgt(u.lanes, ws); return t ? 100 * wkSum(u.lanes, ws) / t : null; });
      const fp = full.map(i => p[i]), c = sumA(full.map(i => wkSum(u.lanes, W[i]))), t = sumA(full.map(i => wkTgt(u.lanes, W[i])));
      return {u, p, slope: slope(fp.slice(-8)), ach: t ? 100 * c / t : null, c, t, last3: fp.slice(-3)};
    });
  }
  // v5.9.2: Admin / Full access dashboard also shows this week's Finance daily entry (money in and out), so the Board sees both sides
  function finWeek(ls) {
    if (!fmFull() || !C.hasFm) return '';
    const ws = monday(new Date()), tk = ymd(new Date()), days = [...Array(7)].map((_, i) => ymd(addD(ws, i))).filter(k => k <= tk);
    const s = f => sumA(ls.map(l => sumA(days.map(k => fmv(l, k, f) || 0)))), v = FMF.map(x => s(x[0])), tin = v[0] + v[1], tout = v[2] + v[3];
    const ent = ls.filter(l => days.some(k => FMF.some(x => fmv(l, k, x[0]) != null))).length;
    return '<h3 style="margin:14px 0 6px">Finance this week (' + wkLabel(ws) + ', Finance daily entry)</h3><div class="grid">'
      + '<div class="tile"><b>' + money0(v[0]) + '</b><span>Pure Collection</span></div><div class="tile"><b>' + money0(v[1]) + '</b><span>Fund Transfers in</span></div>'
      + '<div class="tile"><b>' + money0(v[2]) + '</b><span>Genuine Suppliers</span></div><div class="tile"><b>' + money0(v[3]) + '</b><span>Fund Transfers out</span></div>'
      + '<div class="tile ' + (tin - tout >= 0 ? 'g' : 'r') + '"><b>' + am(tin - tout) + '</b><span>Net (in minus out)</span></div>'
      + '<div class="tile ' + (ent ? 'g' : 'a') + '"><b>' + ent + ' of ' + ls.length + '</b><span>Accounts with a Finance entry this week</span></div></div>';
  }
  // open a report from the dashboard: switch the top tab to Reports, then the chosen report
  function dGo(k) {
    const t = document.querySelector('#tabs [data-page="report"]');
    if (t) t.click();
    if (k === 'rep' || k === 'opr') { C.rp = C.rp || null; if (C.rp) C.rp.view = k === 'opr' ? 'op' : 'acc'; else C.rpView = k === 'opr' ? 'op' : 'acc'; k = 'rep'; }
    setTimeout(() => ({rep: cReport, wk: fmWeek, fm: fmEntry})[k](), 120);
  }
  function lastWorkDay(d) { let x = addD(d, -1); while (x.getDay() === 0) x = addD(x, -1); return x; }
  function cDash() {
    const my = opsFor('collection'), main = !op && my.length > 1, word = main ? 'operation' : 'line';
    const baseL = C.lanes.filter(l => l.active && (!op || l.operation === op)), ls = main ? baseL : lanesF();
    const units = main ? my.map(o => ({name: o.code, title: o.name, code: o.code, lanes: baseL.filter(l => l.operation === o.code)})).filter(u => u.lanes.length)
                       : ls.map(l => ({name: l.name, title: l.officer || '', lanes: [l]}));
    const W = weeksBack(C.n), cur = ymd(monday(new Date())), today = new Date(), tk = ymd(today);
    const col = W.map(ws => wkSum(ls, ws)), tgt = W.map(ws => wkTgt(ls, ws));
    const full = W.map((ws, i) => ymd(ws) !== cur ? i : -1).filter(i => i >= 0);
    const pCol = sumA(full.map(i => col[i])), pTgt = sumA(full.map(i => tgt[i]));
    const wd = Math.min(6, (today.getDay() + 6) % 7 + 1), curCol = col[col.length - 1], curTgt = tgt[tgt.length - 1], pace = curTgt * wd / 6;
    const D = [...Array(42)].map((_, i) => addD(today, i - 41)), dv = D.map(d => { const k = ymd(d), s = ls.map(l => amt(l, k)).filter(v => v != null); return s.length ? sumA(s) : null; });
    const ma = dv.map((_, i) => { const w = dv.slice(Math.max(0, i - 6), i + 1).filter(v => v != null); return w.length ? sumA(w) / w.length : null; });
    const wdSum = [0, 0, 0, 0, 0, 0, 0], wdCnt = [0, 0, 0, 0, 0, 0, 0];
    W.forEach(ws => { for (let i = 0; i < 7; i++) { const k = ymd(addD(ws, i)), s = ls.map(l => amt(l, k)).filter(v => v != null); if (s.length) { wdSum[i] += sumA(s); wdCnt[i]++; } } });
    const per = unitStats(units, W, full), hc = v => v == null ? 'h-n' : v >= 100 ? 'h-g' : v >= 80 ? 'h-a' : 'h-r';
    const standing = per.filter(x => x.last3.length === 3 && x.last3.every(v => v != null && v < 80)), rising = per.filter(x => x.slope > 3), falling = per.filter(x => x.slope < -3);
    const bestWd = wdSum.map((s, i) => [i, wdCnt[i] ? s / wdCnt[i] : 0]).sort((a, b) => b[1] - a[1]), wkd = bestWd.filter(a => a[0] < 6 && a[1] > 0), weak = wkd.length > 1 ? wkd[wkd.length - 1][0] : null;
    const yd = lastWorkDay(today), ydk = ymd(yd), missing = ls.filter(l => amt(l, ydk) == null);
    const pOpts = [[4, 'Last 4 weeks'], [8, 'Last 8 weeks'], [13, 'Last 13 weeks'], [26, 'Last 26 weeks'], [52, 'Last 52 weeks']];
    const opName = op ? ((ops.find(o => o.code === op) || {}).name || op) : '';
    let h = (my.length > 1 ? '<div class="subtabs noprint"><button data-dop="" class="' + (main ? 'on' : '') + '">Main dashboard</button>' + my.map(o => '<button data-dop="' + o.code + '" class="' + (op === o.code ? 'on' : '') + '" title="' + esc(o.name) + '">' + o.code + '</button>').join('') + '</div>' : '')
      + '<h2 class="pt">' + (main ? (isBoard() ? 'Admin &amp; Director Board dashboard &middot; Account' : 'Main dashboard &middot; all my operations') : 'Operation dashboard &middot; ' + esc(opName || 'my operation')) + '</h2><div class="hint">Account &rsaquo; Daily Collection &middot; figures come from what each operation enters &middot; period figures use full weeks only</div>'
      + '<div class="filters">' + sel('ccN', '', pOpts, C.n) + '<button class="btn noprint" id="ccUpd" title="One page per day: every account\'s collection, PDF print">Account Update (PDF)</button>'
      // v5.9.2: the reports one click away from the dashboard
      + '<button class="btn noprint" data-dgo="rep">Collection report</button><button class="btn noprint" data-dgo="opr">Operation-wise report</button>' + (fmFull() && !FM_OFF ? '<button class="btn noprint" data-dgo="wk">Finance week report</button><button class="btn noprint" data-dgo="fm">Finance daily entry</button>' : '') + '</div>' + (main ? '' : cFilters(true))
      + '<div class="grid"><div class="tile"><b>' + money0(pCol) + '</b><span>Collected (' + full.length + ' full weeks)</span></div><div class="tile"><b>' + money0(pTgt) + '</b><span>Target (same weeks)</span></div>'
      + '<div class="tile ' + (pCol >= pTgt ? 'g' : 'r') + '"><b>' + (pTgt ? Math.round(100 * pCol / pTgt) + '%' : '-') + '</b><span>Achievement</span></div><div class="tile ' + (pCol - pTgt >= 0 ? 'g' : 'r') + '"><b>' + am(pCol - pTgt) + '</b><span>Excess / (Short)</span></div>'
      + '<div class="tile ' + (curCol >= pace ? 'g' : 'a') + '"><b>' + money0(curCol) + '</b><span>This week so far (pace ' + money0(pace) + ' of ' + money0(curTgt) + ')</span></div>'
      + '<div class="tile ' + (missing.length ? 'r' : 'g') + '"><b>' + (ls.length - missing.length) + ' of ' + ls.length + '</b><span>Accounts entered for ' + DOW[(yd.getDay() + 6) % 7] + ' ' + fmtD(yd) + '</span></div></div>'
      + finWeek(ls)
      + '<div class="card" style="margin-bottom:12px"><h3>What the figures say</h3>'
      + (standing.length ? '<div class="ins r"><b>Below 80% for 3 weeks in a row (' + word + 's):</b> ' + standing.map(x => esc(x.u.name)).join(', ') + '</div>' : '<div class="ins g">No ' + word + ' has been below 80% for 3 weeks in a row.</div>')
      + (falling.length ? '<div class="ins a"><b>Falling trend, last 8 weeks:</b> ' + falling.map(x => esc(x.u.name)).join(', ') + '</div>' : '')
      + (rising.length ? '<div class="ins g"><b>Improving trend:</b> ' + rising.map(x => esc(x.u.name)).join(', ') + '</div>' : '')
      + (missing.length ? '<div class="ins r"><b>Not entered for ' + fmtD(yd) + ':</b> ' + missing.map(l => esc(l.name) + (main ? ' (' + l.operation + ')' : '')).join(', ') + '</div>' : '')
      + (bestWd[0][1] ? '<div class="ins">Strongest collection day: <b>' + DOW[bestWd[0][0]] + '</b>' + (weak != null ? '; weakest working day: <b>' + DOW[weak] + '</b>' : '') + '.</div>' : '')
      + (curTgt ? '<div class="ins ' + (curCol >= pace ? 'g' : 'a') + '">This week: ' + money0(curCol) + ' after ' + wd + ' working day(s); ' + (curCol >= pace ? 'on pace' : 'behind pace by ' + money0(pace - curCol)) + ' for the ' + money0(curTgt) + ' target.</div>' : '<div class="ins a">No target set for this week yet.</div>')
      + '</div>';
    if (main) {
      const wsC = W[W.length - 1];
      const depts = [...new Set(baseL.map(l => l.department).filter(Boolean))];
      const dl = (C.dept ? baseL.filter(l => (l.department || '') === C.dept) : baseL).slice().sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name));
      h += '<div class="card" style="margin-bottom:12px"><h3>Collection accounts this week</h3>'
        + (depts.length > 1 ? '<div class="subtabs noprint"><button data-ddep="" class="' + (C.dept ? '' : 'on') + '">All departments</button>' + depts.map(d => '<button data-ddep="' + esc(d) + '" class="' + (C.dept === d ? 'on' : '') + '">' + esc(d) + '</button>').join('') + '</div>' : '')
        + '<div class="wrap" style="box-shadow:none"><table><thead><tr><th>Operation / account</th><th>Acc No</th><th>Department</th><th>Responsible accountant</th><th class="n">Target</th><th class="n">Collected</th><th class="n">%</th><th>Pace</th><th class="n">Entered ' + fmtD(yd) + '</th></tr></thead><tbody>'
        + dl.map(l => { const tg = wkTgt([l], wsC), c = wkSum([l], wsC), pv = tg * wd / 6, ent = amt(l, ydk) != null;
          return '<tr class="row" data-dop="' + esc(l.operation) + '"><td><b>' + esc(l.name) + '</b> <span class="tag t-b">' + esc(l.operation) + '</span></td><td>' + esc(l.acc_no || '') + '</td><td>' + esc(l.department || '') + '</td><td>' + (esc(l.officer || '') || '<span class="hint">not set</span>') + '</td><td class="n">' + money0(tg) + '</td><td class="n">' + money0(c) + '</td><td class="n">' + (tg ? pct(c, tg) + '%' : '') + '</td><td>' + (tg ? (c >= pv ? '<span class="up">on pace</span>' : '<span class="down">behind ' + money0(pv - c) + '</span>') : '<span class="hint">no target</span>') + '</td><td class="n"><span class="' + (ent ? 'up' : 'down') + '">' + (ent ? 'Yes' : 'No') + '</span></td></tr>'; }).join('')
        + '</tbody></table></div><div class="hint">One row = one bank account (the accountants\' account list). Click a row to open that operation\'s dashboard.</div></div>';
    }
    h += '<div class="grid2">'
      + '<div class="card"><h3>Weekly collection vs target</h3>' + svgCombo(W.map(wkLabel), col, tgt, {pct: true}) + legend([['Collected (met target)', 'var(--primary)'], ['Collected (below target)', 'var(--accent)'], ['Target', 'var(--danger)']]) + '</div>'
      + '<div class="card"><h3>Daily collection, last 6 weeks</h3>' + svgLines(D.map(fmtD), [{name: 'Daily', v: dv, cls: 's1'}, {name: '7-day average', v: ma, cls: 's2'}]) + legend([['Daily total', 'var(--primary)'], ['7-day average', 'var(--accent)']]) + '</div>'
      + '<div class="card"><h3>Achievement by ' + word + ' (period)</h3>' + bars(per.filter(x => x.ach != null).sort((a, b) => b.ach - a.ach).map(x => [x.u.name, Math.round(x.ach), x.ach >= 100 ? 'var(--ok)' : x.ach >= 80 ? 'var(--accent)' : 'var(--danger)']), v => v + '%') + '</div>'
      + '<div class="card"><h3>Collected by ' + word + ' (period)</h3>' + bars(per.filter(x => x.c).sort((a, b) => b.c - a.c).map(x => [x.u.name, x.c]), money0) + '</div>'
      + '<div class="card"><h3>Average by weekday</h3>' + bars(DOW.map((d, i) => [d, wdCnt[i] ? Math.round(wdSum[i] / wdCnt[i]) : 0]), money0) + '</div></div>'
      + '<div class="card" style="margin-top:12px"><h3>Achievement % by ' + word + ' and week</h3><div class="wrap" style="box-shadow:none"><table class="hm"><thead><tr><th>' + (main ? 'Operation' : 'Line') + '</th>' + W.map(ws => '<th>' + wkLabel(ws) + '</th>').join('') + '<th>Trend</th></tr></thead><tbody>'
      + per.map(x => '<tr' + (main ? ' class="row" data-dop="' + x.u.code + '"' : '') + '><td style="text-align:left;white-space:nowrap">' + esc(x.u.name) + '</td>' + x.p.map(v => '<td class="' + hc(v) + '">' + (v == null ? '-' : Math.round(v)) + '</td>').join('') + '<td>' + (x.slope > 3 ? '<span class="up">&#9650; rising</span>' : x.slope < -3 ? '<span class="down">&#9660; falling</span>' : '<span class="hint">steady</span>') + '</td></tr>').join('')
      + '</tbody></table></div><div class="hint">Green 100% or more, amber 80 to 99%, red below 80%, "-" no target.</div></div>';
    $('page').innerHTML = h;
    $('ccN').onchange = () => { C.n = Number($('ccN').value); cDash(); }; bindCF(cDash);
    $('ccUpd').onclick = () => cUpdate();
    document.querySelectorAll('#page [data-dgo]').forEach(b => b.onclick = () => dGo(b.dataset.dgo));
    document.querySelectorAll('#page [data-ddep]').forEach(b => b.onclick = () => { C.dept = b.dataset.ddep; cDash(); });
    document.querySelectorAll('#page [data-dop]').forEach(b => b.onclick = () => { op = b.dataset.dop; C.lane = ''; C.mgr = ''; go(); });
  }
  function cReport() {
    // v5.3: period choice Daily / Weekly / Monthly / Custom (one date or a range). Targets are weekly, so
    // outside Weekly each working day (Mon to Sat) counts 1/6 of its week's target and Sundays none: the same
    // rule as the dashboard's pace. "Prev" column = the previous day / week / calendar month / equal-length period.
    const ls = lanesF(), W = weeksBack(26), today = new Date(); today.setHours(0, 0, 0, 0);
    const R = C.rp || (C.rp = {mode: 'weekly', wk: '', d: ymd(today), mo: ymd(today).slice(0, 7), from: ymd(monday(today)), to: ymd(today), view: C.rpView || 'acc'});
    // v5.9.1: the weekly report opens on the same week as the accountants' entry page (this week), not last week
    if (!R.wk) R.wk = ymd(monday(today));
    let a, b, pa, pb, title, label, prevLab, file;
    if (R.mode === 'daily') { a = pd(R.d); b = a; pa = pb = addD(a, -1); title = 'Daily collection report'; label = DOW[(a.getDay() + 6) % 7] + ' ' + fmtD(a) + ' ' + a.getFullYear(); prevLab = 'Prev day'; file = 'Daily ' + R.d; }
    else if (R.mode === 'monthly') { const q = R.mo.split('-').map(Number); a = new Date(q[0], q[1] - 1, 1); b = new Date(q[0], q[1], 0); pa = new Date(q[0], q[1] - 2, 1); pb = new Date(q[0], q[1] - 1, 0); title = 'Monthly collection report'; label = a.toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}); prevLab = 'Last month'; file = 'Monthly ' + R.mo; }
    else if (R.mode === 'custom') { a = pd(R.from); b = R.to && R.to >= R.from ? pd(R.to) : a; const n0 = Math.round((b - a) / 864e5) + 1; pb = addD(a, -1); pa = addD(a, -n0); title = 'Collection report'; label = ymd(a) === ymd(b) ? DOW[(a.getDay() + 6) % 7] + ' ' + fmtD(a) + ' ' + a.getFullYear() : fmtD(a) + ' to ' + fmtD(b) + ' ' + b.getFullYear(); prevLab = 'Prev period'; file = 'Custom ' + ymd(a) + ' to ' + ymd(b); }
    else { a = pd(R.wk); b = addD(a, 6); pa = addD(a, -7); pb = addD(a, -1); title = 'Weekly collection report'; label = wkLabel(a) + ' &middot; ' + fmtD(a) + ' to ' + fmtD(b) + ' ' + b.getFullYear(); prevLab = 'Last week'; file = 'Weekly ' + wkLabel(a) + ' ' + ymd(a); }
    const span = (x, y) => { const out = []; for (let d0 = new Date(x); d0 <= y; d0 = addD(d0, 1)) out.push(ymd(d0)); return out; };
    const D = span(a, b), PD = span(pa, pb);
    const rSum = (l, dd) => sumA(dd.map(k => amt(l, k) || 0));
    const rTgt = l => R.mode === 'weekly' ? (C.tmap[l.id + '|' + ymd(a)] || 0) : Math.round(sumA(D.map(k => { const d0 = pd(k); return d0.getDay() === 0 ? 0 : (C.tmap[l.id + '|' + ymd(monday(d0))] || 0) / 6; })));
    const groups = {};
    ls.forEach(l => { const g = l.department || l.manager || '(no department)'; (groups[g] = groups[g] || []).push(l); });
    const row = l => { const t = rTgt(l), c = rSum(l, D), pc = rSum(l, PD); return [l.operation, l.name, l.acc_no || '', l.officer || '', t, c, t ? pct(c, t) : null, t ? c - t : null, pc, c - pc]; };
    const tr = r => '<tr><td>' + esc(r[1]) + '</td><td>' + esc(r[0]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td>' + tdA(r[4]) + tdA(r[5]) + '<td class="n">' + (r[6] == null ? '' : r[6] + '%') + '</td>' + tdA(r[7]) + tdA(r[8]) + tdA(r[9]) + '</tr>';
    const all = [];
    let body = '';
    Object.keys(groups).sort().forEach(g => { const rs = groups[g].map(row); all.push(...rs); const t = sumA(rs.map(r => r[4])), c = sumA(rs.map(r => r[5])), p = sumA(rs.map(r => r[8])); body += '<tr class="grp"><td colspan="4">' + esc(g) + '</td>' + tdA(t) + tdA(c) + '<td class="n">' + (t ? pct(c, t) + '%' : '') + '</td>' + (t ? tdA(c - t) : '<td></td>') + tdA(p) + tdA(c - p) + '</tr>' + rs.map(tr).join(''); });
    const T = sumA(all.map(r => r[4])), Cc = sumA(all.map(r => r[5])), P = sumA(all.map(r => r[8]));
    const mCode = {daily: 'D', weekly: 'W', monthly: 'M', custom: 'C'}[R.mode], refKey = R.mode === 'weekly' ? a.getFullYear() + '-' + wkLabel(a) : R.mode === 'monthly' ? R.mo : ymd(a) === ymd(b) ? ymd(a) : ymd(a) + '_' + ymd(b);
    const perTxt = ymd(a) === ymd(b) ? DOW[(a.getDay() + 6) % 7] + ' ' + fmtD(a) + ' ' + a.getFullYear() : fmtD(a) + ' ' + a.getFullYear() + ' to ' + fmtD(b) + ' ' + b.getFullYear();
    const prevTxt = ymd(pa) === ymd(pb) ? fmtD(pa) + ' ' + pa.getFullYear() : fmtD(pa) + ' to ' + fmtD(pb) + ' ' + pb.getFullYear();
    // v5.9.1: the report shows the accountants' entries the way they are entered: one column per day (weekly / daily),
    // or one row per day (monthly / custom), and the customers each account collected from (the entry page's notes).
    const dCell = (l, k) => { const v = amt(l, k); return '<td class="n"' + (v == null ? '' : ' data-v="' + v + '"') + '>' + (v == null ? (k > ymd(today) ? '' : '-') : am(v)) + '</td>'; };
    const gName = l => l.department || l.manager || '(no department)';
    const ordered = Object.keys(groups).sort().flatMap(g => groups[g]);
    let detail = '', custRows = [];
    if (D.length <= 7) {
      const dl = D.map(k => { const d0 = pd(k); return DOW[(d0.getDay() + 6) % 7] + ' ' + d0.getDate(); });
      let last = null, run = [];
      detail = docSec(2, 'Daily collection by bank account (as entered by the accountants)') + '<table class="adoc-t"><thead><tr><th>Bank account</th><th>Operation</th><th>Accountant</th>' + dl.map(x => '<th class="n">' + x + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>'
        + ordered.map((l, ix) => { const g = gName(l), gs = groups[g]; let h = '';
            if (g !== last) { last = g; h += '<tr class="grp"><td colspan="3">' + esc(g) + '</td>' + D.map(k => tdA(sumA(gs.map(x => amt(x, k) || 0)))).join('') + tdA(sumA(gs.map(x => rSum(x, D)))) + '</tr>'; }
            run.push(l); const nx = ordered[ix + 1]; let tail = '';
            if (!nx || nx.operation !== l.operation || gName(nx) !== g) { tail = '<tr class="sub"><td colspan="3">' + esc(l.operation) + ' total</td>' + D.map(k => tdA(sumA(run.map(x => amt(x, k) || 0)))).join('') + tdA(sumA(run.map(x => rSum(x, D)))) + '</tr>'; run = []; }
            return h + '<tr' + (ix % 2 ? ' class="z"' : '') + '><td>' + esc(l.name) + '</td><td>' + esc(l.operation) + '</td><td>' + esc(l.officer || '') + '</td>' + D.map(k => dCell(l, k)).join('') + tdA(rSum(l, D)) + '</tr>' + tail; }).join('')
        + '<tr class="tot"><td colspan="3">Total</td>' + D.map(k => tdA(sumA(ls.map(l => amt(l, k) || 0)))).join('') + tdA(Cc) + '</tr></tbody></table>';
    } else {
      detail = docSec(2, 'Collection by day (all accounts, as entered by the accountants)') + '<table class="adoc-t"><thead><tr><th>Date</th><th class="n">Accounts entered</th><th class="n">Collected</th></tr></thead><tbody>'
        + D.map(k => { const d0 = pd(k), vs = ls.map(l => amt(l, k)).filter(v => v != null); return '<tr><td>' + DOW[(d0.getDay() + 6) % 7] + ' ' + fmtD(d0) + ' ' + d0.getFullYear() + '</td><td class="n">' + vs.length + ' of ' + ls.length + '</td><td class="n">' + (vs.length ? am(sumA(vs)) : '-') + '</td></tr>'; }).join('')
        + '<tr class="tot"><td>Total</td><td></td>' + tdA(Cc) + '</tr></tbody></table>';
    }
    D.forEach(k => ordered.forEach(l => { const r = C.dmap[l.id + '|' + k]; if (r && (r.customers || r.note)) custRows.push([k, l, r]); }));
    const custSec = n => custRows.length ? docSec(n, 'Customers collected from') + '<table class="adoc-t"><thead><tr><th>Date</th><th>Bank account</th><th>Operation</th><th class="n">Amount</th><th>Customers / note</th><th>Entered by</th></tr></thead><tbody>'
      + custRows.map(x => { const d0 = pd(x[0]); return '<tr><td>' + DOW[(d0.getDay() + 6) % 7] + ' ' + fmtD(d0) + '</td><td>' + esc(x[1].name) + '</td><td>' + esc(x[1].operation) + '</td><td class="n">' + (x[2].amount == null ? '' : am(x[2].amount)) + '</td><td class="sm">' + esc([x[2].customers, x[2].note].filter(Boolean).join(' · ')) + '</td><td class="sm">' + esc(x[2].by_name || '') + '</td></tr>'; }).join('') + '</tbody></table>' : '';
    const entN = ls.filter(l => D.some(k => amt(l, k) != null)).length;
    // v7.27 (2026-12-11, Oshan): "Operation-wise" view = the same period and entries, bank accounts grouped into Oshan's 9 operations.
    // An account whose operation code is in no group (e.g. Jaffna JFN) gets its own row marked "not in the operation list", so totals still tie.
    const opv = R.view === 'op';
    let opRows = [];
    function cOpDoc() {
      const used = new Set(), G = OPW.map(([n, cs]) => { const gl = ls.filter(l => cs.includes(l.operation)); gl.forEach(l => used.add(l.id)); return {n, cs, gl}; });
      byOp(ls.filter(l => !used.has(l.id))).forEach(([o, gl]) => G.push({n: (o === 'JFN' ? 'Jaffna' : o) + ' (not in the operation list)', cs: [o], gl, other: true}));
      const hasMt = g => D.some(k => (C.otmap || {})[g.n + '|' + k.slice(0, 7) + '-01'] != null || (C.owmap || {})[g.n + '|' + ymd(monday(pd(k)))] != null), shown = G.filter(g => g.gl.length || hasMt(g)), none = G.filter(g => !g.gl.length && !hasMt(g));
      const gD = (g, k) => sumA(g.gl.map(l => amt(l, k) || 0));
      // v7.28: an operation's target for the period = its monthly target (cc_op_targets) spread over the month's working days (Mon to Sat);
      // a month without a monthly target falls back to the accounts' weekly targets (1/6 per working day), as before
      const wdm = {}, wdIn = mk => wdm[mk] || (wdm[mk] = (() => { const y = +mk.slice(0, 4), m = +mk.slice(5, 7), n = new Date(y, m, 0).getDate(); let c = 0; for (let i = 1; i <= n; i++) if (new Date(y, m - 1, i).getDay() !== 0) c++; return c; })());
      let usedMo = false;
      const gTgt = g => { let s = 0, viaW = false; D.forEach(k => { const d0 = pd(k); if (d0.getDay() === 0) return; const mt = (C.otmap || {})[g.n + '|' + k.slice(0, 7) + '-01'], wt = (C.owmap || {})[g.n + '|' + ymd(monday(d0))];
          if (wt != null) { s += wt / 6; usedMo = true; }   // v7.29: the operation's weekly target, 1/6 per working day (Mon to Sat)
          else if (mt != null) { s += mt / wdIn(k.slice(0, 7)); usedMo = true; } else { viaW = true; s += sumA(g.gl.map(l => (C.tmap[l.id + '|' + ymd(monday(d0))] || 0) / 6)); } }); return Math.round(s * 100) / 100; };
      const T = sumA(shown.map(gTgt));
      const pc = (x, y) => '<td class="n">' + (y ? pct(x, y) + '%' : '') + '</td>';
      const st = shown.map(g => ({g, t: gTgt(g), c: sumA(g.gl.map(l => rSum(l, D))), p: sumA(g.gl.map(l => rSum(l, PD))), n: g.gl.length, e: g.gl.filter(l => D.some(k => amt(l, k) != null)).length}));
      opRows = st.map(x => [x.g.n, x.e + ' of ' + x.n, x.t, x.c, x.t ? pct(x.c, x.t) : null, x.t ? x.c - x.t : null, Cc ? Math.round(1000 * x.c / Cc) / 10 : null, x.p, x.c - x.p]);
      const tbl2 = docSec(2, 'Collection by operation') + '<table class="adoc-t"><thead><tr><th>Operation</th><th class="n">Accounts entered</th><th class="n">Target</th><th class="n">Collected</th><th class="n">%</th><th class="n">Excess / (Short)</th><th class="n">Share of total</th><th class="n">' + prevLab + '</th><th class="n">Change</th></tr></thead><tbody>'
        + st.map((x, i) => '<tr' + (i % 2 ? ' class="z"' : '') + '><td><b>' + esc(x.g.n) + '</b></td><td class="n">' + x.e + ' of ' + x.n + '</td>' + (x.t ? tdA(x.t) : '<td class="n">-</td>') + tdA(x.c) + pc(x.c, x.t) + (x.t ? tdA(x.c - x.t) : '<td></td>') + '<td class="n">' + (Cc ? (100 * x.c / Cc).toFixed(1) + '%' : '') + '</td>' + tdA(x.p) + tdA(x.c - x.p) + '</tr>').join('')
        + '<tr class="tot"><td>Total</td><td class="n">' + entN + ' of ' + ls.length + '</td>' + tdA(T) + tdA(Cc) + pc(Cc, T) + (T ? tdA(Cc - T) : '<td></td>') + '<td class="n">' + (Cc ? '100.0%' : '') + '</td>' + tdA(P) + tdA(Cc - P) + '</tr></tbody></table>';
      let tbl3;
      if (D.length <= 7) {
        tbl3 = docSec(3, 'Daily collection by operation') + '<table class="adoc-t"><thead><tr><th>Operation</th>' + D.map(k => { const d0 = pd(k); return '<th class="n">' + DOW[(d0.getDay() + 6) % 7] + ' ' + d0.getDate() + '</th>'; }).join('') + '<th class="n">Total</th></tr></thead><tbody>'
          + st.map((x, i) => '<tr' + (i % 2 ? ' class="z"' : '') + '><td>' + esc(x.g.n) + '</td>' + D.map(k => x.g.gl.some(l => amt(l, k) != null) ? tdA(gD(x.g, k)) : '<td class="n">' + (k > ymd(today) ? '' : '-') + '</td>').join('') + tdA(x.c) + '</tr>').join('')
          + '<tr class="tot"><td>Total</td>' + D.map(k => k > ymd(today) ? '<td class="n"></td>' : tdA(sumA(ls.map(l => amt(l, k) || 0)))).join('') + tdA(Cc) + '</tr></tbody></table>';
      } else {
        tbl3 = docSec(3, 'Daily collection by operation') + '<table class="adoc-t"><thead><tr><th>Date</th>' + st.map(x => '<th class="n">' + esc(x.g.n.replace(' (not in the operation list)', ' *')) + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>'
          + D.map((k, i) => { const d0 = pd(k); return '<tr' + (i % 2 ? ' class="z"' : '') + '><td>' + DOW[(d0.getDay() + 6) % 7] + ' ' + fmtD(d0) + '</td>' + st.map(x => x.g.gl.some(l => amt(l, k) != null) ? tdA(gD(x.g, k)) : '<td class="n">' + (k > ymd(today) ? '' : '-') + '</td>').join('') + (ls.some(l => amt(l, k) != null) ? tdA(sumA(ls.map(l => amt(l, k) || 0))) : '<td class="n">' + (k > ymd(today) ? '' : '-') + '</td>') + '</tr>'; }).join('')
          + '<tr class="tot"><td>Total</td>' + st.map(x => tdA(x.c)).join('') + tdA(Cc) + '</tr></tbody></table>';
      }
      const tbl4 = docSec(4, 'Bank accounts under each operation') + '<table class="adoc-t"><thead><tr><th>Operation / bank account</th><th>Acc No</th><th>Accountant</th><th class="n">Target</th><th class="n">Collected</th><th class="n">%</th><th class="n">Excess / (Short)</th><th class="n">' + prevLab + '</th><th class="n">Change</th></tr></thead><tbody>'
        + st.map(x => '<tr class="grp"><td colspan="3">' + esc(x.g.n) + '</td>' + tdA(x.t) + tdA(x.c) + pc(x.c, x.t) + (x.t ? tdA(x.c - x.t) : '<td></td>') + tdA(x.p) + tdA(x.c - x.p) + '</tr>'
          + x.g.gl.map((l, i) => { const t = rTgt(l), c = rSum(l, D), p = rSum(l, PD); return '<tr' + (i % 2 ? ' class="z"' : '') + '><td>' + esc(l.name) + '</td><td>' + esc(l.acc_no || '') + '</td><td>' + esc(l.officer || '') + '</td>' + (t ? tdA(t) : '<td class="n">-</td>') + tdA(c) + pc(c, t) + (t ? tdA(c - t) : '<td></td>') + tdA(p) + tdA(c - p) + '</tr>'; }).join('')).join('')
        + '<tr class="tot"><td colspan="3">Total</td>' + tdA(T) + tdA(Cc) + pc(Cc, T) + (T ? tdA(Cc - T) : '<td></td>') + tdA(P) + tdA(Cc - P) + '</tr></tbody></table>';
      const wt = st.filter(x => x.t), low = wt.filter(x => pct(x.c, x.t) < 80), best = wt.slice().sort((p, q) => q.c / q.t - p.c / p.t)[0], miss = st.filter(x => x.e < x.n);
      const says = ['Highest collection: ' + (st.length ? esc(st.slice().sort((p, q) => q.c - p.c)[0].g.n) + ' (' + am(st.slice().sort((p, q) => q.c - p.c)[0].c) + ')' : '-') + (best ? '; best achievement: ' + esc(best.g.n) + ' (' + pct(best.c, best.t) + '%)' : '') + '.',
        low.length ? 'Below 80% of target: ' + low.map(x => esc(x.g.n) + ' ' + pct(x.c, x.t) + '%').join(', ') + '.' : (wt.length ? 'No operation is below 80% of its target.' : 'No targets set for this period.'),
        miss.length ? 'Accounts with no entry in the period: ' + miss.map(x => esc(x.g.n) + ' (' + (x.n - x.e) + ' of ' + x.n + ')').join(', ') + '.' : 'Every account has at least one entry in the period.'];
      return docOpen({title: title.charAt(0).toUpperCase() + title.slice(1).replace(/ (\w)/g, (m, c) => ' ' + c.toUpperCase()) + ' by Operation &middot; ' + label, sub: (op ? 'Operation ' + esc(op) : 'All my operations') + ' &middot; bank accounts grouped by operation' + (R.mode === 'weekly' ? '' : ' &middot; weekly targets counted 1/6 per working day (Mon to Sat)') + ' &middot; Iceman IMS',
          ref: 'IMS/ACC/COL-OP' + mCode + '/' + refKey, period: perTxt, scope: op ? 'Operation ' + esc(op) : 'All my operations', basis: 'Accountants\' Daily Collection entries, ' + entN + ' of ' + ls.length + ' accounts entered'})
        + docSec(1, 'Summary') + docSum([['Target', am(T)], ['Collected', am(Cc)], ['Achievement', T ? pct(Cc, T) + '%' : '-'], ['Excess / (Short)', T ? am(Cc - T) : '-'], [prevLab, am(P)], ['Change vs ' + prevLab.toLowerCase(), am(Cc - P)]])
        + tbl2 + tbl3 + tbl4
        + '<div class="adoc-n"><b>What the figures say</b><ol>' + says.map(x => '<li>' + x + '</li>').join('') + '</ol></div>'
        + docNotes(['Operations and their bank accounts: ' + G.filter(g => !g.other).map(g => esc(g.n) + ' = ' + (g.gl.length ? g.gl.map(l => esc(l.name)).join(', ') : 'no collection account in IMS')).join('; ') + '.'].concat(G.some(g => g.other) ? ['Rows marked "not in the operation list" (* in the daily table) are accounts outside the 9 operations; they are kept so the total equals all accounts.'] : [])
          .concat(none.length ? [none.map(g => esc(g.n)).join(', ') + ': no collection account in IMS' + (ls.length < C.lanes.filter(l => l.active).length ? ' for your access' : '') + ', so not shown in the tables.'] : [])
          .concat(usedMo ? ['Targets: each operation\'s weekly target (Daily Collection › Monthly target by operation › Weekly targets), one sixth per working day (Monday to Saturday); a week with no operation target uses the accounts\' weekly targets. Account rows in section 4 show the accounts\' own weekly targets.'] : [])
          .concat(['Figures are the amounts the accountants entered in Account › Daily Collection; "-" = not entered for that day.', prevLab + ' = ' + prevTxt + '. Change = this period minus ' + prevLab.toLowerCase() + '.'])
          .concat(R.mode === 'weekly' ? [] : ['Targets are weekly: each working day (Monday to Saturday) counts one sixth of its week\'s target, Sundays none.']))
        + docSign(SIGN_ACC) + docEnd();
    }
    $('page').innerHTML = fmTabs('rep') + '<div class="noprint row2">' + sel('ccRv', '', [['acc', 'By bank account'], ['op', 'Operation-wise']], opv ? 'op' : 'acc') + sel('ccRm', '', [['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['custom', 'Custom date / range']], R.mode)
      + (R.mode === 'daily' ? '<input type="date" id="ccRd" value="' + R.d + '" max="' + ymd(today) + '">'
        : R.mode === 'monthly' ? '<input type="month" id="ccRmo" value="' + R.mo + '" max="' + ymd(today).slice(0, 7) + '">'
        : R.mode === 'custom' ? '<input type="date" id="ccRf" value="' + ymd(a) + '" max="' + ymd(today) + '"><span class="hint">to</span><input type="date" id="ccRt" value="' + ymd(b) + '" max="' + ymd(today) + '">'
        : sel('ccRw', '', W.slice().reverse().map(w => [ymd(w), wkLabel(w) + ' (' + fmtD(w) + ' to ' + fmtD(addD(w, 6)) + ')']), ymd(a)))
      + '<button class="btn p" id="rPrint">Print / Save as PDF</button><button class="btn" id="ccRx" title="This report as an Excel file (.xlsx)">&#11015; Excel</button><button class="btn" id="ccCsv">Download CSV</button></div>'
      + (opv ? cOpDoc() : docOpen({title: title.charAt(0).toUpperCase() + title.slice(1).replace(/ (\w)/g, (m, c) => ' ' + c.toUpperCase()) + ' &middot; ' + label, sub: (op ? 'Operation ' + esc(op) : 'All my operations') + (R.mode === 'weekly' ? '' : ' &middot; weekly targets counted 1/6 per working day (Mon to Sat)') + ' &middot; Iceman IMS',
          ref: 'IMS/ACC/COL-' + mCode + '/' + refKey, period: perTxt, scope: op ? 'Operation ' + esc(op) : 'All my operations', basis: 'Accountants\' Daily Collection entries, ' + entN + ' of ' + ls.length + ' accounts entered'})
      + docSec(1, 'Summary') + docSum([['Target', am(T)], ['Collected', am(Cc)], ['Achievement', T ? pct(Cc, T) + '%' : '-'], ['Excess / (Short)', T ? am(Cc - T) : '-'], [prevLab, am(P)], ['Change vs ' + prevLab.toLowerCase(), am(Cc - P)]])
      + detail
      + docSec(3, 'Target and comparison by bank account') + '<table class="adoc-t"><thead><tr><th>Bank account</th><th>Operation</th><th>Acc No</th><th>Accountant</th><th class="n">Target</th><th class="n">Collected</th><th class="n">%</th><th class="n">Excess / (Short)</th><th class="n">' + prevLab + '</th><th class="n">Change</th></tr></thead><tbody>' + body
      + '<tr class="tot"><td colspan="4">Total</td>' + tdA(T) + tdA(Cc) + '<td class="n">' + (T ? pct(Cc, T) + '%' : '') + '</td>' + (T ? tdA(Cc - T) : '<td></td>') + tdA(P) + tdA(Cc - P) + '</tr></tbody></table>'
      + custSec(4)
      + docNotes(['Figures are the amounts the accountants entered in Account › Daily Collection; "-" = not entered for that day.', 'Excess / (Short) = collected minus target; a shortfall is shown in brackets.', prevLab + ' = ' + prevTxt + '. Change = this period minus ' + prevLab.toLowerCase() + '.'].concat(R.mode === 'weekly' ? [] : ['Targets are weekly: each working day (Monday to Saturday) counts one sixth of its week\'s target, Sundays none.']))
      + docSign(SIGN_ACC) + docEnd());
    $('ccRv').onchange = e => { R.view = e.target.value; cReport(); };
    $('ccRm').onchange = e => { R.mode = e.target.value; cReport(); };
    if ($('ccRw')) $('ccRw').onchange = e => { R.wk = e.target.value; cReport(); };
    if ($('ccRd')) $('ccRd').onchange = e => { if (e.target.value) { R.d = e.target.value; cReport(); } };
    if ($('ccRmo')) $('ccRmo').onchange = e => { if (e.target.value) { R.mo = e.target.value; cReport(); } };
    if ($('ccRf')) $('ccRf').onchange = e => { if (e.target.value) { R.from = e.target.value; if (R.to < R.from) R.to = R.from; cReport(); } };
    if ($('ccRt')) $('ccRt').onchange = e => { if (e.target.value) { R.to = e.target.value; cReport(); } };
    $('ccRx').onclick = () => { try { ccDomXlsx('Collection ' + (opv ? 'by Operation ' : '') + file + (op ? ' ' + op : '') + '.xlsx', opv ? 'By operation' : 'Collection report'); } catch (e) { alert('Excel download failed: ' + e.message); } };
    $('ccCsv').onclick = () => opv ? csvDl('Collection by Operation ' + file, ['Operation', 'Accounts entered', 'Target', 'Collected', 'Percent', 'Excess/(Short)', 'Share of total %', prevLab, 'Change'], opRows)
      : csvDl('Collection ' + file, ['Operation', 'Account', 'Acc No', 'Accountant', 'Target', 'Collected', 'Percent', 'Excess/(Short)', prevLab, 'Change'], all);
    bindTabs();
  }
  function cCard(m) {
    setTimeout(async () => { try { await cLoad(); const ls = C.lanes.filter(l => l.active), ws = monday(new Date()), c = wkSum(ls, ws), t = wkTgt(ls, ws), el = document.getElementById('card-collection');
      if (el) el.innerHTML = '<b>Account &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(isBoard() ? 'Admin & Director Board dashboard · all operations' : m.sub) + '</div><div style="font-size:20px;font-weight:700;margin-top:6px">' + money0(c) + '</div><div class="hint">this week of ' + money0(t) + ' target' + (t ? ' (' + pct(c, t) + '%)' : '') + ' &middot; ' + ls.length + ' accounts</div>'; } catch (e) {} }, 0);
    return '<div class="card mcard" data-mod="collection" data-go="' + (isBoard() ? 'report' : 'items') + '" id="card-collection"><b>Account &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">Loading...</div></div>';
  }

  // ================= CASH FLOW =================
  const CATS = ['Supplier', 'Salaries', 'Utilities', 'Rent', 'Transport', 'Loan / OD', 'Tax', 'Other'];
  const opsCF = need => opsFor('cashflow').filter(o => canF(o.code, need) && (!op || o.code === op));
  const outF = () => F.out.filter(o => !op || o.operation === op);
  const chqF = () => F.chq.filter(o => !op || o.operation === op);
  function fItems() {
    const subs = [['out', 'Outflow (payments)'], ['plan', 'Week plan (FM requirement, OD)'], ['chq', 'Cheques']];
    $('page').innerHTML = '<h2 class="pt">Cash Flow</h2><div class="subtabs">' + subs.map(s => '<button data-cfs="' + s[0] + '" class="' + (F.sub === s[0] ? 'on' : '') + '">' + s[1] + '</button>').join('') + '</div><div id="cfBody"></div>';
    document.querySelectorAll('[data-cfs]').forEach(b => b.onclick = () => { F.sub = b.dataset.cfs; fItems(); });
    ({out: fOut, plan: fPlan, chq: fChq})[F.sub]();
  }
  function fOut() {
    const eo = opsCF('edit'), to = F.to || ymd(new Date()), from = F.from || ymd(addD(new Date(), -30));
    const list = outF().filter(o => o.day >= from && o.day <= to);
    $('cfBody').innerHTML = (eo.length ? '<div class="card"><h3>Add a payment</h3><div class="row2"><input id="oDay" type="date" value="' + ymd(new Date()) + '">' + sel('oOp', '', eo.map(o => [o.code, o.code]), op || eo[0].code)
      + '<input id="oAcc" placeholder="Bank (e.g. DFCC ...0835)" style="width:170px"><input id="oPay" placeholder="Paid to"><select id="oCat">' + CATS.map(c => '<option>' + c + '</option>').join('') + '</select><input id="oAmt" type="number" step="0.01" placeholder="Amount" style="width:130px"><input id="oNote" placeholder="Note"><button class="btn p" id="oAdd">Add</button></div><div class="hint">Use a short bank label only, never the full account number.</div><div class="err" id="oMsg"></div></div>' : '')
      + '<div class="filters" style="margin-top:10px">From <input id="oFrom" type="date" value="' + from + '"> to <input id="oTo" type="date" value="' + to + '"><span class="hint">' + list.length + ' payments, ' + money0(sumA(list.map(o => o.amount))) + '</span></div>'
      + '<div class="wrap"><table><thead><tr><th>Date</th><th>Operation</th><th>Bank</th><th>Paid to</th><th>Category</th><th class="n">Amount</th><th>Note</th><th>By</th><th></th></tr></thead><tbody>'
      + list.map(o => '<tr><td>' + esc(o.day) + '</td><td>' + esc(o.operation) + '</td><td>' + esc(o.account || '') + '</td><td>' + esc(o.payee || '') + '</td><td>' + esc(o.category || '') + '</td><td class="n">' + money(o.amount) + '</td><td>' + esc(o.note || '') + '</td><td>' + esc(o.by_name || '') + '</td><td>' + (canF(o.operation, 'full') ? '<button class="btn d q" data-odel="' + o.id + '">Remove</button>' : '') + '</td></tr>').join('')
      + (list.length ? '' : '<tr><td colspan="9" class="hint">No payments in this period.</td></tr>') + '</tbody></table></div>';
    $('oFrom').onchange = () => { F.from = $('oFrom').value; fOut(); }; $('oTo').onchange = () => { F.to = $('oTo').value; fOut(); };
    if ($('oAdd')) $('oAdd').onclick = async () => {
      const a = Number($('oAmt').value); if (!a || a <= 0) { $('oMsg').textContent = 'Enter an amount'; return; }
      try { await api('/rest/v1/cf_outflow', {method: 'POST', body: {day: $('oDay').value, operation: $('oOp').value, account: $('oAcc').value.trim() || null, payee: $('oPay').value.trim() || null, category: $('oCat').value, amount: a, note: $('oNote').value.trim() || null}, headers: {Prefer: 'return=minimal'}}); await fLoad(true); fOut(); }
      catch (e) { $('oMsg').textContent = e.message; }
    };
    document.querySelectorAll('[data-odel]').forEach(b => b.onclick = async () => { try { await api('/rest/v1/cf_outflow?id=eq.' + b.dataset.odel, {method: 'PATCH', body: {deleted: true}, headers: {Prefer: 'return=minimal'}}); await fLoad(true); fOut(); } catch (e) { alert(e.message); } });
  }
  function fPlan() {
    const ws = F.wk || monday(new Date()); F.wk = ws; const vo = opsFor('cashflow').filter(o => !op || o.code === op), k = ymd(ws), hasC = opsFor('collection').length > 0;
    const rows = vo.map(o => { const w = F.week[o.code + '|' + k] || {}, ls = C.lanes.filter(l => l.operation === o.code && l.active); return {o, w, tg: hasC ? wkTgt(ls, ws) : null, col: hasC ? wkSum(ls, ws) : null, out: sumA(F.out.filter(x => x.operation === o.code && x.day >= k && x.day <= ymd(addD(ws, 6))).map(x => x.amount))}; });
    const inp = (o, f, v) => canF(o.code, 'edit') ? '<input class="tin" type="number" step="1" data-po="' + o.code + '" data-pf="' + f + '" value="' + (v == null ? '' : v) + '">' : (v == null ? '' : money0(v));
    $('cfBody').innerHTML = '<div class="wknav"><button class="btn" id="pPrev">&lsaquo; Previous week</button><b>' + wkLabel(ws) + ' &middot; ' + fmtD(ws) + ' to ' + fmtD(addD(ws, 6)) + '</b><button class="btn" id="pNext">Next week &rsaquo;</button><button class="btn" id="pNow">This week</button></div>'
      + '<div class="wrap"><table><thead><tr><th>Operation</th><th class="n">FM requirement</th><th class="n">Collection target</th><th class="n">Collected</th><th class="n">% of requirement</th><th class="n">Gap to requirement</th><th class="n">Payments</th><th class="n">Bank OD</th><th>Note</th></tr></thead><tbody>'
      + rows.map(r => '<tr><td><b>' + esc(r.o.code) + '</b> ' + esc(r.o.name) + '</td><td class="n">' + inp(r.o, 'fm_requirement', r.w.fm_requirement) + '</td><td class="n">' + (r.tg == null ? '' : money0(r.tg)) + '</td><td class="n">' + (r.col == null ? '' : money0(r.col)) + '</td><td class="n">' + (r.w.fm_requirement && r.col != null ? pct(r.col, r.w.fm_requirement) + '%' : '') + '</td><td class="n">' + (r.w.fm_requirement && r.col != null ? '<span class="' + (r.col - r.w.fm_requirement >= 0 ? 'up' : 'down') + '">' + money0(r.col - r.w.fm_requirement) + '</span>' : '') + '</td><td class="n">' + money0(r.out) + '</td><td class="n">' + inp(r.o, 'od_balance', r.w.od_balance) + '</td><td>' + (canF(r.o.code, 'edit') ? '<input data-po="' + r.o.code + '" data-pf="note" value="' + esc(r.w.note || '') + '">' : esc(r.w.note || '')) + '</td></tr>').join('')
      + '</tbody></table></div><div class="hint">FM requirement = the cash Finance needs from the operation this week; set it on Monday. Target and Collected come from Daily Collection.</div><div class="err" id="pMsg"></div>';
    $('pPrev').onclick = () => { F.wk = addD(ws, -7); fPlan(); }; $('pNext').onclick = () => { F.wk = addD(ws, 7); fPlan(); }; $('pNow').onclick = () => { F.wk = monday(new Date()); fPlan(); };
    document.querySelectorAll('[data-po]').forEach(i => i.onchange = async () => {
      const f = i.dataset.pf, v = f === 'note' ? (i.value.trim() || null) : (i.value === '' ? null : Number(i.value)), body = {operation: i.dataset.po, week_start: k}; body[f] = v;
      try { await api('/rest/v1/cf_week?on_conflict=operation,week_start', {method: 'POST', body, headers: {Prefer: 'resolution=merge-duplicates,return=minimal'}}); const kk = i.dataset.po + '|' + k; F.week[kk] = Object.assign(F.week[kk] || {}, body); i.classList.add('ok'); $('pMsg').textContent = ''; setTimeout(fPlan, 400); }
      catch (e) { i.classList.add('bad'); $('pMsg').textContent = e.message; }
    });
  }
  const STC = {pending: 'Pending', realized: 'Realized', returned: 'Returned', cancelled: 'Cancelled'};
  function fChq() {
    const eo = opsCF('edit'), today = ymd(new Date()), list = chqF().filter(c => F.cst ? c.status === F.cst : c.status !== 'cancelled');
    const due = c => c.cheque_date && c.status === 'pending' ? Math.round((pd(c.cheque_date) - pd(today)) / 864e5) : null;
    $('cfBody').innerHTML = (eo.length ? '<div class="card"><h3>Add a cheque</h3><div class="row2">' + sel('qOp', '', eo.map(o => [o.code, o.code]), op || eo[0].code) + '<select id="qDir"><option value="out">Issued by us</option><option value="in">Received</option></select><input id="qParty" placeholder="Party (e.g. Plenty Foods)"><input id="qNo" placeholder="Cheque no" style="width:110px"><label class="hint">Invoice <input id="qInv" type="date"></label><label class="hint">Cheque date <input id="qDate" type="date"></label><input id="qAmt" type="number" step="0.01" placeholder="Amount" style="width:130px"><button class="btn p" id="qAdd">Add</button></div><div class="err" id="qMsg"></div></div>' : '')
      + '<div class="filters" style="margin-top:10px">' + sel('qSt', 'Open (not cancelled)', Object.keys(STC).map(k => [k, STC[k]]), F.cst || '') + '<span class="hint">' + list.length + ' cheques, ' + money0(sumA(list.map(c => c.amount))) + '</span></div>'
      + '<div class="wrap"><table><thead><tr><th>Operation</th><th>Type</th><th>Party</th><th>Cheque no</th><th>Invoice date</th><th>Cheque date</th><th class="n">Days left</th><th class="n">Amount</th><th>Status</th><th>Realized</th></tr></thead><tbody>'
      + list.map(c => { const d = due(c), e = canF(c.operation, 'edit'); return '<tr><td>' + esc(c.operation) + '</td><td>' + (c.direction === 'in' ? 'Received' : 'Issued') + '</td><td>' + esc(c.party) + '</td><td>' + esc(c.cheque_no || '') + '</td><td>' + esc(c.invoice_date || '') + '</td><td>' + esc(c.cheque_date || '') + '</td><td class="n">' + (d == null ? '' : '<span class="' + (d <= 3 ? 'down' : '') + '">' + d + '</span>') + '</td><td class="n">' + money(c.amount) + '</td><td>'
        + (e ? '<select data-qs="' + c.id + '">' + Object.keys(STC).map(k => '<option value="' + k + '"' + (k === c.status ? ' selected' : '') + '>' + STC[k] + '</option>').join('') + '</select>' : STC[c.status]) + '</td><td>' + (e ? '<input type="date" data-qr="' + c.id + '" value="' + esc(c.realized_date || '') + '">' : esc(c.realized_date || '')) + '</td></tr>'; }).join('')
      + (list.length ? '' : '<tr><td colspan="10" class="hint">No cheques.</td></tr>') + '</tbody></table></div><div class="err" id="qMsg2"></div>';
    $('qSt').onchange = () => { F.cst = $('qSt').value; fChq(); };
    if ($('qAdd')) $('qAdd').onclick = async () => {
      const a = Number($('qAmt').value); if (!a || !$('qParty').value.trim()) { $('qMsg').textContent = 'Enter the party and the amount'; return; }
      try { await api('/rest/v1/cf_cheques', {method: 'POST', body: {operation: $('qOp').value, direction: $('qDir').value, party: $('qParty').value.trim(), cheque_no: $('qNo').value.trim() || null, invoice_date: $('qInv').value || null, cheque_date: $('qDate').value || null, amount: a}, headers: {Prefer: 'return=minimal'}}); await fLoad(true); fChq(); }
      catch (e) { $('qMsg').textContent = e.message; }
    };
    const patch = async (id, body) => { try { await api('/rest/v1/cf_cheques?id=eq.' + id, {method: 'PATCH', body, headers: {Prefer: 'return=minimal'}}); await fLoad(true); fChq(); } catch (e) { $('qMsg2').textContent = e.message; } };
    document.querySelectorAll('[data-qs]').forEach(s => s.onchange = () => patch(s.dataset.qs, s.value === 'realized' && !F.chq.find(c => c.id === s.dataset.qs).realized_date ? {status: s.value, realized_date: today} : {status: s.value}));
    document.querySelectorAll('[data-qr]').forEach(s => s.onchange = () => patch(s.dataset.qr, {realized_date: s.value || null}));
  }
  function fDash() {
    const W = weeksBack(F.n), vo = opsFor('cashflow').filter(o => !op || o.code === op).map(o => o.code), hasC = opsFor('collection').length > 0;
    const ls = C.lanes.filter(l => l.active && vo.includes(l.operation));
    const outW = W.map(ws => sumA(outF().filter(x => x.day >= ymd(ws) && x.day <= ymd(addD(ws, 6))).map(x => x.amount)));
    const inW = W.map(ws => hasC ? wkSum(ls, ws) : 0), tgW = W.map(ws => hasC ? wkTgt(ls, ws) : 0);
    const fmW = W.map(ws => sumA(vo.map(o => (F.week[o + '|' + ymd(ws)] || {}).fm_requirement || 0)));
    const odW = W.map(ws => { const v = vo.map(o => (F.week[o + '|' + ymd(ws)] || {}).od_balance).filter(x => x != null); return v.length ? sumA(v) : null; });
    const today = ymd(new Date()), pend = chqF().filter(c => c.status === 'pending'), soon = pend.filter(c => c.cheque_date && c.cheque_date <= ymd(addD(new Date(), 14))).sort((a, b) => a.cheque_date < b.cheque_date ? -1 : 1);
    const cur = W.length - 1, gapW = W.map((_, i) => fmW[i] ? inW[i] - fmW[i] : null);
    const cats = {}; outF().filter(x => x.day >= ymd(W[0])).forEach(x => cats[x.category || 'Other'] = (cats[x.category || 'Other'] || 0) + Number(x.amount));
    const pOpts = [[4, 'Last 4 weeks'], [8, 'Last 8 weeks'], [13, 'Last 13 weeks'], [26, 'Last 26 weeks'], [52, 'Last 52 weeks']];
    const under = W.filter((_, i) => fmW[i] && tgW[i] && tgW[i] < fmW[i]).length;
    $('page').innerHTML = '<h2 class="pt">Cash Flow dashboard</h2><div class="hint">' + (op ? 'Operation ' + esc(op) : 'All my operations') + (hasC ? '' : ' &middot; you have no Daily Collection access, so inflow is not shown') + '</div><div class="filters">' + sel('cfN', '', pOpts, F.n) + '</div>'
      + '<div class="grid"><div class="tile"><b>' + money0(sumA(inW)) + '</b><span>Collected (period)</span></div><div class="tile r"><b>' + money0(sumA(outW)) + '</b><span>Payments (period)</span></div><div class="tile ' + (sumA(inW) - sumA(outW) >= 0 ? 'g' : 'r') + '"><b>' + money0(sumA(inW) - sumA(outW)) + '</b><span>Net cash (period)</span></div>'
      + '<div class="tile a"><b>' + money0(fmW[cur]) + '</b><span>FM requirement this week (collected ' + money0(inW[cur]) + ')</span></div><div class="tile ' + (soon.length ? 'a' : 'g') + '"><b>' + soon.length + ' &middot; ' + money0(sumA(soon.map(c => c.amount))) + '</b><span>Cheques due in 14 days</span></div></div>'
      + '<div class="card" style="margin-bottom:12px"><h3>What the figures say</h3>'
      + (under ? '<div class="ins r">In <b>' + under + '</b> of ' + W.length + ' weeks the collection target was set <b>below</b> the FM requirement, so meeting the target still leaves Finance short.</div>' : '<div class="ins g">No week with a target below the FM requirement (where both are set).</div>')
      + (outW.some((v, i) => v > inW[i]) ? '<div class="ins a">Payments were higher than collections in <b>' + outW.filter((v, i) => v > inW[i]).length + '</b> week(s).</div>' : '')
      + (soon.length ? '<div class="ins a">Next cheque: <b>' + esc(soon[0].party) + '</b> ' + money0(soon[0].amount) + ' on ' + esc(soon[0].cheque_date) + '.</div>' : '') + '</div>'
      + '<div class="grid2"><div class="card"><h3>Collections vs payments by week</h3>' + svgLines(W.map(wkLabel), [{name: 'Collected', v: inW, cls: 's1'}, {name: 'Payments', v: outW, cls: 's2'}, {name: 'FM requirement', v: fmW.map(v => v || null), cls: 's3'}]) + legend([['Collected', 'var(--primary)'], ['Payments', 'var(--accent)'], ['FM requirement', 'var(--ok)']]) + '</div>'
      + '<div class="card"><h3>Gap: collected minus FM requirement</h3>' + svgLines(W.map(wkLabel), [{name: 'Gap', v: gapW, cls: 's1'}]) + '<div class="hint">' + W.map((w, i) => gapW[i] == null ? '' : wkLabel(w) + ': <span class="' + (gapW[i] >= 0 ? 'up' : 'down') + '">' + money0(gapW[i]) + '</span>').filter(Boolean).slice(-8).join(' &middot; ') + '</div></div>'
      + '<div class="card"><h3>Bank OD balance by week</h3>' + svgLines(W.map(wkLabel), [{name: 'OD', v: odW, cls: 's2'}]) + '</div>'
      + '<div class="card"><h3>Payments by category (period)</h3>' + bars(Object.entries(cats).sort((a, b) => b[1] - a[1]), money0) + '</div></div>'
      + '<div class="card" style="margin-top:12px"><h3>Cheques due in the next 14 days</h3>' + (soon.length ? '<table><thead><tr><th>Date</th><th>Party</th><th>Operation</th><th class="n">Amount</th></tr></thead><tbody>' + soon.map(c => '<tr><td>' + esc(c.cheque_date) + '</td><td>' + esc(c.party) + '</td><td>' + esc(c.operation) + '</td><td class="n">' + money(c.amount) + '</td></tr>').join('') + '</tbody></table>' : '<div class="hint">None.</div>') + '</div>';
    $('cfN').onchange = () => { F.n = Number($('cfN').value); fDash(); };
  }
  function fReport() {
    const W = weeksBack(26), ws = F.rwk || W[W.length - 1]; F.rwk = ws; const k = ymd(ws), e = ymd(addD(ws, 6)), hasC = opsFor('collection').length > 0;
    const rs = opsFor('cashflow').filter(o => !op || o.code === op).map(o => { const w = F.week[o.code + '|' + k] || {}, ls = C.lanes.filter(l => l.operation === o.code && l.active), tg = hasC ? wkTgt(ls, ws) : 0, col = hasC ? wkSum(ls, ws) : 0, out = sumA(F.out.filter(x => x.operation === o.code && x.day >= k && x.day <= e).map(x => x.amount)); return [o.code, w.fm_requirement || 0, tg, col, w.fm_requirement ? pct(col, w.fm_requirement) : null, tg ? pct(col, tg) : null, out, col - out, w.od_balance == null ? '' : w.od_balance]; });
    const tot = i => sumA(rs.map(r => Number(r[i]) || 0));
    $('page').innerHTML = '<div class="noprint row2">' + sel('cfRw', '', W.slice().reverse().map(w => [ymd(w), wkLabel(w) + ' (' + fmtD(w) + ' to ' + fmtD(addD(w, 6)) + ')']), k) + '<button class="btn p" id="rPrint">Print / Save as PDF</button><button class="btn" id="cfCsv">Download Excel (CSV)</button></div>'
      + docOpen({title: 'Weekly Cash Report &middot; ' + wkLabel(ws), sub: fmtD(ws) + ' to ' + fmtD(addD(ws, 6)) + ' ' + addD(ws, 6).getFullYear() + ' &middot; ' + scopeTxt() + ' &middot; Iceman IMS', dept: 'Finance',
          ref: 'IMS/ACC/WCR/' + addD(ws, 6).getFullYear() + '-' + wkLabel(ws), period: fmtD(ws) + ' to ' + fmtD(addD(ws, 6)) + ' ' + addD(ws, 6).getFullYear(), scope: scopeTxt(), basis: 'Cash Flow week plan, payments and Daily Collection'})
      + docSec(1, 'Summary') + docSum([['FM requirement', am(tot(1))], ['Collection target', am(tot(2))], ['Collected', am(tot(3))], ['% of requirement', tot(1) ? pct(tot(3), tot(1)) + '%' : '-'], ['Payments', am(tot(6))], ['Net', am(tot(7))], ['Bank OD', am(tot(8))]])
      + docSec(2, 'By operation') + '<table class="adoc-t"><thead><tr><th>Operation</th><th class="n">FM requirement</th><th class="n">Target</th><th class="n">Collected</th><th class="n">% of requirement</th><th class="n">% of target</th><th class="n">Payments</th><th class="n">Net</th><th class="n">Bank OD</th></tr></thead><tbody>'
      + rs.map(r => '<tr><td>' + esc(r[0]) + '</td>' + tdA(r[1]) + tdA(r[2]) + tdA(r[3]) + '<td class="n">' + (r[4] == null ? '' : r[4] + '%') + '</td><td class="n">' + (r[5] == null ? '' : r[5] + '%') + '</td>' + tdA(r[6]) + tdA(r[7]) + '<td class="n">' + (r[8] === '' ? '' : am(r[8])) + '</td></tr>').join('')
      + '<tr class="tot"><td>Total</td>' + tdA(tot(1)) + tdA(tot(2)) + tdA(tot(3)) + '<td class="n">' + (tot(1) ? pct(tot(3), tot(1)) + '%' : '') + '</td><td class="n">' + (tot(2) ? pct(tot(3), tot(2)) + '%' : '') + '</td>' + tdA(tot(6)) + tdA(tot(7)) + tdA(tot(8)) + '</tr></tbody></table>'
      + docNotes(['FM requirement = the cash Finance needs from the operation this week.', 'Net = collected minus payments.', 'Bank OD = overdraft balance entered for the week.'])
      + docSign(SIGN_FIN) + docEnd();
    $('cfRw').onchange = () => { F.rwk = pd($('cfRw').value); fReport(); };
    $('cfCsv').onclick = () => csvDl('Cash ' + wkLabel(ws) + ' ' + k, ['Operation', 'FM requirement', 'Target', 'Collected', '% of requirement', '% of target', 'Payments', 'Net', 'Bank OD'], rs);
  }
  function fCard(m) {
    setTimeout(async () => { try { await fLoad(); const ws = ymd(monday(new Date())), out = sumA(F.out.filter(x => x.day >= ws).map(x => x.amount)), soon = F.chq.filter(c => c.status === 'pending' && c.cheque_date && c.cheque_date <= ymd(addD(new Date(), 7))), el = document.getElementById('card-cashflow');
      if (el) el.innerHTML = '<b>' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div><div style="font-size:20px;font-weight:700;margin-top:6px">' + money0(out) + '</div><div class="hint">paid this week &middot; ' + soon.length + ' cheque(s) due in 7 days</div>'; } catch (e) {} }, 0);
    return '<div class="card mcard" data-mod="cashflow" data-go="items" id="card-cashflow"><b>' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">Loading...</div></div>';
  }

  window.MODULE_PAGES = {
    // v5.7: Full access (Finance Manager / Financial Controller, Admin) opens on the Finance daily entry, today's date; others on the accountants' entry
    // v7.31: items = Daily Collection (entry only), dash = Monthly target by operation, report = Account Report. The old Dashboard (cDash) and
    // Reports (cReport, Finance) pages are no longer reachable (code kept).
    collection: {items: () => run(cLoad, cEntry), dash: () => run(cLoad, cTarget), report: () => run(cLoad, cAccRep), card: cCard}
  };
})();
