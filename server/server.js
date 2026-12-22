// خمّن الاسم أونلاين: سيرفر الغرف
const path = require('path');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const express = require('express');
const { Server } = require('socket.io');

const ROOT = path.join(__dirname, '..');
const HIDE = ['الأنمي','أجهزة الألعاب']; // فئات مخفية لين تكتمل
const raw = fs.readFileSync(path.join(ROOT, 'logos.js'), 'utf8');
const ITEMS = JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1)).map((o, i) => ({ id: i, n: o.n, s: o.s, c: o.c, x: o.x, f: o.f })).filter(it => !HIDE.includes(it.c));
// بنك الأسئلة اللي يضيفها سعد من أداته الخاصة
try { JSON.parse(fs.readFileSync(path.join(ROOT, 'bank', 'bank.json'), 'utf8')).filter(o => (o.g || 'logo') === 'logo' && o.s && o.n && o.c).forEach(o => ITEMS.push({ id: ITEMS.length, n: o.n, s: o.s, c: o.c, f: o.f })) } catch (e) { }
const CAT_ORDER = ['الأعلام العربية', 'أعلام العالم', 'السيارات', 'التطبيقات والإنترنت', 'الترفيه والموسيقى', 'الألعاب', 'التقنية والإلكترونيات', 'الملابس والرياضة', 'الأزياء والمجوهرات والتجميل', 'الدوريات والبطولات', 'أندية كرة القدم', 'المنتخبات', 'المطاعم والمشروبات', 'الطيران', 'البنوك والمال', 'العملات الرقمية', 'الجهات الحكومية', 'شركات متنوعة', 'الأنمي','الرياضات الإلكترونية','أجهزة الألعاب'];
const CATS = [...CAT_ORDER, ...new Set(ITEMS.map(it => it.c).filter(c => c && !CAT_ORDER.includes(c)))].map(c => ({ c, n: ITEMS.filter(it => it.c === c).length })).filter(x => x.n);

// مطابقة الإجابة (نفس منطق النسخة الفردية)
const GEN = ['شركه', 'مطعم', 'بنك', 'مصرف', 'تطبيق', 'متجر', 'لعبه', 'برنامج', 'شعار', 'ماركه', 'دوله', 'علم', 'سياره'];
const norm = s => String(s).toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^ء-يa-z0-9\s]/g, '').split(/\s+/).filter(Boolean).map(w => w.startsWith('ال') && w.length > 3 ? w.slice(2) : w).join('');
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1)); p = q } return p[b.length] };
const tol = n => n <= 3 ? 0 : n <= 5 ? 1 : n <= 9 ? 2 : 3;
const names = it => it.n.split(/[،,]/).map(s => s.trim()).filter(Boolean);
const match = (inp, it) => { const x = norm(inp); if (!x || GEN.includes(x)) return false; return names(it).some(a => { const y = norm(a); return y && lev(x, y) <= (it.x ? 0 : tol(y.length)) }) };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };

const app = express();
app.get('/health', (_, res) => res.send('ok'));
const PAGES = 'https://g3o0osy.github.io/guess-the-name/';
app.get('/', (req, res) => { const q = req.url.indexOf('?'); res.redirect(302, PAGES + 'online/' + (q >= 0 ? req.url.slice(q) : '')) });
app.get('/solo', (_, res) => res.redirect(302, PAGES));
app.get(['/gallery', '/gallery.html'], (_, res) => res.redirect(302, PAGES + 'gallery.html'));
app.use('/online', express.static(path.join(ROOT, 'online')));
app.use('/bank', express.static(path.join(ROOT, 'bank'), { maxAge: '1h' }));
app.use('/flags', express.static(path.join(ROOT, 'flags'), { maxAge: '7d' }));
app.get('/logos.js', (_, res) => res.sendFile(path.join(ROOT, 'logos.js')));
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e5, cors: { origin: ['https://g3o0osy.github.io', 'https://khamminapp.com', 'https://www.khamminapp.com', 'https://localhost', 'capacitor://localhost', 'http://localhost:3000', 'http://127.0.0.1:3000', ...(process.env.EXTRA_ORIGIN ? [process.env.EXTRA_ORIGIN] : [])] } });

