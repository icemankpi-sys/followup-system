// Iceman IMS v13.9 (2026-12-26, Oshan): Marketing > Creative Studio (module 'creative', admin only; Supabase/104, Edge Function creative-studio).
// 1 idea -> 2 size -> 3 Claude as Visual Director (colours, scene, prompt) -> 4 GPT Image makes the photo -> 5 Sinhala text + logo are laid over it here.
// v14.0 (2026-12-26, Oshan): brand colours from the logo (navy #2A1A6D, green #009440), the same frame on every post, Sinhala display fonts (Google Fonts, open licence).
// v14.1 (2026-12-26, Oshan): On/Off parts: Tube Ice logo in place of the Iceman logo, Daddy Cool above it, contact footer at the very bottom in place of the white bar.
// v14.2 (2026-12-26, Oshan): Tube Ice logo size; the last size set (logo and Daddy Cool) is the default of the next pictures, kept in this browser (csSizes).
// v14.3 (2026-12-26, Oshan): Auto font colours: the photo behind the text is measured, then white or navy letters, a brand accent and the shade are chosen for it (no AI call).
// v14.4 (2026-12-26, Oshan): 6. Video is in ims-csvideo.js; paintOn() can draw one part alone and in another size for it, putPhoto() runs a plain wall on above and below a photo that is too wide.
// No key and no idea text is kept in this file. A picture costs money, so each one starts only with its own click.
(function () {
  const SIZES = {'4:5': ['Feed post', 1080, 1350], '1:1': ['Square', 1080, 1080], '9:16': ['Story / Reel', 1080, 1920], '16:9': ['Wide / Cover', 1920, 1080]};
  const QUAL = {low: 'Draft (cheapest)', medium: 'Good', high: 'Best (slowest)'};
  const EX = ['Kandy cafe එකකට tube ice delivery ගැන post එකක්', 'Weekend party එකකට ice order කරන්න කියලා මතක් කරන picture එකක්', 'රස්නේ දවසකට iced coffee එකක් එක්ක tube ice'];
  // size factor (the fonts are drawn at different heights), weight, font of the small lines, note
  const FONTS = {'Gemunu Libre': [1.34, 800, 'Yaldevi', 'Iceman (bold, like the logo)'], 'Yaldevi': [1.08, 700, 'Yaldevi', 'Modern'], 'Stick No Bills': [1.24, 800, 'Yaldevi', 'Poster'], 'Noto Sans Sinhala': [.92, 900, 'Noto Sans Sinhala', 'Heavy'], 'Abhaya Libre': [1.24, 800, 'Abhaya Libre', 'Classic'], 'Nirmala UI': [1, 700, 'Nirmala UI', 'Plain']};
  const SUBK = {'Yaldevi': 1.1, 'Noto Sans Sinhala': .94, 'Abhaya Libre': 1.2, 'Nirmala UI': 1};
  let S = {idea: '', theme: 'navy', size: '4:5', q: 'medium', job: null, imgs: [], cur: null, L: null, busy: '', err: ''}, ST = null, HIST = [], URLS = {}, pic = null, seq = 0, saveT = 0;
  const logo = new Image(); logo.onload = () => draw(); logo.src = 'iceman-logo.png';
  const art = src => { const i = new Image(); i.onload = () => draw(); i.src = src; return i; }, tubeLogo = art('tube-ice-logo.svg'), daddy = art('daddy-cool.svg');
  const FOOT = ['ICEMAN COLD CHAIN SERVICES (PVT) LTD   |   ICEMAN DISTRIBUTORS (PVT) LTD', 'No. 60/2, Aniyakanda Estate, Aniyakanda, Nagoda, Kandana.', 'Tel : +94 11 2059224   |   E-mail : distributors@icemanlk.com   |   www.icemanlk.com'];
  const DEF = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem('csSizes')) || {}; } catch (e) {} const ok = v => v >= 60 && v <= 160 ? +v : 100; return {ts: ok(d.ts), ms: ok(d.ms)}; })(), size = (L, k) => (L[k] || DEF[k]) / 100;
  const fn = body => api('/functions/v1/creative-studio', {method: 'POST', body});
  const on = () => mod === 'creative' && ['items', 'dash', 'report'].includes(page);
  const usd = v => v == null ? '' : 'US$ ' + Number(v).toFixed(3);
  const hex = h => /^#[0-9a-f]{6}$/i.test(h || '') ? h : '#888888';
  const stale = i => i.status === 'working' && Date.now() - new Date(i.created_at) > 8 * 60000;
  const IMG = 'id,job_id,created_at,prompt,quality,status,path,error,cost';

  async function blobUrl(path) {   // private bucket: read with the user's own sign-in
    if (URLS[path]) return URLS[path];
    const p = '/storage/v1/object/authenticated/creative/' + path; let r = await raw(p);
    if ((r.status === 401 || r.status === 400) && await refresh()) r = await raw(p);
    if (!r.ok) throw new Error('The picture could not be opened.');
    return URLS[path] = URL.createObjectURL(await r.blob());
  }
  function fontCss() { if ($('csFonts')) return; const l = document.createElement('link'); l.id = 'csFonts'; l.rel = 'stylesheet'; l.onload = () => draw(); l.href = 'https://fonts.googleapis.com/css2?family=Abhaya+Libre:wght@400;800&family=Gemunu+Libre:wght@800&family=Noto+Sans+Sinhala:wght@400;900&family=Stick+No+Bills:wght@800&family=Yaldevi:wght@400;600;700&display=swap'; document.head.appendChild(l); }
  const fnt = L => FONTS[L.font] ? L.font : 'Gemunu Libre';
  function fontsReady(L) { const f = fnt(L), s = FONTS[f][2], x = 'aකි ' + L.kick + L.head + L.sub + L.cta; return Promise.all([[FONTS[f][1], f], [400, s], [600, s], [700, s]].map(q => document.fonts.load(q[0] + ' 40px "' + q[1] + '"', x).catch(() => 0))); }
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('The picture could not be opened.')); i.src = src; });

  async function show() {
    const my = ++seq; fontCss(); $('page').innerHTML = '<div class="hint">Loading...</div>';
    try {
      const [s, h] = await Promise.all([fn({action: 'status'}).catch(e => ({fail: e.message})), api('/rest/v1/cs_jobs?select=id,created_at,by_name,idea,size,plan,layout,plan_cost,cs_images(' + IMG + ')&order=created_at.desc&limit=24')]);
      if (my !== seq || !on()) return; ST = s; HIST = h || [];
    } catch (e) { if (my === seq && on()) $('page').innerHTML = '<div class="card err">Could not load the Creative Studio: ' + esc(e.message) + '</div>'; return; }
    paint(); if (S.imgs.some(i => i.status === 'working')) poll();
  }
  const baseLayout = p => { let head = String(p.headline || ''); const w = String(p.accent_word || '').trim(); if (w && head.includes(w)) head = head.replace(w, '*' + w + '*');
    return {on: true, auto: true, ink: '#ffffff', kick: p.kicker || '', head, sub: p.sub || '', cta: p.cta || '', pos: p.theme && p.theme !== 'free' ? 'l' : {left: 'l', center: 'c', right: 'r'}[p.text_side] || 'l', hs: 100, shade: p.theme && p.theme !== 'free' ? 60 : 30, font: 'Gemunu Libre', bar: true, tube: true, man: true, ts: DEF.ts, ms: DEF.ms, foot: true, accent: hex((p.colours[3] || {}).hex)}; };

  function paint() {
    if (!on()) return; const j = S.job, p = j && j.plan, L = S.L, b = !!S.busy, dis = b ? ' disabled' : '';
    const step = (n, t, x) => '<h3>' + n + '. ' + t + (x ? ' <span class="hint">' + x + '</span>' : '') + '</h3>';
    $('page').innerHTML = '<style>#csBox{display:grid;grid-template-columns:minmax(300px,1fr) minmax(300px,1fr);gap:12px;align-items:start}@media(max-width:900px){#csBox{grid-template-columns:1fr}}#csBox .card{margin-bottom:12px}#csBox textarea,#csBox input[type=text]{width:100%;box-sizing:border-box}#csBox label{display:block;font-size:12px;margin:8px 0 3px}#csSz{display:flex;gap:8px;flex-wrap:wrap}#csSz button{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:86px}#csSz i{display:block;border:2px solid currentColor;border-radius:3px}#csTh{display:flex;gap:8px;flex-wrap:wrap}#csTh button{display:flex;flex-direction:column;align-items:center;min-width:104px}#csTh i{display:block;width:78px;height:40px;border-radius:5px;margin-bottom:4px;border:1px solid #fff6}#csSw{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}#csSw span{font-size:11px;width:86px}#csSw i{display:block;height:34px;border-radius:6px;border:1px solid var(--line2);margin-bottom:3px}#csCv{display:block;max-width:100%;max-height:74vh;margin:auto;border-radius:8px}#csHi{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}#csHi button{padding:0;border:1px solid var(--line2);border-radius:8px;background:var(--surface);color:inherit;cursor:pointer;overflow:hidden;text-align:left;font:inherit}#csHi .th{height:130px;background:var(--line) center/cover;display:flex;align-items:center;justify-content:center;font-size:12px}#csHi small{display:block;padding:5px 7px}.csT{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}</style>'
      + '<h2 class="pt">Creative Studio <span class="hint">Idea → Claude Visual Director → GPT Image → text and logo</span></h2>'
      + (ST && ST.fail ? '<div class="card err">' + esc(ST.fail) + '</div>' : ST && !ST.key ? '<div class="card err" style="margin-bottom:12px"><b>OpenRouter key is not set yet.</b> Supabase &gt; Edge Functions &gt; Secrets &gt; name <b>OPENROUTER_API_KEY</b>. Do not type the key on this page or in a chat.</div>' : '')
      + '<div id="csBox"><div><div class="card">' + step(1, 'Idea', 'මේ image එක මොකටද?')
      + '<textarea id="csIdea" rows="4" maxlength="1500" aria-label="Idea" placeholder="උදා: ' + esc(EX[0]) + '">' + esc(S.idea) + '</textarea><div class="csT">' + EX.map((x, i) => '<button class="btn q" data-cs="ex" data-v="' + i + '">' + esc(x) + '</button>').join('') + '</div><div class="hint">මේ text එක OpenRouter එකට යනවා. විකුණුම් figures, customer names හෝ phone numbers ලියන්න එපා.</div></div>'
      + '<div class="card">' + step(2, 'Image size') + '<div id="csSz">' + Object.keys(SIZES).map(k => { const z = SIZES[k], m = 34 / Math.max(z[1], z[2]); return '<button class="btn' + (k === S.size ? ' p' : '') + '" data-cs="size" data-v="' + k + '" aria-pressed="' + (k === S.size) + '"><i style="width:' + Math.round(z[1] * m) + 'px;height:' + Math.round(z[2] * m) + 'px"></i>' + z[0] + '<small>' + k + '</small></button>'; }).join('') + '</div>'
      + '<label style="margin-top:12px">Brand colours (Iceman logo එකේ පාට)</label><div id="csTh">' + Object.entries(Object.assign({}, (ST && ST.themes) || {}, {free: {name: 'Free', use: 'Director තෝරනවා'}})).map(([k, v]) => '<button class="btn' + (k === S.theme ? ' p' : '') + '" data-cs="theme" data-v="' + k + '" aria-pressed="' + (k === S.theme) + '"><i style="background:' + (v.top ? 'linear-gradient(' + hex(v.top) + ',' + hex(v.glow) + ' 62%,' + hex(v.bottom) + ')' : 'conic-gradient(#e85,#58b,#4d8,#a5d,#e85)') + '"></i>' + esc(v.name) + '<small>' + esc(v.use) + '</small></button>').join('') + '</div>'
      + '<div class="row2" style="margin-top:12px"><button class="btn p" data-cs="plan"' + dis + '>' + (S.busy === 'plan' ? 'Visual Director වැඩ කරනවා...' : p ? 'අලුත් plan එකක් හදන්න' : 'Visual Director ට යවන්න') + '</button></div></div>'
      + (p ? '<div class="card">' + step(3, 'Visual Director', esc(p.title) + ' · ' + esc(p.reader)) + '<div>' + esc(p.concept_si) + '</div><div style="margin-top:6px">' + esc(p.scene_si) + '</div><div id="csSw">' + p.colours.slice(0, 5).map(c => '<span><i style="background:' + hex(c.hex) + '"></i><b>' + esc(c.name) + '</b><br>' + esc(c.use) + '<br>' + hex(c.hex) + '</span>').join('') + '</div>'
        + (p.notes_si ? '<div class="hint"><b>බලන්න:</b> ' + esc(p.notes_si) + '</div>' : '') + '<label for="csPr">Image prompt (වෙනස් කරන්න පුළුවන්)</label><textarea id="csPr" rows="8" maxlength="4000">' + esc(S.prompt) + '</textarea>'
        + '<div class="row2"><select id="csQ" aria-label="Quality">' + Object.keys(QUAL).map(q => '<option value="' + q + '"' + (q === S.q ? ' selected' : '') + '>' + QUAL[q] + '</option>').join('') + '</select><button class="btn p" data-cs="image"' + dis + '>' + (S.busy === 'image' ? 'Photo එක හැදෙනවා...' : S.imgs.length ? 'තව photo එකක් හදන්න' : 'Photo එක හදන්න') + '</button>' + (ST && ST.day_images ? '<span class="hint">අද ' + ST.images + ' / ' + ST.day_images + '</span>' : '') + '</div></div>' : '')
      + '</div><div>' + (S.err ? '<div class="card err" role="alert">' + esc(S.err) + '</div>' : '')
      + '<div class="card">' + step(4, 'Photo', j ? SIZES[j.size][0] + ' ' + SIZES[j.size][1] + ' x ' + SIZES[j.size][2] : '') + '<div role="status" class="hint" id="csMsg">' + (S.busy === 'image' ? 'විනාඩි 1 සිට 3 දක්වා යන්න පුළුවන්. Page එක වැහුවත් photo එක පහළ list එකට එනවා.' : S.cur ? '' : 'Photo එක මෙතන පෙන්නනවා.') + '</div>'
      + (S.cur ? '<canvas id="csCv" role="img" aria-label="Picture"></canvas>' : '') + (S.imgs.length > 1 ? '<div class="csT">' + S.imgs.map((i, n) => '<button class="btn q' + (S.cur && S.cur.id === i.id ? ' p' : '') + '" data-cs="pick" data-v="' + i.id + '"' + (i.status === 'done' ? '' : ' disabled') + '>' + (n + 1) + (i.status === 'done' ? '' : i.status === 'error' || stale(i) ? ' ✖' : ' …') + '</button>').join('') + '</div>' : '')
      + (S.cur ? '<div class="row2"><button class="btn p" data-cs="png">⬇ PNG</button><button class="btn" data-cs="clean">⬇ Photo only</button><span class="hint">' + usd(S.cur.cost) + '</span></div>' : '') + '</div>'
      + (S.cur && L ? '<div class="card">' + step(5, 'Text and logo') + '<label><input type="checkbox" id="lOn"' + (L.on ? ' checked' : '') + '> Text සහ logo පෙන්නන්න</label><label><input type="checkbox" id="lT"' + (L.tube !== false ? ' checked' : '') + '> Tube Ice logo (Off = Iceman logo)</label><label><input type="checkbox" id="lM"' + (L.man !== false ? ' checked' : '') + '> Daddy Cool (logo එකට උඩින්)</label><label><input type="checkbox" id="lW"' + (L.foot !== false ? ' checked' : '') + '> Contact footer (යටින්ම, සුදු තීරුව වෙනුවට)</label><label><input type="checkbox" id="lB"' + (L.bar !== false ? ' checked' : '') + (L.foot !== false ? ' disabled' : '') + '> සුදු තීරුව (Contact footer එක Off නම් විතරයි)</label><label for="lF">Font</label><select id="lF">' + Object.keys(FONTS).map(f => '<option value="' + f + '"' + (f === fnt(L) ? ' selected' : '') + '>' + f + ' · ' + FONTS[f][3] + '</option>').join('') + '</select><label for="lK">Small line</label><input type="text" id="lK" maxlength="60" value="' + esc(L.kick) + '"><label for="lH">Headline (*වචනය* = පාට කරන වචනය)</label><textarea id="lH" rows="2" maxlength="160">' + esc(L.head) + '</textarea><label for="lS">Supporting line</label><textarea id="lS" rows="2" maxlength="200">' + esc(L.sub) + '</textarea><label for="lC">Button</label><input type="text" id="lC" maxlength="40" value="' + esc(L.cta) + '">'
        + '<label><input type="checkbox" id="lX"' + (L.auto !== false ? ' checked' : '') + '> Auto font colours (photo එකට අනුව) <span class="hint" id="nX"></span></label><div class="row2"><label>Position <select id="lP">' + [['l', 'Left'], ['c', 'Center'], ['r', 'Right']].map(x => '<option value="' + x[0] + '"' + (x[0] === L.pos ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label><label>Text <input type="color" id="lI" value="' + hex(L.ink || '#ffffff') + '"></label><label>Accent <input type="color" id="lA" value="' + hex(L.accent) + '"></label><label>Headline size <input type="range" id="lZ" min="55" max="140" value="' + L.hs + '"></label><label>Tube Ice logo size <b id="nQ">' + (L.ts || DEF.ts) + '%</b> <input type="range" id="lQ" min="60" max="160" step="5" value="' + (L.ts || DEF.ts) + '"' + (L.tube !== false ? '' : ' disabled') + '></label><label>Daddy Cool size <b id="nG">' + (L.ms || DEF.ms) + '%</b> <input type="range" id="lG" min="60" max="160" step="5" value="' + (L.ms || DEF.ms) + '"></label><label>Shade <input type="range" id="lD" min="0" max="90" value="' + L.shade + '"></label></div>'
        + '<div class="hint"><b>Post කරන්න කලින්:</b> ice එකේ මැද හිල, අත් සහ මුහුණු, සිංහල අකුරු බලන්න. Photo එක AI එකකින් හැදුව එකක්, ඇත්ත plant එක හෝ customer කෙනෙක් කියලා පෙන්නන්න එපා. Director අනුමැතිය ගන්න.</div></div>' : '')
      + (S.cur && L ? '<div class="card" id="csVid"></div>' : '') + '</div></div><div class="card"><h3>Last pictures</h3>' + (HIST.length ? '<div id="csHi">' + HIST.map(h => { const d = (h.cs_images || []).filter(i => i.status === 'done').sort((a, b) => a.created_at < b.created_at ? 1 : -1)[0]; return '<button data-cs="open" data-v="' + h.id + '"><div class="th"' + (d ? ' data-th="' + d.path + '"' : '') + '>' + (d ? '' : 'Plan only') + '</div><small><b>' + esc((h.plan || {}).title || '') + '</b><br>' + new Date(h.created_at).toLocaleDateString('en-GB') + ' · ' + h.size + '</small></button>'; }).join('') + '</div>' : '<div class="hint">තාම pictures නෑ.</div>') + '</div>';
    const x = $('page'); x.querySelector('#csBox').onclick = click; const hi = $('csHi'); if (hi) hi.onclick = click;
    $('csIdea').oninput = e => { S.idea = e.target.value; }; if ($('csPr')) $('csPr').oninput = e => { S.prompt = e.target.value; }; if ($('csQ')) $('csQ').onchange = e => { S.q = e.target.value; };
    const map = {lK: 'kick', lH: 'head', lS: 'sub', lC: 'cta', lP: 'pos', lA: 'accent', lI: 'ink', lX: 'auto', lZ: 'hs', lD: 'shade', lOn: 'on', lB: 'bar', lT: 'tube', lM: 'man', lW: 'foot', lQ: 'ts', lG: 'ms', lF: 'font'};
    Object.keys(map).forEach(i => { const e = $(i); if (e) e.oninput = () => { S.L[map[i]] = e.type === 'checkbox' ? e.checked : e.type === 'range' ? +e.value : e.value; if (i === 'lX' && !e.checked && paintOn.C) Object.assign(S.L, paintOn.C); if (i === 'lW' && $('lB')) $('lB').disabled = e.checked; if (i === 'lT' && $('lQ')) $('lQ').disabled = !e.checked; if (i === 'lQ' || i === 'lG') { DEF[map[i]] = +e.value; $(i.replace('l', 'n')).textContent = e.value + '%'; try { localStorage.setItem('csSizes', JSON.stringify(DEF)); } catch (x) {} } draw(); saveL(); }; });
    x.querySelectorAll('[data-th]').forEach(e => blobUrl(e.dataset.th).then(u => { e.style.backgroundImage = 'url(' + u + ')'; }).catch(() => { e.textContent = 'Not found'; }));
    draw(); if (window.CSVideo) CSVideo.mount();
  }
  function saveL() { clearTimeout(saveT); const id = S.job.id, l = Object.assign({}, S.L); const h = HIST.find(x => x.id === id); if (h) h.layout = l; saveT = setTimeout(() => api('/rest/v1/cs_jobs?id=eq.' + id, {method: 'PATCH', body: {layout: l}}).catch(() => { if ($('csMsg')) $('csMsg').textContent = 'Text changes were not saved.'; }), 900); }

  // --- font colours from the photo: contrast as in WCAG (4.5 for small lines, 3.6 for the headline), measured on the worst 5 percent of the photo behind each line
  const LIGHT = [244, 248, 255], NAVY = '#1b1250', ONDARK = ['#6be38f', '#a6f5c0', '#8ccbff', '#d3f4ff'], ONLIGHT = ['#007a36', '#1f4fa3', '#00663a'];
  const rgbOf = h => hex(h).slice(1).match(/\w\w/g).map(v => parseInt(v, 16)), LIN = Array.from({length: 256}, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
  const lum = c => .2126 * LIN[Math.round(c[0])] + .7152 * LIN[Math.round(c[1])] + .0722 * LIN[Math.round(c[2])], cr = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  const lab = c => { const [r, g, b] = c.map(v => LIN[Math.round(v)]), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, X = f((.4124 * r + .3576 * g + .1805 * b) / .9505), Y = f(.2126 * r + .7152 * g + .0722 * b), Z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; }, far = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  const darkOf = h => { let c = /^#[0-9a-f]{6}$/i.test(h || '') ? rgbOf(h) : rgbOf(NAVY); for (let i = 0; i < 20 && lum(c) > .09; i++) c = c.map(v => v * .9); return c.map(Math.round); };
  function autoCol(rows, W, H, dark, brand, own) {
    const w = 180, h = Math.round(w * H / W), f = w / W, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently: true}); putPhoto(x, w, h);
    const d = x.getImageData(0, 0, w, h).data, px = rows.map(r => { const o = [], x0 = Math.max(0, Math.floor(r.x * f)), x1 = Math.min(w, Math.ceil((r.x + r.w) * f)), y0 = Math.max(0, Math.floor(r.y * f)), y1 = Math.min(h, Math.ceil((r.y + r.h) * f)); for (let Y = y0; Y < y1; Y++) for (let Q = x0; Q < x1; Q++) { const i = (Y * w + Q) * 4; o.push([d[i], d[i + 1], d[i + 2]]); } return o; });
    const worst = (P, a, s, ink) => { const l = P.map(p => cr(lum([0, 1, 2].map(i => p[i] * (1 - a) + s[i] * a)), ink)).sort((m, n) => m - n); return l.length ? l[Math.floor(l.length * .05)] : 21; };
    const need = (ink, s, min) => { const l = lum(rgbOf(ink)); for (let a = min; a < .86; a += .05) if (rows.every((r, i) => worst(px[i], a, s, l) >= (r.big ? 3.6 : 4.5))) return Math.round(a * 100); return 90; };
    // navy letters only when most of the photo behind the text is light; one light thing (an apron, a glass) just gets more shade
    const all = px.flat().map(lum).sort((m, q) => m - q), mid = all[all.length >> 1] || 0;
    const white = need('#ffffff', dark, brand ? .35 : .15), navy = need(NAVY, LIGHT, .15), light = mid > .3 && white > 45 && navy < white - 10, ink = light ? NAVY : '#ffffff', shade = light ? navy : white, s = light ? LIGHT : dark, a = shade / 100;
    const A = rows.map((r, i) => r.acc ? i : -1).filter(i => i >= 0), P = (A.length ? A : rows.map((r, i) => i)).flatMap(i => px[i]), n = P.length || 1, bg = [0, 1, 2].map(i => P.reduce((t, p) => t + p[i], 0) / n * (1 - a) + s[i] * a);
    // the picture's own accent stays when it can be read and looks different from the other letters and from the photo
    const list = (light ? ONLIGHT : [hex(own)].concat(ONDARK)).map(v => { const q = rgbOf(v); return {v, c: worst(P, a, s, lum(q)), d: Math.min(far(q, rgbOf(ink)), far(q, bg))}; }), good = list.filter(q => q.c >= 3.2), first = good.find(q => q.d >= 30), best = first || good.sort((p, q) => q.d - p.d)[0] || list.sort((p, q) => q.c - p.c)[0];
    return {ink, accent: best.v, shade};
  }
  const NUL = document.createElement('canvas').getContext('2d'), dim = i => [i.videoWidth || i.naturalWidth || i.width, i.videoHeight || i.naturalHeight || i.height];
  // fills the canvas with the photo (or a video frame); a photo much wider than the canvas keeps its width and its wall and table run on above and below it
  function putPhoto(x, W, H, im) {
    im = im || pic; const [w, h] = dim(im); if (w / h <= W / H * 1.26) { const k = Math.max(W / w, H / h); x.drawImage(im, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k); return; }
    const k = Math.max(W / w, .56 * H / h), bw = w * k, bh = h * k, X = (W - bw) / 2, Y = H * .905 - bh, e = document.createElement('canvas'), q = e.getContext('2d'), half = Y + bh / 2; e.width = 12; e.height = 1; q.drawImage(im, 0, 0, w, h * .03, 0, 0, 12, 1); x.drawImage(e, 0, 0, 12, 1, 0, 0, W, half); q.drawImage(im, 0, h * .97, w, h * .03, 0, 0, 12, 1); x.drawImage(e, 0, 0, 12, 1, 0, half, W, H - half);
    const m = document.createElement('canvas'), n = m.getContext('2d'); m.width = Math.ceil(bw); m.height = Math.ceil(bh); n.imageSmoothingQuality = 'high'; n.drawImage(im, 0, 0, bw, bh); n.globalCompositeOperation = 'destination-in'; const g = n.createLinearGradient(0, 0, 0, bh); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.14, '#000'); g.addColorStop(.93, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); n.fillStyle = g; n.fillRect(0, 0, m.width, m.height); x.drawImage(m, X, Y);
  }
  // text and logo over the photo; the photo itself carries no letters
  function paintOn(c, L, o) {
    const part = o && o.part, has = p => !part || part === p, at = {}, z = SIZES[(o && o.size) || S.job.size], W = c.width = z[1], H = c.height = z[2], x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; if (has('photo')) putPhoto(x, W, H);
    if (!L || !L.on) return at;
    const wide = W > H, U = wide ? H : W, M = U * .075, F = fnt(L), FK = FONTS[F], SF = FK[2], sk = SUBK[SF], tail = ',"Nirmala UI","Noto Sans Sinhala","Segoe UI",sans-serif', hf = '"' + F + '"' + tail, ff = '"' + SF + '"' + tail;
    const box = wide ? W * .52 : W - 2 * M, X = L.pos === 'l' ? M : L.pos === 'r' ? W - M : W / 2;
    const wrap = (t, s, wt, fam) => { x.font = wt + ' ' + s + 'px ' + (fam || ff); const r = []; String(t).split('\n').forEach(l => { let c = ''; l.trim().split(/\s+/).forEach(w => { const n = c ? c + ' ' + w : w; if (c && x.measureText(n.replace(/\*/g, '')).width > box) { r.push(c); c = w; } else c = n; }); if (c) r.push(c); }); return r; };
    // the text is laid out twice: first only its places (rows), then it is drawn in the colours that suit the photo there
    const text = (C, rows) => { let y = H > W * 1.5 ? H * .13 : M * 1.05, acc = false; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      const line = (t, s, big, id) => { const p = t.split('*'), tw = x.measureText(p.join('')).width; let q = L.pos === 'l' ? X : L.pos === 'r' ? X - tw : X - tw / 2; p.forEach((v, i) => { if (i) acc = !acc; const w = x.measureText(v).width; if (rows) { if (v.trim()) rows.push({x: q, y: y - s * .85, w, h: s * 1.1, big, acc, id}); } else if (has('t' + id)) { x.fillStyle = acc ? C.accent : C.ink; x.fillText(v, q, y); } q += w; }); };
      if (L.kick) { const s = U * .024 * sk; x.letterSpacing = U * .003 + 'px'; x.font = '600 ' + s + 'px ' + ff; y += s; line(L.kick.toUpperCase().replace(/\*/g, ''), s, false, 0); x.letterSpacing = '0px'; y += U * .018; }
      const wt = FK[1], want = Math.max(2, L.head.trim().split('\n').length); let s = U * .076 * FK[0] * L.hs / 100, R = wrap(L.head, s, wt, hf); while (R.length > want && s > U * .05) { s *= .95; R = wrap(L.head, s, wt, hf); }
      const lh1 = 1.24 / Math.pow(FK[0], .55); R.forEach((t, i) => { y += s * lh1; line(t, s, true, i + 1); }); y += s * .3; acc = false;
      const q = U * .032 * sk; wrap(L.sub.replace(/\*/g, ''), q, 400).forEach(t => { y += q * 1.42; line(t, q, false, 9); }); return y; };
    const rows = [], end = text(null, rows), th = S.job.plan.theme && S.job.plan.theme !== 'free', dark = darkOf(((S.job.plan.colours || [])[0] || {}).hex);
    const C = L.auto !== false ? autoCol(rows, W, H, dark, th, L.accent) : {ink: hex(L.ink || '#ffffff'), accent: hex(L.accent), shade: L.shade}, lite = lum(rgbOf(C.ink)) > .3, a = C.shade / 100, sc = (lite ? dark : LIGHT).join(','); if (!o) paintOn.C = C; at.ids = [...new Set(rows.map(r => r.id))]; at.end = end;
    const ge = Math.max(H * .5, end + H * .26), g = x.createLinearGradient(0, 0, 0, ge), te = Math.min(.9, (end + U * .02) / ge); g.addColorStop(0, 'rgba(' + sc + ',' + a + ')'); g.addColorStop(te, 'rgba(' + sc + ',' + a + ')'); g.addColorStop(te + (1 - te) * .5, 'rgba(' + sc + ',' + a * .45 + ')'); g.addColorStop(1, 'rgba(' + sc + ',0)'); if (has('shade')) { x.fillStyle = g; x.fillRect(0, 0, W, ge); }
    x.shadowColor = lite ? 'rgba(0,8,30,.45)' : 'rgba(255,255,255,.55)'; x.shadowBlur = U * .016; text(C); x.shadowBlur = 0; x.shadowColor = 'transparent';
    // the foot: blue contact footer (or the white bar, or nothing); above it the logo on the right with Daddy Cool over it, the button on the left
    const story = H > W * 1.5, tube = L.tube !== false && tubeLogo.naturalWidth, lg = tube ? tubeLogo : logo, foot = L.foot !== false, bar = !foot && L.bar !== false && !story, gap = U * .022, tz = size(L, 'ts');
    const pill = (mid, h, s) => { if (!L.cta.trim()) return; x.font = '700 ' + s + 'px ' + ff; const tw = x.measureText(L.cta).width; at.cta = {x: M + tw / 2 + s, y: mid}; if (!has('cta')) return; x.beginPath(); x.roundRect(M, mid - h / 2, tw + s * 2, h, h / 2); x.fillStyle = '#009440'; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(L.cta, M + s, mid + h * .04); };
    let base = H - (story ? H * (o ? .16 : .1) : M * .85), right = W - M * .8;
    if (foot) base = footer(has('foot') ? x : NUL, W, H, U, story) - gap;
    if (bar) { const b = U * (tube ? .15 * tz : .118), t0 = H - b, gl = U * .009, bx = has('foot') ? x : NUL; bx.fillStyle = '#fff'; bx.fillRect(0, t0, W, b); bx.fillStyle = '#009440'; bx.fillRect(0, t0, W, gl); bx.fillStyle = '#2a1a6d'; bx.fillRect(0, t0 + gl, W, gl * .45);
      const mid = t0 + gl + (b - gl) / 2, lh = b * (tube ? .82 : .56), lw = lg.naturalWidth ? lh * lg.naturalWidth / lg.naturalHeight : 0; at.logo = {x: right - lw / 2, y: mid}; if (lw && has('logo')) x.drawImage(lg, right - lw, mid - lh / 2, lw, lh); pill(mid, U * .066, U * .034 * sk); base = t0 - gap; man(right - lw / 2, base); return at; }
    const lw = U * (tube ? .285 * tz : .27), lh = lg.naturalWidth ? lw * lg.naturalHeight / lg.naturalWidth : 0; at.logo = {x: right - lw / 2, y: base - lh / 2}; if (lh && has('logo')) sticker(x, lg, right - lw, base - lh, lw, lh, U * .009);
    pill(base - U * .04, U * .074, U * .034 * sk); man(right - lw / 2, base - lh - U * .012); return at;
    function man(cx, bottom) { if (L.man === false || !daddy.naturalWidth) return; const w = U * .2 * size(L, 'ms'), h = w * daddy.naturalHeight / daddy.naturalWidth; const mx = Math.min(cx - w / 2, W - M * .5 - w); at.man = {x: mx + w / 2, y: bottom - h / 2}; if (has('man')) sticker(x, daddy, mx, bottom - h, w, h, U * .0075); }
  }
  // artwork with a white edge around it, as on the printed bag, so it can be read on any photo
  function sticker(x, img, X, Y, w, h, r) {
    const p = Math.ceil(r) + 1, c = document.createElement('canvas'); c.width = Math.ceil(w) + p * 2; c.height = Math.ceil(h) + p * 2; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; g.drawImage(img, p + Math.cos(a) * r, p + Math.sin(a) * r, w, h); }
    if (img === tubeLogo) g.fillRect(p + w * .035, p + h * .07, w * .93, h * .86);   // no photo between the letters
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; g.drawImage(img, p, p, w, h);
    x.save(); x.shadowColor = 'rgba(0,8,30,.35)'; x.shadowBlur = r * 1.6; x.drawImage(c, X - p, Y - p); x.restore();
  }
  // company contact footer: blue with the green curve; returns its top edge. In a story the blue runs on under the phone's own buttons.
  function footer(x, W, H, U, story) {
    const s = Math.min(U * .0295, W * .0232), h = s * 5.1 + (story ? H * .055 : 0), top = H - h, cv = s * .55; x.save();
    const g = x.createRadialGradient(W / 2, H, 0, W / 2, H, W * .6); g.addColorStop(0, '#2f63b0'); g.addColorStop(1, '#24407f'); x.beginPath(); x.moveTo(0, H); x.lineTo(0, top + cv); x.quadraticCurveTo(W / 2, top - cv, W, top + cv); x.lineTo(W, H); x.closePath(); x.fillStyle = g; x.fill();
    x.beginPath(); x.moveTo(0, top + cv); x.quadraticCurveTo(W / 2, top - cv, W, top + cv); x.lineWidth = s * .26; x.strokeStyle = '#009440'; x.stroke();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const line = (t, z, y) => { x.font = '700 ' + z + 'px Arial,"Liberation Sans",sans-serif'; x.fillText(t, W / 2, y, W * .95); };
    line(FOOT[0], s, top + s * 1.75); line(FOOT[1], s * .8, top + s * 3); line(FOOT[2], s * .8, top + s * 4.15); x.restore(); return top - cv * .2;
  }
  function shown() { const L = S.L, C = paintOn.C, e = $('nX'); if (!e || !L || !L.on || !C) return; const m = L.auto !== false; e.textContent = m ? (C.ink === '#ffffff' ? 'සුදු' : 'Navy') + ' අකුරු · shade ' + C.shade + '%' : 'Manual'; ['lI', 'lA', 'lD'].forEach(i => { $(i).disabled = m; }); $('lI').value = C.ink; $('lA').value = C.accent; $('lD').value = C.shade; }
  function draw() { const c = typeof page !== 'undefined' && $('csCv'); if (c && pic && S.job) { paintOn(c, S.L); shown(); if (S.L) { const n = draw.n = (draw.n || 0) + 1; fontsReady(S.L).then(() => { const d = $('csCv'); if (n === draw.n && d && pic && S.job && S.L) { paintOn(d, S.L); shown(); } }); } } }

  async function pickImg(id) { const i = S.imgs.find(x => x.id === id); if (!i || i.status !== 'done') return; const im = await loadImg(await blobUrl(i.path)); if (!S.imgs.includes(i)) return; pic = im; S.cur = i; if (!S.L) S.L = baseLayout(S.job.plan); paint(); }
  async function poll() {   // looks at the row until the picture is ready
    const job = S.job, my = poll.n = (poll.n || 0) + 1; if (!job) return;
    while (my === poll.n && S.job === job && S.imgs.some(i => i.status === 'working' && !stale(i))) {
      await new Promise(r => setTimeout(r, 4000)); let r; try { r = await api('/rest/v1/cs_images?job_id=eq.' + job.id + '&select=' + IMG + '&order=created_at'); } catch (e) { continue; }
      if (my !== poll.n || S.job !== job) return; const was = S.imgs; S.imgs = r; const h = HIST.find(x => x.id === job.id); if (h) h.cs_images = r;
      const now = r.filter(i => i.status !== 'working' && (was.find(w => w.id === i.id) || {}).status === 'working').pop();
      if (now) { S.busy = ''; S.err = now.status === 'error' ? now.error : ''; if (now.status === 'done') { try { await pickImg(now.id); } catch (e) { S.err = e.message; paint(); } } else paint(); }
    }
    if (my === poll.n && S.job === job && S.busy === 'image') { S.busy = ''; S.err = 'The picture did not come in 8 minutes. Try again with a lower quality.'; paint(); }
  }
  function openJob(h) { poll.n = (poll.n || 0) + 1; clearTimeout(saveT); S.job = h; S.idea = h.idea; S.size = h.size; S.theme = h.plan.theme || 'free'; S.prompt = h.plan.prompt; S.L = h.layout || baseLayout(h.plan); if (S.L.auto === undefined) { const b = baseLayout(h.plan); S.L.auto = S.L.accent === b.accent && S.L.shade === b.shade; } S.imgs = (h.cs_images || []).slice().sort((a, b) => a.created_at < b.created_at ? -1 : 1); S.cur = null; pic = null; S.err = ''; S.busy = S.imgs.some(i => i.status === 'working' && !stale(i)) ? 'image' : ''; }
  async function save(L, tag) { if (L) await fontsReady(L); const c = document.createElement('canvas'); paintOn(c, L); c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Iceman ' + String(S.job.plan.title).replace(/[^\w -]/g, '') + ' ' + S.job.size.replace(':', 'x') + tag + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }, 'image/png'); }
  async function click(e) {
    const b = e.target.closest('[data-cs]'); if (!b || b.disabled) return; const a = b.dataset.cs, v = b.dataset.v;
    if (a === 'ex') { S.idea = EX[+v]; return paint(); } if (a === 'size') { S.size = v; return paint(); } if (a === 'theme') { S.theme = v; return paint(); }
    if (a === 'png') return save(S.L, ''); if (a === 'clean') return save(null, ' photo');
    if (a === 'pick') return pickImg(v).catch(x => { S.err = x.message; paint(); });
    if (a === 'open') { if (S.busy === 'plan') return; const h = HIST.find(x => x.id === v); openJob(h); paint(); scrollTo(0, 0); const d = S.imgs.filter(i => i.status === 'done').pop(); if (d) pickImg(d.id).catch(x => { S.err = x.message; paint(); }); if (S.busy) poll(); return; }
    if (S.busy) return;
    if (a === 'plan') { if (S.idea.trim().length < 5) { S.err = 'Idea එක මුලින් ලියන්න.'; return paint(); } S.busy = 'plan'; S.err = ''; paint();
      try { const r = await fn({action: 'plan', idea: S.idea, size: S.size, theme: S.theme}); r.job.cs_images = []; HIST.unshift(r.job); openJob(r.job); } catch (x) { S.busy = ''; S.err = x.message; } return paint(); }
    if (a === 'image') { S.busy = 'image'; S.err = ''; paint();
      try { const r = await fn({action: 'image', job: S.job.id, prompt: S.prompt, quality: S.q}); S.imgs.push(r.image); if (ST) ST.images++; paint(); poll(); } catch (x) { S.busy = ''; S.err = x.message; paint(); } }
  }
  const fam = L => '"' + FONTS[fnt(L)][2] + '","Nirmala UI","Noto Sans Sinhala","Segoe UI",sans-serif';
  window.CStudio = {S, SIZES, paintOn, putPhoto, sticker, footer, darkOf, fontsReady, blobUrl, fn, saveL, fam, subk: L => SUBK[FONTS[fnt(L)][2]], logo, tubeLogo, daddy, status: () => ST};
  const card = m => '<div class="card mcard" data-mod="creative" data-go="items"><b>' + esc(m.name) + '</b> <span class="badge b-live">Admin</span><div class="hint">' + esc(m.sub) + '</div></div>';
  window.MODULE_PAGES = window.MODULE_PAGES || {}; MODULE_PAGES.creative = {items: show, dash: show, report: show, card};
})();
