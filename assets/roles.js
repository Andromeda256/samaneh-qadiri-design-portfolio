/* Dotted pictures for the roles section.
   Same grain as the logo: dots get brighter from top to bottom.
   Wide screens: one picture that re-forms for the role you are reading.
   Small screens: one picture above each role.
   Dots drift away under the mouse (or finger) and come back after it leaves. */
(function () {
  var TEAL = [73, 236, 210], AMBER = [242, 180, 92];
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each shape is drawn on a 400 x 400 canvas with round corners and round line ends.
  // teal() and amber() pick the dot colour, cut() erases and uncut() draws again.
  function box(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
  function line(g, width, points) {
    g.lineWidth = width; g.beginPath();
    points.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
    g.stroke();
  }
  function cut(g) { g.globalCompositeOperation = 'destination-out'; }
  function uncut(g) { g.globalCompositeOperation = 'source-over'; }

  var shapes = {
    qa: function (g, teal, amber) {           // a bug under a magnifier
      teal();
      [-1, 1].forEach(function (s) {
        function x(d) { return 176 + s * d; }
        line(g, 13, [[x(40), 152], [x(66), 140], [x(76), 118]]);
        line(g, 13, [[x(44), 188], [x(82), 188]]);
        line(g, 13, [[x(40), 222], [x(66), 234], [x(76), 256]]);
        line(g, 9, [[x(10), 92], [x(20), 72], [x(34), 66]]);
      });
      box(g, 126, 124, 100, 132, 50);
      box(g, 146, 82, 60, 52, 26);
      cut(g);
      line(g, 9, [[176, 146], [176, 262]]);
      line(g, 8, [[146, 134], [206, 134]]);
      [[150, 172], [202, 172], [152, 212], [200, 212]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 9, 0, 7); g.fill(); });
      uncut(g);
      amber();
      g.lineWidth = 24; g.beginPath(); g.arc(176, 172, 142, 0, 7); g.stroke();
      line(g, 46, [[296, 292], [352, 348]]);
    },
    ai: function (g, teal, amber) {           // a small neural network
      var layers = [[56, [90, 200, 310]], [196, [48, 149, 251, 352]], [338, [200]]];
      teal();
      for (var l = 0; l < 2; l++) layers[l][1].forEach(function (y1) {
        layers[l + 1][1].forEach(function (y2) { line(g, 7, [[layers[l][0], y1], [layers[l + 1][0], y2]]); });
      });
      layers.forEach(function (layer, n) {
        layer[1].forEach(function (y) {
          var r = n === 2 ? 48 : 32;
          cut(g); g.beginPath(); g.arc(layer[0], y, r + 9, 0, 7); g.fill(); uncut(g);
          if (n === 2) amber();
          g.beginPath(); g.arc(layer[0], y, r, 0, 7); g.fill();
        });
      });
    },
    video: function (g, teal, amber) {        // a film frame with a play mark
      teal();
      box(g, 20, 54, 360, 292, 44);
      cut(g);
      for (var x = 48; x < 340; x += 55) { box(g, x, 74, 32, 26, 10); box(g, x, 300, 32, 26, 10); }
      box(g, 42, 118, 316, 164, 30);
      uncut(g);
      box(g, 52, 128, 296, 144, 24);
      cut(g); g.beginPath(); g.arc(200, 200, 60, 0, 7); g.fill(); uncut(g);
      amber();
      g.beginPath(); g.moveTo(184, 170); g.lineTo(184, 230); g.lineTo(230, 200); g.closePath();
      g.lineWidth = 22; g.stroke(); g.fill();
    },
    product: function (g, teal, amber) {      // a board with one card moving on
      teal();
      box(g, 20, 46, 360, 308, 46);
      cut(g);
      box(g, 36, 108, 328, 230, 32);
      [58, 84, 110].forEach(function (x) { g.beginPath(); g.arc(x, 78, 8, 0, 7); g.fill(); });
      uncut(g);
      [[54, 126], [54, 194], [54, 262], [156, 126], [156, 194], [258, 126]].forEach(function (c) { box(g, c[0], c[1], 88, 54, 17); });
      g.save(); g.translate(298, 252); g.rotate(0.16);
      cut(g); box(g, -66, -46, 132, 92, 30); uncut(g);
      amber(); box(g, -54, -34, 108, 68, 21);
      g.restore();
    },
    data: function (g, teal, amber) {         // rows of data, checked
      teal();
      [[58, 340, 210], [158, 340, 250], [258, 184, 0]].forEach(function (row) {
        var y = row[0];
        box(g, 24, y, row[1], 84, 38);
        cut(g);
        g.beginPath(); g.arc(68, y + 42, 13, 0, 7); g.fill();
        if (row[2]) line(g, 16, [[106, y + 42], [row[2], y + 42]]);
        uncut(g);
      });
      amber();
      line(g, 38, [[244, 306], [284, 344], [350, 272]]);
    }
  };

  // Spread `count` dots evenly inside a shape, with a little noise
  function sample(name, count) {
    var c = document.createElement('canvas'); c.width = c.height = 400;
    var g = c.getContext('2d', { willReadFrequently: true });
    g.lineCap = g.lineJoin = 'round';
    function use(color) { return function () { g.fillStyle = g.strokeStyle = color; }; }
    shapes[name](g, use('#0ff'), use('#f00'));
    var px = g.getImageData(0, 0, 400, 400).data, area = 0, dots = [];
    for (var i = 3; i < px.length; i += 4) if (px[i] > 128) area++;
    var step = Math.sqrt(area / count);
    for (var y = 0; y < 400; y += step) for (var x = 0; x < 400; x += step) {
      var dx = x + (Math.random() - 0.5) * step * 1.1, dy = y + (Math.random() - 0.5) * step * 1.1;
      var p = (Math.round(dy) * 400 + Math.round(dx)) * 4;
      if (dx >= 0 && dy >= 0 && dx < 399 && dy < 399 && px[p + 3] > 128) dots.push({ x: dx, y: dy, amber: px[p] > 128 ? 1 : 0 });
    }
    for (var n = dots.length - 1; n > 0; n--) {      // shuffle, so any part of the list covers the whole shape
      var k = Math.random() * (n + 1) | 0, s = dots[n]; dots[n] = dots[k]; dots[k] = s;
    }
    for (var m = 0; dots.length < count; m++) dots.push(dots[m]);
    return dots.slice(0, count);
  }

  var ROOM = 60;           // empty space around the picture, so leaving dots are not cut off
  var AWAY = 105;          // how far around the pointer dots leave, on the 400 x 400 canvas
  var BACK = 700;          // they return this many ms after the pointer has gone

  // One canvas that shows a role picture made of `count` dots
  function Picture(canvas, count, dotSize) {
    var g, dots = [], goal = null, raf = 0, onScreen = false;
    var pointer = null, cache = {};
    for (var i = 0; i < count; i++) dots.push({
      x: Math.random() * 400, y: Math.random() * 400, amber: 0, gone: 0, until: 0,
      light: Math.random(), size: dotSize * (0.75 + Math.random() * 0.6), speed: 0.05 + Math.random() * 0.09,
      turn: Math.random() * 6.2832, far: 30 + Math.random() * 80
    });

    function fit() {
      var dpr = Math.min(2, window.devicePixelRatio || 1), size = canvas.clientWidth;
      canvas.width = canvas.height = size * dpr;
      g = canvas.getContext('2d');
      var scale = dpr * size / (400 + 2 * ROOM);
      g.setTransform(scale, 0, 0, scale, ROOM * scale, ROOM * scale);
    }

    function draw(now) {
      raf = 0;
      g.clearRect(-ROOM, -ROOM, 400 + 2 * ROOM, 400 + 2 * ROOM);
      var busy = !!pointer;
      for (var i = 0; i < count; i++) {
        var d = dots[i], t = goal[i], k = still ? 1 : d.speed;
        if (pointer) {
          var dx = t.x - pointer.x, dy = t.y - pointer.y;
          if (dx * dx + dy * dy < AWAY * AWAY) d.until = now + BACK;
        }
        var away = now < d.until;
        d.gone += ((away ? 1 : 0) - d.gone) * (still ? 1 : away ? 0.16 : 0.07);
        var tx = t.x + Math.cos(d.turn) * d.far * d.gone, ty = t.y + Math.sin(d.turn) * d.far * d.gone;
        d.x += (tx - d.x) * k * (away ? 2 : 1); d.y += (ty - d.y) * k * (away ? 2 : 1);
        d.amber += (t.amber - d.amber) * k;
        if (away || d.gone > 0.01 || Math.abs(tx - d.x) + Math.abs(ty - d.y) > 0.3) busy = true;
        if (d.gone < 0.97) dot(g, d.x, d.y, d.amber, d.light, d.size, 1 - d.gone);
      }
      if (busy && onScreen) raf = requestAnimationFrame(draw);
    }
    function kick() { if (!raf && onScreen && goal) raf = requestAnimationFrame(draw); }

    function move(e) {
      var b = canvas.getBoundingClientRect(), all = 400 + 2 * ROOM;
      pointer = { x: (e.clientX - b.left) / b.width * all - ROOM, y: (e.clientY - b.top) / b.height * all - ROOM };
      kick();
    }
    function leave() { pointer = null; kick(); }
    canvas.addEventListener('pointerdown', move);
    canvas.addEventListener('pointermove', move);
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) {
      canvas.addEventListener(n, function (e) { if (n !== 'pointerup' || e.pointerType !== 'mouse') leave(); });
    });
    new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; kick(); }).observe(canvas);

    this.show = function (name) { goal = cache[name] || (cache[name] = sample(name, count)); kick(); };
    this.resize = function () { if (canvas.clientWidth) { fit(); kick(); } };
    this.resize();
  }

  function dot(g, x, y, amber, light, size, alpha) {
    var c = [0, 1, 2].map(function (i) { return Math.round(TEAL[i] + (AMBER[i] - TEAL[i]) * amber); });
    var a = amber > 0.5 ? 0.55 + 0.45 * light : Math.min(1, (0.22 + 0.78 * Math.max(0, Math.min(400, y)) / 400) * (0.45 + 0.75 * light));
    g.fillStyle = 'rgba(' + c + ',' + (a * alpha).toFixed(2) + ')';
    g.beginPath(); g.arc(x, y, size / 2, 0, 6.2832); g.fill();
  }

  var roles = Array.prototype.slice.call(document.querySelectorAll('.role'));
  var mainCanvas = document.querySelector('.role-art canvas');
  var main = null, small = null, active = null;

  function onScroll() {
    // the role nearest to 45% of the screen height
    var lineY = innerHeight * 0.45, best = null, gap = Infinity;
    roles.forEach(function (r) {
      var b = r.getBoundingClientRect(), d = Math.max(b.top - lineY, lineY - b.bottom, 0);
      if (d < gap) { gap = d; best = r; }
    });
    if (best === active) return;
    active = best;
    roles.forEach(function (r) { r.classList.toggle('active', r === best); });
    main.show(best.dataset.role);
  }

  function setup() {
    if (mainCanvas.clientWidth) {
      if (main) main.resize(); else main = new Picture(mainCanvas, 2000, 5);
      onScroll();
    } else if (small) {
      small.forEach(function (p) { p.resize(); });
    } else {
      small = roles.map(function (r) {
        var p = new Picture(r.querySelector('.role-glyph'), 800, 8);
        p.show(r.dataset.role);
        return p;
      });
    }
  }

  addEventListener('scroll', function () { if (main && mainCanvas.clientWidth) onScroll(); }, { passive: true });
  addEventListener('resize', setup);
  setup();
})();
