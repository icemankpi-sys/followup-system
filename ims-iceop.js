// Iceman IMS v19.0 (2027-01-02, Oshan): main section "Ice Operation" with two parts, Sales and Production (Supabase/126, module 'iceop', admins only at first).
// Sales = ice tube KG per day (ERP; the newest days from the WhatsApp group until the ERP export is two days older than them, the rule of Monthly Sales) and Rs net from the ERP.
// Production = KG produced and damaged, typed per day; it stands beside the KG sold. No company figure is kept in this file.
(function () {
  const css = document.createElement('style');
  css.textContent = `
.io-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 12px}.io-bar .sp{flex:1}.io-bar select{padding:6px 8px}
.io-t{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}.io-t div{border:1px solid #c9d3de;border-top:3px solid #0b3c6f;border-radius:6px;padding:8px 10px;background:#fff;color:#0d1b2a}.io-t b{display:block;font-size:20px}.io-t span{font-size:12px;color:#5a6b7d}
.io-sc{overflow-x:auto}table.iot{border-collapse:collapse;width:100%;min-width:760px;color:#0d1b2a}table.iot th{background:#0b3c6f;color:#fff;border:1px solid #c9d3de;padding:6px;font-size:13px}table.iot td{border:1px solid #c9d3de;padding:4px 8px;font-size:13px;background:#fff}
table.iot .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}table.iot tr.su td{background:#f3f6fa}table.iot tr.tot td{background:#dfe8f5;font-weight:700}table.iot td.wa{background:#fff1c2}table.iot .dn{color:#b3261e}table.iot .up{color:#1b6e36}
table.iot td:first-child{white-space:nowrap}table.iot small{display:block;color:#b3261e}.adoc.io .io-in{width:110px;text-align:right;padding:4px 6px;background:#fff;color:#0d1b2a;border:1px solid #b8c4d2;color-scheme:light}.adoc.io .io-in.tx{width:100%;min-width:150px;text-align:left}.adoc.io .io-in.ok{border-color:#1b6e36;background:#e6f4ea}.adoc.io .io-in.bad{border-color:#b3261e;background:#fdecea}
.io-k{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:#0d1b2a}.io-k i{display:inline-block;width:12px;height:12px;margin-right:5px;vertical-align:-1px}.adoc.io{max-width:none;padding:16px 18px}.adoc.io svg{width:100%;height:auto;display:block}
@media print{.adoc.io .io-in,.adoc.io .io-in.tx{border:0;background:none!important;padding:0;width:100%;min-width:0}table.iot{min-width:0!important}table.iot td{padding:1px 8px!important}table.iot th,table.iot td,.io-k i,.io-t div{-webkit-print-color-adjust:exact;print-color-adjust:exact}.io-sc{overflow:visible!important}}`;
  document.head.appendChild(css);
  const L = [['ITC', 'Ice Tube Colombo', '#1d6fc4'], ['ITG', 'Ice Tube Galle', '#1a9a8a'], ['ITK', 'Ice Tube Kandy', '#e08a00']], FIRST = '2026-10-01', KG1 = '2026-12-01';
  const p2 = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), pd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const add = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return ymd(d); }, addM = (k, n) => { const d = pd(k); d.setMonth(d.getMonth() + n); return ymd(d); }, today = () => ymd(new Date()), m1 = k => k.slice(0, 7) + '-01';
  const dm = k => k.slice(8) + '-' + k.slice(5, 7) + '-' + k.slice(0, 4), dow = k => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][pd(k).getDay()], mName = k => pd(k).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'});
  const S = {month: '', D: null, seq: 0}, tot = a => { const b = a.filter(v => v != null); return b.length ? Math.round(b.reduce((s, v) => s + v, 0) * 100) / 100 : null; };
  const f0 = v => v == null ? '-' : v < 0 ? '(' + money0(-v) + ')' : money0(v), td = (v, c) => '<td class="n' + (c ? ' ' + c : '') + '">' + f0(v) + '</td>';
  async function load() {
    const my = ++S.seq, pg = page; S.month = S.month || m1(add(today(), -1)); if (!$('ioTop')) $('page').innerHTML = '<div class="hint">Loading...</div>';
    try {
      const d = await api('/rest/v1/rpc/ice_month', {method: 'POST', body: {p_month: S.month}}); if (my !== S.seq || mod !== 'iceop' || page !== pg) return;
      ['kg', 'rd', 'rs'].forEach(n => { const o = {}; d[n].forEach(([k, day, v]) => o[k + day] = Number(v)); d[n] = o; }); d.P = {}; d.prod.forEach(x => d.P[x.day] = {...x, kg: x.kg == null ? null : Number(x.kg), damaged: x.damaged == null ? null : Number(x.damaged)}); S.D = d; paint();
    } catch (e) { if (my === S.seq) $('page').innerHTML = '<div class="card err">Could not load Ice Operation: ' + esc(e.message) + '</div>'; }
  }
  function cell(k, day) {   // KG of one line and day: {v, wa}
    const D = S.D, e = D.kg[k + day], w = D.rd[k + day]; if (day < KG1 || day > today()) return {v: null};
    if ((D.asof || '') >= add(day, 2)) return {v: e == null ? null : e, lo: w > 0 && (e || 0) < w / 2 ? w : 0}; if (w != null) return {v: w, wa: 1}; return e > 0 ? {v: e, wa: 1} : {v: null};
  }
  function calc() {
    const a = S.month, end = add(addM(a, 1), -1), z = end < today() ? end : today(), days = []; for (let k = a; k <= z; k = add(k, 1)) days.push(k);
    let cum = 0; const R = days.map(k => { const c = L.map(l => cell(l[0], k)), kg = tot(c.map(x => x.v)), rs = tot(L.map(l => { const v = S.D.rs[l[0] + k]; return v == null ? null : v; })), p = S.D.P[k] || {}; cum += kg || 0;
      return {k, c, kg, rs, cum, p, d: p.kg == null || kg == null ? null : p.kg - (p.damaged || 0) - kg}; });
    const T = tot(['ITC', 'ITK'].map(k => S.D.targets[k] == null ? null : Number(S.D.targets[k]))), ly = tot(['ITC', 'ITK'].map(k => S.D.ly[k] == null ? null : Number(S.D.ly[k]))), both = R.filter(r => r.d != null);
    return {R, T, ly, line: L.map((l, i) => tot(R.map(r => r.c[i].v))), kg: tot(R.map(r => r.kg)), rs: tot(R.map(r => r.rs)), pr: tot(R.map(r => r.p.kg)), dmg: tot(R.map(r => r.p.damaged)), dif: tot(both.map(r => r.d)), both: both.length, miss: R.filter(r => r.p.kg == null && r.k < today()).length, a, z: days[days.length - 1]};
  }
  // columns per day; stacked (sales) or side by side (production and sales)
  function chart(R, ser, stack) {
    const W = 1200, H = 250, l = 60, t = 12, b = 24, h = H - t - b, n = pd(add(addM(S.month, 1), -1)).getDate(), w = (W - l - 8) / n, mx = Math.max(1, ...R.map(r => stack ? ser.reduce((s, x) => s + (x.v(r) || 0), 0) : Math.max(...ser.map(x => x.v(r) || 0)))), p = Math.pow(10, Math.floor(Math.log10(mx / 4))), st = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x * 4 >= mx), top = Math.ceil(mx / st) * st, Y = v => v / top * h; let g = '';
    for (let v = 0; v <= top + st / 9; v += st) g += '<line x1="' + l + '" x2="' + W + '" y1="' + (t + h - Y(v)) + '" y2="' + (t + h - Y(v)) + '" stroke="#dbe2ea"/><text x="' + (l - 8) + '" y="' + (t + h - Y(v) + 4) + '" text-anchor="end">' + money0(v) + '</text>';
    R.forEach((r, i) => { let u = 0; ser.forEach((x, j) => { const v = x.v(r); if (v > 0) { const bw = stack ? w * .7 : w * .38, X = l + i * w + (stack ? w * .15 : w * .1 + j * w * .4); g += '<rect x="' + X.toFixed(1) + '" y="' + (t + h - Y(u) - Y(v)).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Y(v).toFixed(1) + '" fill="' + x.c + '"><title>' + dm(r.k) + ' ' + x.n + ': ' + money0(v) + ' KG</title></rect>'; if (stack) u += v; } }); g += '<text x="' + (l + i * w + w / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + r.k.slice(8) + '</text>'; });
    return '<div class="io-k">' + ser.map(x => '<span><i style="background:' + x.c + '"></i>' + x.n + '</span>').join('') + '</div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="KG per day" font-size="12" fill="#44546a">' + g + '</svg>';
  }
  const tile = (k, v, s) => '<div><span>' + k + '</span><b>' + v + '</b><span>' + (s || '&nbsp;') + '</span></div>';
  const head = (X, t) => '<div class="adoc-h"><div><div class="adoc-co">Iceman · Ice Operation</div><h2 class="pt">' + t + '</h2><div class="hint">' + mName(X.a) + ' · up to ' + dm(X.z) + '</div></div></div>';
  function sales(X) {
    const bal = X.T == null ? null : X.T - (X.kg || 0);
    return '<div class="adoc io" data-official>' + head(X, 'Sales') + '<div class="io-t">' + tile('Sold this month (KG)', f0(X.kg), X.T ? Math.round((X.kg || 0) / X.T * 1000) / 10 + '% of the target' : '') + tile('Monthly target (KG)', f0(X.T), X.T == null ? 'not entered yet' : bal > 0 ? f0(bal) + ' KG to go' : 'target done') + tile('Same month last year (KG)', f0(X.ly), X.ly == null ? 'not loaded' : 'whole month') + tile('Sales value (Rs)', f0(X.rs), 'ERP, net without tax') + '</div>'
      + (X.kg ? chart(X.R, L.map((l, i) => ({n: l[1], c: l[2], v: r => r.c[i].v})), true) : '') + '<div class="io-sc" style="margin-top:12px"><table class="iot"><thead><tr><th>Date</th>' + L.map(l => '<th>' + l[1].replace('Ice Tube ', '') + ' (KG)</th>').join('') + '<th>Total (KG)</th><th>Month so far (KG)</th><th>Value (Rs)</th></tr></thead><tbody>'
      + X.R.map(r => '<tr' + (dow(r.k) === 'Sun' ? ' class="su"' : '') + '><td>' + dm(r.k) + ' ' + dow(r.k) + '</td>' + r.c.map(c => c.lo ? '<td class="n">' + f0(c.v) + '<small>WhatsApp: ' + f0(c.lo) + '</small></td>' : td(c.v, c.wa ? 'wa' : '')).join('') + td(r.kg) + td(r.cum || null) + td(r.rs) + '</tr>').join('')
      + '<tr class="tot"><td>Total</td>' + X.line.map(v => td(v)).join('') + td(X.kg) + '<td></td>' + td(X.rs) + '</tr></tbody></table></div><div class="adoc-n"><ol><li>KG from the ERP. Yellow = draft for the newest days: the WhatsApp group figure, or the ERP so far. A red WhatsApp figure = the ERP has less than half of it, so that day may not be fully in the ERP yet; the total uses the ERP figure, as Monthly Sales does.</li><li>The target is for Colombo and Galle together plus Kandy; it is entered in Monthly Sales.</li><li>Value (Rs) has only what is posted in the ERP (last export ' + (S.D.asof ? dm(S.D.asof) : '-') + '), so the newest days can be low.</li>' + (X.a < KG1 ? '<li>KG is loaded from December 2026; before that only the value in Rs is shown.</li>' : '') + '</ol></div></div>';
  }
  const inp = (r, f, t) => '<input class="io-in' + (t ? ' tx' : '') + '" data-d="' + r.k + '" data-f="' + f + '" aria-label="' + t + f + ' ' + dm(r.k) + '" ' + (t ? 'maxlength="300"' : 'type="number" min="0" step="0.01"') + ' value="' + esc(r.p[f] == null ? '' : r.p[f]) + '">';
  function prodTop(X) { return '<div class="io-t">' + tile('Produced (KG)', f0(X.pr), X.miss ? X.miss + ' day' + (X.miss > 1 ? 's' : '') + ' not entered' : 'every day entered') + tile('Damaged (KG)', f0(X.dmg), X.pr && X.dmg != null ? Math.round(X.dmg / X.pr * 1000) / 10 + '% of production' : '') + tile('Sold (KG)', f0(X.kg), 'from the Sales part') + tile('Difference (KG)', f0(X.dif), X.both ? 'on the ' + X.both + ' day' + (X.both > 1 ? 's' : '') + ' with both figures' : 'no day has both figures') + '</div>'
    + (X.pr || X.kg ? chart(X.R, [{n: 'Produced', c: '#1b6e36', v: r => r.p.kg}, {n: 'Sold', c: '#1d6fc4', v: r => r.kg}], false) : ''); }
  const dif = r => r.d == null ? '-' : '<span class="' + (r.d < 0 ? 'dn' : 'up') + '">' + f0(r.d) + '</span>', foot = X => '<td>Total</td>' + td(X.pr) + td(X.dmg) + td(X.kg) + td(X.dif) + '<td></td><td></td>';
  function prod(X) {
    return '<div class="adoc io" data-official>' + head(X, 'Production') + '<div id="ioPT">' + prodTop(X) + '</div><div class="hint noprint" style="margin:10px 0 4px">Type the figure and press Tab: it saves at once. Empty = not entered; 0 = no production that day. <b id="ioMsg" role="status"></b></div><div class="io-sc"><table class="iot"><thead><tr><th>Date</th><th>Produced (KG)</th><th>Damaged (KG)</th><th>Sold (KG)</th><th>Difference (KG)</th><th>Remark</th><th>Entered by</th></tr></thead><tbody>'
      + X.R.slice().reverse().map(r => '<tr' + (dow(r.k) === 'Sun' ? ' class="su"' : '') + '><td>' + dm(r.k) + ' ' + dow(r.k) + '</td><td class="n">' + inp(r, 'kg', '') + '</td><td class="n">' + inp(r, 'damaged', '') + '</td>' + td(r.kg) + '<td class="n" id="ioD' + r.k + '">' + dif(r) + '</td><td>' + inp(r, 'note', 'Remark ') + '</td><td class="hint" id="ioB' + r.k + '">' + esc(r.p.by || '') + '</td></tr>').join('')
      + '<tr class="tot" id="ioF">' + foot(X) + '</tr></tbody></table></div><div class="adoc-n"><ol><li>Difference = produced less damaged less sold that day. It is not the stock: the opening stock is not in it, and ice made one day can be sold the next day.</li></ol></div></div>';
  }
  function paint() {
    const X = calc(), isP = page === 'dash', ms = []; for (let k = m1(today()); k >= FIRST; k = addM(k, -1)) ms.push(k); window.IO_X = X;
    $('page').innerHTML = '<div id="ioTop" class="noprint io-bar"><button class="btn" id="ioP">&lsaquo; Month</button><select id="ioM" aria-label="Month">' + ms.map(k => '<option value="' + k + '"' + (k === S.month ? ' selected' : '') + '>' + mName(k) + '</option>').join('') + '</select><button class="btn" id="ioN">Month &rsaquo;</button><span class="sp"></span><button class="btn" id="ioPr">Print / PDF</button><button class="btn" id="ioX">&#11015; Excel</button></div>' + (isP ? prod(X) : sales(X));
    const to = k => { S.month = k; load(); }; $('ioM').onchange = e => to(e.target.value); $('ioP').disabled = S.month <= FIRST; $('ioN').disabled = S.month >= m1(today()); $('ioP').onclick = () => to(addM(S.month, -1)); $('ioN').onclick = () => to(addM(S.month, 1));
    $('ioPr').onclick = () => { const t = document.title; document.title = 'Ice Operation ' + (isP ? 'Production ' : 'Sales ') + S.month.slice(0, 7); window.print(); setTimeout(() => document.title = t, 500); }; $('ioX').onclick = () => xlsx(calc(), isP);
    document.querySelectorAll('#page .io-in').forEach(i => { if (i.type === 'number') i.onwheel = () => i.blur(); i.onchange = () => save(i); });
  }
  let chain = Promise.resolve();   // one save after the other, so two boxes of one day never overwrite each other
  function save(i) {
    const D = S.D, k = i.dataset.d, f = i.dataset.f, raw = i.value.trim(), v = raw === '' ? null : f === 'note' ? raw : Number(raw), say = (t, bad) => { const m = $('ioMsg'); if (m) { m.textContent = t; m.style.color = bad ? 'var(--danger)' : 'var(--ok)'; } }; i.classList.remove('ok', 'bad');
    if (f !== 'note' && (i.validity.badInput || v != null && !(v >= 0))) { i.classList.add('bad'); return say('Not saved: type a number of 0 or more.', true); }
    return chain = chain.then(async () => {
      const p = {kg: null, damaged: null, note: null, ...(D.P[k] || {}), [f]: v};
      try { await api('/rest/v1/rpc/ice_put_production', {method: 'POST', body: {p_day: k, p_kg: p.kg, p_damaged: p.damaged, p_note: p.note}}); }
      catch (e) { i.classList.add('bad'); return say('Not saved (' + dm(k) + '): ' + e.message, true); }
      p.by = me.full_name || me.username; if (p.kg == null && p.damaged == null && p.note == null) delete D.P[k]; else D.P[k] = p; i.classList.add('ok'); say('Saved ' + dm(k) + '.');
      if (D !== S.D || !$('ioPT') || page !== 'dash') return; const X = calc(), r = X.R.find(x => x.k === k); $('ioPT').innerHTML = prodTop(X); $('ioF').innerHTML = foot(X); $('ioD' + k).innerHTML = dif(r); $('ioB' + k).textContent = r.p.by || '';
    });
  }
  function xlsx(X, isP) {
    if (!window.ccXlsx) return alert('Excel is not ready. Reload the page and try again.');
    const ext = {fmts: [[170, '#,##0;[Red](#,##0);"-"']], fills: ['<fill><patternFill patternType="solid"><fgColor rgb="FFFFF1C2"/><bgColor indexed="64"/></patternFill></fill>'], xs: [[170, 0, 0, 1, 'right'], [170, 0, 6, 1, 'right'], [170, 1, 5, 1, 'right']]}, T = (t, s) => ({t, s}), V = (v, s) => v == null ? {t: '', s} : {v, s}, F = (f, v, s) => ({f, v: v || 0, s}), a = 5, z = 4 + X.R.length, sum = (c, v) => F('SUM(' + c + a + ':' + c + z + ')', v, 25);
    const g = [[T('Ice Operation: ' + (isP ? 'Production' : 'Sales'), 1)], [T(mName(X.a) + ', up to ' + dm(X.z) + (isP ? '. Difference = produced less damaged less sold (not the stock).' : '. Yellow = draft for the newest days (WhatsApp group, or the ERP so far).'), 2)], [], (isP ? ['Date', 'Produced (KG)', 'Damaged (KG)', 'Sold (KG)', 'Difference (KG)', 'Remark'] : ['Date', ...L.map(l => l[1] + ' (KG)'), 'Total (KG)', 'Month so far (KG)', 'Value (Rs)']).map(t => T(t, 3))];
    X.R.forEach((r, i) => { const n = a + i, d = T(dm(r.k) + ' ' + dow(r.k), 4); g.push(isP ? [d, V(r.p.kg, 23), V(r.p.damaged, 23), V(r.kg, 23), r.d == null ? T('', 23) : F('B' + n + '-C' + n + '-D' + n, r.d, 23), T(r.p.note || '', 4)] : [d, ...r.c.map(c => V(c.v, c.wa ? 24 : 23)), r.kg == null ? T('', 23) : F('SUM(B' + n + ':D' + n + ')', r.kg, 23), F('SUM(E$' + a + ':E' + n + ')', r.cum, 23), V(r.rs, 23)]); });
    g.push(isP ? [T('Total', 17), sum('B', X.pr), sum('C', X.dmg), sum('D', X.kg), sum('E', X.dif), T('', 17)] : [T('Total', 17), ...'BCD'.split('').map((c, i) => sum(c, X.line[i])), sum('E', X.kg), T('', 17), sum('G', X.rs)]);
    return ccXlsx('Ice Operation ' + (isP ? 'Production ' : 'Sales ') + X.a.slice(0, 7) + '.xlsx', isP ? 'Production' : 'Sales', g, [], isP ? [18, 15, 15, 15, 16, 40] : [18, 20, 20, 20, 15, 18, 18], 4, ext);
  }
  const card = m => '<div class="card mcard" data-mod="iceop" data-go="items"><b>' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div></div>';
  window.MODULE_PAGES = window.MODULE_PAGES || {}; window.MODULE_PAGES.iceop = {items: load, dash: load, card};
})();