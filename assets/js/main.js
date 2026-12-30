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

  /* ---------- Nuvem de pontos em 3D (WebGL): formas que se desfazem umas nas outras ---------- */
  var VS = `attribute vec3 p0,n0,p1,n1;attribute vec2 e0,e1;attribute float ord;uniform float t,g,a0,a1,m0,m1,px,inc;uniform vec4 L;uniform vec3 mouse;varying vec3 cor;varying float al;
float mais;vec3 gira(vec3 v,float a){float inc=inc+mais;v=vec3(v.x*cos(a)+v.z*sin(a),v.y,v.z*cos(a)-v.x*sin(a));return vec3(v.x,v.y*cos(inc)-v.z*sin(inc),v.z*cos(inc)+v.y*sin(inc));}
vec3 rampa(float k){vec3 a=vec3(.045,.075,.19),b=vec3(.13,.24,.68),c=vec3(.25,.42,1.),d=vec3(.71,.78,1.),f=vec3(1.);k=clamp(k,0.,1.);return k<.3?mix(a,b,k/.3):k<.58?mix(b,c,(k-.3)/.28):k<.85?mix(c,d,(k-.58)/.27):mix(d,f,(k-.85)/.15);}
float alt(vec2 q){return .20*sin(q.x*3.1+t*1.1)*cos(q.y*2.7-t*.7)+.13*sin(q.x*5.3-q.y*4.1+t*1.3)+.34*exp(-dot(q-vec2(.35,-.1),q-vec2(.35,-.1))*5.)-.30*exp(-dot(q-vec2(-.45,.15),q-vec2(-.45,.15))*6.);}
// posição, brilho e tamanho de um ponto numa forma: 0 cérebro, 1 rede, 2 olho, 3 texto, 4 padrão, 5 relevo
void forma(float m,vec3 p,vec3 n,vec2 e,float a,out vec3 q,out float k,out float tam){
 mais=m>4.5?.42:0.;if(m>4.5){float tw=p.x*.9+sin(t*.4)*.3;p=vec3(p.x,-p.z*sin(tw),p.z*cos(tw));float h=alt(p.xz);p.y+=h;float d=.03;n=normalize(vec3(alt(p.xz-vec2(d,0.))-alt(p.xz+vec2(d,0.)),2.*d,alt(p.xz-vec2(0.,d))-alt(p.xz+vec2(0.,d))));e.x=.34+h*.95;}
 else if(m>3.5){float o=sin(p.y*9.-t*2.4)*.5+.5;p*=1.+.09*o;e.x*=.55+.75*o;}
 vec3 N=gira(n,a);q=gira(p,a);vec3 olho=normalize(vec3(0.,0.,3.6)-q);float fr=dot(N,olho),lam=max(0.,dot(N,normalize(vec3(-.55,.75,.6))));tam=1.;
 if(m<.5){float con=pow(1.-max(0.,fr),3.),pul=pow(.5+.5*sin(t*1.9-p.x*4.-p.y*2.5+p.z*1.5),14.);k=.05+pow(lam,1.2)*.6+con*.34;k*=1.-min(1.,e.x*1.05)*.82;k+=(e.y-.5)*.16*(1.-e.x)+pul*.45*(1.-e.x*.8)*step(.3,e.y);tam=2.9*(.72+.5*e.y)*(1.-e.x*.3);if(fr<-.12)tam=0.;}
 else if(m<1.5){if(e.y<0.){k=.42+.35*pow(.5+.5*sin(t*1.3+p.x*4.+p.y*3.),4.);tam=2.6;}else{float d=fract(e.y-t*.22-e.x*7.),z=pow(max(0.,1.-d*4.),2.);k=.44+.5*z;tam=2.3+z*1.5;}}
 else if(m<2.5){float r=length(p.xy);k=e.x*(.62+.38*sin(r*17.-t*1.5));tam=2.5;}
 else if(m<3.5){k=e.x*(.32+.36*smoothstep(-.8,.9,q.z));tam=1.9;}
 else if(m<4.5){k=e.x*(.42+lam*.75)*(.6+.4*sin(e.y*37.+t*1.2));tam=2.4;}
 else{k=(e.x+.1+lam*.3)*(.55+.45*sin(e.y*50.+p.x*2.+t));tam=2.3;}}
void main(){vec3 q0,q1;float k0,k1,s0,s1;
 forma(m0,p0,n0,e0,a0,q0,k0,s0);forma(m1,p1,n1,e1,a1,q1,k1,s1);
 float r=fract(sin(ord*917.3)*4375.5),h=clamp(g*2.-ord*.6-r*.4,0.,1.);h=h*h*(3.-2.*h);float v=sin(h*3.14159);
 vec3 q=mix(q0,q1,h);q+=v*vec3(sin(q.y*3.+ord*7.+t*.6)*.16,cos(q.x*2.6+r*3.+t*.6)*.22,sin(q.x*2.4+r*5.)*.34);
 // partes da forma estão sempre evaporando: a névoa passeia por ela
 vec3 c=q*1.55+vec3(t*.21,-t*.16,t*.13);float ne=sin(c.x+sin(c.y*1.3))*.5+sin(c.y*1.1+c.z+1.7)*.5,M=smoothstep(-.12,.75,ne),solto=.012+.55*pow(r,7.)+M*(.04+.32*r*r);
 vec3 fl=vec3(sin(q.y*5.1+r*40.+t*.5)+sin(q.z*3.3-t*.4+r*9.),sin(q.z*4.7+r*31.-t*.45)+sin(q.x*3.9+t*.35),sin(q.x*4.3+r*23.+t*.4)+sin(q.y*3.1+r*5.))*.5;q+=fl*solto;al=mix(1.,.42,M)*(1.-.5*smoothstep(.1,.6,solto))*smoothstep(-1.3,.7,q.z+.35);
 float k=mix(k0,k1,h)+v*.05,tam=mix(max(s0,h*2.4),max(s1,(1.-h)*2.4),h);if(h<=0.)tam=s0;if(h>=1.)tam=s1;
 float z=3.6-q.z,s=2.62/z;vec2 P=vec2(q.x*L.x,(q.y+.10)*L.y)*s+L.zw,dm=(P-mouse.xy)*vec2(L.y/L.x,1.);float dd=length(dm);P+=normalize(dm+1e-5)*vec2(L.x/L.y,1.)*exp(-dd*dd*22.)*.075*mouse.z;gl_Position=vec4(P,0.,1.);gl_PointSize=px*tam*s*.82;cor=rampa(k);if(tam<=0.)al=0.;}`;
  var FS = `precision highp float;varying vec3 cor;varying float al;void main(){vec2 u=gl_PointCoord*2.-1.;float b=smoothstep(1.,.35,length(u));gl_FragColor=vec4(cor*vec3(1.2,1.12,1.75)+.015,al*b);}`;
  // 0 cérebro, 1 constelação, 2 anéis, 3 restos de escrita, 4 fios torcidos, 5 véu; cada uma com o próprio giro
  var ANG=[t => Math.PI+.62-t*.26, t => .75-t*.13, t => .55-t*.14, t => .4-t*.2, t => .3+t*.16, t => -.35+t*.1];
  var PARA = 2.6, TROCA = 3, CICLO = PARA + TROCA, N = innerWidth < 900 ? 15000 : 38000;
  function nuvem(tela, fundo, lugar) {
    var g = tela.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!g) return null;
    function sh(tipo, s) { var o = g.createShader(tipo); g.shaderSource(o, s); g.compileShader(o); return o; }
    var P = g.createProgram(), U = {}, B = [], W, H, d, L, mx = 0, my = 0, mz = 0, dentro = false, sx = 0, area = tela.parentNode;
    g.attachShader(P, sh(g.VERTEX_SHADER, VS)); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null; g.useProgram(P);
    ["t", "g", "a0", "a1", "m0", "m1", "px", "inc", "L", "mouse"].forEach(function (n) { U[n] = g.getUniformLocation(P, n); });
    g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE); g.clearColor(fundo[0], fundo[1], fundo[2], 1);
    function buf(l) { var b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, l, g.STATIC_DRAW); return b; }
    function usa(nome, tam, passo, ini) { var i = g.getAttribLocation(P, nome); if (i < 0) return; g.enableVertexAttribArray(i); g.vertexAttribPointer(i, tam, g.FLOAT, false, passo, ini); }
    var o = new Float32Array(N); for (var i = 0; i < N; i++) o[i] = i / N; buf(o); usa("ord", 1, 0, 0);
    function mede() { d = Math.min(devicePixelRatio || 1, 2); W = tela.clientWidth; H = tela.clientHeight; tela.width = W * d; tela.height = H * d; g.viewport(0, 0, tela.width, tela.height); L = lugar(W, H); }
    mede();
    area.addEventListener("pointermove", function (e) { var b = tela.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width * 2 - 1; my = 1 - (e.clientY - b.top) / b.height * 2; dentro = true; }, { passive: true });
    area.addEventListener("pointerleave", function () { dentro = false; }); area.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") dentro = false; });
    tela.addEventListener("webglcontextlost", function () { tela.classList.add("sem-gl"); });
    return {
      mede: mede, guarda: function (i, l) { B[i] = buf(l); }, tem: function (i) { return !!B[i]; },
      // mistura a forma i (mg = 0) com a forma j (mg = 1)
      desenha: function (t, i, j, mg, a0, a1) {
        mz += ((dentro ? 1 : 0) - mz) * 0.06; sx += ((dentro ? mx - L.x : 0) - sx) * 0.04;
        g.clear(g.COLOR_BUFFER_BIT); g.uniform1f(U.t, t); g.uniform1f(U.g, mg); g.uniform1f(U.a0, a0 + sx * 0.35); g.uniform1f(U.a1, a1 + sx * 0.35); g.uniform1f(U.m0, i); g.uniform1f(U.m1, j); g.uniform1f(U.inc, 0.2);
        g.uniform1f(U.px, d * 1.5 * lim(H * L.e / 644, 0.72, 1.35) * (N < 20000 ? 1.25 : 1)); g.uniform4f(U.L, H / W * 1.118 * L.e, L.e, L.x, L.y); g.uniform3f(U.mouse, mx, my, mz);
        [i, j].forEach(function (f, k) { g.bindBuffer(g.ARRAY_BUFFER, B[f]); usa("p" + k, 3, 32, 0); usa("n" + k, 3, 32, 12); usa("e" + k, 2, 32, 24); });
        g.drawArrays(g.POINTS, 0, N);
      }
    };
  }

  // letras viram listas de pixels, que as formas usam como restos de escrita
  function escrita() {
    var w = 1500, h = 95, c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff";
    return ["when does a pattern become an idea ", "what does a machine see in the dark ", "how does noise turn into meaning ", "why does any of it work at all "].map(function (t) {
      x.clearRect(0, 0, w, h); x.font = "300 75px Sora, sans-serif"; x.save(); x.scale(w / x.measureText(t).width, 1); x.fillText(t, 0, 65); x.restore();
      var p = x.getImageData(0, 0, w, h).data, l = []; for (var i = 0; i < w * h; i++) if (p[i * 4 + 3] > 128) l.push(i); return l;
    });
  }

  function comeca() {
    var ta = $("cerebro"), tb = $("formas");
    var A = nuvem(ta, [0.0314, 0.0431, 0.0706], function (W, H) { return W > 900 ? { x: 0.415, y: 0, e: Math.min(1.05, 0.53 * W / H) } : { x: 0, y: 0.3, e: Math.min(0.72, 1.02 * W / H) }; });
    var B = A && nuvem(tb, [0.0392, 0.0902, 0.2863], function (W, H) { return { x: 0, y: -0.05, e: Math.min(1, 0.9 * W / H) }; });
    if (!A || !B) { ta.classList.add("sem-gl"); tb.classList.add("sem-gl"); return; }
    var T = 0, chegou = -1;
    function abertura(dt) {
      if (chegou < 0) return; T += dt; var i = (T / CICLO | 0) % 6, u = T % CICLO, j = (i + 1) % 6; if (!A.tem(j)) j = i; // forma ainda não calculada: espera nesta
      A.desenha(T, i, j, j === i ? 0 : Math.max(0, (u - PARA) / TROCA), ANG[i](u + TROCA), ANG[j](Math.max(0, u - PARA)));
    }
    // perguntas: cada uma acende uma forma
    var FORMA = [2, 4, 5, 3], de = 2, para = 2, fila = -1, mg = 1, ts = [0, 0, 0, 0, 0, 0], tq = 0;
    function perguntas(dt) {
      if (!B.tem(de) || !B.tem(para)) return; tq += dt; ts[de] += dt; if (para !== de) ts[para] += dt; mg = Math.min(1, mg + dt / (fila < 0 ? 2.3 : 1));
      if (mg === 1 && fila >= 0) { de = para; para = fila; fila = -1; mg = 0; ts[para] = 0; }
      B.desenha(tq + 40, de, para, de === para ? 0 : mg, ANG[de](Math.sin(ts[de] * 0.12) * 5 + 2), ANG[para](Math.sin(ts[para] * 0.12) * 5 + 2));
    }
    function mostra(n) { n = FORMA[n]; if (!B.tem(n) || (fila < 0 ? n === para : n === fila)) return; if (n === para) { fila = -1; return; } if (calmo.matches) { de = para = n; mg = 1; perguntas(0); return; } fila = n; }
    var bs = [].slice.call(document.querySelectorAll(".lista button"));
    bs.forEach(function (b, i) { function vai() { bs.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); }); mostra(i); } b.addEventListener("click", vai); b.addEventListener("focus", vai); b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") vai(); }); });
    function refaz() { A.mede(); B.mede(); abertura(0); perguntas(0); } new ResizeObserver(refaz).observe(ta); calmo.addEventListener("change", refaz);

    var conta = new Worker("assets/js/formas.js");
    conta.onmessage = function (m) { A.guarda(m.data.i, m.data.d); if (m.data.i > 1) B.guarda(m.data.i, m.data.d); if (m.data.i === 0) { chegou = 0; T = 0.4; ta.classList.add("pronta"); if (calmo.matches) abertura(0); } if (m.data.i === 2) { tb.classList.add("pronta"); if (calmo.matches) perguntas(0); } };
    conta.onerror = function () { ta.classList.add("sem-gl"); };
    conta.postMessage({ n: N, texto: escrita() });
    anima(ta, abertura); anima(tb, perguntas);
  }
  Promise.race([document.fonts.load("300 75px Sora", "why"), new Promise(function (r) { setTimeout(r, 1200); })]).then(comeca, comeca);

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
