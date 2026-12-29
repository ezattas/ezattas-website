/* ezattas: um campo de pontos que muda de forma com a rolagem. Sem dependências. */
(function () {
  "use strict";
  var calmo = matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var tela = document.getElementById("pontos"), c = tela.getContext("2d");
  var secoes = [].slice.call(document.querySelectorAll("main section")), falas = secoes.map(function (s) { return s.querySelector(":scope > p"); });
  var fim = document.querySelector(".fim"), passos = document.querySelector(".passos"), marca = document.querySelector(".marca"), rola = document.querySelector(".rola");
  var CORES = ["#2b4fd0", "#3f6bff", "#7d9bff", "#b4c5ff", "#ffffff"], TAU = Math.PI * 2;
  var N = innerWidth < 700 ? 1300 : 2300, W = 0, H = 0, E = 1, CX = 0, CY = 0;

  // acaso com semente, para o desenho ser sempre o mesmo
  var sem = 20261; function R() { sem = (sem * 48271) % 2147483647; return sem / 2147483647; }
  function G() { return (R() + R() + R() + R() - 2) * 0.87; }

  /* ---------- Formas: cada uma devolve [x, y, z, cor] por ponto, em -1..1 ---------- */
  function ruido() { return [G() * 1.9, G() * 1.15, G(), R() < 0.06 ? 4 : (R() * 3) | 0]; }

  function olho(i) {
    var u = i / N, a, r;
    if (u < 0.3) { // pálpebras
      var x = R() * 2 - 1, cima = R() < 0.55, k = Math.pow(1 - x * x, 0.8);
      return [x * 1.28, (cima ? -0.62 : 0.5) * k + G() * 0.018, 0, cima ? 3 : 1];
    }
    if (u < 0.42) { a = Math.PI * (1.12 + R() * 0.76); r = 1.02 + R() * 0.16; return [Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.72 + 0.08, -0.1, 0]; }
    a = Math.round(R() * 46) / 46 * TAU; r = 0.19 + Math.pow(R(), 0.8) * 0.28;
    if (u > 0.86) { a = R() * TAU; r = R() < 0.6 ? 0.475 : 0.185; }
    return [Math.cos(a) * r, Math.sin(a) * r - 0.03, 0.06, r > 0.46 ? 3 : r < 0.24 ? 4 : r < 0.36 ? 2 : 1, 1];
  }

  function onda(x) { return -0.42 * Math.sin(x * 2.5 + 0.35) - x * 0.16; }
  function linha(i) {
    var x = R() * 3 - 1.5, perto = i < N * 0.42;
    return [x, onda(x) + (perto ? 0 : G() * 0.42), perto ? 0.1 : G() * 0.5, perto ? 4 : (R() * 3) | 0];
  }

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
  function palavra() {
    return amostra(600, 200, function (x) { x.fillStyle = "#fff"; x.font = "600 190px Sora, sans-serif"; x.textAlign = "center"; x.fillText("why", 300, 130); }, 0.0052);
  }
  // cérebro de perfil: lobos e a inclinação das dobras de cada um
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
  function caos(i) { var k = (R() * lor.length) | 0, p = lor[k]; return [p[0], p[1], p[2], i % 17 === 0 ? 4 : i % 5 === 0 ? 3 : i % 3, k]; }

  var F1 = "M10 38A26 26 0 0 1 36 12H72V32A26 26 0 0 1 46 58H10Z", F2 = "M28 68A26 26 0 0 1 54 42H90V62A26 26 0 0 1 64 88H28Z", F3 = "M30 58A26 26 0 0 1 54 42H70A26 26 0 0 1 46 58Z";
  function folhas() {
    return amostra(400, 400, function (x) { x.scale(4, 4); x.fillStyle = "#444"; x.fill(new Path2D(F1)); x.fillStyle = "#bbb"; x.fill(new Path2D(F2)); x.fillStyle = "#fff"; x.fill(new Path2D(F3)); }, 0.0031, function () { return 0; });
  }

  var formas = [], px, py, pz, atraso, tam, fase;
  function monta() {
    formas = [ruido, olho, linha, palavra(), cerebro(), caos, folhas()].map(function (f) { var l = []; for (var i = 0; i < N; i++) l.push(f(i)); return l; });
    px = new Float32Array(N); py = new Float32Array(N); pz = new Float32Array(N); atraso = new Float32Array(N); tam = new Float32Array(N); fase = new Float32Array(N);
    for (var i = 0; i < N; i++) { px[i] = formas[0][i][0] * 1.6; py[i] = formas[0][i][1] * 1.6; pz[i] = 0; atraso[i] = R(); tam[i] = 0.7 + R() * 0.8; fase[i] = R() * TAU; }
  }

  function mede() {
    var d = Math.min(devicePixelRatio || 1, 2); W = tela.clientWidth; H = tela.clientHeight;
    tela.width = W * d; tela.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    E = Math.min(W * 0.36, H * 0.4); CX = W / 2; CY = H * 0.41;
  }

  /* ---------- Rolagem ---------- */
  var P = 0, mx = 0, my = 0, sx = 0, sy = 0, dentro = false, ativo = -1;
  secoes.forEach(function (s, i) { var a = document.createElement("a"); a.href = "#" + i; a.setAttribute("aria-label", falas[i] ? falas[i].textContent : "ezattas"); passos.appendChild(a); });
  function vai(e) { var a = e.target.closest("a"); if (!a) return; e.preventDefault(); scrollTo({ top: secoes[+a.hash.slice(1)].offsetTop, behavior: calmo.matches ? "auto" : "smooth" }); }
  passos.addEventListener("click", vai); marca.addEventListener("click", vai);
  function lim(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sua(t) { return t * t * (3 - 2 * t); }
  function rolou() {
    P = Math.min(secoes.length - 1, scrollY / (secoes[1].offsetTop || 1));
    falas.forEach(function (f, i) { if (!f) return; var d = P - i, o = 1 - sua(lim((Math.abs(d) - 0.2) / 0.2)); f.style.opacity = o; f.style.transform = "translateY(" + (-d * 60).toFixed(1) + "px)"; f.style.visibility = o ? "visible" : "hidden"; });
    var u = sua(lim((P - 5.62) / 0.33)); fim.children[0].style.opacity = fim.children[1].style.opacity = u; marca.style.opacity = 1 - u; rola.style.opacity = P < 0.15 ? 1 : 0;
    var n = Math.round(P); if (n !== ativo) { ativo = n; [].forEach.call(passos.children, function (a, i) { if (i === n) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }
    if (calmo.matches) quadro(0);
  }
  addEventListener("scroll", rolou, { passive: true });
  addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; dentro = true; }, { passive: true });
  document.documentElement.addEventListener("pointerleave", function () { dentro = false; });
  addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") dentro = false; });

  /* ---------- Quadro ---------- */
  var antes = 0, id = 0, alfa = [0.45, 0.8, 1];
  function quadro(t) {
    var dt = Math.min(0.05, (t - antes) / 1000 || 0); antes = t; var s = t / 1000, para = calmo.matches;
    sx += ((dentro ? (mx - CX) / W : 0) - sx) * 0.05; sy += ((dentro ? (my - CY) / H : 0) - sy) * 0.05;
    var i0 = Math.min(formas.length - 2, P | 0), f = lim((P - i0 - 0.28) / 0.44), A = formas[i0], B = formas[i0 + 1];
    var gira = P > 5.6 ? 1 - lim((P - 5.6) / 0.3) : 1, ang = (Math.sin(s * 0.25) * 0.16 + sx * 0.7) * gira, inc = -sy * 0.35 * gira;
    var ca = Math.cos(ang), sa = Math.sin(ang), ci = Math.cos(inc), si = Math.sin(inc), k = para ? 1 : 1 - Math.exp(-dt * 6.5);
    var olhax = Math.max(-0.26, Math.min(0.26, sx * 0.7)), olhay = Math.max(-0.12, Math.min(0.12, sy * 0.35)), vista = [], q; for (q = 0; q < 15; q++) vista.push([]);
    var solido = sua(lim((P - 5.86) / 0.13)), estreito = W < 700;
    for (var i = 0; i < N; i++) {
      var g = sua(lim(f * 1.6 - atraso[i] * 0.6)), n = g < 0.5 ? i0 : i0 + 1, a = A[i], b = B[i], ax = a[0], ay = a[1], az = a[2], bx = b[0], by = b[1], bz = b[2], w = tam[i];
      if (i0 === 5) { var l = lor[(a[4] + (s * 38 | 0)) % lor.length]; ax = l[0]; ay = l[1]; az = l[2]; }
      if (i0 + 1 === 5) { l = lor[(b[4] + (s * 38 | 0)) % lor.length]; bx = l[0]; by = l[1]; bz = l[2]; }
      // a íris acompanha o ponteiro e some atrás das pálpebras
      if (n === 1 && (g < 0.5 ? a : b)[4] === 1) {
        var ix = (g < 0.5 ? ax : bx) + olhax, iy = (g < 0.5 ? ay : by) + olhay, pal = Math.pow(Math.max(0, 1 - ix * ix / 1.64), 0.8);
        if (iy < -0.6 * pal || iy > 0.49 * pal) w = 0; if (g < 0.5) { ax = ix; ay = iy; } else { bx = ix; by = iy; }
      }
      var x = ax + (bx - ax) * g, y = ay + (by - ay) * g, z = az + (bz - az) * g, r = Math.sin(g * Math.PI) * 0.35;
      x += Math.cos(fase[i] + g * 3) * r; y += Math.sin(fase[i] + g * 3) * r;
      var v = n === 0 ? 0.05 : 0.006; x += Math.sin(s * 0.5 + fase[i]) * v; y += Math.cos(s * 0.43 + fase[i] * 2) * v;
      if (n === 4) w *= 0.75 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(s * 1.9 - x * 4.2 + y * 2), 6) * 1.6; // pulsos no cérebro
      var kk = (i0 === 5 && g < 0.02) || (i0 === 4 && g > 0.98) ? Math.min(1, k * 4) : k;
      px[i] += (x - px[i]) * kk; py[i] += (y - py[i]) * kk; pz[i] += (z - pz[i]) * kk; if (!w) continue;
      var X = px[i] * ca + pz[i] * sa, Z = pz[i] * ca - px[i] * sa, Y = py[i] * ci - Z * si, e = 1 / (1 - Z * 0.28);
      var sxp = CX + X * E * e, syp = CY + Y * E * e;
      if (dentro && n !== 1) { var dx = sxp - mx, dy = syp - my, dd = dx * dx + dy * dy; if (dd < 12100) { var m = (1 - Math.sqrt(dd) / 110) * 34; dd = Math.sqrt(dd) || 1; sxp += dx / dd * m; syp += dy / dd * m; } }
      var cor = formas[n][i][3]; vista[cor * 3 + (Z < -0.2 ? 0 : Z < 0.15 ? 1 : 2)].push(sxp, syp, Math.max(1.3, w * e * (estreito ? 2.3 : 3.1)));
    }
    c.clearRect(0, 0, W, H);
    for (q = 0; q < 15; q++) {
      var p = vista[q]; if (!p.length) continue;
      c.globalAlpha = alfa[q % 3] * (1 - solido); c.fillStyle = CORES[(q / 3) | 0]; c.beginPath();
      for (var j = 0; j < p.length; j += 3) { var u = p[j + 2], h = u * 0.5; if (c.roundRect) c.roundRect(p[j] - h, p[j + 1] - h, u, u, [h, 0, h, 0]); else c.rect(p[j] - h, p[j + 1] - h, u, u); }
      c.fill();
    }
    if (solido) { // os pontos viram a marca
      c.save(); c.translate(CX, CY); var esc = E * 1.24 / 100; c.scale(esc, esc); c.translate(-50, -50); c.globalAlpha = solido;
      [[F1, "#3f6bff"], [F2, "#b4c5ff"], [F3, "#fff"]].forEach(function (o) { c.fillStyle = o[1]; c.fill(new Path2D(o[0])); }); c.restore();
    }
    c.globalAlpha = 1; id = para ? 0 : requestAnimationFrame(quadro);
  }
  function liga() { cancelAnimationFrame(id); id = 0; if (calmo.matches || document.hidden) quadro(0); else { antes = performance.now(); id = requestAnimationFrame(quadro); } }

  function comeca() {
    monta(); mede(); rolou(); liga();
    new ResizeObserver(function () { mede(); rolou(); }).observe(tela);
    document.addEventListener("visibilitychange", function () { if (document.hidden) cancelAnimationFrame(id); else liga(); });
    calmo.addEventListener("change", liga);
  }
  // a palavra é desenhada com a fonte do site; se ela demorar, segue sem esperar
  Promise.race([document.fonts.load("600 190px Sora", "why"), new Promise(function (r) { setTimeout(r, 1500); })]).then(comeca, comeca);
})();
