// Iceman IMS - Purchase Orders (own main category from v8.2) (v7.35 to v7.40, 2026-12-12, Oshan)
// Every month CBL Colombo, Kandy and Galle give a demand plan (Excel). The month's orders go to Iceman Stores by purchase order (C40 PDF).
// This section keeps both and shows, item by item, how much of the plan is ordered and where a PO goes above the plan.
// A PO raised in the middle of the month outside the plan is saved as a special order (kind 'extra', with who approved it): shown apart, not counted against the plan.
// v7.36: the first page is the approval chart of one PO: current stock, buffer (40% of 2 months' sales), PO request, status, decision (Supabase/65).
// v7.37: that page is laid out like the PO PDF itself, with the approval columns on the right; it prints on A4 portrait, 12 pt (v7.38; Supabase/66).
// v8.0 (Supabase/67): the whole process per operation: plan + morning stock / sales -> upload the PO -> check chart (Oshan's 7 columns, or the PO format)
//   -> decide (an item outside the plan needs the supporting email or document no) -> finish -> confirmation email text, kept in the database; a finished PO is locked until reopened.
// Pages: items = PO Approval, dash = Purchase Orders, report = Plans, Stock & Sales. Access: module 'po' per operation
// (View = see, Edit = upload plans and POs, Full = also decide on a PO and cancel it). Needs Supabase/64 purchase orders vs demand plan.sql.
// v9.3 (2026-12-18, Supabase/71): Stock on the way = approved items of other POs not marked Received; added to the stock in the buffer check. Received date on the Purchase Orders list (Edit access); over 14 days not received = red warning.
// v9.4 (2026-12-18, Supabase/72): what came per PO line is found from the morning stock files (po_match_receipts, run by Push-CblPoDataToIMS.ps1); on the way = line qty - what came.
// v9.8 (2026-12-19, Supabase/73): alert when an item that was rejected (or not decided yet) on a PO comes to the store anyway: popup when the IMS opens, red box on PO Approval and Purchase Orders, Home card. Closed with a note (Full access).
// Uses the main script's globals at run time only (api, fetchAll, $, esc, money, lvl, rank, me, mod, page, go).
(function () {
  const css = document.createElement('style');
  css.textContent = `
.po-st{display:inline-block;padding:2px 8px;border-radius:10px;font-size:11.5px;font-weight:700;white-space:nowrap}
.po-over{background:var(--danger-soft);color:var(--danger)}.po-case{background:#fff3d6;color:#8a5a00}.po-ok{background:var(--ok-soft);color:var(--ok)}.po-no{color:var(--muted)}
.po-sub td{background:rgba(127,127,127,.07);font-size:12px}
.po-drop{border:2px dashed var(--line2);border-radius:12px;padding:16px;text-align:center;margin:8px 0}
.po-pack{width:70px;text-align:right;padding:3px 5px}
.po-sc{overflow:auto;margin-top:10px;border-radius:8px;box-shadow:var(--shadow)}
.posheet{color-scheme:light;background:#fff;color:#000;min-width:980px;padding:20px 22px 18px;font-family:Cambria,"Times New Roman",serif;font-size:14px}
.posheet h1{margin:0;text-align:center;font-size:25px;line-height:1.2;color:#000}.posheet .ad{text-align:center;font-size:13px;line-height:1.3}
.posheet .tt{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;margin:10px 0 5px}.posheet .tt b{font-size:17px}.posheet .tt u{text-align:right;font-size:14px}
.posheet .hd{display:grid;grid-template-columns:1fr 1fr;border:1px solid #000}.posheet .hd>div{display:flex;flex-direction:column}.posheet .hd>div+div{border-left:1px solid #000}
.posheet .bx{padding:3px 6px;flex:1}.posheet .bx+.bx{border-top:1px solid #000;flex:none}.posheet .bx small{display:block;font-size:12px}
.posheet .ln{display:grid;grid-template-columns:150px 14px 1fr;padding:2px 6px;min-height:21px}.posheet .ln+.ln{border-top:1px solid #000}
#page .posheet table.it{margin-top:6px;border:2px solid #000;width:100%;min-width:0}
#page .posheet .it th{background:#fff;color:#000;border:1px solid #000;border-bottom:2px solid #000;text-align:center;font:700 13.5px Calibri,Carlito,sans-serif;white-space:normal;padding:4px 6px}
#page .posheet .it td{color:#000;border:0;border-left:1px solid #000;border-right:1px solid #000;border-bottom:1px solid #ddd;font-size:13.5px;padding:4px 6px;vertical-align:top}
#page .posheet .it th.ap{background:#e9ecf7}#page .posheet .it .ap1{border-left:2px solid #000}
.posheet .po-sm{font-family:Calibri,Carlito,sans-serif;color:#555}.posheet .po-st{font-family:Calibri,Carlito,sans-serif}.posheet .po-dec select,.posheet .po-dec input{font-size:13px;padding:4px 6px}
.posheet .ft{display:grid;grid-template-columns:1fr 300px;gap:40px;margin-top:8px;align-items:start}.posheet .ft>div{border:1px solid #000}
.posheet .ft .r{display:grid;grid-template-columns:130px 1fr;min-height:22px}.posheet .ft .r+.r{border-top:1px solid #000}.posheet .ft .r>*{padding:2px 6px}.posheet .ft .r>*+*{border-left:1px solid #000}.posheet .ft .tot .r>*+*{text-align:right}
.posheet .sg{display:grid;grid-template-columns:repeat(3,220px);justify-content:space-between;margin-top:26px;text-align:center}.posheet .sg div:first-child{min-height:20px}.posheet .sg span{display:block;border-top:1px dashed #000}
.posheet .nt{margin-top:10px;font:12px Calibri,Carlito,sans-serif;color:#333}
#poPrint{display:none}body.poPr #page>:not(#poPrint){display:none!important}body.poPr #poPrint{display:block}
#poPrint{color:#000;background:#fff;font:11.5pt/1.25 Cambria,"Times New Roman",Times,serif}#poPrint .posheet{min-width:0;padding:0;font:inherit}
#poPrint h1{font-size:18pt;margin:0;text-align:center;color:#000}#poPrint .ad{font-size:10.5pt;line-height:1.2}#poPrint .tt{margin:5px 0 4px}#poPrint .tt b{font-size:14pt}#poPrint .tt u{font-size:12pt}#poPrint .bx small{font-size:10.5pt}#poPrint .ln{grid-template-columns:150px 14px 1fr;padding:1px 6px;min-height:0}
#page #poPrint table.it{font-size:11pt;border:2px solid #000;width:100%;min-width:0;margin-top:7px;border-collapse:collapse;table-layout:fixed}
#page #poPrint .it th{font:700 10.5pt/1.15 Calibri,Carlito,Arial,sans-serif;padding:3px 2px!important;white-space:normal;position:static;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#page #poPrint .it td{font:11pt/1.2 Cambria,"Times New Roman",Times,serif;padding:3px 4px!important;vertical-align:top;border-bottom:1px solid #999;overflow-wrap:anywhere}#page #poPrint .it td.n{text-align:right;overflow-wrap:normal}#page #poPrint .it td.w{white-space:nowrap}
#page #poPrint .it tr{break-inside:avoid}#poPrint .it .sm{display:block;font:9.5pt/1.15 Calibri,Carlito,Arial,sans-serif;color:#222}
@media print{body.poPr #content,body.poPr #page,body.poPr .shell{padding:0!important;margin:0!important}}#poPrint .end{break-inside:avoid}#poPrint .ft{grid-template-columns:1fr 310px;gap:40px}#poPrint .ft .r{grid-template-columns:140px 1fr}#poPrint .sg{grid-template-columns:repeat(3,230px);margin-top:22px}#poPrint .nt{font:9.5pt/1.3 Calibri,Carlito,Arial,sans-serif;color:#000;margin-top:8px}
.po-al{border:2px solid var(--danger);border-radius:12px;background:var(--surface);padding:10px 14px;margin:8px 0}.po-al h3{margin:0 0 4px;color:var(--danger)}.po-al input{width:190px}.po-al .wrap table{min-width:0}.po-pop{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}.po-pop .po-al{max-width:760px;width:100%;max-height:86vh;overflow:auto;box-shadow:0 12px 40px rgba(0,0,0,.35)}
.po-sm{font-size:11.5px;color:var(--muted);font-weight:400}.po-dec{display:flex;flex-direction:column;gap:4px;min-width:190px}.po-p{display:none}table.po-ap td{vertical-align:top}
.po-ops{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-bottom:10px}.po-opc{display:block;text-align:left;background:var(--card);color:inherit;border:1px solid var(--line);border-radius:12px;padding:10px 12px;font:inherit;cursor:pointer;box-shadow:var(--shadow)}.po-opc.on{border:2px solid var(--brand,#1d2264);padding:9px 11px}.po-opc b{font-size:15px}.po-opc div{font-size:12.5px;margin-top:3px}.po-bad{color:var(--danger);font-weight:600}
#page table.po-ch td{vertical-align:top}#page table.po-ch th{white-space:normal}#page table.po-ch tr.need td{background:rgba(180,35,24,.05)}.po-seg{display:inline-flex;border:1px solid var(--line2);border-radius:8px;overflow:hidden}.po-seg button{border:0;background:none;color:inherit;padding:7px 12px;font:inherit;cursor:pointer}.po-seg button.on{background:#1d2264;color:#fff}
#poErr:not(:empty){position:sticky;bottom:10px;z-index:5;background:var(--card);border:1px solid var(--danger);border-radius:10px;padding:10px 14px;box-shadow:var(--shadow)}.po-mail{display:grid;grid-template-columns:130px 1fr;gap:6px 10px;align-items:center}.po-mail textarea{width:100%;min-height:330px;font:13.5px/1.45 Calibri,Carlito,sans-serif}.po-mail input{width:100%}
@media print{.po-dec,.po-ap .po-pack{display:none}.po-p{display:inline;font-weight:700}.po-st{border:1px solid #000;background:#fff!important;color:#000!important}}`;
  document.head.appendChild(css);

  const OPS = [['CBL', 'CBL Colombo', /COLOMBO/i], ['CBK', 'CBL Kandy', /KANDY/i], ['CBG', 'CBL Galle', /GALLE|MATARA/i]];
  const MON = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  const pad = n => String(n).padStart(2, '0');
  const thisMonth = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
  const mName = m => { const a = String(m).split('-'), n = MON[Number(a[1]) - 1]; return n[0] + n.slice(1).toLowerCase() + ' ' + a[0]; };
  const dmy = s => s ? String(s).slice(0, 10).split('-').reverse().join('-') : '';
  const q = v => v == null ? '' : Number(v).toLocaleString('en-US', {maximumFractionDigits: 2});
  const num = v => { if (typeof v === 'number') return isFinite(v) ? v : 0; const n = Number(String(v == null ? '' : v).replace(/,/g, '').trim()); return isFinite(n) ? n : 0; };
  const can = (o, need) => (me && me.role === 'admin') || rank(lvl(o, 'po')) >= rank(need);
  const myOps = () => OPS.filter(o => can(o[0], 'view'));
  const opN = c => (OPS.find(o => o[0] === c) || [c, c])[1];
  const here = p => mod === 'po' && page === p;
  const rpc = (f, body) => api('/rest/v1/rpc/' + f, {method: 'POST', body});

  const S = {loaded: false, op: '', month: '', plans: [], orders: [], packs: {}, pl: {}, ol: {}, files: [], al: [], fl: {}, po: 0, open: {}, appr: [], ct: {}, ref: {}, view: (() => { try { return localStorage.getItem('po_view') || 'chart'; } catch (e) { return 'chart'; } })()};

  // ---------- data ----------
  async function load(force) {
    if (S.loaded && !force) return;
    const [p, o, k, f, ap, ct, rc, al] = await Promise.all([fetchAll('/rest/v1/po_plans?select=*&order=month.desc,operation,version.desc'), fetchAll('/rest/v1/po_orders?select=*&order=po_date.desc,id.desc'), fetchAll('/rest/v1/po_packs?select=code,pack&order=code'), fetchAll('/rest/v1/po_files?select=id,operation,kind,from_date,to_date,full_period,file_name,by_name,updated_at&order=to_date.desc,id.desc'), fetchAll('/rest/v1/po_approvals?select=*&order=id.desc'), fetchAll('/rest/v1/po_contacts?select=*&order=operation'), fetchAll('/rest/v1/po_receipts?select=order_id,row_no,found,qty,recv,first_date,last_date&order=order_id,row_no').catch(() => []), fetchAll('/rest/v1/po_alerts?select=*&order=order_id.desc,row_no').catch(() => [])]);
    S.al = al; S.rc = {}; rc.forEach(x => (S.rc[x.order_id] = S.rc[x.order_id] || []).push(x));
    S.plans = p; S.orders = o; S.files = f; S.appr = ap; S.ct = {}; ct.forEach(x => S.ct[x.operation] = x); S.packs = {}; k.forEach(x => S.packs[x.code] = Number(x.pack)); S.ol = {}; S.loaded = true;
  }
  const planOf = (o, m) => S.plans.find(p => p.operation === o && p.month.slice(0, 7) === m);   // newest version first
  const apprOf = id => S.appr.find(a => a.order_id === id && !a.reopened_at) || null;   // the finished approval of a PO
  const RES = {approved: ['Approved', 'po-ok'], part: ['Partly approved', 'po-case'], rejected: ['Not approved', 'po-over']};
  const apTag = id => { const a = apprOf(id); return a ? '<span class="po-st ' + RES[a.result][1] + '">' + RES[a.result][0] + '</span>' : '<span class="po-st po-case">Waiting</span>'; };
  const ordersOf = (o, m) => S.orders.filter(x => x.operation === o && x.month.slice(0, 7) === m);
  async function planLines(id) { if (!S.pl[id]) S.pl[id] = await fetchAll('/rest/v1/po_plan_lines?select=*&plan_id=eq.' + id + '&order=row_no'); return S.pl[id]; }
  async function orderLines(ids) {
    const miss = ids.filter(i => !S.ol[i]);
    if (miss.length) { const r = await fetchAll('/rest/v1/po_order_lines?select=*&order_id=in.(' + miss.join(',') + ')&order=order_id,row_no'); miss.forEach(i => S.ol[i] = []); r.forEach(x => S.ol[x.order_id].push(x)); }
    return ids.map(i => S.ol[i]);
  }
  const fileOf = (o, kind) => S.files.find(f => f.operation === o && f.kind === kind);   // newest first
  async function fileLines(f) { if (!S.fl[f.id]) { const r = await api('/rest/v1/po_files?select=lines&id=eq.' + f.id); S.fl[f.id] = {lines: r[0].lines}; } return S.fl[f.id]; }
  // v9.8 (Supabase/73): items not approved on a PO that came anyway (10% of the line or more; the same limit as the receipts)
  const alCame = a => Number(a.came) > 0 && Number(a.came) >= Number(a.qty) * 0.1, alOpen = o => S.al.filter(a => (!o || a.operation === o) && !a.closed_at && alCame(a));
  const alWhy = a => a.later_ok ? '<span class="po-st po-case">Approved after it came</span>' : a.kind === 'reject' ? '<span class="po-st po-over">Rejected</span>' : '<span class="po-st po-case">Not decided yet</span>';
  function alTable(ls, act) {
    return '<div class="wrap"><table><thead><tr>' + (act ? '' : '<th>Operation</th>') + '<th>PO No</th><th>Item</th><th class="n">On the PO</th><th class="n">Came</th><th>Seen in stock file</th><th>Decision</th>' + (act ? '<th>What was found / done</th>' : '') + '</tr></thead><tbody>' + ls.map(a => { const o = S.orders.find(x => x.id === a.order_id) || {};
      return '<tr>' + (act ? '' : '<td>' + esc(opN(a.operation)) + '</td>') + '<td>' + (act ? '<button type="button" class="btn" data-alo="' + a.order_id + '" style="padding:2px 8px">' + esc(o.po_no || '') + '</button>' : '<b>' + esc(o.po_no || '') + '</b>') + '<div class="po-sm">' + dmy(o.po_date) + '</div></td><td>' + esc(a.item) + '<div class="po-sm">' + esc(a.code || '') + '</div></td><td class="n">' + q(a.qty) + '</td><td class="n"><b class="po-bad">' + q(a.came) + '</b></td><td>' + dmy(a.first_date) + (a.last_date && a.last_date !== a.first_date ? ' to ' + dmy(a.last_date) : '') + '</td><td>' + alWhy(a) + '</td>'
        + (act ? '<td>' + (can(a.operation, 'full') ? '<span style="display:flex;gap:4px;flex-wrap:wrap"><input data-aln="' + a.order_id + '|' + a.row_no + '" placeholder="e.g. sent back, or who agreed to keep it"><button type="button" class="btn" data-alc="' + a.order_id + '|' + a.row_no + '">Close</button></span>' : '<span class="hint">Full access closes it</span>') + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function alBox(o) {
    const ls = alOpen(o), nf = S.al.filter(a => a.operation === o && a.kind === 'reject' && !a.closed_at && !a.found);
    return (ls.length ? '<div class="po-al noprint"><h3>&#9888; ' + ls.length + ' item' + (ls.length > 1 ? 's' : '') + ' not approved, but came to the store</h3><div class="hint">Found from the C40 stock and sales files. It can also be a return or a transfer of the same item, so check the GRN / delivery note before acting.</div>' + alTable(ls, true) + '<div class="err" id="alErr"></div></div>' : '')
      + (nf.length ? '<div class="hint noprint" style="color:#8a5a00">Cannot be checked from the stock file (item not in it), check by hand whether it came: ' + esc(nf.map(a => a.item + ' (' + ((S.orders.find(x => x.id === a.order_id) || {}).po_no || '') + ')').join(', ')) + '.</div>' : '');
  }
  function alOn(fn) {
    document.querySelectorAll('#page [data-alo]').forEach(b => b.onclick = () => alGo(Number(b.dataset.alo)));
    document.querySelectorAll('#page [data-alc]').forEach(b => b.onclick = async () => { const k = b.dataset.alc.split('|'), v = document.querySelector('#page [data-aln="' + b.dataset.alc + '"]').value.trim();
      if (!v) { $('alErr').textContent = 'Type what was found or done first.'; return; }
      b.disabled = true; $('alErr').textContent = ''; try { await rpc('po_alert_close', {p_order: Number(k[0]), p_row: Number(k[1]), p_note: v}); await load(true); await fn(); } catch (e) { if ($('alErr')) $('alErr').textContent = e.message; b.disabled = false; } });
  }
  function alGo(id) { const x = S.orders.find(y => y.id === id); if (!x) return; S.op = x.operation; S.month = x.month.slice(0, 7); S.po = x.id; go('items', 'po'); scrollTo(0, 0); }
  // popup when the IMS opens: once per browser session for the same alerts, for users who can decide (Full access)
  function alPop() {
    const ls = alOpen().filter(a => can(a.operation, 'full')), key = ls.map(a => a.order_id + '-' + a.row_no + '-' + Number(a.came)).join(); if (!ls.length || document.querySelector('.po-pop')) return;
    try { if (sessionStorage.getItem('po_alert') === key) return; sessionStorage.setItem('po_alert', key); } catch (e) {}
    const d = document.createElement('div'); d.className = 'po-pop noprint'; d.innerHTML = '<div class="po-al" role="alertdialog" aria-label="Not approved items came"><h3>&#9888; Not approved, but came to the store</h3>' + alTable(ls, false) + '<div class="row2" style="margin-top:10px"><button class="btn p" data-x="go">Open and check</button><button class="btn" data-x="">Later</button></div></div>';
    d.onclick = e => { const b = e.target.closest('[data-x]'); if (!b && e.target !== d) return; d.remove(); if (b && b.dataset.x) alGo(ls[0].order_id); }; document.body.appendChild(d); d.querySelector('[data-x="go"]').focus();
  }
  async function run(pg, fn) {
    $('page').innerHTML = '<div class="hint">Loading...</div>';
    if (!S.month) S.month = thisMonth();
    if (!myOps().some(o => o[0] === S.op)) S.op = (myOps()[0] || [''])[0];
    if (!S.op) { $('page').innerHTML = '<div class="card hint">Purchase Orders is for CBL Colombo, Kandy and Galle. Your access has none of them; ask the Admin.</div>'; return; }
    try { await load(); if (here(pg)) await fn(); } catch (e) { if (here(pg)) $('page').innerHTML = '<div class="card err">Could not load: ' + esc(e.message) + '</div>'; }
  }

  // ---------- items: codes, names, case size ----------
  const nameKey = s => String(s || '').toUpperCase().replace(/(\\[RN])+/g, '').replace(/[^A-Z0-9]/g, '');
  const codeKey = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const hKey = s => codeKey(s).replace(/^(\d{6,})N\d*$/, '$1');   // C40 writes 8001197N for horeca code 8001197
  // units in one case from the name: "400GX4EA" = 4, "1800gX1DZ" = 12, "260GX12EA" = 12; the last "X number" counts, a weight (X 2KG) does not
  function packName(n) {
    let r = null; const re = /X\s*(\d+)(?!\d|\.|\s*(?:KG|G|ML|L)\b)\s*(DZ)?/gi; let m;
    while ((m = re.exec(String(n || '')))) r = Number(m[1]) * (m[2] ? 12 : 1);
    return r || null;
  }
  // plan quantity in pieces. DZ = 12; MC = the case size; EA / BAG / KG = 1. null = the case size is not known
  function unitF(unit, pack) { const u = String(unit || 'EA').toUpperCase(); return u === 'DZ' ? 12 : /^(MC|CS|CASE|CTN)$/.test(u) ? pack : 1; }

  // ---------- approval chart (v7.36): one PO, item by item ----------
  // Current stock = the location's own column of the C40 stock file (EXP and SHORT EXP columns are not counted).
  // Buffer stock = 40% of the sales of the last 2 months. Status:
  //   Not in plan = the demand plan has no quantity; Inside the buffer = in the plan and the stock with this PO stays inside the buffer (rounded up to a case), even when the plan is passed (shown under the status);
  //   Over demand plan = above the buffer, and earlier POs of the month + this PO are above the plan (a part case is rounded up); With plan = within the plan, but above the buffer.
  // A decided row keeps the figures it was decided on (po_decisions.snap).
  const BUF = 0.4;
  const ST = {over: ['Over demand plan', 'po-over'], none: ['Not in plan', 'po-over'], ask: ['Case size?', 'po-case'], ok: ['Inside the buffer', 'po-ok'], plan: ['With plan', 'po-case']};
  const DEC = [['ok', 'OK'], ['reject', 'Reject'], ['special', 'OK to special order']], RT = [['email', 'Email'], ['doc', 'Document no']];
  function planIndex(lines) {
    const by = {}, rows = [], put = (k, r) => { if (k.length > 1 && !by[k]) by[k] = r; };
    lines.forEach(l => {
      const fg = codeKey(l.fg_code); let r = fg && by['c' + fg];
      if (!r) { r = {fg: l.fg_code, hc: l.horeca_code, product: l.product, parts: []}; rows.push(r); put('c' + fg, r); put('h' + hKey(l.horeca_code), r); put('n' + nameKey(l.product), r); }
      r.parts.push(l);
    });
    return x => by['c' + codeKey(x.code)] || by['h' + hKey(x.code)] || by['n' + nameKey(x.description)] || null;
  }
  // v9.3 (Oshan, 2026-12-18): stock on the way = items OK / OK to special order on other approved POs of the operation that are not received yet
  //   (or received on / after the day of the stock file, so not in it yet); it is added to the current stock in the buffer check
  const LATE = 14, daysAgo = d => d ? Math.floor((Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5) : 0;
  // v9.4 (Supabase/72): received per PO line, found by po_match_receipts() from the morning stock files; under 10% of the line = noise, not counted
  const rcOf = (id, row) => (S.rc[id] || []).find(x => x.row_no === row) || null;
  const rcGot = x => x && Number(x.recv) >= Number(x.qty) * 0.1 ? Number(x.recv) : 0;
  function rcSum(id) {   // a PO: lines received in full (90%), in part, not yet, and the last stock file that showed goods
    const a = S.rc[id] || [], full = a.filter(x => rcGot(x) >= Number(x.qty) * 0.9).length, part = a.filter(x => rcGot(x) && rcGot(x) < Number(x.qty) * 0.9).length;
    return {n: a.length, full, part, last: a.reduce((m, x) => x.last_date && rcGot(x) && x.last_date > m ? x.last_date : m, '')};
  }
  function approve(po, lines, prior, find, stock, sales, dec, onway) {
    return lines.map(x => {
      const p = find(x), codes = new Set([codeKey(x.code), p && codeKey(p.fg)].filter(Boolean)), hc = new Set([hKey(x.code), p && hKey(p.hc)].filter(Boolean)), names = new Set([nameKey(x.description), p && nameKey(p.product)].filter(Boolean));
      const r = {x, p, code: x.code || '', item: x.description, qty: Number(x.qty || 0), value: Number(x.amount || 0)};
      const st = stock ? stock.lines.filter(s => codes.has(codeKey(s.code)) || hc.has(hKey(s.code)) || names.has(nameKey(s.item))) : [];
      st.forEach(s => names.add(nameKey(s.item)));
      const add = (a, k) => a.reduce((s, y) => s + Number(y[k] || 0), 0);
      r.stockIn = st.length > 0; r.stock = stock ? add(st, 'qty') : null; r.short = add(st, 'short') + add(st, 'exp');
      r.saleIn = !!sales && sales.lines.some(s => names.has(nameKey(s.item))); r.sale = sales ? add(sales.lines.filter(s => names.has(nameKey(s.item))), 'qty') : null;
      r.buf = r.sale == null ? null : Math.ceil(Math.round(Math.max(0, r.sale) * BUF * 1e4) / 1e4);
      const pp = Number(x.cases) > 0 ? r.qty / Number(x.cases) : 0;
      r.pack = S.packs[codeKey(p && p.fg || x.code)] || packName(x.description) || (p && packName(p.product)) || (pp > 0 && Number.isInteger(pp) ? pp : null);
      r.plan = 0; r.planTxt = ''; if (p) p.parts.forEach(l => { const v = Number(l.qty || 0), f = unitF(l.unit, r.pack); if (v) r.planTxt += (r.planTxt ? ' + ' : '') + q(v) + ' ' + (l.unit || ''); if (v && f == null) r.plan = null; else if (r.plan != null) r.plan += v * (f || 0); });
      r.prior = prior.reduce((s, y) => { const same = p ? find(y) === p : codeKey(y.code) === codeKey(x.code) || nameKey(y.description) === nameKey(x.description); return s + (same ? Number(y.qty || 0) : 0); }, 0);
      const up = n => r.pack ? Math.ceil(n / r.pack) * r.pack : n;
      const wl = (onway || []).filter(w => codes.has(codeKey(w.l.code)) || names.has(nameKey(w.l.description)));
      r.way = wl.reduce((s, w) => s + Number(w.l.qty || 0), 0); r.wayLate = wl.some(w => w.late);
      r.wayTxt = wl.map(w => q(w.l.qty) + ' on ' + w.po.po_no + ' (' + dmy(w.po.po_date) + (w.got ? ', ' + q(w.got) + ' of ' + q(w.all) + ' already came' : '') + (w.late ? ', not received after ' + daysAgo(w.po.po_date) + ' days' : '') + ')').join(', ');
      r.room = r.stock == null || r.buf == null ? null : up(Math.max(0, r.buf - Math.max(0, r.stock) - r.way));
      // a decided row keeps its figures; the status is worked out from them with the present rule
      r.d = dec.find(d => d.row_no === x.row_no) || null;
      if (r.d && r.d.snap) { if (!('way' in r.d.snap)) { r.way = null; r.wayTxt = 'decided before on-the-way was counted'; r.wayLate = false; } ['stock', 'stockIn', 'short', 'sale', 'saleIn', 'buf', 'plan', 'planTxt', 'prior', 'pack', 'room', 'way', 'wayTxt'].forEach(k => { if (k in r.d.snap) r[k] = r.d.snap[k]; }); if ('way' in r.d.snap) r.wayLate = false; }
      const over = r.plan == null ? 0 : r.prior + r.qty - r.plan, bt = r.room == null ? (r.stock == null ? 'stock' : 'sales') + ' file not uploaded' : r.qty <= r.room ? 'inside the buffer' : r.room ? 'buffer needs only ' + q(r.room) : !r.stockIn && !r.saleIn && !r.sale ? 'no stock or sales record in C40 (new item?)' : !r.buf ? 'no sales in the period, so no buffer' : r.way ? 'stock + on the way already cover the buffer' : 'stock already covers the buffer';
      r.st = r.plan == null ? 'ask' : !r.plan ? 'none' : r.room != null && r.qty <= r.room ? 'ok' : r.prior + r.qty > up(r.plan) ? 'over' : 'plan';   // the buffer is checked before the plan (Oshan, 2026-12-12)
      r.why = r.st === 'ask' ? 'plan ' + r.planTxt + ': type the pieces per case' : r.st === 'none' ? bt : r.st === 'ok' ? (over > 0 && r.prior + r.qty > up(r.plan) ? 'over plan by ' + q(over) + ' (plan ' + q(r.plan) : 'within plan (' + q(r.plan)) + (r.prior ? ', ordered before ' + q(r.prior) : '') + (over > 0 && r.prior + r.qty <= up(r.plan) ? ', rounded up to a case' : '') + ')' : r.st === 'over' ? 'plan ' + q(r.plan) + (r.prior ? ', ordered before ' + q(r.prior) : '') + ', over by ' + q(over) + '; ' + bt : 'plan ' + q(r.plan) + (r.prior ? ', ordered before ' + q(r.prior) : '') + (over > 0 ? ' (rounded up to a case)' : '') + '; ' + bt;
      r.need = po.kind === 'extra' || r.st === 'none' || r.st === 'over' || r.st === 'ask';   // outside the demand plan: only with the supporting email or document no
      r.miss = !!(r.d && r.d.decision === 'ok' && r.need);
      r.cdo = p ? Object.entries(p.parts.reduce((s, l) => { Object.entries(l.reps || {}).forEach(([k, v]) => { if (Number(v)) s[k + '|' + (l.unit || '')] = (s[k + '|' + (l.unit || '')] || 0) + Number(v); }); return s; }, {})).map(([k, v]) => k.split('|')[0] + ' ' + q(v) + ' ' + k.split('|')[1]).join(', ') : '';
      return r;
    });
  }
  const old = d => { const n = new Date(); return d < n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()); };
  function opCard(o) {
    const p = planOf(o[0], S.month), s = fileOf(o[0], 'stock'), l = fileOf(o[0], 'sales'), w = S.orders.filter(x => x.operation === o[0] && x.status === 'active' && !apprOf(x.id)).length, no = t => '<span class="po-bad">' + t + '</span>';
    return '<button type="button" class="po-opc' + (o[0] === S.op ? ' on' : '') + '" data-op="' + o[0] + '"><b>' + esc(o[1]) + '</b> ' + (w ? '<span class="po-st po-case">' + w + ' waiting</span>' : '<span class="po-st po-ok">Nothing waiting</span>') + (alOpen(o[0]).length ? ' <span class="po-st po-over">&#9888; ' + alOpen(o[0]).length + ' not approved came</span>' : '')
      + '<div>Demand plan ' + esc(mName(S.month)) + ': ' + (p ? 'received (v' + p.version + ')' : no('not received')) + '</div><div>Stock: ' + (s ? 'as of ' + dmy(s.to_date) + (old(s.to_date) ? ' ' + no('not today') : '') : no('not uploaded')) + '</div><div>Sales: ' + (l ? 'up to ' + dmy(l.to_date) + (l.full_period ? '' : ' ' + no('under 2 months')) : no('not uploaded')) + '</div></button>';
  }
  const picker = () => '<div class="noprint po-ops">' + myOps().map(opCard).join('') + '</div><div class="noprint row2" style="margin-bottom:8px"><label>Month <input type="month" id="poMon" value="' + S.month + '"></label>';
  function pickerOn(fn) {
    document.querySelectorAll('#page [data-op]').forEach(b => b.onclick = () => { S.op = b.dataset.op; S.open = {}; fn(); });
    $('poMon').onchange = e => { if (/^\d{4}-\d\d$/.test(e.target.value)) { S.month = e.target.value; S.open = {}; fn(); } };
  }
  const tile = (c, v, t) => '<div class="tile ' + c + '"><b>' + v + '</b><span>' + t + '</span></div>';

  // the PO as it is printed from C40 (same boxes and columns), with the approval columns on the right
  function sheet(po) {
    const d = po.doc || {}, sl = v => dmy(v).replace(/-/g, '/'), ln = (a, b) => '<div class="ln"><span>' + a + '</span><span>:</span><span>' + esc(b || '') + '</span></div>', r = (a, b) => '<div class="r"><span>' + a + '</span><span>' + esc(b == null ? '' : b) + '</span></div>', sg = (n, t) => '<div><div>' + esc(n || '') + '</div><span>' + t + '</span></div>', rate = Number(po.sub_total) ? Math.round(Number(po.vat || 0) / Number(po.sub_total) * 1000) / 10 : 0;
    return '<div class="po-sc"><div class="posheet" id="poSheet"><h1>' + esc(d.company || 'ICEMAN') + '</h1><div class="ad">' + (d.address || []).map(esc).join('<br>') + '</div><div class="tt"><span></span><b>Purchase Order</b><u>' + esc(po.location || '') + '</u></div>'
      + '<div class="hd"><div><div class="bx"><small>Supplier</small>' + [po.supplier || ''].concat(d.supplier_address || []).map(esc).join('<br>') + '</div><div class="bx"><small>Terms of Delivery</small>' + esc(d.delivery || '') + '</div></div><div>' + ln('Date', sl(po.po_date)) + ln('P.O Number', po.po_no) + ln('Terms', d.terms) + ln('Due Date', sl(po.due_date)) + ln('Other Reference (s)', d.other_ref) + ln('Contact Number', d.contact) + ln('Ship Via', d.ship_via) + ln('Location', po.location) + '</div></div>'
      + '<table class="it"><thead><tr><th>Item</th><th>Description</th><th>Master Carton</th><th>Type Of MC</th><th>UOM</th><th title="Current PO request">Quantity</th><th>Rate</th><th>Amount</th><th class="ap ap1" title="Stock in the location now, without expired and short expiry stock">Current Stock</th><th class="ap" title="Approved on other POs, not received yet">Stock on the way</th><th class="ap" title="40% of the sales of the last 2 months">Buffer Stock</th><th class="ap">Status for Approve</th><th class="ap">Decision</th></tr></thead><tbody id="poB"></tbody></table>'
      + '<div class="ft"><div>' + r('Memo', d.memo) + r('Supplier Message', d.message) + '</div><div class="tot">' + r('Sub Total', money(po.sub_total)) + r('Net Amount', money(d.net == null ? po.sub_total : d.net)) + r('VAT' + (rate ? ' ' + rate + '%' : ''), money(po.vat)) + r('Total', money(po.total)) + '</div></div>'
      + '<div class="sg">' + sg(d.prepared, 'Prepared By') + sg(d.approved, 'Approved By') + sg(d.authorised, 'Authorised Signature') + '</div><div class="nt" id="poNt"></div></div></div>';
  }
  // print (v8.1, Oshan 2026-12-12): A4 landscape in the same layout as the PO format on the screen: the PO's 8 columns + stock, buffer, status, decision in one row
  const PR = {};
  function printDoc() {
    const {po, rows, decT, note} = PR, h = sheet(po), top = h.slice(h.indexOf('<h1>'), h.indexOf('<table')), head = h.slice(h.indexOf('<thead>'), h.indexOf('<tbody')), end = h.slice(h.indexOf('<div class="ft">'), h.indexOf('<div class="nt"'));
    const rt = v => v == null ? '' : Number(v).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 5}), sm = t => t ? '<span class="sm">' + t + '</span>' : '';
    return '<div class="posheet">' + top + '<table class="it"><colgroup>' + [7.2, 13, 5.2, 4.4, 4, 6, 7.2, 8.2, 5.8, 5.8, 5.8, 10.8, 16.6].map(w => '<col style="width:' + w + '%">').join('') + '</colgroup>' + head + '<tbody>'
      + rows.map(r => '<tr><td>' + esc(r.code) + '</td><td>' + esc(r.item) + '</td><td class="n">' + money(r.x.cases) + '</td><td>' + esc(r.x.case_type || '') + '</td><td>' + esc(r.x.uom || '') + '</td><td class="n w"><b>' + q(r.qty) + '</b></td><td class="n w">' + rt(r.x.rate) + '</td><td class="n w">' + money(r.value) + '</td>'
        + '<td class="n ap1">' + (r.stock == null ? '?' : q(r.stock)) + sm(r.stock != null && !r.stockIn ? 'not in the stock file' : r.short ? 'short exp. / expired ' + q(r.short) : '') + '</td><td class="n">' + (r.way == null ? '-' : q(r.way)) + sm(esc(r.wayTxt || '')) + '</td><td class="n">' + (r.buf == null ? '?' : q(r.buf)) + sm(r.sale == null ? '' : !r.saleIn && !r.sale ? 'no sales record' : 'sale ' + q(r.sale)) + '</td><td><b>' + ST[r.st][0] + '</b>' + sm(esc(r.why)) + '</td><td>'
        + (r.d ? '<b>' + esc(decT({decision: r.d.decision})) + '</b>' + sm(esc(refTxt(r.d))) + sm(esc(r.d.by_name || '') + ' ' + dmy(r.d.updated_at)) : '') + '</td></tr>').join('')
      + '</tbody></table><div class="end">' + end + '<div class="nt">' + note + '</div></div></div>';
  }
  addEventListener('beforeprint', () => { if (!$('poSheet') || !here('items') || !PR.po) return; const d = document.createElement('div'); d.id = 'poPrint'; d.setAttribute('data-official', ''); d.innerHTML = printDoc(); $('page').appendChild(d); document.body.classList.add('poPr'); document.body.dataset.printOrient = 'landscape'; }, true);
  // runs after ims-print.js (added when the page is first shown): PO number and page number at the foot of every page
  function printFoot() { if (!$('poPrint')) return; const st = document.createElement('style'); st.id = 'poPrSt'; st.textContent = '@media print{@page{size:A4 landscape;margin:10mm 10mm 13mm;@bottom-left{content:"' + String(PR.po.po_no).replace(/[^\w -]/g, '') + '";font:10pt "Times New Roman",serif;vertical-align:top;padding-top:2mm}@bottom-right{content:"Page " counter(page) " of " counter(pages);font:10pt "Times New Roman",serif;vertical-align:top;padding-top:2mm}}}'; document.head.appendChild(st); }
  addEventListener('afterprint', () => { const d = $('poPrint'), st = $('poPrSt'); if (st) st.remove(); if (!d) return; d.remove(); document.body.classList.remove('poPr'); delete document.body.dataset.printOrient; });

  // the check chart in Oshan's layout (2026-12-12): Code, Item, Current Stock, Buffer Stock, Current PO Request, Status for Approve, Decision
  const chart = () => '<div class="wrap" id="poSheet"><table class="po-ch"><thead><tr><th>Code</th><th>Item</th><th class="n">Current Stock</th><th class="n" title="Approved on other POs, not received yet">Stock on the way</th><th class="n">Buffer Stock</th><th class="n">Current PO Request</th><th>Status for Approve</th><th>Decision</th></tr></thead><tbody id="poB"></tbody></table></div><div class="hint" id="poNt" style="margin-top:6px"></div>';
  const refTxt = d => d.decision === 'special' ? (d.ref_type === 'doc' ? 'Document no: ' : 'Email: ') + d.ref : d.ref || '';

  // the confirmation email: plain text, so it can be pasted into any mail
  function mailText(po, rows, plan, sf, lf) {
    const c = S.ct[po.operation] || {}, by = k => rows.filter(r => r.d && r.d.decision === k), sv = a => a.reduce((s, r) => s + r.value, 0), ok = by('ok'), sp = by('special'), no = by('reject'), res = !no.length ? 'approved' : no.length === rows.length ? 'rejected' : 'part';
    const it = (r, x) => '  - ' + (r.code ? r.code + ' ' : '') + r.item + ': ' + q(r.qty) + ' pcs' + (Number(r.x.cases) ? ' (' + q(r.x.cases) + ' ' + (r.x.case_type || 'cases') + ')' : '') + ', Rs ' + money(r.value) + (x ? '\n      ' + x : ''), sec = []; let n = 0;
    const add = (t, a, f) => { if (a.length) sec.push(++n + '. ' + t + ' (' + a.length + ' item' + (a.length > 1 ? 's' : '') + ', Rs ' + money(sv(a)) + ')\n' + a.map(f).join('\n')); };
    add('Approved', ok, r => it(r)); add('Approved as a special order, outside the demand plan', sp, r => it(r, 'Supporting ' + (r.d.ref_type === 'doc' ? 'document no: ' : 'email: ') + r.d.ref)); add('Not approved', no, r => it(r, 'Reason: ' + (r.d.ref || ST[r.st][0] + ' (' + r.why + ')')));
    const title = window.myTitle ? myTitle() : typeof myTitle === 'function' ? myTitle() : '';
    return {subject: 'PO ' + RES[res][0] + ' - ' + po.po_no + ' - ' + opN(po.operation) + ' (' + dmy(po.po_date) + ')',
      body: 'Dear ' + (c.name || 'Sir / Madam') + ',\n\nThe purchase order below was checked against the ' + (plan ? mName(po.month.slice(0, 7)) + ' demand plan' : 'demand plan (not received for ' + mName(po.month.slice(0, 7)) + ')') + (sf ? ', the stock as of ' + dmy(sf.to_date) : '') + (lf ? ' and the buffer stock (40% of the sales from ' + dmy(lf.from_date) + ' to ' + dmy(lf.to_date) + ')' : '') + '.\n\n'
        + 'PO number: ' + po.po_no + '\nPO date: ' + dmy(po.po_date) + '\nSupplier: ' + (po.supplier || '') + '\nLocation: ' + (po.location || opN(po.operation)) + '\nPO value: Rs ' + money(po.sub_total) + ' before VAT, Rs ' + money(po.total) + ' with VAT\n\nResult: ' + RES[res][0].toUpperCase() + '\n\n' + sec.join('\n\n')
        + '\n\nApproved value before VAT: Rs ' + money(sv(ok) + sv(sp)) + '\n\n' + (res === 'approved' ? 'Please go ahead with this order as per the PO.' : res === 'part' ? 'Please take the items that are not approved out of the PO, and go ahead only with the approved items and quantities.' : 'Please do not place this order.')
        + '\nAny order outside the monthly demand plan needs a supporting email or document number before it is placed.\n\nThank you.\n\nRegards,\n' + ((me && (me.full_name || me.username)) || '') + (title ? '\n' + title : '')};
  }
  function mailCard(po, a, full) {
    const c = S.ct[po.operation] || {}, ro = !full || a.sent_at, x = ro ? ' readonly' : '';
    return '<div class="card noprint" style="margin-top:12px"><h3>Approval finished: ' + RES[a.result][0] + '</h3><div class="hint">OK ' + a.items_ok + ', special ' + a.items_special + ', rejected ' + a.items_reject + ' &middot; approved value ' + money(a.value_ok) + ' before VAT &middot; ' + esc(a.by_name || '') + ' ' + dmy(a.at) + (a.sent_at ? ' &middot; <b>confirmation email marked as sent by ' + esc(a.sent_by || '') + ' on ' + dmy(a.sent_at) + '</b>' : ' &middot; <span class="po-bad">confirmation email not sent yet</span>') + '</div>'
      + '<div class="po-mail" style="margin-top:8px"><label>To</label><input id="mlTo" value="' + esc(a.email_to || '') + '" placeholder="email address"' + x + '><label>Cc</label><input id="mlCc" value="' + esc(a.email_cc || '') + '" placeholder="email addresses, separated by ;"' + x + '>' + (ro ? '' : '<label>Greeting name</label><input id="mlNm" value="' + esc(c.name || '') + '" placeholder="the name after Dear; remembered for ' + esc(opN(po.operation)) + '">') + '<label>Subject</label><input id="mlSj" value="' + esc(a.subject || '') + '"' + x + '><label>Text</label><textarea id="mlBd"' + x + '>' + esc(a.body || '') + '</textarea></div>'
      + '<div class="row2" style="margin-top:8px"><button class="btn p" id="mlCopy">Copy the email text</button>' + (ro ? '' : '<button class="btn" id="mlSave">Save the text</button><button class="btn" id="mlSent">Mark as sent</button>') + (full ? '<button class="btn" id="mlRe">Reopen the approval</button>' : '') + '<span class="hint" id="mlMsg"></span></div></div>';
  }
  function mailOn(po, a) {
    const msg = t => { if ($('mlMsg')) $('mlMsg').textContent = t; }, v = i => $(i) ? $(i).value : '';
    $('mlCopy').onclick = async () => { const t = v('mlBd'); try { await navigator.clipboard.writeText(t); } catch (e) { $('mlBd').select(); document.execCommand('copy'); } msg('Copied. Paste it into a new email, then come back and press Mark as sent.'); };
    if ($('mlNm')) $('mlNm').oninput = () => { $('mlBd').value = $('mlBd').value.replace(/^Dear [^\n]*/, 'Dear ' + (v('mlNm').trim() || 'Sir / Madam') + ','); };
    const put = async sent => { try { await rpc('po_mail', {p_id: a.id, p_name: v('mlNm'), p_to: v('mlTo'), p_cc: v('mlCc'), p_subject: v('mlSj'), p_body: v('mlBd'), p_sent: sent}); await load(true); if (!here('items')) return; if (sent) await pgApprove(); else msg('Saved'); } catch (e) { msg(e.message); } };
    if ($('mlSave')) $('mlSave').onclick = () => put(false);
    if ($('mlSent')) $('mlSent').onclick = () => { if (!v('mlTo').trim()) { msg('Type who the email was sent to'); return; } if (confirm('Mark the email as sent to ' + v('mlTo').trim() + '? The text is locked after this.')) put(true); };
    if ($('mlRe')) $('mlRe').onclick = async () => { if (!confirm('Reopen the approval of ' + po.po_no + '? The decisions can be changed again. This approval and its email stay as history.')) return; try { await rpc('po_reopen', {p_order: po.id}); await load(true); await pgApprove(); } catch (e) { msg(e.message); } };
  }

  async function pgApprove() {
    const o = S.op, m = S.month, plan = planOf(o, m), ords = ordersOf(o, m).filter(x => x.status === 'active'), asc = ords.slice().sort((a, b) => (a.po_date || '') < (b.po_date || '') ? -1 : (a.po_date || '') > (b.po_date || '') ? 1 : a.id - b.id);
    const po = ords.find(x => x.id === S.po) || ords[0] || null, sf = fileOf(o, 'stock'), lf = fileOf(o, 'sales');
    // other POs of the operation (any plan month, last 120 days) whose goods may still be on the way
    const wc = po ? S.orders.filter(x => x.operation === o && x.status === 'active' && x.id !== po.id && x.po_date && daysAgo(x.po_date) <= 120 && (!x.received_at || (sf && x.received_at >= sf.to_date))) : [];
    const ids = [...new Set(asc.map(x => x.id).concat(wc.map(x => x.id)))];
    const [pl, ol, stock, sales, dec, wol] = await Promise.all([plan ? planLines(plan.id) : [], orderLines(asc.map(x => x.id)), sf ? fileLines(sf) : null, lf ? fileLines(lf) : null, ids.length ? fetchAll('/rest/v1/po_decisions?select=*&order_id=in.(' + ids.join(',') + ')&order=order_id,row_no') : [], orderLines(wc.map(x => x.id))]);
    const onway = []; wc.forEach((y, k) => wol[k].forEach(l => { const z = dec.find(e => e.order_id === y.id && e.row_no === l.row_no); if (!z || (z.decision !== 'ok' && z.decision !== 'special')) return;
      const got = rcGot(rcOf(y.id, l.row_no)), rem = Number(l.qty || 0) - got; if (rem < 0.5 || got >= Number(l.qty || 0) * 0.9) return;   // 90% in = the line is in (as on the list)
      onway.push({po: y, l: Object.assign({}, l, {qty: rem}), got, all: Number(l.qty || 0), late: !y.received_at && daysAgo(y.po_date) > LATE}); }));
    const wayIds = new Set(onway.map(w => w.po.id)), lateP = [...new Set(onway.filter(w => w.late).map(w => w.po.po_no))];
    if (!here('items') || o !== S.op || m !== S.month) return;
    const ap = po && apprOf(po.id), canDo = can(o, 'full'), full = canDo && !ap, edit = can(o, 'edit');
    // what is already ordered against the plan: earlier POs of the month, without rejected items and special orders
    const prior = []; if (po) for (let i = 0; i < asc.length && asc[i].id !== po.id; i++) if (asc[i].kind !== 'extra') ol[i].forEach(x => { const d = dec.find(y => y.order_id === asc[i].id && y.row_no === x.row_no); if (!d || d.decision === 'ok') prior.push(x); });
    const rows = po ? approve(po, ol[asc.indexOf(po)], prior, planIndex(pl), stock, sales, dec.filter(d => d.order_id === po.id), onway) : [], n = k => rows.filter(r => r.st === k).length, dn = k => rows.filter(r => r.d && r.d.decision === k), sv = a => a.reduce((s, r) => s + r.value, 0);
    const miss = []; if (!plan) miss.push('demand plan for ' + mName(m)); if (!sf) miss.push('stock file'); if (!lf) miss.push('sales file');
    const gap = rows.filter(r => r.stock != null && !r.stockIn).length;
    $('page').innerHTML = picker() + (ords.length ? '<select id="poPo">' + ords.map(x => '<option value="' + x.id + '"' + (x === po ? ' selected' : '') + '>' + esc(x.po_no) + ' · ' + dmy(x.po_date) + (x.kind === 'extra' ? ' · special' : '') + ' · ' + (apprOf(x.id) ? RES[apprOf(x.id).result][0] : 'Waiting') + '</option>').join('') + '</select><span class="po-seg"><button type="button" data-vw="chart" class="' + (S.view === 'chart' ? 'on' : '') + '">Check chart</button><button type="button" data-vw="po" class="' + (S.view === 'po' ? 'on' : '') + '">PO format</button></span>' : '') + '<button class="btn p" id="rPrint">Print / Save as PDF</button><button class="btn" id="poCsv">Download Excel (CSV)</button></div>'
      + alBox(o) + '<h2 class="pt">Purchase Order Approval &middot; ' + esc(opN(o)) + (po ? ' &middot; ' + esc(po.po_no) : ' &middot; ' + esc(mName(m))) + '</h2>'
      + '<div class="hint">' + (po ? 'PO date ' + dmy(po.po_date) + ' &middot; plan month ' + esc(mName(m)) + (po.kind === 'extra' ? ' &middot; <b>special order PO, outside the demand plan' + (po.approved_by ? ', requested by ' + esc(po.approved_by) : '') + '</b>' : '') + (po.doc && po.doc.memo ? ' &middot; memo: ' + esc(po.doc.memo) : '') + (po.note ? ' &middot; ' + esc(po.note) : '') + ' &middot; ' : '') + (sf ? 'stock as of ' + dmy(sf.to_date) : '') + (lf ? ' &middot; sales ' + dmy(lf.from_date) + ' to ' + dmy(lf.to_date) : '') + (plan ? ' &middot; plan version ' + plan.version : '') + ' &middot; quantities in pieces</div>'
      + (miss.length ? '<div class="ins r" style="margin:8px 0"><b>Not uploaded for ' + esc(opN(o)) + ': ' + esc(miss.join(', ')) + '.</b> ' + (plan ? '' : 'Without the plan every item is outside the plan. ') + 'Upload under Plans, Stock &amp; Sales.</div>' : '')
      + (lf && !lf.full_period ? '<div class="ins r" style="margin:8px 0"><b>The saved sales do not cover 2 full months</b> (only ' + dmy(lf.from_date) + ' to ' + dmy(lf.to_date) + '), so the buffer is lower than it should be.</div>' : '')
      + (lateP.length ? '<div class="ins r" style="margin:8px 0"><b>Received? check:</b> ' + esc(lateP.join(', ')) + ' ' + (lateP.length > 1 ? 'were' : 'was') + ' approved more than ' + LATE + ' days ago and ' + (lateP.length > 1 ? 'are' : 'is') + ' still counted as stock on the way. If the goods came, mark ' + (lateP.length > 1 ? 'them' : 'it') + ' Received under Purchase Orders.</div>' : '')
      + (gap ? '<div class="hint" style="color:#8a5a00">' + gap + ' item' + (gap > 1 ? 's are' : ' is') + ' not in the stock file and counted as 0: check the physical stock.</div>' : '')
      + (po ? '<div class="grid">' + tile('', rows.length, 'Items &middot; ' + money(sv(rows)) + ' before VAT') + tile(n('ok') ? 'g' : '', n('ok'), 'Inside the buffer') + tile(n('plan') ? 'a' : '', n('plan'), 'With plan, above the buffer') + tile(n('over') ? 'r' : 'g', n('over'), 'Over demand plan and buffer') + tile(n('none') ? 'r' : 'g', n('none'), 'Not in plan') + (n('ask') ? tile('a', n('ask'), 'Case size missing') : '')
        + tile(rows.some(r => !r.d) ? 'a' : 'g', rows.filter(r => r.d).length + ' of ' + rows.length, 'Decided &middot; OK ' + dn('ok').length + ', Reject ' + dn('reject').length + ', Special ' + dn('special').length) + tile('', money(sv(dn('ok')) + sv(dn('special'))), 'Approved value before VAT') + '</div>'
        + (full ? '<div class="row2 noprint" style="margin:8px 0">' + (rows.some(r => !r.d && r.st === 'ok' && !r.need) ? '<button class="btn" id="poAll">OK all ' + rows.filter(r => !r.d && r.st === 'ok' && !r.need).length + ' undecided items inside the buffer</button>' : '') + (rows.some(r => r.need && (!r.d || r.miss)) ? '<span class="hint" style="margin:0"><b class="po-bad">' + rows.filter(r => r.need && (!r.d || r.miss)).length + ' item(s) outside the plan</b> need the supporting email or document no:</span><select id="rfT">' + RT.map(x => '<option value="' + x[0] + '"' + (x[0] === (S.ref[po.id] || [])[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select><input id="rfV" style="min-width:260px" placeholder="sender, date and subject, or the document no" value="' + esc((S.ref[po.id] || ['', (po.doc && po.doc.support) || ''])[1]) + '"><button class="btn" id="rfGo">OK to special order for all of them</button>' : '') + '</div>' : '')
        + (S.view === 'po' ? sheet(po) : chart()) + (ap ? mailCard(po, ap, canDo) : full ? '<div class="card noprint" style="margin-top:12px"><h3>Finish the approval</h3><div id="poFin"></div></div>' : '')
        :'<div class="card hint">No purchase order for ' + esc(opN(o)) + ', ' + esc(mName(m)) + '. Upload it under Purchase Orders.</div>') + '<div class="err" id="poErr"></div>';
    alOn(pgApprove); pickerOn(() => { S.po = 0; run('items', pgApprove); }); document.querySelectorAll('#page [data-vw]').forEach(b => b.onclick = () => { S.view = b.dataset.vw; try { localStorage.setItem('po_view', S.view); } catch (e) {} pgApprove(); }); if ($('poPo')) $('poPo').onchange = e => { S.po = Number(e.target.value); run('items', pgApprove); };
    const sm = t => t ? '<div class="po-sm">' + t + '</div>' : '', decT = d => d ? (DEC.find(v => v[0] === d.decision) || [])[1] + (d.ref ? ': ' + refTxt(d) : '') : '';
    $('poCsv').onclick = () => csv('PO Approval ' + opN(o) + ' ' + (po ? po.po_no : m), [['Item', 'Description', 'Master Carton', 'Type Of MC', 'UOM', 'Quantity', 'Rate', 'Amount', 'Current Stock', 'Stock on the way', 'On the way (POs)', 'Buffer Stock', 'Status for Approve', 'Decision', 'Confirmation email / file no', 'Reason', 'Sale in the period', 'Demand plan (pcs)', 'Ordered before', 'Decided by', 'Decided on']].concat(rows.map(r => [r.code, r.item, r.x.cases, r.x.case_type, r.x.uom, r.qty, r.x.rate, r.value.toFixed(2), r.stock, r.way, r.wayTxt, r.buf, ST[r.st][0], r.d ? decT({decision: r.d.decision}) : '', r.d ? r.d.ref : '', r.why, r.sale, r.plan, r.prior, r.d ? r.d.by_name : '', r.d ? dmy(r.d.updated_at) : ''])));
    if (!po) return;
    const wy = r => (r.way == null ? '-' : r.way ? '<b>' + q(r.way) + '</b>' : '0') + sm(r.wayTxt ? '<span' + (r.wayLate ? ' class="po-bad"' : '') + '>' + esc(r.wayTxt) + '</span>' : '');
    const stk = r => (r.stock == null ? '?' : q(r.stock)) + sm(r.stock != null && !r.stockIn ? 'not in the stock file' : r.short ? 'short exp. / expired ' + q(r.short) : ''), bfr = r => (r.buf == null ? '?' : q(r.buf)) + sm(r.sale == null ? '' : !r.saleIn && !r.sale ? 'no sales record' : 'sale ' + q(r.sale)), w14 = po && po.po_date ? new Date(new Date(po.po_date).getTime() - 14 * 864e5).toISOString().slice(0, 10) : '';
    // also ordered on another PO of the last 14 days: shown only, it is not added to the stock (C40 stock has it once the goods are received)
    const also = r => asc.map((y, k) => y.id === po.id || wayIds.has(y.id) || y.received_at || !y.po_date || y.po_date < w14 || asc.findIndex(z => z.id === po.id) < k ? null : [y, ol[k].filter(l => codeKey(l.code) === codeKey(r.code)).reduce((s, l) => { const z = dec.find(e => e.order_id === y.id && e.row_no === l.row_no); return s + (z && z.decision === 'reject' ? 0 : Number(l.qty || 0)); }, 0)]).filter(y => y && y[1]).map(y => q(y[1]) + ' also on ' + esc(y[0].po_no) + ' (' + dmy(y[0].po_date) + ')').join(', ');
    $('poB').innerHTML = rows.map((r, i) => { const d = r.d, stat = '<span class="po-st ' + ST[r.st][1] + '">' + ST[r.st][0] + '</span>' + sm(esc(r.why).replace(/^over plan by [\d,.]+/, '<b style="color:#b42318">$&</b>')) + (r.st === 'ask' && edit && r.p && r.p.fg ? '<input class="po-pack" type="number" min="1" data-pack="' + esc(codeKey(r.p.fg)) + '" placeholder="pcs">' : ''), v = d ? d.decision : '';
      const dcs = (full ? '<span class="po-dec"><select data-dd="' + i + '"><option value="">Not decided</option>' + DEC.filter(x => !(x[0] === 'ok' && r.need && v !== 'ok')).map(x => '<option value="' + x[0] + '"' + (v === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select><select data-dt="' + i + '"' + (v === 'special' ? '' : ' hidden') + '>' + RT.map(x => '<option value="' + x[0] + '"' + (d && d.ref_type === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select><input data-dr="' + i + '" placeholder="' + (v === 'reject' ? 'Reason (optional)' : 'Supporting email or document no') + '" value="' + esc(d && d.ref || '') + '"' + (v === 'special' || v === 'reject' ? '' : ' hidden') + '></span><span class="po-p">' + esc(decT(d)) + '</span>' : d ? '<b>' + esc(decT(d)) + '</b>' : '<span class="po-no">Not decided</span>') + (r.miss ? '<div class="po-sm po-bad">outside the plan: choose OK to special order and type the reference</div>' : '') + sm(d ? esc(d.by_name || '') + ' ' + dmy(d.updated_at) : '') + (a => a ? '<div class="po-sm po-bad">&#9888; came anyway: ' + q(a.came) + ' (stock file ' + dmy(a.first_date) + ')' + (a.closed_at ? '; closed by ' + esc(a.closed_by || '') + ': ' + esc(a.closed_note || '') : '') + '</div>' : '')(S.al.find(a => a.order_id === po.id && a.row_no === r.x.row_no && alCame(a)));
      if (S.view !== 'po') { const a2 = also(r); return '<tr' + (r.need ? ' class="need"' : '') + '><td>' + esc(r.code) + '</td><td>' + esc(r.item) + sm(r.cdo ? 'CDO plan: ' + esc(r.cdo) : '') + '</td><td class="n">' + stk(r) + '</td><td class="n">' + wy(r) + '</td><td class="n">' + bfr(r) + '</td><td class="n"><b>' + q(r.qty) + '</b>' + sm((Number(r.x.cases) ? q(r.x.cases) + ' ' + esc(r.x.case_type || '') + ' &middot; ' : '') + 'Rs ' + money(r.value)) + sm(a2 ? '<span style="color:#8a5a00">' + a2 + '</span>' : '') + '</td><td>' + stat + '</td><td>' + dcs + '</td></tr>'; }
      return '<tr><td>' + esc(r.code) + '</td><td>' + esc(r.item) + '</td><td class="n">' + money(r.x.cases) + '</td><td>' + esc(r.x.case_type || '') + '</td><td>' + esc(r.x.uom || '') + '</td><td class="n"><b>' + q(r.qty) + '</b></td><td class="n">' + (r.x.rate == null ? '' : Number(r.x.rate).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 5})) + '</td><td class="n">' + money(r.value) + '</td><td class="n ap1">' + stk(r) + '</td><td class="n">' + wy(r) + '</td><td class="n">' + bfr(r) + '</td><td>' + stat + '</td><td>' + dcs + '</td></tr>'; }).join('');
    $('poNt').innerHTML = '<b>Approval check</b> (Iceman IMS): ' + (sf ? 'stock as of ' + dmy(sf.to_date) : 'stock not uploaded') + (lf ? ', sales ' + dmy(lf.from_date) + ' to ' + dmy(lf.to_date) + (lf.full_period ? '' : ' (less than 2 months, so the buffer is low)') : ', sales not uploaded') + (plan ? ', demand plan ' + esc(mName(m)) + ' version ' + plan.version : ', no demand plan') + '. Decisions: OK ' + dn('ok').length + ', Reject ' + dn('reject').length + ', Special ' + dn('special').length + ', not decided ' + rows.filter(r => !r.d).length + '. Approved value before VAT ' + money(sv(dn('ok')) + sv(dn('special'))) + (po.kind === 'extra' ? '. Special order PO, outside the demand plan' + (po.approved_by ? ', requested by ' + esc(po.approved_by) : '') : '') + (ap ? '. <b>Approval finished: ' + RES[ap.result][0] + '</b>, ' + esc(ap.by_name || '') + ' ' + dmy(ap.at) : '') + (po.note ? '. Note: ' + esc(po.note) : '')
      + '.<br>Quantities in pieces. Current Stock = stock in the location (expired / short expiry not counted). Stock on the way = items approved (OK / OK to special order) on other POs of the operation that have not come yet (what came is found each morning from the C40 stock files, or the PO is marked Received by hand); it is added to the current stock in the buffer check. Buffer Stock = 40% of the sales of the last 2 months. Inside the buffer = in the plan, and the stock + on the way + this PO stays inside the buffer; anything over the plan is shown next to it. Over demand plan = above both the plan and the buffer. With plan = within the plan, but above the buffer. A decided item keeps the figures of the time of the decision.' + (canDo ? '' : ' Decisions need Full access.');
    Object.assign(PR, {po, rows, decT, note: $('poNt').innerHTML}); if (!PR.on) { PR.on = true; addEventListener('beforeprint', printFoot); }
    if (ap) mailOn(po, ap);
    if (!full) return;
    // what is still open before the approval can be finished
    const left = rows.filter(r => !r.d).length, noRef = rows.filter(r => r.miss);
    $('poFin').innerHTML = left || noRef.length ? '<div>' + (left ? '<b>' + left + '</b> of ' + rows.length + ' items are not decided yet. ' : '') + (noRef.length ? '<span class="po-bad">Supporting email or document no is missing for: ' + esc(noRef.map(r => r.item).join(', ')) + '.</span>' : '') + '</div>' : '<div>Every item is decided. Finishing locks the PO and makes the confirmation email text.</div><div class="row2" style="margin-top:8px"><button class="btn p" id="poEnd">Finish and make the email</button></div>';
    if ($('poEnd')) $('poEnd').onclick = async () => { $('poEnd').disabled = true; $('poErr').textContent = '';
      try { for (const r of rows) if (r.d.decision === 'ok' && (r.d.snap || {}).st !== r.st) await rpc('po_put_decision', {p_order: po.id, p_row: r.x.row_no, p_decision: 'ok', p_ref: '', p_ref_type: null, p_snap: Object.assign({}, r.d.snap, {st: r.st, why: r.why})});   // decided before the status rule changed
        const c = S.ct[po.operation] || {}, t = mailText(po, rows, plan, sf, lf); await rpc('po_finish', {p_order: po.id, p_to: c.email_to || '', p_cc: c.email_cc || '', p_subject: t.subject, p_body: t.body}); await load(true); if (here('items')) await pgApprove(); }
      catch (e) { if ($('poErr')) $('poErr').textContent = e.message; if ($('poEnd')) $('poEnd').disabled = false; } };
    const many = async (a, v, ty, ref) => { $('poErr').textContent = ''; document.querySelectorAll('#page .noprint button').forEach(b => b.disabled = true); try { for (const i of a) await send(i, v, ty, ref); } catch (e) { $('poErr').textContent = e.message; } const y = scrollY, m2 = $('poErr') && $('poErr').textContent; await pgApprove(); if (m2 && $('poErr')) $('poErr').textContent = m2; scrollTo(0, y); };
    const idx = f => rows.map((r, i) => f(r) ? i : -1).filter(i => i >= 0);
    if ($('poAll')) $('poAll').onclick = () => many(idx(r => !r.d && r.st === 'ok' && !r.need), 'ok');
    if ($('rfV')) $('rfV').oninput = $('rfT').onchange = () => S.ref[po.id] = [$('rfT').value, $('rfV').value];
    if ($('rfGo')) $('rfGo').onclick = () => { const v = $('rfV').value.trim(); if (!v) { $('poErr').textContent = 'Type the supporting email or document no first.'; $('rfV').focus(); return; } many(idx(r => r.need && r.st !== 'ask' && (!r.d || r.miss)), 'special', $('rfT').value, v); };
    const send = (i, v, ty, ref) => { const r = rows[i], s = {}; ['stock', 'stockIn', 'short', 'sale', 'saleIn', 'buf', 'plan', 'planTxt', 'prior', 'pack', 'room', 'way', 'wayTxt', 'st', 'why'].forEach(k => s[k] = r[k]); if (s.way == null) { delete s.way; delete s.wayTxt; } s.stock_as_of = sf && sf.to_date; s.sales_to = lf && lf.to_date; s.plan_version = plan && plan.version; return rpc('po_put_decision', {p_order: po.id, p_row: r.x.row_no, p_decision: v || null, p_ref: ref || '', p_ref_type: v === 'special' ? ty : null, p_snap: s}); };
    const save = async (i, v, ty, ref) => { $('poErr').textContent = ''; try { await send(i, v, ty, ref); const y = scrollY; await pgApprove(); scrollTo(0, y); } catch (e) { if ($('poErr')) $('poErr').textContent = e.message; } };
    $('poB').onchange = async e => { const s = e.target.closest('[data-dd]'), t = e.target.closest('[data-dr]'), k = e.target.closest('[data-pack]');
      const ty = e.target.closest('[data-dt]'), el = (a, i) => document.querySelector('#poB [data-' + a + '="' + i + '"]');
      if (s) { const i = Number(s.dataset.dd), inp = el('dr', i), tp = el('dt', i), keep = rows[i].d && rows[i].d.decision === s.value ? inp.value.trim() : '', rf = S.ref[po.id] || ['email', (po.doc && po.doc.support) || ''];
        if (s.value === 'special') { inp.hidden = tp.hidden = false; inp.placeholder = 'Supporting email or document no'; inp.value = keep || rf[1]; tp.value = rf[0]; inp.focus(); if (!inp.value.trim()) { $('poErr').textContent = 'Type the supporting email or document no for ' + rows[i].item + ' to save it as a special order.'; return; } return save(i, 'special', tp.value, inp.value.trim()); }
        return save(i, s.value, null, s.value === 'reject' ? keep : ''); }
      if (t || ty) { const i = Number(t ? t.dataset.dr : ty.dataset.dt), v = el('dd', i).value, rv = el('dr', i).value.trim(); if (v === 'reject') return save(i, 'reject', null, rv); if (!rv) { $('poErr').textContent = 'An item outside the demand plan needs the supporting email or document no.'; return; } return save(i, 'special', el('dt', i).value, rv); }
      if (k && Number(k.value) > 0) { try { await rpc('po_put_pack', {p_code: k.dataset.pack, p_pack: Number(k.value)}); S.packs[k.dataset.pack] = Number(k.value); pgApprove(); } catch (x) { $('poErr').textContent = x.message; } } };
  }

  // ---------- stock and sales from C40 ----------
  const serial = v => { if (typeof v === 'number' && v > 30000) return new Date(Math.round((v - 25569) * 864e5)).toISOString().slice(0, 10); const m = /^(\d\d?)[\/-](\d\d?)[\/-](\d{4})/.exec(String(v || '').trim()); return m ? m[3] + '-' + pad(m[2]) + '-' + pad(m[1]) : ''; };
  // All Location Stock: header Item / SalesDescription / Total, then per location "<LOC> - EXP", "<LOC> - SHOT EXP", "<LOC>"
  function readStock(a) {
    const T = v => String(v == null ? '' : v).trim(), h = a.slice(0, 15).findIndex(r => /^item$/i.test(T(r[0])) && r.some(c => /description/i.test(T(c)))); if (h < 0) return null;
    const H = a[h].map(T), cD = H.findIndex(x => /description/i.test(x)), as = (/(\d\d?)-(\d\d?)-(\d{4})/.exec(a.slice(0, h).map(r => T(r[0])).find(t => /as of/i.test(t)) || '') || []), tot = a.find((r, i) => i > h && /^total$/i.test(T(r[0]))), out = [];
    OPS.forEach(o => { const is = x => /^CBL\b/i.test(x) && o[2].test(x), g = H.findIndex(x => is(x) && !/EXP/i.test(x)); if (g < 0) return;
      const sh = H.findIndex(x => is(x) && /SHO?R?T.*EXP/i.test(x)), ex = H.findIndex(x => is(x) && /EXP/i.test(x) && !/SHO?R?T/i.test(x)), lines = [];
      a.slice(h + 1).forEach(r => { if (!T(r[0]) || /^total$/i.test(T(r[0]))) return; lines.push({code: T(r[0]), item: T(r[cD]).replace(/\s+/g, ' '), qty: num(r[g]), short: sh < 0 ? 0 : num(r[sh]), exp: ex < 0 ? 0 : num(r[ex])}); });
      const s = lines.reduce((x, l) => x + l.qty, 0); out.push({op: o[0], kind: 'stock', to: as[3] ? as[3] + '-' + pad(as[2]) + '-' + pad(as[1]) : '', from: null, full: true, lines, sum: s, stop: !tot ? 'The Total row is missing.' : Math.abs(s - num(tot[g])) > 0.06 ? 'The items add to ' + q(s) + ' but Total is ' + q(num(tot[g])) + '.' : '', neg: lines.filter(l => l.qty < 0).length}); });
    return out;
  }
  // Sales Report: GroupName, Date, Txn Type, ..., Sales Description, Qty. Counted: the 2 months up to the last date in the file (returns come off)
  function readSales(a) {
    const T = v => String(v == null ? '' : v).trim(), h = a.slice(0, 15).findIndex(r => r.some(c => /^groupname$/i.test(T(c))) && r.some(c => /^qty$/i.test(T(c)))); if (h < 0) return null;
    const H = a[h].map(T), c = re => H.findIndex(x => re.test(x)), cG = c(/^groupname$/i), cD = c(/^date$/i), cT = c(/^txn type$/i), cI = c(/description/i), cQ = c(/^qty$/i); if ([cG, cD, cT, cI, cQ].some(x => x < 0)) return null;
    const L = []; let all = 0, min = '', max = ''; a.slice(h + 1).forEach(r => { if (!T(r[cT])) return; const d = serial(r[cD]), v = num(r[cQ]); all += v; if (d) { if (!min || d < min) min = d; if (!max || d > max) max = d; } const op = /^CBL\b/i.test(T(r[cG])) ? guessOp(T(r[cG])) : ''; if (op) L.push([op, d, T(r[cI]).replace(/\s+/g, ' '), v]); });
    if (!max) return null; const last = a.filter(r => r.some(x => T(x) !== '')).pop(), gt = last && !T(last[cT]) ? num(last[cQ]) : null;
    const [y, mo, dd] = max.split('-').map(Number), lim = new Date(Date.UTC(y, mo - 3, 1)), dim = new Date(Date.UTC(y, mo - 2, 0)).getUTCDate(); lim.setUTCDate(Math.min(dd, dim) + 1); const want = lim.toISOString().slice(0, 10), from = min > want ? min : want;
    const tol = new Date(lim.getTime() + 3 * 864e5).toISOString().slice(0, 10);   // a Sunday or holiday at the start is not a gap
    return OPS.map(o => { const by = {}; let s = 0, n = 0; L.forEach(l => { if (l[0] !== o[0] || l[1] < from) return; const k = l[1] + '|' + l[2]; by[k] = (by[k] || 0) + l[3]; s += l[3]; n++; });
      return {op: o[0], kind: 'sales', from, to: max, full: min <= tol, sum: s, n, lines: Object.keys(by).map(k => ({d: k.slice(0, 10), item: k.slice(11), qty: Math.round(by[k] * 1e4) / 1e4})), items: new Set(Object.keys(by).map(k => k.slice(11))).size, stop: gt == null ? 'The grand total row is missing.' : Math.abs(all - gt) > 0.06 ? 'The lines add to ' + q(all) + ' but the grand total is ' + q(gt) + '.' : ''}; }).filter(x => x.lines.length);
  }
  let SF = [];
  function filesCard(up) {
    return '<h2 class="pt" style="margin-top:16px">Current stock and sales (C40)</h2><div class="wrap"><table><thead><tr><th>Operation</th><th>Current stock as of</th><th>File</th><th>Sales counted for the buffer</th><th>File</th></tr></thead><tbody>'
      + myOps().map(o => { const s = fileOf(o[0], 'stock'), l = fileOf(o[0], 'sales'), no = '<span class="po-st po-over">Not uploaded</span>', by = f => f ? esc(f.file_name || '') + '<div class="hint" style="margin:0">' + esc(f.by_name || '') + ' ' + dmy(f.updated_at) + '</div>' : ''; return '<tr><td><b>' + esc(o[1]) + '</b></td><td>' + (s ? dmy(s.to_date) : no) + '</td><td>' + by(s) + '</td><td>' + (l ? dmy(l.from_date) + ' to ' + dmy(l.to_date) + (l.full_period ? '' : ' <span class="po-st po-case">less than 2 months</span>') : no) + '</td><td>' + by(l) + '</td></tr>'; }).join('') + '</tbody></table></div>'
      + (up.length ? '<div class="card" style="margin-top:12px"><h3>Upload stock and sales</h3><div class="hint">Claude loads these every morning from the C40 exports. Upload here only when a file is late: C40 "All Location Stock" (stock by location) and "Sales Report" (all groups, any period: the days are added to the sales already saved), as Excel. Both can be chosen together. A large sales file takes a little time. Customer names and prices are not saved, only the quantity per item.</div><div class="po-drop"><input type="file" id="sfF" accept=".xlsx,.xls,.xlsm" multiple></div><div id="sfV"></div><div class="err" id="sfErr"></div></div>' : '');
  }
  function filesOn(up) {
    if (!$('sfF')) return;
    const paint = () => { $('sfV').innerHTML = SF.map(x => '<div class="card" style="margin:8px 0;box-shadow:none;border:1px solid var(--line)"><b>' + esc(x.file) + '</b>' + (x.err ? '<div class="err">' + esc(x.err) + '</div>' : x.sets.map(y => '<div>' + (y.kind === 'stock' ? 'Stock' : 'Sales') + ' &middot; <b>' + esc(opN(y.op)) + '</b> &middot; ' + (y.kind === 'stock' ? 'as of ' + dmy(y.to) : dmy(y.from) + ' to ' + dmy(y.to)) + ' &middot; ' + (y.items || y.lines.length) + ' items &middot; ' + q(y.sum) + ' pcs' + (y.stop ? '' : ' &middot; total checked &#10003;') + (y.neg ? ' &middot; ' + y.neg + ' items below zero' : '') + (y.saved ? ' <span class="po-st po-ok">Saved</span>' : '') + '</div>' + (y.stop ? '<div class="err">' + esc(y.stop) + '</div>' : '') + (y.full ? '' : '<div class="hint" style="margin:0">These days are added to the sales already saved; the buffer uses the last 2 months together.</div>')).join('')) + '</div>').join('') + (SF.some(x => x.sets.some(y => !y.stop && !y.saved)) ? '<div class="row2"><button class="btn p" id="sfGo">Save</button></div>' : '');
      if ($('sfGo')) $('sfGo').onclick = async () => { $('sfGo').disabled = true; $('sfErr').textContent = '';
        try { for (const x of SF) for (const y of x.sets) if (!y.stop && !y.saved) { await (y.kind === 'sales' ? rpc('po_put_sales', {p_operation: y.op, p_from: y.from, p_to: y.to, p_file: x.file, p_lines: y.lines}) : rpc('po_put_file', {p_operation: y.op, p_kind: y.kind, p_from: y.from, p_to: y.to, p_full: y.full, p_file: x.file, p_lines: y.lines})); y.saved = true; } SF = []; await load(true); go('items', 'po'); }
        catch (e) { if ($('sfErr')) { paint(); $('sfErr').textContent = e.message; } } }; };
    $('sfF').onchange = async e => { const fs = [...e.target.files]; if (!fs.length) return; SF = []; $('sfErr').textContent = ''; $('sfV').innerHTML = '<div class="hint">Reading... please wait.</div>'; await new Promise(r => setTimeout(r, 50));
      try { await xlsxLib(); } catch (x) { $('sfV').innerHTML = ''; $('sfErr').textContent = x.message; return; }
      for (const f of fs) { const r = {file: f.name, sets: []}; SF.push(r);
        try { const wb = XLSX.read(await f.arrayBuffer(), {type: 'array', dense: true, cellFormula: false, cellHTML: false, cellText: false}), a = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header: 1, raw: true, defval: ''}), s = readStock(a) || readSales(a);
          if (!s) r.err = 'This is not the All Location Stock or the Sales Report file.'; else { r.sets = s.filter(y => up.some(o => o[0] === y.op)); if (r.sets.some(y => !y.to)) r.err = 'The "as of" date was not found.'; else if (!r.sets.length) r.err = 'No CBL location of yours in this file.'; if (r.err) r.sets = []; } }
        catch (x) { r.err = 'Could not read this file: ' + x.message; } }
      if ($('sfV')) paint(); };
  }
  function csv(name, rows) {
    // a text cell that starts like a formula is kept as text in Excel
    const c = v => { let s = String(v == null ? '' : v); if (typeof v === 'string' && /^[=+@-]/.test(s) && isNaN(Number(s))) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(c).join(',')).join('\r\n')], {type: 'text/csv'})); a.download = name + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- libraries (loaded only when a file is read; the file itself stays in this browser) ----------
  const lib = (test, src, what) => test() ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load the ' + what + ' reader. Check the internet connection.')); document.head.appendChild(s); });
  const xlsxLib = () => lib(() => window.XLSX, 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', 'Excel');
  const PJ = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  const pdfLib = async () => { await lib(() => window.pdfjsLib, PJ + 'pdf.min.js', 'PDF'); pdfjsLib.GlobalWorkerOptions.workerSrc = PJ + 'pdf.worker.min.js'; };
  const guessMonth = t => { const s = String(t || '').toUpperCase(), i = MON.findIndex(x => s.includes(x)), y = (s.match(/20\d\d/) || [])[0]; return i >= 0 && y ? y + '-' + pad(i + 1) : ''; };
  const guessOp = t => (OPS.find(o => o[2].test(String(t || ''))) || [''])[0];

  // ---------- demand plan from Excel ----------
  // header row = the row with "Product" and "Unit"; each "TOTAL" column closes a team block (the reps before it). Every sheet + block is a choice.
  function readPlan(wb) {
    const out = [];
    wb.SheetNames.forEach((sn, si) => {
      const a = XLSX.utils.sheet_to_json(wb.Sheets[sn], {header: 1, raw: true, defval: '', blankrows: true}), T = v => String(v == null ? '' : v).trim();
      const top = wb.Sheets[sn]['!ref'] ? XLSX.utils.decode_range(wb.Sheets[sn]['!ref']).s.r : 0;
      const h = a.slice(0, 10).findIndex(r => r.some(c => /^product/i.test(T(c))) && r.some(c => /^unit$/i.test(T(c)))); if (h < 0) return;
      const H = a[h].map(T), cP = H.findIndex(x => /^product/i.test(x)), cU = H.findIndex(x => /^unit$/i.test(x)), cF = H.findIndex(x => /^fg/i.test(x)), cH = H.findIndex(x => /horeca/i.test(x));
      let from = cU + 1;
      H.forEach((x, c) => { if (c <= cU || !/^total$/i.test(x)) return;
        const reps = []; for (let j = from; j < c; j++) if (H[j]) reps.push([H[j], j]); from = c + 1;
        const title = a.slice(0, h).map(r => r.slice(reps.length ? reps[0][1] : c, c + 1).map(T).filter(Boolean).join(' ')).filter(Boolean).join(' '), lines = [], bad = [];
        a.slice(h + 1).forEach((r, i) => {
          const p = T(r[cP]), fg = cF < 0 ? '' : T(r[cF]), hc = cH < 0 ? '' : T(r[cH]); if (!p || !(fg || hc)) return;   // category headings have no code
          const rp = {}; let s = 0; reps.forEach(([n, j]) => { const v = num(r[j]); if (v) { rp[n] = (rp[n] || 0) + v; s += v; } if (T(r[j]) && !v && !/^[0.\s-]+$/.test(T(r[j]))) bad.push('Row ' + (top + h + 2 + i) + ': "' + T(r[j]) + '" under ' + n + ' is not a number'); });
          const tot = num(r[c]), row = top + h + 2 + i; if (reps.length && Math.abs(tot - s) > 0.001) bad.push('Row ' + row + ' ' + p + ': TOTAL ' + q(tot) + ', officers add to ' + q(s));
          if (tot < 0) bad.push('Row ' + row + ' ' + p + ': TOTAL is below zero');
          lines.push({row_no: row, fg_code: fg, horeca_code: hc, product: p, unit: T(r[cU]).toUpperCase(), qty: tot, reps: rp});
        });
        if (lines.length) out.push({sheet: sn, hidden: !!((((wb.Workbook || {}).Sheets || [])[si] || {}).Hidden), title, reps: reps.map(x => x[0]), lines, bad});
      });
    });
    return out;
  }
  async function pgPlans() {
    const m = S.month, up = myOps().filter(o => can(o[0], 'edit'));
    $('page').innerHTML = picker() + '</div><h2 class="pt">Demand Plans</h2>'
      + '<div class="wrap"><table><thead><tr><th>Operation</th><th>' + esc(mName(m)) + '</th><th>File</th><th>Version</th><th>Uploaded</th></tr></thead><tbody>'
      + myOps().map(o => { const p = planOf(o[0], m); return '<tr><td><b>' + esc(o[1]) + '</b></td><td>' + (p ? '<span class="po-st po-ok">Received</span>' : '<span class="po-st po-over">Not received</span>') + '</td><td>' + (p ? esc(p.file_name || '') + '<div class="hint" style="margin:0">' + esc(p.source || '') + '</div>' : '') + '</td><td>' + (p ? p.version : '') + '</td><td class="hint">' + (p ? esc(p.by_name || '') + ' ' + dmy(p.updated_at) : '') + '</td></tr>'; }).join('') + '</tbody></table></div>'
      + (up.length ? '<div class="card" style="margin-top:12px"><h3>Upload a demand plan</h3><div class="hint">The monthly Excel file with one column per CDO (FG Code, Horeca Selling Code, Product, Unit, CDO names, TOTAL). Uploading again for the same month saves a new version; the newest one is used.</div><div class="po-drop"><input type="file" id="plF" accept=".xlsx,.xlsm,.xls"></div><div id="plV"></div><div class="err" id="poErr"></div></div>' : '') + '<div id="plCdo"></div>' + filesCard(up); filesOn(up);
    { const o = S.op, p = planOf(o, m); if (p) planLines(p.id).then(L => { if (!here('report') || o !== S.op || m !== S.month || !$('plCdo')) return; const R = {}; L.forEach(l => Object.entries(l.reps || {}).forEach(([k, v]) => { if (!Number(v)) return; const r = R[k] = R[k] || {n: 0, u: {}}, u = l.unit || '(no unit)'; r.n++; r.u[u] = (r.u[u] || 0) + Number(v); }));
      $('plCdo').innerHTML = '<h2 class="pt" style="margin-top:16px">' + esc(opN(o)) + ': plan of each CDO, ' + esc(mName(m)) + '</h2><div class="wrap"><table><thead><tr><th>CDO</th><th class="n">Items planned</th><th>Quantity in the plan (by unit)</th></tr></thead><tbody>' + (Object.keys(R).sort().map(k => '<tr><td><b>' + esc(k) + '</b></td><td class="n">' + R[k].n + '</td><td>' + Object.keys(R[k].u).sort().map(u => esc(u) + ' ' + q(R[k].u[u])).join(' &middot; ') + '</td></tr>').join('') || '<tr><td colspan="3" class="hint">The plan has no CDO columns.</td></tr>') + '</tbody></table></div>'; }).catch(() => {}); }
    pickerOn(() => run('report', pgPlans));
    if ($('plF')) $('plF').onchange = async e => {
      const f = e.target.files[0]; if (!f) return; $('poErr').textContent = ''; $('plV').innerHTML = '<div class="hint">Reading...</div>';
      try { await xlsxLib(); const c = readPlan(XLSX.read(await f.arrayBuffer(), {type: 'array'})); if (!c.length) throw new Error('No demand plan found: the sheet needs Product, Unit and TOTAL headings.'); planForm(f.name, c, up); }
      catch (x) { if ($('plV')) { $('plV').innerHTML = ''; $('poErr').textContent = x.message; } }
    };
  }
  function planForm(file, C, up) {
    const gO = guessOp(file), o0 = up.some(o => o[0] === gO) ? gO : up.some(o => o[0] === S.op) ? S.op : up[0][0];
    // the block whose title names the operation, else the first visible one
    let pick = C.findIndex(c => !c.hidden && guessOp(c.title) === o0); if (pick < 0) pick = Math.max(0, C.findIndex(c => !c.hidden));
    $('plV').innerHTML = '<div class="frm"><label>Operation</label><select id="plO">' + up.map(o => '<option value="' + o[0] + '"' + (o[0] === o0 ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select><label>Month</label><input type="month" id="plM" value="' + (guessMonth(file) || S.month) + '"><label>Sheet / team</label><select id="plC">' + C.map((c, i) => '<option value="' + i + '"' + (i === pick ? ' selected' : '') + '>' + esc(c.sheet + (c.title ? ' · ' + c.title : '') + ' (' + c.reps.join(', ') + ')' + (c.hidden ? ' · hidden sheet' : '')) + '</option>').join('') + '</select></div><div id="plS"></div><div class="row2" style="margin-top:8px"><button class="btn p" id="plGo">Save demand plan</button></div>';
    const show = () => { const c = C[Number($('plC').value)], w = c.lines.filter(l => l.qty > 0), u = {}; w.forEach(l => u[l.unit || '(blank)'] = (u[l.unit || '(blank)'] || 0) + l.qty);
      const np = w.filter(l => unitF(l.unit, packName(l.product)) == null), big = w.filter(l => l.qty * (unitF(l.unit, packName(l.product)) || 1) >= 100000), had = planOf($('plO').value, $('plM').value);
      const li = (t, a) => a.length ? '<div class="ins r" style="margin-top:6px"><b>' + t + ' (' + a.length + ')</b><br>' + a.slice(0, 12).map(esc).join('<br>') + (a.length > 12 ? '<br>and ' + (a.length - 12) + ' more' : '') + '</div>' : '';
      const tO = guessOp(c.title || c.sheet), wrong = tO && tO !== $('plO').value;
      $('plS').innerHTML = (wrong ? '<div class="ins r" style="margin-top:6px"><b>This team block is ' + esc(opN(tO)) + ', but the operation chosen is ' + esc(opN($('plO').value)) + '.</b> Choose the right Sheet / team.</div>' : '') + '<div style="margin-top:8px"><b>' + c.lines.length + '</b> products, <b>' + w.length + '</b> with a quantity &middot; ' + Object.keys(u).map(k => esc(k) + ' ' + q(u[k])).join(' &middot; ') + '</div>' + (had ? '<div class="hint">A plan is already saved for this month (version ' + had.version + '). This will be version ' + (had.version + 1) + '.</div>' : '')
        + li('Figures to check in the file', c.bad) + li('Very large quantity: is the unit right?', big.map(l => l.product + ': ' + q(l.qty) + ' ' + l.unit)) + (np.length ? '<div class="hint" style="margin-top:6px">' + np.length + ' MC items do not show the pieces per case in the name. When a PO has such an item, type it in PO Approval.</div>' : ''); };
    ['plO', 'plM', 'plC'].forEach(i => $(i).onchange = show); show();
    $('plO').onchange = () => { const i = C.findIndex(c => !c.hidden && guessOp(c.title) === $('plO').value); if (i >= 0) $('plC').value = i; show(); };
    $('plGo').onclick = async () => { const c = C[Number($('plC').value)], o = $('plO').value, m = $('plM').value; if (!/^\d{4}-\d\d$/.test(m)) { $('poErr').textContent = 'Choose the month'; return; }
      $('plGo').disabled = true; $('poErr').textContent = '';
      try { await rpc('po_put_plan', {p_operation: o, p_month: m + '-01', p_file: file, p_source: c.sheet + (c.title ? ' · ' + c.title : ''), p_lines: c.lines}); S.op = o; S.month = m; await load(true); go('items', 'po'); }
      catch (x) { if ($('plGo')) { $('plGo').disabled = false; $('poErr').textContent = x.message; } } };
  }

  // ---------- purchase order from the C40 PDF ----------
  // text items are put back into rows by their height on the page; a row that starts with a code and ends with five figures is an item,
  // a row with words only, right under it and inside the description column, is the rest of the description
  async function readPo(file) {
    const doc = await pdfjsLib.getDocument({data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false}).promise, L = [], P = {lines: [], file_name: file.name}; let all = '';
    for (let p = 1; p <= doc.numPages; p++) {
      const it = (await (await doc.getPage(p)).getTextContent()).items.filter(x => x.str.trim()).map(x => ({t: x.str.trim(), x: x.transform[4], y: x.transform[5], w: x.width || 0})).sort((a, b) => b.y - a.y || a.x - b.x);
      let r = null; it.forEach(i => { if (!r || Math.abs(r.y - i.y) > 4) { r = {y: i.y, p, i: []}; L.push(r); } r.i.push(i); });
    }
    L.forEach(r => { r.i.sort((a, b) => a.x - b.x); r.t = r.i.map(i => i.t).join(' ').replace(/\s+/g, ' '); }); all = L.map(r => r.t).join('\n');
    const IMS = /Approval check \(Iceman IMS\)/.test(all);   // the IMS's own PO Approval print: same PO columns, then the approval columns
    const RE = new RegExp('^(\\S+) (.+?) ([\\d,]+(?:\\.\\d+)?) ([A-Za-z]+\\.?) (?:([A-Za-z]+\\.?) )?([\\d,]+(?:\\.\\d+)?) ([\\d,]+(?:\\.\\d+)?) ([\\d,]+\\.\\d{2})' + (IMS ? '(?= |$)' : '$'));
    let last = null;
    L.forEach(r => { const m = RE.exec(r.t);
      if (m && /\d/.test(m[1])) { last = {row_no: P.lines.length + 1, code: m[1], description: m[2], cases: num(m[3]), case_type: m[4], uom: m[5] || '', qty: num(m[6]), rate: num(m[7]), amount: num(m[8])}; P.lines.push(last); last._x = (r.i[1] || r.i[0]).x; last._y = r.y; last._p = r.p; return; }
      if (last && last._p === r.p && last._y - r.y < 16 && r.i.every(i => i.x >= last._x - 3 && i.x < last._x + 170) && !/^(sub total|memo|supplier)/i.test(r.t)) { last.description += ' ' + r.t; last._y = r.y; } else last = null; });
    P.lines.forEach(l => { delete l._x; delete l._y; delete l._p; });
    const D = lab => { for (const r of L) { const k = r.i.findIndex(i => i.t.replace(/[\s:]+$/, '') === lab); if (k >= 0) { const m = /(\d\d)\/(\d\d)\/(\d{4})/.exec(r.i.slice(k + 1).map(i => i.t).join(' ')); if (m) return m[3] + '-' + m[2] + '-' + m[1]; } } return null; };
    const A = re => { const m = re.exec(all); return m ? num(m[1]) : null; };
    P.po_no = ((/\bPO[A-Z]*-\d+\b/.exec(all)) || [''])[0]; P.po_date = D('Date'); P.due_date = D('Due Date');
    P.sub_total = A(/Sub Total[ :]*([\d,]+\.\d{2})/i); P.vat = A(/VAT[^\n]*? ([\d,]+\.\d{2})/i); P.total = A(/(?<!Sub )\bTotal[ :]*([\d,]+\.\d{2})$/m);
    P.location = ((/\bCBL (?:COLOMBO|KANDY|GALLE)\b/i.exec(all)) || [''])[0]; P.ims = IMS;
    // supplier: the first text under the word Supplier, in the left box (CBL Foods, Ceylon Biscuits, Plenty Foods ...); the rest of the box is its address
    const sr = L.find(r => r.i.some(i => /^supplier$/i.test(i.t.replace(/[\s:]+$/, '')))), tr = L.find(r => r.i.some(i => /^terms of delivery/i.test(i.t))), dr = L.find(r => r.i.some(i => /^date\b/i.test(i.t)));
    const rx = dr ? dr.i.find(i => /^date\b/i.test(i.t)).x - 5 : 300, box = sr && tr ? L.filter(r => r.p === sr.p && r.y < sr.y - 4 && r.y > tr.y + 4).map(r => r.i.filter(i => i.x < rx).map(i => i.t).join(' ').trim()).filter(Boolean) : [];
    P.supplier = box[0] || '';
    const clean = i => i.t.replace(/[\s:]+$/, ''), LAB = ['Supplier', 'Terms of Delivery', 'Date', 'P.O Number', 'Terms', 'Due Date', 'Other Reference (s)', 'Contact Number', 'Ship Via', 'Location', 'Memo', 'Supplier Message', 'Sub Total', 'Net Amount', 'Total'];
    // the text to the right of a label, up to the next label
    const V = lab => { for (const r of L) { const k = r.i.findIndex(i => clean(i) === lab); if (k < 0) continue; const o = []; for (const i of r.i.slice(k + 1)) { if (LAB.includes(clean(i)) || /^VAT\b/.test(i.t)) break; if (clean(i)) o.push(i.t.replace(/^[\s:]+/, '')); } return o.join(' ').trim(); } return ''; };
    const t0 = L.findIndex(r => r.p === 1 && r.i.some(i => /^purchase order$/i.test(i.t))), top = t0 > 0 ? L.slice(0, t0).map(r => r.t) : [], lo = L.find(r => r.i.some(i => clean(i) === 'Location')), mid = i => i.x + i.w / 2;
    const G = lab => { for (const r of L.slice().reverse()) { const a = r.i.find(i => clean(i) === lab); if (!a) continue; const c = [].concat(...L.filter(y => y.p === r.p && y.y > r.y && y.y - r.y < 40).map(y => y.i)).filter(i => Math.abs(mid(i) - mid(a)) < 60 && /[A-Za-z]/.test(i.t)); return c.length ? c[c.length - 1].t : ''; } return ''; };
    P.doc = {supplier_address: box.slice(1), company: top[0] || '', address: top.slice(1), terms: V('Terms'), other_ref: V('Other Reference (s)'), contact: V('Contact Number'), ship_via: V('Ship Via'), delivery: lo && clean(lo.i[0]) !== 'Location' ? lo.i.slice(0, lo.i.findIndex(i => clean(i) === 'Location')).map(i => i.t).join(' ') : '', memo: V('Memo'), message: V('Supplier Message'), net: num(V('Net Amount')) || null, prepared: G('Prepared By'), approved: G('Approved By'), authorised: G('Authorised Signature')};
    const s = P.lines.reduce((a, l) => a + l.amount, 0); P.sum = s; P.stop = []; P.warn = [];
    if (!P.lines.length) P.stop.push('No items could be read. Use the purchase order PDF from C40, or the PO Approval print of this system; a scan or photo cannot be read.');
    if (!P.po_no) P.stop.push('PO number not found.');
    if (P.sub_total == null) P.stop.push('Sub Total not found.'); else if (Math.abs(s - P.sub_total) > 0.05) P.stop.push('The items add to ' + money(s) + ' but Sub Total is ' + money(P.sub_total) + ', so a line was not read correctly.');
    P.lines.forEach(l => { if (Math.abs(l.qty * l.rate - l.amount) > Math.max(0.05, l.qty * 0.00001)) P.warn.push(l.description + ': quantity x rate is not the amount'); });
    if (P.sub_total != null && P.vat != null && P.total != null && Math.abs(P.sub_total + P.vat - P.total) > 0.05) P.warn.push('Sub Total + VAT is not the Total');
    return P;
  }
  let UP = [];
  const kindO = k => [['plan', 'Against the plan'], ['extra', 'Special order (outside plan)']].map(v => '<option value="' + v[0] + '"' + (v[0] === (k || 'plan') ? ' selected' : '') + '>' + v[1] + '</option>').join('');
  const today = () => { const n = new Date(); return n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()); };
  function rcvCell(x, o) {
    if (x.status !== 'active') return '';
    if (x.received_at) return '<span class="po-st po-ok">Received ' + dmy(x.received_at) + '</span><div class="hint" style="margin:0">' + esc(x.received_by || '') + '</div>' + (can(o, 'edit') ? '<button type="button" class="btn" data-rv="' + x.id + '" style="padding:2px 8px;font-size:12px">Undo</button>' : '');
    const rs = rcSum(x.id), done = rs.n && rs.full === rs.n, late = apprOf(x.id) && !done && daysAgo(x.po_date) > LATE;
    const auto = !rs.n ? '' : done ? '<span class="po-st po-ok" title="Found in the C40 stock files">Received (stock ' + dmy(rs.last) + ')</span>' : rs.full || rs.part ? '<span class="po-st po-case" title="Found in the C40 stock files">Came: ' + rs.full + ' of ' + rs.n + ' items in full' + (rs.part ? ', ' + rs.part + ' in part' : '') + '</span>' : '';
    if (done) return auto + '<div class="hint" style="margin:0">from the stock file</div>';
    return auto + (late ? '<div class="po-bad" style="font-size:12px">Received? ' + daysAgo(x.po_date) + ' days since the PO</div>' : apprOf(x.id) && !auto ? '<div class="hint" style="margin:0">on the way</div>' : '')
      + (can(o, 'edit') ? '<span style="display:flex;gap:4px;align-items:center"><input type="date" data-rd="' + x.id + '" value="' + today() + '" min="' + (x.po_date || '') + '" max="' + today() + '" style="padding:2px 4px"><button type="button" class="btn" data-rv="' + x.id + '" style="padding:2px 8px;font-size:12px">Received</button></span>' : '');
  }
  async function pgOrders() {
    const o = S.op, m = S.month, ls = ordersOf(o, m), up = can(o, 'edit'), any = myOps().some(x => can(x[0], 'edit'));
    $('page').innerHTML = picker() + '</div>' + alBox(o) + '<h2 class="pt">Purchase Orders &middot; ' + esc(opN(o)) + ' &middot; ' + esc(mName(m)) + '</h2>'
      + (any ? '<div class="card"><h3>Upload purchase orders</h3><div class="hint">The PO as PDF from C40; several files together are fine. Each one is checked against its own Sub Total. <b>Choosing a file only reads it: press Save PO to keep it</b>, then check and decide it under PO Approval.</div><div class="po-drop"><input type="file" id="poUp" accept=".pdf" multiple></div><div id="poUV"></div><div class="err" id="poErr"></div></div>' : '')
      + '<div class="wrap" style="margin-top:10px"><table><thead><tr><th>PO No</th><th>Date</th><th>Plan month</th><th>Type</th><th>Requested by</th><th>Note</th><th class="n">Before VAT</th><th class="n">Total</th><th>Approval</th><th title="When the goods came to the store. Until then an approved PO counts as stock on the way.">Received</th><th>Uploaded by</th><th></th></tr></thead><tbody>'
      + (ls.map(x => { const up = can(o, 'edit') && !apprOf(x.id), a = apprOf(x.id); return '<tr' + (x.status === 'cancelled' ? ' style="opacity:.55"' : '') + '><td><b>' + esc(x.po_no) + '</b></td><td>' + dmy(x.po_date) + '</td><td>' + (up ? '<input type="month" data-pm="' + x.id + '" value="' + x.month.slice(0, 7) + '">' : esc(mName(x.month))) + '</td><td>' + (up ? '<select data-pk="' + x.id + '">' + kindO(x.kind) + '</select>' : x.kind === 'extra' ? 'Special order' : 'Against plan') + '</td><td>' + (x.kind === 'extra' ? up ? '<input data-pa="' + x.id + '" value="' + esc(x.approved_by || '') + '">' : esc(x.approved_by || '') : '') + '</td><td>' + (up ? '<input data-pn="' + x.id + '" value="' + esc(x.note || '') + '" placeholder="optional">' : esc(x.note || '')) + '</td><td class="n">' + money(x.sub_total) + '</td><td class="n">' + money(x.total) + '</td><td>' + (x.status === 'active' ? '<button type="button" class="btn" data-go1="' + x.id + '" title="Open in PO Approval">' + apTag(x.id) + '</button>' + (a ? '<div class="hint" style="margin:0">' + (a.sent_at ? 'email sent ' + dmy(a.sent_at) : 'email not sent') + '</div>' : '') : '<span class="po-st po-over">Cancelled</span>') + '</td><td>' + rcvCell(x, o) + '</td><td class="hint">' + esc(x.by_name || '') + ' ' + dmy(x.updated_at) + '</td><td>' + (can(o, 'full') && !a ? '<button class="btn" data-pc="' + x.id + '">' + (x.status === 'active' ? 'Cancel PO' : 'Bring back') + '</button>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="12" class="hint">No purchase orders for this month.</td></tr>')
      + '</tbody><tfoot><tr class="tot"><td colspan="6">Total (active)</td><td class="n">' + money(ls.filter(x => x.status === 'active').reduce((s, x) => s + Number(x.sub_total || 0), 0)) + '</td><td class="n">' + money(ls.filter(x => x.status === 'active').reduce((s, x) => s + Number(x.total || 0), 0)) + '</td><td colspan="4"></td></tr></tfoot></table></div><div class="err" id="poErr2"></div>';
    alOn(pgOrders); pickerOn(() => run('dash', pgOrders)); document.querySelectorAll('#page [data-go1]').forEach(b => b.onclick = () => { S.po = Number(b.dataset.go1); go('items', 'po'); scrollTo(0, 0); });
    const set = async (id, ch) => { const x = S.orders.find(y => y.id === Number(id)), n = Object.assign({month: x.month, note: x.note || '', status: x.status, kind: x.kind || 'plan', by: x.approved_by || ''}, ch); if (n.kind !== 'extra') n.by = '';
      try { await rpc('po_set_order', {p_id: x.id, p_month: n.month, p_note: n.note, p_status: n.status, p_kind: n.kind, p_approved_by: n.by}); await load(true); if (here('dash') && ('month' in ch || 'status' in ch || 'kind' in ch)) pgOrders(); } catch (e) { $('poErr2').textContent = e.message; } };
    document.querySelectorAll('#page [data-pm]').forEach(i => i.onchange = () => { if (/^\d{4}-\d\d$/.test(i.value)) set(i.dataset.pm, {month: i.value + '-01'}); });
    document.querySelectorAll('#page [data-pn]').forEach(i => i.onchange = () => set(i.dataset.pn, {note: i.value}));
    document.querySelectorAll('#page [data-pk]').forEach(s => s.onchange = () => set(s.dataset.pk, {kind: s.value}));
    document.querySelectorAll('#page [data-pa]').forEach(i => i.onchange = () => set(i.dataset.pa, {by: i.value.trim()}));
    // v9.3: Received (Edit access): the date the goods came; taking it back = still on the way
    document.querySelectorAll('#page [data-rv]').forEach(b => b.onclick = async () => { const x = S.orders.find(y => y.id === Number(b.dataset.rv)), i = document.querySelector('#page [data-rd="' + x.id + '"]'), d = i ? i.value : null;
      if (i && !/^\d{4}-\d\d-\d\d$/.test(d)) { $('poErr2').textContent = 'Choose the date the goods came.'; return; }
      if (!i && !confirm('Take back the Received mark of ' + x.po_no + '? Its approved items count as stock on the way again.')) return;
      $('poErr2').textContent = ''; b.disabled = true; try { await rpc('po_receive', {p_order: x.id, p_date: i ? d : null}); await load(true); if (here('dash')) pgOrders(); } catch (e) { $('poErr2').textContent = e.message; b.disabled = false; } });
    document.querySelectorAll('#page [data-pc]').forEach(b => b.onclick = () => { const x = S.orders.find(y => y.id === Number(b.dataset.pc)), off = x.status === 'active'; if (!off || confirm('Cancel ' + x.po_no + '? It stays in the list but no longer counts against the plan.')) set(x.id, {status: off ? 'cancelled' : 'active'}); });
    if ($('poUp')) $('poUp').onchange = async e => {
      const fs = [...e.target.files]; if (!fs.length) return; $('poUV').innerHTML = '<div class="hint">Reading...</div>'; $('poErr').textContent = ''; UP = [];
      try { await pdfLib(); } catch (x) { $('poUV').innerHTML = ''; $('poErr').textContent = x.message; return; }
      for (const f of fs) { let P; try { P = await readPo(f); } catch (x) { P = {file_name: f.name, lines: [], stop: ['Could not read this file: ' + x.message], warn: []}; }
        P.op = guessOp(P.location) || S.op; P.month = P.po_date ? P.po_date.slice(0, 7) : S.month; if (P.doc && /\bsp\w*al\b/i.test(P.doc.memo)) P.kind = 'extra'; if (P.po_no && UP.some(y => y.po_no === P.po_no)) P.stop.push('The same PO is in this upload twice.'); UP.push(P); }
      if ($('poUV')) paintUp();
    };
    if (UP.length && $('poUV')) paintUp();
  }
  function paintUp() {
    const mine = myOps().filter(o => can(o[0], 'edit'));
    UP.forEach(P => { if (!mine.some(o => o[0] === P.op)) P.op = ''; });
    $('poUV').innerHTML = UP.map((P, i) => { const ex = S.orders.find(x => x.po_no === P.po_no);
      return '<div class="card" style="margin:8px 0;box-shadow:none;border:1px solid var(--line)"><b>' + esc(P.po_no || P.file_name) + '</b> <span class="hint">' + dmy(P.po_date) + ' &middot; ' + esc(P.file_name) + '</span>'
        + (P.lines.length ? '<div>' + P.lines.length + ' items &middot; ' + q(P.lines.reduce((s, l) => s + l.qty, 0)) + ' pcs &middot; items add to ' + money(P.sum) + (P.stop.length ? '' : ' = Sub Total &#10003;') + ' &middot; with VAT ' + money(P.total) + '</div>' : '')
        + P.stop.map(t => '<div class="err">' + esc(t) + '</div>').join('') + P.warn.map(t => '<div class="hint" style="color:#8a5a00">' + esc(t) + '</div>').join('')
        + (P.supplier ? '<div class="hint">' + esc(P.supplier) + (P.doc && P.doc.memo ? ' &middot; memo: <b>' + esc(P.doc.memo) + '</b>' : '') + '</div>' : '') + (P.saved ? '<div><span class="po-st po-ok">Saved</span> Check it under PO Approval.</div>' : P.ims && ex ? '<div>This is the PO Approval print of a PO that is already saved, so there is nothing to upload. Its decisions are kept.</div><div class="row2" style="margin-top:6px"><button class="btn p" data-ug="' + i + '">Open ' + esc(P.po_no) + '</button></div>' : ex && apprOf(ex.id) ? '<div>This PO is saved and its approval is finished (' + RES[apprOf(ex.id).result][0] + '). Reopen it under PO Approval to replace it.</div>' : P.stop.length ? '' : '<div style="margin-top:6px"><span class="po-st po-over">Not saved yet</span></div><div class="row2" style="margin-top:6px"><select data-uo="' + i + '"><option value="">Choose the operation</option>' + mine.map(o => '<option value="' + o[0] + '"' + (o[0] === P.op ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select><label>Plan month <input type="month" data-um="' + i + '" value="' + P.month + '"></label><select data-uk="' + i + '">' + kindO(P.kind) + '</select>' + (P.kind === 'extra' ? '<input data-ua="' + i + '" placeholder="Requested by (optional)" value="' + esc(P.by || '') + '">' : '') + '<input data-ur="' + i + '" style="min-width:230px" placeholder="Supporting email / document no (if outside the plan)" value="' + esc(P.support || '') + '"><input data-un="' + i + '" placeholder="Note (optional)" value="' + esc(P.note || '') + '"><button class="btn p" data-us="' + i + '">' + (ex ? 'Replace the saved PO' : 'Save PO') + '</button></div>' + (ex ? '<div class="hint">This PO number is already saved (' + dmy(ex.updated_at) + ', ' + money(ex.total) + (ex.status === 'cancelled' ? ', cancelled' : '') + ').</div>' : '')) + '</div>'; }).join('');
    const on = (a, f) => document.querySelectorAll('#poUV [data-' + a + ']').forEach(x => f(x, UP[Number(x.getAttribute('data-' + a))]));
    on('uo', (x, P) => x.onchange = () => P.op = x.value); on('um', (x, P) => x.onchange = () => P.month = x.value); on('un', (x, P) => x.onchange = () => P.note = x.value);
    on('uk', (x, P) => x.onchange = () => { P.kind = x.value; paintUp(); }); on('ur', (x, P) => x.onchange = () => P.support = x.value.trim()); on('ua', (x, P) => x.onchange = () => P.by = x.value.trim());
    on('ug', (x, P) => x.onclick = () => { const e = S.orders.find(y => y.po_no === P.po_no); S.op = e.operation; S.month = e.month.slice(0, 7); S.po = e.id; UP = UP.filter(y => y !== P); go('items', 'po'); });
    on('us', (x, P) => x.onclick = async () => {
      if (!P.op || !/^\d{4}-\d\d$/.test(P.month)) { $('poErr').textContent = 'Choose the operation and the plan month'; return; }
      { const g = guessOp(P.location); if (g && g !== P.op) { $('poErr').textContent = P.po_no + ' is a PO of ' + opN(g) + ' (location ' + P.location + '), so it cannot be saved under ' + opN(P.op) + '.'; return; } }
      const ex = S.orders.find(y => y.po_no === P.po_no); if (ex && !confirm('Replace the saved ' + P.po_no + ' with this file? Its decisions are cleared.')) return;
      x.disabled = true; $('poErr').textContent = '';
      try { await rpc('po_put_order', {p_operation: P.op, p_month: P.month + '-01', p_head: {po_no: P.po_no, po_date: P.po_date, due_date: P.due_date, supplier: P.supplier, location: P.location, sub_total: P.sub_total, vat: P.vat, total: P.total, file_name: P.file_name, note: P.note || '', kind: P.kind || 'plan', approved_by: P.kind === 'extra' ? P.by || '' : '', doc: Object.assign({}, P.doc, P.support ? {support: P.support} : {})}, p_lines: P.lines, p_replace: !!ex});
        P.saved = true; S.op = P.op; S.month = P.month; const id1 = P.po_no; await load(true); S.po = (S.orders.find(y => y.po_no === id1) || {}).id || 0; if (UP.length === 1) { UP = []; go('items', 'po'); scrollTo(0, 0); return; } if (here('dash')) await pgOrders(); if (UP.every(y => y.saved || y.stop.length || (y.ims && S.orders.some(z => z.po_no === y.po_no)))) UP = UP.filter(y => !y.saved); }
      catch (e) { x.disabled = false; if ($('poErr')) $('poErr').textContent = e.message; } });
  }

  // ---------- Home card ----------
  function card(m) {
    setTimeout(async () => { const el = document.getElementById('card-po'); if (!el) return; let t;
      try { await load(); const k = thisMonth(), a = S.orders.filter(x => x.status === 'active' && x.month.slice(0, 7) === k), my = myOps(); alPop(); const na = alOpen().length, wt = S.orders.filter(x => x.status === 'active' && !apprOf(x.id)).length, ns = S.appr.filter(x => !x.reopened_at && !x.sent_at).length; t = (na ? '<div class="po-bad" style="margin-top:6px">&#9888; ' + na + ' item' + (na > 1 ? 's' : '') + ' not approved, but came</div>' : '') + '<div style="font-size:20px;font-weight:700;margin-top:6px">' + wt + ' waiting for approval</div><div class="hint">' + a.length + ' POs this month' + (ns ? ' &middot; ' + ns + ' confirmation email' + (ns > 1 ? 's' : '') + ' not sent' : '') + ' &middot; ' + esc(mName(k)) + ' &middot; demand plans received ' + my.filter(o => planOf(o[0], k)).length + ' of ' + my.length + '</div>'; }
      catch (e) { t = '<div class="hint">Not set up yet</div>'; }
      el.innerHTML = '<b>' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div>' + t; }, 0);
    return '<div class="card mcard" data-mod="po" data-go="items" id="card-po"><b>' + esc(m.name) + '</b><div class="hint">Loading...</div></div>';
  }
  window.MODULE_PAGES = Object.assign(window.MODULE_PAGES || {}, {po: {items: () => run('items', pgApprove), dash: () => run('dash', pgOrders), report: () => run('report', pgPlans), card}});
})();
