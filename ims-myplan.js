// Iceman IMS v8.9 (2026-12-16, Oshan) - My Daily Plan: Daily Plan, Discuss with Director, New RTN Cheques, Emails to Send (v12.0), CBL Orders (v14.7), One View (v17.0) (myplan.html).
// The menu shows for one login only (MY_PLAN_USER). The real lock is in the database (Supabase/70, my_is_owner): any other
// login, admin included, gets no rows even when it opens myplan.html by its address.
(function () {
  const VIEW = {items: 'plan', dash: 'director', report: 'rtn', emails: 'emails', group: 'group', one: 'one'};
  function page_(v) {
    const f = document.getElementById('mpframe');
    if (f && f.contentWindow && f.contentWindow.showView) { f.contentWindow.showView(v); return; }   // the other tab of the same page: no reload
    $('page').innerHTML = '<iframe id="mpframe" src="myplan.html?v=' + Date.now() + '#' + VIEW[v] + '" title="My Daily Plan" allow="clipboard-write" style="width:100%;height:calc(100vh - 130px);min-height:520px;border:1px solid var(--line);border-radius:12px;background:#fff"></iframe>';
  }
  // a tab clicked inside the page: the left menu and the top tabs follow
  window.IMS_MYPLAN = v => { if (mod !== 'myplan' || page === v) return; page = v; paintMods(true); document.querySelectorAll('#tabs [data-page]').forEach(b => b.classList.toggle('on', b.dataset.page === v)); };
  window.IMS_REFRESH = () => refresh();
  const card = m => '<div class="card mcard" data-mod="myplan" data-go="items"><b>' + esc(m.name) + '</b> <span class="badge b-live">Private</span><div class="hint">' + esc(m.sub) + '</div></div>';
  window.MODULE_PAGES = window.MODULE_PAGES || {};
  MODULE_PAGES.myplan = {items: () => page_('items'), dash: () => page_('dash'), report: () => page_('report'), emails: () => page_('emails'), group: () => page_('group'), one: () => page_(window.ONE_OFF ? 'items' : 'one'), card};
})();