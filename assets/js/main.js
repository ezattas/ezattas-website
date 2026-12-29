/* eZattas: comportamento do site (sem dependências) */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Cabeçalho ao rolar ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu móvel ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
    nav.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- Link ativo na navegação ---------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]:not(.btn)'));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---------- Entrada suave ao rolar ---------- */
  var surge = document.querySelectorAll(".surge");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var olho = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = Array.prototype.indexOf.call(e.target.parentNode.children, e.target);
        e.target.style.transitionDelay = Math.min(i, 5) * 80 + "ms";
        e.target.classList.add("visto"); olho.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    surge.forEach(function (el) { olho.observe(el); });
  } else surge.forEach(function (el) { el.classList.add("visto"); });

  /* ---------- Abas (padrão WAI-ARIA) ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));

    function select(tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          select(next, true);
        }
      });
    });
  });

  /* ---------- Formulário de contato ---------- */
  var form = document.querySelector(".contact-form");
  if (form) {
    var status = form.querySelector(".form-status");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;

      form.querySelectorAll("[required]").forEach(function (field) {
        var valid = field.checkValidity() && field.value.trim() !== "";
        field.setAttribute("aria-invalid", String(!valid));
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        status.className = "form-status is-error";
        status.textContent = firstInvalid.type === "email" && firstInvalid.value
          ? "Check the email address."
          : "Fill in your name, email and message.";
        firstInvalid.focus();
        return;
      }

      // Sem backend: abre o cliente de e-mail com a mensagem preenchida.
      var data = new FormData(form);
      var to = form.getAttribute("action").replace(/^mailto:/, "");
      var subject = "Website contact: " + data.get("name");
      var body = ["Name: " + data.get("name"), "Email: " + data.get("email"), "", data.get("message")].join("\n");

      window.location.href = "mailto:" + to +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      status.className = "form-status is-ok";
      status.textContent = "We opened your email app with the message ready to send.";
    });

    form.addEventListener("input", function (e) {
      if (e.target.getAttribute("aria-invalid") === "true" && e.target.checkValidity() && e.target.value.trim()) {
        e.target.setAttribute("aria-invalid", "false");
      }
    });
  }

  /* ---------- Utilidades das animações ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, pai) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(e);
    return e;
  }
  // chama passo(dt em s) só com o elemento na tela, a aba visível e movimento permitido
  function anima(el, passo) {
    var visivel = false, id = 0, antes = 0;
    function quadro(t) { passo(Math.min(0.05, (t - antes) / 1000 || 0)); antes = t; id = requestAnimationFrame(quadro); }
    function avalia() {
      var liga = visivel && !document.hidden && !reduceMotion.matches;
      if (liga && !id) { antes = performance.now(); id = requestAnimationFrame(quadro); }
      if (!liga && id) { cancelAnimationFrame(id); id = 0; }
    }
    new IntersectionObserver(function (es) { visivel = es[es.length - 1].isIntersecting; avalia(); }).observe(el);
    document.addEventListener("visibilitychange", avalia);
    reduceMotion.addEventListener("change", avalia);
  }

  /* ---------- Cérebro: visão, linguagem e simulação ---------- */
  (function () {
    var ordem = ["o", "t", "f"], atual = 0, espera = 0, hero = document.querySelector(".hero");
    var notas = {
      o: "The occipital lobe turns light into meaning.",
      t: "The temporal lobe helps us understand language.",
      f: "The frontal lobe plans and plays out what comes next."
    };
    function acende(l) {
      atual = ordem.indexOf(l); espera = 0;
      hero.querySelectorAll(".lobo").forEach(function (g) { g.classList.toggle("on", g.dataset.lobo === l); });
      hero.querySelectorAll("h1 span").forEach(function (s) { s.classList.toggle("on", s.dataset.l === l); });
      hero.querySelectorAll(".lobos button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lobo === l)); });
      hero.querySelector(".lobo-nota").textContent = notas[l];
    }
    hero.querySelector(".lobos").addEventListener("click", function (e) { if (e.target.dataset.lobo) { acende(e.target.dataset.lobo); espera = -12; } });
    hero.querySelector(".cerebro").addEventListener("click", function (e) {
      var g = e.target.closest(".lobo"); if (g && notas[g.dataset.lobo]) { acende(g.dataset.lobo); espera = -12; }
    });
    acende("o");
    anima(hero, function (dt) { espera += dt; if (espera > 5) acende(ordem[(atual + 1) % 3]); });
  })();

  /* ---------- Visão: inspeção na esteira ---------- */
  (function () {
    var raiz = document.getElementById("d-visao"), gp = document.getElementById("pecas"), gr = document.getElementById("roletes"), cx = document.getElementById("caixa");
    var mira = cx.querySelector(".mira"), etq = cx.querySelector(".etq"), txt = cx.querySelector("text"), lidas = 0, ruins = 0, seq = 0, foco = null, pecas = [];
    for (var x = 20; x < 640; x += 60) svg("circle", { "class": "rolete", cx: x, cy: 338, r: 13 }, gr);
    function monta(p) {
      p.ruim = [0, 0, 1, 0, 0, 0, 1][seq++ % 7]; p.conf = (p.ruim ? 91 : 95) + (seq * 3) % 5; p.lida = false;
      p.g.textContent = "";
      svg("path", { "class": "peca", d: "M0 34A34 34 0 0 1 34 0H100V66A34 34 0 0 1 66 100H0Z" }, p.g);
      svg("path", { "class": "peca-luz", d: "M0 34A34 34 0 0 1 34 0H100V9H36A27 27 0 0 0 9 36V100H0Z" }, p.g);
      svg("circle", { "class": "furo", cx: 50, cy: 50, r: 17 }, p.g);
      if (p.ruim) svg("path", { "class": "trinca", d: "M100 58L82 66L88 78L70 100" }, p.g);
    }
    for (var i = 0; i < 4; i++) { var p = { x: i * 190 - 60, g: svg("g", {}, gp) }; monta(p); pecas.push(p); }
    function desenha() {
      var alvo = null;
      pecas.forEach(function (p) { p.g.setAttribute("transform", "translate(" + p.x.toFixed(1) + " 196)"); if (p.x > 200 && p.x < 345) alvo = p; });
      if (alvo !== foco) {
        foco = alvo; cx.style.opacity = alvo ? 1 : 0;
        if (alvo) {
          cx.setAttribute("class", alvo.ruim ? "ruim" : "ok");
          txt.textContent = (alvo.ruim ? "Defect" : "Good part") + " " + alvo.conf + "%";
          etq.setAttribute("width", alvo.ruim ? 108 : 132);
          if (!alvo.lida) { alvo.lida = true; lidas++; ruins += alvo.ruim; document.getElementById("v-ok").textContent = lidas; document.getElementById("v-ruim").textContent = ruins; }
        }
      }
      if (alvo) {
        var X = alvo.x - 12, Y = 184, L = 124, c = 26;
        mira.setAttribute("d", "M" + X + " " + (Y + c) + "V" + Y + "h" + c + "M" + (X + L - c) + " " + Y + "h" + c + "v" + c + "M" + (X + L) + " " + (Y + 108 - c) + "v" + c + "h-" + c + "M" + (X + c) + " " + (Y + 108) + "h-" + c + "v-" + c);
        etq.setAttribute("x", X); etq.setAttribute("y", Y - 36); txt.setAttribute("x", X + 10); txt.setAttribute("y", Y - 18);
      }
    }
    desenha();
    anima(raiz, function (dt) { pecas.forEach(function (p) { p.x += 62 * dt; if (p.x > 650) { p.x -= 760; monta(p); } }); desenha(); });
  })();

  /* ---------- Linguagem: próxima palavra e atenção ---------- */
  (function () {
    // cada passo: [palavras candidatas], [probabilidades], [posições a que o modelo dá atenção]
    var frases = [
      { ini: ["The", "contract"], p: [[["expires", "covers", "ends"], [62, 21, 9], [1]], [["in", "on", "after"], [71, 17, 6], [2]], [["30", "12", "90"], [48, 23, 14], [1, 2]], [["days", "months", "years"], [83, 12, 3], [2, 4]]] },
      { ini: ["The", "pump"], p: [[["shows", "stopped", "has"], [44, 31, 13], [1]], [["vibration", "wear", "noise"], [52, 28, 11], [1, 2]], [["above", "near", "beyond"], [66, 15, 10], [3]], [["normal", "limits", "average"], [57, 26, 12], [3, 4]]] },
      { ini: ["Customer", "asks"], p: [[["for", "about", "to"], [58, 24, 11], [1]], [["a", "the", "his"], [61, 20, 8], [2]], [["refund", "copy", "quote"], [46, 27, 18], [0, 1]], [["today", "again", "now"], [39, 26, 17], [1, 4]]] }
    ];
    var raiz = document.getElementById("d-ling"), fr = document.getElementById("frase"), pr = document.getElementById("probs"), ar = document.getElementById("arcos"), f = 0, n = 0, t = 0;
    function palavra(w) { var s = document.createElement("span"); s.textContent = w; fr.appendChild(s); return s; }
    function mostra() {
      var F = frases[f], passo = F.p[n];
      pr.textContent = ""; ar.textContent = "";
      if (!passo) return;
      passo[0].forEach(function (w, i) {
        var l = document.createElement("div"), a = document.createElement("span"), b = document.createElement("i"), c = document.createElement("em");
        a.textContent = w; b.style.width = passo[1][i] + "%"; b.style.animationDelay = i * 90 + "ms"; c.textContent = passo[1][i] + "%"; l.append(a, b, c); pr.appendChild(l);
      });
      // arcos ligam a última palavra às que mais pesam na previsão (só na primeira linha do texto)
      var base = ar.getBoundingClientRect(), k = 640 / (base.width || 1), ult = fr.lastElementChild, topo = fr.firstElementChild.offsetTop;
      var x2 = (ult.getBoundingClientRect().right - base.left + 14) * k; if (ult.offsetTop > topo + 4) return;
      passo[2].forEach(function (i, j) {
        var r = fr.children[i].getBoundingClientRect(), x1 = (r.left + r.width / 2 - base.left) * k, alt = Math.max(8, 78 - Math.abs(x2 - x1) * 0.28);
        svg("path", { d: "M" + x1 + " 88Q" + (x1 + x2) / 2 + " " + (alt * 2 - 88) + " " + Math.min(632, x2) + " 88", "stroke-width": j ? 2.5 : 5, opacity: j ? 0.55 : 1 }, ar);
      });
    }
    function comeca(i) { f = i % frases.length; n = 0; t = 0; fr.textContent = ""; frases[f].ini.forEach(palavra); mostra(); }
    function avanca() {
      var F = frases[f];
      if (n >= F.p.length) { comeca(f + 1); return; }
      var velho = fr.querySelector(".novo"); if (velho) velho.className = "";
      palavra(F.p[n][0][0]).className = "novo"; n++; mostra();
    }
    document.getElementById("outra").addEventListener("click", function () { comeca(f + 1); if (reduceMotion.matches) for (var i = frases[f].p.length - 1; i-- > 0;) avanca(); });
    comeca(0); if (reduceMotion.matches) { avanca(); avanca(); }
    anima(raiz, function (dt) { t += dt; if (t > (n >= frases[f].p.length ? 2.6 : 1.7)) { t = 0; avanca(); } });
  })();

  /* ---------- Simulação: regressão calculada na hora ---------- */
  (function () {
    var raiz = document.getElementById("d-reg"), grau = document.getElementById("grau"), W = 640, H = 340, N = 90, pts = [], cur = [], alvo = [];
    var sem = 7; function acaso() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
    for (var i = 0; i < 26; i++) { var x = -0.94 + i * 0.0752; pts.push({ x: x, y: 0.55 * Math.sin(2.9 * x + 0.5) + 0.25 * x + (acaso() - 0.5) * 0.42, te: i % 4 === 2 }); }
    var px = function (x) { return (x + 1) / 2 * W; }, py = function (y) { return H / 2 - y * H * 0.4; };
    var g = ""; for (i = 1; i < 8; i++) g += "M" + i * 80 + " 0V" + H; for (i = 1; i < 4; i++) g += "M0 " + i * 85 + "H" + W;
    svg("path", { "class": "grade", d: g }, raiz); var res = svg("path", { "class": "res" }, raiz), curva = svg("path", { "class": "curva" }, raiz), gp = svg("g", {}, raiz);
    function ajusta(d) { // mínimos quadrados, com os pontos de treino
      var m = d + 1, A = [], i, j, k;
      for (i = 0; i < m; i++) { A[i] = []; for (j = 0; j <= m; j++) A[i][j] = i === j ? 1e-7 : 0; }
      pts.forEach(function (p) { if (p.te) return; for (i = 0; i < m; i++) { for (j = 0; j < m; j++) A[i][j] += Math.pow(p.x, i + j); A[i][m] += p.y * Math.pow(p.x, i); } });
      for (i = 0; i < m; i++) {
        var piv = i; for (k = i + 1; k < m; k++) if (Math.abs(A[k][i]) > Math.abs(A[piv][i])) piv = k;
        var tmp = A[i]; A[i] = A[piv]; A[piv] = tmp;
        for (k = 0; k < m; k++) if (k !== i) { var q = A[k][i] / A[i][i]; for (j = i; j <= m; j++) A[k][j] -= q * A[i][j]; }
      }
      return A.map(function (l, i) { return l[m] / l[i]; });
    }
    function val(c, x) { var s = 0; for (var i = c.length; i--;) s = s * x + c[i]; return s; }
    function erro(c, te) { var s = 0, n = 0; pts.forEach(function (p) { if (p.te === te) { s += Math.pow(val(c, p.x) - p.y, 2); n++; } }); return Math.sqrt(s / n); }
    function num(v) { return v.toFixed(3); }
    function calcula() {
      var d = +grau.value, c = ajusta(d), melhor = 1, me = 1e9;
      for (var k = 1; k < 10; k++) { var e = erro(ajusta(k), true); if (e < me * 0.98) { me = e; melhor = k; } }
      alvo = []; for (var i = 0; i <= N; i++) alvo.push(val(c, -1 + 2 * i / N));
      var te = erro(c, true);
      document.getElementById("e-tr").textContent = num(erro(c, false)); document.getElementById("e-te").textContent = num(te);
      document.getElementById("reg-msg").textContent = te < me * 1.12 ? "Balanced: it also fits points it never saw." : d < melhor ? "Too simple: it misses the pattern." : "Too flexible: it memorizes the noise.";
      var r = ""; pts.forEach(function (p) { r += "M" + px(p.x).toFixed(1) + " " + py(p.y).toFixed(1) + "V" + py(val(c, p.x)).toFixed(1); }); res.setAttribute("d", r);
      if (!cur.length || reduceMotion.matches) { cur = alvo.slice(); traca(); }
    }
    function traca() { curva.setAttribute("d", cur.map(function (y, i) { return (i ? "L" : "M") + (i / N * W).toFixed(1) + " " + py(y).toFixed(1); }).join("")); }
    function pontos() { gp.textContent = ""; pts.forEach(function (p) { svg("circle", { "class": p.te ? "te" : "tr", cx: px(p.x), cy: py(p.y), r: 7 }, gp); }); }
    raiz.addEventListener("click", function (e) {
      var b = raiz.getBoundingClientRect(); pts.push({ x: (e.clientX - b.left) / b.width * 2 - 1, y: (0.5 - (e.clientY - b.top) / b.height) / 0.4, te: false }); if (pts.length > 60) pts.splice(26, 1); pontos(); calcula();
    });
    grau.addEventListener("input", calcula); pontos(); calcula();
    anima(raiz, function (dt) { var k = 1 - Math.exp(-dt * 7), m = 0; for (var i = 0; i <= N; i++) { var d = alvo[i] - cur[i]; cur[i] += d * k; m = Math.max(m, Math.abs(d)); } if (m > 1e-4) traca(); });
  })();
})();