const rooms = new Map();
const COUNTDOWN = 3, MAX_PLAYERS = 12;
// فئات مخفية مؤقتًا في تطبيق الجوال لين ينقبل في المتجر (بعدها ترجع كلها): الغرفة اللي فيها لاعب من التطبيق تصير "آمنة"
const APP_BLOCK = new Set(['أندية كرة القدم', 'المنتخبات', 'الدوريات والبطولات', 'الجهات الحكومية', 'الألعاب', 'الترفيه والموسيقى']);
const safeCats = cats => cats.filter(c => !APP_BLOCK.has(c));
const makeSafe = r => { if (r.safe) return; r.safe = true; r.settings.cats = safeCats(r.settings.cats); if (!r.settings.cats.length) r.settings.cats = safeCats(CATS.map(x => x.c)) };
let duel = null;
const newCode = () => { let c; do c = String(Math.floor(1000 + Math.random() * 9000)); while (rooms.has(c) || (duel && duel.has(c))); return c };
const clean = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);
// الأفاتار: شكل، لون، لون ثاني، تعبير، إكسسوار (أرقام بس)
const AV_MAX = { s: 9, c: 10, c2: 10, f: 17, a: 24 }; // يطابق online/kh-shapes.js
const cleanAv = v => { v = v && typeof v === 'object' ? v : {}; const o = {}; for (const k in AV_MAX) { const n = Math.floor(+v[k]); o[k] = n >= 0 && n < AV_MAX[k] ? n : 0 } return o };

function pub(room) {
  return {
    code: room.code, state: room.state, host: room.host, settings: room.settings, cats: room.safe ? CATS.filter(x => !APP_BLOCK.has(x.c)) : CATS, pub: !!room.pub, autoAt: room.autoAt || 0,
    round: room.round, total: room.queue.length,
    players: [...room.players.values()].map(p => ({ id: p.id, name: p.name, av: p.av, score: p.score, on: p.on, ready: !!p.ready, got: !!(room.cur && room.cur.got.has(p.id)), plays: p.id !== room.host || room.settings.hostPlays })),
  };
}
const send = room => io.to(room.code).emit('room', pub(room));
const players = room => [...room.players.values()].filter(p => p.id !== room.host || room.settings.hostPlays);

function startRound(room) {
  clearTimeout(room.timer);
  if (room.round >= room.queue.length) return end(room);
  const it = room.queue[room.round];
  room.state = 'countdown'; room.cur = { it, got: new Map(), tries: new Map() };
  send(room);
  io.to(room.code).emit('countdown', { n: COUNTDOWN, round: room.round + 1, total: room.queue.length });
  room.timer = setTimeout(() => {
    const T = room.settings.time;
    room.state = 'question'; room.cur.start = Date.now(); room.cur.ends = room.cur.start + T * 1000;
    send(room);
    io.to(room.code).emit('question', { round: room.round + 1, total: room.queue.length, src: it.s, c: it.c, ends: room.cur.ends, T });
    room.timer = setTimeout(() => reveal(room), T * 1000 + 300);
  }, COUNTDOWN * 1000);
}
function reveal(room) {
  if (room.state !== 'question') return;
  clearTimeout(room.timer);
  room.state = 'reveal';
  const it = room.cur.it;
  const winners = [...room.cur.got.entries()].sort((a, b) => a[1].t - b[1].t).map(([id, g]) => ({ id, name: room.players.get(id)?.name || '', av: room.players.get(id)?.av, pts: g.pts, sec: +(g.t / 1000).toFixed(1) }));
  send(room);
  io.to(room.code).emit('reveal', { answer: names(it)[0], src: it.f || it.s, c: it.c, winners, last: room.round + 1 >= room.queue.length, auto: room.pub ? PUB_NEXT : 0 });
  if (room.pub) room.timer = setTimeout(() => { if (room.state === 'reveal') { room.round++; startRound(room) } }, PUB_NEXT * 1000);
}
function end(room) {
  clearTimeout(room.timer);
  room.state = 'end'; room.cur = null;
  send(room);
  if (room.pub) setTimeout(() => { if (room.state === 'end') rooms.delete(room.code) }, 120000);
  io.to(room.code).emit('end', { board: players(room).sort((a, b) => b.score - a.score).map(p => ({ id: p.id, name: p.name, av: p.av, score: p.score })) });
}
function leave(room, id) {
  const p = room.players.get(id); if (!p) return;
  if (room.state === 'lobby' || room.state === 'end') room.players.delete(id); else p.on = false;
  const alive = [...room.players.values()].filter(x => x.on);
  if (!alive.length) { clearTimeout(room.timer); rooms.delete(room.code); return }
  if (room.host === id) room.host = alive[0].id;
  send(room); pubCheck(room);
  if (room.state === 'question' && players(room).filter(x => x.on).every(x => room.cur.got.has(x.id))) reveal(room);
}

