// Iceman IMS v10.0 (2026-12-19, Oshan) - Stocks > LOC ERP: All ICE Operation Report = stock value per C40 location (Stock By Location, Qty With Value Wise).
// Data: 99 System/Push-LocStockToIMS.ps1 each morning -> ls_* tables (Supabase/76). Seen by Admin and Stock "Full" of the operation.
// v10.1: column "Stock to keep" = net sales of the last 5 sales days (ls_need, loaded by 99 System/Push-LocSalesToIMS.ps1, Supabase/77).
// v10.2: column "Litres" = qty x the size in the item name (ls_calc_litres, Supabase/78); sizes that are not in the name are in ls_sizes.
// v10.3: Stock to keep also in litres (ls_need.ltr, Supabase/79), under the Rs figure.
// v10.4: columns Difference (litres) = litres - litres to keep, and Days of stock = litres / (5 days' litres / 5); share and change moved under the name and the total.
// v10.5 (2026-12-20): Without OLD Data, Litres and OLD Data columns taken out; at the end Current Stock / Optimal Stock / Difference (Rs and %).
// Optimal Stock = average month of the last 6 months in ls_month_sales / 30 x 5 (Supabase/80). Current Stock = the locations without OLD Data.
// v10.6 (2026-12-20): ice cream operations also in litres under each Rs figure (ls_month_sales.ltr for the Optimal Stock, Supabase/81); Excel has a second table in litres.
// v10.7 (2026-12-20): Excel (with design) = uiXlsx(): the table as on the screen (colours, litres under the Rs, locations as folded rows), figures as numbers and formulas.
// v11.0 (2026-12-20): second page CBL Operations (Colombo / Kandy / Galle, Supabase/84) = the same report; Current Stock there leaves out Short expiry and Expired.
// v11.1 (2026-12-20): Optimal Stock of CBL = 40% of the total sales of the last 2 months (as the PO Approval buffer) = 24 days; ICE stays 6 months' average / 30 x 5.
// v11.4 (2026-12-21): CBL Operations has no Total ERP value any more (column, tile, both Excel files); share and change there = Current Stock. ICE keeps it.
// No company figure is kept in this file. Excel uses ccXlsx() of ims-cash.js.
(function () {
  const css = document.createElement('style');
  css.textContent = `
table.le th,table.le td{font-size:12.5px;padding-left:4px;padding-right:4px}table.le th{font-size:12px}.letiles .tile{padding-left:11px;padding-right:6px}.letiles .tile b{font-size:17px;white-space:nowrap}table.le tr.op td:first-child{white-space:nowrap}table.le td.n,table.le th.n{text-align:right;white-space:nowrap}table.le tr.op{cursor:pointer}table.le tr.op:hover td,table.le tr.lc:hover td{background:var(--ok-soft,#eef6ee)}
table.le tr.sub td{font-weight:700;background:#fff1c2;color:#5a3d00}table.le tr.all td{font-weight:700;background:#1d1f63;color:#fff}
table.le tr.lc{cursor:pointer}table.le tr.lc td{background:#f5f8ff}table.le tr.lc td:first-child{padding-left:26px}table.le .neg{color:var(--danger,#b42318)}table.le tr.all .neg{color:#fff}
.tile b .neg{font-size:inherit;font-weight:inherit;color:var(--danger,#b42318);display:inline}table.le td.ltr{font-weight:700;background:#eaf7f0;color:#12563a}table.le tr.sub td.ltr{background:#fff1c2;color:#5a3d00}table.le tr.all td.ltr{background:#1d1f63;color:#fff}table.le .s2{font-size:11px;font-weight:400;color:var(--muted,#667)}table.le tr.sub .s2{color:#5a3d00}table.le tr.all .s2{color:#fff}table.le .kl{font-size:11.5px;color:#12563a;font-weight:700}table.le tr.sub .kl{color:#5a3d00}table.le tr.all .kl{color:#fff}.letiles .tile b.kt{display:inline;font-size:12px}table.le td.cur{font-weight:700;background:#eaf7f0;color:#12563a}table.le tr.sub td.cur{background:#fff1c2;color:#5a3d00}table.le tr.all td.cur{background:#1d1f63;color:#fff}table.le .s2.neg{color:var(--danger,#b42318)}table.le td.keep{font-weight:700;background:#e8f1ff;color:#173b7a}table.le tr.sub td.keep{background:#fff1c2;color:#5a3d00}table.le tr.all td.keep{background:#1d1f63;color:#fff}table.le td.old{color:var(--muted,#667)}table.le tr.all td.old{color:#fff}table.le .inner{max-height:420px;overflow:auto;border:1px solid var(--line);border-radius:8px}
@media print{@page{size:A4 landscape;margin:9mm}table.le{min-width:0!important}table.le th,table.le td{font-size:9px;padding:3px 3px!important}table.le tr.sub td,table.le tr.all td,table.le thead th{-webkit-print-color-adjust:exact;print-color-adjust:exact}table.le .inner{max-height:none;overflow:visible}}`;
  document.head.appendChild(css);
  const OPS = [['ICE', 'MT', 'MT Colombo'], ['ICE', 'MTK', 'MT Kandy'], ['ICE', 'DEP', 'GT Gothatuwa'], ['ICE', 'KDY', 'GT Kandy'], ['ICE', 'MDW', 'GT Madawala'], ['ICE', 'PLT', 'PLT'], ['TUBE', 'ICE', 'Ice Tube Colombo'], ['TUBE', 'ICEK', 'Ice Tube Kandy & Galle'], ['CBL', 'CBL', 'CBL Colombo'], ['CBL', 'CBK', 'CBL Kandy'], ['CBL', 'CBG', 'CBL Galle']];
  // the two pages; kinds = the 5 figure columns, out = kinds that are not in the Current Stock, ic = how many of the 5 columns are in it
  const VIEWS = {
    ICE: {page: 'items', kinds: ['Main store', 'Lorries / extra', 'Damage', 'Excess', 'Other'], out: ['Old data'], ic: 5, mo: 6, days: 5, opt: s => s / 6 / 30 * 5, optT: '5 days', rule: m => 'average month of net sales (' + m + ', 6 months) / 30 x 5 days', outN: 'OLD Data', title: 'All ICE Operation Report', total: 'All ICE operations', cos: ['CCS', 'DIS'],
      tiles: [['Main store', 'Main stores'], ['Lorries / extra', 'Lorries / extra locations'], ['Damage', 'Damage locations', 'a'], ['Excess', 'Excess locations (net)', 'r']]},
    CBL: {page: 'dash', kinds: ['Main store', 'Lorries / extra', 'Excess / other', 'Short expiry', 'Expired'], out: ['Short expiry', 'Expired', 'Old data'], ic: 3, mo: 2, days: 24, opt: s => s * 0.4, optT: '40% of 2 months\' sales', rule: m => '40% of the total net sales of the last 2 months (' + m + '), the rule of the PO Approval buffer; this is about 24 days of sales', outN: 'Short Expiry and Expired', title: 'CBL Operations Stock Report', total: 'All CBL operations', cos: ['CCS'],
      tiles: [['Main store', 'Main stores'], ['Lorries / extra', 'Lorries / extra locations'], ['Short expiry', 'Short expiry locations', 'a'], ['Expired', 'Expired locations', 'r']]}};
  let V = VIEWS.ICE, KINDS = V.kinds, iceArea = 'ALL';
  const isCbl = () => V === VIEWS.CBL, here = () => mod === 'locerp' && page === V.page, kn = k => k === 'Excess' ? 'Excess (net)' : k, withOut = () => '(with ' + V.outN + ')';
  const AREA = {ICE: 'Ice Cream', TUBE: 'Ice Tube', CBL: 'CBL', NEW: 'Not assigned'};
  const title_ = () => (L.area === 'ICE' ? 'Ice Cream Operations' : L.area === 'TUBE' ? 'Ice Tube Operations' : V.title) + ': LOC ERP stock value', total_ = () => L.area === 'TUBE' ? 'Ice Tube total' : L.area === 'ICE' ? 'Ice Cream total' : V.total;
  const TV = f => isCbl() ? f.cur : f.all, NC = () => isCbl() ? 10 : 11;       // the figure that the share and the change are about; number of columns
  const L = {days: [], day: null, cmp: null, map: {}, by: {}, tot: {}, ms: [], area: 'ALL', open: {}, items: {}};
  const dm = d => String(d).split('-').reverse().join('-');
  const sum_ = (a, f) => a.reduce((s, x) => s + (f ? f(x) : x), 0);
  const m2 = v => Math.abs(v) < 0.005 ? '-' : (v < 0 ? '<span class="neg">(' + money(-v) + ')</span>' : money(v));
  const td = (v, c) => '<td class="n' + (c ? ' ' + c : '') + '">' + m2(v) + '</td>';
  const q_ = v => Number(v).toLocaleString('en-US', {maximumFractionDigits: 2});

  const lt = v => Math.abs(v) < 0.05 ? '-' : (v < 0 ? '<span class="neg">(' : '') + Math.abs(v).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1}) + (v < 0 ? ')</span>' : '');

  async function getDay(d) {
    if (!d || L.by[d]) return;
    const [v, t] = await Promise.all([fetchAll('/rest/v1/ls_loc?select=company,loc,items,qty,val,neg,ltr&day=eq.' + d + '&order=company,loc'), api('/rest/v1/ls_days?select=*&day=eq.' + d)]);
    L.by[d] = v.map(x => Object.assign({}, L.map[x.company + '|' + x.loc] || {area: 'NEW', kind: 'Other'}, x, {qty: +x.qty, val: +x.val, neg: +x.neg, ltr: +(x.ltr || 0)})); L.by[d].forEach(x => { if (x.area === 'CBL' && ['Excess', 'Other', 'Damage'].includes(x.kind)) x.kind = 'Excess / other'; }); L.tot[d] = t;
  }
  function open_(v) { if (V !== VIEWS.ICE && v === 'ICE') L.area = iceArea; if (v === 'CBL') { if (V === VIEWS.ICE) iceArea = L.area; L.area = 'CBL'; } V = VIEWS[v]; KINDS = V.kinds; return show(); }
  async function show(force) {
    $('page').innerHTML = '<div class="hint">Loading...</div>';
    try {
      if (force !== false || !L.days.length) {
        const [ds, mp, ns] = await Promise.all([api('/rest/v1/rpc/ls_dates', {method: 'POST', body: {}}), fetchAll('/rest/v1/ls_locations?select=company,loc,op,area,kind&order=company,loc'), fetchAll('/rest/v1/ls_month_sales?select=op,month,val,ltr&order=month,op')]);
        L.days = ds || []; L.ms = ns; L.map = {}; L.by = {}; L.items = {}; mp.forEach(x => { if (['CBL', 'CBK', 'CBG'].includes(x.op)) x.area = 'CBL'; L.map[x.company + '|' + x.loc] = x; });
      }
      if (!L.days.length) { $('page').innerHTML = '<h2 class="pt">LOC ERP</h2><div class="card">No stock value report is loaded yet.</div>'; return; }
      if (!L.days.includes(L.day)) L.day = L.days[0];
      const i = L.days.indexOf(L.day); L.cmp = L.days[i + 1] || null;
      await Promise.all([getDay(L.day), getDay(L.cmp)]);
    } catch (e) { $('page').innerHTML = '<div class="card err">Could not load the stock value: ' + esc(e.message) + '</div>'; return; }
    if (here()) paint();
  }
  // Optimal Stock: the last 6 (CBL 2) months loaded before the month of the stock date; null = a month is missing for one operation, so no part total is shown as the whole
  const months = () => { const m = [...new Set(L.ms.map(x => x.month))].filter(x => x < String(L.day).slice(0, 7) + '-01').sort().slice(-V.mo); return m.length === V.mo ? m : []; };
  const avg5 = (os, k) => { const m = months(), a = L.ms.filter(x => m.includes(x.month) && os.includes(x.op) && x[k] != null); return os.length && m.length && a.length === V.mo * os.length ? V.opt(sum_(a, x => +x[k])) : null; }, moT = mo => mName(mo[0]) + (V.mo > 2 ? ' to ' : ' + ') + mName(mo[mo.length - 1]);
  const need = os => avg5(os, 'val'), needL = os => avg5(os, 'ltr');
  const iceOnly = os => !!os && os.length > 0 && os.every(o => OPS.some(x => x[0] === 'ICE' && x[1] === o));       // litres are for ice cream only
  const mName = m => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
  const nOps = G => G.filter(g => g.area !== 'NEW').map(g => g.op);
  // one line of figures from a list of locations
  function fig(a) {
    const r = {n: a.length, k: {}, l: {}}; KINDS.forEach(k => { const b = a.filter(x => x.kind === k); r.k[k] = sum_(b, x => x.val); r.l[k] = sum_(b, x => x.ltr); });
    r.old = sum_(a.filter(x => V.out.includes(x.kind)), x => x.val); r.all = sum_(a, x => x.val); r.cur = r.all - r.old; r.neg = sum_(a, x => x.neg); r.lall = sum_(a, x => x.ltr); r.lcur = sum_(a.filter(x => !V.out.includes(x.kind)), x => x.ltr); return r;
  }
  const rowsOf = d => (L.by[d] || []).filter(x => L.area === 'ALL' ? ['ICE', 'TUBE', 'NEW'].includes(x.area) : x.area === L.area || x.area === 'NEW' && !isCbl());
  function groups() {
    const now = rowsOf(L.day), old = L.cmp ? rowsOf(L.cmp) : [];
    const g = OPS.filter(o => L.area === 'ALL' ? o[0] !== 'CBL' : o[0] === L.area).map(o => ({area: o[0], op: o[1], name: o[2], a: now.filter(x => x.area === o[0] && x.op === o[1]), b: old.filter(x => x.area === o[0] && x.op === o[1])}));
    const nw = now.filter(x => x.area === 'NEW'); if (nw.length) g.push({area: 'NEW', op: '?', name: 'Not assigned', a: nw, b: old.filter(x => x.area === 'NEW')});
    return g.filter(x => x.a.length || x.b.length).map(x => Object.assign(x, {f: fig(x.a), p: fig(x.b)}));
  }
  const d1 = v => v.toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const pc = v => v < 0 ? '<span class="neg">(' + d1(-v) + '%)</span>' : d1(v) + '%';
  const kl = v => Math.abs(v) < 0.05 ? '' : '<div class="kl">' + lt(v) + ' L</div>';
  function line(cls, attr, name, f, p, T, os, cur) {                          // cur = the stock of the operations that have an Optimal Stock
    const nd = os ? need(os) : null, c = TV(f) - TV(p), df = nd ? cur - nd : null, dy = nd ? cur / (nd / V.days) : null, ic = iceOnly(os), nl = ic ? needL(os) : null, q = v => ic ? kl(v) : '';
    const chg = L.cmp ? '<div class="s2">' + (Math.abs(c) < 0.005 ? 'no change' : (c > 0 ? '+' : '-') + money(Math.abs(c))) + '</div>' : '';
    return '<tr class="' + cls + '"' + attr + '><td>' + name + (T ? '<div class="s2">' + (TV(f) / T * 100).toFixed(1) + '% of total</div>' : '') + '</td>' + KINDS.map(k => '<td class="n">' + m2(f.k[k]) + q(f.l[k]) + '</td>').join('') + (isCbl() ? '' : '<td class="n"><b>' + m2(f.all) + '</b>' + q(f.lall) + chg + '</td>') + '<td class="n cur">' + m2(f.cur) + q(f.lcur) + (isCbl() ? chg : '') + '</td><td class="n keep">' + (nd == null ? '-' : m2(nd)) + (nl ? kl(nl) : '') + '</td><td class="n"><b>' + (nd ? m2(df) : '-') + '</b>' + (nl ? kl(f.lcur - nl) : '') + '</td><td class="n"><b>' + (nd ? pc(df / nd * 100) : '-') + '</b>' + (nl ? '<div class="kl">' + pc((f.lcur - nl) / nl * 100) + ' L</div>' : '') + (nd ? '<div class="s2' + (dy < V.days ? ' neg' : '') + '">' + d1(dy) + ' days</div>' : '') + '</td></tr>';
  }
  function locRows(g) {
    return g.a.slice().sort((x, y) => KINDS.concat('Old data').indexOf(x.kind) - KINDS.concat('Old data').indexOf(y.kind) || Math.abs(y.val) - Math.abs(x.val)).map(x => {
      const k = x.company + '|' + x.loc, it = L.items[L.day + '|' + k], open = L.open[k];
      if (isCbl()) return '<tr class="lc" data-loc="' + esc(k) + '"><td>' + (open ? '&#9662; ' : '&#9656; ') + esc(x.loc) + ' <span class="hint">' + x.company + '</span></td>' + KINDS.map(q => '<td class="n">' + (q === x.kind ? m2(x.val) : '') + '</td>').join('') + '<td class="n"><b>' + (V.out.includes(x.kind) ? '-' : m2(x.val)) + '</b></td><td colspan="3">' + x.items + ' items, ' + q_(x.qty) + ' qty' + (V.out.includes(x.kind) ? ', not in Current Stock' : '') + (x.neg ? '<br><span class="neg">minus lines in it (' + money(-x.neg) + ')</span>' : '') + '</td></tr>'
        + (open ? '<tr><td colspan="10">' + (it ? itemTable(it) : '<span class="hint">Loading the items...</span>') + '</td></tr>' : '');
      return '<tr class="lc" data-loc="' + esc(k) + '"><td colspan="2">' + (open ? '&#9662; ' : '&#9656; ') + esc(x.loc) + ' <span class="hint">' + x.company + '</span></td><td colspan="2">' + esc(x.kind) + '</td><td class="n">' + x.items + ' items</td><td class="n">' + q_(x.qty) + ' qty</td><td class="n"><b>' + m2(x.val) + '</b>' + (x.area === 'ICE' ? kl(x.ltr) : '') + '</td>' + (V.out.includes(x.kind) ? '<td class="n">-</td>' : '<td class="n">' + m2(x.val) + (x.area === 'ICE' ? kl(x.ltr) : '') + '</td>') + '<td colspan="3">' + (x.neg ? '<span class="neg">minus lines in it (' + money(-x.neg) + ')</span>' : '') + (V.out.includes(x.kind) ? ' not in Current Stock' : '') + '</td></tr>'
        + (open ? '<tr><td colspan="11">' + (it ? itemTable(it) : '<span class="hint">Loading the items...</span>') + '</td></tr>' : '');
    }).join('');
  }
  function itemTable(a) {
    if (!a.length) return '<span class="hint">The item list of this day is no longer kept (40 days).</span>';
    return '<div class="inner"><table class="le"><thead><tr><th>Code</th><th>Item</th><th class="n">Qty</th>' + (isCbl() ? '' : '<th class="n">Litres</th>') + '<th class="n">Unit cost (Rs)</th><th class="n">Value (Rs)</th></tr></thead><tbody>' + a.map(x => '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td class="n">' + (x[2] < 0 ? '<span class="neg">(' + q_(-x[2]) + ')</span>' : q_(x[2])) + '</td>' + (isCbl() ? '' : '<td class="n">' + (x[4] == null ? '-' : lt(x[4])) + '</td>') + '<td class="n">' + (x[2] ? money(x[3] / x[2]) : '-') + '</td>' + td(x[3]) + '</tr>').join('')
      + '<tr class="sub"><td colspan="3">' + a.length + ' items</td>' + (isCbl() ? '' : '<td class="n">' + lt(sum_(a, x => x[4] || 0)) + '</td>') + '<td></td>' + td(sum_(a, x => x[3])) + '</tr></tbody></table></div>';
  }
  function paint() {
    const G = groups(), all = fig(G.flatMap(g => g.a)), pAll = fig(G.flatMap(g => g.b)), t = L.tot[L.day] || [], every = L.by[L.day] || [], miss = V.cos.filter(c => !every.some(x => x.company === c));
    const tile = (v, s, c) => '<div class="tile' + (c ? ' ' + c : '') + '"><b>' + m2(v) + '</b><span>' + s + '</span></div>';
    let body = '';
    ['ICE', 'TUBE', 'CBL', 'NEW'].forEach(ar => { const a = G.filter(g => g.area === ar); if (!a.length) return;
      a.forEach(g => { const o = L.open['op|' + g.op]; body += line('op', ' data-op="' + g.op + '"', (o ? '&#9662; ' : '&#9656; ') + '<b>' + esc(g.name) + '</b> <span class="hint">' + g.f.n + ' loc.</span>', g.f, g.p, TV(all), ar === 'NEW' ? null : [g.op], g.f.cur) + (o ? locRows(g) : ''); });
      if (L.area === 'ALL' && ar !== 'NEW' && a.length > 1) body += line('sub', '', AREA[ar] + ' total', fig(a.flatMap(g => g.a)), fig(a.flatMap(g => g.b)), TV(all), nOps(a), sum_(a, g => g.f.cur)); });
    body += line('all', '', total_(), all, pAll, TV(all), nOps(G), all.cur);
    const nd = need(nOps(G)), mo = months(), nl = iceOnly(nOps(G)) ? needL(nOps(G)) : null, tl = v => nl ? ': <b class="kt">' + lt(v) + ' L</b>' : '';
    // the two C40 reports in full, so the ICE figure can be traced to them (only for a user who sees every location)
    const rec = t.length ? '<div class="card" style="margin-top:12px"><h3>Check with the C40 report</h3><div class="wrap" style="box-shadow:none"><table class="le"><thead><tr><th>Company</th><th class="n">Ice Cream</th><th class="n">Ice Tube</th><th class="n">CBL</th><th class="n">Not assigned</th><th class="n">Other operations (Ambewela, YARA, ...)</th><th class="n">C40 report total</th><th class="n">Difference</th></tr></thead><tbody>'
      + t.slice().sort((a, b) => a.company < b.company ? -1 : 1).map(x => { const s = ar => sum_(every.filter(y => y.company === x.company && y.area === ar), y => y.val), c = [s('ICE'), s('TUBE'), s('CBL'), s('NEW'), s('OTHER')]; return '<tr><td><b>' + (x.company === 'CCS' ? 'Cold Chain Services (CCS)' : 'Distributors (DIS)') + '</b></td>' + c.map(v => td(v)).join('') + '<td class="n"><b>' + m2(+x.val) + '</b></td>' + td(sum_(c) - x.val) + '</tr>'; }).join('') + '</tbody></table></div>'
      + '<div class="hint">' + t.map(x => x.company + ': ' + (x.date_in_file ? 'date taken from the report' : 'the report has no date inside, the date of the saved file is used')).join(' &middot; ') + '</div></div>' : '';
    $('page').innerHTML = '<div class="noprint row2"><select id="leDay" aria-label="Date">' + L.days.map(d => '<option value="' + d + '"' + (d === L.day ? ' selected' : '') + '>' + dm(d) + '</option>').join('') + '</select>'
      + (isCbl() ? [] : [['ALL', 'All ICE'], ['ICE', 'Ice Cream'], ['TUBE', 'Ice Tube']]).map(a => '<button class="btn' + (L.area === a[0] ? ' p' : '') + '" data-area="' + a[0] + '" aria-pressed="' + (L.area === a[0]) + '">' + a[1] + '</button>').join('')
      + '<button class="btn" id="leOpen">Open all locations</button><button class="btn" id="leShut">Close all</button><button class="btn p" id="rPrint">Print / Save as PDF</button><button class="btn" id="leU">&#11015; Excel (with design)</button><button class="btn" id="leX">&#11015; Excel (data)</button></div>'
      + '<h2 class="pt">' + title_() + '</h2><div class="hint">C40 stock as at <b>' + dm(L.day) + '</b> &middot; value in Rs at C40 average cost' + (L.cmp ? ' &middot; small figure under the ' + (isCbl() ? 'Current Stock' : 'total') + ' = change against ' + dm(L.cmp) : '') + '</div>'
      + (miss.length ? '<div class="card err">No ' + miss.join(' and ') + ' stock value for this date, or no access to it.</div>' : '')
      + '<div class="grid letiles" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">' + tile(all.cur, 'Current Stock (without ' + V.outN + ')' + tl(all.lcur)) + (nd ? tile(nd, 'Optimal Stock (' + V.optT + ')' + tl(nl)) + '<div class="tile' + (all.cur < nd ? ' r' : '') + '"><b>' + m2(all.cur - nd) + '</b><span>Difference: <b class="kt">' + pc((all.cur - nd) / nd * 100) + '</b>' + tl(all.lcur - nl) + '</span></div>' : '') + (isCbl() ? '' : tile(all.all, 'Total ERP value ' + withOut())) + V.tiles.map(x => tile(all.k[x[0]], x[1], x[2] === 'a' && all.k[x[0]] || x[2] === 'r' && (isCbl() ? all.k[x[0]] : all.k[x[0]] < 0) ? x[2] : '')).join('') + '</div>'
      + '<div class="wrap"><table class="le" style="min-width:1080px"><thead><tr><th>Operation / location</th>' + KINDS.map(k => '<th class="n">' + kn(k) + '</th>').join('') + (isCbl() ? '' : '<th class="n">Total ERP value<br>' + withOut() + '</th>') + '<th class="n">Current<br>Stock</th><th class="n">Optimal<br>Stock</th><th class="n">Difference<br>(Rs)</th><th class="n">Difference<br>(%)</th></tr></thead><tbody>' + body + '</tbody></table></div>'
      + '<div class="hint noprint">Click an operation to see its locations, then a location to see its items.</div>' + rec
      + '<div class="hint" style="margin-top:8px">' + (mo.length ? '<b>Optimal Stock</b> = ' + V.rule(moT(mo)) + '. ' : 'Optimal Stock: the sales of the last ' + V.mo + ' months are not loaded. ') + (isCbl() ? '<b>Current Stock</b> = Main store + Lorries + Excess / other: the stock that can be sold, as in PO Approval; the Short Expiry and Expired locations are shown in their own columns and are not in it. ' : '<b>Current Stock</b> = Main store + Lorries + Damage + Excess + Other; the OLD Data locations are only in the Total ERP value. ') + '<b>Difference</b> = Current - Optimal; brackets = less than the Optimal Stock. % = Difference / Optimal. Days = how long the Current Stock lasts at the average sales; under ' + V.days + ' is red. The stock is at cost and the sales are at selling price, so the true cover is a little longer than shown.</div>' + (isCbl() ? '<div class="hint" style="margin-top:4px">Minus figures are in brackets. Excess / other = Excess CBL Colombo and Direct Delivery-CBL. These are C40 (book) figures, not a physical count.</div>' : '<div class="hint" style="margin-top:4px"><b>Litres (L)</b>, ice cream operations only: stock = qty x the size in the item name; Optimal Stock = the same 6 months in litres / 30 x 5. A few multi packs and pops have no size in C40, so their stock is not in the litres (it is in the Rs). Ice tube and other items have no litres.</div><div class="hint" style="margin-top:4px">Minus figures are in brackets. Other = Vendor Machine - ICEMAN (counted under MT Colombo). Ice Tube Colombo sales include Ceylon Cold Stores. These are C40 (book) figures, not a physical count.</div>');
    const p = $('page');
    $('leDay').onchange = e => { L.day = e.target.value; show(false); };
    p.querySelectorAll('[data-area]').forEach(b => b.onclick = () => { L.area = b.dataset.area; paint(); });
    $('leOpen').onclick = () => { G.forEach(g => { L.open['op|' + g.op] = true; }); paint(); };
    $('leShut').onclick = () => { L.open = {}; paint(); };
    $('leX').onclick = () => xlsx(G, all); $('leU').onclick = () => uiXlsx(G, all);
    p.querySelectorAll('[data-op]').forEach(r => r.onclick = () => { const k = 'op|' + r.dataset.op; L.open[k] = !L.open[k]; paint(); });
    p.querySelectorAll('[data-loc]').forEach(r => r.onclick = () => openLoc(r.dataset.loc));
  }
  async function openLoc(k) {
    L.open[k] = !L.open[k]; paint(); const key = L.day + '|' + k; if (!L.open[k] || L.items[key]) return;
    const i = k.indexOf('|');
    try { const r = await api('/rest/v1/ls_items?select=lines&day=eq.' + L.day + '&company=eq.' + k.slice(0, i) + '&loc=eq.' + encodeURIComponent(k.slice(i + 1))); L.items[key] = r.length ? r[0].lines.slice().sort((a, b) => b[3] - a[3]) : []; }
    catch (e) { L.open[k] = false; alert('Could not load the items: ' + e.message); }
    if (here()) paint();
  }
  // Excel: 1. operations (totals as formulas over the locations below), 2. every location
  function xlsx(G, all) {
    if (!window.ccXlsx) { alert('Excel is not ready. Reload the page and try again.'); return; }
    const X = [], T = (t, s) => ({t, s}), cb = isCbl(), cu = cb ? 'G' : 'H', op_ = cb ? 'H' : 'I', di = cb ? 'I' : 'J', hd = ['Operation', ...KINDS.map(kn), ...(cb ? [] : ['Total ERP value ' + withOut()]), 'Current Stock', 'Optimal Stock', 'Difference (Rs)', 'Difference (%)', 'Days of stock', 'Share'], mo = months(), cols = KINDS.concat('Old data'), cE = 'BCDEF'[V.ic - 1];
    const locs = G.flatMap(g => g.a.slice().sort((x, y) => cols.indexOf(x.kind) - cols.indexOf(y.kind) || y.val - x.val).map(x => Object.assign({on: g.name}, x)));
    const IC = G.filter(g => iceOnly([g.op]) && needL([g.op]) != null), top = 4, totR = top + G.length + 1, lt0 = totR + 3, ltT = lt0 + IC.length + 1, first = (IC.length ? ltT : totR) + 4, last = first + locs.length - 1;
    X.push([T(V.title + ': LOC ERP stock value', 1)], [T('C40 stock as at ' + dm(L.day) + ', value in Rs at C40 average cost. ' + (L.area === 'ALL' ? 'Ice Cream + Ice Tube' : isCbl() ? 'CBL Colombo, Kandy and Galle' : AREA[L.area]) + '. Iceman IMS', 2)], [T((mo.length ? 'Optimal Stock = ' + V.rule(moT(mo)) + ', at selling price. ' : '') + 'Current Stock = without the ' + V.outN + ' locations', 2)], hd.map(h => T(h, 3)));
    G.forEach((g, i) => { const r = top + 1 + i, sf = k => 'SUMIFS($G$' + first + ':$G$' + last + ',$A$' + first + ':$A$' + last + ',$A' + r + ',$D$' + first + ':$D$' + last + ',"' + k + '")';
      const nd = g.area === 'NEW' ? null : need([g.op]);
      X.push([T(g.name, 4), ...KINDS.map(k => ({f: sf(k), v: g.f.k[k], s: 5})), ...(cb ? [] : [{f: 'H' + r + '+' + sf('Old data'), v: g.f.all, s: 5}]), {f: 'SUM(B' + r + ':' + cE + r + ')', v: g.f.cur, s: 5}, ...(nd ? [{v: nd, s: 5}, {f: cu + r + '-' + op_ + r, v: g.f.cur - nd, s: 5}, {f: di + r + '/' + op_ + r, v: (g.f.cur - nd) / nd, s: 12}, {f: cu + r + '/(' + op_ + r + '/' + V.days + ')', v: g.f.cur / (nd / V.days), s: 5}] : [T('not loaded', 4), T('-', 4), T('-', 4), T('-', 4)]), {f: 'G' + r + '/G$' + totR, v: TV(g.f) / TV(all), s: 12}]); });
    const tn = need(nOps(G)), R = totR, sm = (c, v) => ({f: 'SUM(' + c + (top + 1) + ':' + c + (R - 1) + ')', v, s: 11});
    X.push([T(V.total, 10), ...KINDS.map((k, i) => sm('BCDEF'[i], all.k[k])), ...(cb ? [] : [sm('G', all.all)]), sm(cu, all.cur), ...(tn ? [sm(op_, tn), {f: cu + R + '-' + op_ + R, v: all.cur - tn, s: 11}, {f: di + R + '/' + op_ + R, v: (all.cur - tn) / tn, s: 15}, {f: cu + R + '/(' + op_ + R + '/' + V.days + ')', v: all.cur / (tn / V.days), s: 11}] : [T('not loaded', 10), T('-', 10), T('-', 10), T('-', 10)]), {f: 'G' + R + '/G$' + R, v: 1, s: 15}]);
    X[X.length - 1][0] = T(total_(), 10);
    if (IC.length) {
      X.push([], [T('Ice Cream operations in litres (stock = qty x the size in the item name; multi packs without a size are left out)', 16)], ['Operation', ...KINDS.map(k => k === 'Excess' ? 'Excess (net)' : k), 'Total with OLD Data (L)', 'Current Stock (L)', 'Optimal Stock (L)', 'Difference (L)', 'Difference (%)', 'Days of stock'].map(h => T(h, 3)));
      IC.forEach((g, i) => { const r = lt0 + 1 + i, n = needL([g.op]), sl = k => 'SUMIFS($I$' + first + ':$I$' + last + ',$A$' + first + ':$A$' + last + ',$A' + r + ',$D$' + first + ':$D$' + last + ',"' + k + '")';
        X.push([T(g.name, 4), ...KINDS.map(k => ({f: sl(k), v: g.f.l[k], s: 5})), {f: 'H' + r + '+' + sl('Old data'), v: g.f.lall, s: 5}, {f: 'SUM(B' + r + ':F' + r + ')', v: g.f.lcur, s: 5}, {v: n, s: 5}, {f: 'H' + r + '-I' + r, v: g.f.lcur - n, s: 5}, {f: 'J' + r + '/I' + r, v: (g.f.lcur - n) / n, s: 12}, {f: 'H' + r + '/(I' + r + '/5)', v: g.f.lcur / (n / 5), s: 5}]); });
      const Q = ltT, a = fig(IC.flatMap(g => g.a)), n = needL(IC.map(g => g.op)), sq = (c, v) => ({f: 'SUM(' + c + (lt0 + 1) + ':' + c + (Q - 1) + ')', v, s: 11});
      X.push([T('Ice Cream total', 10), ...KINDS.map((k, i) => sq('BCDEF'[i], a.l[k])), sq('G', a.lall), sq('H', a.lcur), sq('I', n), {f: 'H' + Q + '-I' + Q, v: a.lcur - n, s: 11}, {f: 'J' + Q + '/I' + Q, v: (a.lcur - n) / n, s: 15}, {f: 'H' + Q + '/(I' + Q + '/5)', v: a.lcur / (n / 5), s: 11}]);
    }
    X.push([], [T('Every location', 16)], ['Operation', 'C40 location', 'Company', 'Type', 'Items', 'Qty', 'Value (Rs)', 'Minus lines in it (Rs)', ...(isCbl() ? [] : ['Litres'])].map(h => T(h, 3)));
    locs.forEach((x, i) => { const z = i % 2; X.push([T(x.on, z ? 6 : 4), T(x.loc, z ? 6 : 4), T(x.company, z ? 6 : 4), T(x.kind, z ? 6 : 4), ...[x.items, x.qty, x.val, x.neg, ...(isCbl() ? [] : [x.ltr])].map(v => ({v, s: z ? 7 : 5}))]); });
    X.push([T('Total', 10), T('', 10), T('', 10), T('', 10), ...['E', 'F', 'G', 'H', ...(isCbl() ? [] : ['I'])].map((c, i) => ({f: 'SUM(' + c + first + ':' + c + last + ')', v: sum_(locs, x => [x.items, x.qty, x.val, x.neg, x.ltr][i]), s: 11}))]);
    return window.ccXlsx('LOC ERP ' + (isCbl() ? 'CBL' : 'All ICE') + ' ' + L.day + '.xlsx', 'LOC ERP ' + dm(L.day), X, [], [26, 28, 17, 17, 15, 15, 20, 22, 18, 18, 14, 14, 10], 4);
  }
  const card = m => '<div class="card mcard" data-mod="locerp" data-go="items"><b>Stocks &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div></div>';
  // Excel with the screen's design. One operation = a Rs row, a litres row (ice cream) and a small grey row; its locations are folded under it (press +).
  function uiXlsx(G, all) {
    if (!window.ccZip) { alert('Excel is not ready. Reload the page and try again.'); return; }
    const xe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), C = 'ABCDEFGHIJK', K = KINDS.length, cb = isCbl(), iC = cb ? 6 : 7, iO = iC + 1, iD = iC + 2, iP = iC + 3, N = NC(), LC = C[N - 1];   // iC.. = Current, Optimal, Difference, %
    const RS = '#,##0.00;(#,##0.00);"-"', LT = '#,##0.0" L";(#,##0.0)" L";""', PC = '0.0%;(0.0%)', PL = '0.0%" L";(0.0%)" L"', SH = '0.0%" of total"', DY = '0.0" days"', CH = '+#,##0.00;-#,##0.00;"no change"';
    const fonts = [], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], bords = ['<border><left/><right/><top/><bottom/><diagonal/></border>'], fmts = [], xfs = [], memo = {};
    const add = (a, x) => { let i = a.indexOf(x); if (i < 0) i = a.push(x) - 1; return i; };
    const st = o => { const key = JSON.stringify(o); if (key in memo) return memo[key];
      const fo = add(fonts, '<font>' + (o.b ? '<b/>' : '') + '<sz val="' + (o.z || 10) + '"/><color rgb="FF' + (o.c || '0F1B2D') + '"/><name val="Segoe UI"/></font>');
      const fi = o.g ? add(fills, '<fill><patternFill patternType="solid"><fgColor rgb="FF' + o.g + '"/><bgColor indexed="64"/></patternFill></fill>') : 0;
      const bo = o.bl || o.bb ? add(bords, '<border>' + (o.bl ? '<left style="thick"><color rgb="FF' + o.bl + '"/></left>' : '<left/>') + '<right/><top/>' + (o.bb ? '<bottom style="thin"><color rgb="FF' + o.bb + '"/></bottom>' : '<bottom/>') + '<diagonal/></border>') : 0;
      const nf = o.f ? 164 + add(fmts, o.f) : 0;
      return memo[key] = add(xfs, '<xf numFmtId="' + nf + '" fontId="' + fo + '" fillId="' + fi + '" borderId="' + bo + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="' + (o.h || 'right') + '" vertical="' + (o.v || 'center') + '"' + (o.w ? ' wrapText="1"' : '') + (o.n ? ' indent="' + o.n + '"' : '') + '/></xf>'); };
    st({h: 'left'});
    const R = [], merges = [], put = (r, c, x) => { (R[r] = R[r] || {c: []}).c[c] = x; return R[r]; };
    const red = (v, c) => v < -0.004 ? 'B42318' : c;
    // rows are laid out first, so a formula can point down to the locations and to the total
    const H = 7, plan = []; let r = H + 1;
    const block = (o) => { o.r = r; o.ic = iceOnly(o.os) && needL(o.os) != null; o.nd = o.os && o.os.length ? need(o.os) : null; o.n = o.ic ? 3 : 2; r += o.n; plan.push(o); return o; };
    ['ICE', 'TUBE', 'CBL', 'NEW'].forEach(ar => { const a = G.filter(g => g.area === ar); if (!a.length) return; const ops = [];
      a.forEach(g => { const o = block({cls: 'op', name: g.name, sub: g.f.n + ' loc.', f: g.f, p: g.p, os: ar === 'NEW' ? null : [g.op], open: !!L.open['op|' + g.op]}); ops.push(o); const cols = KINDS.concat('Old data');
        o.locs = g.a.slice().sort((x, y) => cols.indexOf(x.kind) - cols.indexOf(y.kind) || Math.abs(y.val) - Math.abs(x.val)).map(x => { const q = {x, r}; r += o.ic ? 2 : 1; return q; }); });
      if (L.area === 'ALL' && ar !== 'NEW' && a.length > 1) block({cls: 'sub', name: AREA[ar] + ' total', f: fig(a.flatMap(g => g.a)), p: fig(a.flatMap(g => g.b)), os: nOps(a), of: ops}); });
    const opsAll = plan.filter(o => o.cls === 'op'), tot = block({cls: 'all', name: total_(), f: all, p: fig(G.flatMap(g => g.b)), os: nOps(G), of: opsAll}), T = tot.r;
    const paintRow = o => {
      const d = {op: {c: '0F1B2D', l: '12563A', s: '64748B'}, sub: {g: 'FFF1C2', c: '5A3D00', l: '5A3D00', s: '5A3D00'}, all: {g: '1D1F63', c: 'FFFFFF', l: 'FFFFFF', s: 'FFFFFF'}}[o.cls], op = o.cls === 'op', big = !op, line = op ? 'E2E8F0' : o.cls === 'sub' ? 'E0B84A' : '1D1F63', a = o.r, z = a + o.n - 1;
      const bg = i => op && i === iC ? 'EAF7F0' : op && i === iO ? 'E8F1FF' : d.g, fg = i => op && i === iC ? '12563A' : op && i === iO ? '173B7A' : d.c;
      const S = (row, i, v, f, x) => st(Object.assign({f, g: bg(i), c: d.g === '1D1F63' ? 'FFFFFF' : red(v, fg(i)), bb: row === z ? line : undefined}, x));
      for (let q = a; q <= z; q++) for (let i = 0; i < N; i++) put(q, i, {s: S(q, i, 0)});
      put(a, 0, {t: o.name + (o.sub ? '  (' + o.sub + ')' : ''), s: S(a, 0, 0, undefined, {b: 1, h: 'left'})});
      put(a + 1, 0, {f: 'G' + a + '/G$' + T, v: TV(o.f) / TV(all), s: S(a + 1, 0, 0, SH, {z: 8, h: 'left', c: d.s})});
      const down = (i, ltr) => { const c = C[i], q = op ? o.locs.filter(l => i === K + 1 || l.x.kind === KINDS[i - 1]).map(l => c + (l.r + (ltr ? 1 : 0))) : o.of.filter(x => !ltr || x.ic).map(x => c + (x.r + (ltr ? 1 : 0))); return q.length ? 'SUM(' + q.join(',') + ')' : null; };
      const cell = (row, i, f, v, fm, x) => put(row, i, Object.assign(f ? {f} : {}, {v, s: S(row, i, v, fm, x)}));
      KINDS.forEach((k, i) => { cell(a, i + 1, down(i + 1), o.f.k[k], RS, {b: big || undefined}); if (o.ic) cell(a + 1, i + 1, down(i + 1, 1), o.f.l[k], LT, {z: 9, b: 1, c: big ? d.l : red(o.f.l[k], d.l)}); });
      const lt2 = (i, f, v) => cell(a + 1, i, f, v, LT, {z: 9, b: 1, c: big ? d.l : red(v, i === 8 ? '173B7A' : d.l)}), row = n => c => c + (a + n);
      const x0 = row(0), x1 = row(1);
      if (!cb) cell(a, 6, down(6), o.f.all, RS, {b: 1}); cell(a, iC, 'SUM(' + x0('B') + ':' + x0('BCDEF'[V.ic - 1]) + ')', o.f.cur, RS, {b: 1});
      if (o.ic) { lt2(6, down(6, 1), o.f.lall); lt2(7, 'SUM(' + x1('B') + ':' + x1('F') + ')', o.f.lcur); }
      if (L.cmp) { const c = TV(o.f) - TV(o.p); cell(z, 6, null, Math.abs(c) < 0.005 ? 0 : c, CH, {z: 8, c: d.s}); if (!o.ic) R[z].c[6].s = S(z, 6, 0, CH, {z: 8, c: d.s}); }
      if (o.nd) {
        const n = o.nd, df = o.f.cur - n, up = i => 'SUM(' + o.of.filter(x => x.nd).map(x => C[i] + x.r).join(',') + ')';
        cell(a, iO, op ? null : up(iO), n, RS, {b: 1}); cell(a, iD, x0(C[iC]) + '-' + x0(C[iO]), df, RS, {b: 1}); cell(a, iP, x0(C[iD]) + '/' + x0(C[iO]), df / n, PC, {b: 1});
        if (o.ic) { const m = needL(o.os), dl = o.f.lcur - m; lt2(8, op ? null : 'SUM(' + o.of.filter(x => x.ic).map(x => 'I' + (x.r + 1)).join(',') + ')', m); lt2(9, x1('H') + '-' + x1('I'), dl); cell(a + 1, 10, x1('J') + '/' + x1('I'), dl / m, PL, {z: 9, b: 1, c: big ? d.l : red(dl, d.l)}); }
        const dy = o.f.cur / (n / V.days); cell(z, iP, x0(C[iC]) + '/(' + x0(C[iO]) + '/' + V.days + ')', dy, DY, {z: 8, c: op && dy < V.days ? 'B42318' : d.s});
      } else [iO, iD, iP].forEach(i => put(a, i, {t: '-', s: S(a, i, 0)}));
      for (let q = a; q <= z; q++) R[q].ht = q === a ? 18 : q === z ? 14 : 14.5;
      if (!op) return;
      if (o.locs.length) R[z].col = !o.open;
      o.locs.forEach(({x, r: q}) => { const end = o.ic ? q + 1 : q, old = V.out.includes(x.kind), Z = (w, v, f, y) => st(Object.assign({f, g: 'F5F8FF', z: 9, c: red(v, '334155'), bb: w === end ? 'E2E8F0' : undefined}, y));
        for (let w = q; w <= end; w++) { for (let i = 0; i < N; i++) put(w, i, {s: Z(w, 0)}); R[w].lvl = 1; R[w].hid = !o.open; R[w].ht = 14; }
        put(q, 0, {t: x.loc + '  ' + x.company, s: Z(q, 0, undefined, {h: 'left', n: 2})}); const ki = KINDS.indexOf(x.kind) + 1;
        (cb ? [ki] : ki < 1 ? [6] : [ki, 6]).filter(i => i > 0).forEach(i => { put(q, i, {v: x.val, s: Z(q, x.val, RS, {b: i === 6 ? 1 : undefined})}); if (o.ic) put(q + 1, i, {v: x.ltr, s: Z(q + 1, x.ltr, LT, {z: 8, b: 1, c: red(x.ltr, '12563A')})}); });
        if (!old) { put(q, iC, {f: C[ki] + q, v: x.val, s: Z(q, x.val, RS)}); if (o.ic) put(q + 1, 7, {f: C[ki] + (q + 1), v: x.ltr, s: Z(q + 1, x.ltr, LT, {z: 8, b: 1, c: red(x.ltr, '12563A')})}); }
        put(q, iO, {t: x.items + ' items, ' + q_(x.qty) + ' qty' + (old ? ', not in Current Stock' : '') + (x.neg ? ', minus lines (' + money(-x.neg) + ')' : ''), s: Z(q, 0, undefined, {h: 'left', z: 8, c: '64748B'})}); merges.push(C[iO] + q + ':' + LC + q); });
    };
    plan.forEach(paintRow);
    // title, tiles, heading
    const nm = title_(), mo = months();
    put(1, 0, {t: nm, s: st({b: 1, z: 15, c: '1D1F63', h: 'left'})}); R[1].ht = 24; merges.push('A1:' + LC + '1');
    put(2, 0, {t: 'C40 stock as at ' + dm(L.day) + ', value in Rs at C40 average cost' + (L.cmp ? '. Small figure under the ' + (cb ? 'Current Stock' : 'total') + ' = change against ' + dm(L.cmp) : '') + '. Iceman IMS', s: st({z: 9, c: '64748B', h: 'left'})}); merges.push('A2:' + LC + '2');
    const li = v => tot.ic ? ': ' + (v < 0 ? '(' : '') + d1(Math.abs(v)) + (v < 0 ? ')' : '') + '\u00a0L' : '', nL = tot.ic ? needL(tot.os) : 0, nd = tot.nd;
    [[0, 0, C[iC], all.cur, 'Current Stock (without ' + V.outN + ')' + li(all.lcur)], [1, 1, C[iO], nd, 'Optimal Stock (' + V.optT + ')' + li(nL)], [2, 2, C[iD], nd ? all.cur - nd : null, 'Difference' + (nd ? ' ' + d1((all.cur - nd) / nd * 100) + '%' : '') + li(all.lcur - nL)], ...(cb ? [] : [[3, 4, 'G', all.all, 'Total ERP value ' + withOut()]]), ...V.tiles.map((x, i) => (cb ? [[3, 4], [5, 6], [7, 7], [8, 9]] : [[5, 6], [7, 7], [8, 8], [9, 10]])[i].concat(C[KINDS.indexOf(x[0]) + 1], all.k[x[0]], x[1], x[2]))].forEach(([a, b, c, v, s, w]) => {
      const bl = w === 'a' ? 'E8590C' : w === 'r' && (isCbl() ? v : v < 0) ? 'B42318' : '2E3192';
      for (let i = a; i <= b; i++) { put(4, i, {s: st({g: 'F3F5F9', bl: i === a ? bl : undefined})}); put(5, i, {s: st({g: 'F3F5F9', bl: i === a ? bl : undefined})}); }
      put(4, a, v == null ? {t: '-', s: st({g: 'F3F5F9', bl, b: 1, z: 12, h: 'left', n: 1})} : {f: c + T, v, s: st({g: 'F3F5F9', bl, b: 1, z: 12, h: 'left', n: 1, f: RS, c: red(v, '0F1B2D')})});
      put(5, a, {t: s, s: st({g: 'F3F5F9', bl, z: 8, h: 'left', n: 1, w: 1, v: 'top', c: '64748B'})}); if (b > a) merges.push(C[a] + '4:' + C[b] + '4', C[a] + '5:' + C[b] + '5'); });
    R[4].ht = 24; R[5].ht = 27; R[3] = {c: [], ht: 6}; R[6] = {c: [], ht: 8};
    ['Operation / location', ...KINDS.map(kn), ...(cb ? [] : ['Total ERP value ' + withOut()]), 'Current Stock', 'Optimal Stock', 'Difference (Rs)', 'Difference (%)'].forEach((h, i) => put(H, i, {t: h, s: st({b: 1, c: 'FFFFFF', g: '1D1F63', h: i ? 'right' : 'left', w: 1})})); R[H].ht = 32;
    const last = T + tot.n - 1;
    [(mo.length ? 'Optimal Stock = ' + V.rule(moT(mo)) + '. ' : '') + (isCbl() ? 'Current Stock = Main store + Lorries + Excess / other, the stock that can be sold; the Short Expiry and Expired locations are in their own columns and are not in it.' : 'Current Stock = Main store + Lorries + Damage + Excess + Other; the OLD Data locations are only in the Total ERP value.') + ' Difference = Current - Optimal; brackets = less than the Optimal Stock. Days = how long the Current Stock lasts at the average sales (worked out from the Rs). The stock is at cost and the sales are at selling price.',
      (isCbl() ? '' : 'Litres (L) are for ice cream operations only: stock = qty x the size in the item name; a few multi packs and pops have no size in C40, so they are not in the litres. ') + 'Press + on the left to open the locations of an operation. These are C40 (book) figures, not a physical count.'].forEach((t, i) => { const q = last + 2 + i; put(q, 0, {t, s: st({z: 8, c: '64748B', h: 'left', w: 1, v: 'top'})}).ht = i ? 26 : 38; merges.push('A' + q + ':' + LC + q); });
    const rows = R.map((w, q) => !w ? '' : '<row r="' + q + '"' + (w.ht ? ' ht="' + w.ht + '" customHeight="1"' : '') + (w.lvl ? ' outlineLevel="1"' : '') + (w.hid ? ' hidden="1"' : '') + (w.col ? ' collapsed="1"' : '') + '>' + w.c.map((c, i) => { if (!c) return ''; const h = '<c r="' + C[i] + q + '" s="' + c.s + '"', num = typeof c.v === 'number' && isFinite(c.v);
      return c.f ? h + '><f>' + xe(c.f) + '</f>' + (num ? '<v>' + c.v + '</v>' : '') + '</c>' : num ? h + '><v>' + c.v + '</v></c>' : c.t != null ? h + ' t="inlineStr"><is><t xml:space="preserve">' + xe(c.t) + '</t></is></c>' : h + '/>'; }).join('') + '</row>').join('');
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/', NS = 'xmlns="' + M + 'spreadsheetml/2006/main"', OD = M + 'officeDocument/2006/relationships', sh = 'LOC ERP ' + dm(L.day), ct = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', el = (n, a) => '<' + n + ' count="' + a.length + '">' + a.join('') + '</' + n + '>';
    const z = window.ccZip([
      ['[Content_Types].xml', X + '<Types xmlns="' + M + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + ct + 'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="' + ct + 'worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="' + ct + 'styles+xml"/></Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="' + M + 'package/2006/relationships"><Relationship Id="rId1" Type="' + OD + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', X + '<workbook ' + NS + ' xmlns:r="' + OD + '"><sheets><sheet name="' + xe(sh) + '" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">\'' + xe(sh) + '\'!$' + H + ':$' + H + '</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>'],
      ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="' + M + 'package/2006/relationships"><Relationship Id="rId1" Type="' + OD + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + OD + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', X + '<styleSheet ' + NS + '>' + el('numFmts', fmts.map((f, i) => '<numFmt numFmtId="' + (164 + i) + '" formatCode="' + xe(f) + '"/>')) + el('fonts', fonts) + el('fills', fills) + el('borders', bords) + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' + el('cellXfs', xfs) + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
      ['xl/worksheets/sheet1.xml', X + '<worksheet ' + NS + '><sheetPr><outlinePr summaryBelow="0"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="' + H + '" topLeftCell="A' + (H + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15" outlineLevelRow="1"/><cols>' + (isCbl() ? [32, 21, 23, 15, 16, 15, 21, 21, 19, 13] : [32, 19, 18, 14, 16, 13, 21, 19, 19, 18, 13]).map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols><sheetData>' + rows + '</sheetData>' + el('mergeCells', merges.map(m => '<mergeCell ref="' + m + '"/>')) + '<pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;8' + xe(sh) + ' - Page &amp;P of &amp;N</oddFooter></headerFooter></worksheet>']]);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([z], {type: ct + 'sheet'})); a.download = 'LOC ERP ' + (L.area === 'ALL' ? 'All ICE' : AREA[L.area]) + ' ' + L.day + ' (design).xlsx'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return z;
  }
  window.IMS_LOCERP_UI = () => uiXlsx(groups(), fig(groups().flatMap(g => g.a)));
  window.IMS_LOCERP_XLSX = () => xlsx(groups(), fig(groups().flatMap(g => g.a)));
  window.MODULE_PAGES = window.MODULE_PAGES || {};
  const ice = () => open_('ICE'); MODULE_PAGES.locerp = {items: ice, dash: () => open_('CBL'), report: ice, card};
})();
