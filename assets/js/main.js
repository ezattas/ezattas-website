/* eZattas: comportamento do site, sem dependências */
(function () {
  "use strict";
  var calmo = matchMedia("(prefers-reduced-motion: reduce)"), $ = function (i) { return document.getElementById(i); }, TAU = Math.PI * 2, NS = "http://www.w3.org/2000/svg";
  document.querySelectorAll("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
  function svg(tag, a, pai) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); pai.appendChild(e); return e; }
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sua(t) { return t * t * (3 - 2 * t); }
  // acaso com semente, para os desenhos serem sempre os mesmos
  var sem = 20261; function R() { sem = (sem * 48271) % 2147483647; return sem / 2147483647; }
  function G() { return (R() + R() + R() + R() - 2) * 0.87; }

  // chama passo(dt, t) em segundos, só com o elemento na tela, a aba visível e movimento permitido
  function anima(el, passo) {
    var visivel = false, id = 0, antes = 0;
    function quadro(t) { id = requestAnimationFrame(quadro); passo(Math.min(0.05, (t - antes) / 1000 || 0), t / 1000); antes = t; }
    function avalia() { var liga = visivel && !document.hidden && !calmo.matches; if (liga && !id) { antes = performance.now(); id = requestAnimationFrame(quadro); } if (!liga && id) { cancelAnimationFrame(id); id = 0; } }
    new IntersectionObserver(function (e) { visivel = e[e.length - 1].isIntersecting; avalia(); }).observe(el);
    document.addEventListener("visibilitychange", avalia); calmo.addEventListener("change", avalia);
  }
  // posição do toque no sistema do desenho; corte = desenho que preenche a peça
  function local(e, el, w, h, corte) { var b = el.getBoundingClientRect(), k = Math[corte ? "max" : "min"](b.width / w, b.height / h); return [(e.clientX - b.left - (b.width - w * k) / 2) / k, (e.clientY - b.top - (b.height - h * k) / 2) / k]; }

  /* ---------- Cabeçalho ---------- */
  var topo = document.querySelector(".site-header"), menu = [].slice.call(topo.querySelectorAll("nav a"));
  function rolou() { topo.classList.toggle("rolou", scrollY > 8); } addEventListener("scroll", rolou, { passive: true }); rolou();
  var vigia = new IntersectionObserver(function (es) { es.forEach(function (e) { menu.forEach(function (a) { if (a.hash === "#" + e.target.id) { if (e.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); } }); }); }, { rootMargin: "-45% 0px -54% 0px" });
  menu.forEach(function (a) { vigia.observe(document.querySelector(a.hash)); });

  /* ---------- Formas de pontos: [x, y, z, cor] em -1..1 ---------- */
  function ruido() { return [G() * 2.2, G() * 1.3, G(), (R() * 3) | 0]; }
  function olho(i, N) {
    var u = i / N, a, r;
    if (u < 0.32) { var x = R() * 2 - 1, cima = R() < 0.55, k = Math.pow(1 - x * x, 0.8); return [x * 1.12, (cima ? -0.56 : 0.46) * k + G() * 0.016, 0, cima ? 3 : 1]; }
    a = Math.round(R() * 46) / 46 * TAU; r = 0.17 + Math.pow(R(), 0.8) * 0.25; if (u > 0.86) { a = R() * TAU; r = R() < 0.6 ? 0.425 : 0.165; }
    return [Math.cos(a) * r, Math.sin(a) * r - 0.03, 0.06, r > 0.42 ? 3 : r < 0.21 ? 4 : r < 0.32 ? 2 : 1, 1];
  }
  function linha(i, N) { var x = R() * 2.3 - 1.15, perto = i < N * 0.42, y = -0.42 * Math.sin(x * 3 + 0.35) - x * 0.12; return [x, y + (perto ? 0 : G() * 0.4), perto ? 0.1 : G() * 0.5, perto ? 4 : (R() * 3) | 0]; }
  // sorteia pontos dentro de um desenho feito num canvas escondido; a cor sai da tinta usada
  function amostra(larg, alt, pinta, esc, prof) {
    var o = document.createElement("canvas"); o.width = larg; o.height = alt;
    var x = o.getContext("2d", { willReadFrequently: true }); pinta(x);
    var d = x.getImageData(0, 0, larg, alt).data, l = [];
    for (var j = 0; j < larg * alt; j++) if (d[j * 4 + 3] > 128) l.push(j);
    return function () {
      var j = l[(R() * l.length) | 0], t = d[j * 4];
      return [((j % larg) + R() - larg / 2) * esc, (((j / larg) | 0) + R() - alt / 2) * esc, prof ? prof(j % larg, (j / larg) | 0) : G() * 0.12, t > 220 ? 4 : t > 160 ? 3 : t > 100 ? 2 : t > 50 ? 1 : 0];
    };
  }
  var LOBOS = [["M300 36C205 34 108 78 68 168C44 228 56 286 104 304C146 318 190 300 228 276C246 264 262 252 268 236C262 190 296 150 290 108C288 82 298 60 300 36Z", -0.42], ["M314 36C392 36 452 62 490 112C470 150 452 180 440 222C392 214 330 226 282 240C278 196 310 156 304 112C302 84 312 60 314 36Z", 0.25], ["M500 124C540 170 556 226 540 276C530 306 500 320 470 312C456 290 448 262 452 232C462 186 482 154 500 124Z", 0.9], ["M436 236C392 228 330 240 284 254C240 272 200 304 168 316C150 326 150 350 172 366C212 394 290 396 350 380C400 368 446 346 458 318C446 294 436 266 436 236Z", -0.25], ["M470 328C500 332 528 322 536 308C552 340 540 384 500 400C456 414 410 404 396 380C430 368 456 352 470 328Z", 0.42, 9], ["M340 396C362 392 376 386 386 384C394 402 404 412 416 416C404 440 396 470 398 500L352 500C356 460 350 425 340 396Z", 1.4, 10]];
  function cerebro() {
    return amostra(600, 520, function (x) {
      LOBOS.forEach(function (l, k) {
        var p = l[2] || 19; x.save(); x.clip(new Path2D(l[0])); x.translate(300, 230); x.rotate(l[1]); x.lineWidth = p * 0.42;
        for (var y = -420, n = 0; y < 420; y += p, n++) {
          x.strokeStyle = ["#111", "#444", "#777", "#444", "#bbb"][(n + k) % 5]; x.beginPath();
          for (var q = -420; q < 420; q += 8) x.lineTo(q, y + Math.sin(q / 15 + y * 0.02 + k) * p * 0.42);
          x.stroke();
        }
        x.restore();
      });
    }, 0.0038, function (x, y) { var a = (x - 300) / 260, b = (y - 220) / 210; return Math.sqrt(Math.max(0, 1 - a * a - b * b)) * (R() < 0.5 ? 0.55 : -0.55); });
  }
  // sistema de Lorenz: regras simples, caminho imprevisível
  var lor = (function () { var x = 0.1, y = 0, z = 0, l = [], t = 0.006; for (var i = 0; i < 9000; i++) { var a = 10 * (y - x), b = x * (28 - z) - y, d = x * y - 8 / 3 * z; x += a * t; y += b * t; z += d * t; if (i > 600) l.push([(x + y) / 34, (25 - z) / 23, (y - x) / 22]); } return l; })();
  function caos(i) { var k = (R() * lor.length) | 0, p = lor[k]; return [p[0] * 0.8, p[1] * 0.8, p[2] * 0.8, i % 17 === 0 ? 4 : i % 5 === 0 ? 3 : i % 3, k]; }
  function porque() { return amostra(600, 240, function (x) { x.fillStyle = "#fff"; x.font = "600 200px Sora, sans-serif"; x.textAlign = "center"; x.fillText("why", 300, 150); }, 0.0045); }

  var CORES = ["#2b4fd0", "#3f6bff", "#7d9bff", "#b4c5ff", "#ffffff"], ALFA = [0.45, 0.8, 1];
  // campo de pontos em um canvas; devolve a função que troca a forma
  function campo(tela, N, geradores, lugar) {
    var c = tela.getContext("2d"), W = 0, H = 0, L = {}, de = 0, para = 0, T = 1, mx = 0, my = 0, dentro = false, sx = 0, sy = 0;
    var formas = geradores.map(function (f) { var l = []; for (var i = 0; i < N; i++) l.push(f(i, N)); return l; });
    var px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), at = new Float32Array(N), tm = new Float32Array(N), fs = new Float32Array(N);
    for (var i = 0; i < N; i++) { px[i] = G() * 2.4; py[i] = G() * 1.5; at[i] = R(); tm[i] = 0.7 + R() * 0.8; fs[i] = R() * TAU; }
    function mede() { var d = Math.min(devicePixelRatio || 1, 2); W = tela.clientWidth; H = tela.clientHeight; tela.width = W * d; tela.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); L = lugar(W, H); }
    var area = tela.parentNode;
    area.addEventListener("pointermove", function (e) { var b = tela.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; dentro = true; }, { passive: true });
    area.addEventListener("pointerleave", function () { dentro = false; });
    function desenha(dt, s) {
      T = Math.min(1, T + dt / 1.7); var parado = !dt, k = parado ? 1 : 1 - Math.exp(-dt * 6), kc = 1 - Math.exp(-dt * 24), A = formas[de], B = formas[para], vista = [], q, i;
      sx += ((dentro ? lim((mx - L.x) / W, -0.5, 0.5) : 0) - sx) * 0.05; sy += ((dentro ? lim((my - L.y) / H, -0.5, 0.5) : 0) - sy) * 0.05;
      var ang = Math.sin(s * 0.25) * 0.16 + sx * 0.7, inc = -sy * 0.35, ca = Math.cos(ang), sa = Math.sin(ang), ci = Math.cos(inc), si = Math.sin(inc), ox = lim(sx * 0.8, -0.24, 0.24), oy = lim(sy * 0.35, -0.1, 0.1);
      for (q = 0; q < 15; q++) vista.push([]);
      function ponto(f, i) { var p = f[i]; return geradores[f === A ? de : para] === caos ? lor[(p[4] + (s * 38 | 0)) % lor.length].map(function (v) { return v * 0.8; }) : p; }
      for (i = 0; i < N; i++) {
        var g = sua(lim(T * 1.6 - at[i] * 0.6, 0, 1)), F = g < 0.5 ? A : B, ger = geradores[g < 0.5 ? de : para], b = ponto(B, i), a = g < 1 ? ponto(A, i) : b, w = tm[i];
        var x = a[0] + (b[0] - a[0]) * g, y = a[1] + (b[1] - a[1]) * g, z = a[2] + (b[2] - a[2]) * g, r = Math.sin(g * Math.PI) * 0.35; x += Math.cos(fs[i] + g * 3) * r; y += Math.sin(fs[i] + g * 3) * r;
        if (ger === olho && F[i][4]) { x += ox; y += oy; var pal = Math.pow(Math.max(0, 1 - x * x / 1.25), 0.8); if (g === 1 && (y < -0.54 * pal || y > 0.45 * pal)) w = 0; }
        x += Math.sin(s * 0.5 + fs[i]) * 0.006; y += Math.cos(s * 0.43 + fs[i] * 2) * 0.006;
        if (tela.id === "cerebro") w *= 0.8 + Math.pow(0.5 + 0.5 * Math.sin(s * 1.7 - x * 4.2 + y * 2), 6) * 0.95; // pulsos
        var kk = ger === caos && g === 1 && !parado ? kc : k; px[i] += (x - px[i]) * kk; py[i] += (y - py[i]) * kk; pz[i] += (z - pz[i]) * kk; if (!w) continue;
        var X = px[i] * ca + pz[i] * sa, Z = pz[i] * ca - px[i] * sa, Y = py[i] * ci - Z * si, e = 1 / (1 - Z * 0.28), u = L.x + X * L.e * e, v = L.y + Y * L.e * e;
        if (dentro && ger !== olho) { var dx = u - mx, dy = v - my, dd = Math.sqrt(dx * dx + dy * dy) || 1; if (dd < 110) { var m = (1 - dd / 110) * 34; u += dx / dd * m; v += dy / dd * m; } }
        vista[F[i][3] * 3 + (Z < -0.2 ? 0 : Z < 0.15 ? 1 : 2)].push(u, v, Math.max(1.3, w * e * L.p));
      }
      c.clearRect(0, 0, W, H);
      for (q = 0; q < 15; q++) {
        var p = vista[q]; if (!p.length) continue; c.globalAlpha = ALFA[q % 3]; c.fillStyle = CORES[(q / 3) | 0]; c.beginPath();
        for (var j = 0; j < p.length; j += 3) { var t = p[j + 2], h = t / 2; if (c.roundRect) c.roundRect(p[j] - h, p[j + 1] - h, t, t, [h, 0, h, 0]); else c.rect(p[j] - h, p[j + 1] - h, t, t); } c.fill();
      }
    }
    new ResizeObserver(function () { mede(); desenha(0, 3); }).observe(tela); mede(); if (calmo.matches) desenha(0, 3); anima(tela, desenha);
    return function (n) { if (n === para) return; de = para; para = n; T = calmo.matches ? 1 : 0; if (calmo.matches) desenha(0, 3); };
  }

  function comeca() {
    var fino = innerWidth < 900;
    var troca = campo($("cerebro"), fino ? 1700 : 3400, [ruido, cerebro()], function (W, H) { return W > 900 ? { x: W * 0.71, y: H * 0.52, e: Math.min(W * 0.255, H * 0.5), p: 3.1 } : { x: W / 2, y: H * 0.34, e: Math.min(W * 0.42, H * 0.29), p: 2.4 }; });
    troca(1);
    var mostra = campo($("formas"), fino ? 1100 : 1700, [olho, linha, caos, porque()], function (W, H) { return { x: W / 2, y: H / 2, e: Math.min(W * 0.42, H * 0.56), p: fino ? 2.4 : 3 }; });
    var bs = [].slice.call(document.querySelectorAll(".lista button"));
    bs.forEach(function (b, i) { function vai() { bs.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); }); mostra(i); } b.addEventListener("click", vai); b.addEventListener("focus", vai); b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") vai(); }); });
  }
  Promise.race([document.fonts.load("600 190px Sora", "why"), new Promise(function (r) { setTimeout(r, 1200); })]).then(comeca, comeca);

  /* ---------- Regressão: mínimos quadrados, recalculada a cada ponto ---------- */
  (function () {
    var el = $("reg"), pts = [], cur = null, alvo = [], M = 6, N = 80, curva, gp;
    for (var i = 0; i < 20; i++) { var x = -0.93 + i * 0.098; pts.push([x, 0.5 * Math.sin(2.7 * x + 0.4) + G() * 0.22]); }
    curva = svg("path", { "class": "curva" }, el); gp = svg("g", {}, el);
    function X(x) { return 350 + x * 350; } function Y(y) { return 200 - y * 190; }
    function bola(p, meu) { svg("circle", { cx: X(p[0]), cy: Y(p[1]), r: 9, "class": meu ? "meu" : "" }, gp); }
    function ajusta() {
      var A = [], i, j, k; for (i = 0; i < M; i++) { A[i] = []; for (j = 0; j <= M; j++) A[i][j] = i === j ? 1e-3 : 0; }
      pts.forEach(function (p) { for (i = 0; i < M; i++) { for (j = 0; j < M; j++) A[i][j] += Math.pow(p[0], i + j); A[i][M] += p[1] * Math.pow(p[0], i); } });
      for (i = 0; i < M; i++) { for (k = i, j = i + 1; j < M; j++) if (Math.abs(A[j][i]) > Math.abs(A[k][i])) k = j; var t = A[i]; A[i] = A[k]; A[k] = t; for (k = 0; k < M; k++) if (k !== i) { var q = A[k][i] / A[i][i]; for (j = i; j <= M; j++) A[k][j] -= q * A[i][j]; } }
      for (i = 0; i <= N; i++) { var x = -1 + 2 * i / N, s = 0; for (j = M; j--;) s = s * x + A[j][M] / A[j][j]; alvo[i] = s; }
      if (!cur || calmo.matches) { cur = alvo.slice(); traca(); }
    }
    function traca() { curva.setAttribute("d", cur.map(function (y, i) { return (i ? "L" : "M") + (i / N * 700).toFixed(1) + " " + Y(y).toFixed(1); }).join("")); }
    pts.forEach(function (p) { bola(p); }); ajusta();
    el.addEventListener("click", function (e) { var q = local(e, el, 700, 400, true), p = [lim((q[0] - 350) / 350, -1, 1), lim((200 - q[1]) / 190, -1, 1)]; pts.push(p, p, p); bola(p, 1); if (pts.length > 80) { pts.splice(20, 3); gp.children[20].remove(); } ajusta(); });
    anima(el, function (dt) { var k = 1 - Math.exp(-dt * 6), m = 0; for (var i = 0; i <= N; i++) { var d = alvo[i] - cur[i]; cur[i] += d * k; m = Math.max(m, Math.abs(d)); } if (m > 1e-4) traca(); });
  })();

  /* ---------- Difusão: uma forma sai do ruído ---------- */
  (function () {
    var el = $("dif"), c = el.getContext("2d"), n = 24, alvos, vis = [], t = 0, W, H;
    function mapa(pinta) { var o = document.createElement("canvas"); o.width = o.height = n; var x = o.getContext("2d"); pinta(x); var d = x.getImageData(0, 0, n, n).data, l = []; for (var i = 0; i < n * n; i++) l.push(d[i * 4 + 3] / 255 * (d[i * 4] / 255)); return l; }
    alvos = [
      mapa(function (x) { x.scale(n / 100, n / 100); x.fillStyle = "#999"; x.fill(new Path2D("M10 38A26 26 0 0 1 36 12H72V32A26 26 0 0 1 46 58H10Z")); x.fillStyle = "#fff"; x.fill(new Path2D("M28 68A26 26 0 0 1 54 42H90V62A26 26 0 0 1 64 88H28Z")); }),
      mapa(function (x) { x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.ellipse(12, 12, 10, 6, 0, 0, TAU); x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.arc(12, 12, 3.4, 0, TAU); x.fill(); }),
      mapa(function (x) { x.strokeStyle = "#fff"; x.lineWidth = 2.6; x.beginPath(); x.arc(12, 8, 4.6, Math.PI, TAU * 1.12); x.quadraticCurveTo(12, 13, 12, 16); x.stroke(); x.fillStyle = "#fff"; x.fillRect(10.6, 18.6, 2.8, 2.8); })];
    for (var i = 0; i < n * n; i++) vis.push([Math.random(), Math.random()]);
    function mede() { var d = Math.min(devicePixelRatio || 1, 2); W = el.clientWidth; H = el.clientHeight; el.width = W * d; el.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
    function pinta() {
      var f = t % 9, a = alvos[(t / 9 | 0) % 3], q = sua(lim(f < 6.5 ? (f - 0.6) / 3.8 : 1 - (f - 7.4) / 1.4, 0, 1)), cel = Math.min(W, H) * 0.86 / n, x0 = (W - cel * n) / 2, y0 = (H - cel * n) / 2;
      c.clearRect(0, 0, W, H);
      for (var i = 0; i < n * n; i++) { var v = vis[i][0] * (1 - q) * 0.75 + a[i] * q; if (v < 0.06) continue; var s = cel * (0.25 + v * 0.65), x = x0 + (i % n + 0.5) * cel - s / 2, y = y0 + ((i / n | 0) + 0.5) * cel - s / 2; c.fillStyle = v > 0.8 ? "#b4c5ff" : v > 0.45 ? "#3f6bff" : "#263f8c"; c.beginPath(); if (c.roundRect) c.roundRect(x, y, s, s, [s / 2, 0, s / 2, 0]); else c.rect(x, y, s, s); c.fill(); }
    }
    new ResizeObserver(function () { mede(); pinta(); }).observe(el); mede(); t = 5.5; pinta();
    anima(el, function (dt) { t += dt; for (var i = 0; i < vis.length; i++) { var v = vis[i]; v[0] += (v[1] - v[0]) * dt * 7; if (Math.random() < dt * 5) v[1] = Math.random(); } pinta(); });
  })();

  /* ---------- Palavras: proximidade como significado ---------- */
  (function () {
    var el = $("pal"), D = [["rain", 110, 95, "a"], ["river", 175, 165, "a"], ["sea", 75, 205, "a"], ["doubt", 420, 85, "b"], ["question", 455, 165, "b"], ["why", 350, 150, "b"], ["seed", 215, 315, "c"], ["leaf", 330, 335, "c"], ["tree", 290, 260, "c"]], L = [];
    D.forEach(function (a, i) { D.forEach(function (b, j) { if (j > i && a[3] === b[3]) L.push([i, j, svg("line", {}, el)]); }); });
    var T = D.map(function (d) { var t = svg("text", { "class": d[3] }, el); t.textContent = d[0]; return t; }), P = D.map(function (d) { return [d[1], d[2]]; }), rato = null;
    el.addEventListener("pointermove", function (e) { rato = local(e, el, 560, 400); }); el.addEventListener("pointerleave", function () { rato = null; });
    function poe(dt, s) {
      D.forEach(function (d, i) { var x = d[1] + Math.sin(s * 0.5 + i * 2.1) * 13, y = d[2] + Math.cos(s * 0.42 + i * 1.7) * 11; if (rato) { var dx = rato[0] - x, dy = rato[1] - y, m = 26 * Math.exp(-(dx * dx + dy * dy) / 26000); x += dx / 110 * m; y += dy / 110 * m; } var k = dt ? 1 - Math.exp(-dt * 4) : 1; P[i][0] += (x - P[i][0]) * k; P[i][1] += (y - P[i][1]) * k; T[i].setAttribute("x", P[i][0].toFixed(1)); T[i].setAttribute("y", P[i][1].toFixed(1)); });
      L.forEach(function (l) { var a = P[l[0]], b = P[l[1]], dx = b[0] - a[0], dy = b[1] - 7 - a[1] + 7, h = Math.hypot(dx, dy), f = 0.3; l[2].setAttribute("x1", a[0] + dx * f); l[2].setAttribute("y1", a[1] - 7 + dy * f); l[2].setAttribute("x2", b[0] - dx * f); l[2].setAttribute("y2", b[1] - 7 - dy * f); });
    }
    poe(0, 0); anima(el, poe);
  })();

  /* ---------- Descida: esferas procurando o ponto mais baixo ---------- */
  (function () {
    var el = $("des"), B = [], espera = 0;
    function f(x) { var u = (x - 350) / 175; return 262 - 62 * Math.cos(u * 3.1 + 0.6) * 0.9 - 30 * u * u * 0.9 + 26 * u - (Math.abs(u) > 1.25 ? Math.pow(Math.abs(u) - 1.25, 2) * 260 : 0); }
    var d = ""; for (var x = 0; x <= 700; x += 7) d += (x ? "L" : "M") + x + " " + f(x).toFixed(1);
    svg("path", { "class": "chao", d: d + "V400H0Z" }, el); svg("path", { "class": "borda", d: d }, el);
    var fundo = 0, xf = 0; for (x = 40; x < 660; x++) if (f(x) > fundo) { fundo = f(x); xf = x; }
    function solta(x) { B.push({ x: x, v: 0, i: 0, e: svg("circle", { r: 13 }, el) }); if (B.length > 9) B.shift().e.remove(); }
    function poe() { B.forEach(function (b) { var m = (f(b.x + 1) - f(b.x - 1)) / 2, n = Math.hypot(m, 1); b.e.setAttribute("cx", (b.x + m / n * 14).toFixed(1)); b.e.setAttribute("cy", (f(b.x) - 14 / n).toFixed(1)); }); }
    [60, 470, xf].forEach(solta); poe();
    el.addEventListener("click", function (e) { solta(lim(local(e, el, 700, 400, true)[0], 25, 675)); poe(); });
    anima(el, function (dt) {
      B.forEach(function (b) { var m = (f(b.x + 1) - f(b.x - 1)) / 2; b.v += m * 620 * dt / (1 + m * m); b.v *= Math.exp(-dt * 1.15); b.x = lim(b.x + b.v * dt, 20, 680); b.i = Math.abs(b.v) < 4 && Math.abs(m) < 0.08 ? b.i + dt : 0; b.e.setAttribute("class", b.i > 0.6 && Math.abs(b.x - xf) > 40 ? "preso" : ""); });
      espera += dt; if (espera > 5) { espera = 0; solta(30 + Math.random() * 640); } poe();
    });
  })();

  /* ---------- Rede: um neurônio dispara e o sinal segue ---------- */
  (function () {
    var el = $("red"), C = [4, 6, 6, 5, 3], nos = [], S = [], espera = 0;
    C.forEach(function (q, i) { for (var j = 0; j < q; j++) nos.push({ c: i, x: 60 + i * 125, y: 205 + (j - (q - 1) / 2) * 60, t: 0 }); });
    nos.forEach(function (a) { a.s = nos.filter(function (b) { return b.c === a.c + 1 && Math.abs(b.y - a.y) < 130; }); a.s.forEach(function (b) { svg("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y }, el); }); });
    var gs = svg("g", {}, el); nos.forEach(function (n) { n.e = svg("circle", { "class": "n", cx: n.x, cy: n.y, r: 13 }, el); });
    function dispara(n) { n.t = 0.35; n.e.setAttribute("class", "n on"); if (S.length > 60) return; n.s.forEach(function (b) { if (Math.random() < 0.5) S.push({ a: n, b: b, p: 0, e: svg("circle", { "class": "s", r: 5, cx: n.x, cy: n.y }, gs) }); }); }
    el.addEventListener("pointerdown", function (e) { var p = local(e, el, 620, 400); dispara(nos.reduce(function (m, n) { return Math.hypot(n.x - p[0], n.y - p[1]) < Math.hypot(m.x - p[0], m.y - p[1]) ? n : m; })); });
    [1, 6, 12].forEach(function (i) { nos[i].e.setAttribute("class", "n on"); nos[i].t = 1; });
    anima(el, function (dt) {
      espera -= dt; if (espera < 0) { espera = 0.9; dispara(nos[Math.random() * 4 | 0]); }
      nos.forEach(function (n) { if (n.t > 0 && (n.t -= dt) <= 0) n.e.setAttribute("class", "n"); });
      S = S.filter(function (s) { s.p += dt * 1.7; if (s.p >= 1) { s.e.remove(); if (s.b.t <= 0) dispara(s.b); return false; } s.e.setAttribute("cx", s.a.x + (s.b.x - s.a.x) * s.p); s.e.setAttribute("cy", s.a.y + (s.b.y - s.a.y) * s.p); return true; });
    });
  })();

  /* ---------- Frase: uma palavra por vez ---------- */
  (function () {
    var F = [["The", [["machine", 48], ["answer", 27], ["silence", 14]], [["looked", 52], ["waited", 24], ["stopped", 11]], [["back", 61], ["away", 20], ["again", 9]], [["and", 57], ["until", 18], ["because", 12]], [["wondered.", 44], ["smiled.", 23], ["learned.", 19]]],
      ["Nothing", [["here", 55], ["is", 26], ["else", 10]], [["is", 73], ["was", 18], ["seems", 5]], [["random,", 49], ["lost,", 22], ["certain,", 16]], [["only", 58], ["just", 27], ["but", 8]], [["unread.", 41], ["unseen.", 33], ["quiet.", 15]]]];
    var fr = $("frase"), pr = $("prob"), f = 0, n = 1, t = 0;
    function poe(w, novo) { var v = fr.querySelector(".novo"); if (v) v.className = ""; var s = document.createElement("span"); s.textContent = w + " "; if (novo) s.className = "novo"; fr.appendChild(s); }
    function lista() { pr.textContent = ""; (F[f][n] || []).forEach(function (o, i) { var d = document.createElement("div"), a = document.createElement("span"), b = document.createElement("i"); a.textContent = o[0]; b.style.width = o[1] * 1.3 + "%"; b.style.animationDelay = i * 80 + "ms"; d.append(a, b); pr.appendChild(d); }); }
    function avanca() { if (n >= F[f].length) { f = (f + 1) % F.length; n = 1; fr.textContent = ""; poe(F[f][0]); } else poe(F[f][n++][0][0], true); lista(); }
    poe(F[0][0]); avanca(); avanca(); anima($("fra"), function (dt) { t += dt; if (t > (n >= F[f].length ? 3.2 : 1.6)) { t = 0; avanca(); } });
  })();
})();
