// Iceman IMS v11.2 (2026-12-21, Oshan): Account > CBL Operation (Supabase/85, module 'cblcash').
// The Finance Managers enter, per CBL operation and day, Cheque in Hand, Cash in Hand and PD Cheque. These are balances in hand on that day,
// so the weekly report shows them day by day with the latest balance of the week; it never adds the days together.
// items = Daily entry (any date up to today), report = Daily / Weekly report (Print / Save as PDF, Excel). No company figure is kept in this file.
(function () {
  const OPS = [['CBL', 'CBL Colombo'], ['CBK', 'CBL Kandy'], ['CBG', 'CBL Galle']], IT = [['cheque', 'Cheque in Hand'], ['cash', 'Cash in Hand'], ['pd', 'PD Cheque']], DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const css = document.createElement('style');
  css.textContent = `
.cbx-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 12px}.cbx-bar input[type=date]{padding:6px 8px}.cbx-bar .sp{flex:1}
.cbx-seg{display:inline-flex;border:1px solid var(--line2);border-radius:8px;overflow:hidden}.cbx-seg button{border:0;background:var(--surface);color:var(--ink2);padding:7px 16px;cursor:pointer}.cbx-seg button.on{background:var(--primary);color:var(--primary-ink);font-weight:600}
table.cbx{border-collapse:collapse;width:100%;min-width:640px}table.cbx th{background:var(--head);color:var(--head-ink);text-align:center;border:1px solid var(--line2);padding:8px}table.cbx td{border:1px solid var(--line);padding:7px 10px}
table.cbx .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}table.cbx tr.tot td{font-weight:700;background:var(--primary-soft)}table.cbx tr.pick{cursor:pointer}table.cbx tr.pick:hover td{background:var(--surface2)}table.cbx tr.now td{background:var(--ok-soft)}
body.ofMs .cbx-sc{overflow:visible!important}
.cbx-in{width:100%;max-width:190px;text-align:right;padding:7px 9px;font-size:15px}.cbx-in.ok{border-color:var(--ok);background:var(--ok-soft)}.cbx-in.bad{border-color:var(--danger);background:var(--danger-soft)}`;
  document.head.appendChild(css);
  const p2 = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), pd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const add = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return ymd(d); }, mon = k => add(k, -((pd(k).getDay() + 6) % 7)), dm = k => k.slice(8) + '-' + k.slice(5, 7) + '-' + k.slice(0, 4), today = () => ymd(new Date());
  const dn = k => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][pd(k).getDay()];
  const S = {day: '', mode: 'day', map: {}, seq: 0};
  const m2 = v => v == null ? '' : v < 0 ? '(' + money(-v) + ')' : money(v), can = o => rank(lvl(o, 'cblcash')) >= 2;
  const val = (k, o, f) => { const r = S.map[k + '|' + o]; return r && r[f] != null ? Number(r[f]) : null; };
  const add2 = a => { const b = a.filter(v => v != null); return b.length ? Math.round(b.reduce((s, v) => s + v, 0) * 100) / 100 : null; };   // nothing entered = blank, not 0
  const tot = (k, o) => add2(IT.map(i => val(k, o, i[0]))), all = (k, f) => add2(OPS.map(o => f ? val(k, o[0], f) : tot(k, o[0]))), has = (k, o) => tot(k, o) != null;
  async function load(from, to) {
    const r = await api('/rest/v1/cbl_cash_daily?select=*&day=gte.' + from + '&day=lte.' + to + '&order=day');
    Object.keys(S.map).forEach(x => { const d = x.split('|')[0]; if (d >= from && d <= to) delete S.map[x]; }); (r || []).forEach(x => S.map[x.day + '|' + x.operation] = x);
  }
  async function show(from, to, paint) {
    const my = ++S.seq; if (!$('cbxDate')) $('page').innerHTML = '<div class="hint">Loading...</div>';
    try { await load(from, to); } catch (e) { if (my === S.seq) $('page').innerHTML = '<div class="card err">Could not load: ' + esc(e.message) + '</div>'; return; }
    if (my === S.seq && mod === 'cblcash') paint();   // a later click or another page has taken over
  }
  const bar = extra => '<div class="cbx-bar noprint">' + extra + '<button class="btn" id="cbxP">&lsaquo; Previous</button><input type="date" id="cbxDate" max="' + today() + '" value="' + S.day + '" aria-label="Date"><button class="btn" id="cbxN">Next &rsaquo;</button><button class="btn" id="cbxT">Today</button>';
  function bindBar(step, again) {
    const set = k => { if (!/^\d{4}-\d\d-\d\d$/.test(k)) return; S.day = k > today() ? today() : k; again(); };
    $('cbxP').onclick = () => set(add(S.day, -step)); $('cbxN').onclick = () => set(add(S.day, step)); $('cbxT').onclick = () => set(today()); $('cbxDate').onchange = e => set(e.target.value);
    $('cbxN').disabled = (step === 7 ? mon(S.day) >= mon(today()) : S.day >= today());
  }
  const stamp = r => r && r.updated_at ? esc(r.by_name || '') + ', ' + new Date(r.updated_at).toLocaleString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'}) : '';

  // ---------- Daily entry ----------
  const entry = () => { S.day = S.day || today(); return show(add(S.day, -13), S.day, paintEntry); };
  function paintEntry() {
    const k = S.day, days = [...Array(14)].map((_, i) => add(k, -i));
    $('page').innerHTML = '<h2 class="pt">CBL Operation <span class="hint">Cheque in Hand, Cash in Hand and PD Cheque at the end of the day</span></h2>' + bar('') + '</div>'
      + '<div class="wrap"><table class="cbx"><thead><tr><th rowspan="2" style="text-align:left">Operation</th><th colspan="4">' + dn(k) + ' ' + dm(k) + '</th></tr><tr>' + IT.map(i => '<th>' + i[1] + '</th>').join('') + '<th>Total</th></tr></thead><tbody>'
      + OPS.map(([o, n]) => '<tr><td><b>' + n + '</b><div class="hint" id="cbxS' + o + '" style="margin:0">' + (stamp(S.map[k + '|' + o]) || 'Not entered yet') + '</div></td>'
        + IT.map(i => '<td class="n">' + (can(o) ? '<input class="cbx-in" type="number" min="0" step="0.01" inputmode="decimal" aria-label="' + n + ' ' + i[1] + '" data-o="' + o + '" data-f="' + i[0] + '" value="' + (val(k, o, i[0]) == null ? '' : val(k, o, i[0])) + '">' : m2(val(k, o, i[0])) || '-') + '</td>').join('') + '<td class="n"><b id="cbxR' + o + '"></b></td></tr>').join('')
      + '<tr class="tot"><td>Total</td>' + IT.map(i => '<td class="n" id="cbxC' + i[0] + '"></td>').join('') + '<td class="n" id="cbxA"></td></tr></tbody></table></div>'
      + '<div class="hint">Type the amount and press Tab: it saves at once. Blank = not entered; type 0 when there is nothing in hand. Enter a cheque in one column only: today\'s and older cheques under Cheque in Hand, post-dated cheques under PD Cheque.</div><div id="cbxMsg" role="status" style="min-height:20px;margin:4px 0"></div>'
      + '<h3 style="margin:14px 0 6px">Last 14 days</h3><div class="wrap"><table class="cbx"><thead><tr><th style="text-align:left">Date</th>' + OPS.map(o => '<th>' + o[1] + '</th>').join('') + '<th>Total in hand</th></tr></thead><tbody>'
      + days.map(d => '<tr class="pick' + (d === k ? ' now' : '') + '" data-d="' + d + '"><td>' + dm(d) + ' <span class="hint">' + dn(d).slice(0, 3) + '</span></td>' + OPS.map(o => '<td class="n">' + (m2(tot(d, o[0])) || '<span class="hint">-</span>') + '</td>').join('') + '<td class="n"><b>' + (m2(all(d)) || '-') + '</b></td></tr>').join('') + '</tbody></table></div><div class="hint">Click a date to open it.</div>';
    sums(); bindBar(1, entry);
    document.querySelectorAll('#page .cbx-in').forEach(i => { i.onchange = () => save(i, k); i.onwheel = () => i.blur(); });
    document.querySelectorAll('#page tr.pick').forEach(r => r.onclick = () => { S.day = r.dataset.d; entry(); });
  }
  function sums() {
    const k = S.day; OPS.forEach(([o]) => $('cbxR' + o).textContent = m2(tot(k, o))); IT.forEach(i => $('cbxC' + i[0]).textContent = m2(all(k, i[0]))); $('cbxA').textContent = m2(all(k));
    const r = document.querySelector('#page tr.pick[data-d="' + k + '"]'); if (r) { OPS.forEach(([o], j) => r.cells[j + 1].textContent = m2(tot(k, o)) || '-'); r.cells[4].innerHTML = '<b>' + (m2(all(k)) || '-') + '</b>'; }
  }
  async function save(i, k) {
    const o = i.dataset.o, f = i.dataset.f, raw = i.value.trim(), v = raw === '' ? null : Math.round(Number(raw) * 100) / 100, say = (t, bad) => { const m = $('cbxMsg'); if (m) { m.textContent = t; m.style.color = bad ? 'var(--danger)' : 'var(--ok)'; } };
    i.classList.remove('ok', 'bad');
    if (i.validity.badInput || (v != null && (!isFinite(v) || v < 0 || v > 999999999999))) { i.classList.add('bad'); return say('Not saved: type an amount of 0 or more.', true); }
    if (val(k, o, f) === v) return;
    try {
      const r = await api('/rest/v1/cbl_cash_daily?on_conflict=day,operation', {method: 'POST', body: [{day: k, operation: o, [f]: v}], headers: {Prefer: 'resolution=merge-duplicates,return=representation'}});
      S.map[k + '|' + o] = r[0]; if (S.day !== k || !i.isConnected) return;
      i.classList.add('ok'); $('cbxS' + o).textContent = stamp(r[0]).replace(/&amp;/g, '&'); sums(); say('Saved: ' + OPS.find(x => x[0] === o)[1] + ', ' + IT.find(x => x[0] === f)[1] + ', ' + dm(k) + '.');
    } catch (e) { i.classList.add('bad'); say('Not saved: ' + e.message, true); }
  }

  // ---------- Reports ----------
  const report = () => { S.day = S.day || today(); const w = mon(S.day); return S.mode === 'day' ? show(S.day, S.day, paintReport) : show(add(w, -7), add(w, 6), paintReport); };
  const latest = (w, o) => { for (let i = 6; i >= 0; i--) if (has(add(w, i), o)) return add(w, i); return ''; };
  function week() {   // rows of the weekly report: per operation the 3 items + total, then all operations
    const w = mon(S.day), days = [...Array(7)].map((_, i) => add(w, i)), lw = add(w, -7), L = {}, P = {}, out = [];
    OPS.forEach(([o]) => { L[o] = latest(w, o); P[o] = latest(lw, o); });
    const cell = (o, f, d) => !d ? null : f ? val(d, o, f) : tot(d, o), chg = (a, b) => a == null || b == null ? null : Math.round((a - b) * 100) / 100;
    OPS.forEach(([o, n]) => IT.concat([['', 'Total']]).forEach(([f, t]) => { const now = cell(o, f, L[o]); out.push({op: n, o, f, t, v: days.map(d => cell(o, f, d)), now, ch: chg(now, cell(o, f, P[o]))}); }));
    const full = OPS.every(([o]) => L[o] && P[o]);
    IT.concat([['', 'Total']]).forEach(([f, t]) => { const now = add2(OPS.map(([o]) => cell(o, f, L[o]))); out.push({op: 'All operations', o: '', f, t, v: days.map(d => all(d, f)), now, ch: full ? chg(now, add2(OPS.map(([o]) => cell(o, f, P[o])))) : null}); });
    return {w, days, L, rows: out, part: days.map(d => { const n = OPS.filter(([o]) => has(d, o)).length; return n > 0 && n < 3; })};
  }
  function docHead(title, period, ref) {
    return '<div class="adoc" data-official><div class="adoc-h"><div><div class="adoc-co">Iceman Cold Chain Services (Pvt) Ltd · Accounts</div><h2 class="pt">' + title + '</h2><div class="hint">CBL Colombo, CBL Kandy and CBL Galle · amounts in Rs</div></div><table class="adoc-meta"><tr><td>Document No</td><td>' + ref + '</td></tr><tr><td>Period</td><td>' + period + '</td></tr></table></div>';
  }
  const docFoot = notes => '<div class="adoc-n"><b>Notes</b><ol>' + notes.map(x => '<li>' + x + '</li>').join('') + '</ol></div><div class="adoc-sign">' + ['Prepared by', 'Checked by (Finance Manager)', 'Approved by (Director)'].map(r => '<div>' + r + '<small>Name / Signature / Date</small></div>').join('') + '</div><div class="adoc-f">System-generated document from Iceman IMS, printed ' + dm(today()) + '. Figures are as entered by the Finance Managers.</div></div>';
  const td = (v, c) => '<td class="n' + (c || '') + '">' + (v == null ? '-' : m2(v)) + '</td>';
  function dayDoc() {
    const k = S.day, miss = OPS.filter(([o]) => !has(k, o)).map(o => o[1]);
    return docHead('CBL Operation: Cheque and Cash in Hand (Daily)', dn(k) + ', ' + dm(k), 'ACC-CBL-D-' + k.replace(/-/g, ''))
      + '<table class="adoc-t"><thead><tr><th rowspan="2" style="vertical-align:middle">Operation</th><th colspan="4" style="text-align:center">' + dm(k) + '</th></tr><tr>' + IT.map(i => '<th class="n">' + i[1] + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>'
      + OPS.map(([o, n]) => '<tr><td>' + n + '</td>' + IT.map(i => td(val(k, o, i[0]))).join('') + '<td class="n"><b>' + (m2(tot(k, o)) || '-') + '</b></td></tr>').join('') + '<tr class="tot"><td>Total</td>' + IT.map(i => td(all(k, i[0]))).join('') + td(all(k)) + '</tr></tbody></table>'
      + docFoot([(miss.length ? '<b>Not entered for this date: ' + miss.join(', ') + '.</b> ' : '') + 'Balances in hand on the date. PD Cheque = post-dated cheques.', ...(miss.length < 3 ? ['Entered by: ' + OPS.filter(([o]) => has(k, o)).map(([o, n]) => n + ': ' + stamp(S.map[k + '|' + o])).join(' · ') + '.'] : [])]);
  }
  function weekDoc(X) {
    return docHead('CBL Operation: Cheque and Cash in Hand (Weekly)', 'Monday ' + dm(X.w) + ' to Sunday ' + dm(X.days[6]), 'ACC-CBL-W-' + X.w.replace(/-/g, ''))
      + '<div class="cbx-sc" style="overflow-x:auto"><table class="adoc-t"><thead><tr><th>Operation</th><th>Item</th>' + X.days.map((d, i) => '<th class="n">' + DOW[i] + ' ' + d.slice(8) + '-' + d.slice(5, 7) + '</th>').join('') + '<th class="n">Latest balance</th><th class="n">Change from last week</th></tr></thead><tbody>'
      + X.rows.map((r, i) => '<tr class="' + (r.f ? '' : r.o ? 'grp' : 'tot') + '">' + (i % 4 ? '' : '<td rowspan="4" style="white-space:nowrap;vertical-align:middle;background:#fff;color:#14181f"><b>' + r.op + '</b>' + (r.o && X.L[r.o] ? '<div class="hint" style="margin:0">latest ' + X.L[r.o].slice(8) + '-' + X.L[r.o].slice(5, 7) + '</div>' : '') + '</td>') + '<td style="white-space:nowrap">' + r.t + '</td>'
        + r.v.map((v, j) => '<td class="n">' + (v == null ? '-' : m2(v) + (!r.o && X.part[j] ? '*' : '')) + '</td>').join('') + '<td class="n"><b>' + (r.now == null ? '-' : m2(r.now)) + '</b></td>' + td(r.ch) + '</tr>').join('') + '</tbody></table></div>'
      + docFoot(['These are balances in hand on each day, so the days are not added together. Latest balance = the last day entered in the week for that operation.', 'Change = latest balance of this week less the latest balance of the week before; "-" when one of them is not entered. Brackets = lower.', ...(X.part.some(Boolean) ? ['* Not all three operations were entered on that day.'] : [])]);
  }
  function paintReport() {
    const wk = S.mode === 'week', X = wk ? week() : null, any = wk ? X.rows.some(r => r.now != null) : all(S.day) != null;
    $('page').innerHTML = '<h2 class="pt noprint">CBL Operation report</h2>' + bar('<span class="cbx-seg"><button data-m="day" class="' + (wk ? '' : 'on') + '">Daily</button><button data-m="week" class="' + (wk ? 'on' : '') + '">Weekly</button></span>') + '<span class="sp"></span><button class="btn p" id="cbxPr"' + (any ? '' : ' disabled') + '>Print / Save as PDF</button><button class="btn" id="cbxX"' + (any ? '' : ' disabled') + '>&#11015; Excel</button></div>'
      + (any ? '' : '<div class="card noprint">Nothing is entered for this ' + (wk ? 'week' : 'date') + '.</div>') + (wk ? weekDoc(X) : dayDoc());
    bindBar(wk ? 7 : 1, report); document.querySelectorAll('#page .cbx-seg button').forEach(b => b.onclick = () => { S.mode = b.dataset.m; report(); });
    $('cbxPr').onclick = () => { const t = document.title; document.title = 'CBL Operation ' + (wk ? 'Weekly ' + X.w : 'Daily ' + S.day); window.print(); setTimeout(() => document.title = t, 500); }; $('cbxX').onclick = () => wk ? weekX(X) : dayX();
  }
  const T = (t, s) => ({t, s}), V = (v, s) => v == null ? {t: '', s} : {v, s}, FX = (f, v, s) => v == null ? {t: '', s} : {f, v, s};
  function dayX() {
    const k = S.day, g = [[T('CBL Operation: Cheque and Cash in Hand (Daily)', 1)], [T(dn(k) + ', ' + dm(k) + '. Amounts in Rs. Balances in hand on the date.', 2)], [], [T('Operation', 3), T(dm(k), 3), T('', 3), T('', 3), T('', 3)], [T('', 3), ...IT.map(i => T(i[1], 3)), T('Total', 3)]];
    OPS.forEach(([o, n], i) => { const r = 6 + i; g.push([T(n, 4), ...IT.map(x => V(val(k, o, x[0]), 5)), FX('SUM(B' + r + ':D' + r + ')', tot(k, o), 5)]); });
    g.push([T('Total', 10), ...IT.map((x, i) => FX('SUM(' + 'BCD'[i] + '6:' + 'BCD'[i] + '8)', all(k, x[0]), 11)), FX('SUM(E6:E8)', all(k), 11)]);
    g.push([], [T('Entered by: ' + (OPS.filter(([o]) => has(k, o)).map(([o, n]) => n + ': ' + stamp(S.map[k + '|' + o]).replace(/&amp;/g, '&')).join('; ') || '-'), 2)]);
    return ccXlsx('CBL Operation Daily ' + k + '.xlsx', 'Daily ' + dm(k), g, ['A4:A5', 'B4:E4'], [22, 18, 18, 18, 18]);
  }
  function weekX(X) {
    const C = 'CDEFGHIJ', g = [[T('CBL Operation: Cheque and Cash in Hand (Weekly)', 1)], [T('Monday ' + dm(X.w) + ' to Sunday ' + dm(X.days[6]) + '. Amounts in Rs. Balances in hand on each day: the days are not added together.', 2)], [], [T('Operation', 3), T('Item', 3), ...X.days.map((d, i) => T(DOW[i] + ' ' + d.slice(8) + '-' + d.slice(5, 7), 3)), T('Latest balance', 3), T('Change from last week', 3)]], mg = [];
    X.rows.forEach((r, i) => { const n = 5 + i, a = !r.o, t = !r.f, sT = a && t ? 10 : t ? 17 : 4, sN = a && t ? 11 : t ? 18 : 5, vals = r.v.concat([r.now]);
      if (i % 4 === 0) mg.push('A' + n + ':A' + (n + 3));
      g.push([T(i % 4 ? '' : r.op, a ? 10 : 17), T(r.t, sT), ...vals.map((v, j) => t ? FX('SUM(' + C[j] + (n - 3) + ':' + C[j] + (n - 1) + ')', v, sN) : a ? FX([0, 4, 8].map(q => C[j] + (5 + q + i % 4)).join('+'), v, sN) : V(v, sN)), V(r.ch, sN)]); });
    g.push([], [T('Latest balance = the last day entered in the week for that operation: ' + OPS.map(([o, n]) => n + ' ' + (X.L[o] ? dm(X.L[o]) : 'not entered')).join(', ') + '.', 2)]);
    if (X.part.some(Boolean)) g.push([T('Not all three operations were entered on: ' + X.days.filter((d, i) => X.part[i]).map(dm).join(', ') + '.', 2)]);
    return ccXlsx('CBL Operation Weekly ' + X.w + '.xlsx', 'Week ' + dm(X.w), g, mg, [18, 16, ...Array(7).fill(15), 16, 16], 4);
  }
  function card(m) {
    setTimeout(async () => { try { const k = today(); await load(k, k); const el = $('card-cblcash'), n = OPS.filter(([o]) => has(k, o)).length; if (el) el.innerHTML = '<b>Account &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div><div style="font-size:20px;font-weight:700;margin-top:6px">' + (n ? money0(all(k)) : '-') + '</div><div class="hint">in hand today &middot; ' + n + ' of 3 operations entered</div>'; } catch (e) {} }, 0);
    return '<div class="card mcard" data-mod="cblcash" data-go="items" id="card-cblcash"><b>Account &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div></div>';
  }
  window.CBX_TEST = {dayX, weekX: () => weekX(week()), S};
  window.MODULE_PAGES.cblcash = {items: entry, dash: entry, report, card};
})();
