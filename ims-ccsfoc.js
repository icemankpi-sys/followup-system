// Iceman IMS v15.0 (2026-12-27, Oshan): main menu "FOC" = what is claimed from CCS (Ceylon Cold Stores), Supabase/110, module 'ccsfoc'.
// Sub items: Summary, Discount, Donation, Super Margin, Cargills Electricity, Price Difference; each split by the 6 ice cream operations.
// Two logins: Enter (level edit) puts in what is to be sent / was sent; Confirm (level full) says reimbursed or not.
// The database decides (foc_put / foc_act): who entered a claim can never confirm it, admins included. No company figure is kept in this file.
// v15.1: the Super Admin (one login, my_is_owner in the database, Supabase/111) can delete a claim; a copy stays in foc_claims_deleted.
// v15.2 (Supabase/112): the Super Admin can confirm any claim, own ones too (the history says so); "Monthly total received" takes one amount off the pending claims of a month.
// v15.4: Discount page: buttons 9 to 1 / 5 to 1 / 10 to 1 / Buy 10 units / Other (from the words in Customer / subject); Donation: Reference / Invoice is the first column.
// v15.5 (Supabase/113): Super Margin: "Change the balance" on a claim (Confirm access, foc_set_balance); cancelled claims and their months show only under the status Cancelled.
// v15.6: the FOC number is not shown in the lists, print and Excel; it stays in the claim's own box and in the search.
// v15.7: sub item FOC Report (page 'total'): every operation with its categories, then month by month: sent, reimbursed, pending, with %; Excel with formulas.
// v15.8 (Supabase/114): "Add a note" on a claim for everybody with FOC access (foc_note; no status or amount changes), the last note shows in the list; a claim that was partly paid and then closed as not reimbursed is called Short reimbursed.
// v15.9 (Supabase/115): Super Margin: Confirm access can confirm a claim that is still To send, with the sent date in the same step (foc_pass_unsent).
(function () {
  const CATS = [['discount', 'Discount', 'DI'], ['donation', 'Donation', 'DO'], ['super_margin', 'Super Margin', 'SM'], ['cargills_electricity', 'Cargills Electricity', 'CE'], ['price_difference', 'Price Difference', 'PD']];
  const OPS = [['MT', 'MT Colombo'], ['MTK', 'MT Kandy'], ['DEP', 'GT Gothatuwa'], ['KDY', 'GT Kandy'], ['MDW', 'GT Madawala'], ['PLT', 'PLT']];
  const ST = {to_send: ['To send', 't-b'], sent: ['Sent, pending', 't-w'], part: ['Part reimbursed', 't-w'], reimbursed: ['Reimbursed', 't-g'], refused: ['Not reimbursed', 't-r'], cancelled: ['Cancelled', 't-b']};
  const ACT = {add: 'Entered', edit: 'Changed', sent: 'Marked as sent', reimbursed: 'Reimbursed', refused: 'Not reimbursed', resend: 'Sent again', undo: 'Confirmation taken back', cancel: 'Cancelled', balance: 'Balance changed', note: 'Note'};
  const css = document.createElement('style');
  css.textContent = `
.fx-ops{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.fx-ops button{border:1px solid var(--line2);background:var(--surface);color:var(--ink2);border-radius:999px;padding:5px 13px;cursor:pointer}.fx-ops button.on{background:var(--primary);color:var(--primary-ink);font-weight:600}
table.fx{border-collapse:collapse;width:100%}table.fx th{background:var(--head);color:var(--head-ink);border:1px solid var(--line2);padding:7px 8px;text-align:left;position:static}table.fx td{border:1px solid var(--line);padding:6px 8px;vertical-align:top}
table.fx .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}table.fx tr.tot td{font-weight:700;background:var(--primary-soft)}table.fx tr.pick{cursor:pointer}table.fx tr.pick:hover td{background:var(--surface2)}table.fx small{display:block;color:var(--muted)}
.fx-late{color:var(--danger);font-weight:700}#panel .fx-row{display:flex;gap:8px}#panel .fx-row>div{flex:1;min-width:0}#panel .fx-row .btn{flex:none}.fx-log{border-left:3px solid var(--line2);padding:2px 0 8px 10px}.fx-log.off{opacity:.55}.fx-log small{color:var(--muted);display:block}
#panel .fx-box{border:1px solid var(--line2);border-radius:10px;padding:10px 12px;margin-top:12px}
.fx-note{border-left:3px solid #e08a1e;padding-left:7px;margin-top:4px;white-space:normal;overflow-wrap:anywhere}.fx-bar{display:flex;height:12px;min-width:120px;border-radius:3px;overflow:hidden;background:var(--line);print-color-adjust:exact;-webkit-print-color-adjust:exact}.fx-bar i{display:block;height:100%}.fx-bar .g,.fx-key .g{background:#1f9d6b}.fx-bar .p,.fx-key .p{background:#e08a1e}.fx-bar .r,.fx-key .r{background:#c93a3a}
.fx-key{display:flex;gap:14px;flex-wrap:wrap;margin:6px 0}.fx-key i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;print-color-adjust:exact;-webkit-print-color-adjust:exact}table.fx tr.grp td{font-weight:700;background:var(--surface2)}table.fx td.in{padding-left:24px}
@media print{table.fx{font-size:8.5pt}table.fx th{background:#e9e9e9!important;color:#000!important}table.fx td{color:#000!important;padding:3px 5px}.wrap{overflow:visible!important}}`;
  document.head.appendChild(css);

  const X = {rows: [], seq: 0, op: '', dg: '', f: {status: 'open', month: '', text: ''}, id: 0, dup: false};
  const p2 = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(Date.now() + 5.5 * 36e5); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()); };   // Sri Lanka date, as in the database
  const dm = k => k ? k.slice(8, 10) + '-' + k.slice(5, 7) + '-' + k.slice(0, 4) : '', MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], my = k => MON[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4);
  const at = t => new Date(t).toLocaleString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'});
  const catN = c => (CATS.find(x => x[0] === c) || [])[1] || c, opN = o => (OPS.find(x => x[0] === o) || [])[1] || o;
  const r2 = v => Math.round(v * 100) / 100, bal = r => r2(Number(r.amount) - Number(r.reimb_amount)), add = (l, f) => r2(l.reduce((s, r) => s + f(r), 0)), amt = r => Number(r.amount), got = r => Number(r.reimb_amount);
  // my level for one operation: "All modules" access is View only here (same rule as foc_level() in the database)
  const level = o => me.role === 'admin' ? 4 : Math.max(0, ...access.filter(a => ['ccsfoc', '*'].includes(a.module) && [o, '*'].includes(a.operation)).map(a => a.module === '*' ? 1 : rank(a.level)));
  const canEnter = o => [2, 4].includes(level(o)), canConfirm = o => level(o) >= 3, myOps = () => OPS.filter(o => level(o[0]) > 0), enterOps = () => OPS.filter(o => canEnter(o[0]));
  const isOwner = () => me.username === MY_PLAN_USER;   // only shows the Delete box; the database decides (foc_delete)
  const isPend = r => r.status === 'sent' || r.status === 'part', isOpen = r => isPend(r) || r.status === 'to_send';
  const days = r => isPend(r) && r.sent_date ? Math.round((Date.parse(today()) - Date.parse(r.sent_date)) / 864e5) : null;
  const canBal = r => r.category === 'super_margin' && canConfirm(r.operation) && !['to_send', 'cancelled'].includes(r.status);   // the database decides (foc_set_balance)
  const cat = () => CATS.some(c => c[0] === page) ? page : '';
  const stN = r => r.status === 'refused' && got(r) > 0 ? 'Short reimbursed' : ST[r.status][0], noteOf = r => r.last_note || (r.status === 'refused' ? r.confirm_note : '') || '';
  const tag = r => '<span class="tag ' + ST[r.status][1] + '">' + stN(r) + '</span>';

  async function load() { X.rows = await fetchAll('/rest/v1/foc_claims?select=*&order=id.desc') || []; }
  async function show(paint) {
    const my = ++X.seq, pg = page; $('page').innerHTML = '<div class="hint">Loading...</div>';
    try { await load(); } catch (e) { if (my === X.seq && mod === 'ccsfoc') $('page').innerHTML = '<div class="card err">Could not load: ' + esc(e.message) + '</div>'; return; }
    if (my === X.seq && mod === 'ccsfoc' && page === pg) paint();
  }
  const role = () => { const e = OPS.some(o => canEnter(o[0])), c = OPS.some(o => canConfirm(o[0])); return isOwner() ? 'You can enter claims, and confirm any claim.' : e && c ? 'You can enter claims, and confirm the claims that another person entered.' : e ? 'Your login: Enter (what is to be sent and was sent to CCS). Another person confirms the reimbursement.' : c ? 'Your login: Confirm (reimbursed or not). Click a claim to confirm it.' : 'Your login: View only.'; };
  const opBar = () => '<div class="fx-ops noprint"><button data-fx="op" data-o=""' + (X.op ? '' : ' class="on"') + '>All operations</button>' + myOps().map(o => '<button data-fx="op" data-o="' + o[0] + '"' + (X.op === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>').join('') + '</div>';
  const inOp = r => !X.op || r.operation === X.op;
  const DG = [['b10', 'Buy 10 units', p => /buy ?10\b/i.test(p) && /4 ?l/i.test(p)], ['9', '9 to 1', p => /\b0?9 to? ?0?1\b/i.test(p)], ['10', '10 to 1', p => /\b10 to 0?1\b/i.test(p)], ['5', '5 to 1', p => /\b0?5( to |:)0?1\b/i.test(p)], ['other', 'Other', () => true]];
  const dgOf = r => DG.find(g => g[2](r.party || ''))[0], dgN = k => DG.find(g => g[0] === k)[1], inDg = r => cat() !== 'discount' || !X.dg || dgOf(r) === X.dg;
  const dgBar = l => '<div class="fx-ops noprint"><button data-fx="dg" data-g=""' + (X.dg ? '' : ' class="on"') + '>All discounts (' + l.length + ')</button>' + ['9', '5', '10', 'b10', 'other'].map(k => '<button data-fx="dg" data-g="' + k + '"' + (X.dg === k ? ' class="on"' : '') + '>' + dgN(k) + ' (' + l.filter(r => dgOf(r) === k).length + ')</button>').join('') + '</div>';
  function tiles(l) {
    const p = l.filter(isPend), t = l.filter(r => r.status === 'to_send'), late = p.filter(r => days(r) > 60), rf = l.filter(r => r.status === 'refused'), g = l.filter(r => got(r) > 0);
    const T = (c, v, s) => '<div class="tile ' + c + '"><b>' + v + '</b><span>' + s + '</span></div>';
    return '<div class="grid">' + T('a', money(add(p, bal)), 'Pending from CCS (' + p.length + ' claims)') + T('r', money(add(late, bal)), 'Pending over 60 days (' + late.length + ')') + T('', money(add(t, amt)), 'Still to send (' + t.length + ')') + T('g', money(add(g, got)), 'Reimbursed (' + g.length + ' claims)') + T('r', money(add(rf, bal)), 'Not / short reimbursed (' + rf.length + ')') + '</div>';
  }

  // ---------- Summary ----------
  const COL = [['To send', l => add(l.filter(r => r.status === 'to_send'), amt)], ['Sent to CCS', l => add(l.filter(r => !['to_send', 'cancelled'].includes(r.status)), amt)], ['Reimbursed', l => add(l, got)], ['Not reimbursed', l => add(l.filter(r => r.status === 'refused'), bal)], ['Pending', l => add(l.filter(isPend), bal)]];
  const AGE = [['0-30 days', 0, 30], ['31-60 days', 31, 60], ['61-90 days', 61, 90], ['Over 90 days', 91, 1e9]];
  const oldest = l => { const d = l.map(days).filter(x => x != null); return d.length ? Math.max(...d) : null; };
  const months = () => [...new Set(X.rows.filter(r => cat() ? r.category === cat() && (r.status === 'cancelled') === (X.f.status === 'cancelled') : r.status !== 'cancelled').map(r => r.claim_month))].sort().reverse();
  const monSel = () => '<select id="fxMonth" aria-label="Claim month"><option value="">All claim months</option>' + months().map(m => '<option value="' + m + '"' + (X.f.month === m ? ' selected' : '') + '>' + my(m) + '</option>').join('') + '</select>';
  const z = v => v ? money(v) : '-';
  function summary() {
    if (X.f.month && !months().includes(X.f.month)) X.f.month = '';
    const L = X.rows.filter(r => r.status !== 'cancelled' && (!X.f.month || r.claim_month === X.f.month)), l = L.filter(inOp), ops_ = myOps().filter(o => !X.op || o[0] === X.op);
    const rowOf = (name, a, k) => '<tr class="' + k[0] + '"' + k[1] + '><td>' + name + '</td>' + COL.map(c => '<td class="n">' + z(c[1](a)) + '</td>').join('') + '<td class="n">' + (oldest(a) == null ? '-' : '<span' + (oldest(a) > 60 ? ' class="fx-late"' : '') + '>' + oldest(a) + '</span>') + '</td></tr>';
    const tbl = (h, rows) => '<div class="wrap"><table class="fx" style="min-width:820px"><thead><tr><th>' + h + '</th>' + COL.map(c => '<th class="n">' + c[0] + '</th>').join('') + '<th class="n">Oldest pending (days)</th></tr></thead><tbody>' + rows + rowOf('Total', l, ['tot', '']) + '</tbody></table></div>';
    const pend = l.filter(isPend), cell = (a, d) => add(a.filter(r => days(r) >= d[1] && days(r) <= d[2]), bal);
    $('page').innerHTML = '<div class="row2" style="justify-content:space-between"><div><h2 class="pt">FOC: claims to CCS</h2><div class="hint">As at ' + dm(today()) + (X.op ? ' · ' + opN(X.op) : ' · ' + (myOps().length === OPS.length ? 'all ice cream operations' : 'my operations')) + (X.f.month ? ' · claim month ' + my(X.f.month) : '') + ' · amounts in Rs. ' + role() + '</div></div><div class="row2 noprint">' + monSel() + (enterOps().length ? '<button class="btn p" data-fx="add">+ Add claim</button>' : '') + '<button class="btn" data-fx="xls"' + (l.length ? '' : ' disabled') + '>&#11015; Excel</button><button class="btn" data-fx="print">Print</button></div></div>'
      + opBar() + tiles(l) + '<h3 style="margin:14px 0 6px">By category</h3>' + tbl('Category', CATS.map(c => rowOf('<b>' + c[1] + '</b>', l.filter(r => r.category === c[0]), ['pick', ' data-fx="cat" data-c="' + c[0] + '" tabindex="0"'])).join(''))
      + (X.op ? '' : '<h3 style="margin:14px 0 6px">By operation</h3>' + tbl('Operation', ops_.map(o => rowOf('<b>' + o[1] + '</b>', l.filter(r => r.operation === o[0]), ['pick', ' data-fx="op" data-o="' + o[0] + '" tabindex="0"'])).join('')))
      + '<h3 style="margin:14px 0 6px">Pending by category and operation</h3><div class="wrap"><table class="fx" style="min-width:820px"><thead><tr><th>Category</th>' + ops_.map(o => '<th class="n">' + o[1] + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>'
      + CATS.map(c => { const a = pend.filter(r => r.category === c[0]); return '<tr><td>' + c[1] + '</td>' + ops_.map(o => '<td class="n">' + z(add(a.filter(r => r.operation === o[0]), bal)) + '</td>').join('') + '<td class="n"><b>' + z(add(a, bal)) + '</b></td></tr>'; }).join('')
      + '<tr class="tot"><td>Total</td>' + ops_.map(o => '<td class="n">' + z(add(pend.filter(r => r.operation === o[0]), bal)) + '</td>').join('') + '<td class="n">' + z(add(pend, bal)) + '</td></tr></tbody></table></div>'
      + '<h3 style="margin:14px 0 6px">Pending by days since it was sent</h3><div class="wrap"><table class="fx" style="min-width:640px"><thead><tr><th>Category</th>' + AGE.map(d => '<th class="n">' + d[0] + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>'
      + CATS.map(c => { const a = pend.filter(r => r.category === c[0]); return '<tr><td>' + c[1] + '</td>' + AGE.map(d => '<td class="n">' + z(cell(a, d)) + '</td>').join('') + '<td class="n"><b>' + z(add(a, bal)) + '</b></td></tr>'; }).join('')
      + '<tr class="tot"><td>Total</td>' + AGE.map(d => '<td class="n">' + z(cell(pend, d)) + '</td>').join('') + '<td class="n">' + z(add(pend, bal)) + '</td></tr></tbody></table></div>'
      + '<div class="hint">Sent to CCS = Reimbursed + Not reimbursed + Pending. A part reimbursed claim shows the part that came under Reimbursed and the rest under Pending. Cancelled claims are left out.</div>';
  }

  // ---------- FOC Report: all operations ----------
  const agg = l => { const s = l.filter(r => !['to_send', 'cancelled'].includes(r.status)); return {n: s.length, sent: add(s, amt), got: add(s, got), ref: add(s.filter(r => r.status === 'refused'), bal), pend: add(s.filter(isPend), bal), ts: add(l.filter(r => r.status === 'to_send'), amt)}; };
  const pc = (v, t) => t ? (v / t * 100).toFixed(1) + '%' : '-';
  function repData() {
    const L = X.rows.filter(r => r.status !== 'cancelled' && inOp(r) && (!X.f.month || r.claim_month === X.f.month)), ops = [];
    myOps().filter(o => !X.op || o[0] === X.op).forEach(o => { const l = L.filter(r => r.operation === o[0]); ops.push({k: 'grp', op: o[0], name: o[1], a: agg(l), sub: CATS.map(c => ({k: 'sub', op: o[0], cat: c[0], name: c[1], l: l.filter(r => r.category === c[0])})).filter(c => c.l.length).map(c => ({...c, a: agg(c.l)}))}); });
    return {ops, mon: [...new Set(L.map(r => r.claim_month))].sort().reverse().map(m => ({k: 'mon', name: my(m), a: agg(L.filter(r => r.claim_month === m))})), tot: {k: 'tot', name: 'Total', a: agg(L)}, L};
  }
  const repScope = () => (X.op ? opN(X.op) : myOps().length === OPS.length ? 'all ice cream operations' : 'my operations') + ', ' + (X.f.month ? 'claim month ' + my(X.f.month) : 'all claim months');
  function report() {
    if (X.f.month && !months().includes(X.f.month)) X.f.month = '';
    const D = repData(), t = D.tot.a, T = (c, v, s) => '<div class="tile ' + c + '"><b>' + v + '</b><span>' + s + '</span></div>';
    const bar = a => a.sent ? '<div class="fx-bar" role="img" aria-label="Reimbursed ' + pc(a.got, a.sent) + ', pending ' + pc(a.pend, a.sent) + '">' + [['g', a.got], ['p', a.pend], ['r', a.ref]].map(x => x[1] ? '<i class="' + x[0] + '" style="width:' + (x[1] / a.sent * 100) + '%"></i>' : '').join('') + '</div>' : '';
    const row = r => '<tr class="' + (r.k === 'grp' ? 'grp' : r.k === 'tot' ? 'tot' : r.k === 'sub' ? 'pick' : '') + '"' + (r.k === 'sub' ? ' data-fx="repcat" data-o="' + r.op + '" data-c="' + r.cat + '" tabindex="0"' : '') + '><td' + (r.k === 'sub' ? ' class="in"' : '') + '>' + r.name + '</td><td class="n">' + (r.a.n || '-') + '</td><td class="n">' + z(r.a.sent) + '</td><td class="n">' + z(r.a.got) + '</td><td class="n">' + pc(r.a.got, r.a.sent) + '</td><td class="n">' + z(r.a.pend) + '</td><td class="n">' + pc(r.a.pend, r.a.sent) + '</td><td class="n">' + z(r.a.ref) + '</td><td>' + bar(r.a) + '</td><td class="n">' + z(r.a.ts) + '</td></tr>';
    const tbl = (h, rows) => '<div class="wrap"><table class="fx" style="min-width:900px"><thead><tr><th>' + h + '</th><th class="n">Claims sent</th><th class="n">Sent to CCS</th><th class="n">Reimbursed</th><th class="n">%</th><th class="n">Pending</th><th class="n">%</th><th class="n">Not reimbursed</th><th>Share of sent</th><th class="n">Still to send</th></tr></thead><tbody>' + rows + row(D.tot) + '</tbody></table></div>';
    $('page').innerHTML = '<div class="row2" style="justify-content:space-between"><div><h2 class="pt">FOC Report: all operations</h2><div class="hint">Claims to CCS, as at ' + dm(today()) + ' · ' + repScope() + ' · amounts in Rs</div></div><div class="row2 noprint">' + monSel() + '<button class="btn" data-fx="repxls"' + (D.L.length ? '' : ' disabled') + '>&#11015; Excel</button><button class="btn" data-fx="print">Print</button></div></div>' + opBar()
      + '<div class="grid">' + T('', money(t.sent), 'Sent to CCS (' + t.n + ' claims)') + T('g', money(t.got), 'Reimbursed (' + pc(t.got, t.sent) + ' of sent)') + T('a', money(t.pend), 'Pending (' + pc(t.pend, t.sent) + ' of sent)') + T('r', money(t.ref), 'Not reimbursed (' + pc(t.ref, t.sent) + ' of sent)') + T('', money(t.ts), 'Still to send') + '</div>'
      + '<div class="fx-key hint"><span><i class="g"></i>Reimbursed</span><span><i class="p"></i>Pending</span><span><i class="r"></i>Not reimbursed</span></div>'
      + '<h3 style="margin:10px 0 6px">By operation and category</h3>' + tbl('Operation / category', D.ops.map(o => row(o) + o.sub.map(row).join('')).join(''))
      + '<h3 style="margin:14px 0 6px">By claim month</h3>' + tbl('Claim month', D.mon.map(row).join(''))
      + '<div class="hint">Sent to CCS = Reimbursed + Pending + Not reimbursed (with the short reimbursed parts). Still to send is not in Sent. Cancelled claims are left out. Click a category to see its claims.</div>';
  }
  function repXls() {
    const D = repData(), T = (t, s) => ({t, s}), g = [[T('FOC Report: claims to CCS', 1)], [T('As at ' + dm(today()) + '. ' + repScope() + '. Amounts in Rs.', 2)], []], H = ['Claims sent', 'Sent to CCS', 'Reimbursed', 'Reimbursed %', 'Pending', 'Pending %', 'Not reimbursed', 'Still to send'];
    const S = {grp: [17, 18, 19], sub: [4, 5, 12], mon: [4, 5, 12], tot: [10, 11, 15]};
    // sum = the row numbers that this row adds up, or null for a row of figures
    const put = (r, sum) => { const n = g.length + 1, [a, b, p] = S[r.k], x = r.a, f = (c, v, s) => sum && sum.length ? {f: sum.map(q => c + q).join('+'), v, s} : {v, s}, q = (c, v) => ({f: 'IF(C' + n + '=0,0,' + c + n + '/C' + n + ')', v: x.sent ? v / x.sent : 0, s: p}); g.push([T((r.k === 'sub' ? '    ' : '') + r.name, a), f('B', x.n, a), f('C', x.sent, b), f('D', x.got, b), q('D', x.got), {f: 'C' + n + '-D' + n + '-H' + n, v: x.pend, s: b}, q('F', x.pend), f('H', x.ref, b), f('I', x.ts, b)]); return n; };
    g.push([T('Operation / category', 3), ...H.map(h => T(h, 3))]);
    const tops = D.ops.map(o => { const n = g.length + 1; put(o, o.sub.map((_, i) => n + 1 + i)); o.sub.forEach(s => put(s)); return n; }); put(D.tot, tops);
    g.push([]); g.push([T('Claim month', 3), ...H.map(h => T(h, 3))]); const ms = D.mon.map(m => put(m)); put(D.tot, ms);
    return ccXlsx('FOC Report' + (X.op ? ' ' + opN(X.op) : ' all operations') + (X.f.month ? ' ' + my(X.f.month) : '') + ' ' + today() + '.xlsx', 'FOC Report', g, [], [30, 12, 18, 18, 13, 18, 12, 18, 18], 4);
  }
  const again = () => (page === 'items' ? summary : page === 'total' ? report : list)();

  // ---------- One category ----------
  const FS = [['open', 'Open (to send + pending)', isOpen], ['to_send', 'To send', r => r.status === 'to_send'], ['pending', 'Sent, pending', isPend], ['late', 'Pending over 60 days', r => days(r) > 60], ['reimbursed', 'Reimbursed', r => r.status === 'reimbursed'], ['refused', 'Not / short reimbursed', r => r.status === 'refused'], ['noted', 'With a note', r => r.status !== 'cancelled' && !!noteOf(r)], ['cancelled', 'Cancelled', r => r.status === 'cancelled'], ['all', 'All claims (without cancelled)', r => r.status !== 'cancelled']];
  function shown() {
    const t = X.f.text.trim().toLowerCase(), f = FS.find(x => x[0] === X.f.status)[2];
    return X.rows.filter(r => r.category === cat() && inOp(r) && inDg(r) && f(r) && (!X.f.month || r.claim_month === X.f.month) && (!t || [r.code, r.ref_no, r.invoice_no, r.party, r.remarks, r.reimb_ref, noteOf(r)].some(v => String(v || '').toLowerCase().includes(t))));
  }
  function list() {
    if (X.f.month && !months().includes(X.f.month)) X.f.month = '';
    const c = cat(), all = X.rows.filter(r => r.category === c && inOp(r) && r.status !== 'cancelled'), base = all.filter(inDg);
    $('page').innerHTML = '<div class="row2" style="justify-content:space-between"><div><h2 class="pt">FOC: ' + catN(c) + (c === 'discount' && X.dg ? ' · ' + dgN(X.dg) : '') + (X.op ? ' · ' + opN(X.op) : '') + '</h2><div class="hint">Claims to CCS, as at ' + dm(today()) + '. ' + role() + '</div></div><div class="row2 noprint">' + (enterOps().length ? '<button class="btn p" data-fx="add">+ Add claim</button>' : '') + (OPS.some(o => canConfirm(o[0])) ? '<button class="btn" data-fx="mon">Monthly total received</button>' : '') + '<button class="btn" data-fx="xls">&#11015; Excel</button><button class="btn" data-fx="print">Print</button></div></div>'
      + opBar() + (c === 'discount' ? dgBar(all) : '') + tiles(base) + '<div class="filters noprint"><select id="fxStatus" aria-label="Status">' + FS.map(f => '<option value="' + f[0] + '"' + (X.f.status === f[0] ? ' selected' : '') + '>' + f[1] + '</option>').join('') + '</select>' + monSel() + '<input id="fxText" placeholder="Search reference, invoice, customer" value="' + esc(X.f.text) + '" style="flex:1;min-width:200px"></div><div id="fxList"></div>';
    rowsH();
  }
  function rowsH() {
    const l = shown(), don = cat() === 'donation', hNo = '<th>Operation</th><th>Claim month</th>', hRef = '<th>Reference / Invoice</th>';
    $('fxList').innerHTML = '<div class="hint">' + FS.find(x => x[0] === X.f.status)[1] + ': ' + l.length + ' claims</div><div class="wrap"><table class="fx" style="min-width:1080px"><thead><tr>' + (don ? hRef + hNo : hNo + hRef) + '<th>Customer / subject</th><th>Sent</th><th class="n">Days open</th><th class="n">Amount</th><th class="n">Reimbursed</th><th class="n">Balance</th><th>Status</th><th>Entered / Confirmed by</th></tr></thead><tbody>'
      + (l.map(r => { const d = days(r), cNo = '<td>' + opN(r.operation) + '</td><td style="white-space:nowrap">' + my(r.claim_month) + '</td>', cRef = '<td>' + (esc(r.ref_no || '') || '-') + (r.invoice_no ? '<small>Invoice ' + esc(r.invoice_no) + '</small>' : '') + '</td>'; return '<tr class="pick" data-fx="open" data-id="' + r.id + '" tabindex="0">' + (don ? cRef + cNo : cNo + cRef) + '<td>' + (esc(r.party || '') || '-') + (r.remarks ? '<small>' + esc(r.remarks) + '</small>' : '') + (noteOf(r) ? '<div class="fx-note">Note: ' + esc(noteOf(r)) + (r.last_note ? ' <small>' + esc(r.last_note_by || '') + ', ' + at(r.last_note_at) + '</small>' : '') + '</div>' : '') + '</td><td style="white-space:nowrap">' + (dm(r.sent_date) || 'Not sent') + '</td><td class="n' + (d > 60 ? ' fx-late' : '') + '">' + (d == null ? '-' : d) + '</td><td class="n">' + money(r.amount) + '</td><td class="n">' + z(got(r)) + '</td><td class="n"><b>' + z(r.status === 'cancelled' ? 0 : bal(r)) + '</b>' + (canBal(r) ? '<small>Change</small>' : '') + '</td><td>' + tag(r) + (r.reimb_date ? '<small>' + dm(r.reimb_date) + '</small>' : '') + '</td><td>' + esc(r.entered_name || '') + (r.confirmed_name ? '<small>' + esc(r.confirmed_name) + '</small>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="11" class="hint">' + (X.rows.some(r => r.category === cat()) ? 'No claims match the filters.' : 'No ' + catN(cat()) + ' claims are entered yet.') + '</td></tr>')
      + (l.length ? '<tr class="tot"><td colspan="6">Total of the claims shown' + (l.some(r => r.status === 'cancelled') ? ' (cancelled left out)' : '') + '</td>' + [amt, got, bal].map(f => '<td class="n">' + z(add(l.filter(r => r.status !== 'cancelled'), f)) + '</td>').join('') + '<td colspan="2"></td></tr>' : '') + '</tbody></table></div>';
  }

  // ---------- Drawers ----------
  const panel = h => { $('panel').innerHTML = h; $('panel').dataset.from = ''; $('panel').classList.add('open'); $('panel').scrollTop = 0; };
  const head = (t, s) => '<div class="dh"><div><h3>' + t + '</h3><div class="hint">' + s + '</div></div><button class="btn" data-fx="close">Close</button></div>';
  const say = m => { const e = $('fxErr'); if (e) e.textContent = m || ''; };
  const fld = (id, label, attr, v) => '<label for="' + id + '">' + label + '</label><input id="' + id + '" ' + attr + ' value="' + esc(v == null ? '' : v) + '">';
  function form(r) {
    X.id = r ? r.id : 0; X.dup = false; const eo = enterOps(), c0 = r ? r.category : cat(), o0 = r ? r.operation : X.op && canEnter(X.op) ? X.op : eo.length === 1 ? eo[0][0] : '';
    panel(head(r ? 'Change ' + r.code : 'Add claim', 'What is to be sent, or was sent, to CCS') + '<div class="frm"><label for="fxC">Category *</label><select id="fxC"><option value="">Choose</option>' + CATS.map(c => '<option value="' + c[0] + '"' + (c[0] === c0 ? ' selected' : '') + '>' + c[1] + '</option>').join('') + '</select>'
      + '<label for="fxO">Operation *</label><select id="fxO"><option value="">Choose</option>' + eo.map(o => '<option value="' + o[0] + '"' + (o[0] === o0 ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>'
      + '<div class="fx-row"><div>' + fld('fxM', 'Claim month *', 'type="month" max="' + today().slice(0, 7) + '"', (r ? r.claim_month : today()).slice(0, 7)) + '</div><div>' + fld('fxA', 'Amount Rs *', 'inputmode="decimal" autocomplete="off"', r ? money(r.amount) : '') + '</div></div>'
      + fld('fxD', 'Sent to CCS on (blank = not sent yet)', 'type="date" max="' + today() + '"', r ? r.sent_date : '') + '<div class="fx-row"><div>' + fld('fxR', 'Reference no', 'maxlength="60"', r && r.ref_no) + '</div><div>' + fld('fxI', 'Invoice no', 'maxlength="60"', r && r.invoice_no) + '</div></div>'
      + fld('fxP', 'Customer / subject', 'maxlength="160"', r && r.party) + '<label for="fxN">Remarks</label><textarea id="fxN" rows="3" maxlength="500">' + esc(r && r.remarks || '') + '</textarea><div class="err" id="fxErr" role="alert"></div><div class="row2" style="margin-top:8px"><button class="btn p" data-fx="save" id="fxSave">Save</button>' + (r ? '' : '<button class="btn" data-fx="savenew">Save and add another</button>') + '<button class="btn" data-fx="' + (r ? 'open' : 'close') + '" data-id="' + X.id + '">Cancel</button></div></div>');
  }
  const num = s => { s = String(s).replace(/,/g, '').trim(); return /^\d+(\.\d{1,2})?$/.test(s) ? Number(s) : null; };
  async function save(more) {
    const v = i => $(i).value.trim(), r = X.rows.find(x => x.id === X.id), a = num(v('fxA'));
    if (!v('fxC')) return say('Choose the category.'); if (!v('fxO')) return say('Choose the operation.'); if (!/^\d{4}-\d\d$/.test(v('fxM'))) return say('Choose the claim month.'); if (!a) return say('Type the amount, above 0, for example 12500.50.');
    if ($('fxD').validity.badInput) return say('The sent date is not complete.');
    say('Saving...');
    try {
      const c = await api('/rest/v1/rpc/foc_put', {method: 'POST', body: {p: {id: r ? r.id : null, ver: r ? r.ver : null, category: v('fxC'), operation: v('fxO'), claim_month: v('fxM') + '-01', amount: a, sent_date: v('fxD') || null, ref_no: v('fxR'), invoice_no: v('fxI'), party: v('fxP'), remarks: v('fxN'), dup_ok: X.dup}}});
      await after(c.code + (r ? ' changed' : ' saved'));
      if (more) { form(null); $('fxC').value = c.category; $('fxO').value = c.operation; $('fxM').value = c.claim_month.slice(0, 7); $('fxD').value = c.sent_date || ''; $('fxA').focus(); } else open(c.id);
    } catch (e) { if (/^DUPLICATE/.test(e.message)) { X.dup = true; say(e.message.replace('DUPLICATE: ', '') + '. If it is really a different claim, press Save again.'); $('fxSave').textContent = 'Save anyway'; } else say('Not saved: ' + e.message); }
  }
  async function after(msg) { await load(); if (mod === 'ccsfoc') (page === 'items' ? summary : list)(); toast(msg); }
  async function open(id) {
    const r = X.rows.find(x => x.id === Number(id)); if (!r) return; X.id = r.id;
    const row = (k, v) => v ? '<dt>' + k + '</dt><dd>' + v + '</dd>' : '', d = days(r), en = canEnter(r.operation), co = canConfirm(r.operation), dt = (i, l, v) => fld(i, l, 'type="date" max="' + today() + '" min="' + (r.sent_date || '') + '"', v);
    const top = head(r.code + ' ' + tag(r), catN(r.category) + ' · ' + opN(r.operation) + ' · ' + my(r.claim_month)) + '<div class="plan"><dl>' + row('Amount', 'Rs ' + money(r.amount)) + row('Reimbursed', got(r) ? 'Rs ' + money(r.reimb_amount) : '') + (r.status === 'cancelled' ? '' : row('Balance', 'Rs ' + money(bal(r)))) + row('Sent to CCS', dm(r.sent_date) || 'Not sent yet') + row('Days open', d == null ? '' : String(d)) + row('Reference no', esc(r.ref_no || '')) + row('Invoice no', esc(r.invoice_no || '')) + row('Customer / subject', esc(r.party || '')) + row('Remarks', esc(r.remarks || '')) + '</dl></div>';
    panel(top + '<div class="hint" id="fxLog">Loading history...</div>');
    let log = []; try { log = await api('/rest/v1/foc_claim_log?claim_id=eq.' + r.id + '&select=*&order=id') || []; } catch (e) { const el = $('fxLog'); if (el) el.textContent = 'History could not be loaded: ' + e.message; return; }
    if (X.id !== r.id || !$('fxLog')) return;
    const mine = !isOwner() && log.some(x => x.by_user === sess.user.id && ['add', 'edit', 'sent', 'resend'].includes(x.action)); let h = '';
    if (r.status !== 'cancelled') h += '<div class="fx-box"><b>Add a note</b>' + fld('fxNt', 'Note *', 'maxlength="500" autocomplete="off"', '') + '<div class="row2" style="margin-top:8px"><button class="btn p" data-fx="note">Save the note</button></div><div class="hint">Only the note is saved. The status and the amounts do not change. Everybody with access to this claim sees it.</div></div>';
    if (en && r.status === 'to_send') h += '<div class="fx-box"><b>Sent to CCS</b>' + dt('fxSd', 'Sent on *', today()) + '<div class="row2" style="margin-top:8px"><button class="btn p" data-fx="act" data-a="sent" data-d="fxSd">Mark as sent</button></div></div>';
    if (en && r.status === 'refused') h += '<div class="fx-box"><b>Send it to CCS again</b>' + dt('fxSd', 'Sent again on *', today()) + fld('fxSn', 'Note', 'maxlength="500"', '') + '<div class="row2" style="margin-top:8px"><button class="btn p" data-fx="act" data-a="resend" data-d="fxSd" data-n="fxSn">Sent again</button></div></div>';
    const uns = r.category === 'super_margin' && r.status === 'to_send';
    if (co && (isPend(r) || uns)) h += mine ? '<div class="fx-box hint">You entered or sent this claim, so another person must confirm the reimbursement.</div>' : '<div class="fx-box"><b>Was it reimbursed?</b>' + (uns ? '<div class="hint">This claim is not marked as sent yet. Give the date it was sent, and confirm it here.</div>' + dt('fxPs', 'Sent to CCS on *', '') : '') + '<div class="fx-row"><div>' + dt('fxCd', 'Date *', today()) + '</div><div>' + fld('fxCa', 'Amount received Rs', 'inputmode="decimal" autocomplete="off"', money(bal(r))) + '</div></div>' + fld('fxCr', 'Credit note / bank reference', 'maxlength="60"', '') + fld('fxCn', 'Note (needed when not reimbursed)', 'maxlength="500"', '') + '<div class="row2" style="margin-top:10px"><button class="btn p" data-fx="act" data-a="reimbursed" data-d="fxCd" data-n="fxCn">Reimbursed</button><button class="btn d" data-fx="act" data-a="refused" data-d="fxCd" data-n="fxCn">' + (got(r) ? 'Short reimbursed (the rest will not come)' : 'Not reimbursed') + '</button></div><div class="hint">When only a part came, type that amount: the rest stays pending.</div></div>';
    if (canBal(r)) h += mine ? '<div class="fx-box hint">You entered or sent this claim, so another person must change the balance.</div>' : '<div class="fx-box"><b>Change the balance</b><div class="fx-row"><div>' + fld('fxBv', 'New balance Rs *', 'inputmode="decimal" autocomplete="off"', money(bal(r))) + '</div><div>' + dt('fxBd', 'Date *', today()) + '</div></div>' + fld('fxBn', 'Why it is changed *', 'maxlength="400"', '') + '<div class="row2" style="margin-top:8px"><button class="btn p" data-fx="bal">Save the balance</button></div><div class="hint">Balance = what CCS still has to pay, from 0 to Rs ' + money(r.amount) + '. The rest counts as reimbursed. The earlier figures stay in the history.</div></div>';
    if (co && !mine && log.some(x => x.live && ['reimbursed', 'refused'].includes(x.action))) h += '<div class="fx-box"><b>Wrong confirmation?</b>' + fld('fxUn', 'Why it is taken back *', 'maxlength="500"', '') + '<div class="row2" style="margin-top:8px"><button class="btn" data-fx="act" data-a="undo" data-n="fxUn">Take back the last confirmation</button></div></div>';
    if (en && ['to_send', 'sent'].includes(r.status)) h += '<div class="fx-box"><b>Correct it</b><div class="row2" style="margin-top:6px"><button class="btn" data-fx="edit">Change the details</button></div>' + fld('fxXn', 'Cancel: why? *', 'maxlength="500"', '') + '<div class="row2" style="margin-top:8px"><button class="btn d" data-fx="act" data-a="cancel" data-n="fxXn">Cancel this claim</button></div></div>';
    if (isOwner()) h += '<div class="fx-box"><b>Delete (Super Admin only)</b>' + fld('fxDn', 'Why it is deleted *', 'maxlength="500"', '') + '<div class="row2" style="margin-top:8px"><button class="btn d" data-fx="del">Delete this claim</button></div><div class="hint">The claim goes out of every list and total. A copy with its history is kept in the database.</div></div>';
    panel(top + '<div class="err" id="fxErr" role="alert"></div>' + h + '<h4 class="dh4">History</h4><div id="fxLog">' + log.map(x => '<div class="fx-log' + (x.live ? '' : ' off') + '"><b>' + ACT[x.action] + '</b>' + (x.action === 'reimbursed' || x.action === 'add' || x.action === 'balance' ? ' Rs ' + money(x.amount) : '') + (x.live ? '' : ' (no longer counts)') + '<small>' + esc(x.by_name || '') + ', ' + at(x.at) + (x.on_date ? ' · date ' + dm(x.on_date) : '') + (x.ref && x.action === 'reimbursed' ? ' · ref ' + esc(x.ref) : '') + '</small>' + (x.note ? '<div>' + esc(x.note) + '</div>' : '') + '</div>').join('') + '</div>');
  }
  async function act(b) {
    const r = X.rows.find(x => x.id === X.id), a = b.dataset.a, v = k => b.dataset[k] ? $(b.dataset[k]).value.trim() : '', am = a === 'reimbursed' ? num($('fxCa').value) : null; if (!r) return;
    const uns = r.status === 'to_send' && ['reimbursed', 'refused'].includes(a), ps = uns ? $('fxPs').value : ''; if (uns && !ps) { say('Give the date it was sent to CCS.'); return $('fxPs').focus(); }
    if (b.dataset.d && !v('d')) return say('Give the date.'); if (uns && v('d') < ps) return say('The date cannot be before the sent date.'); if (a === 'reimbursed' && !am) return say('Type the amount received, above 0.'); if (a === 'reimbursed' && am > bal(r)) return say('The amount is more than the balance Rs ' + money(bal(r)) + '.');
    if (['refused', 'undo', 'cancel'].includes(a) && !v('n')) { say(a === 'refused' ? 'Write in the note why it was not reimbursed.' : 'Write the reason first.'); return $(b.dataset.n).focus(); }
    say('Saving...');
    try { const c = await api('/rest/v1/rpc/' + (uns ? 'foc_pass_unsent' : 'foc_act'), {method: 'POST', body: {...(uns ? {p_sent: ps} : {}), p_id: r.id, p_ver: r.ver, p_action: a, p_date: v('d') || null, p_amount: am, p_ref: a === 'reimbursed' ? $('fxCr').value.trim() || null : null, p_note: v('n') || null}}); await after(c.code + ': ' + stN(c)); open(c.id); }
    catch (e) { say('Not saved: ' + e.message); }
  }
  async function addNote() {
    const r = X.rows.find(x => x.id === X.id), n = $('fxNt').value.trim(); if (!r) return; if (!n) { say('Write the note first.'); return $('fxNt').focus(); }
    say('Saving...');
    try { const c = await api('/rest/v1/rpc/foc_note', {method: 'POST', body: {p_id: r.id, p_note: n}}); await after('Note saved'); open(c.id); } catch (e) { say('Not saved: ' + e.message); }
  }
  async function setBal() {
    const r = X.rows.find(x => x.id === X.id), v = num($('fxBv').value), d = $('fxBd').value, n = $('fxBn').value.trim(); if (!r) return;
    if (v == null) return say('Type the new balance, for example 12500.50 (0 = all reimbursed).'); if (v > amt(r)) return say('The balance cannot be more than the claim amount Rs ' + money(r.amount) + '.'); if (!d) return say('Give the date.'); if (!n) { say('Write why it is changed.'); return $('fxBn').focus(); }
    say('Saving...');
    try { const c = await api('/rest/v1/rpc/foc_set_balance', {method: 'POST', body: {p_id: r.id, p_ver: r.ver, p_balance: v, p_date: d, p_note: n}}); await after(c.code + ': balance Rs ' + money(bal(c))); open(c.id); } catch (e) { say('Not saved: ' + e.message); }
  }
  async function del(b) {
    const r = X.rows.find(x => x.id === X.id), n = $('fxDn').value.trim(); if (!r) return;
    if (!n) { say('Write the reason first.'); return $('fxDn').focus(); }
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Press again to delete ' + r.code; return say(''); }
    say('Deleting...');
    try { const c = await api('/rest/v1/rpc/foc_delete', {method: 'POST', body: {p_id: r.id, p_ver: r.ver, p_note: n}}); X.id = 0; closeDrawer(); await after(c + ' deleted'); } catch (e) { say('Not deleted: ' + e.message); }
  }

  // ---------- Monthly total received: one amount for a category + operation + claim month, oldest sent claim first (foc_pay_month) ----------
  const monL = (o, m) => X.rows.filter(r => r.category === X.mc && r.operation === o && r.claim_month === m && isPend(r)).sort((a, b) => (a.sent_date || '').localeCompare(b.sent_date || '') || a.id - b.id);
  const monOpt = o => [...new Set(X.rows.filter(r => r.category === X.mc && r.operation === o && isPend(r)).map(r => r.claim_month))].sort();
  function monForm(o) {
    X.id = 0; X.mc = cat(); const os = OPS.filter(x => canConfirm(x[0]) && monOpt(x[0]).length);
    const top = head('Monthly total received', catN(X.mc) + ': one amount for the whole month, not claim by claim');
    if (!os.length) return panel(top + '<div class="fx-box hint">No ' + catN(X.mc) + ' claim is pending. A claim that is still "To send" must be marked as sent first.</div>');
    o = o || (os.some(x => x[0] === X.op) ? X.op : os[0][0]); const ms = monOpt(o), m0 = ms.includes(X.f.month) ? X.f.month : ms[0];
    panel(top + '<div class="frm"><label for="fxMo">Operation *</label><select id="fxMo">' + os.map(x => '<option value="' + x[0] + '"' + (x[0] === o ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select><label for="fxMm">Claim month *</label><select id="fxMm">' + ms.map(m => { const l = monL(o, m); return '<option value="' + m + '"' + (m === m0 ? ' selected' : '') + '>' + my(m) + ': ' + l.length + ' pending, Rs ' + money(add(l, bal)) + '</option>'; }).join('') + '</select>'
      + '<div class="fx-row"><div>' + fld('fxMd', 'Date received *', 'type="date" max="' + today() + '"', today()) + '</div><div>' + fld('fxMa', 'Total received Rs *', 'inputmode="decimal" autocomplete="off"', '') + '</div></div>' + fld('fxMr', 'Credit note / bank reference', 'maxlength="60"', '') + fld('fxMn', 'Note', 'maxlength="300"', '')
      + '<div class="err" id="fxErr" role="alert"></div><div class="row2" style="margin-top:8px"><button class="btn p" data-fx="monsave">Save the monthly total</button><button class="btn" data-fx="close">Cancel</button></div><div id="fxMv"></div></div>');
    monPick();
  }
  function monPick() { $('fxMa').value = money(add(monL($('fxMo').value, $('fxMm').value), bal)); monView(); }
  function monView() {
    const l = monL($('fxMo').value, $('fxMm').value), tot = add(l, bal), a = num($('fxMa').value) || 0; let left = a; say(a > tot ? 'The amount is more than the pending total Rs ' + money(tot) + '.' : '');
    $('fxMv').innerHTML = '<div class="fx-box"><b>Pending Rs ' + money(tot) + ' - received Rs ' + money(a) + ' = still pending Rs ' + money(Math.max(0, r2(tot - a))) + '</b><div class="hint">The amount goes to the claim sent first, then to the next one.</div><div class="wrap"><table class="fx"><thead><tr><th>Claim</th><th class="n">Balance</th><th class="n">Received</th><th class="n">Left</th></tr></thead><tbody>'
      + l.map(r => { const t = Math.min(bal(r), left); left = r2(left - t); return '<tr><td>' + (esc(r.party || '') || '-') + (r.ref_no || r.invoice_no ? '<small>' + esc([r.ref_no, r.invoice_no].filter(Boolean).join(' / ')) + '</small>' : '') + '</td><td class="n">' + money(bal(r)) + '</td><td class="n">' + z(t) + '</td><td class="n">' + z(r2(bal(r) - t)) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  async function monSave() {
    const o = $('fxMo').value, m = $('fxMm').value, d = $('fxMd').value, a = num($('fxMa').value), tot = add(monL(o, m), bal);
    if (!d) return say('Give the date.'); if (!a) return say('Type the amount received, above 0.'); if (a > tot) return say('The amount is more than the pending total Rs ' + money(tot) + '.');
    say('Saving...');
    try { const c = await api('/rest/v1/rpc/foc_pay_month', {method: 'POST', body: {p_category: X.mc, p_operation: o, p_month: m, p_date: d, p_amount: a, p_pending: tot, p_ref: $('fxMr').value.trim() || null, p_note: $('fxMn').value.trim() || null}}); closeDrawer(); await after(my(m) + ': Rs ' + money(c.amount) + ' received, ' + c.closed + ' claims closed, Rs ' + money(c.left) + ' still pending'); }
    catch (e) { say('Not saved: ' + e.message); }
  }

  // ---------- Excel: the claims on the screen, totals as formulas ----------
  function excel() {
    const c = cat(), l = c ? shown() : X.rows.filter(r => r.status !== 'cancelled' && inOp(r) && (!X.f.month || r.claim_month === X.f.month)), T = (t, s) => ({t, s}), V = (v, s) => ({v, s});
    const dg = c === 'discount' && X.dg ? dgN(X.dg) : '', ord = a => c === 'donation' ? [a[3], a[4], ...a.slice(0, 3), ...a.slice(5)] : a, scope = [c ? catN(c) + (dg ? ' ' + dg : '') : 'All categories', X.op ? opN(X.op) : 'All operations', X.f.month ? 'claim month ' + my(X.f.month) : 'all claim months'].concat(c ? [FS.find(x => x[0] === X.f.status)[1]] : [], c && X.f.text.trim() ? ['search "' + X.f.text.trim() + '"'] : []).join(', ');
    const H = ord(['Category', 'Operation', 'Claim month', 'Reference no', 'Invoice no', 'Customer / subject', 'Sent to CCS', 'Days open', 'Amount (Rs)', 'Reimbursed (Rs)', 'Balance (Rs)', 'Status', 'Reimbursed / decided on', 'Credit note / bank ref', 'Entered by', 'Confirmed by', 'Remarks', 'Confirmation note', 'Last note']);
    const g = [[T('FOC: claims to CCS', 1)], [T('As at ' + dm(today()) + '. ' + scope + '.', 2)], [], H.map(h => T(h, 3))];
    const L = l.filter(r => r.status !== 'cancelled').concat(l.filter(r => r.status === 'cancelled')), n0 = 5, live = L.filter(r => r.status !== 'cancelled').length;
    L.forEach((r, i) => { const n = n0 + i, d = days(r), x = r.status === 'cancelled'; g.push(ord([T(catN(r.category), 4), T(opN(r.operation), 4), T(my(r.claim_month), 4), T(r.ref_no || '', 4), T(r.invoice_no || '', 4), T(r.party || '', 20), T(dm(r.sent_date), 4), d == null ? T('', 4) : {v: d, s: 4}, V(amt(r), 5), V(got(r), 5), x ? T('', 5) : {f: 'I' + n + '-J' + n, v: bal(r), s: 5}, T(stN(r), 4), T(dm(r.reimb_date), 4), T(r.reimb_ref || '', 4), T(r.entered_name || '', 4), T(r.confirmed_name || '', 4), T(r.remarks || '', 20), T(r.confirm_note || '', 20), T(r.last_note ? r.last_note + ' (' + (r.last_note_by || '') + ', ' + at(r.last_note_at) + ')' : '', 20)])); });
    if (live) g.push(H.map((h, i) => i >= 8 && i <= 10 ? {f: 'SUM(' + 'IJK'[i - 8] + n0 + ':' + 'IJK'[i - 8] + (n0 + live - 1) + ')', v: add(L.slice(0, live), [amt, got, bal][i - 8]), s: 11} : T(i ? '' : 'Total' + (live < L.length ? ' (without cancelled)' : ''), 10)));
    return ccXlsx('FOC ' + (c ? catN(c) : 'claims to CCS') + (dg ? ' ' + dg : '') + (X.op ? ' ' + opN(X.op) : '') + ' ' + today() + '.xlsx', 'FOC claims', g, [], ord([20, 15, 12, 16, 14, 30, 12, 9, 16, 16, 16, 16, 14, 18, 18, 18, 30, 30, 34]), 4);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fx]'); if (!b || b.disabled) return; const k = b.dataset.fx;
    if (k === 'close') { X.id = 0; closeDrawer(); } else if (k === 'op') { X.op = b.dataset.o; again(); } else if (k === 'repcat') { X.op = b.dataset.o; X.dg = ''; X.f.status = 'all'; X.f.text = ''; go(b.dataset.c); window.scrollTo(0, 0); } else if (k === 'repxls') repXls(); else if (k === 'dg') { X.dg = b.dataset.g; list(); } else if (k === 'cat') { go(b.dataset.c); window.scrollTo(0, 0); }
    else if (k === 'add') form(null); else if (k === 'edit') form(X.rows.find(r => r.id === X.id)); else if (k === 'open') open(b.dataset.id); else if (k === 'save') guard(() => save(false)); else if (k === 'savenew') guard(() => save(true));
    else if (k === 'act') guard(() => act(b)); else if (k === 'del') guard(() => del(b)); else if (k === 'bal') guard(setBal); else if (k === 'note') guard(addNote); else if (k === 'mon') monForm(); else if (k === 'monsave') guard(monSave); else if (k === 'xls') excel(); else if (k === 'print') window.print();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-fx]')) e.target.click(); });
  document.addEventListener('change', e => { const t = e.target; if (t.id === 'fxStatus') { X.f.status = t.value; list(); $('fxStatus').focus(); } else if (t.id === 'fxMonth') { X.f.month = t.value; cat() ? rowsH() : again(); } else if (t.id === 'fxMo') monForm(t.value); else if (t.id === 'fxMm') monPick(); });
  document.addEventListener('input', e => { if (e.target.id === 'fxText') { X.f.text = e.target.value; rowsH(); } else if (e.target.id === 'fxMa') monView(); else if (X.dup && ['fxR', 'fxI', 'fxC', 'fxO'].includes(e.target.id)) { X.dup = false; $('fxSave').textContent = 'Save'; say(''); } });

  function card(m) {
    setTimeout(async () => { try { await load(); const el = $('card-ccsfoc'), p = X.rows.filter(isPend); if (el) el.innerHTML = '<b>' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div><div style="font-size:20px;font-weight:700;margin-top:6px">' + money0(add(p, bal)) + '</div><div class="hint">pending from CCS · ' + p.length + ' claims · ' + p.filter(r => days(r) > 60).length + ' over 60 days · ' + X.rows.filter(r => r.status === 'to_send').length + ' to send</div>'; } catch (e) {} }, 0);
    return '<div class="card mcard" data-mod="ccsfoc" data-go="items" id="card-ccsfoc"><b>' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div></div>';
  }
  const MP = {items: () => show(summary), total: () => show(report), dash: () => go('items'), report: () => go('items'), card};
  CATS.forEach(c => MP[c[0]] = () => show(list));
  window.MODULE_PAGES = window.MODULE_PAGES || {}; window.MODULE_PAGES.ccsfoc = MP;
  window.FOC_CATS = CATS; window.FOC_OPS = OPS;
})();
