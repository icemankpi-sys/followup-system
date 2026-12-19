// Iceman IMS v10.0 (2026-12-19, Oshan) - Stocks > LOC ERP: All ICE Operation Report = stock value per C40 location (Stock By Location, Qty With Value Wise).
// Data: 99 System/Push-LocStockToIMS.ps1 each morning -> ls_* tables (Supabase/76). Seen by Admin and Stock "Full" of the operation.
// v10.1: column "Stock to keep" = net sales of the last 5 sales days (ls_need, loaded by 99 System/Push-LocSalesToIMS.ps1, Supabase/77).
// v10.2: column "Litres" = qty x the size in the item name (ls_calc_litres, Supabase/78); sizes that are not in the name are in ls_sizes.
// v10.3: Stock to keep also in litres (ls_need.ltr, Supabase/79), under the Rs figure.
// v10.4: columns Difference (litres) = litres - litres to keep, and Days of stock = litres / (5 days' litres / 5); share and change moved under the name and the total.
// No company figure is kept in this file. Excel uses ccXlsx() of ims-cash.js.
(function () {
  const css = document.createElement('style');
  css.textContent = `
table.le th,table.le td{font-size:12.5px;padding-left:4px;padding-right:4px}table.le th{font-size:12px}.letiles .tile{padding-left:11px;padding-right:6px}.letiles .tile b{font-size:17px;white-space:nowrap}table.le tr.op td:first-child{white-space:nowrap}table.le td.n,table.le th.n{text-align:right;white-space:nowrap}table.le tr.op{cursor:pointer}table.le tr.op:hover td,table.le tr.lc:hover td{background:var(--ok-soft,#eef6ee)}
table.le tr.sub td{font-weight:700;background:#fff1c2;color:#5a3d00}table.le tr.all td{font-weight:700;background:#1d1f63;color:#fff}
table.le tr.lc{cursor:pointer}table.le tr.lc td{background:#f5f8ff}table.le tr.lc td:first-child{padding-left:26px}table.le .neg{color:var(--danger,#b42318)}table.le tr.all .neg{color:#fff}
.tile b .neg{font-size:inherit;font-weight:inherit;color:var(--danger,#b42318);display:inline}table.le td.ltr{font-weight:700;background:#eaf7f0;color:#12563a}table.le tr.sub td.ltr{background:#fff1c2;color:#5a3d00}table.le tr.all td.ltr{background:#1d1f63;color:#fff}table.le .s2{font-size:11px;font-weight:400;color:var(--muted,#667)}table.le tr.sub .s2{color:#5a3d00}table.le tr.all .s2{color:#fff}table.le .kl{font-size:11.5px;color:#12563a;font-weight:700}table.le tr.sub .kl{color:#5a3d00}table.le tr.all .kl{color:#fff}.letiles .tile b.kt{display:inline;font-size:12px}table.le td.keep{font-weight:700;background:#e8f1ff;color:#173b7a}table.le tr.sub td.keep{background:#fff1c2;color:#5a3d00}table.le tr.all td.keep{background:#1d1f63;color:#fff}table.le td.old{color:var(--muted,#667)}table.le tr.all td.old{color:#fff}table.le .inner{max-height:420px;overflow:auto;border:1px solid var(--line);border-radius:8px}
@media print{@page{size:A4 landscape;margin:9mm}table.le{min-width:0!important}table.le th,table.le td{font-size:9px;padding:3px 3px!important}table.le tr.sub td,table.le tr.all td,table.le thead th{-webkit-print-color-adjust:exact;print-color-adjust:exact}table.le .inner{max-height:none;overflow:visible}}`;
  document.head.appendChild(css);
  const OPS = [['ICE', 'MT', 'MT Colombo'], ['ICE', 'MTK', 'MT Kandy'], ['ICE', 'DEP', 'GT Gothatuwa'], ['ICE', 'KDY', 'GT Kandy'], ['ICE', 'MDW', 'GT Madawala'], ['ICE', 'PLT', 'PLT'], ['TUBE', 'ICE', 'Ice Tube Colombo'], ['TUBE', 'ICEK', 'Ice Tube Kandy & Galle']];
  const AREA = {ICE: 'Ice Cream', TUBE: 'Ice Tube', NEW: 'Not assigned'}, KINDS = ['Main store', 'Lorries / extra', 'Damage', 'Excess', 'Other'];
  const L = {days: [], day: null, cmp: null, map: {}, by: {}, tot: {}, need: {}, nosize: [], area: 'ALL', open: {}, items: {}};
  const dm = d => String(d).split('-').reverse().join('-');
  const sum_ = (a, f) => a.reduce((s, x) => s + (f ? f(x) : x), 0);
  const m2 = v => Math.abs(v) < 0.005 ? '-' : (v < 0 ? '<span class="neg">(' + money(-v) + ')</span>' : money(v));
  const td = (v, c) => '<td class="n' + (c ? ' ' + c : '') + '">' + m2(v) + '</td>';
  const q_ = v => Number(v).toLocaleString('en-US', {maximumFractionDigits: 2});

  const lt = v => Math.abs(v) < 0.05 ? '-' : (v < 0 ? '<span class="neg">(' : '') + Math.abs(v).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1}) + (v < 0 ? ')</span>' : '');

  async function getDay(d) {
    if (!d || L.by[d]) return;
    const [v, t, w] = await Promise.all([fetchAll('/rest/v1/ls_loc?select=company,loc,items,qty,val,neg,ltr&day=eq.' + d + '&order=company,loc'), api('/rest/v1/ls_days?select=*&day=eq.' + d), api('/rest/v1/ls_need?select=op,val,days,ltr&day=eq.' + d)]);
    L.by[d] = v.map(x => Object.assign({}, L.map[x.company + '|' + x.loc] || {area: 'NEW', kind: 'Other'}, x, {qty: +x.qty, val: +x.val, neg: +x.neg, ltr: +(x.ltr || 0)})); L.tot[d] = t; L.need[d] = w;
  }
  async function show(force) {
    $('page').innerHTML = '<div class="hint">Loading...</div>';
    try {
      if (force !== false || !L.days.length) {
        const [ds, mp, ns] = await Promise.all([api('/rest/v1/rpc/ls_dates', {method: 'POST', body: {}}), fetchAll('/rest/v1/ls_locations?select=company,loc,op,area,kind&order=company,loc'), api('/rest/v1/ls_sizes?select=name&ltr=is.null&order=name')]);
        L.days = ds || []; L.nosize = ns.map(x => x.name); L.map = {}; L.by = {}; L.items = {}; mp.forEach(x => { L.map[x.company + '|' + x.loc] = x; });
      }
      if (!L.days.length) { $('page').innerHTML = '<h2 class="pt">LOC ERP</h2><div class="card">No stock value report is loaded yet.</div>'; return; }
      if (!L.days.includes(L.day)) L.day = L.days[0];
      const i = L.days.indexOf(L.day); L.cmp = L.days[i + 1] || null;
      await Promise.all([getDay(L.day), getDay(L.cmp)]);
    } catch (e) { $('page').innerHTML = '<div class="card err">Could not load the stock value: ' + esc(e.message) + '</div>'; return; }
    if (mod === 'locerp' && page === 'items') paint();
  }
  // sales of the last 5 sales days of these operations; null = not loaded for one of them, so no part total is shown as the whole
  const need = os => { const w = L.need[L.day] || [], a = os.map(o => w.find(x => x.op === o)); return a.length && a.every(Boolean) ? sum_(a, x => +x.val) : null; };
  const needL = os => { const w = L.need[L.day] || [], a = os.map(o => w.find(x => x.op === o)); return a.length && a.every(x => x && x.ltr != null) ? sum_(a, x => +x.ltr) : null; };
  const nOps = G => G.filter(g => g.area !== 'NEW').map(g => g.op);
  // one line of figures from a list of locations
  function fig(a) {
    const r = {n: a.length, k: {}}; KINDS.forEach(k => { r.k[k] = sum_(a.filter(x => x.kind === k), x => x.val); });
    r.old = sum_(a.filter(x => x.kind === 'Old data'), x => x.val); r.all = sum_(a, x => x.val); r.cur = r.all - r.old; r.neg = sum_(a, x => x.neg); r.ltr = sum_(a.filter(x => x.kind !== 'Old data'), x => x.ltr); return r;
  }
  const rowsOf = d => (L.by[d] || []).filter(x => L.area === 'ALL' ? ['ICE', 'TUBE', 'NEW'].includes(x.area) : x.area === L.area || x.area === 'NEW');
  function groups() {
    const now = rowsOf(L.day), old = L.cmp ? rowsOf(L.cmp) : [];
    const g = OPS.filter(o => L.area === 'ALL' || o[0] === L.area).map(o => ({area: o[0], op: o[1], name: o[2], a: now.filter(x => x.area === o[0] && x.op === o[1]), b: old.filter(x => x.area === o[0] && x.op === o[1])}));
    const nw = now.filter(x => x.area === 'NEW'); if (nw.length) g.push({area: 'NEW', op: '?', name: 'Not assigned', a: nw, b: old.filter(x => x.area === 'NEW')});
    return g.filter(x => x.a.length || x.b.length).map(x => Object.assign(x, {f: fig(x.a), p: fig(x.b)}));
  }
  const days5 = (l, k) => k > 0 ? l / (k / 5) : null;                       // how many sales days the litres last
  const d1 = v => v.toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  function line(cls, attr, name, f, p, T, os) {
    const nd = os ? need(os) : null, nl = os ? needL(os) : null, dy = nl ? days5(f.ltr, nl) : null, c = f.all - p.all;
    return '<tr class="' + cls + '"' + attr + '><td>' + name + (T ? '<div class="s2">' + (f.all / T * 100).toFixed(1) + '% of total</div>' : '') + '</td>' + KINDS.map(k => td(f.k[k])).join('') + '<td class="n"><b>' + m2(f.cur) + '</b></td><td class="n ltr">' + lt(f.ltr) + '</td>' + td(f.old, 'old') + '<td class="n"><b>' + m2(f.all) + '</b>' + (L.cmp ? '<div class="s2">' + (Math.abs(c) < 0.005 ? 'no change' : (c > 0 ? '+' : '-') + money(Math.abs(c))) + '</div>' : '') + '</td><td class="n keep">' + (nd == null ? '-' : m2(nd)) + (nl ? '<div class="kl">' + lt(nl) + ' L</div>' : '') + '</td><td class="n"><b>' + (nl ? lt(f.ltr - nl) : '-') + '</b></td><td class="n"><b' + (dy != null && dy < 5 ? ' class="neg"' : '') + '>' + (dy == null ? '-' : d1(dy)) + '</b></td></tr>';
  }
  function locRows(g) {
    return g.a.slice().sort((x, y) => KINDS.concat('Old data').indexOf(x.kind) - KINDS.concat('Old data').indexOf(y.kind) || Math.abs(y.val) - Math.abs(x.val)).map(x => {
      const k = x.company + '|' + x.loc, it = L.items[L.day + '|' + k], open = L.open[k];
      return '<tr class="lc" data-loc="' + esc(k) + '"><td colspan="2">' + (open ? '&#9662; ' : '&#9656; ') + esc(x.loc) + ' <span class="hint">' + x.company + '</span></td><td colspan="2">' + esc(x.kind) + '</td><td class="n">' + x.items + ' items</td><td class="n">' + q_(x.qty) + ' qty</td><td class="n">' + (x.neg ? '<span class="neg">minus (' + money(-x.neg) + ')</span>' : '') + '</td><td class="n">' + lt(x.ltr) + '</td><td></td><td class="n"><b>' + m2(x.val) + '</b></td><td colspan="3"></td></tr>'
        + (open ? '<tr><td colspan="13">' + (it ? itemTable(it) : '<span class="hint">Loading the items...</span>') + '</td></tr>' : '');
    }).join('');
  }
  function itemTable(a) {
    if (!a.length) return '<span class="hint">The item list of this day is no longer kept (40 days).</span>';
    return '<div class="inner"><table class="le"><thead><tr><th>Code</th><th>Item</th><th class="n">Qty</th><th class="n">Litres</th><th class="n">Unit cost (Rs)</th><th class="n">Value (Rs)</th></tr></thead><tbody>' + a.map(x => '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td class="n">' + (x[2] < 0 ? '<span class="neg">(' + q_(-x[2]) + ')</span>' : q_(x[2])) + '</td><td class="n">' + (x[4] == null ? '-' : lt(x[4])) + '</td><td class="n">' + (x[2] ? money(x[3] / x[2]) : '-') + '</td>' + td(x[3]) + '</tr>').join('')
      + '<tr class="sub"><td colspan="3">' + a.length + ' items</td><td class="n">' + lt(sum_(a, x => x[4] || 0)) + '</td><td></td>' + td(sum_(a, x => x[3])) + '</tr></tbody></table></div>';
  }
  function paint() {
    const G = groups(), all = fig(G.flatMap(g => g.a)), pAll = fig(G.flatMap(g => g.b)), t = L.tot[L.day] || [], every = L.by[L.day] || [], miss = ['CCS', 'DIS'].filter(c => !every.some(x => x.company === c));
    const tile = (v, s, c) => '<div class="tile' + (c ? ' ' + c : '') + '"><b>' + m2(v) + '</b><span>' + s + '</span></div>';
    let body = '';
    ['ICE', 'TUBE', 'NEW'].forEach(ar => { const a = G.filter(g => g.area === ar); if (!a.length) return;
      a.forEach(g => { const o = L.open['op|' + g.op]; body += line('op', ' data-op="' + g.op + '"', (o ? '&#9662; ' : '&#9656; ') + '<b>' + esc(g.name) + '</b> <span class="hint">' + g.f.n + ' loc.</span>', g.f, g.p, all.all, ar === 'NEW' ? null : [g.op]) + (o ? locRows(g) : ''); });
      if (ar !== 'NEW' && a.length > 1) body += line('sub', '', AREA[ar] + ' total', fig(a.flatMap(g => g.a)), fig(a.flatMap(g => g.b)), all.all, nOps(a)); });
    body += line('all', '', L.area === 'TUBE' ? 'Ice Tube total' : L.area === 'ICE' ? 'Ice Cream total' : 'All ICE operations', all, pAll, all.all, nOps(G));
    const nd = need(nOps(G)), ndL = needL(nOps(G)), nDays = ((L.need[L.day] || [])[0] || {}).days || [];
    // the two C40 reports in full, so the ICE figure can be traced to them (only for a user who sees every location)
    const rec = t.length ? '<div class="card" style="margin-top:12px"><h3>Check with the C40 report</h3><div class="wrap" style="box-shadow:none"><table class="le"><thead><tr><th>Company</th><th class="n">Ice Cream</th><th class="n">Ice Tube</th><th class="n">Not assigned</th><th class="n">Other operations (CBL, Ambewela, ...)</th><th class="n">C40 report total</th><th class="n">Difference</th></tr></thead><tbody>'
      + t.slice().sort((a, b) => a.company < b.company ? -1 : 1).map(x => { const s = ar => sum_(every.filter(y => y.company === x.company && y.area === ar), y => y.val), c = [s('ICE'), s('TUBE'), s('NEW'), s('OTHER')]; return '<tr><td><b>' + (x.company === 'CCS' ? 'Cold Chain Services (CCS)' : 'Distributors (DIS)') + '</b></td>' + c.map(v => td(v)).join('') + '<td class="n"><b>' + m2(+x.val) + '</b></td>' + td(sum_(c) - x.val) + '</tr>'; }).join('') + '</tbody></table></div>'
      + '<div class="hint">' + t.map(x => x.company + ': ' + (x.date_in_file ? 'date taken from the report' : 'the report has no date inside, the date of the saved file is used')).join(' &middot; ') + '</div></div>' : '';
    $('page').innerHTML = '<div class="noprint row2"><select id="leDay" aria-label="Date">' + L.days.map(d => '<option value="' + d + '"' + (d === L.day ? ' selected' : '') + '>' + dm(d) + '</option>').join('') + '</select>'
      + [['ALL', 'All ICE'], ['ICE', 'Ice Cream'], ['TUBE', 'Ice Tube']].map(a => '<button class="btn' + (L.area === a[0] ? ' p' : '') + '" data-area="' + a[0] + '" aria-pressed="' + (L.area === a[0]) + '">' + a[1] + '</button>').join('')
      + '<button class="btn" id="leOpen">Open all locations</button><button class="btn" id="leShut">Close all</button><button class="btn p" id="rPrint">Print / Save as PDF</button><button class="btn" id="leX">&#11015; Excel</button></div>'
      + '<h2 class="pt">' + (L.area === 'ICE' ? 'Ice Cream Operations' : L.area === 'TUBE' ? 'Ice Tube Operations' : 'All ICE Operation Report') + ': LOC ERP stock value</h2><div class="hint">C40 stock as at <b>' + dm(L.day) + '</b> &middot; value in Rs at C40 average cost' + (L.cmp ? ' &middot; small figure under the total = change against ' + dm(L.cmp) : '') + '</div>'
      + (miss.length ? '<div class="card err">No ' + miss.join(' and ') + ' stock value for this date, or no access to it.</div>' : '')
      + '<div class="grid letiles" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">' + tile(all.all, 'Total ERP stock value') + (nd == null ? '' : tile(nd, 'Stock to keep (5 days&#39; sales)' + (ndL ? ': <b class="kt">' + lt(ndL) + ' L</b>' : ''))) + '<div class="tile"><b>' + lt(all.ltr) + '</b><span>Litres (without OLD Data)' + (ndL ? ': <b class="kt">' + d1(days5(all.ltr, ndL)) + ' days</b>' : '') + '</span></div>' + tile(all.k['Main store'], 'Main stores') + tile(all.k['Lorries / extra'], 'Lorries / extra locations') + tile(all.old, 'OLD Data locations', all.old ? 'a' : '') + tile(all.k.Damage, 'Damage locations', all.k.Damage ? 'a' : '') + tile(all.k.Excess, 'Excess locations (net)', all.k.Excess < 0 ? 'r' : '') + '</div>'
      + '<div class="wrap"><table class="le" style="min-width:1160px"><thead><tr><th>Operation / location</th>' + KINDS.map(k => '<th class="n">' + (k === 'Excess' ? 'Excess (net)' : k) + '</th>').join('') + '<th class="n">Without<br>OLD Data</th><th class="n">Litres (without<br>OLD Data)</th><th class="n">OLD Data</th><th class="n">Total ERP<br>value</th><th class="n">Stock to keep<br>(5 days&#39; sales)</th><th class="n">Difference<br>(litres)</th><th class="n">Days of<br>stock</th></tr></thead><tbody>' + body + '</tbody></table></div>'
      + '<div class="hint noprint">Click an operation to see its locations, then a location to see its items.</div>' + rec
      + '<div class="hint" style="margin-top:8px">' + (nDays.length ? 'Stock to keep = net sales (without tax, returns taken off) of the last 5 sales days in C40: <b>' + nDays.map(d => dm(d).slice(0, 5)).join(', ') + '</b>. Sundays and days not posted yet are left out. The Rs figure is at selling price and the stock value is at cost, so compare the <b>litres (L)</b> of the two. Sales in litres use the same item sizes as the stock. Difference = litres in stock - litres to keep (brackets = short). Days of stock = litres in stock / the average litres sold per day in those 5 days; under 5 days is red.' : 'Stock to keep: the sales report of this date is not loaded.') + '</div><div class="hint" style="margin-top:4px">Litres = qty x the size in the item name (4 Ltr, 500 ml, 120 ml), minus lines included. Ice tube, sponge rolls and other items are not in litres.' + (L.nosize.length ? ' <b>Not in the litres until their pack size is confirmed (' + L.nosize.length + '):</b> ' + L.nosize.map(esc).join('; ') + '.' : '') + '</div><div class="hint" style="margin-top:4px">Minus figures are in brackets. Other = Vendor Machine - ICEMAN (counted under MT Colombo). The value is everything in the ICE locations, including the few ice tube, sponge roll and promotion items kept there. These are C40 (book) figures, not a physical count.</div>';
    const p = $('page');
    $('leDay').onchange = e => { L.day = e.target.value; show(false); };
    p.querySelectorAll('[data-area]').forEach(b => b.onclick = () => { L.area = b.dataset.area; paint(); });
    $('leOpen').onclick = () => { G.forEach(g => { L.open['op|' + g.op] = true; }); paint(); };
    $('leShut').onclick = () => { L.open = {}; paint(); };
    $('leX').onclick = () => xlsx(G, all);
    p.querySelectorAll('[data-op]').forEach(r => r.onclick = () => { const k = 'op|' + r.dataset.op; L.open[k] = !L.open[k]; paint(); });
    p.querySelectorAll('[data-loc]').forEach(r => r.onclick = () => openLoc(r.dataset.loc));
  }
  async function openLoc(k) {
    L.open[k] = !L.open[k]; paint(); const key = L.day + '|' + k; if (!L.open[k] || L.items[key]) return;
    const i = k.indexOf('|');
    try { const r = await api('/rest/v1/ls_items?select=lines&day=eq.' + L.day + '&company=eq.' + k.slice(0, i) + '&loc=eq.' + encodeURIComponent(k.slice(i + 1))); L.items[key] = r.length ? r[0].lines.slice().sort((a, b) => b[3] - a[3]) : []; }
    catch (e) { L.open[k] = false; alert('Could not load the items: ' + e.message); }
    if (mod === 'locerp' && page === 'items') paint();
  }
  // Excel: 1. operations (totals as formulas over the locations below), 2. every location
  function xlsx(G, all) {
    if (!window.ccXlsx) { alert('Excel is not ready. Reload the page and try again.'); return; }
    const X = [], T = (t, s) => ({t, s}), hd = ['Operation', ...KINDS.map(k => k === 'Excess' ? 'Excess (net)' : k), 'Without OLD Data', 'Litres (without OLD Data)', 'OLD Data', 'Total ERP value', 'Stock to keep (5 days sales)', 'Stock to keep, litres', 'Difference, litres', 'Days of stock', 'Share'], nds = ((L.need[L.day] || [])[0] || {}).days || [], cols = KINDS.concat('Old data');
    const locs = G.flatMap(g => g.a.slice().sort((x, y) => cols.indexOf(x.kind) - cols.indexOf(y.kind) || y.val - x.val).map(x => Object.assign({on: g.name}, x)));
    const top = 4, totR = top + G.length + 1, first = totR + 4, last = first + locs.length - 1;
    X.push([T('All ICE Operation Report: LOC ERP stock value', 1)], [T('C40 stock as at ' + dm(L.day) + ', value in Rs at C40 average cost. ' + (L.area === 'ALL' ? 'Ice Cream + Ice Tube' : AREA[L.area]) + '. Iceman IMS', 2)], [T(nds.length ? 'Stock to keep = net sales without tax of the last 5 sales days: ' + nds.map(dm).join(', ') + ' (Sundays and days not posted yet left out; at selling price)' : '', 2)], hd.map(h => T(h, 3)));
    G.forEach((g, i) => { const r = top + 1 + i, sf = k => 'SUMIFS($G$' + first + ':$G$' + last + ',$A$' + first + ':$A$' + last + ',$A' + r + ',$D$' + first + ':$D$' + last + ',"' + k + '")';
      X.push([T(g.name, 4), ...KINDS.map(k => ({f: sf(k), v: g.f.k[k], s: 5})), {f: 'SUM(B' + r + ':F' + r + ')', v: g.f.cur, s: 5}, {f: 'SUMIFS($I$' + first + ':$I$' + last + ',$A$' + first + ':$A$' + last + ',$A' + r + ',$D$' + first + ':$D$' + last + ',"<>Old data")', v: g.f.ltr, s: 5}, {f: sf('Old data'), v: g.f.old, s: 5}, {f: 'G' + r + '+I' + r, v: g.f.all, s: 5}, g.area === 'NEW' || need([g.op]) == null ? T('not loaded', 4) : {v: need([g.op]), s: 5}, g.area === 'NEW' || needL([g.op]) == null ? T('not loaded', 4) : {v: needL([g.op]), s: 5}, ...(g.area !== 'NEW' && needL([g.op]) ? [{f: 'H' + r + '-L' + r, v: g.f.ltr - needL([g.op]), s: 5}, {f: 'H' + r + '/(L' + r + '/5)', v: days5(g.f.ltr, needL([g.op])), s: 5}] : [T('-', 4), T('-', 4)]), {f: 'J' + r + '/J$' + totR, v: g.f.all / all.all, s: 12}]); });
    const tv = [...KINDS.map(k => all.k[k]), all.cur, all.ltr, all.old, all.all]; X.push([T('All ICE operations', 10), ...tv.map((v, i) => { const c = 'BCDEFGHIJ'[i]; return {f: 'SUM(' + c + (top + 1) + ':' + c + (totR - 1) + ')', v, s: 11}; }), need(nOps(G)) == null ? T('not loaded', 10) : {f: 'SUM(K' + (top + 1) + ':K' + (totR - 1) + ')', v: need(nOps(G)), s: 11}, needL(nOps(G)) == null ? T('not loaded', 10) : {f: 'SUM(L' + (top + 1) + ':L' + (totR - 1) + ')', v: needL(nOps(G)), s: 11}, ...(needL(nOps(G)) ? [{f: 'H' + totR + '-L' + totR, v: all.ltr - needL(nOps(G)), s: 11}, {f: 'H' + totR + '/(L' + totR + '/5)', v: days5(all.ltr, needL(nOps(G))), s: 11}] : [T('-', 10), T('-', 10)]), {f: 'J' + totR + '/J$' + totR, v: 1, s: 15}]);
    if (L.area !== 'ALL') X[X.length - 1][0] = T(AREA[L.area] + ' total', 10);
    X.push([], [T('Every location', 16)], ['Operation', 'C40 location', 'Company', 'Type', 'Items', 'Qty', 'Value (Rs)', 'Minus lines in it (Rs)', 'Litres'].map(h => T(h, 3)));
    locs.forEach((x, i) => { const z = i % 2; X.push([T(x.on, z ? 6 : 4), T(x.loc, z ? 6 : 4), T(x.company, z ? 6 : 4), T(x.kind, z ? 6 : 4), ...[x.items, x.qty, x.val, x.neg, x.ltr].map(v => ({v, s: z ? 7 : 5}))]); });
    X.push([T('Total', 10), T('', 10), T('', 10), T('', 10), ...['E', 'F', 'G', 'H', 'I'].map((c, i) => ({f: 'SUM(' + c + first + ':' + c + last + ')', v: sum_(locs, x => [x.items, x.qty, x.val, x.neg, x.ltr][i]), s: 11}))]);
    return window.ccXlsx('LOC ERP All ICE ' + L.day + '.xlsx', 'LOC ERP ' + dm(L.day), X, [], [26, 28, 17, 17, 15, 15, 18, 22, 18, 18, 24, 20, 18, 14, 10], 4);
  }
  const card = m => '<div class="card mcard" data-mod="locerp" data-go="items"><b>Stocks &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div></div>';
  window.IMS_LOCERP_XLSX = () => xlsx(groups(), fig(groups().flatMap(g => g.a)));
  window.MODULE_PAGES = window.MODULE_PAGES || {};
  MODULE_PAGES.locerp = {items: show, dash: show, report: show, card};
})();
