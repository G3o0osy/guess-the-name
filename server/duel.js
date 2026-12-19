// خمّن أونلاين: مبارزة 1V1 — لكل لاعب دقيقة، والوقت ينقص للي عليه الدور بس
const crypto = require('crypto');

const CLOCK = 60000, PASS = 5000, CD = 3000, SHOW_OK = 1300, SHOW_PASS = 1100;

module.exports = function duel(io, H) {
  // H: { ITEMS, CATS, APP_BLOCK, match, names, shuffle, clean, cleanAv, taken }
  const D = new Map();
  const newCode = () => { let c; do c = String(Math.floor(1000 + Math.random() * 9000)); while (D.has(c) || H.taken(c)); return c };
  const allCats = r => r.safe ? H.CATS.filter(x => !H.APP_BLOCK.has(x.c)) : H.CATS;
  const defCats = r => allCats(r).map(x => x.c).filter(c => !c.includes('أعلام العالم'));
  const pool = r => H.ITEMS.filter(it => r.cats.includes(it.c));
  const on = r => [...r.players.values()].filter(p => p.on);
  const other = (r, id) => [...r.players.keys()].find(k => k !== id);

  function view(r) {
    const now = Date.now();
    return {
      code: r.code, pub: !!r.pub, host: r.host, state: r.state, cats: r.cats, allCats: allCats(r), now,
      turn: r.turn || null, running: r.state === 'play', cdEnd: r.cdEnd || 0,
      src: r.state === 'play' && r.cur ? r.cur.s : null, c: r.state === 'play' && r.cur ? r.cur.c : null,
      last: r.last || null, winner: r.winner || null, rematch: [...(r.rematch || [])],
      players: [...r.players.values()].map(p => ({ id: p.id, name: p.name, av: p.av, on: p.on,
        left: Math.max(0, p.left - (r.state === 'play' && r.turn === p.id ? now - r.tStart : 0)) })),
    };
  }
  const send = r => io.to('d' + r.code).emit('dstate', view(r));

  function nextItem(r) {
    if (!r.queue.length) r.queue = H.shuffle(pool(r));
    r.cur = r.queue.pop(); r.tries = 0;
  }
  function begin(r) {
    clearTimeout(r.timer);
    if (pool(r).length < 5) return false;
    r.queue = H.shuffle(pool(r)); r.players.forEach(p => { p.left = CLOCK });
    const ids = [...r.players.keys()];
    r.turn = r.firstNext && r.players.has(r.firstNext) ? r.firstNext : ids[Math.floor(Math.random() * ids.length)];
    r.firstNext = other(r, r.turn);
    r.winner = null; r.last = null; r.rematch = new Set();
    r.state = 'cd'; r.cdEnd = Date.now() + CD; send(r);
    r.timer = setTimeout(() => { nextItem(r); play(r) }, CD);
    return true;
  }
  function play(r) {
    clearTimeout(r.timer);
    r.state = 'play'; r.tStart = Date.now();
    const p = r.players.get(r.turn);
    r.timer = setTimeout(() => lose(r, r.turn), p.left);
    send(r);
  }
  function spend(r) { const p = r.players.get(r.turn); p.left = Math.max(0, p.left - (Date.now() - r.tStart)); return p }
  function lose(r, id) {
    clearTimeout(r.timer);
    if (r.state !== 'play' && r.state !== 'show' && r.state !== 'cd') return;
    const p = r.players.get(id); if (p && r.state === 'play' && r.turn === id) p.left = 0;
    r.state = 'end'; r.winner = other(r, id) || null; r.cur = null; r.rematch = new Set();
    send(r);
    if (r.pub) setTimeout(() => { if (D.get(r.code) === r && r.state === 'end') del(r) }, 120000);
  }
  function del(r) { clearTimeout(r.timer); clearTimeout(r.autoT); D.delete(r.code) }
  function leave(r, id) {
    const p = r.players.get(id); if (!p) return;
    if (r.state === 'play' || r.state === 'show' || r.state === 'cd') { lose(r, id) }
    if (r.state === 'end') { p.on = false; p.gone = true } else r.players.delete(id);
    if (!on(r).length) return del(r);
    if (r.host === id) r.host = on(r)[0].id;
    if (r.pub && r.state === 'lobby') clearTimeout(r.autoT);
    send(r);
  }
  function autoStart(r) {
    clearTimeout(r.autoT);
    if (!r.pub || r.state !== 'lobby' || on(r).length < 2) return;
    r.autoT = setTimeout(() => { if (r.state === 'lobby' && on(r).length === 2) begin(r) }, 1500);
  }

  io.on('connection', sock => {
    let room = null, me = null;
    const err = m => sock.emit('derr', m);
    const mk = (name, av) => ({ id: crypto.randomBytes(4).toString('hex'), token: crypto.randomBytes(12).toString('hex'), name, av: H.cleanAv(av), on: true, left: CLOCK });
    const join = (r, p) => { room = r; me = p; p.sock = sock.id; p.on = true; sock.join('d' + r.code); sock.emit('dme', { id: p.id, token: p.token, code: r.code }); send(r) };
    const makeSafe = r => { if (r.safe) return; r.safe = true; r.cats = r.cats.filter(c => !H.APP_BLOCK.has(c)); if (!r.cats.length) r.cats = defCats(r) };

    sock.on('dcreate', ({ name, av, app } = {}) => {
      name = H.clean(name, 16); if (!name) return err('اكتب اسمك');
      const r = { code: newCode(), host: null, players: new Map(), state: 'lobby', cats: [] };
      if (app) r.safe = true; r.cats = defCats(r);
      const p = mk(name, av); r.host = p.id; r.players.set(p.id, p); D.set(r.code, r); join(r, p);
    });
    sock.on('djoin', ({ name, code, av, app } = {}) => {
      name = H.clean(name, 16); code = H.clean(code, 4);
      const r = D.get(code); if (!r || r.pub) return err('ما لقينا مبارزة بهالكود');
      if (!name) return err('اكتب اسمك');
      [...r.players.values()].filter(p => p.gone).forEach(p => r.players.delete(p.id));
      if (r.players.size >= 2) return err('المبارزة مليانة، فيها لاعبين');
      if (r.state !== 'lobby' && r.state !== 'end') return err('المبارزة بدأت');
      let nm = name, i = 2; while ([...r.players.values()].some(p => p.name === nm)) nm = H.clean(name, 13) + ' ' + i++;
      if (app) makeSafe(r);
      const p = mk(nm, av); r.players.set(p.id, p); join(r, p);
    });
    sock.on('dquick', ({ name, av, app } = {}) => {
      name = H.clean(name, 16); if (!name) return err('اكتب اسمك');
      let r = [...D.values()].find(x => x.pub && x.state === 'lobby' && on(x).length === 1 && x.players.size === 1 && (!app || x.safe));
      if (!r) { r = { code: newCode(), pub: true, host: null, players: new Map(), state: 'lobby', cats: [] }; if (app) r.safe = true; r.cats = defCats(r); D.set(r.code, r) }
      let nm = name, i = 2; while ([...r.players.values()].some(p => p.name === nm)) nm = H.clean(name, 13) + ' ' + i++;
      const p = mk(nm, av); if (!r.host) r.host = p.id; r.players.set(p.id, p); join(r, p); autoStart(r);
    });
    sock.on('drejoin', ({ code, token } = {}) => {
      const r = D.get(H.clean(code, 4)); if (!r) return sock.emit('dgone');
      const p = [...r.players.values()].find(x => x.token === token); if (!p) return sock.emit('dgone');
      join(r, p);
    });
    sock.on('dcats', cats => {
      if (!room || room.pub || room.host !== me.id || (room.state !== 'lobby' && room.state !== 'end') || !Array.isArray(cats)) return;
      room.cats = cats.filter(c => allCats(room).some(x => x.c === c)); send(room);
    });
    sock.on('dstart', () => {
      if (!room || room.pub || room.host !== me.id || (room.state !== 'lobby' && room.state !== 'end')) return;
      if (on(room).length < 2) return err('ننتظر خصمك يدخل');
      if (!begin(room)) err('اختار فئات فيها صور أكثر');
    });
    sock.on('danswer', txt => {
      if (!room || !me || room.state !== 'play' || room.turn !== me.id) return;
      if (++room.tries > 60) return;
      txt = H.clean(txt, 40); if (!txt) return;
      if (!H.match(txt, room.cur)) return sock.emit('dres', { ok: false });
      clearTimeout(room.timer); spend(room);
      const it = room.cur;
      room.last = { answer: H.names(it)[0], src: it.f || it.s, c: it.c, by: me.id, ok: true };
      room.state = 'show'; room.turn = other(room, me.id); send(room); sock.emit('dres', { ok: true });
      room.timer = setTimeout(() => { nextItem(room); play(room) }, SHOW_OK);
    });
    sock.on('dpass', () => {
      if (!room || !me || room.state !== 'play' || room.turn !== me.id) return;
      clearTimeout(room.timer); const p = spend(room); p.left = Math.max(0, p.left - PASS);
      const it = room.cur;
      room.last = { answer: H.names(it)[0], src: it.f || it.s, c: it.c, by: me.id, pass: true };
      if (p.left <= 0) { room.state = 'play'; return lose(room, me.id) }
      room.state = 'show'; send(room);
      room.timer = setTimeout(() => { nextItem(room); play(room) }, SHOW_PASS);
    });
    sock.on('drematch', () => {
      if (!room || !me || room.state !== 'end') return;
      if (on(room).length < 2) return err('خصمك طلع من المبارزة');
      room.rematch.add(me.id); send(room);
      if (room.rematch.size >= 2) begin(room);
    });
    sock.on('dleave', () => { if (room) { const r = room; room = null; sock.leave('d' + r.code); leave(r, me.id); me = null } });
    sock.on('disconnect', () => {
      if (!room || !me || me.sock !== sock.id) return;
      const r = room, p = me; p.on = false; send(r);
      setTimeout(() => { if (D.get(r.code) === r && r.players.get(p.id) === p && !p.on) leave(r, p.id) }, r.state === 'lobby' || r.state === 'end' ? 20000 : 30000);
    });
  });

  return { has: code => D.has(code) };
};
