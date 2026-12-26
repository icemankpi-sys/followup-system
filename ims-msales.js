// Iceman IMS v12.8 (2026-12-25, Oshan): Sales Team > Monthly Sales (Supabase/99, module 'msales', access = Rep Team of the operation).
// Monthly target per operation -> sales day by day (no weekly target any more, v13.1; last year's sale of the same month from ms_last_year, v13.2) -> cumulative target, cumulative sales and balance of the MONTH, and the sale needed per day (v13.0, Oshan).
// A day comes from the ERP from the second morning on; yesterday comes from the WhatsApp group (typed here), because the ERP posting is one day late.
// Working days are set per month by an admin (ms_months, v12.9): every day / Monday to Saturday / Monday to Saturday without 25 December. Rs = net sales without tax. No company figure is kept in this file.
(function () {
  const css = document.createElement('style');
  css.textContent = `
.ms-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 12px}.ms-bar .sp{flex:1}.ms-bar input,.ms-bar select{padding:6px 8px}
.adoc.ms{max-width:none;padding:16px 18px}body.ofMs .ms-sc{overflow:visible!important}body.ofMs table.mst td{padding:2px 8px;line-height:1.2}@media print{table.mst td{padding:2px 8px!important;line-height:1.2}.ms-sc{overflow:visible!important}table.mst th,table.mst td{-webkit-print-color-adjust:exact;print-color-adjust:exact}}.ms-sc{overflow-x:auto}
table.mst{border-collapse:collapse;width:100%;min-width:1180px;color:#0d1b2a}table.mst th{background:#0b3c6f;color:#fff;border:1px solid #c9d3de;padding:7px 6px;text-align:center;font-size:13px}table.mst th small{display:block;font-weight:400;opacity:.85}
table.mst td{border:1px solid #c9d3de;padding:7px 8px;font-size:13px;background:#fff}table.mst .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}table.mst td:first-child{font-weight:600;white-space:nowrap}
table.mst td.ccs{border-left:4px solid #1565c0}table.mst td.dis{border-left:4px solid #2e7d32}table.mst tr.tot td{background:#dfe8f5;font-weight:700;border-bottom:2px solid #0d1b2a}
table.mst td.wa{background:#fff1c2}table.mst .sm{display:block;font-size:11px;font-weight:400;color:#5a6b7d}table.mst .dn{color:#b3261e}table.mst .up{color:#1b6e36}table.mst td.key{background:#eef3ff;font-weight:700}table.mst tr.tot td.key{background:#cfdcf0}
.ms-leg{display:inline-block;width:12px;height:12px;background:#fff1c2;border:1px solid #c9d3de;vertical-align:-2px;margin-right:4px}
.ms-in{width:170px;text-align:right;padding:6px 8px}.ms-in.ok{border-color:var(--ok);background:var(--ok-soft)}.ms-in.bad{border-color:var(--danger);background:var(--danger-soft)}`;
  document.head.appendChild(css);
  const p2 = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), pd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const add = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return ymd(d); }, mon = k => add(k, -((pd(k).getDay() + 6) % 7)), dm = k => k.slice(8) + '-' + k.slice(5, 7) + '-' + k.slice(0, 4), today = () => ymd(new Date());
  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], mName = k => pd(k).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}), m1 = k => k.slice(0, 7) + '-01', nextM = k => { const d = pd(m1(k)); d.setMonth(d.getMonth() + 1); return ymd(d); };
  const RULES = {all: 'Every day', sat: 'Monday to Saturday', sat25: 'Mon to Sat, not 25 Dec'}, RTXT = {all: 'every day of the month, Sundays and holidays too', sat: 'Monday to Saturday', sat25: 'Monday to Saturday without 25 December'};
  const rule = () => S.D && S.D.rule || 'sat25', wd = k => rule() === 'all' || pd(k).getDay() !== 0 && (rule() === 'sat' || k.slice(5) !== '12-25'), span = (a, b) => { const o = []; for (let k = a; k <= b; k = add(k, 1)) o.push(k); return o; }, r2 = v => Math.round(v * 100) / 100;
  const S = {day: '', month: '', D: null, seq: 0, pane: '', rdDay: ''};
  const n0 = v => v == null ? '-' : v < 0 ? '(' + money0(-v) + ')' : money0(v), sum = a => { const b = a.filter(v => v != null); return b.length ? r2(b.reduce((s, v) => s + v, 0)) : null; };

  async function load() {
    const my = ++S.seq; S.day = S.day || add(today(), -1); S.month = S.month || m1(S.day); if (!$('msTop')) $('page').innerHTML = '<div class="hint">Loading...</div>';
    try {
      const d = await api('/rest/v1/rpc/ms_month', {method: 'POST', body: {p_month: S.month}}); if (my !== S.seq || mod !== 'msales') return;
      d.S = {}; d.sys.forEach(([k, day, v]) => d.S[k + day] = Number(v)); d.R = {}; d.rd.forEach(x => d.R[x.key + x.day] = x); S.D = d; paint();
    } catch (e) { if (my === S.seq) $('page').innerHTML = '<div class="card err">Could not load Monthly Sales: ' + esc(e.message) + '</div>'; }
  }
  // one day of one operation: {v, src: 'erp' | 'wa' | 'part', wa}. ERP when the last ERP export was made two days or more after that day, else the WhatsApp figure
  function cell(l, k) {
    if (k >= today()) return {v: null};
    const e = S.D.S[l.key + k], w = S.D.R[l.key + k], a = S.D.asof[l.co] || '', ready = a >= add(k, 2);
    if (ready && e != null) return {v: e, src: 'erp', wa: w ? Number(w.val) : null};
    if (w) return {v: Number(w.val), src: 'wa', by: w.by, note: w.note, late: ready};
    return !ready && e > 0 ? {v: e, src: 'part'} : {v: null};
  }
  function calc() {
    const D = S.D, a = D.month, z = add(nextM(a), -1), w0 = mon(S.day), all = span(w0, add(w0, 6)), inM = all.filter(k => k >= a && k <= z), ws = inM[0], days = span(a, z);
    const last = [add(today(), -1), inM[inM.length - 1]].sort()[0], wAll = days.filter(wd).length, mGone = days.filter(k => k <= last && wd(k)).length, mRest = wAll - mGone;
    const prev = days.filter(k => k < ws), miss = [];
    // month figures: cumulative target = month target x working days passed / working days of the month; balance = month target - sold; per day = balance / working days left
    const month = f => { f.cT = f.T == null ? null : wAll ? f.T * mGone / wAll : 0; f.bal = f.T == null ? null : r2(f.T - f.mtd); f.day = f.bal == null ? null : f.bal <= 0 ? 0 : mRest ? f.bal / mRest : null; return f; };
    const fig = (T, ls) => {   // ls = the operations that share this target
      const before = sum(ls.flatMap(l => prev.map(k => cell(l, k).v))) || 0, wk = sum(ls.flatMap(l => inM.map(k => cell(l, k).v)));
      return month({T, before, wk, mtd: r2(before + (wk || 0))});
    };
    const G = []; D.lines.forEach(l => { let g = G.find(x => x.name === l.grp); if (!g) G.push(g = {name: l.grp, unit: l.unit, rows: []}); g.rows.push(l); });
    const yd = add(today(), -1);
    G.forEach(g => {
      g.R = g.rows.map(l => { const mates = g.rows.filter(x => x.tkey === l.tkey), first = mates[0] === l, t = D.targets[l.tkey]; if (inM.includes(yd) && wd(yd) && cell(l, yd).v == null) miss.push(l.name);
        return {l, c: all.map(k => inM.includes(k) ? cell(l, k) : {out: 1, v: null}), first, span: mates.length, f: first ? Object.assign(fig(t == null ? null : Number(t), mates), {ly: (D.ly || {})[l.tkey] == null ? null : Number(D.ly[l.tkey])}) : null}; });
      const F = g.R.filter(r => r.f).map(r => r.f), s = n => sum(F.map(f => f[n])); g.t = {c: all.map((k, i) => sum(g.R.map(r => r.c[i].v))), T: s('T'), ly: s('ly'), wk: s('wk'), mtd: s('mtd') || 0}; month(g.t);
    });
    return {G, all, inM, ws, last, wAll, mGone, mRest, miss, yd, a, z};
  }
  const lyM = k => (Number(k.slice(0, 4)) - 1) + k.slice(4);
  const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 + '%' : '';
  const balTd = (f, rs) => { if (f.bal == null) return '<td class="n key"' + rs + '>-</td>'; const b = Math.round(f.bal); return '<td class="n key"' + rs + '>' + (b > 0 ? '<span class="dn">' + money0(b) + '</span>' : '<span class="up">' + (b < 0 ? '+' + money0(-b) : '0') + '</span><span class="sm">month target done</span>') + '</td>'; };
  function cTd(c) {
    if (c.v == null) return '<td class="n">' + (c.out ? '' : '-') + '</td>';
    const gap = c.src === 'erp' && c.wa ? (c.v - c.wa) / c.wa : 0, big = Math.abs(gap) > .1;
    return '<td class="n' + (c.src === 'erp' ? '' : ' wa') + '" title="' + (c.src === 'erp' ? 'ERP' + (c.wa != null ? '. WhatsApp said ' + n0(c.wa) : '') : c.src === 'part' ? 'ERP, posting may not be finished' : 'WhatsApp group' + (c.note ? ': ' + esc(c.note) : '')) + '">' + n0(c.v) + (c.src === 'part' ? '<span class="sm">ERP so far</span>' : c.late ? '<span class="sm">not in ERP</span>' : big ? '<span class="sm">WhatsApp ' + n0(c.wa) + '</span>' : '') + '</td>';
  }
  function doc(X) {
    const tail = (f, rs) => '<td class="n"' + rs + '>' + (f.cT == null ? '-' : n0(f.cT)) + '</td><td class="n"' + rs + '>' + n0(f.mtd) + '<span class="sm">' + (f.T ? pct(f.mtd, f.T) : '') + '</span></td>' + balTd(f, rs) + '<td class="n key"' + rs + '>' + (f.day == null ? '-' : n0(f.day)) + '</td>';
    return '<div class="adoc ms" data-official><div class="adoc-h"><div><div class="adoc-co">Iceman · Sales Team</div><h2 class="pt">Monthly Sales: target, sales and balance of the month</h2><div class="hint">' + mName(X.a) + ' · week ' + dm(X.inM[0]) + ' to ' + dm(X.inM[X.inM.length - 1]) + ' · sales up to ' + dm(X.last) + '</div></div></div>'
      + '<div class="ms-sc"><table class="mst"><thead><tr><th>Operation</th><th>Last Year Sale<small>' + mName(lyM(X.a)) + '</small></th><th>Monthly Target</th>' + X.all.map(k => '<th>' + k.slice(8) + '.' + k.slice(5, 7) + '.' + k.slice(2, 4) + '<small>' + DOW[pd(k).getDay()] + '</small></th>').join('') + '<th>Cumulative Target<small>01.' + X.a.slice(5, 7) + ' to ' + X.last.slice(8) + '.' + X.last.slice(5, 7) + '</small></th><th>Cumulative Sales<small>of the month</small></th><th>Balance<small>of the month</small></th><th>Per Day<small>' + X.mRest + ' days left</small></th></tr></thead><tbody>'
      + X.G.map(g => g.R.map(r => { const rs = r.span > 1 ? ' rowspan="' + r.span + '" style="vertical-align:middle"' : '', f = r.f;
        return '<tr><td class="' + r.l.co.toLowerCase() + '">' + esc(r.l.name) + '</td>' + (f ? '<td class="n"' + rs + '>' + n0(f.ly) + '</td><td class="n"' + rs + '>' + (f.T == null ? '-' : n0(f.T)) + '</td>' : '') + r.c.map(cTd).join('') + (f ? tail(f, rs) : '') + '</tr>'; }).join('')
        + '<tr class="tot"><td>' + g.name + ' TOTAL <span class="sm" style="display:inline">' + g.unit + '</span></td><td class="n">' + n0(g.t.ly) + '</td><td class="n">' + n0(g.t.T) + '</td>' + g.t.c.map(v => '<td class="n">' + (v == null ? '-' : n0(v)) + '</td>').join('') + tail(g.t, '') + '</tr>').join('')
      + '</tbody></table></div><div class="adoc-n"><b>Notes</b><ol>'
      + '<li><span class="ms-leg"></span>Yellow = not the final ERP figure: yesterday\'s sale from the WhatsApp group (or the ERP so far). It is replaced by the ERP figure the next morning.</li>'
      + '<li>Working days = ' + RTXT[rule()] + '. Cumulative Target = month target / ' + X.wAll + ' working days x ' + X.mGone + ' days passed. Cumulative Sales = sold from the 1st to ' + dm(X.last) + ', with the % of the month target. Balance = Monthly Target less Cumulative Sales. Per Day = Balance / ' + X.mRest + ' working days left.</li>'
      + '<li>Ice cream in litres, ice tube in KG, Ambewela and CBL in Rs net without tax; returns taken off. Ice Tube Colombo and Galle have one target. Last Year Sale = the whole month, from the monthly sales summary; Ice Tube Colombo has the CCS (Ceylon Cold Stores) sale in it, as the ERP has. The ERP litres leave out multi packs and POPS, whose size is not in the item name.</li>'
      + (X.miss.length ? '<li><b>Not received for ' + dm(X.yd) + ': ' + X.miss.join(', ') + '.</b></li>' : '') + '</ol></div></div>';
  }
  function pane() {
    const D = S.D, ed = D.lines.filter(l => l.edit), tg = D.lines.filter(l => l.tkey === l.key);
    if (S.pane === 'rd') { const k = S.rdDay; return '<div class="card noprint"><h3>Sale from the WhatsApp group</h3><div class="ms-bar"><label>Sale of <input type="date" id="msRd" value="' + k + '" max="' + today() + '"></label><span class="hint">Type the figure and press Tab: it saves at once. Empty = not received.</span></div><div class="wrap"><table><thead><tr><th>Operation</th><th>Unit</th><th class="n">Sale</th><th>Entered</th></tr></thead><tbody>'
      + ed.map(l => { const w = D.R[l.key + k]; return '<tr><td>' + esc(l.name) + '</td><td>' + l.unit + '</td><td class="n"><input class="ms-in" type="number" min="0" step="0.01" data-rd="' + l.key + '" aria-label="' + esc(l.name) + '" value="' + (w ? w.val : '') + '"></td><td class="hint">' + (w ? esc((w.by || '') + (w.note ? ': ' + w.note : '')) : '') + '</td></tr>'; }).join('') + '</tbody></table></div><div id="msMsg" role="status" style="min-height:20px"></div></div>'; }
    if (S.pane === 'tg') return '<div class="card noprint"><h3>Monthly targets, ' + mName(D.month) + '</h3><div class="wrap"><table><thead><tr><th>Operation</th><th>Unit</th><th class="n">Target</th></tr></thead><tbody>' + tg.map(l => '<tr><td>' + esc(l.name) + (l.key === 'ITC' ? ' + GALLE' : '') + '</td><td>' + l.unit + '</td><td class="n"><input class="ms-in" type="number" min="0" step="1" data-tg="' + l.key + '" aria-label="Target ' + esc(l.name) + '" value="' + (D.targets[l.key] == null ? '' : D.targets[l.key]) + '"></td></tr>').join('') + '</tbody></table></div><div id="msMsg" role="status" style="min-height:20px"></div></div>';
    return '';
  }
  function paint() {
    const D = S.D, X = calc(), ed = D.lines.some(l => l.edit); window.MS_X = X;
    $('page').innerHTML = '<div id="msTop" class="noprint"><h2 class="pt">Monthly Sales <span class="hint">Target of the month, sold so far, the balance and what is needed per day</span></h2><div class="ms-bar"><button class="btn" id="msP">&lsaquo; Week</button><input type="date" id="msD" value="' + S.day + '" aria-label="Date in the week"><button class="btn" id="msN">Week &rsaquo;</button><button class="btn" id="msT">This week</button>'
      + '<select id="msM" aria-label="Target month">' + [...new Set([m1(mon(S.day)), m1(add(mon(S.day), 6))])].map(m => '<option value="' + m + '"' + (m === S.month ? ' selected' : '') + '>' + mName(m) + '</option>').join('') + '</select>'
      + (D.admin ? '<select id="msRl" title="Working days of the month" aria-label="Working days">' + Object.keys(RULES).map(r => '<option value="' + r + '"' + (r === rule() ? ' selected' : '') + '>Working days: ' + RULES[r] + '</option>').join('') + '</select>' : '') + '<span class="sp"></span>'
      + (ed ? '<button class="btn' + (X.miss.length ? ' p' : '') + '" id="msRdB">WhatsApp sale' + (X.miss.length ? ' (' + X.miss.length + ' missing)' : '') + '</button>' : '') + (D.admin ? '<button class="btn" id="msTgB">Targets</button>' : '') + '<button class="btn" id="msPr">Print / PDF</button><button class="btn" id="msX">&#11015; Excel</button><button class="btn" id="msJ" title="The report as one picture, for WhatsApp or email">&#11015; JPG</button></div></div><div id="msPane">' + pane() + '</div>' + doc(X);
    const go2 = k => { if (!/^\d{4}-\d\d-\d\d$/.test(k)) return; S.day = k > today() ? today() : k; S.month = m1(S.day); load(); };
    $('msP').onclick = () => go2(add(S.day, -7)); $('msN').onclick = () => go2(add(S.day, 7)); $('msN').disabled = mon(S.day) >= mon(today()); $('msT').onclick = () => go2(add(today(), -1)); $('msD').onchange = e => go2(e.target.value);
    $('msM').onchange = e => { S.month = e.target.value; load(); };
    if ($('msRl')) $('msRl').onchange = async e => { try { await api('/rest/v1/rpc/ms_put_rule', {method: 'POST', body: {p_month: D.month, p_rule: e.target.value}}); D.rule = e.target.value; paint(); } catch (x) { alert('Not saved: ' + x.message); paint(); } };
    const open = p => { S.pane = S.pane === p ? '' : p; S.rdDay = S.rdDay || add(today(), -1); paint(); };
    if ($('msRdB')) $('msRdB').onclick = () => open('rd'); if ($('msTgB')) $('msTgB').onclick = () => open('tg');
    $('msPr').onclick = () => { const t = document.title; document.title = 'Monthly Sales ' + X.last; window.print(); setTimeout(() => document.title = t, 500); }; $('msX').onclick = () => xlsx(X); $('msJ').onclick = () => jpg(X);
    bindPane();
  }
  function bindPane() {
    if ($('msRd')) $('msRd').onchange = e => { S.rdDay = e.target.value || S.rdDay; S.month = m1(S.rdDay); if (mon(S.rdDay) !== mon(S.day)) S.day = S.rdDay; load(); };
    document.querySelectorAll('#msPane .ms-in').forEach(i => { i.onwheel = () => i.blur(); i.onchange = () => save(i); });
  }
  async function save(i) {
    const say = (t, bad) => { const m = $('msMsg'); if (m) { m.textContent = t; m.style.color = bad ? 'var(--danger)' : 'var(--ok)'; } }, raw = i.value.trim(), v = raw === '' ? null : Number(raw), rd = i.dataset.rd, D = S.D, k = S.rdDay; i.classList.remove('ok', 'bad');
    if (i.validity.badInput || v != null && !(v >= 0)) { i.classList.add('bad'); return say('Not saved: type a number of 0 or more.', true); }
    try {
      if (rd) { await api('/rest/v1/rpc/ms_put_rd', {method: 'POST', body: {p_day: k, p_key: rd, p_val: v}}); if (v == null) delete D.R[rd + k]; else D.R[rd + k] = {key: rd, day: k, val: v, by: me.full_name || me.username}; }
      else { await api('/rest/v1/rpc/ms_put_target', {method: 'POST', body: {p_month: D.month, p_key: i.dataset.tg, p_target: v}}); if (v == null) delete D.targets[i.dataset.tg]; else D.targets[i.dataset.tg] = v; }
      i.classList.add('ok'); say('Saved.'); const el = document.querySelector('#page .adoc.ms'); if (el && D === S.D) { const X = calc(); window.MS_X = X; el.outerHTML = doc(X); $('msX').onclick = () => xlsx(X); $('msJ').onclick = () => jpg(X); }   // the form stays as it is, so the next box keeps the cursor
    } catch (e) { i.classList.add('bad'); say('Not saved: ' + e.message, true); }
  }
  // ---------- Excel: as on the screen, totals and balance as formulas ----------
  function sheet(X) {   // the cells, merges and column widths: used by the Excel file and by the JPG
    const ext = {fmts: [[170, '#,##0;[Red](#,##0);"-"'], [171, '#,##0;(#,##0);"-"'], [172, '[Red]#,##0;[Color10]"+"#,##0;"-"'], [173, '0.0%']], fills: ['<fill><patternFill patternType="solid"><fgColor rgb="FFFFF1C2"/><bgColor indexed="64"/></patternFill></fill>'],
      xs: [[170, 0, 0, 1, 'right'], [170, 0, 6, 1, 'right'], [171, 1, 5, 1, 'right'], [172, 1, 3, 1, 'right'], [172, 1, 5, 1, 'right'], [173, 0, 0, 1, 'right'], [173, 1, 5, 1, 'right'], [170, 1, 3, 1, 'right']]};   // 23 number, 24 yellow, 25 total, 26 balance, 27 total balance, 28 %, 29 total %, 30 weekly target
    const T = (t, s) => ({t, s}), V = (v, s) => v == null ? {t: '', s} : {v: r2(v), s}, F = (f, v, s) => ({f, v: r2(v || 0), s}), L = 'ABCDEFGHIJKLMNOP', mg = [], perDay = (f, n, s) => f.day == null ? T('', s) : F(X.mRest ? 'MAX(0,N' + n + ')/' + X.mRest : '0', f.day, s);
    const g = [[T('Monthly Sales: target, sales and balance of the month', 1)], [T(mName(X.a) + ', week ' + dm(X.inM[0]) + ' to ' + dm(X.inM[X.inM.length - 1]) + ', sales up to ' + dm(X.last) + '. Yellow = WhatsApp group or ERP so far, not final.', 2)], [],
      [T('Operation', 3), T('Last Year Sale ' + mName(lyM(X.a)), 3), T('Unit', 3), T('Monthly Target', 3), ...X.all.map(k => T(k.slice(8) + '.' + k.slice(5, 7) + '.' + k.slice(2, 4), 3)), T('Cumulative Target 01.' + X.a.slice(5, 7) + ' to ' + X.last.slice(8) + '.' + X.last.slice(5, 7), 3), T('Cumulative Sales', 3), T('Balance of the month', 3), T('Per Day (' + X.mRest + ' days left)', 3), T('% of month target', 3)]];
    X.G.forEach(G => { const a = g.length + 1;
      G.R.forEach(r => { const n = g.length + 1, e = n + r.span - 1, f = r.f, one = !f; if (f && r.span > 1) 'BDLMNOP'.split('').forEach(c => mg.push(c + n + ':' + c + e));
        g.push([T(r.l.name, 4), one ? T('', 23) : V(f.ly, 23), T(r.l.unit, 4), one ? T('', 23) : V(f.T, 23), ...r.c.map(c => V(c.v, c.v != null && c.src !== 'erp' ? 24 : 23)),
          ...(one ? [T('', 23), T('', 23), T('', 26), T('', 23), T('', 28)] : [f.T == null ? T('', 23) : F('D' + n + '*' + X.mGone + '/' + X.wAll, f.cT, 23), F(r2(f.before) + '+SUM(E' + n + ':K' + e + ')', f.mtd, 23), f.T == null ? T('', 26) : F('D' + n + '-M' + n, f.bal, 26), perDay(f, n, 23), f.T ? {f: 'M' + n + '/D' + n, v: f.mtd / f.T, s: 28} : T('', 28)])]); });
      const z = g.length, n = z + 1, t = G.t, S1 = (c, v) => F('SUM(' + c + a + ':' + c + z + ')', v, 25);
      g.push([T(G.name + ' TOTAL', 17), S1('B', t.ly), T(G.unit, 17), S1('D', t.T), ...t.c.map((v, i) => S1(L[4 + i], v)), S1('L', t.cT), S1('M', t.mtd), t.T == null ? T('', 27) : F('D' + n + '-M' + n, t.bal, 27), perDay(t, n, 25), t.T ? {f: 'M' + n + '/D' + n, v: t.mtd / t.T, s: 29} : T('', 29)]); });
    g.push([], [T('Working days = ' + RTXT[rule()] + '. Cumulative Target = month target / ' + X.wAll + ' working days x ' + X.mGone + ' days passed. Balance = Monthly Target less Cumulative Sales (red = still to sell, green + = over the target). Per Day = Balance / ' + X.mRest + ' working days left.', 2)]);
    if (X.miss.length) g.push([T('Not received for ' + dm(X.yd) + ': ' + X.miss.join(', ') + '.', 2)]);
    return {g, mg, w: [27, 15, 8, 14, ...Array(7).fill(12.5), 15, 14, 14, 15, 11], ext};
  }
  function xlsx(X) { const s = sheet(X); return ccXlsx('Monthly Sales ' + X.last + '.xlsx', 'Monthly Sales', s.g, s.mg, s.w, 4, s.ext); }
  // ---------- JPG (v13.8, Oshan): one picture that looks like the Excel file, made from the same cells (sheet()), always in light colours ----------
  const JCSS = '.j{display:inline-block;box-sizing:border-box;padding:18px 20px;background:#fff;color:#000;font:13.4px/1.25 Calibri,Carlito,"Segoe UI",Roboto,Arial,sans-serif}.j h2{margin:0 0 3px;font-size:18.7px;font-weight:700;color:#1d1f63}.j p{margin:0;width:0;min-width:100%;font-size:12px;font-style:italic;color:#5a6b7d}.j p+p{margin-top:4px}.j table{border-collapse:collapse;margin:14px 0 12px}.j td,.j th{border:1px solid #c9d1dc;padding:2px 5px;height:21px;white-space:nowrap;vertical-align:middle;text-align:left}.j th{background:#1d1f63;color:#fff;font-weight:700;text-align:center;white-space:normal}.j .n{text-align:right;font-variant-numeric:tabular-nums}.j .t{background:#dce3ee;font-weight:700}.j .y{background:#fff1c2}.j .k{background:#eef3ff;font-weight:700}.j .r{color:#f00}.j .g{color:#008000}';
  const JCLS = {17: 't', 23: 'n', 24: 'n y', 25: 'n t', 26: 'n k', 27: 'n t', 28: 'n', 29: 'n t'};   // the Excel style numbers of sheet()
  function jCell(c) {   // the text and colour as the Excel number format shows them
    if (c.v == null) return [esc(c.t), ''];
    const v = c.v, b = Math.abs(v); if (c.s === 28 || c.s === 29) return [(v * 100).toFixed(1) + '%', '']; if (!v) return ['-', ''];
    if (c.s === 26 || c.s === 27) return v > 0 ? [money0(b), ' r'] : ['+' + money0(b), ' g']; return v < 0 ? ['(' + money0(b) + ')', c.s === 25 ? '' : ' r'] : [money0(b), ''];
  }
  function jDoc(X) {
    const {g, mg, w} = sheet(X), L = 'ABCDEFGHIJKLMNOP', sp = {}, no = {}, notes = g.slice(4).filter(r => r.length === 1);
    mg.forEach(m => { const [a, b] = m.split(':'), c = a[0], f = +a.slice(1), e = +b.slice(1); sp[a] = e - f + 1; for (let k = f + 1; k <= e; k++) no[c + k] = 1; });
    return '<h2>' + esc(g[0][0].t) + '</h2><p>' + esc(g[1][0].t) + '</p><table><thead><tr>' + g[3].map((c, i) => '<th style="min-width:' + Math.round(w[i] * 6.4 + 5) + 'px;max-width:' + Math.round(w[i] * 7.5 + 5) + 'px">' + esc(c.t) + '</th>').join('') + '</tr></thead><tbody>'
      + g.map((r, y) => y < 4 || r.length < 2 ? '' : '<tr>' + r.map((c, i) => { const k = L[i] + (y + 1); if (no[k]) return ''; const [t, q] = jCell(c); return '<td class="' + (JCLS[c.s] || '') + q + '"' + (sp[k] ? ' rowspan="' + sp[k] + '"' : '') + '>' + t + '</td>'; }).join('') + '</tr>').join('')
      + '</tbody></table>' + notes.map(r => '<p>' + esc(r[0].t) + '</p>').join('');
  }
  async function jpg(X) {
    const b = $('msJ'), h = document.createElement('div'); if (b) { b.disabled = true; b.textContent = 'Making JPG...'; await new Promise(r => setTimeout(r, 30)); }
    try {
      const st = JCSS, sh = h.attachShadow({mode: 'open'}); h.style.cssText = 'position:fixed;left:-20000px;top:0;width:6000px'; sh.innerHTML = '<style>' + st + '</style><div class="j">' + jDoc(X) + '</div>'; document.body.appendChild(h);
      const j = sh.querySelector('.j'), r = j.getBoundingClientRect(), w = Math.ceil(r.width) + 2, t = Math.ceil(r.height) + 2, k = 2.5;   // k = 2.5: sharp when it is zoomed on a phone
      const q = new XMLSerializer(), sy = document.createElement('style'); sy.textContent = st; const x = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w * k + '" height="' + t * k + '" viewBox="0 0 ' + w + ' ' + t + '"><foreignObject width="' + w + '" height="' + t + '"><div xmlns="http://www.w3.org/1999/xhtml">' + q.serializeToString(sy) + q.serializeToString(j) + '</div></foreignObject></svg>';
      const im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('the picture could not be drawn')); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x); });
      const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(t * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      const f = await new Promise((ok, no) => c.toBlob(v => v ? ok(v) : no(new Error('no picture was made')), 'image/jpeg', .93));
      const l = document.createElement('a'); l.href = URL.createObjectURL(f); l.download = 'Monthly Sales ' + X.last + '.jpg'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 6e4); return f;
    } catch (e) { alert('JPG not made: ' + e.message + '. Please use Print / PDF, or open the page in Chrome.'); }
    finally { h.remove(); if (b) { b.disabled = false; b.innerHTML = '&#11015; JPG'; } }
  }
  window.MS_TEST = {S, calc, sheet, xlsx, jpg, load};
  const card = m => '<div class="card mcard" data-mod="msales" data-go="items"><b>Sales Team &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div></div>';
  window.MODULE_PAGES = window.MODULE_PAGES || {}; window.MODULE_PAGES.msales = {items: load, dash: load, report: load, card};
})();
