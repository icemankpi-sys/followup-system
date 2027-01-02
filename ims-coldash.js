// Iceman IMS v21.0 (2027-01-02, Oshan): Account > Daily Collection with the Outstanding interface.
// dashboard.html loads this file only when it is opened with ?set=col; it then shows these reports instead of the Outstanding ones and uses the
// same top bar: Print / PDF, Excel (with design), Current View, CSV, Present. Figures: bk_view / bk_top (bank statements, Supabase/131-132) and,
// for a day without a statement, what the accountants typed in the old Daily Collection (cc_daily; italic and underlined).
// No account number, name or figure is kept in this public file. Runs as COLD inside dashboard.html and uses its globals at run time.
(function () {
  const REP = [['dcol', 'Daily Collection', 'Every day of the month by operation and bank account; click a figure for its receipts', 'DC'],
    ['wcol', 'Weekly Collection', 'One week, Monday to Sunday, on one A4 page; the current week can be printed before it is complete', 'WC'],
    ['bst', 'Bank Statements', 'Last statement day of each account, and money that is not from customers', 'BS']];
  const p2 = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), pd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const add = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return ymd(d); }, mon = k => add(k, -((pd(k).getDay() + 6) % 7)), dw = k => pd(k).toLocaleString('en-US', {weekday: 'short'}), dm = k => k.slice(8) + '-' + k.slice(5, 7), today = () => ymd(new Date());
  const r2 = v => Math.round(v * 100) / 100, sm = a => r2(a.reduce((s, v) => s + (v || 0), 0)), mName = m => pd(m + '-01').toLocaleString('en-US', {month: 'long', year: 'numeric'}), m1 = v => (v / 1e6).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const ONM = {MT: 'Modern Trade Colombo', MTK: 'Modern Trade Kandy', ICE: 'Ice Tube', AMB: 'Ambewela', CBL: 'CBL (all)', DEP: 'GT Gothatuwa', KDY: 'GT Kandy', PLT: 'PLT', JFN: 'Jaffna'}, onm = o => ONM[o] || o;
  const OC = {MT: [37, 125, 224], MTK: [106, 76, 226], ICE: [0, 184, 148], AMB: [242, 166, 0], CBL: [238, 110, 165], DEP: [244, 114, 48], KDY: [0, 150, 40], PLT: [236, 70, 71], JFN: [120, 125, 140]}, oc = o => OC[o] || [120, 125, 140], hex = o => '#' + oc(o).map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  const mix = (o, b, a) => 'rgb(' + oc(o).map((x, i) => Math.round(x * a + b[i] * (1 - a))).join(',') + ')', W3 = [255, 255, 255], D3 = [17, 26, 43];
  const sty = (o, acc) => ' style="--co:' + hex(o) + ';--bl:' + mix(o, W3, acc ? .09 : .25) + ';--bd:' + mix(o, D3, acc ? .12 : .32) + '"';   // one light colour per operation, its accounts lighter
  const WAYS = {cheque: 'Cheque', online: 'Bank transfer', cash: 'Cash', card: 'Card', other: 'Not clear'};
  const S = {m: '', w: '', by: 'acc', op: '', day: '', lane: 0, D: null, a: '', b: '', first: '', gx: null, top: null, seq: 0, tq: 0};

  const css = document.createElement('style');
  css.textContent = `
body.col #wsel,body.col #dsel,body.col #cmXl,body.col label:has(#oCur),body.col label:has(#oMcc),body.col label:has(#oNoCg),body.col label:has(#oSub),body.col label:has(#oHeat){display:none!important}
#colCtl{display:inline-flex;gap:6px;flex-wrap:wrap}
table.colt td,table.colt th{font-size:16px;padding:5px 9px} table.colt th{line-height:1.2} table.colt th.d{cursor:pointer} table.colt th.d:hover{filter:brightness(1.3)} table.colt th.on{box-shadow:inset 0 -5px 0 #f9a825}
table.colt tr.co td,table.colt tr.ca td{background:var(--bl)} :root[data-theme="dark"] table.colt tr.co td,:root[data-theme="dark"] table.colt tr.ca td{background:var(--bd)}
table.colt tr.co td{font-weight:700;border-top:2px solid var(--mute)} table.colt tr.co td.c{font-weight:800;cursor:pointer;font-size:17px} table.colt tr.co td.c:hover{text-decoration:underline} table.colt tr.ca td.c{font-weight:500;padding-left:26px}
table.colt td.c .cd{display:inline-block;background:var(--co);color:#fff;border-radius:10px;padding:0 8px;font-size:12px;font-weight:700;margin-left:8px;text-shadow:0 0 2px rgba(0,0,0,.5)} table.colt td.c .an{display:block;font-size:12.5px;color:var(--mute);font-weight:400}
table.colt td.ty{font-style:italic;text-decoration:underline dotted;text-underline-offset:3px} table.colt td.q,table.colt td.nf{color:var(--mute);font-weight:400;text-align:right} table.colt td.nf{font-size:13px} table.colt td.nf[colspan]{text-align:left} table.colt td[data-ck]{cursor:pointer} table.colt td[data-ck]:hover{outline:2px solid var(--co);outline-offset:-2px} table.colt td.on{outline:3px solid #f9a825;outline-offset:-3px}
table.colt td.g1,table.colt th.g1{border-left:2px solid var(--ink)} table.colt td.up{color:#2e7d32;font-weight:700} table.colt td.dn{color:#c62828;font-weight:700} :root[data-theme="dark"] table.colt td.up{color:#81c784} :root[data-theme="dark"] table.colt td.dn{color:#ef9a9a} table.colt tr.total td.nf{color:var(--ink)} table.colt tr.total td{font-size:17px}
.colsc{overflow-x:auto;margin-top:14px;padding-bottom:4px} .colsc table.colt{width:max-content;min-width:100%;border-collapse:separate;border-spacing:0} .colsc table.colt td,.colsc table.colt th{border-width:0 1px 1px 0}
.colsc table.colt tr.co td{border-top-width:2px} .colsc td.c,.colsc tr.total td:first-child,.colsc th:first-child{position:sticky;left:0;z-index:2;min-width:330px;max-width:330px;white-space:normal} .colsc td.c{border-left-width:6px!important} .colsc .tt2{position:sticky;left:330px;z-index:2;border-right:3px solid var(--mute)!important;font-weight:800!important} .colsc tr.total td{border-top:3px double var(--ink)}
.colprt{display:none} body.colpr .colsc{display:none!important} body.colpr .colprt{display:block}
.colch{margin-top:14px} .colch svg{display:block;width:100%} .colch .lgd{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:14px;margin:4px 0 2px} .colch .lgd i{display:inline-block;width:13px;height:13px;border-radius:3px;margin-right:6px;vertical-align:-1px} .colch .lgd u{display:inline-block;width:20px;border-top:3px solid var(--mute);margin-right:6px;vertical-align:4px}
.colch text{font-size:13px;fill:var(--mute)} .colch text.b{font-weight:700;fill:var(--ink)} .colch .gl{stroke:var(--grid)} .colch .ax{stroke:var(--axis)} .colch .hit{fill:transparent;cursor:pointer} .colch .hit:hover{fill:rgba(127,150,180,.18)} .colch .hit.on{fill:rgba(249,168,37,.25)}
.col2{display:grid;grid-template-columns:2fr 1fr;gap:18px;margin-top:20px;align-items:start} .col2 h3,.colh{margin:0 0 6px;font-size:19px} .colh{margin-top:20px} table.colr th{font-size:14px;padding:4px 8px} table.colr td{font-size:14.5px;padding:4px 8px} table.colr td.x{white-space:normal;overflow-wrap:anywhere;max-width:560px}
.colwk{display:inline-block;background:#fff3cd;color:#5d4300;border-radius:8px;padding:3px 14px;font-size:15px;font-weight:700;margin-top:6px} .colwk.ok{background:#d9f5e6;color:#14532d}
body.colm .tiles{grid-template-columns:1fr 1fr!important} body.colm .col2{grid-template-columns:1fr} body.colm .col2>div{overflow-x:auto} body.colm .colw{overflow-x:auto} body.colm .colsc td.c,body.colm .colsc tr.total td:first-child,body.colm .colsc th:first-child{min-width:215px;max-width:215px} body.colm .colsc .tt2{left:215px} body.colm .foot{display:block}
@media print{.colsc{display:none!important} .colprt{display:block} .colpg+.colpg{break-before:page} .colpg h3{font-size:13px;margin:0 0 4px} table.colt tr{break-inside:avoid} body.col .tiles{margin:8px 0;gap:8px} body.col .tile{padding:4px 10px} body.col .tile .p{font-size:11px} body.col .foot{font-size:10px;margin-top:6px} .col2{break-before:page} body.wcol .col2{display:none!important} .colch{margin-top:8px;break-inside:avoid;padding:4px 10px} .colwk{font-size:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact} .colch .lgd{font-size:11px} .colch .hit{display:none}}
body.colpr.wcol .col2{display:none} .colpr table.colt td,.colpr table.colt th{padding:3px 6px} .colpr table.colt td.c{white-space:nowrap}`;

  // ---------- data ----------
  const get = (f, o) => api('/rest/v1/rpc/' + f + '?' + Object.keys(o).filter(k => o[k] != null && o[k] !== '').map(k => k + '=' + encodeURIComponent(o[k])).join('&'));
  const wk = () => curReport === 'wcol', cov = (l, k) => S.D.files.some(f => f[0] === l.id && f[1] <= k && f[2] >= k), cell = (l, k) => S.D.v[l.id + '|' + k];
  const typed = (l, k) => { if (cell(l, k) || cov(l, k)) return null; const v = S.D.ty[l.id + '|' + k]; return v == null ? null : v; }, val = (l, k) => { const v = cell(l, k); return v ? v.s : cov(l, k) ? 0 : typed(l, k); };
  const tot = (ls, ks) => { const v = ls.flatMap(l => ks.map(k => val(l, k))).filter(x => x != null); return v.length ? sm(v) : null; }, typT = (ls, ks) => sm(ls.flatMap(l => ks.map(k => typed(l, k) || 0)));
  const days = () => { const o = []; for (let k = S.a; k <= S.b; k = add(k, 1)) o.push(k); return o; }, lanes = () => S.D.lanes.filter(l => !S.op || l.operation === S.op), groups = () => { const m = new Map(); lanes().forEach(l => { if (!m.has(l.operation)) m.set(l.operation, []); m.get(l.operation).push(l); }); return [...m.entries()]; };
  const months = () => { const o = []; for (let m = today().slice(0, 7); m >= S.first.slice(0, 7); m = add(m + '-01', -1).slice(0, 7)) o.push(m); return o; }, weeks = () => { const o = []; for (let w = mon(today()); w >= mon(S.first); w = add(w, -7)) o.push(w); return o; };
  const wName = w => 'Mon ' + dm(w) + ' to Sun ' + dm(add(w, 6)) + (w === mon(today()) ? ' (this week)' : '');

  async function start() {
    document.body.classList.add('col'); document.head.appendChild(css); document.querySelector('#side .sh b').textContent = 'Daily Collection · Reports'; document.querySelector('#side .note').textContent = 'Bank statements are uploaded with the button above this screen.';
    document.title = 'Daily Collection'; $('accTag').hidden = true;
    try {
      const t = today(), [D, o1] = await Promise.all([get('bk_view', {p_from: add(t, -45), p_to: t}), api('/rest/v1/cc_daily?select=day&amount=not.is.null&order=day&limit=1')]); if (!D.lanes.length) { $('msg').textContent = 'You have no Daily Collection access yet. Ask the Admin.'; return; }
      const to = D.files.map(f => f[2]).sort(); S.first = D.files.map(f => f[1]).concat(o1.map(x => x.day)).sort()[0] || t; $('units').options[0].text = 'Rs'; const last = to[to.length - 1] || t; S.m = last.slice(0, 7); S.w = mon(last); dates = [last];
    } catch (e) { $('msg').textContent = 'Could not load: ' + e.message; return; }
    await load();
  }
  async function load() {
    const my = ++S.seq; $('msg').textContent = ''; if (wk()) { S.a = S.w; S.b = add(S.w, 6); } else { S.a = S.m + '-01'; const d = pd(S.a); S.b = ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
    const from = wk() ? add(S.a, -7) : S.a, rg = '&day=gte.' + from + '&day=lte.' + S.b; if (S.day && (S.day < S.a || S.day > S.b)) S.day = '';
    try { const [D, ty, ln] = await Promise.all([get('bk_view', {p_from: from, p_to: S.b}), apiAll('/rest/v1/cc_daily?select=lane_id,day,amount&amount=not.is.null' + rg + '&order=lane_id,day'), api('/rest/v1/cc_lanes?select=id,department&order=id')]); if (my !== S.seq) return;
      D.v = {}; D.days.forEach(x => { const k = x[0] + '|' + x[1], o = D.v[k] = D.v[k] || {s: 0, n: 0, w: {}}; o.s = r2(o.s + Number(x[3])); o.n += x[4]; o.w[x[2]] = Number(x[3]); });
      D.ty = {}; ty.forEach(x => D.ty[x.lane_id + '|' + x.day] = Number(x.amount)); D.co = {}; ln.forEach(x => D.co[x.id] = x.department || ''); S.D = D; if (S.op && !D.lanes.some(l => l.operation === S.op)) S.op = '';
    } catch (e) { if (my === S.seq) $('msg').textContent = 'Could not load: ' + e.message; return; }
    S.top = null; render(); receipts();
  }
  async function receipts() {
    const my = ++S.tq; if (curReport === 'bst' || (wk() && !S.day)) return;
    try { const r = await get('bk_top', {p_from: S.day || S.a, p_to: S.day || S.b, p_op: S.op || (S.cop || null), p_lane: S.lane || null, p_n: S.day ? 300 : 12}); if (my !== S.tq) return; S.top = r; render(); } catch (e) { if (my === S.tq) $('msg').textContent = 'Could not load the receipts: ' + e.message; }
  }

  // ---------- the top bar ----------
  function bar() {
    const o = (v, n, c) => '<option value="' + esc(v) + '"' + (v === c ? ' selected' : '') + '>' + esc(n) + '</option>', O = [...new Set(S.D.lanes.map(l => l.operation))];
    $('colCtl').innerHTML = (wk() ? '<select data-c="w" title="Week: Monday to Sunday">' + weeks().map(w => o(w, wName(w), S.w)).join('') + '</select>' : '<select data-c="m" title="Month">' + months().map(m => o(m, mName(m), S.m)).join('') + '</select>')
      + (curReport === 'bst' ? '' : '<select data-c="op" title="Operation">' + o('', 'All operations', S.op) + O.map(x => o(x, onm(x), S.op)).join('') + '</select><select data-c="by" title="Rows">' + o('acc', 'With bank accounts', S.by) + o('op', 'Operations only', S.by) + '</select>') + (S.op ? '<button data-all>← All operations</button>' : '');
  }
  function set(c, v) { if (c === 'm' || c === 'w') { S[c] = v; S.day = ''; S.lane = 0; S.cop = ''; S.gx = null; load(); } else { S[c] = v; S.day = ''; S.lane = 0; S.cop = ''; S.top = null; render(); receipts(); } }
  function step(k) { if (!S.D) return; const L = wk() ? weeks() : months(), c = wk() ? 'w' : 'm', i = L.indexOf(S[c]) + k; if (i >= 0 && i < L.length) set(c, L[i]); }
  document.addEventListener('change', e => { const s = e.target.closest('#colCtl [data-c]'); if (s) { set(s.dataset.c, s.value); s.blur(); } });
  document.addEventListener('click', e => {
    if (!S.D) return; if (e.target.closest('#colCtl [data-all]')) return set('op', '');
    const h = e.target.closest('#board [data-ck]'); if (h) { const k = h.dataset.ck, l = Number(h.dataset.cl) || 0, o = h.dataset.co || ''; const same = S.day === k && S.lane === l && (S.cop || '') === o; S.day = same ? '' : k; S.lane = same ? 0 : l; S.cop = same ? '' : o; S.top = null; render(); receipts(); return; }
    const n = e.target.closest('#board [data-cn]'); if (n) set('op', S.op === n.dataset.cn ? '' : n.dataset.cn);
  });

  // ---------- chart: one column per day, stacked by operation ----------
  const CHART = false;   // Oshan 2027-01-02: no column chart above the table (true = back, on the screen and in Current View)
  function chart(K, G, H, old) {
    if (!CHART) return '';
    const W = 1560, L = 62, R = 8, T = 24, B = 40, pw = W - L - R, ph = H - T - B, t = K.map(k => tot(G.flatMap(g => g[1]), [k])), P = old ? K.map(k => tot(G.flatMap(g => g[1]), [add(k, -7)])) : [], mx = Math.max(...t, ...P, 1);
    const e = Math.pow(10, Math.floor(Math.log10(mx / 5))), st = [1, 2, 5, 10].map(x => x * e).find(x => mx / x <= 6), top = Math.ceil(mx / st) * st, Y = v => T + ph - v / top * ph, sw = pw / K.length, bw = Math.min(sw * .68, 96); let g = '';
    for (let v = 0; v <= top + 1; v += st) g += '<line class="' + (v ? 'gl' : 'ax') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + (v ? (v / 1e6).toLocaleString('en-US') + ' Mn' : '0') + '</text>';
    K.forEach((k, i) => { const x = L + sw * i + (sw - bw) / 2, c = L + sw * (i + .5); let y = T + ph;
      G.forEach(([o, ls]) => { const v = tot(ls, [k]) || 0; if (v <= 0) return; const h = v / top * ph; y -= h; g += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h - (h > 4 ? 1.5 : 0), .8).toFixed(1) + '" fill="' + hex(o) + '"/>'; });
      if (P[i]) g += '<line x1="' + (x - 6) + '" x2="' + (x + bw + 6) + '" y1="' + Y(P[i]) + '" y2="' + Y(P[i]) + '" stroke="var(--mute)" stroke-width="3"/>';
      if (t[i] > 0) g += '<text class="b" x="' + c + '" y="' + (Math.min(y, P[i] && Math.abs(Y(P[i]) - y) < 18 ? Y(P[i]) : y) - 6) + '" text-anchor="middle">' + m1(t[i]) + (old ? ' Mn' : '') + '</text>'; else if (t[i] == null && old) g += '<text x="' + c + '" y="' + (T + ph - 8) + '" text-anchor="middle">no figures yet</text>';
      g += '<text class="b" x="' + c + '" y="' + (T + ph + 17) + '" text-anchor="middle">' + (old ? dw(k) + ' ' + dm(k) : Number(k.slice(8))) + '</text>' + (old ? '' : '<text x="' + c + '" y="' + (T + ph + 33) + '" text-anchor="middle">' + dw(k) + '</text>')
        + '<rect class="hit' + (S.day === k ? ' on' : '') + '" data-ck="' + k + '" data-tip="' + k + '" x="' + (L + sw * i) + '" y="' + T + '" width="' + sw + '" height="' + (ph + B) + '"/>'; });
    return '<div class="tpanel colch"><h3>' + (old ? 'Collection of the week, day by day (Rs Mn)' : 'Collection day by day (Rs Mn)') + '</h3><div class="lgd">' + G.filter(x => tot(x[1], K)).map(x => '<span><i style="background:' + hex(x[0]) + '"></i>' + esc(onm(x[0])) + '</span>').join('') + (P.some(x => x) ? '<span><u></u>Same day last week</span>' : '') + '</div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Collection by day">' + g + '</svg></div>';
  }
  document.addEventListener('mousemove', e => { const h = e.target.closest && e.target.closest('#board [data-tip]'), t = $('ttip'); if (!h || !S.D) { if (t && !t.hidden) t.hidden = true; return; } const k = h.dataset.tip;
    t.innerHTML = '<b>' + dw(k) + ' ' + dm(k) + '</b>' + groups().map(([o, ls]) => [o, tot(ls, [k])]).filter(x => x[1]).map(x => '<div class="r"><span><i style="background:' + hex(x[0]) + '"></i>' + esc(onm(x[0])) + '</span><span>' + Math.round(x[1]).toLocaleString('en-US') + '</span></div>').join('') + '<div class="r"><b>Total</b><b>' + Math.round(tot(lanes(), [k]) || 0).toLocaleString('en-US') + '</b></div>';
    t.hidden = false; t.style.left = Math.min(e.clientX + 16, innerWidth - t.offsetWidth - 8) + 'px'; t.style.top = Math.min(e.clientY + 14, innerHeight - t.offsetHeight - 8) + 'px'; });

  // ---------- tables ----------
  const some = (l, K) => K.some(k => val(l, k) != null);
  function table(G, K, all, o) {   // o.w = week layout (A/C column, Total and last week at the end); else Total first
    const num = (v, c, id, x) => '<td class="n ' + c + (CS.has('#col|' + id) ? ' cs' : '') + '" data-cell="#col|' + id + '" data-v="' + v + '"' + (x || '') + '>' + money(v) + '</td>';
    const day = (ls, k, op, l) => { const v = tot(ls, [k]); if (v == null) return '<td class="nf">' + (k > today() ? '' : 'no file') + '</td>'; if (!v) return '<td class="q">-</td>'; const on = S.day === k && S.lane === (l || 0) && (S.cop || '') === op;
      return num(v, (typT(ls, [k]) ? 'ty' : '') + (on ? ' on' : ''), (op || 'T') + (l || '') + '|' + k, ' data-ck="' + k + '" data-co="' + esc(op) + '" data-cl="' + (l || '') + '"'); };
    const sumC = (ls, id) => { const v = tot(ls, K); return v == null ? '<td class="n g1 tt2">-</td>' : num(v, 'g1 tt2', id + '|T'); };
    const cmp = (ls, id) => { let a = 0, b = 0, n = 0; ls.forEach(l => K.forEach(k => { const x = val(l, k), y = val(l, add(k, -7)); if (x != null) { a += x; b += y || 0; if (y != null) n++; } })); if (!n || !b) return '<td class="nf g1"></td><td class="nf"></td><td class="nf"></td>'; a = r2(a); b = r2(b); const d = r2(a - b), c = d > .5 ? 'up' : d < -.5 ? 'dn' : '';
      return num(b, 'g1', id + '|L') + '<td class="n ' + c + '" data-v="' + d + '">' + (d > .5 ? '+' : d < -.5 ? '−' : '') + money(Math.abs(d)) + '</td><td class="n ' + c + '">' + (d >= 0 ? '+' : '−') + Math.abs(d / b * 100).toFixed(1) + '%</td>'; };
    const row = (cls, st, nm, ac, ls, op, l, id) => '<tr class="' + cls + '"' + st + '>' + nm + (o.w ? '<td data-x="' + ac + '">' + ac + '</td>' : sumC(ls, id)) + K.map(k => day(ls, k, op, l)).join('') + (o.w ? sumC(ls, id) + cmp(ls, id) : '') + '</tr>';
    const cn = (op, nc) => '<td class="c" data-x="' + esc(onm(op)) + '" ' + (nc ? 'data-cn="' + esc(op) + '" title="Click: only this operation"' : '') + '>' + esc(onm(op)) + ' <span class="cd">' + esc(op) + '</span></td>', an = l => '<td class="c" data-x="   ' + esc(l.name + (o.w ? '' : '  ' + l.acc_no)) + '">' + esc(l.name) + (o.w ? '' : o.p ? ' <span style="color:var(--mute);font-weight:400">' + esc(l.acc_no) + '</span>' : '<span class="an">A/C ' + esc(l.acc_no) + (S.D.co[l.id] ? ' · ' + esc(S.D.co[l.id]) : '') + '</span>') + '</td>';
    const none = (cls, st, nm, ac, tx) => '<tr class="' + cls + '"' + st + '>' + nm + (o.w ? '<td data-x="' + ac + '">' + ac + '</td>' : '<td class="n tt2">-</td>') + '<td class="nf" colspan="' + (K.length + (o.w ? 4 : 0)) + '">' + tx + '</td></tr>';
    return '<table class="colt" data-t="' + (o.w ? 'w' : 'm') + '" data-n="' + K.length + '"><thead><tr><th>Operation</th>' + (o.w ? '<th>A/C No</th>' : '<th class="tt2">Total</th>') + K.map(k => '<th class="d' + (S.day === k && !S.lane && !S.cop ? ' on' : '') + '" data-ck="' + k + '">' + (o.w ? dw(k) + ' ' + dm(k) : Number(k.slice(8)) + ' ' + dw(k)) + '</th>').join('') + (o.w ? '<th class="g1">Total</th><th class="g1">Last week, same days</th><th>Change</th><th>%</th>' : '') + '</tr></thead><tbody>'
      + G.map(([op, ls]) => ls.some(l => some(l, all)) ? row('rpo co', sty(op), cn(op, 1), '', ls, op, 0, op) + (S.by === 'acc' ? ls.map(l => some(l, all) ? row('ca', sty(op, 1), an(l), esc(l.acc_no), [l], op, l.id, op + l.id) : none('ca', sty(op, 1), an(l), esc(l.acc_no), 'no bank statement and nothing typed')).join('') : '') : none('co', sty(op), cn(op, 1), '', 'No bank statement yet: ' + esc(ls.map(l => l.name).join(', ')))).join('')
      + row('total', '', '<td>Total</td>', '', G.flatMap(g => g[1]), '', 0, 'ALL') + '</tbody></table>';
  }
  const tile = (k, v, p, c) => '<div class="tile" style="--c:' + c + '"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="p">' + p + '</div></div>', rs = v => 'Rs ' + money(v) + ($('units').value === 'mn' ? ' Mn' : '');
  const LEG = 'Plain figure = bank statement · Italic, underlined = typed by the accountant, no bank statement for that day (a transfer between our own accounts can be in it) · no file = no figure for that day · Transfers between Iceman accounts are not counted · A DFCC cheque counts on the day it cleared';

  function side2(K) {
    const L = lanes(), w = {}, kk = S.day ? [S.day] : K, LL = L.filter(l => (!S.cop || l.operation === S.cop) && (!S.lane || l.id === S.lane)), ln = S.lane && S.D.lanes.find(l => l.id === S.lane); LL.forEach(l => kk.forEach(k => { const c = cell(l, k); if (c) Object.keys(c.w).forEach(x => w[x] = (w[x] || 0) + c.w[x]); }));
    const A = Object.keys(w).sort((a, b) => w[b] - w[a]), B = sm(A.map(a => w[a])) || 1, nm = ln ? ln.name : S.cop || S.op ? onm(S.cop || S.op) : 'All operations', ty = typT(LL, kk), R = S.top || [];
    return '<div class="col2"><div><h3>' + (S.day ? 'Receipts of ' + dw(S.day) + ' ' + dm(S.day) : 'Biggest receipts') + ', ' + esc(nm) + '</h3>' + (R.length ? '<table class="colr"><thead><tr><th></th><th>Bank text</th><th>Account</th><th>Day</th><th>How</th><th>Amount</th></tr></thead><tbody>' + R.map((x, i) => '<tr><td class="n">' + (i + 1) + '</td><td class="x">' + esc(x.txt) + '</td><td>' + esc((S.D.lanes.find(l => l.id === x.lane) || {name: ''}).name) + '</td><td>' + dm(x.day) + '</td><td>' + (WAYS[x.way] || '') + '</td><td class="n" data-v="' + x.cr + '">' + Number(x.cr).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + '</td></tr>').join('') + '</tbody></table>' : '<div class="p">' + (S.top == null ? 'Loading…' : ty ? 'Typed by the accountant: the single receipts show when the bank statement is uploaded.' : 'No receipts.') + '</div>') + '</div>'
      + '<div><h3>How customers paid</h3>' + (A.length ? '<table class="colr"><thead><tr><th>Way</th><th>Rs</th><th>%</th></tr></thead><tbody>' + A.map(a => '<tr><td>' + WAYS[a] + '</td><td class="n" data-v="' + r2(w[a]) + '">' + money(w[a]) + '</td><td class="n">' + (w[a] / B * 100).toFixed(1) + '%</td></tr>').join('') + '</tbody></table><div style="font-size:12.5px;color:var(--mute);margin-top:4px">Bank statements only, read from the bank text</div>' : '<div class="p">Typed figures do not say how the customer paid.</div>') + '</div></div>';
  }
  const ttl = (t, a, b) => '<div class="ttl"><div class="t0">Iceman</div><div class="t1">' + t + '</div><div class="t2">' + a + '</div>' + b + '</div>';
  const best = (K, t) => { const m = Math.max(...t.map(x => x || 0)); return m > 0 ? [K[t.indexOf(m)], m] : null; };

  function renderM() {
    const K = days(), G = groups(), L = lanes(), t = K.map(k => tot(L, [k])), T = tot(L, K) || 0, b = best(K, t), n = t.filter(x => x > 0).length, y = typT(L, K), up = K.filter((k, i) => t[i] != null).pop();
    const cut = [[0, 10], [10, 20], [20, 31]].map(c => K.slice(...c));
    $('board').innerHTML = ttl('DAILY COLLECTION', mName(S.m) + (S.op ? ' · ' + esc(onm(S.op)) : ''), '<div class="t3">Customer money in the bank, by operation and account' + (up ? ' · figures up to ' + dw(up) + ' ' + dm(up) : '') + '</div>')
      + (!$('oTiles').checked ? '' : '<div class="tiles">' + tile('Collected', rs(T), up ? dm(K[0]) + ' to ' + dm(up) : 'no figures yet', '#0b3c6f') + tile('Average per day', rs(n ? T / n : 0), n + ' days with money', '#257de0') + tile('Best day', b ? rs(b[1]) : '-', b ? dw(b[0]) + ' ' + dm(b[0]) : '', '#2e7d32') + tile('From bank statements', rs(T - y), T ? ((T - y) / T * 100).toFixed(1) + '% of the total' : '', '#00897b') + tile('Typed by accountants', rs(y), T ? (y / T * 100).toFixed(1) + '% of the total, no statement yet' : '', '#ef6c00') + '</div>')
      + chart(K, G, 300) + '<div class="colsc" tabindex="0">' + table(G, K, K, {}) + '</div><div class="colprt">' + cut.map(c => '<div class="colpg"><h3>Daily Collection · ' + mName(S.m) + ' · ' + dm(c[0]) + ' to ' + dm(c[c.length - 1]) + ' (Total = these days)</h3>' + table(G, c, K, {p: 1}) + '</div>').join('') + '</div>' + side2(K) + '<div class="foot"><span></span><span>' + LEG + '</span></div>';
    const sc = document.querySelector('.colsc'), th = sc.querySelectorAll('thead th')[K.indexOf(up) + 2]; fit(); if (S.gx == null && th) S.gx = Math.max(0, th.offsetLeft + th.offsetWidth - sc.clientWidth); sc.scrollLeft = S.gx || 0; sc.onscroll = () => S.gx = sc.scrollLeft;   // opens at the newest day
    if (CHART) CHX = [{k: 'stack', t: 'Collection day by day (Rs)', side: 2, cats: K.map(k => dm(k)), ser: G.filter(g => tot(g[1], K)).map(g => ({n: onm(g[0]), c: hex(g[0]), v: K.map(k => tot(g[1], [k]) || 0)}))}]; fit();
  }
  function renderW() {
    const K = days(), G = groups(), L = lanes(), t = K.map(k => tot(L, [k])), T = tot(L, K) || 0, b = best(K, t), n = t.filter(x => x > 0).length, y = typT(L, K), up = K.filter((k, i) => t[i] != null).pop();
    const act = L.filter(l => some(l, K)), late = up ? act.filter(l => val(l, up) == null).concat(L.filter(l => !some(l, K))) : [], done = S.b < today() && up === S.b && !late.length;
    let a = 0, o = 0; const gap = new Map(); L.forEach(l => K.forEach(k => { const x = val(l, k), z = val(l, add(k, -7)); if (x != null) { a += x; o += z || 0; if (z == null && x) gap.set(l.name, (gap.get(l.name) || []).concat(dm(add(k, -7)))); } })); const d = a - o;
    const lastOf = l => K.filter(k => val(l, k) != null).pop();
    $('board').innerHTML = ttl('WEEKLY COLLECTION', dw(S.a) + ' ' + fmtD(S.a) + ' to ' + dw(S.b) + ' ' + fmtD(S.b) + (S.op ? ' · ' + esc(onm(S.op)) : ''), '<div class="colwk' + (done ? ' ok' : '') + '">' + (done ? 'Complete week' : up ? 'Week so far: figures up to ' + dw(up) + ' ' + dm(up) : 'No figures for this week yet') + '</div>')
      + (!$('oTiles').checked ? '' : '<div class="tiles">' + tile(done ? 'Collected this week' : 'Collected so far', rs(T), up ? dw(K[0]) + ' to ' + dw(up) : '', '#0b3c6f') + tile('Same days last week', o ? rs(o) : '-', 'the days that have a figure this week', '#5a6b7d') + tile('Change', o ? (d >= 0 ? '+' : '−') + money(Math.abs(d)) + ($('units').value === 'mn' ? ' Mn' : '') : '-', o ? (d >= 0 ? '+' : '−') + Math.abs(d / o * 100).toFixed(1) + '% against last week' : 'no figures for last week', d >= 0 ? '#2e7d32' : '#c62828') + tile('Best day', b ? rs(b[1]) : '-', b ? dw(b[0]) + ' ' + dm(b[0]) + ' · average ' + rs(T / n) : '', '#257de0') + tile('Typed by accountants', rs(y), T ? (y / T * 100).toFixed(1) + '% of the total, no statement yet' : '', '#ef6c00') + '</div>')
      + chart(K, G, 290, true) + '<div class="colw" style="margin-top:14px">' + table(G, K, K, {w: 1}) + '</div>' + (S.day ? side2(K) : '')
      + '<div class="foot"><span></span><span>' + (late.length ? 'Still to come: ' + late.map(l => esc(l.name) + (lastOf(l) ? ' (up to ' + dm(lastOf(l)) + ')' : ' (no figures this week)')).join(', ') + ' · ' : '') + 'Last week = only the days and accounts that have a figure this week · ' + (o && gap.size ? 'No figure last week for ' + [...gap].map(g => esc(g[0]) + ' ' + g[1].join(', ')).join('; ') + ' · ' : '') + LEG + '</span></div>';
    if (CHART) CHX = [{k: 'stack', t: 'Collection of the week, day by day (Rs)', side: 2, cats: K.map(k => dw(k) + ' ' + dm(k)), ser: G.filter(g => tot(g[1], K)).map(g => ({n: onm(g[0]), c: hex(g[0]), v: K.map(k => tot(g[1], [k]) || 0)}))}]; fit();
  }
  function renderB() {
    const K = days(), O = S.D.other.filter(x => x[1] >= S.a && x[1] <= S.b), last = l => S.D.files.filter(f => f[0] === l.id).map(f => f[2]).sort().pop(), mx = S.D.lanes.map(l => last(l) || '').sort().pop();
    $('board').innerHTML = ttl('BANK STATEMENTS', mName(S.m), '<div class="t3">What is in the system for each account</div>') + '<table class="colt" style="margin-top:16px"><thead><tr><th>Account</th><th>A/C No</th><th>Company</th><th>Operation</th><th>Accountant</th><th>Last statement day</th><th>Days from the statement</th><th>Days typed</th><th>Days without a figure</th></tr></thead><tbody>'
      + S.D.lanes.map(l => { const e = last(l), c = K.filter(k => cov(l, k)).length, y = K.filter(k => typed(l, k) != null).length, n = K.filter(k => k <= today()).length; return '<tr class="ca"' + sty(l.operation, 1) + '><td class="c">' + esc(l.name) + '</td><td data-x="' + esc(l.acc_no) + '">' + esc(l.acc_no) + '</td><td>' + esc(S.D.co[l.id] || '') + '</td><td>' + esc(onm(l.operation)) + '</td><td>' + esc(l.officer || '') + '</td><td' + (e && e >= add(mx, -2) ? '' : ' class="dn"') + '>' + (e ? fmtD(e) : 'not uploaded') + '</td><td class="n">' + c + '</td><td class="n">' + y + '</td><td class="n">' + Math.max(0, n - c - y) + '</td></tr>'; }).join('') + '</tbody></table>'
      + '<h3 class="colh">Money that is not from customers, not counted (' + O.length + ')</h3>' + (O.length ? '<table class="colr"><thead><tr><th>Bank text</th><th>Account</th><th>Day</th><th>Amount</th></tr></thead><tbody>' + O.map(x => '<tr><td class="x">' + esc(x[3]) + '</td><td>' + esc((S.D.lanes.find(l => l.id === x[0]) || {name: ''}).name) + '</td><td>' + fmtD(x[1]) + '</td><td class="n" data-v="' + x[2] + '">' + Number(x[2]).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + '</td></tr>').join('') + '<tr class="total"><td colspan="3">Total</td><td class="n" data-v="' + sm(O.map(x => Number(x[2]))) + '">' + sm(O.map(x => Number(x[2]))).toLocaleString('en-US', {minimumFractionDigits: 2}) + '</td></tr></tbody></table>' : '<div>None in this month.</div>') + '<div class="foot"><span></span><span>Red = not uploaded, or more than 2 days behind the newest statement</span></div>'; fit();
  }
  function render() {
    if (!S.D) return; CHX = null; CSVX = null; document.body.classList.toggle('wcol', wk()); document.body.classList.toggle('drill', !wk() || !!S.day); bar(); if (wk()) renderW(); else if (curReport === 'bst') renderB(); else renderM();
  }
  // Current View: row formulas (Total = the days, Change = this week - last week)
  function xl(t, R, r, C) {
    if (!t.classList.contains('colt') || !t.dataset.t) return; const n = Number(t.dataset.n), w = t.dataset.t === 'w', d0 = 2, tc = w ? 2 + n : 1, v = c => R[c] && R[c].num ? R[c].v : null; if (v(tc) == null) return;
    let s = 0; for (let c = d0; c < d0 + n; c++) s += v(c) || 0; if (Math.abs(s - v(tc)) < .011) R[tc].f = 'SUM(' + C(d0) + (r + 1) + ':' + C(d0 + n - 1) + (r + 1) + ')';
    if (w && v(tc + 1) != null && v(tc + 2) != null) { const L = C(tc + 1) + (r + 1); if (Math.abs(v(tc) - v(tc + 1) - v(tc + 2)) < .011) R[tc + 2].f = C(tc) + (r + 1) + '-' + L; const p = R[tc + 3]; if (p && p.v !== undefined) { p.v = v(tc + 2) / v(tc + 1); p.f = 'IF(' + L + '=0,0,' + C(tc + 2) + (r + 1) + '/' + L + ')'; } }
  }
  window.COLD = {REP, start, load, render, step, xl, S, tot, lanes, days, width: () => { const ph = innerWidth < 760; document.body.classList.toggle('colm', ph); return ph ? 640 : wk() ? 1640 : 1700; }, when: () => (S.op ? onm(S.op) + ' ' : '') + (wk() ? S.a + ' to ' + S.b : S.m)};
})();
