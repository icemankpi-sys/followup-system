// Iceman IMS v7.0 (2026-12-02, Oshan) - Outstanding = live C40 dashboards (view only).
// The old Outstanding section (customer follow-up from the daily C40 sync, ims-os.js and friends) is removed from the app;
// its data is kept in the database and backed up in the vault (Archive/Outstanding v6 (2026-12-02)).
// Outstanding now opens the Main Dashboard set. Dashboard 1 = All Operation Total (dashboard.html, c40_b2001_summary).
// v8.4 (Supabase/69): access is by operation; the card and the dashboards show only the operations the user may open.
// Loaded before the main script; uses its globals at run time (api, $, esc, money0).
(function () {
  const DASH = [['dashboard.html', 'All Operation Total', 'C40 customer ageing summary, CCS + DIS, by class']];
  let D = 0, TOT = null, TOTAT = 0;
  function page() {
    const d = DASH[D];
    $('page').innerHTML = '<div class="row2" style="justify-content:space-between;align-items:center;margin-bottom:8px"><h2 class="pt" style="margin:0">Outstanding <span class="hint">' + esc(d[1]) + ' · ' + esc(d[2]) + '</span></h2>'
      + '<div class="row2">' + (DASH.length > 1 ? DASH.map((x, i) => '<button class="btn' + (i === D ? ' p' : '') + '" data-c40d="' + i + '">' + esc(x[1]) + '</button>').join('') : '')
      + '<a class="btn" href="' + d[0] + '" target="_blank" rel="noopener" title="Open in a new tab (for the projector)">Open in new tab &#8599;</a></div></div>'
      + '<iframe id="c40frame" src="' + d[0] + '?embed=1&v=' + Date.now() + '" title="' + esc(d[1]) + '" allow="fullscreen" allowfullscreen style="width:100%;height:calc(100vh - 170px);min-height:520px;border:1px solid var(--line);border-radius:12px;background:var(--surface)"></iframe>';
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-c40d]'); if (b) { D = Number(b.dataset.c40d); page(); } });
  // Home card: latest grand total (as the dashboard shows it: CCS + DIS, MCC Colombo left out), read again after 5 minutes (v13.6: not yesterday's figure when the app stays open)
  async function total() {
    try {
      const u = await api('/rest/v1/c40_class_days?src=eq.summary&select=report_date&order=report_date.desc&limit=1');
      if (!u || !u.length) return null;
      const d = u[0].report_date, r = await api('/rest/v1/c40_class_summary?report_date=eq.' + d + '&select=class,total,d31_60,d61_90,d91_120,over120');
      const l = (r || []).filter(x => !/^MCC\b/i.test(x.class)), s = k => l.reduce((a, x) => a + Number(x[k] || 0), 0);
      return {d, t: s('total'), o30: s('d31_60') + s('d61_90') + s('d91_120') + s('over120')};
    } catch (e) { return null; }
  }
  function card(m) {
    if (!TOT || Date.now() - TOTAT > 5 * 60000) { TOTAT = Date.now(); TOT = total(); TOT.then(v => { const el = document.getElementById('c40card'); if (el) el.innerHTML = cardBody(v); }); }
    return '<div class="card mcard" data-mod="' + m.id + '" data-go="items"><b>' + esc(m.name) + '</b> <span class="badge b-live">Live</span><div class="hint">' + esc(m.sub) + '</div><div id="c40card"><div class="hint" style="margin-top:6px">Loading...</div></div></div>';
  }
  function cardBody(v) {
    if (!v) return '<div class="hint" style="margin-top:6px">No C40 upload yet</div>';
    const [y, mo, d] = v.d.split('-');
    return '<div style="font-size:20px;font-weight:700;margin-top:6px">' + money0(v.t) + '</div><div class="hint">As of ' + d + '-' + mo + '-' + y + ' · Over 30 ' + money0(v.o30) + '</div>';
  }
  // the card fills itself after the first paint; re-filling uses the value already read
  const cardNow = m => { const h = card(m); TOT.then(v => { const el = document.getElementById('c40card'); if (el) el.innerHTML = cardBody(v); }); return h; };
  window.MODULE_PAGES = window.MODULE_PAGES || {};
  MODULE_PAGES.receivable = {items: page, dash: page, report: page, card: cardNow};
})();
