// Iceman IMS v14.4 (2026-12-26, Oshan): Creative Studio > 6. Video.
// Motion video: the finished picture moves, line by line, and ends with a logo card. Made in this browser (WebCodecs, H.264 .mp4), free, no upload.
// AI video: the photo itself moves (OpenRouter, paid); the page shows the price on the button and nothing starts without that click. The letters and the logo are always laid over it here.
(function () {
  const C = window.CStudio; if (!C) return; const S = C.S, FPS = 30, END = 2.2;
  const STYLES = {simple: 'Simple (text එක පේළියෙන් පේළිය)', list: 'Checklist (✓ ✓ ?)', clock: 'Clock (වෙලාව දුවනවා)'}, HINT = {list: 'කෑම, Music, Ice', clock: '11:00 - 11:59'};
  let run = 0, Y = null, busy = '', msg = '', vids = [], vjob = null, M = {wish: '', si: '', prompt: '', sec: 6, img: null}, Q = null, pn = 0;
  const call = body => api('/functions/v1/creative-video', {method: 'POST', body});
  const cl = (t, a, d) => Math.max(0, Math.min(1, (t - a) / d)), E = p => 1 - Math.pow(1 - p, 3), B = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
  const tick = () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = () => { m.port1.close(); r(); }; m.port2.postMessage(0); }), mk = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const V = () => S.L.v = Object.assign({size: '9:16', style: 'simple', extra: '', dur: 8, man: true, src: ''}, S.L.v);
  const mine = () => vids.filter(v => S.cur && v.image_id === S.cur.id), usd = v => 'US$ ' + Number(v).toFixed(2);

  // everything that does not change from frame to frame is drawn once
  async function build() {
    const v = V(), L = S.L, z = C.SIZES[v.size], W = z[1], H = z[2], U = Math.min(W, H); await C.fontsReady(L); const layer = part => { const c = mk(W, H); c.at = C.paintOn(c, L, {size: v.size, part}); return c; };
    const o = {v, W, H, U, D: +v.dur, T: +v.dur - END, L, photo: layer('photo'), lay: {}}; const at = o.at = layer('shade').at;
    if (L.on) { ['shade', 'foot', 'logo', 'cta'].concat(L.man !== false ? ['man'] : [], (at.ids || []).map(i => 't' + i)).forEach(p => { o.lay[p] = layer(p); }); }
    const clip = v.src && mine().find(x => x.id === v.src && x.status === 'done'); if (clip) { const e = document.createElement('video'); e.muted = true; e.playsInline = true; e.preload = 'auto'; e.src = await C.blobUrl(clip.path); await new Promise((ok, no) => { e.onloadeddata = ok; e.onerror = () => no(new Error('The AI video could not be opened.')); setTimeout(() => no(new Error('The AI video could not be opened.')), 20000); }); o.clip = e; }
    const st = (img, w) => { const h = w * img.naturalHeight / img.naturalWidth, r = U * .011, p = Math.ceil(r * 3), c = mk(Math.ceil(w + p * 2), Math.ceil(h + p * 2)); C.sticker(c.getContext('2d'), img, p, p, w, h, r); return c; }, tall = H > W * 1.15, lg = L.tube !== false && C.tubeLogo.naturalWidth ? C.tubeLogo : C.logo, man = v.man !== false && C.daddy.naturalWidth;
    o.end = {tall, logo: st(lg, W * (tall ? .7 : man ? .44 : .56)), man: man ? st(C.daddy, tall ? U * .38 : U * .34) : null}; return o;
  }
  const put = (x, c, cx, cy, s, a, rot) => { if (a <= 0 || s <= 0) return; x.save(); x.globalAlpha = Math.min(1, a); x.translate(cx, cy); if (rot) x.rotate(rot); x.scale(s, s); x.drawImage(c, -c.width / 2, -c.height / 2); x.restore(); };
  const around = (x, c, p, s, a, dx) => { if (!c || a <= 0) return; x.save(); x.globalAlpha = Math.min(1, a); x.translate(p.x + (dx || 0), p.y); x.scale(s, s); x.translate(-p.x, -p.y); x.drawImage(c, 0, 0); x.restore(); };
  const beat = (t, t0) => t < t0 ? 1 : 1 + .035 * Math.max(0, Math.sin((t - t0) * 5.2));

  function frame(x, o, t) {
    const {W, H, U, T, lay, at, v} = o, q = T / 5.8; x.globalAlpha = 1; x.fillStyle = '#140c3c'; x.fillRect(0, 0, W, H);
    if (o.clip) C.putPhoto(x, W, H, o.clip); else { const s = 1 + .1 * Math.min(1, t / T), px = W / 2, py = H * .66; x.save(); x.translate(px, py); x.scale(s, s); x.translate(-px, -py); x.drawImage(o.photo, 0, 0); x.restore(); }
    if (lay.shade) { x.globalAlpha = 1; x.drawImage(lay.shade, 0, 0); }
    let n = .1; (at.ids || []).forEach(i => { const p = E(cl(t, n * q, .5)); if (p > 0) { x.globalAlpha = p; x.drawImage(lay['t' + i], (p - 1) * U * .07, 0); x.globalAlpha = 1; } n += i ? .45 : .2; });
    if (lay.foot) x.drawImage(lay.foot, 0, 0);
    if (v.style === 'list' && lay.shade) chips(x, o, t, (n + .1) * q); if (v.style === 'clock' && lay.shade) clock(x, o, t, (n - .1) * q);
    if (at.logo) around(x, lay.logo, at.logo, B(cl(t, 1.9 * q, .5)), cl(t, 1.9 * q, .2)); if (at.man && lay.man) around(x, lay.man, at.man, 1, cl(t, 2.4 * q, .25), (E(cl(t, 2.4 * q, .7)) - 1) * U * .3);
    if (at.cta) around(x, lay.cta, at.cta, B(cl(t, 2.7 * q, .5)) * beat(t, 3.6 * q), cl(t, 2.7 * q, .2));
    if (t > T) card(x, o, t - T);
  }
  const rr = (x, a, b, w, h, r, f) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = f; x.fill(); };
  function chips(x, o, t, t0) {
    const it = (o.v.extra || HINT.list).split(/[,\n]/).map(s => s.trim()).filter(Boolean).slice(0, 4); if (!it.length) return; const {W, U, at} = o, wide = o.H < W * .8, M = U * .075, all = (wide ? W * .52 : W - 2 * M), g = U * .02, h = U * .1, y = at.end + U * .045; let s = U * .042; const f = () => { x.font = '700 ' + s + 'px ' + C.fam(o.L); }; f(); x.textAlign = 'left'; x.textBaseline = 'middle';
    while (s > U * .022 && it.reduce((n, i) => n + x.measureText(i).width + h * .95 + s * .5, 0) + g * (it.length - 1) > all) { s *= .95; f(); }
    let X = M; it.forEach((i, n) => { const last = n === it.length - 1, w = x.measureText(i).width + h * .95 + s * .5, a = t0 + n * .5 + (last ? .25 : 0), p = B(cl(t, a, .4)) * (last ? beat(t, a + .6) : 1); if (p > 0) { x.save(); x.translate(X + w / 2, y + h / 2); x.scale(p, p); x.shadowColor = 'rgba(0,8,30,.35)'; x.shadowBlur = U * .02; rr(x, -w / 2, -h / 2, w, h, h * .3, '#fff'); x.shadowBlur = 0; const cx = -w / 2 + h * .5, r = h * .27; x.beginPath(); x.arc(cx, 0, r, 0, 7); x.fillStyle = last ? '#e8590c' : '#009440'; x.fill();
      x.strokeStyle = x.fillStyle = '#fff'; if (last) { x.font = '800 ' + r * 1.5 + 'px Arial,sans-serif'; x.textAlign = 'center'; x.fillText('?', cx, r * .08); f(); x.textAlign = 'left'; } else { x.lineWidth = r * .26; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(cx - r * .45, 0); x.lineTo(cx - r * .1, r * .36); x.lineTo(cx + r * .48, -r * .36); x.stroke(); }
      x.fillStyle = '#1b1250'; x.fillText(i, -w / 2 + h * .95, s * .06); x.restore(); } X += w + g; });
  }
  function clock(x, o, t, t0) {
    const m = ((o.v.extra || HINT.clock).match(/\d{1,2}[:.]\d{2}/g) || ['11:00', '11:59']).map(s => { const p = s.split(/[:.]/); return p[0] * 60 + +p[1]; }), a = m[0], b = m[1] == null ? a + 59 : m[1] < a ? m[1] + 720 : m[1], {U, at, T} = o, k = cl(t, t0 + .4, Math.max(.8, T - t0 - 1.3)), now = Math.round(a + (b - a) * Math.pow(k, 1.6)), done = k >= 1, p = B(cl(t, t0, .45)) * (done ? beat(t, 0) : 1); if (p <= 0) return;
    const h = U * .15, w = U * .4, X = U * .075 + w / 2, y = at.end + U * .05 + h / 2, hh = Math.floor(now / 60) % 12 || 12, txt = hh + ':' + String(now % 60).padStart(2, '0'); x.save(); x.translate(X, y); x.scale(p, p); x.shadowColor = 'rgba(0,8,30,.45)'; x.shadowBlur = U * .025; rr(x, -w / 2, -h / 2, w, h, h * .22, '#0b0926'); x.shadowBlur = 0; x.lineWidth = U * .004; x.strokeStyle = 'rgba(255,255,255,.35)'; x.stroke();
    x.font = '700 ' + h * .78 + 'px Consolas,"Courier New",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = done ? '#ff7a3d' : '#d3f4ff'; x.fillText(txt, 0, h * .04); x.restore();
  }
  function card(x, o, t) {   // the last seconds: logo, Daddy Cool, how to order
    const {W, H, U, end: e, L} = o, p = E(cl(t, 0, .45)), P = (S.job.plan.colours || []).map(c => c.hex), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgb(' + C.darkOf(P[0]).join() + ')'); g.addColorStop(1, 'rgb(' + C.darkOf(P[2]).join() + ')');
    x.save(); x.translate(0, (1 - p) * H); x.fillStyle = g; x.fillRect(0, 0, W, H); const R = x.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, U * .75); R.addColorStop(0, 'rgba(140,203,255,.28)'); R.addColorStop(1, 'rgba(140,203,255,0)'); x.fillStyle = R; x.fillRect(0, 0, W, H);
    const w = cl(t, .3, .9), step = w < 1 ? Math.abs(Math.sin(w * 9)) : 0, tilt = w < 1 ? Math.sin(w * 9) * .05 : 0, cta = L.on !== false && String(L.cta || '').trim(), one = !e.man, foot = L.on && L.foot !== false, y1 = e.tall ? H * (one ? .4 : .22) : H * .36, y2 = e.tall ? H * .5 : H * .38, y3 = e.tall ? H * (one ? .58 : .755) : H * .78;
    put(x, e.logo, e.tall || one ? W / 2 : W * .68, y1, B(cl(t, .25, .5)), cl(t, .25, .2)); if (e.man) { const X = e.tall ? W / 2 : W * .24; put(x, e.man, X - (1 - E(w)) * (X + e.man.width), y2 - step * U * .02, 1, 1, tilt); }
    if (cta) { let s = U * .058 * C.subk(L); x.font = '700 ' + s + 'px ' + C.fam(L); let tw = x.measureText(cta).width; if (tw + s * 2.2 > W * .9) { s *= W * .9 / (tw + s * 2.2); x.font = '700 ' + s + 'px ' + C.fam(L); tw = x.measureText(cta).width; } const k = B(cl(t, .75, .45)) * beat(t, 1.3), h = s * 2.1; if (k > 0) { x.save(); x.translate(W / 2, y3); x.scale(k, k); rr(x, -(tw / 2 + s * 1.1), -h / 2, tw + s * 2.2, h, h / 2, '#009440'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(cta, 0, h * .04); x.restore(); } }
    if (foot) C.footer(x, W, H, U, H > W * 1.5); x.restore();
  }

  // --- .mp4 file: one H.264 track, the index in front of the picture data
  const u8 = (...a) => new Uint8Array(a), n16 = n => u8(n >> 8 & 255, n & 255), n32 = n => u8(n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255), str = s => Uint8Array.from(s, c => c.charCodeAt(0)), join = a => { const o = new Uint8Array(a.reduce((n, b) => n + b.length, 0)); let i = 0; a.forEach(b => { o.set(b, i); i += b.length; }); return o; }, box = (t, ...p) => { const b = join(p); return join([n32(b.length + 8), str(t), b]); }, zero = n => new Uint8Array(n);
  function mp4(ch, cfg, W, H) {
    const n = ch.length, dur = n32(n), mx = join([n32(65536), zero(12), n32(65536), zero(12), n32(0x40000000)]), cs = cfg.colorSpace || {}, pr = {bt709: 1, bt470bg: 5, smpte170m: 6}[cs.primaries], tr = {bt709: 1, smpte170m: 6, 'iec61966-2-1': 13}[cs.transfer], ma = {bt709: 1, bt470bg: 5, smpte170m: 6}[cs.matrix], colr = pr && tr && ma ? [box('colr', str('nclx'), n16(pr), n16(tr), n16(ma), u8(cs.fullRange ? 128 : 0))] : [];
    const avc1 = box('avc1', zero(6), n16(1), zero(16), n16(W), n16(H), n32(0x480000), n32(0x480000), n32(0), n16(1), zero(32), n16(24), u8(255, 255), box('avcC', new Uint8Array(cfg.description.buffer ? cfg.description.buffer.slice(cfg.description.byteOffset, cfg.description.byteOffset + cfg.description.byteLength) : cfg.description)), ...colr), keys = ch.map((c, i) => c.key ? i + 1 : 0).filter(Boolean);
    const moov = off => box('moov', box('mvhd', n32(0), zero(8), n32(FPS), dur, n32(65536), n16(256), zero(10), mx, zero(24), n32(2)),
      box('trak', box('tkhd', n32(3), zero(8), n32(1), zero(4), dur, zero(16), mx, n32(W * 65536), n32(H * 65536)),
        box('mdia', box('mdhd', n32(0), zero(8), n32(FPS), dur, n16(0x55c4), n16(0)), box('hdlr', zero(8), str('vide'), zero(12), str('Video\0')),
          box('minf', box('vmhd', n32(1), zero(8)), box('dinf', box('dref', n32(0), n32(1), box('url ', n32(1)))),
            box('stbl', box('stsd', n32(0), n32(1), avc1), box('stts', n32(0), n32(1), n32(n), n32(1)), box('stss', n32(0), n32(keys.length), ...keys.map(n32)), box('stsc', n32(0), n32(1), n32(1), n32(n), n32(1)), box('stsz', n32(0), n32(0), n32(n), ...ch.map(c => n32(c.b.length))), box('stco', n32(0), n32(1), n32(off)))))));
    const ftyp = box('ftyp', str('isom'), n32(512), str('isomiso2avc1mp41')), size = ch.reduce((t, c) => t + c.b.length, 0); return new Blob([ftyp, moov(ftyp.length + moov(0).length + 8), n32(size + 8), str('mdat')].concat(ch.map(c => c.b)), {type: 'video/mp4'});
  }
  async function encode(o, prog, my) {
    if (!window.VideoEncoder) throw new Error('This browser cannot make a video file. Use the newest Chrome or Edge on a computer.');
    const {W, H, D} = o, n = Math.round(D * FPS), c = mk(W, H), x = c.getContext('2d', {alpha: false}), ch = []; let cfg = null, bad = null, conf = null; x.imageSmoothingQuality = 'high';
    for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) { const t = {codec, width: W, height: H, bitrate: Math.round(W * H * FPS * .14), framerate: FPS, avc: {format: 'avc'}}; if ((await VideoEncoder.isConfigSupported(t).catch(() => ({}))).supported) { conf = t; break; } }
    if (!conf) throw new Error('This computer has no H.264 video encoder in the browser. Use the newest Chrome or Edge.');
    const enc = new VideoEncoder({output: (k, m) => { if (m && m.decoderConfig && m.decoderConfig.description) cfg = m.decoderConfig; const b = new Uint8Array(k.byteLength); k.copyTo(b); ch.push({b, key: k.type === 'key', t: k.timestamp}); }, error: e => { bad = e; }}); enc.configure(conf);
    try {
      for (let i = 0; i < n; i++) { if (bad) throw bad; if (my !== run) return null; const t = i / FPS; if (o.clip && t < o.T + .5) await seek(o.clip, t); frame(x, o, t); const f = new VideoFrame(c, {timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS)}); enc.encode(f, {keyFrame: i % (FPS * 2) === 0}); f.close(); while (enc.encodeQueueSize > 4 && !bad) await tick(); if (i % 8 === 0) { prog(i / n); await tick(); } }
      await enc.flush(); if (bad) throw bad;
    } finally { if (enc.state !== 'closed') enc.close(); }
    if (!cfg || ch.length !== n || ch.some((k, i) => i && k.t <= ch[i - 1].t)) throw new Error('The video file did not come out complete. Try again.'); return mp4(ch, cfg, W, H);
  }
  const seek = (e, t) => new Promise(ok => { t = Math.min(t, e.duration - .05); if (Math.abs(e.currentTime - t) < .004) return ok(); const d = () => { clearTimeout(h); e.removeEventListener('seeked', d); ok(); }, h = setTimeout(d, 3000); e.addEventListener('seeked', d); e.currentTime = t; });

  const say = m => { msg = m; if ($('cvMsg')) $('cvMsg').textContent = m; };
  function stage(o) { let c = $('cvCv'); c.hidden = false; c.style.display = 'block'; c.width = o.W; c.height = o.H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return x; }
  async function preview() { const my = ++run; say('...'); const o = await build(); if (my !== run || !$('cvCv')) return; const x = stage(o); say(''); if (o.clip) o.clip.play().catch(() => {}); let t0 = 0; const go = n => { if (my !== run || !document.contains(x.canvas)) { if (o.clip) o.clip.pause(); return; } t0 = t0 || n; const t = Math.min(o.D, (n - t0) / 1000); frame(x, o, t); if (t < o.D) requestAnimationFrame(go); else if (o.clip) o.clip.pause(); }; requestAnimationFrame(go); }
  async function save() { if (busy) return; const my = ++run; busy = 'mp4'; mount(); try { const o = await build(), b = await encode(o, p => say('Video එක හැදෙනවා... ' + Math.round(p * 100) + '%'), my); if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Iceman ' + String(S.job.plan.title).replace(/[^\w -]/g, '') + ' ' + o.v.size.replace(':', 'x') + (o.clip ? ' AI' : '') + '.mp4'; api_last = {blob: b, name: a.download}; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); say('Video එක download වුණා: ' + a.download + ' (' + (b.size / 1048576).toFixed(1) + ' MB)'); } catch (e) { say(e.message || String(e)); } finally { busy = ''; mount(); } }
  let api_last = null;

  // --- AI video
  const COL = 'id,job_id,image_id,created_at,prompt,seconds,status,path,error,cost', old = v => v.status === 'working' && Date.now() - new Date(v.created_at) > 25 * 60000;
  async function load() { const j = S.job; try { if (!Q) { const day = new Date(new Date(Date.now() + 19800000).toISOString().slice(0, 10) + 'T00:00:00+05:30').toISOString(), [s, d] = await Promise.all([api('/rest/v1/cs_settings?id=eq.1&select=video_rate,day_videos'), api('/rest/v1/cs_videos?select=id&created_at=gte.' + encodeURIComponent(day))]); if (s[0]) Q = {rate: +s[0].video_rate, day: s[0].day_videos, used: d.length}; }
    const r = await api('/rest/v1/cs_videos?job_id=eq.' + j.id + '&select=' + COL + '&order=created_at'); if (S.job !== j) return; vids = r; vjob = j.id; mount(); if (vids.some(v => v.status === 'working' && !old(v))) watch(); } catch (e) { vjob = j.id; } }
  async function watch() { const j = S.job, my = ++pn; while (my === pn && S.job === j && vids.some(v => v.status === 'working' && !old(v))) { await new Promise(r => setTimeout(r, 10000)); if (my !== pn || S.job !== j) return; for (const v of vids.filter(v => v.status === 'working' && !old(v))) { try { const r = await call({action: 'check', id: v.id}); Object.assign(v, r.video); if (v.status === 'done') { if (S.L) { V().src = v.id; C.saveL(); } say('AI video එක හරි. Preview බලන්න.'); } else if (v.status === 'error') say(v.error); } catch (e) {} } mount(); } }
  async function motion() { if (busy) return; busy = 'motion'; mount(); const img = S.cur.id; try { const r = await call({action: 'motion', job: S.job.id, wish: M.wish}); Object.assign(M, {si: r.si, prompt: r.prompt, img}); say(''); } catch (e) { say(e.message); } busy = ''; mount(); }
  async function ai() { if (busy) return; busy = 'ai'; mount(); try { const r = await call({action: 'video', image: S.cur.id, prompt: M.prompt, seconds: M.sec}); vids.push(r.video); if (Q) Q.used++; say('AI video එක හැදෙනවා. විනාඩි කීපයක් යන්න පුළුවන්. Page එක වැහුවත්, ආයේ මේ picture එක open කළාම දිගටම බලනවා.'); watch(); } catch (e) { say(e.message); } busy = ''; mount(); }

  function mount() {
    const b = $('csVid'); if (!b || !S.cur || !S.L || !S.job) return; if (vjob !== S.job.id) { vids = []; vjob = S.job.id; pn++; run++; M = {wish: '', si: '', prompt: '', sec: 6, img: null}; msg = ''; load(); }
    const q = (C.status() || {}).key ? Q : null, v = V(), my = mine(), dis = busy ? ' disabled' : '', work = my.some(i => i.status === 'working' && !old(i)), had = $('cvCv');
    const opt = (o, s) => Object.keys(o).map(k => '<option value="' + k + '"' + (String(k) === String(s) ? ' selected' : '') + '>' + esc(o[k]) + '</option>').join(''), ok = my.filter(i => i.status === 'done');
    b.innerHTML = '<h3>6. Video <span class="hint">Reels / Story</span></h3><div class="row2"><label>Size <select id="cvS">' + opt(Object.fromEntries(['9:16', '1:1', '4:5', '16:9'].map(k => [k, C.SIZES[k][0] + ' ' + k])), v.size) + '</select></label><label>Style <select id="cvT">' + opt(STYLES, v.style) + '</select></label><label>Length <select id="cvD">' + [6, 8, 10].map(k => '<option' + (k === +v.dur ? ' selected' : '') + ' value="' + k + '">' + k + ' s</option>').join('') + '</select></label></div>'
      + (HINT[v.style] ? '<label for="cvX">' + (v.style === 'list' ? 'Items (comma වලින් වෙන් කරන්න, අන්තිම එකට ? එනවා)' : 'වෙලාව: පටන් ගන්න - ඉවර වෙන') + '</label><input type="text" id="cvX" maxlength="80" placeholder="' + HINT[v.style] + '" value="' + esc(v.extra) + '">' : '')
      + '<label><input type="checkbox" id="cvM"' + (v.man !== false ? ' checked' : '') + '> Daddy Cool අන්තිම card එකේ ඇවිදගෙන එනවා</label>' + (ok.length ? '<label>Picture <select id="cvP"><option value="">Photo (Motion)</option>' + ok.map((i, n) => '<option value="' + i.id + '"' + (i.id === v.src ? ' selected' : '') + '>AI video ' + (n + 1) + '</option>').join('') + '</select></label>' : '')
      + '<canvas id="cvCv" hidden role="img" aria-label="Video preview" style="display:none;max-width:100%;max-height:70vh;margin:8px auto;border-radius:8px"></canvas><div class="row2"><button class="btn" data-cv="play"' + dis + '>▶ Preview</button><button class="btn p" data-cv="mp4"' + dis + '>⬇ MP4 video (free)</button></div><div class="hint" role="status" id="cvMsg">' + esc(msg) + '</div><div class="hint">Video එකේ sound නැහැ. Music එක Facebook / Instagram එකේ library එකෙන් දාන්න.</div>'
      + '<hr><b>AI video</b> <span class="hint">photo එකේ දේවල් ඇත්තටම හෙලවෙනවා</span>' + (q ? '<label for="cvW">මොකක්ද හෙලවෙන්න ඕන? (හිස්ව තිබ්බොත් Director තෝරනවා)</label><textarea id="cvW" rows="2" maxlength="600" placeholder="උදා: Scoop එකෙන් ice උස්සලා හෙමින් වැටෙනවා">' + esc(M.wish) + '</textarea><div class="row2"><button class="btn" data-cv="motion"' + dis + '>' + (busy === 'motion' ? 'Director වැඩ කරනවා...' : 'Motion plan එක හදන්න · US$ 0.01 - 0.03') + '</button></div>'
        + (M.prompt && M.img === S.cur.id ? '<div style="margin:6px 0">' + esc(M.si) + '</div><label for="cvR">Video prompt (වෙනස් කරන්න පුළුවන්)</label><textarea id="cvR" rows="5" maxlength="2000">' + esc(M.prompt) + '</textarea><div class="row2"><label>Seconds <select id="cvN">' + [5, 6, 8, 10].map(k => '<option' + (k === M.sec ? ' selected' : '') + '>' + k + '</option>').join('') + '</select></label><button class="btn p" data-cv="ai"' + (busy || work ? ' disabled' : '') + '>' + (work ? 'AI video එක හැදෙනවා...' : 'AI video හදන්න · ' + usd(q.rate * M.sec) + ' විතර') + '</button><span class="hint">අද ' + q.used + ' / ' + q.day + '</span></div>' : '') : '<div class="hint">AI video එක server එකේ තාම on නැහැ.</div>')
      + (my.length ? '<div class="hint">' + my.map((i, n) => (n + 1) + ': ' + (i.status === 'done' ? 'හරි ' + (i.cost == null ? '' : usd(i.cost)) : i.status === 'error' ? '✖ ' + esc(i.error || '') : old(i) ? '✖ no answer' : '…')).join(' · ') + '</div>' : '');
    if (had && !had.hidden) { const c = $('cvCv'); c.replaceWith(had); }
    const set = (id, f) => { const e = $(id); if (e) e.oninput = () => f(e); }, keep = (id, k, again) => set(id, e => { V()[k] = e.type === 'checkbox' ? e.checked : k === 'dur' ? +e.value : e.value; if (k === 'style') V().extra = ''; C.saveL(); if (again) mount(); });
    keep('cvS', 'size'); keep('cvT', 'style', true); keep('cvD', 'dur'); keep('cvX', 'extra'); keep('cvM', 'man'); keep('cvP', 'src'); set('cvW', e => { M.wish = e.value; }); set('cvR', e => { M.prompt = e.value; }); set('cvN', e => { M.sec = +e.value; mount(); });
    b.onclick = e => { const k = e.target.closest('[data-cv]'); if (!k || k.disabled) return; const a = k.dataset.cv; if (a === 'play') preview().catch(x => say(x.message)); if (a === 'mp4') save(); if (a === 'motion') motion(); if (a === 'ai') ai(); };
  }
  window.CSVideo = {mount, build, frame, encode: async () => { const o = await build(); return encode(o, () => {}, run); }, last: () => api_last};
})();