// اللعب مع ناس: غرف عامة تبدأ لحالها
const PUB_WAIT = +process.env.PUB_WAIT || 20, PUB_FULL = 8, PUB_NEXT = +process.env.PUB_NEXT || 6;
function gameStart(room) {
  const pool = ITEMS.filter(it => room.settings.cats.includes(it.c));
  if (pool.length < 3) return false;
  room.players.forEach((p, id) => { if (!p.on) room.players.delete(id); else { p.score = 0; p.ready = false } });
  room.queue = shuffle(pool).slice(0, room.settings.rounds); room.round = 0; room.autoAt = 0;
  startRound(room); return true;
}
function pubCheck(room) {
  if (!room.pub || room.state !== 'lobby') return;
  const n = [...room.players.values()].filter(p => p.on).length;
  clearTimeout(room.autoT);
  if (n < 2) { room.autoAt = 0; return send(room) }
  const allReady = [...room.players.values()].filter(p => p.on).every(p => p.ready);
  const wait = allReady ? 3 : n >= PUB_FULL ? 5 : PUB_WAIT;
  const at = Date.now() + wait * 1000;
  if (!room.autoAt || at < room.autoAt) room.autoAt = at;
  room.autoT = setTimeout(() => { if (room.state === 'lobby' && [...room.players.values()].filter(p => p.on).length >= 2) gameStart(room) }, room.autoAt - Date.now());
  send(room);
}
duel = require('./duel')(io, { ITEMS, CATS, APP_BLOCK, match, names, shuffle, clean, cleanAv, taken: c => rooms.has(c) });
io.on('connection', sock => {
  let room = null, me = null;
  const err = m => sock.emit('err', m);
  const join = (r, p) => { room = r; me = p; p.sock = sock.id; p.on = true; sock.join(r.code); sock.emit('me', { id: p.id, token: p.token, code: r.code }); send(r);
    if (r.state === 'question') sock.emit('question', { round: r.round + 1, total: r.queue.length, src: r.cur.it.s, c: r.cur.it.c, ends: r.cur.ends, T: r.settings.time, got: r.cur.got.has(p.id) }) };
  const mk = (name, av) => ({ id: crypto.randomBytes(4).toString('hex'), token: crypto.randomBytes(12).toString('hex'), name, av: cleanAv(av), score: 0, on: true });

  sock.on('create', ({ name, av, app }) => {
    name = clean(name, 16); if (!name) return err('اكتب اسمك');
    const code = newCode(), p = mk(name, av);
    const r = { code, host: p.id, players: new Map([[p.id, p]]), state: 'lobby', round: 0, queue: [], cur: null, timer: null,
      settings: { cats: CATS.map(x => x.c).filter(c => !c.includes('أعلام العالم')), rounds: 10, time: 20, hostPlays: true } };
    rooms.set(code, r); if (app) makeSafe(r); join(r, p);
  });
  sock.on('quick', ({ name, av, app }) => {
    name = clean(name, 16); if (!name) return err('اكتب اسمك');
    let r = [...rooms.values()].find(x => x.pub && (!app || x.safe) && x.state === 'lobby' && x.players.size < MAX_PLAYERS && (!x.autoAt || x.autoAt - Date.now() > 3000));
    if (!r) { const code = newCode(); r = { code, pub: true, host: null, players: new Map(), state: 'lobby', round: 0, queue: [], cur: null, timer: null,
      settings: { cats: CATS.map(x => x.c).filter(c => !c.includes('أعلام العالم')), rounds: 10, time: 20, hostPlays: true } }; rooms.set(code, r); if (app) makeSafe(r) }
    let nm = name, i = 2; while ([...r.players.values()].some(p => p.name === nm)) nm = clean(name, 13) + ' ' + i++;
    const p = mk(nm, av); r.players.set(p.id, p); if (!r.host) r.host = p.id; join(r, p); pubCheck(r);
  });
  sock.on('join', ({ name, code, av, app }) => {
    name = clean(name, 16); code = clean(code, 4);
    const r = rooms.get(code); if (!r && duel.has(code)) return sock.emit('dgo', { code }); if (!r || r.pub) return err('ما لقينا غرفة بهالكود');
    if (!name) return err('اكتب اسمك');
    if (r.state !== 'lobby' && r.state !== 'end') return err('اللعبة بدأت، انتظر لين تخلص الجولة');
    if (r.players.size >= MAX_PLAYERS) return err('الغرفة مليانة');
    if ([...r.players.values()].some(p => p.name === name)) return err('فيه لاعب بنفس الاسم، غيّر اسمك');
    if (app) makeSafe(r);
    const p = mk(name, av); r.players.set(p.id, p); join(r, p);
  });
  sock.on('ready', v => { if (!room || !me || (room.state !== 'lobby' && room.state !== 'end')) return; me.ready = !!v; send(room); if (room.pub) pubCheck(room) });
  sock.on('av', av => { if (!room || !me) return; me.av = cleanAv(av); send(room) });
  sock.on('rejoin', ({ code, token }) => {
    const r = rooms.get(clean(code, 4)); if (!r) return sock.emit('gone');
    const p = [...r.players.values()].find(x => x.token === token); if (!p) return sock.emit('gone');
    join(r, p);
  });
  sock.on('settings', s => {
    if (!room || room.pub || room.host !== me.id || room.state !== 'lobby' && room.state !== 'end') return;
    const st = room.settings;
    if (Array.isArray(s.cats)) st.cats = s.cats.filter(c => CATS.some(x => x.c === c) && !(room.safe && APP_BLOCK.has(c)));
    if ([5, 10, 15, 20].includes(s.rounds)) st.rounds = s.rounds;
    if ([10, 15, 20, 30].includes(s.time)) st.time = s.time;
        send(room);
  });
  sock.on('start', () => {
    if (!room || room.pub || room.host !== me.id || room.state !== 'lobby' && room.state !== 'end') return;
    if (players(room).length < 1) return err('ما فيه لاعبين');
    if (!gameStart(room)) return err('اختار فئة فيها صور أكثر');
  });
  sock.on('answer', txt => {
    if (!room || room.state !== 'question' || !me) return;
    const c = room.cur; if (c.got.has(me.id)) return;
    const n = (c.tries.get(me.id) || 0) + 1; if (n > 30) return; c.tries.set(me.id, n);
    txt = clean(txt, 40); if (!txt) return;
    if (match(txt, c.it)) {
      const t = Date.now() - c.start, T = room.settings.time * 1000;
      const pts = 50 + Math.round(50 * Math.max(0, T - t) / T) + (c.got.size === 0 ? 20 : 0);
      c.got.set(me.id, { t, pts }); me.score += pts;
      sock.emit('result', { ok: true, pts });
      io.to(room.code).emit('got', { name: me.name });
      send(room);
      if (players(room).filter(x => x.on).every(x => c.got.has(x.id))) reveal(room);
    } else sock.emit('result', { ok: false });
  });
  sock.on('skip', () => { if (room && !room.pub && room.host === me.id && room.state === 'question') reveal(room) });
  sock.on('next', () => { if (room && !room.pub && room.host === me.id && room.state === 'reveal') { room.round++; startRound(room) } });
  sock.on('lobby', () => { if (room && !room.pub && room.host === me.id && room.state === 'end') { room.state = 'lobby'; send(room) } });
  sock.on('kick', id => { if (room && !room.pub && room.host === me.id && id !== me.id && room.players.has(id)) { const p = room.players.get(id); io.to(p.sock).emit('kicked'); room.players.delete(id); send(room) } });
  sock.on('leave', () => { if (room) { leave(room, me.id); sock.leave(room.code); room = null; me = null } });
  sock.on('disconnect', () => { if (room && me && me.sock === sock.id) { me.on = false; setTimeout(() => { if (room && me && !me.on && rooms.has(room.code)) leave(room, me.id) }, 30000); send(room) } });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('guess-the-name online on', PORT, ITEMS.length, 'items'));
