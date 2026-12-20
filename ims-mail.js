// Iceman IMS v9.9 (2026-12-19, Oshan) - Settings > Email Addresses: who gets the automatic emails (CBL Over 35), To / Cc per operation.
// v10.9 (2026-12-20): second part = weekly email of balances under Rs 100 (Friday 10.00, Edge Function smallbal-mail, Supabase/83), one thread per group.
// Admin only (menu and database, Supabase/75). No address is kept in this file. The emails go out after the morning upload (Edge Function over35-mail).
(function () {
  const OPS = [['CBL COLOMBO', 'CBL Colombo'], ['CBL KANDY', 'CBL Kandy'], ['CBL GALLE', 'CBL Galle']];
  const MODE = {off: ['Off', 'No email is sent'], test: ['Test', 'Emails come only to the test address'], live: ['Live', 'Emails go to the people in this list']};
  const ST = {sent: 'Sent', error: 'Error', sending: 'Sending'};
  let D = null, busy = false, note = null;
  const when = t => t ? new Date(t).toLocaleString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'}) : '';
  const set = op => D.s.find(x => x.op === op) || {};
  const people = (op, kind) => D.o.filter(x => x.op === op && x.kind === kind);
  const say = (t, bad) => { note = {t, bad}; };
  async function load() {
    const W = Promise.all(['mail_small_groups?select=*&order=sort', 'mail_small_people?select=*&order=email', 'mail_small_settings?select=*', 'mail_small_log?select=*&order=id.desc&limit=12'].map(x => api('/rest/v1/' + x))).then(r => ({g: r[0], p: r[1], s: r[2][0], l: r[3]}));
    const [c, o, s, l] = await Promise.all([api('/rest/v1/mail_contacts?select=email,name&order=name,email'), api('/rest/v1/mail_contact_ops?alert=eq.over35&select=email,op,kind'),
      api('/rest/v1/c40_mail35_settings?select=op,mode,days,to_emails,active'), api('/rest/v1/c40_mail35_log?select=*&order=report_date.desc,created_at.desc&limit=12')]);
    D = {c, o, s, l, w: await W};
  }
  const sel = (id, v) => '<select ' + id + '>' + [['', '-'], ['to', 'To'], ['cc', 'CC']].map(k => '<option value="' + k[0] + '"' + (k[0] === (v || '') ? ' selected' : '') + '>' + k[1] + '</option>').join('') + '</select>';
  function paint() {
    const g = set('*'), mode = g.mode || 'off', days = g.days || 35, noTo = OPS.filter(o => set(o[0]).active && !people(o[0], 'to').length).map(o => o[1]);
    $('page').innerHTML = '<h2 class="pt">Email Addresses <span class="hint">CBL Over ' + days + ' days email</span></h2><div id="mailBox">'
      + (note ? '<div class="card' + (note.bad ? ' err' : '') + '" role="status">' + esc(note.t) + '</div>' : '')
      + '<div class="card"><h3>1. Sending</h3><div class="row2">' + Object.keys(MODE).map(k => '<button class="btn' + (k === mode ? ' p' : '') + '" data-ml="mode" data-v="' + k + '" aria-pressed="' + (k === mode) + '">' + MODE[k][0] + '</button>').join('')
      + '<span><b>' + MODE[mode][0] + ':</b> ' + MODE[mode][1] + (mode === 'test' ? ' (' + esc(g.to_emails || 'not set') + ')' : '') + '.</span></div>'
      + (noTo.length ? '<div class="' + (mode === 'live' ? 'err' : 'hint') + '" style="margin-top:8px">No To address yet: <b>' + noTo.join(', ') + '</b>.' + (mode === 'live' ? ' These operations get no email.' : ' Live can be switched on after every operation has one.') + '</div>' : '')
      + '<div class="hint" style="margin-top:8px">Each morning after the C40 upload, every operation gets one email with the invoices that newly passed ' + days + ' days. No new invoice = no email.</div></div>'
      + '<div class="card" style="margin-top:12px"><h3>2. Add people</h3><label class="hint" for="mlNew">Type or paste from Outlook. Several people: separate with ;</label>'
      + '<textarea id="mlNew" rows="2" style="width:100%;margin:4px 0 8px" placeholder="Name &lt;name@company.com&gt;; name2@company.com"></textarea>'
      + '<div class="row2">' + OPS.map((o, i) => '<label>' + o[1] + ' ' + sel('id="mlN' + i + '"', '') + '</label>').join('') + '<button class="btn p" data-ml="add">Add</button></div></div>'
      + '<div class="card" style="margin-top:12px"><h3>3. Address list (' + D.c.length + ')</h3>' + (D.c.length ? '<div class="wrap" style="box-shadow:none"><table><thead><tr><th>Name</th><th>Email</th>' + OPS.map(o => '<th>' + o[1] + '</th>').join('') + '<th></th></tr></thead><tbody>'
        + D.c.map((p, i) => '<tr><td><input data-mi="' + i + '" data-f="name" aria-label="Name" value="' + esc(p.name) + '" placeholder="Name" style="min-width:150px"></td><td>' + esc(p.email) + '</td>'
          + OPS.map(o => '<td>' + sel('data-mi="' + i + '" data-op="' + o[0] + '" aria-label="' + o[1] + '"', (D.o.find(x => x.email === p.email && x.op === o[0]) || {}).kind) + '</td>').join('')
          + '<td><button class="btn" data-ml="del" data-v="' + i + '">Remove</button></td></tr>').join('')
        + '</tbody><tfoot><tr><td colspan="2"><b>Goes to</b></td>' + OPS.map(o => '<td><b>' + people(o[0], 'to').length + '</b> To, <b>' + people(o[0], 'cc').length + '</b> CC<br><label class="hint"><input type="checkbox" data-opon="' + o[0] + '"' + (set(o[0]).active ? ' checked' : '') + '> Send</label></td>').join('') + '<td></td></tr></tfoot></table></div><div class="hint">A change is saved at once.</div>'
        : '<div class="hint">No address yet. Add the first one above.</div>') + '</div>'
      + '<div class="card" style="margin-top:12px"><h3>4. Last emails</h3>' + (D.l.length ? '<div class="wrap" style="box-shadow:none"><table><thead><tr><th>C40 date</th><th>Operation</th><th>Mode</th><th>Result</th><th class="n">Invoices</th><th class="n">Value (Rs)</th><th>Sent at</th><th>Sent to</th></tr></thead><tbody>'
        + D.l.map(x => '<tr><td>' + x.report_date.split('-').reverse().join('-') + '</td><td>' + esc((OPS.find(o => o[0] === x.op) || [0, x.op])[1]) + '</td><td>' + esc((MODE[x.mode] || [x.mode])[0]) + '</td><td><span class="tag ' + (x.status === 'sent' ? 't-g' : 't-r') + '">' + esc(ST[x.status] || x.status) + '</span></td><td class="n">' + (x.n || 0) + '</td><td class="n">' + money(x.value) + '</td><td>' + when(x.sent_at) + '</td><td>' + esc(x.detail || '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="hint">Nothing sent yet.</div>') + '</div>' + weekly() + '</div>';
    note = null;
    const b = $('mailBox'); b.onclick = click; b.onchange = change;
  }
  // ---- weekly email: balances under Rs 100 ----
  function weekly() {
    const w = D.w, m = w.s.mode, who = (g, k) => w.p.filter(x => x.grp === g && x.kind === k);
    const chip = x => '<span style="margin:0 6px 6px 0;display:inline-block;background:#eef3ff;color:#0f1b2d;border:1px solid #d5dce6;border-radius:12px;padding:2px 9px;font-size:13px">' + esc(x.email) + ' <a href="#" data-ml="wdel" data-v="' + esc(x.grp + '|' + x.email) + '" aria-label="Remove ' + esc(x.email) + '" style="text-decoration:none">&times;</a></span>';
    const title = g => (w.g.find(x => x.grp === g) || {title: g}).title;
    return '<h2 class="pt" style="margin-top:28px">Weekly email <span class="hint">balances under Rs ' + w.s.limit_rs + ', every Friday at 10.00 a.m.</span></h2><div class="card"><h3>1. Sending</h3><div class="row2">' + Object.keys(MODE).map(k => '<button class="btn' + (k === m ? ' p' : '') + '" data-ml="wmode" data-v="' + k + '" aria-pressed="' + (k === m) + '">' + MODE[k][0] + '</button>').join('')
      + '<span><b>' + MODE[m][0] + ':</b> ' + MODE[m][1] + (m === 'test' ? ' (' + esc(w.s.test_address) + ')' : '') + '.</span><button class="btn" data-ml="wtest">Send a test now</button></div>'
      + '<div class="hint" style="margin-top:8px">One email per group, always in the same email thread. A report is sent only when every line belongs to that group; otherwise it is stopped and shown below as an error. Not sent when the last C40 upload is more than 3 days old.</div></div>'
      + '<div class="card" style="margin-top:12px"><h3>2. Groups and addresses</h3><div class="wrap" style="box-shadow:none"><table><thead><tr><th>Group</th><th>To</th><th>CC</th><th>Send</th></tr></thead><tbody>'
      + w.g.map(g => '<tr><td><b>' + esc(g.title) + '</b></td><td>' + (who(g.grp, 'to').map(chip).join('') || '<span class="hint">none</span>') + '</td><td>' + (who(g.grp, 'cc').map(chip).join('') || '<span class="hint">none</span>') + '</td><td><input type="checkbox" data-won="' + g.grp + '" aria-label="Send ' + esc(g.title) + '"' + (g.active ? ' checked' : '') + '></td></tr>').join('') + '</tbody></table></div>'
      + '<div class="row2" style="margin-top:8px"><input id="mlW" placeholder="name@company.com" aria-label="New address" style="min-width:240px"><select id="mlWg" aria-label="Group">' + w.g.map(g => '<option value="' + g.grp + '">' + esc(g.title) + '</option>').join('') + '</select><select id="mlWk" aria-label="To or CC"><option value="to">To</option><option value="cc">CC</option></select><button class="btn p" data-ml="wadd">Add</button></div></div>'
      + '<div class="card" style="margin-top:12px"><h3>3. Last weekly emails</h3>' + (w.l.length ? '<div class="wrap" style="box-shadow:none"><table><thead><tr><th>C40 date</th><th>Group</th><th>Mode</th><th>Result</th><th class="n">Invoices</th><th class="n">Value (Rs)</th><th>Sent at</th><th>Sent to / reason</th></tr></thead><tbody>'
        + w.l.map(x => '<tr><td>' + String(x.report_date || '').split('-').reverse().join('-') + '</td><td>' + esc(title(x.grp)) + '</td><td>' + esc((MODE[x.mode] || [x.mode])[0]) + '</td><td><span class="tag ' + (x.status === 'sent' ? 't-g' : 't-r') + '">' + esc(ST[x.status] || x.status) + '</span></td><td class="n">' + (x.n || 0) + '</td><td class="n">' + money(x.value) + '</td><td>' + when(x.sent_at) + '</td><td>' + esc(x.detail || '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="hint">Nothing sent yet.</div>') + '</div>';
  }
  function weeklyClick(a, v) {
    const w = D.w, P = '/rest/v1/mail_small_people';
    if (a === 'wmode') { if (v === w.s.mode) return;
      if (v === 'live' && !confirm('Switch the weekly email to Live?\n\nFrom next Friday 10.00 a.m. it goes to:\n' + w.g.filter(g => g.active).map(g => g.title + ': ' + w.p.filter(x => x.grp === g.grp).map(x => x.email).join(', ')).join('\n'))) return;
      return run(async () => { await api('/rest/v1/mail_small_settings?id=eq.1', {method: 'PATCH', body: {mode: v}}); say('Weekly email is now: ' + MODE[v][0] + '.'); }); }
    if (a === 'wdel') { const i = v.indexOf('|'), g = v.slice(0, i), e = v.slice(i + 1); if (!confirm('Remove ' + e + ' from ' + w.g.find(x => x.grp === g).title + '?')) return;
      return run(async () => { await api(P + '?grp=eq.' + g + '&email=eq.' + encodeURIComponent(e), {method: 'DELETE'}); say('Removed ' + e + '.'); }); }
    if (a === 'wadd') { const r = parse($('mlW').value), g = $('mlWg').value, k = $('mlWk').value; if (r.bad.length || !r.ok.length) { alert('Type a correct email address.'); return; }
      return run(async () => { for (const p of r.ok) { await api(P + '?grp=eq.' + g + '&email=eq.' + encodeURIComponent(p.email), {method: 'DELETE'}); await api(P, {method: 'POST', body: {grp: g, email: p.email, kind: k}}); } say('Saved: ' + r.ok.map(p => p.email).join(', ')); }); }
    if (a === 'wtest') return run(async () => { const r = await api('/functions/v1/smallbal-mail', {method: 'POST', body: {run: 'test'}}); say('Test to ' + w.s.test_address + ': ' + r.results.map(x => w.g.find(g => g.grp === x.grp).title + ' ' + x.status).join(', ') + '.'); });
  }
  // "Name <a@b>; c@d" -> [{name, email}]; anything that is not an address is given back as bad
  function parse(t) {
    const ok = [], bad = [];
    t.replace(/("[^"]*"|[^;\n"])+/g, m => { m = m.trim(); if (!m) return ''; const a = m.match(/^(.*?)<([^<>]+)>$/);
      (a ? [[a[1], a[2]]] : m.split(/[,\s]+/).filter(Boolean).every(x => /@/.test(x)) ? m.split(/[,\s]+/).filter(Boolean).map(x => ['', x]) : [['', m]]).forEach(p => { const e = p[1].trim().toLowerCase();
        /^[^@\s;,<>]+@[^@\s;,<>]+\.[^@\s;,<>]+$/.test(e) ? ok.push({name: p[0].replace(/"/g, '').trim(), email: e}) : bad.push(m); }); return ''; });
    return {ok, bad};
  }
  const put = (email, name, o) => api('/rest/v1/rpc/mail_contact_put', {method: 'POST', body: {p_email: email, p_name: name, p_ops: o}});
  const opsOf = email => { const r = {}; D.o.filter(x => x.email === email).forEach(x => { r[x.op] = x.kind; }); return r; };
  async function run(fn) {
    if (busy) return; busy = true;
    try { await fn(); } catch (e) { say(e.message, true); }
    try { await load(); } catch (e) { say(e.message, true); }
    busy = false; if (mod === 'mail' && page === 'items') paint();
  }
  function click(e) {
    const b = e.target.closest('[data-ml]'); if (!b || busy) return; const a = b.dataset.ml, v = b.dataset.v; if (a[0] === 'w') { e.preventDefault(); return weeklyClick(a, v); }
    if (a === 'mode') { if (v === (set('*').mode || 'off')) return;
      if (v === 'live' && !confirm('Switch to Live?\n\nFrom the next morning upload the emails go to:\n' + OPS.filter(o => set(o[0]).active).map(o => o[1] + ': ' + people(o[0], 'to').length + ' To, ' + people(o[0], 'cc').length + ' CC').join('\n'))) return;
      return run(async () => { await api('/rest/v1/c40_mail35_settings?op=eq.*', {method: 'PATCH', body: {mode: v}}); say('Sending is now: ' + MODE[v][0] + '. ' + MODE[v][1] + '.'); }); }
    if (a === 'del') { const p = D.c[+v]; if (!confirm('Remove ' + (p.name || p.email) + ' from the list?')) return;
      return run(async () => { await api('/rest/v1/mail_contacts?email=eq.' + encodeURIComponent(p.email), {method: 'DELETE'}); say('Removed ' + p.email + '.'); }); }
    if (a === 'add') { const t = $('mlNew').value, r = parse(t), o = {}; OPS.forEach((x, i) => { const k = $('mlN' + i).value; if (k) o[x[0]] = k; });
      if (r.bad.length || !r.ok.length) { alert(r.bad.length ? 'Not a correct email address:\n' + r.bad.join('\n') : 'Type an email address first.'); return; }
      if (!Object.keys(o).length && !confirm('No operation is chosen (To / CC). Add to the list only?')) return;
      return run(async () => { for (const p of r.ok) await put(p.email, p.name, Object.assign(opsOf(p.email), o)); say('Saved: ' + r.ok.map(p => p.email).join(', ')); }); }
  }
  function change(e) {
    const t = e.target, p = t.dataset.mi != null && D.c[+t.dataset.mi];
    if (t.dataset.won) return run(() => api('/rest/v1/mail_small_groups?grp=eq.' + t.dataset.won, {method: 'PATCH', body: {active: t.checked}}));
    if (t.dataset.opon) return run(async () => { await api('/rest/v1/c40_mail35_settings?op=eq.' + encodeURIComponent(t.dataset.opon), {method: 'PATCH', body: {active: t.checked}}); });
    if (p && t.dataset.op) { const o = opsOf(p.email); o[t.dataset.op] = t.value; return run(() => put(p.email, '', o)); }
    if (p && t.dataset.f === 'name') return run(() => put(p.email, t.value, opsOf(p.email)));
  }
  async function show() {
    $('page').innerHTML = '<div class="hint">Loading...</div>';
    try { await load(); } catch (e) { $('page').innerHTML = '<div class="card err">Could not load the addresses: ' + esc(e.message) + '</div>'; return; }
    if (mod === 'mail' && page === 'items') paint();
  }
  const card = m => '<div class="card mcard" data-mod="mail" data-go="items"><b>' + esc(m.name) + '</b> <span class="badge b-live">Admin</span><div class="hint">' + esc(m.sub) + '</div></div>';
  window.MODULE_PAGES = window.MODULE_PAGES || {};
  MODULE_PAGES.mail = {items: show, dash: show, report: show, card};
})();
