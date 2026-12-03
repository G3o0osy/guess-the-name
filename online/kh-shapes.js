(function (root) {
  // أفاتار الأشكال لخمّن: شكل + لون + تعبير + إكسسوار، بستايل حد رفيع وظل ملوّن مزاح
  var K = (typeof module !== 'undefined' && module.exports) ? require('./kh-avatar.js') : root.KhAvatar;
  // ستايل اللعبة (قريب من كلك): حد غامق سميك وظل صلب نازل لتحت، نفس كروت وأزرار خمّن
  var OL = '#2A0613', T = 50, SH = 40, SHX = 0, SHY = 46, SHC = '#2A0613';
  var COLORS = [
    ['أصفر', '#F5D10D', '#F07C8A'], ['وردي', '#F47C8B', '#D9302A'], ['سماوي', '#63B1D6', '#0E8A86'],
    ['تركوازي', '#0E8A86', '#F5D10D'], ['برتقالي', '#F47A1E', '#63B1D6'], ['أحمر', '#D9302A', '#63B1D6'],
    ['بنفسجي', '#7E5A9B', '#D9302A'], ['أخضر', '#7CC36A', '#0E8A86'], ['كريمي', '#EFE3CE', '#F47C8B'],
    ['بني فاتح', '#D6A472', '#7E5A9B']
  ];
  function poly(pts) { return '<polygon points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>'; }
  function ring(cx, cy, n, f) { var a = []; for (var i = 0; i < n; i++) { var t = i / n * Math.PI * 2 - Math.PI / 2; var r = f(i, t); a.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return a; }
  function crescent(cx, cy, R, ox, oy, r) {
    var dx = ox - cx, dy = oy - cy, d = Math.sqrt(dx * dx + dy * dy), a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(R * R - a * a);
    var mx = cx + a * dx / d, my = cy + a * dy / d, p1 = [mx + h * dy / d, my - h * dx / d], p2 = [mx - h * dy / d, my + h * dx / d];
    return '<path d="M' + p1[0] + ' ' + p1[1] + ' A' + R + ' ' + R + ' 0 1 0 ' + p2[0] + ' ' + p2[1] + ' A' + r + ' ' + r + ' 0 0 1 ' + p1[0] + ' ' + p1[1] + 'Z"/>';
  }
  var G = K.GEO;
  // g: الهندسة، rd: تدوير الزوايا، face: [x,y,مقياس]، top: [x,y,مقياس] لمكان الإكسسوار، sc: مقياس الحد
  var SHAPES = [
    { n: 'فقاعة', g: '<path transform="translate(60 40) scale(.2)" d="' + G.P[1] + '"/>', rd: 0, belly: [540, 655, .14], face: [508, 460, .26], top: [503, 152, .2, 720], sc: .2 },
    { n: 'دائرة', g: poly(ring(500, 530, 144, function (i, t) { return 320 + 13 * Math.cos(12 * t); })), rd: 0, belly: [500, 745], face: [500, 545, .27], top: [500, 215, .18, 640] },
    { n: 'فاصوليا', g: '<path d="M330 250 C450 170 650 240 655 380 C660 470 600 520 645 640 C700 800 560 890 425 845 C285 800 245 680 300 560 C340 470 215 335 330 250 Z"/>', rd: 0, belly: [465, 735, .13], face: [465, 525, .2], top: [470, 225, .14, 430], shm: [164, .13, .165] },
    { n: 'مربع', g: '<rect x="200" y="225" width="600" height="600" rx="120"/>', rd: 0, belly: [500, 730], face: [500, 545, .27], top: [500, 222, .18, 610], shm: [128, .215, .18] },
    { n: 'شبح', g: '<path d="M210 520 C210 330 340 200 500 200 C660 200 790 330 790 520 L790 830 Q745 770 700 830 Q650 890 600 830 Q550 770 500 830 Q450 890 400 830 Q350 770 300 830 Q255 890 210 830 Z"/>', rd: 0, belly: [500, 715], face: [500, 480, .27], top: [500, 205, .17, 590] },
    { n: 'نجمة', g: poly(ring(500, 555, 10, function (i) { return i % 2 ? 175 : 370; })), rd: 40, face: [500, 590, .19], top: [500, 200, .09] },
    { n: 'قلب', g: '<path d="M500 840 C300 710 165 575 185 410 C200 285 330 225 420 265 C460 285 485 315 500 345 C515 315 540 285 580 265 C670 225 800 285 815 410 C835 575 700 710 500 840 Z"/>', rd: 0, face: [500, 510, .25], top: [500, 285, .16] },
    { n: 'غيمة', g: '<circle cx="360" cy="560" r="150"/><circle cx="500" cy="465" r="190"/><circle cx="655" cy="540" r="160"/><circle cx="290" cy="660" r="110"/><circle cx="715" cy="665" r="110"/><rect x="290" y="560" width="430" height="215" rx="105"/>', rd: 0, face: [500, 590, .24], top: [500, 285, .14] },
    { n: 'قطرة', g: '<path d="M500 160 C565 280 765 470 765 625 C765 775 645 865 500 865 C355 865 235 775 235 625 C235 470 435 280 500 160 Z"/>', rd: 0, belly: [500, 780], face: [500, 635, .24], top: [500, 330, .15, 400], backFront: true, shm: [246, .155, .2] },
    { n: 'مثلث', g: poly([[500, 220], [820, 800], [180, 800]]), rd: 45, face: [500, 655, .25], top: [500, 400, .14, 330], backFront: true },
    { n: 'وردة', g: ring(500, 530, 5, function () { return 200; }).map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="160"/>'; }).join('') + '<circle cx="500" cy="530" r="200"/>', rd: 0, face: [500, 540, .2], top: [500, 180, .15] },
    { n: 'هلال', g: crescent(470, 530, 320, 650, 420, 250), rd: 0, face: [360, 600, .16], top: [330, 260, .1] },
    { n: 'سداسي', g: poly(ring(500, 530, 6, function () { return 330; }).map(function (p) { return p; })), rd: 40, face: [500, 545, .26], top: [500, 200, .16] },
    { n: 'بيضة', g: '<path d="M500 170 C655 170 765 415 765 590 C765 755 645 855 500 855 C355 855 235 755 235 590 C235 415 345 170 500 170 Z"/>', rd: 0, belly: [500, 765], face: [500, 565, .25], top: [500, 195, .15, 450], shm: [200, .175, .19] },
    { n: 'كبسولة', g: '<rect x="310" y="160" width="380" height="720" rx="190"/>', rd: 0, belly: [500, 735, .13], face: [500, 370, .2], top: [500, 170, .12, 400], shm: [149, .13, .16],
      two: true, detail: function (c, c2) { var id = 'pl' + Math.random().toString(36).slice(2, 7); return '<defs><clipPath id="' + id + '"><rect x="310" y="160" width="380" height="720" rx="190"/></clipPath></defs><rect x="300" y="520" width="400" height="380" fill="' + (c2 || c[2]) + '" clip-path="url(#' + id + ')"/><path d="M310 520 H690" stroke="' + OL + '" stroke-width="' + T + '"/>'; } },
    { n: 'فطر', g: '<path d="M170 570 C170 330 325 195 500 195 C675 195 830 330 830 570 C830 620 790 640 740 640 L260 640 C210 640 170 620 170 570 Z"/><rect x="385" y="560" width="230" height="300" rx="90"/>', rd: 0, belly: [500, 770, .12], face: [500, 450, .24], top: [500, 200, .17, 670],
      detail: function () { return '<rect x="385" y="640" width="230" height="220" rx="90" fill="#EFE3CE" stroke="' + OL + '" stroke-width="' + T + '"/><path d="M170 570 C170 330 325 195 500 195 C675 195 830 330 830 570 C830 620 790 640 740 640 L260 640 C210 640 170 620 170 570 Z" fill="none" stroke="' + OL + '" stroke-width="' + T + '"/>'; } },
    { n: 'برق', g: poly([[575, 140], [290, 575], [475, 575], [405, 880], [730, 420], [535, 420], [655, 140]]), rd: 30, face: [505, 505, .13], top: [610, 140, .06] }
  ];
  var DROP = { 'نجمة': 1, 'قلب': 1, 'غيمة': 1, 'وردة': 1, 'هلال': 1, 'سداسي': 1, 'برق': 1, 'مثلث': 1 };
  var ALL = SHAPES;
  SHAPES = SHAPES.filter(function (x) { return !DROP[x.n]; });
  function clamp(v, n) { v = v | 0; return v < 0 || v >= n ? 0 : v; }

  // شخصيات خاصة بأشكال محجوزة لها
  var SPECIALS = [];
  function renderSpecial(id) {
    var sp = SPECIALS.filter(function (x) { return x.id === id; })[0]; if (!sp) return '';
    var sh = ALL.filter(function (x) { return x.n === sp.shape; })[0], g = sh.g;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -40 1040 1060">' +
      '<g transform="translate(' + SH + ' ' + SH + ')" fill="' + sp.shadow + '">' + g + '</g>' +
      '<g fill="' + OL + '" stroke="' + OL + '" stroke-width="' + (T * 2) + '" stroke-linejoin="round">' + g + '</g>' +
      '<g fill="' + sp.fill + '">' + g + '</g>' + sp.draw() + '</svg>';
  }
  // إكسسوارات معتمدة ومرسومة بس مؤجلة (ما تطلع للاعبين لين نفعّلها)
  var RESERVED = {};
  var SHM = K.ACCS.indexOf('شماغ');
  var ACCS = K.ACCS.concat(['خنجر وزنار', 'عدسة بسلسلة', 'رقعة عين', 'لزقة جرح']), DAG = K.ACCS.length, MSB = -1, MON = K.ACCS.length + 1, BND = -1, PAT = K.ACCS.length + 2, BAN = K.ACCS.length + 3;
  function dagger(x, y, sc) {
    var k = '<g transform="translate(' + x + ' ' + y + ') rotate(-12) scale(' + (sc || .15) + ')">' +
      '<path d="M-110 -420 Q-150 -560 -60 -600 L60 -600 Q150 -560 110 -420 Q60 -330 0 -330 Q-60 -330 -110 -420 Z" fill="#F3E6C8" stroke="' + OL + '" stroke-width="70" stroke-linejoin="round"/>' +
      '<path d="M-90 -330 L90 -330 L110 -230 L-110 -230 Z" fill="#C9A227" stroke="' + OL + '" stroke-width="70" stroke-linejoin="round"/>' +
      '<path d="M-150 -230 L150 -230 Q185 120 150 340 Q130 480 210 560 Q260 590 290 545 Q320 650 190 690 Q-30 730 -110 430 Q-175 130 -150 -230 Z" fill="#D9D9DE" stroke="' + OL + '" stroke-width="75" stroke-linejoin="round"/>' +
      '<path d="M-100 -120 L100 -120 M-95 0 L100 0 M-90 120 L95 120" stroke="#9AA0A8" stroke-width="40"/>' +
      '<circle cx="0" cy="-60" r="50" fill="#C8202A" stroke="' + OL + '" stroke-width="30"/><circle cx="20" cy="240" r="50" fill="#2B7BD9" stroke="' + OL + '" stroke-width="30"/></g>';
    return k;
  }
  function misbaha(x, y, k) {
    k = k || 1;
    var b = '', n = 17, i, rx = 62 * k, ry = 115 * k;
    b += '<ellipse cx="' + x + '" cy="' + (y + ry) + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#7A3E12" stroke-width="' + (5 * k) + '"/>';
    for (i = 0; i < n; i++) { var t = -Math.PI / 2 + (i + .5) / n * Math.PI * 2; if (Math.abs(t - Math.PI / 2) < .25) continue; var bx = x + rx * Math.cos(t), byy = y + ry + ry * Math.sin(t);
      b += '<circle cx="' + bx.toFixed(1) + '" cy="' + byy.toFixed(1) + '" r="' + (15 * k) + '" fill="#E8A33A" stroke="' + OL + '" stroke-width="' + (7 * k) + '"/>'; }
    var by2 = y + ry * 2;
    b += '<path d="M' + x + ' ' + (by2 - 10 * k) + ' L' + x + ' ' + (by2 + 40 * k) + '" stroke="' + OL + '" stroke-width="' + (8 * k) + '"/>' +
      '<ellipse cx="' + x + '" cy="' + (by2 + 18 * k) + '" rx="' + (13 * k) + '" ry="' + (22 * k) + '" fill="#C9752A" stroke="' + OL + '" stroke-width="' + (7 * k) + '"/>' +
      '<path d="M' + (x - 18 * k) + ' ' + (by2 + 40 * k) + ' L' + (x - 26 * k) + ' ' + (by2 + 110 * k) + ' L' + (x + 26 * k) + ' ' + (by2 + 110 * k) + ' L' + (x + 18 * k) + ' ' + (by2 + 40 * k) + ' Z" fill="#B8212A" stroke="' + OL + '" stroke-width="' + (7 * k) + '" stroke-linejoin="round"/>';
    return '<g transform="rotate(-10 ' + x + ' ' + y + ')">' + b + '</g>';
  }
  function render(cfg, opts) {
    cfg = cfg || {}; opts = opts || {};
    var dag = (cfg.a | 0) === DAG, msb = (cfg.a | 0) === MSB, mon = (cfg.a | 0) === MON, bnd = false, pat = (cfg.a | 0) === PAT, ban = (cfg.a | 0) === BAN; if (dag || msb || mon || pat || ban) cfg = Object.assign({}, cfg, { a: 0 });
    if ((mon || pat) && K.FACES[cfg.f | 0] === 'كول') { mon = false; pat = false; }
    if (mon && K.FACES[cfg.f | 0] === 'كول') mon = false; // ما تنلبس فوق النظارة الشمسية
    // ١) تعارض: النظارة فوق نظارة "كول" الشمسية، نشيل النظارة
    if (K.ACCS[cfg.a | 0] === 'نظارة' && K.FACES[cfg.f | 0] === 'كول') cfg = Object.assign({}, cfg, { a: 0 });
    var sh = SHAPES[clamp(cfg.s, SHAPES.length)], col = COLORS[clamp(cfg.c, COLORS.length)];
    var sc = sh.sc || 1, rd = sh.rd || 0;
    var g = sh.g;
    var shadow = '<g transform="translate(' + SHX + ' ' + SHY + ')" fill="' + SHC + '" stroke="' + SHC + '" stroke-width="' + ((rd * 2 + T * 2) / sc) + '" stroke-linejoin="round">' + g + '</g>';
    var outline = '<g fill="' + OL + '" stroke="' + OL + '" stroke-width="' + ((rd * 2 + T * 2) / sc) + '" stroke-linejoin="round">' + g + '</g>';
    var fill = '<g fill="' + col[1] + '" stroke="' + col[1] + '" stroke-width="' + (rd * 2 / sc) + '" stroke-linejoin="round">' + g + '</g>';
    var f = sh.face, t = sh.top, kid = null;
    if ((cfg.a | 0) === SHM && sh.shm) {
      var arcTop = sh.shm[0] + (300 - G.TOPY) * sh.shm[2] + 45; kid = 'kc' + Math.random().toString(36).slice(2, 7);
      var clipDef = '<defs><clipPath id="' + kid + '"><rect x="-100" y="' + arcTop + '" width="1300" height="1300"/></clipPath></defs>';
      shadow = clipDef + '<g clip-path="url(#' + kid + ')">' + shadow; fill = fill + '</g>';
    }
    var fT = 'translate(' + f[0] + ' ' + f[1] + ') scale(' + f[2] + ') translate(' + (-G.CX) + ' ' + (-(G.EY + G.MY) / 2) + ')';
    // الإكسسوارات العريضة (سماعات، شماغ، عصابة) تاخذ عرض الشكل نفسه
    var WIDE = { 3: 1, 7: 1, 17: 1 }, kx = WIDE[cfg.a | 0] && t[3] ? t[3] / 3300 : t[2];
    var aT = 'translate(' + t[0] + ' ' + t[1] + ') scale(' + kx + ' ' + t[2] + ') translate(' + (-G.TOPX) + ' ' + (-G.TOPY) + ')';
    if ((cfg.a | 0) === SHM && sh.shm) aT = 'translate(' + t[0] + ' ' + sh.shm[0] + ') scale(' + sh.shm[1] + ' ' + sh.shm[2] + ') translate(' + (-G.TOPX) + ' ' + (-G.TOPY) + ')';
    var kc = ['', col[1], col[2]];
    var ac = K.accSvg(cfg.a || 0, kc, OL);
    ['back', 'front', 'onFace'].forEach(function (k) { if (ac[k]) ac[k] = ac[k].split('#58182E').join(OL); }); // حدود الإكسسوارات بلون حد اللعبة
    if (col[0] === 'أحمر') { // الإكسسوارات الحمراء (كاب، طربوش، قرون، عصابة) تغمق على اللون الأحمر عشان تبين
      ['back', 'front', 'onFace'].forEach(function (k) { if (ac[k]) ac[k] = ac[k].replace(/#E8323C|#C8202A|#D9262F|#B8212A|#B81D25|#9E1620/g, '#7A1420'); });
    }
    var fs = K.faceSvg(cfg.f || 0, OL);
    var A = cfg.a | 0, FN = K.FACES[cfg.f | 0], AN = K.ACCS[A];
    // ١) تعارض: النظارة فوق نظارة "كول" الشمسية، نشيل النظارة
    // ٢) زخارف التعبير اللي فوق الراس (فقاعات التفكير، علامة الزعل، نجمة الدوخة، ZZ، نقطة العرق) تتشال إذا فيه غطاء راس
    var HEADLESS = { 'بدون': 1, 'شنب': 1, 'نظارة': 1 };
    if (ban) fs = fs.replace(/<path d="[^"]*" fill="#FFE14D"[^>]*\/>/g, ''); // نجمة الدوخة مكانها نفس مكان اللزقة
    if ((A && !HEADLESS[AN] && !dag) || bnd) {
      fs = fs.replace(/<circle[^>]*fill="#fff"[^>]*\/>/g, '').replace(/<circle[^>]*fill="#fff"[^>]*stroke-width="45"\/>/g, '')
        .replace(/<path d="[^"]*" stroke="#E8323C" stroke-width="80"[^>]*\/>/g, '')
        .replace(/<path d="[^"]*" fill="#FFE14D"[^>]*\/>/g, '')
        .replace(/<text[^>]*>[^<]*<\/text>/g, '')
        .replace(/<path d="[^"]*" fill="#5BC8FF" stroke="[^"]*" stroke-width="40"\/>/g, '');
    }
    if (col[0] === 'أحمر') fs = fs.split('#E8323C').join('#FFF3E0'); // القلوب وعلامة الزعل تبين على الأحمر
    if (mon) { // عدسة وحدة على العين اليمين، وسلسلة ذهبية نازلة على الجنب (بإحداثيات الوجه)
      // العدسة تلحق العين اليمين لو التعبير يحرّكها
      var EO = { 'يفكر': [60, -60], 'معصب': [0, 30], 'زعلان': [0, 20] }, eo = EO[K.FACES[cfg.f | 0]] || [0, 0];
      var mx = G.CX + 430 + eo[0], my = G.EY + eo[1], mr = 250;
      // دمعة العين اليمين في "يضحك لين يبكي" تتغطى بالسلسلة، نشيلها
      fs = fs.replace(new RegExp('<path d="M' + (G.CX + 430 + 140) + ' [^"]*" fill="#5BC8FF"[^>]*/>'), '');
      // سلسلة حلقات ذهبية حقيقية على منحنى، كل حلقة ملفوفة عكس اللي قبلها
      var p0 = [mx + mr + 20, my + 40], p1 = [mx + mr + 20, my + 560], p2 = [mx + mr + 20, my + 1050], chain = '', N = 12, i;
      function bz(t) { var u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; }
      for (i = 0; i < N; i++) {
        var t = (i + .6) / (N + .4), p = bz(t), q = bz(Math.min(1, t + .01)), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
        var flat = i % 2 === 0;
        chain += '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="62" ry="' + (flat ? 34 : 14) + '" transform="rotate(' + ang.toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')" fill="none" stroke="' + OL + '" stroke-width="' + (flat ? 40 : 34) + '"/>' +
          '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="62" ry="' + (flat ? 34 : 14) + '" transform="rotate(' + ang.toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')" fill="none" stroke="' + (flat ? '#F2C94C' : '#C99A2E') + '" stroke-width="' + (flat ? 18 : 14) + '"/>';
      }
      // حلقة التعليق على الإطار، وقطعة التثبيت في آخر السلسلة
      fs += chain + '<circle cx="' + p0[0] + '" cy="' + p0[1] + '" r="38" fill="none" stroke="' + OL + '" stroke-width="40"/><circle cx="' + p0[0] + '" cy="' + p0[1] + '" r="38" fill="none" stroke="#F2C94C" stroke-width="18"/>' +
        '<rect x="' + (p2[0] - 45) + '" y="' + (p2[1] - 10) + '" width="90" height="150" rx="30" fill="#F2C94C" stroke="' + OL + '" stroke-width="34"/>' +
        '<circle cx="' + mx + '" cy="' + my + '" r="' + mr + '" fill="rgba(255,255,255,.3)" stroke="' + OL + '" stroke-width="95"/>' +
        '<circle cx="' + mx + '" cy="' + my + '" r="' + mr + '" fill="none" stroke="#E7C26A" stroke-width="45"/>' +
        '<path d="M' + (mx - 130) + ' ' + (my - 100) + ' Q' + (mx - 60) + ' ' + (my - 170) + ' ' + (mx + 40) + ' ' + (my - 160) + '" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round" opacity=".8"/>';
    }
    var face = '<g transform="' + fT + '">' + fs + (ac.onFace || '') + '</g>';
    var back = ac.back ? '<g transform="' + aT + '">' + ac.back + '</g>' : '';
    var front = ac.front ? '<g transform="' + aT + '">' + ac.front + '</g>' : '';
    var c2 = sh.two && cfg.c2 != null ? COLORS[clamp(cfg.c2, COLORS.length)][1] : null;
    var detail = sh.detail ? sh.detail(col, c2) : '';
    // الشماغ: يغطي راس الشكل كامل لين العقال، عشان ما يطلع حد الشكل من وراه
    if ((cfg.a | 0) === SHM) {
      var sy = sh.shm ? sh.shm[0] : t[1], sk = sh.shm ? sh.shm[2] : t[2];
      var agal = sy + (1300 - G.TOPY) * sk, pid = 'hp' + Math.random().toString(36).slice(2, 7), cid = 'hc' + pid;
      detail += '<defs><pattern id="' + pid + '" width="' + (240 * sk) + '" height="' + (240 * sk) + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="' + (240 * sk) + '" height="' + (240 * sk) + '" fill="#fff"/><path d="M0 ' + (120 * sk) + 'H' + (240 * sk) + 'M' + (120 * sk) + ' 0V' + (240 * sk) + '" stroke="#E8323C" stroke-width="' + (60 * sk) + '"/></pattern><clipPath id="' + cid + '"><rect x="-100" y="-100" width="1300" height="' + (agal + 100) + '"/></clipPath></defs>' +
        '<g clip-path="url(#' + cid + ')"><g fill="' + OL + '" stroke="' + OL + '" stroke-width="' + ((rd * 2 + T * 2) / sc) + '" stroke-linejoin="round">' + g + '</g><g fill="url(#' + pid + ')" stroke="url(#' + pid + ')" stroke-width="' + (rd * 2 / sc) + '" stroke-linejoin="round">' + g + '</g></g>';
    }
    if (kid) detail = '<g clip-path="url(#' + kid + ')">' + detail + '</g>';
    if (msb) { var mx = sh.msb ? sh.msb[0] : sh.belly[0] + 150, my = sh.msb ? sh.msb[1] : sh.belly[1] - 120; front += misbaha(mx, my, sh.msb ? sh.msb[2] : 1); }
    if (bnd) { // ربطة قرصان: تغطي راس الشكل لين فوق الحواجب، وعقدتها على اليمين
      var ey2 = f[1] + (G.EY - (G.EY + G.MY) / 2) * f[2], bl = ey2 - 520 * f[2], rc = col[0] === 'أحمر' ? '#7A1420' : '#D9262F', rk = col[0] === 'أحمر' ? '#5A0E18' : '#B81D25';
      var bc = 'bc' + Math.random().toString(36).slice(2, 7);
      var kx2 = t[0] + (t[3] || 600) * .47, ky2 = bl - 20;
      front = '<defs><clipPath id="' + bc + '"><rect x="-100" y="-100" width="1300" height="' + (bl + 100) + '"/></clipPath></defs>' +
        '<g clip-path="url(#' + bc + ')"><g fill="' + OL + '" stroke="' + OL + '" stroke-width="' + ((rd * 2 + T * 2) / sc) + '" stroke-linejoin="round">' + g + '</g><g fill="' + rc + '" stroke="' + rc + '" stroke-width="' + (rd * 2 / sc) + '" stroke-linejoin="round">' + g + '</g></g>' +
        '<defs><clipPath id="' + bc + 's">' + g + '</clipPath></defs><g clip-path="url(#' + bc + 's)"><path d="M-100 ' + (bl - T / 2) + ' L1200 ' + (bl - T / 2) + '" stroke="' + OL + '" stroke-width="' + T + '"/></g>' +
        '<path d="M' + (kx2 - 10) + ' ' + (ky2 - 5) + ' Q' + (kx2 + 120) + ' ' + (ky2 - 70) + ' ' + (kx2 + 170) + ' ' + (ky2 + 10) + ' Q' + (kx2 + 90) + ' ' + (ky2 + 40) + ' ' + (kx2 - 10) + ' ' + (ky2 + 20) + ' Z" fill="' + rc + '" stroke="' + OL + '" stroke-width="' + (T * .8) + '" stroke-linejoin="round"/>' +
        '<path d="M' + (kx2 - 5) + ' ' + (ky2 + 15) + ' Q' + (kx2 + 90) + ' ' + (ky2 + 110) + ' ' + (kx2 + 70) + ' ' + (ky2 + 210) + ' Q' + (kx2 + 20) + ' ' + (ky2 + 150) + ' ' + (kx2 - 25) + ' ' + (ky2 + 40) + ' Z" fill="' + rc + '" stroke="' + OL + '" stroke-width="' + (T * .8) + '" stroke-linejoin="round"/>' +
        '<circle cx="' + kx2 + '" cy="' + (ky2 + 10) + '" r="34" fill="' + rk + '" stroke="' + OL + '" stroke-width="' + (T * .8) + '"/>' + front;
    }
    if (pat) { // رقعة عين قرصان على العين اليمين، وخيطها مقصوص على حدود الشكل
      var EO2 = { 'يفكر': [60, -60], 'معصب': [0, 30], 'زعلان': [0, 20] }, eo2 = EO2[K.FACES[cfg.f | 0]] || [0, 0];
      var px = G.CX + 430 + eo2[0], py = G.EY + eo2[1], pc = 'pc' + Math.random().toString(36).slice(2, 7);
      var patch = '<path d="M' + (px - 300) + ' ' + (py - 180) + ' Q' + px + ' ' + (py - 280) + ' ' + (px + 300) + ' ' + (py - 180) + ' Q' + (px + 330) + ' ' + (py + 230) + ' ' + px + ' ' + (py + 290) + ' Q' + (px - 330) + ' ' + (py + 230) + ' ' + (px - 300) + ' ' + (py - 180) + ' Z" fill="#1A1A1E" stroke="' + OL + '" stroke-width="60" stroke-linejoin="round"/>' +
        '<path d="M' + (px - 180) + ' ' + (py - 120) + ' Q' + (px - 60) + ' ' + (py - 190) + ' ' + (px + 80) + ' ' + (py - 170) + '" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round" opacity=".35"/>';
      var strap = '<path d="M' + (G.CX - 2400) + ' ' + (G.EY - 1400) + ' L' + (px - 250) + ' ' + (py - 150) + ' M' + (px + 260) + ' ' + (py + 60) + ' L' + (G.CX + 2600) + ' ' + (G.EY + 600) + '" stroke="' + OL + '" stroke-width="90" stroke-linecap="round"/>' +
        '<path d="M' + (G.CX - 2400) + ' ' + (G.EY - 1400) + ' L' + (px - 250) + ' ' + (py - 150) + ' M' + (px + 260) + ' ' + (py + 60) + ' L' + (G.CX + 2600) + ' ' + (G.EY + 600) + '" stroke="#2B2B30" stroke-width="40" stroke-linecap="round"/>';
      front = '<defs><clipPath id="' + pc + '">' + g + '</clipPath></defs><g clip-path="url(#' + pc + ')"><g transform="' + fT + '">' + strap + '</g></g><g transform="' + fT + '">' + patch + '</g>' + front;
    }
    if (ban) { // لزقة جرح صغيرة على الجبهة من اليسار
      var bx = G.CX - 430 - 60, byy = G.EY - 360, lb = '';
      for (var di = 0; di < 3; di++) for (var dj = 0; dj < 2; dj++) lb += '<circle cx="' + (bx - 45 + di * 45) + '" cy="' + (byy - 22 + dj * 44) + '" r="11" fill="#C99A6A"/>';
      front += '<g transform="' + fT + '"><g transform="rotate(-28 ' + bx + ' ' + byy + ')">' +
        '<rect x="' + (bx - 230) + '" y="' + (byy - 80) + '" width="460" height="160" rx="80" fill="#F2C9A0" stroke="' + OL + '" stroke-width="45"/>' +
        '<rect x="' + (bx - 95) + '" y="' + (byy - 62) + '" width="190" height="124" rx="22" fill="#E8B386" stroke="' + OL + '" stroke-width="25"/>' + lb + '</g></g>';
    }
    if (dag) { // الخنجر مدسوس تحت زنار القبضاي الأحمر
      var by = sh.belly[1] - 10, zc = 'zn' + Math.random().toString(36).slice(2, 7);
      front += dagger(sh.belly[0], by + 18, (sh.belly[2] || .15)) +
        '<defs><clipPath id="' + zc + '">' + g + '</clipPath></defs><g clip-path="url(#' + zc + ')">' +
        '<path d="M-100 ' + (by - 25) + ' Q500 ' + (by - 55) + ' 1200 ' + (by - 25) + ' L1200 ' + (by + 35) + ' Q500 ' + (by + 5) + ' -100 ' + (by + 35) + ' Z" fill="#C8202A" stroke="' + OL + '" stroke-width="' + T + '"/>' +
        '<path d="M-100 ' + (by - 5) + ' Q500 ' + (by - 35) + ' 1200 ' + (by - 5) + ' M-100 ' + (by + 17) + ' Q500 ' + (by - 13) + ' 1200 ' + (by + 17) + '" fill="none" stroke="#E7C26A" stroke-width="9"/></g>';
    }
    var lith = sh.lith && (cfg.a | 0) === SHM;
    if (lith) { // لثام: طرف الشماغ ملفوف على الوجه تحت العيون
      var ey = f[1] + (G.EY - (G.EY + G.MY) / 2) * f[2], wt = ey + 150 * f[2] * 1.6, lp = 'lp' + Math.random().toString(36).slice(2, 7), lc = 'lc' + lp, sk2 = 0.2;
      front = '<defs><pattern id="' + lp + '" width="' + (240 * sk2) + '" height="' + (240 * sk2) + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="' + (240 * sk2) + '" height="' + (240 * sk2) + '" fill="#fff"/><path d="M0 ' + (120 * sk2) + 'H' + (240 * sk2) + 'M' + (120 * sk2) + ' 0V' + (240 * sk2) + '" stroke="#E8323C" stroke-width="' + (60 * sk2) + '"/></pattern><clipPath id="' + lc + '"><rect x="-100" y="' + wt + '" width="1300" height="' + (f[2] * 1600) + '"/></clipPath></defs>' +
        '<g clip-path="url(#' + lc + ')"><g fill="' + OL + '" stroke="' + OL + '" stroke-width="' + ((rd * 2 + T * 2) / sc) + '" stroke-linejoin="round">' + g + '</g><g fill="url(#' + lp + ')" stroke="url(#' + lp + ')" stroke-width="' + (rd * 2 / sc) + '" stroke-linejoin="round">' + g + '</g></g>' +
        '<defs><clipPath id="' + lc + 's">' + g + '</clipPath></defs><g clip-path="url(#' + lc + 's)"><g clip-path="url(#' + lc + ')"><path d="M-100 ' + (wt + 14) + ' Q500 ' + (wt + 44) + ' 1200 ' + (wt + 14) + '" fill="none" stroke="' + OL + '" stroke-width="' + T + '"/></g></g>' + front;
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -40 1040 1060" style="color:' + col[1] + '"' + (opts.size ? ' width="' + opts.size + '" height="' + opts.size + '"' : '') + '>' + (sh.backFront ? '' : back) + shadow + outline + fill + detail + (sh.backFront ? back : '') + face + front + '</svg>';
  }
  var API = { render: render, renderSpecial: renderSpecial, SPECIALS: SPECIALS.map(function (x) { return { id: x.id, name: x.name }; }), SHAPES: SHAPES.map(function (s) { return s.n; }), TWO_TONE: SHAPES.map(function (s) { return !!s.two; }), COLORS: COLORS, FACES: K.FACES, ACCS: ACCS.filter(function (n) { return !RESERVED[n]; }), RESERVED: Object.keys(RESERVED) };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.KhShapes = API;
})(this);
