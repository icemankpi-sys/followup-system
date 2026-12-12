// Iceman IMS - Stocks > Purchase Orders (v7.35, 2026-12-12, Oshan)
// Every month CBL Colombo, Kandy and Galle give a demand plan (Excel). The month's orders go to Iceman Stores by purchase order (C40 PDF).
// This section keeps both and shows, item by item, how much of the plan is ordered and where a PO goes above the plan.
// A PO raised in the middle of the month outside the plan is saved as a special order (kind 'extra', with who approved it): shown apart, not counted against the plan.
// Pages: items = Plan vs PO, dash = Purchase Orders, report = Demand Plans. Access: module 'po' per operation
// (View = see, Edit = upload plans and POs, Full = also cancel a PO). Needs Supabase/64 purchase orders vs demand plan.sql.
// Uses the main script's globals at run time only (api, fetchAll, $, esc, money, lvl, rank, me, mod, page, go).
(function () {
  const css = document.createElement('style');
  css.textContent = `
.po-st{display:inline-block;padding:2px 8px;border-radius:10px;font-size:11.5px;font-weight:700;white-space:nowrap}
.po-over{background:var(--danger-soft);color:var(--danger)}.po-case{background:#fff3d6;color:#8a5a00}.po-ok{background:var(--ok-soft);color:var(--ok)}.po-no{color:var(--muted)}
.po-sub td{background:rgba(127,127,127,.07);font-size:12px}
.po-drop{border:2px dashed var(--line2);border-radius:12px;padding:16px;text-align:center;margin:8px 0}
.po-pack{width:70px;text-align:right;padding:3px 5px}
@media print{.po-st{border:1px solid #000;background:#fff!important;color:#000!important}}`;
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

  const S = {loaded: false, op: '', month: '', plans: [], orders: [], packs: {}, pl: {}, ol: {}, f: 'all', t: '', open: {}};

  // ---------- data ----------
  async function load(force) {
    if (S.loaded && !force) return;
    const [p, o, k] = await Promise.all([fetchAll('/rest/v1/po_plans?select=*&order=month.desc,operation,version.desc'), fetchAll('/rest/v1/po_orders?select=*&order=po_date.desc,id.desc'), fetchAll('/rest/v1/po_packs?select=code,pack&order=code')]);
    S.plans = p; S.orders = o; S.packs = {}; k.forEach(x => S.packs[x.code] = Number(x.pack)); S.ol = {}; S.loaded = true;
  }
  const planOf = (o, m) => S.plans.find(p => p.operation === o && p.month.slice(0, 7) === m);   // newest version first
  const ordersOf = (o, m) => S.orders.filter(x => x.operation === o && x.month.slice(0, 7) === m);
  async function planLines(id) { if (!S.pl[id]) S.pl[id] = await fetchAll('/rest/v1/po_plan_lines?select=*&plan_id=eq.' + id + '&order=row_no'); return S.pl[id]; }
  async function orderLines(ids) {
    const miss = ids.filter(i => !S.ol[i]);
    if (miss.length) { const r = await fetchAll('/rest/v1/po_order_lines?select=*&order_id=in.(' + miss.join(',') + ')&order=order_id,row_no'); miss.forEach(i => S.ol[i] = []); r.forEach(x => S.ol[x.order_id].push(x)); }
    return ids.map(i => S.ol[i]);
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

  // ---------- plan vs PO ----------
  const ST = {over: ['Over plan', 'po-over'], none: ['Not in plan', 'po-over'], ask: ['Case size?', 'po-case'], case1: ['Over, within 1 case', 'po-case'], ok: ['Within plan', 'po-ok'], ext: ['Special order', 'po-case'], wait: ['Not ordered yet', 'po-no'], zero: ['No plan, no order', 'po-no']};
  function compare(lines, ords, oLines) {
    const rows = [], by = {}, put = (k, r) => { if (k && !by[k]) by[k] = r; };
    lines.forEach(l => {
      const fg = codeKey(l.fg_code), h = hKey(l.horeca_code), nk1 = nameKey(l.product);
      let r = fg && by['c' + fg];
      if (!r) { r = {code: l.fg_code || l.horeca_code || '', product: l.product, unit: l.unit, parts: [], pos: [], inPlan: true}; rows.push(r); if (fg) put('c' + fg, r); if (h) put('h' + h, r); put('n' + nk1, r); }
      r.parts.push(l);
    });
    ords.forEach((o, i) => oLines[i].forEach(x => {
      const c = codeKey(x.code), n = nameKey(x.description);
      let r = by['c' + c] || by['h' + hKey(x.code)] || by['n' + n];
      if (!r) { r = {code: x.code || '', product: x.description, unit: '', parts: [], pos: [], inPlan: false}; rows.push(r); if (c) put('c' + c, r); put('n' + n, r); }
      r.pos.push({o, x});
    }));
    rows.forEach(r => {
      const poPack = r.pos.map(p => Number(p.x.cases) > 0 ? Number(p.x.qty) / Number(p.x.cases) : 0).find(v => v > 0 && Number.isInteger(v));
      r.pack = S.packs[codeKey(r.code)] || packName(r.product) || poPack || null;
      r.planQty = r.parts.reduce((s, l) => s + Number(l.qty || 0), 0);
      r.plan = 0; r.parts.forEach(l => { const f = unitF(l.unit, r.pack), v = Number(l.qty || 0); if (v && f == null) r.plan = null; else if (r.plan != null) r.plan += v * (f || 0); });
      const A = r.pos.filter(p => p.o.kind !== 'extra'), X = r.pos.filter(p => p.o.kind === 'extra'), add = (a, k) => a.reduce((s, p) => s + Number(p.x[k] || 0), 0);
      r.ord = add(A, 'qty'); r.value = add(A, 'amount'); r.ext = add(X, 'qty'); r.extValue = add(X, 'amount');
      r.bal = r.plan == null ? null : r.plan - r.ord;
      // the last PO rates first: the value above the plan = extra pieces x average PO rate
      r.st = !r.ord ? (r.planQty ? (r.plan == null ? 'ask' : 'wait') : r.ext ? 'ext' : 'zero') : !r.planQty ? 'none' : r.plan == null ? 'ask' : r.ord <= r.plan ? 'ok' : r.pack && r.ord <= Math.ceil(r.plan / r.pack) * r.pack ? 'case1' : 'over';
      r.extra = r.st === 'over' || r.st === 'none' ? r.ord - (r.plan || 0) : 0;
      r.extraV = r.extra && r.ord ? r.value * r.extra / r.ord : 0;
    });
    return rows;
  }
  const picker = () => '<div class="noprint row2" style="margin-bottom:8px"><select id="poOp">' + myOps().map(o => '<option value="' + o[0] + '"' + (o[0] === S.op ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select><input type="month" id="poMon" value="' + S.month + '">';
  function pickerOn(fn) {
    $('poOp').onchange = e => { S.op = e.target.value; S.open = {}; fn(); };
    $('poMon').onchange = e => { if (/^\d{4}-\d\d$/.test(e.target.value)) { S.month = e.target.value; S.open = {}; fn(); } };
  }
  const tile = (c, v, t) => '<div class="tile ' + c + '"><b>' + v + '</b><span>' + t + '</span></div>';

  async function pgCompare() {
    const o = S.op, m = S.month, plan = planOf(o, m), ords = ordersOf(o, m).filter(x => x.status === 'active');
    const [pl, ol] = await Promise.all([plan ? planLines(plan.id) : [], orderLines(ords.map(x => x.id))]);
    if (!here('items') || o !== S.op || m !== S.month) return;
    const rows = compare(pl, ords, ol), n = k => rows.filter(r => r.st === k).length;
    const main = ords.filter(x => x.kind !== 'extra'), sp = ords.filter(x => x.kind === 'extra'), subT = a => a.reduce((s, x) => s + Number(x.sub_total || 0), 0), val = subT(main), ex = rows.reduce((s, r) => s + r.extraV, 0);
    const FL = [['all', 'Planned or ordered', r => r.st !== 'zero'], ['bad', 'Over plan / not in plan', r => r.st === 'over' || r.st === 'none'], ['ordered', 'All ordered items', r => r.ord > 0 || r.ext > 0], ['ext', 'Special orders (outside plan)', r => r.ext > 0], ['wait', 'Not ordered yet', r => r.st === 'wait'], ['ask', 'Case size missing', r => r.st === 'ask']];
    $('page').innerHTML = picker() + '<button class="btn p" id="rPrint">Print / Save as PDF</button><button class="btn" id="poCsv">Download Excel (CSV)</button></div>'
      + '<h2 class="pt">Demand Plan vs Purchase Orders &middot; ' + esc(opN(o)) + ' &middot; ' + esc(mName(m)) + '</h2>'
      + '<div class="hint">' + (plan ? 'Plan: ' + esc(plan.file_name || '') + ' &middot; version ' + plan.version + ' &middot; uploaded by ' + esc(plan.by_name || '') + ' ' + dmy(plan.updated_at) : '') + ' &middot; quantities in pieces (DZ = 12, MC = pieces in the case)</div>'
      + (plan ? '' : '<div class="ins r" style="margin:8px 0"><b>No demand plan for ' + esc(opN(o)) + ', ' + esc(mName(m)) + '.</b> Upload it under Demand Plans. Until then every ordered item shows as "Not in plan".</div>')
      + '<div class="grid">' + tile('', main.length, 'POs against the plan') + tile('', money(val), 'Their value before VAT') + tile(n('over') ? 'r' : 'g', n('over'), 'Items over plan') + tile(n('none') ? 'r' : 'g', n('none'), 'Ordered, not in plan') + tile(ex ? 'r' : 'g', money(ex), 'Value above the plan') + tile('', n('wait'), 'Planned, not ordered yet') + (sp.length ? tile('a', money(subT(sp)), 'Special orders outside the plan (' + sp.length + ' PO' + (sp.length > 1 ? 's' : '') + ')') : '') + (n('ask') ? tile('a', n('ask'), 'Case size missing') : '') + '</div>'
      + '<div class="filters noprint"><select id="poF">' + FL.map(f => '<option value="' + f[0] + '"' + (f[0] === S.f ? ' selected' : '') + '>' + f[1] + ' (' + rows.filter(f[2]).length + ')</option>').join('') + '</select><input id="poT" placeholder="Search item or code" value="' + esc(S.t) + '" style="flex:1;min-width:160px"></div>'
      + '<div class="wrap"><table style="min-width:960px"><thead><tr><th>Code</th><th>Item</th><th class="n">Plan</th><th class="n">Case</th><th class="n">Plan (pcs)</th><th class="n">Ordered (pcs)</th><th class="n">Balance (pcs)</th><th class="n">Ordered %</th><th class="n">PO value</th><th class="n" title="Ordered outside the plan with approval; not counted against the plan">Special (pcs)</th><th>Status</th></tr></thead><tbody id="poB"></tbody></table></div><div class="hint">Click an ordered item to see its POs. "Over, within 1 case" = the plan is not a full case, so one case is the smallest order. Special orders (outside the plan, with approval) are shown apart and do not use up the plan.</div><div class="err" id="poErr"></div>';
    const rk = {over: 0, none: 1, ask: 2, case1: 3, ext: 3.5, ok: 4, wait: 5, zero: 6};
    const shown = () => { const f = FL.find(x => x[0] === S.f) || FL[0], t = S.t.trim().toLowerCase(); return rows.filter(r => f[2](r) && (!t || (r.code + ' ' + r.product).toLowerCase().includes(t))).sort((a, b) => rk[a.st] - rk[b.st] || b.extraV - a.extraV || (b.plan || 0) - (a.plan || 0)); };
    const paint = () => {
      $('poB').innerHTML = shown().map(r => { const i = rows.indexOf(r), key = r.code + '|' + r.product, needPack = r.unit && /^(MC|CS|CASE|CTN)$/i.test(r.unit) && !packName(r.product);
        return '<tr' + (r.pos.length ? ' class="row" data-poi="' + i + '"' : '') + '><td>' + esc(r.code) + '</td><td><b>' + esc(r.product) + '</b></td><td class="n">' + (r.planQty ? q(r.planQty) + ' ' + esc(r.unit || '') : '-') + '</td><td class="n">' + (needPack && r.code && can(o, 'edit') ? '<input class="po-pack" type="number" min="1" data-pack="' + esc(codeKey(r.code)) + '" value="' + (r.pack || '') + '" title="Pieces in one case">' : (r.pack || '-')) + '</td><td class="n">' + (r.plan == null ? '?' : q(r.plan)) + '</td><td class="n"><b>' + (r.ord ? q(r.ord) : '-') + '</b></td><td class="n"' + (r.bal < 0 ? ' style="color:var(--danger);font-weight:700"' : '') + '>' + (r.bal == null ? '' : q(r.bal)) + '</td><td class="n">' + (r.plan ? Math.round(r.ord / r.plan * 100) + '%' : '') + '</td><td class="n">' + (r.value ? money(r.value) : '') + '</td><td class="n">' + (r.ext ? q(r.ext) : '') + '</td><td><span class="po-st ' + ST[r.st][1] + '">' + ST[r.st][0] + '</span></td></tr>'
          + (S.open[key] ? r.pos.map(p => '<tr class="po-sub"><td></td><td colspan="4">' + esc(p.o.po_no) + ' &middot; ' + dmy(p.o.po_date) + (p.o.kind === 'extra' ? ' &middot; <b>Special order</b>, approved by ' + esc(p.o.approved_by || '') : '') + (p.o.note ? ' &middot; ' + esc(p.o.note) : '') + '</td><td class="n">' + q(p.x.qty) + '</td><td class="n">' + q(p.x.cases) + ' cases</td><td class="n">@ ' + money(p.x.rate) + '</td><td class="n">' + money(p.x.amount) + '</td><td></td><td></td></tr>').join('') : ''); }).join('') || '<tr><td colspan="11" class="hint">Nothing to show.</td></tr>';
    };
    paint(); pickerOn(() => run('items', pgCompare));
    $('poF').onchange = e => { S.f = e.target.value; paint(); };
    $('poT').oninput = e => { S.t = e.target.value; paint(); };
    $('poB').onclick = e => { if (e.target.closest('input')) return; const t = e.target.closest('[data-poi]'); if (!t) return; const r = rows[Number(t.dataset.poi)], k = r.code + '|' + r.product; S.open[k] = !S.open[k]; paint(); };
    $('poB').onchange = async e => { const i = e.target.closest('[data-pack]'), v = i && Number(i.value); if (!i || !(v > 0)) return;
      try { await rpc('po_put_pack', {p_code: i.dataset.pack, p_pack: v}); S.packs[i.dataset.pack] = v; pgCompare(); } catch (x) { $('poErr').textContent = x.message; } };
    $('poCsv').onclick = () => csv('Plan vs PO ' + opN(o) + ' ' + m, [['Code', 'Item', 'Plan qty', 'Plan unit', 'Case size', 'Plan pcs', 'Ordered pcs', 'Balance pcs', 'PO value', 'Value above plan', 'Special order pcs', 'Special order value', 'POs', 'Status']].concat(shown().map(r => [r.code, r.product, r.planQty, r.unit, r.pack, r.plan, r.ord, r.bal, r.value.toFixed(2), r.extraV.toFixed(2), r.ext, r.extValue.toFixed(2), r.pos.map(p => p.o.po_no).join(' '), ST[r.st][0]])));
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
      + (up.length ? '<div class="card" style="margin-top:12px"><h3>Upload a demand plan</h3><div class="hint">The monthly Excel file as CBL sends it (FG Code, Horeca Selling Code, Product, Unit, officers, TOTAL). Uploading again for the same month saves a new version; the newest one is used.</div><div class="po-drop"><input type="file" id="plF" accept=".xlsx,.xlsm,.xls"></div><div id="plV"></div><div class="err" id="poErr"></div></div>' : '');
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
        + li('Figures to check in the file', c.bad) + li('Very large quantity: is the unit right?', big.map(l => l.product + ': ' + q(l.qty) + ' ' + l.unit)) + (np.length ? '<div class="hint" style="margin-top:6px">' + np.length + ' MC items do not show the pieces per case in the name. Type it in Plan vs PO (filter "Case size missing").</div>' : ''); };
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
      const it = (await (await doc.getPage(p)).getTextContent()).items.filter(x => x.str.trim()).map(x => ({t: x.str.trim(), x: x.transform[4], y: x.transform[5]})).sort((a, b) => b.y - a.y || a.x - b.x);
      let r = null; it.forEach(i => { if (!r || Math.abs(r.y - i.y) > 4) { r = {y: i.y, p, i: []}; L.push(r); } r.i.push(i); });
    }
    L.forEach(r => { r.i.sort((a, b) => a.x - b.x); r.t = r.i.map(i => i.t).join(' ').replace(/\s+/g, ' '); }); all = L.map(r => r.t).join('\n');
    const RE = /^(\S+) (.+?) ([\d,]+(?:\.\d+)?) ([A-Za-z]+) (?:([A-Za-z]+) )?([\d,]+(?:\.\d+)?) ([\d,]+(?:\.\d+)?) ([\d,]+\.\d{2})$/;
    let last = null;
    L.forEach(r => { const m = RE.exec(r.t);
      if (m && /\d/.test(m[1])) { last = {row_no: P.lines.length + 1, code: m[1], description: m[2], cases: num(m[3]), case_type: m[4], qty: num(m[6]), rate: num(m[7]), amount: num(m[8])}; P.lines.push(last); last._x = (r.i[1] || r.i[0]).x; last._y = r.y; last._p = r.p; return; }
      if (last && last._p === r.p && last._y - r.y < 16 && r.i.every(i => i.x >= last._x - 3 && i.x < last._x + 170) && !/^(sub total|memo|supplier)/i.test(r.t)) { last.description += ' ' + r.t; last._y = r.y; } else last = null; });
    P.lines.forEach(l => { delete l._x; delete l._y; delete l._p; });
    const D = lab => { for (const r of L) { const k = r.i.findIndex(i => i.t.replace(/[\s:]+$/, '') === lab); if (k >= 0) { const m = /(\d\d)\/(\d\d)\/(\d{4})/.exec(r.i.slice(k + 1).map(i => i.t).join(' ')); if (m) return m[3] + '-' + m[2] + '-' + m[1]; } } return null; };
    const A = re => { const m = re.exec(all); return m ? num(m[1]) : null; };
    P.po_no = ((/\bPO[A-Z]*-\d+\b/.exec(all)) || [''])[0]; P.po_date = D('Date'); P.due_date = D('Due Date');
    P.sub_total = A(/Sub Total[ :]*([\d,]+\.\d{2})/i); P.vat = A(/VAT[^\n]*? ([\d,]+\.\d{2})/i); P.total = A(/(?<!Sub )\bTotal[ :]*([\d,]+\.\d{2})$/m);
    P.location = ((/\bCBL (?:COLOMBO|KANDY|GALLE)\b/i.exec(all)) || [''])[0]; P.supplier = ((/(CBL Foods[^\n]*?(?:Ltd|Limited))/i.exec(all)) || [''])[0];
    const s = P.lines.reduce((a, l) => a + l.amount, 0); P.sum = s; P.stop = []; P.warn = [];
    if (!P.lines.length) P.stop.push('No items could be read. Use the PDF printed from C40, not a scan or photo.');
    if (!P.po_no) P.stop.push('PO number not found.');
    if (P.sub_total == null) P.stop.push('Sub Total not found.'); else if (Math.abs(s - P.sub_total) > 0.05) P.stop.push('The items add to ' + money(s) + ' but Sub Total is ' + money(P.sub_total) + ', so a line was not read correctly.');
    P.lines.forEach(l => { if (Math.abs(l.qty * l.rate - l.amount) > Math.max(0.05, l.qty * 0.00001)) P.warn.push(l.description + ': quantity x rate is not the amount'); });
    if (P.sub_total != null && P.vat != null && P.total != null && Math.abs(P.sub_total + P.vat - P.total) > 0.05) P.warn.push('Sub Total + VAT is not the Total');
    return P;
  }
  let UP = [];
  const kindO = k => [['plan', 'Against the plan'], ['extra', 'Special order (outside plan)']].map(v => '<option value="' + v[0] + '"' + (v[0] === (k || 'plan') ? ' selected' : '') + '>' + v[1] + '</option>').join('');
  async function pgOrders() {
    const o = S.op, m = S.month, ls = ordersOf(o, m), up = can(o, 'edit'), any = myOps().some(x => can(x[0], 'edit'));
    $('page').innerHTML = picker() + '</div><h2 class="pt">Purchase Orders &middot; ' + esc(opN(o)) + ' &middot; ' + esc(mName(m)) + '</h2>'
      + (any ? '<div class="card"><h3>Upload purchase orders</h3><div class="hint">The PO as PDF from C40; several files together are fine. Each one is checked against its own Sub Total before it can be saved.</div><div class="po-drop"><input type="file" id="poUp" accept=".pdf" multiple></div><div id="poUV"></div><div class="err" id="poErr"></div></div>' : '')
      + '<div class="wrap" style="margin-top:10px"><table><thead><tr><th>PO No</th><th>Date</th><th>Plan month</th><th>Type</th><th>Approved by</th><th>Note</th><th class="n">Before VAT</th><th class="n">Total</th><th>Status</th><th>Uploaded by</th><th></th></tr></thead><tbody>'
      + (ls.map(x => '<tr' + (x.status === 'cancelled' ? ' style="opacity:.55"' : '') + '><td><b>' + esc(x.po_no) + '</b></td><td>' + dmy(x.po_date) + '</td><td>' + (up ? '<input type="month" data-pm="' + x.id + '" value="' + x.month.slice(0, 7) + '">' : esc(mName(x.month))) + '</td><td>' + (up ? '<select data-pk="' + x.id + '">' + kindO(x.kind) + '</select>' : x.kind === 'extra' ? 'Special order' : 'Against plan') + '</td><td>' + (x.kind === 'extra' ? up ? '<input data-pa="' + x.id + '" value="' + esc(x.approved_by || '') + '">' : esc(x.approved_by || '') : '') + '</td><td>' + (up ? '<input data-pn="' + x.id + '" value="' + esc(x.note || '') + '" placeholder="optional">' : esc(x.note || '')) + '</td><td class="n">' + money(x.sub_total) + '</td><td class="n">' + money(x.total) + '</td><td>' + (x.status === 'active' ? '<span class="po-st po-ok">Active</span>' : '<span class="po-st po-over">Cancelled</span>') + '</td><td class="hint">' + esc(x.by_name || '') + ' ' + dmy(x.updated_at) + '</td><td>' + (can(o, 'full') ? '<button class="btn" data-pc="' + x.id + '">' + (x.status === 'active' ? 'Cancel PO' : 'Bring back') + '</button>' : '') + '</td></tr>').join('') || '<tr><td colspan="11" class="hint">No purchase orders for this month.</td></tr>')
      + '</tbody><tfoot><tr class="tot"><td colspan="6">Total (active)</td><td class="n">' + money(ls.filter(x => x.status === 'active').reduce((s, x) => s + Number(x.sub_total || 0), 0)) + '</td><td class="n">' + money(ls.filter(x => x.status === 'active').reduce((s, x) => s + Number(x.total || 0), 0)) + '</td><td colspan="3"></td></tr></tfoot></table></div><div class="err" id="poErr2"></div>';
    pickerOn(() => run('dash', pgOrders));
    const set = async (id, ch) => { const x = S.orders.find(y => y.id === Number(id)), n = Object.assign({month: x.month, note: x.note || '', status: x.status, kind: x.kind || 'plan', by: x.approved_by || ''}, ch); if (n.kind !== 'extra') n.by = '';
      try { await rpc('po_set_order', {p_id: x.id, p_month: n.month, p_note: n.note, p_status: n.status, p_kind: n.kind, p_approved_by: n.by}); await load(true); if (here('dash') && ('month' in ch || 'status' in ch || 'kind' in ch)) pgOrders(); } catch (e) { $('poErr2').textContent = e.message; } };
    document.querySelectorAll('#page [data-pm]').forEach(i => i.onchange = () => { if (/^\d{4}-\d\d$/.test(i.value)) set(i.dataset.pm, {month: i.value + '-01'}); });
    document.querySelectorAll('#page [data-pn]').forEach(i => i.onchange = () => set(i.dataset.pn, {note: i.value}));
    document.querySelectorAll('#page [data-pk]').forEach(s => s.onchange = () => { let by = '';
      if (s.value === 'extra') { by = (prompt('Special order outside the demand plan. Approved by (name):') || '').trim(); if (!by) { s.value = 'plan'; return; } } set(s.dataset.pk, {kind: s.value, by}); });
    document.querySelectorAll('#page [data-pa]').forEach(i => i.onchange = () => { if (i.value.trim()) set(i.dataset.pa, {by: i.value.trim()}); else $('poErr2').textContent = 'A special order needs the name of the person who approved it.'; });
    document.querySelectorAll('#page [data-pc]').forEach(b => b.onclick = () => { const x = S.orders.find(y => y.id === Number(b.dataset.pc)), off = x.status === 'active'; if (!off || confirm('Cancel ' + x.po_no + '? It stays in the list but no longer counts against the plan.')) set(x.id, {status: off ? 'cancelled' : 'active'}); });
    if ($('poUp')) $('poUp').onchange = async e => {
      const fs = [...e.target.files]; if (!fs.length) return; $('poUV').innerHTML = '<div class="hint">Reading...</div>'; $('poErr').textContent = ''; UP = [];
      try { await pdfLib(); } catch (x) { $('poUV').innerHTML = ''; $('poErr').textContent = x.message; return; }
      for (const f of fs) { let P; try { P = await readPo(f); } catch (x) { P = {file_name: f.name, lines: [], stop: ['Could not read this file: ' + x.message], warn: []}; }
        P.op = guessOp(P.location) || S.op; P.month = P.po_date ? P.po_date.slice(0, 7) : S.month; if (P.po_no && UP.some(y => y.po_no === P.po_no)) P.stop.push('The same PO is in this upload twice.'); UP.push(P); }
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
        + (P.saved ? '<div><span class="po-st po-ok">Saved</span></div>' : P.stop.length ? '' : '<div class="row2" style="margin-top:6px"><select data-uo="' + i + '"><option value="">Choose the operation</option>' + mine.map(o => '<option value="' + o[0] + '"' + (o[0] === P.op ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select><label>Plan month <input type="month" data-um="' + i + '" value="' + P.month + '"></label><select data-uk="' + i + '">' + kindO(P.kind) + '</select>' + (P.kind === 'extra' ? '<input data-ua="' + i + '" placeholder="Approved by (name)" value="' + esc(P.by || '') + '">' : '') + '<input data-un="' + i + '" placeholder="Note (optional)" value="' + esc(P.note || '') + '"><button class="btn p" data-us="' + i + '">' + (ex ? 'Replace the saved PO' : 'Save PO') + '</button></div>' + (ex ? '<div class="hint">This PO number is already saved (' + dmy(ex.updated_at) + ', ' + money(ex.total) + (ex.status === 'cancelled' ? ', cancelled' : '') + ').</div>' : '')) + '</div>'; }).join('');
    const on = (a, f) => document.querySelectorAll('#poUV [data-' + a + ']').forEach(x => f(x, UP[Number(x.getAttribute('data-' + a))]));
    on('uo', (x, P) => x.onchange = () => P.op = x.value); on('um', (x, P) => x.onchange = () => P.month = x.value); on('un', (x, P) => x.onchange = () => P.note = x.value);
    on('uk', (x, P) => x.onchange = () => { P.kind = x.value; paintUp(); }); on('ua', (x, P) => x.onchange = () => P.by = x.value.trim());
    on('us', (x, P) => x.onclick = async () => {
      if (!P.op || !/^\d{4}-\d\d$/.test(P.month)) { $('poErr').textContent = 'Choose the operation and the plan month'; return; }
      if (P.kind === 'extra' && !P.by) { $('poErr').textContent = P.po_no + ': type who approved this special order'; return; }
      const ex = S.orders.find(y => y.po_no === P.po_no); if (ex && !confirm('Replace the saved ' + P.po_no + ' with this file?')) return;
      x.disabled = true; $('poErr').textContent = '';
      try { await rpc('po_put_order', {p_operation: P.op, p_month: P.month + '-01', p_head: {po_no: P.po_no, po_date: P.po_date, due_date: P.due_date, supplier: P.supplier, location: P.location, sub_total: P.sub_total, vat: P.vat, total: P.total, file_name: P.file_name, note: P.note || '', kind: P.kind || 'plan', approved_by: P.kind === 'extra' ? P.by : ''}, p_lines: P.lines, p_replace: !!ex});
        P.saved = true; S.op = P.op; S.month = P.month; await load(true); if (here('dash')) await pgOrders(); if (UP.every(y => y.saved || y.stop.length)) UP = UP.filter(y => !y.saved); }
      catch (e) { x.disabled = false; if ($('poErr')) $('poErr').textContent = e.message; } });
  }

  // ---------- Home card ----------
  function card(m) {
    setTimeout(async () => { const el = document.getElementById('card-po'); if (!el) return; let t;
      try { await load(); const k = thisMonth(), a = S.orders.filter(x => x.status === 'active' && x.month.slice(0, 7) === k), my = myOps(); t = '<div style="font-size:20px;font-weight:700;margin-top:6px">' + a.length + ' POs</div><div class="hint">' + esc(mName(k)) + ' &middot; demand plans received ' + my.filter(o => planOf(o[0], k)).length + ' of ' + my.length + '</div>'; }
      catch (e) { t = '<div class="hint">Not set up yet</div>'; }
      el.innerHTML = '<b>Stocks &middot; ' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div>' + t; }, 0);
    return '<div class="card mcard" data-mod="po" data-go="items" id="card-po"><b>Stocks &middot; ' + esc(m.name) + '</b><div class="hint">Loading...</div></div>';
  }
  window.MODULE_PAGES = Object.assign(window.MODULE_PAGES || {}, {po: {items: () => run('items', pgCompare), dash: () => run('dash', pgOrders), report: () => run('report', pgPlans), card}});
})();
