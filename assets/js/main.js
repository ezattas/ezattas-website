/* eZattas: comportamento do site, sem dependências */
(function () {
  "use strict";
  var calmo = matchMedia("(prefers-reduced-motion: reduce)"), $ = function (i) { return document.getElementById(i); }, TAU = Math.PI * 2;
  document.querySelectorAll("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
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

  /* ---------- Notas: seis peças em canvas ---------- */
  // cria a peça: mede a tela, guarda o ponteiro e chama passo(c, W, H, dt, t, rato)
  function peca(id, inicia) {
    var el = $(id), c = el.getContext("2d"), W = 0, H = 0, rato = { x: 0, y: 0, em: false, forca: 0 }, obra;
    function mede() { var d = Math.min(devicePixelRatio || 1, 2); W = el.clientWidth; H = el.clientHeight; el.width = W * d; el.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); c.lineCap = c.lineJoin = "round"; if (obra.mede) obra.mede(W, H); }
    function quadro(dt, t) { rato.forca += ((rato.em ? 1 : 0) - rato.forca) * Math.min(1, dt * 5); c.clearRect(0, 0, W, H); obra.passo(c, W, H, dt, t, rato); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
    function onde(e) { var b = el.getBoundingClientRect(); rato.x = e.clientX - b.left; rato.y = e.clientY - b.top; }
    el.addEventListener("pointermove", function (e) { onde(e); rato.em = true; }, { passive: true }); el.addEventListener("pointerleave", function () { rato.em = false; }); el.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") rato.em = false; });
    el.addEventListener("click", function (e) { onde(e); if (obra.toque) { obra.toque(rato.x, rato.y, W, H); if (calmo.matches) quadro(0, 6); } });
    obra = inicia(); mede(); for (var i = 0; i < 90; i++) obra.passo(c, W, H, 0.04, i * 0.04, rato); quadro(0, 3.6); // começa já em andamento
    new ResizeObserver(function () { mede(); quadro(0, 3.6); }).observe(el); anima(el, function (dt, t) { quadro(dt, t); });
  }
// ponto com halo suave, desenhado uma vez por cor
  var HALOS = {};
  function brilho(c, x, y, r, cor, a) {
    var h = HALOS[cor]; if (!h) { h = HALOS[cor] = document.createElement("canvas"); h.width = h.height = 96; var k = h.getContext("2d"), g = k.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, "#fff"); g.addColorStop(0.16, cor); g.addColorStop(0.24, cor + "88"); g.addColorStop(0.5, cor + "26"); g.addColorStop(1, cor + "00"); k.fillStyle = g; k.fillRect(0, 0, 96, 96); }
    c.globalAlpha = lim(a, 0, 1); c.drawImage(h, x - r * 5, y - r * 5, r * 10, r * 10);
  }

  // 1. Curvas possíveis: processo gaussiano, com amostras que passam pelos pontos e divergem onde não há dados
  peca("reg", function () {
    var Q = 46, M = 64, pts = [[-0.55, 0.25, 1]], espera = 0, roteiro = [[0.42, -0.35], [-0.05, -0.28], [0.8, 0.22], [-0.86, -0.2], [0.18, 0.12], [0.6, -0.1], [-0.3, 0.38]], n = 0, prior = [];
    for (var i = 0; i < Q; i++) { var o = []; for (var k = 0; k < 7; k++) o.push([1.1 + Math.abs(G()) * 5.2, R() * TAU, G() * 0.3, 0.25 + R() * 0.5]); prior.push(o); }
    function f(o, x, t) { var s = 0; for (var k = 0; k < o.length; k++) s += o[k][2] * Math.sin(o[k][0] * x + o[k][1] + t * o[k][3]); return s; }
    function nuc(a, b) { var d = (a - b) / 0.2; return 0.16 * Math.exp(-d * d / 2); }
    function inversa(A) { var q = A.length, i, j, k; for (i = 0; i < q; i++) for (j = 0; j < q; j++) A[i].push(i === j ? 1 : 0); for (i = 0; i < q; i++) { var p = A[i][i]; for (j = 0; j < 2 * q; j++) A[i][j] /= p; for (k = 0; k < q; k++) if (k !== i) { p = A[k][i]; for (j = 0; j < 2 * q; j++) A[k][j] -= p * A[i][j]; } } return A.map(function (l) { return l.slice(q); }); }
    return {
      toque: function (x, y, W, H) { pts.push([lim(x / W * 2 - 1, -1, 1), Math.atanh(lim((H / 2 - y) / (H * 0.46), -0.86, 0.86)) / 0.9, 0]); if (pts.length > 12) pts.shift(); espera = -6; },
      passo: function (c, W, H, dt, t) {
        espera += dt; if (espera > 2.1) { espera = 0; if (pts.length > 7) { pts.forEach(function (p) { p[3] = 1; }); espera = 0.6; } else { var r = roteiro[n++ % roteiro.length]; pts.push([r[0] + G() * 0.08, r[1] + G() * 0.14, 0]); } }
        // cada ponto ganha peso aos poucos, então a curva muda de ideia com suavidade
        pts.forEach(function (p) { p[2] = p[3] ? p[2] - dt * 0.9 : Math.min(1, p[2] + dt * 0.8); }); pts = pts.filter(function (p) { return p[2] > 0 || !p[3]; });
        var K = inversa(pts.map(function (a, i) { return pts.map(function (b, j) { return nuc(a[0], b[0]) + (i === j ? 0.003 + 0.6 * Math.pow(1 - sua(lim(p01(a[2]), 0, 1)), 4) : 0); }); })), X = [], kx = [], i, j, q;
        function p01(v) { return v; }
        for (i = 0; i <= M; i++) { X[i] = -1.04 + 2.08 * i / M; kx[i] = pts.map(function (p, a) { var s = 0; for (var b = 0; b < pts.length; b++) s += nuc(X[i], pts[b][0]) * K[b][a]; return s; }); }
        var media = new Float32Array(M + 1); c.globalCompositeOperation = "lighter"; c.lineWidth = 1.3; c.strokeStyle = "#a9bdff";
        for (q = 0; q < Q; q++) {
          var o = prior[q], d = pts.map(function (p) { return p[1] - f(o, p[0], t); }); c.globalAlpha = 0.3 + 0.16 * Math.sin(q * 2.4 + t); c.beginPath();
          for (i = 0; i <= M; i++) { var y = f(o, X[i], t); for (j = 0; j < d.length; j++) y += kx[i][j] * d[j]; media[i] += y / Q; c.lineTo((X[i] + 1) / 2 * W, H / 2 - Math.tanh(y * 0.9) * H * 0.46); } c.stroke();
        }
        c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); for (i = 0; i <= M; i++) c.lineTo((X[i] + 1) / 2 * W, H / 2 - Math.tanh(media[i] * 0.9) * H * 0.46); c.stroke();
        pts.forEach(function (p) { var x = (p[0] + 1) / 2 * W, y = H / 2 - Math.tanh(p[1] * 0.9) * H * 0.46, s = sua(lim(p[2], 0, 1)); if (!p[3] && s < 1) { c.globalAlpha = (1 - s) * 0.8; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 6 + s * 34, 0, TAU); c.stroke(); } brilho(c, x, y, 4 + s * 2.2, "#ffffff", Math.max(0.05, s)); });
      }
    };
  });

  // 2. Difusão: a poeira quase se organiza, nunca por inteiro, e volta a se perder
  peca("dif", function () {
    var N = innerWidth < 900 ? 3600 : 4600, P = [], T = 0, ciclo = 9.5, alvos;
    function duas() { var a = R() < 0.5, x, y; do { x = R() * 62; y = R() * 46; } while ((x < 26 && y < 26 && Math.hypot(26 - x, 26 - y) > 26) || (x > 36 && y > 20 && Math.hypot(x - 36, y - 20) > 26)); return [(x + (a ? 10 : 28) - 50) / 44, (y + (a ? 12 : 42) - 50) / 44, a ? 1 : 2]; }
    function espiral() { var b = R() < 0.5 ? 0 : 1, u = Math.pow(R(), 0.62), a = b * Math.PI + u * 4.6; return [Math.cos(a) * u * 1.12 + G() * 0.1, Math.sin(a) * u * 0.74 + G() * 0.09, u < 0.4 ? 2 : 1]; }
    function vazio() { var a = R() * TAU, r = 0.3 + Math.pow(R(), 1.7) * 0.85; return [Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.66, r < 0.46 ? 2 : 1]; } // anel em volta de um vazio
    alvos = [duas, espiral, vazio].map(function (f) { var l = []; for (var i = 0; i < N; i++) { var q = f(), e = 0.1 + 0.5 * Math.pow(R(), 2.4); l.push([q[0] + G() * e, q[1] + G() * e, q[2]]); } return l; });
    for (var i = 0; i < N; i++) P.push([G() * 1.5, G() * 1.2, R(), R() * TAU, 0.35 + R() * R() * 0.85]);
    return { passo: function (c, W, H, dt, t, rato) {
      T += dt; var f = T % ciclo, A = alvos[(T / ciclo | 0) % 3], ordem = 0.76 * sua(lim(f < 7 ? (f - 0.2) / 5 : 1 - (f - 7) / 2.4, 0, 1)), E = Math.min(W * 0.4, H * 0.42), k = 1 - Math.exp(-dt * (0.9 + ordem * 2.6)), g = [], q, j; for (q = 0; q < 9; q++) g.push([]);
      c.globalCompositeOperation = "lighter";
      for (var i = 0; i < N; i++) {
        var p = P[i], a = A[i], w = p[3], nev = Math.sin(a[0] * 2.3 + t * 0.33 + Math.sin(a[1] * 2.1 - t * 0.21)) * 0.5 + Math.sin(a[1] * 2.9 - t * 0.27 + 1.4) * 0.5, m = lim(nev * 1.25 + 0.15, 0, 1); // a névoa passeia e dissolve partes da forma
        var o = lim(ordem * 1.5 - p[2] * 0.5 - m * 0.42, 0, 0.9), s = 1 - o, nx = Math.sin(w * 7 + t * 0.21) * 1.35 + Math.sin(p[1] * 3 + t * 0.5 + w) * 0.3, ny = Math.cos(w * 11 - t * 0.17) * 0.95 + Math.cos(p[0] * 3 - t * 0.4 + w) * 0.3;
        var x = a[0] * o + nx * s + Math.sin(t * 0.7 + w * 5) * 0.025, y = a[1] * o + ny * s + Math.cos(t * 0.6 + w * 4) * 0.025, giro = s * o * 2.2, cg = Math.cos(giro), sg = Math.sin(giro); p[0] += (x * cg - y * sg - p[0]) * k; p[1] += (x * sg + y * cg - p[1]) * k;
        var u = W / 2 + p[0] * E, v = H / 2 + p[1] * E; if (rato.forca > 0.02) { var dx = u - rato.x, dy = v - rato.y, d = Math.hypot(dx, dy) + 1, z = 30 * Math.exp(-d * d / 3600) * rato.forca; u += dx / d * z; v += dy / d * z; }
        if (i % 6 === 0) { brilho(c, u, v, 3.4 + p[4] * 3.4, o > 0.45 && a[2] === 2 ? "#b4c5ff" : "#3f6bff", 0.062 - o * 0.034); continue; } // luz difusa
        g[(o > 0.5 ? a[2] : 0) * 3 + (m > 0.6 ? 0 : p[2] > 0.5 ? 1 : 2)].push(u, v, p[4] * (0.8 + o * 0.5));
      }
      c.globalCompositeOperation = "lighter";
      for (q = 0; q < 9; q++) { c.fillStyle = ["#3557c4", "#4a74ff", "#b4c5ff"][q / 3 | 0]; c.globalAlpha = [0.26, 0.42, 0.62][q % 3]; c.beginPath(); for (j = 0; j < g[q].length; j += 3) { var r = g[q][j + 2]; c.moveTo(g[q][j] + r, g[q][j + 1]); c.arc(g[q][j], g[q][j + 1], r, 0, TAU); } c.fill(); }
    } };
  });

  // 3. Palavras: um espaço que gira devagar; perto é parecido
  peca("pal", function () {
    var D = [["rain", -0.75, -0.35, 0.1], ["river", -0.95, 0.02, -0.25], ["sea", -0.62, 0.22, 0.2], ["salt", -0.42, 0.55, 0.3], ["doubt", 0.55, -0.52, 0.15], ["question", 0.88, -0.25, -0.1], ["why", 0.42, 0.02, 0.4], ["maybe", 0.3, -0.62, -0.35], ["seed", 0.05, 0.62, -0.1], ["leaf", 0.42, 0.72, 0.2], ["tree", 0.62, 0.45, -0.3], ["memory", -0.1, -0.2, -0.45], ["dream", -0.12, -0.62, 0.2], ["night", -0.68, -0.8, -0.3]], foco = -1;
    var po = []; for (var i = 0; i < 260; i++) po.push([G() * 1.5, G() * 1.1, G() * 1.1]);
    D.forEach(function (d) { d.b = 0.6; d.px = d.py = 0; });
    return { passo: function (c, W, H, dt, t, rato) {
      var a = Math.sin(t * 0.18) * 0.42 + (rato.em ? (rato.x / W - 0.5) * 0.3 * rato.forca : 0), ca = Math.cos(a), sa = Math.sin(a), E = Math.min(W * 0.4, H * 0.5);
      function proj(x, y, z) { var X = x * ca + z * sa, Z = z * ca - x * sa, e = 1.9 / (1.9 - Z); return [W / 2 + X * E * e, H / 2 + (y + Math.sin(t * 0.4 + x * 5) * 0.03) * E * 0.86 * e, Z, e]; }
      c.fillStyle = "#5b7ae0"; po.forEach(function (p) { var q = proj(p[0], p[1], p[2]); c.globalAlpha = lim(0.28 + q[2] * 0.3, 0.05, 0.6); c.fillRect(q[0], q[1], q[3] * 1.3, q[3] * 1.3); });
      var P = D.map(function (d) { return proj(d[1], d[2], d[3]); }), i, j; foco = -1;
      if (rato.em) { var m = 95; P.forEach(function (p, i) { var d = Math.hypot(p[0] - rato.x, p[1] - rato.y); if (d < m) { m = d; foco = i; } }); }
      else foco = (t / 3.2 | 0) * 5 % D.length; // sem ponteiro, a atenção passeia sozinha
      function dist(i, j) { return Math.hypot(D[i][1] - D[j][1], D[i][2] - D[j][2], (D[i][3] - D[j][3]) * 0.7); }
      D.forEach(function (d, i) { var alvo = foco < 0 ? 0.55 : i === foco ? 1 : lim(1.2 - dist(i, foco), 0.52, 0.95); d.b += (alvo - d.b) * Math.min(1, dt * 4); });
      D.forEach(function (d, i) {
        var tx = 0, ty = 0; if (foco >= 0 && i !== foco) { var q = dist(i, foco), dx = P[foco][0] - P[i][0], dy = P[foco][1] - P[i][1], l = Math.hypot(dx / 1.9, dy) || 1, m = 0.42 * Math.exp(-q * q * 1.9) * Math.max(0, 1 - 34 / l); tx = dx * m; ty = dy * m; }
        var k = 1 - Math.exp(-dt * 2.6); d.px += (tx - d.px) * k; d.py += (ty - d.py) * k;
      });
      P.forEach(function (p, i) { p[0] += D[i].px; p[1] += D[i].py; });
      c.lineWidth = 1.6; c.strokeStyle = "#7d9bff";
      for (i = 0; i < D.length; i++) for (j = i + 1; j < D.length; j++) { var q = dist(i, j); if (q > 0.72) continue; var A = P[i], B = P[j], dx = B[0] - A[0], dy = B[1] - A[1], f = Math.min(0.42, 26 / (Math.hypot(dx, dy) || 1)); c.globalAlpha = lim(1 - q / 0.72, 0, 1) * Math.max(D[i].b, D[j].b) * 1.5; c.beginPath(); c.moveTo(A[0] + dx * f, A[1] + dy * f); c.lineTo(B[0] - dx * f, B[1] - dy * f); c.stroke(); }
      c.textAlign = "center"; c.textBaseline = "middle"; D.map(function (d, i) { return i; }).sort(function (a, b) { return P[a][2] - P[b][2]; }).forEach(function (i) { var p = P[i], b = D[i].b; c.font = (b > 0.93 ? 600 : 400) + " " + ((W < 380 ? 15 : 19) * p[3] * (0.9 + b * 0.28)).toFixed(1) + "px Sora, sans-serif"; c.fillStyle = b > 0.8 ? "#ffffff" : "#b4c5ff"; c.globalAlpha = lim(b * (0.85 + p[2] * 0.3) + 0.14, 0.3, 1); c.fillText(D[i][0], p[0], p[1]); });
    } };
  });

  // 4. Descida: um relevo em 3D e luzes que rolam até algum vale
  peca("des", function () {
    var L = 34, C = 60, B = [], espera = 0, OX, OY, EX, EY, EZ;
    function f(x, y) { return 0.42 * Math.sin(x * 2.3 + 0.5) * Math.cos(y * 2.1 - 0.4) + 0.17 * Math.sin(x * 4.6 - y * 3.1) + 0.17 * (x * x * 0.55 + y * y * 0.75) - 0.75 * Math.exp(-((x - 0.62) * (x - 0.62) + (y - 0.25) * (y - 0.25)) * 5.5) - 0.42 * Math.exp(-((x + 0.7) * (x + 0.7) + (y + 0.35) * (y + 0.35)) * 6); }
    function P(x, y, z) { var g = 0.42; return [OX + (x * Math.cos(g) - y * Math.sin(g)) * EX, OY + (x * Math.sin(g) + y * Math.cos(g)) * EY - z * EZ]; }
    function solta(x, y) { B.push({ x: x, y: y, vx: 0, vy: 0, r: [], v: 0, q: 0 }); if (B.length > 9) B.shift(); }
    [[-1, -0.9], [0.1, -0.95], [1.05, 0.95], [-0.2, 0.9]].forEach(function (p) { solta(p[0], p[1]); });
    return {
      mede: function (W, H) { OX = W * 0.5; OY = H * 0.5; EX = Math.min(W * 0.36, H * 0.9); EY = H * 0.255; EZ = H * 0.235; },
      toque: function (x, y) { var g = 0.42, a = (x - OX) / EX, b = (y - OY) / EY; solta(lim(a * Math.cos(g) + b * Math.sin(g), -1.1, 1.1), lim(-a * Math.sin(g) + b * Math.cos(g), -1.1, 1.1)); espera = -2; },
      passo: function (c, W, H, dt, t) {
        espera += dt; if (espera > 2.4) { espera = 0; var q = Math.random() * TAU; solta(Math.cos(q), Math.sin(q)); }
        B.forEach(function (b) { for (var s = 0; s < 2; s++) { var h = 0.01, gx = (f(b.x + h, b.y) - f(b.x - h, b.y)) / 2 / h, gy = (f(b.x, b.y + h) - f(b.x, b.y - h)) / 2 / h, d = dt / 2; b.vx = (b.vx - gx * d * 2) * Math.exp(-d * 1.7); b.vy = (b.vy - gy * d * 2) * Math.exp(-d * 1.7); b.x = lim(b.x + b.vx * d, -1.15, 1.15); b.y = lim(b.y + b.vy * d, -1.15, 1.15); } if (dt) { b.r.push([b.x, b.y]); if (b.r.length > 90) b.r.shift(); } b.q = Math.hypot(b.vx, b.vy) < 0.02 ? b.q + dt : 0; b.v = b.q > 5 ? b.v - dt : Math.min(1, b.v + dt * 2); }); B = B.filter(function (b) { return b.v > 0 || b.q < 1; });
        var i, j, p; // linhas de trás para a frente; cada faixa cobre a anterior
        for (j = 0; j <= L; j++) { var y = -1.15 + 2.3 * j / L; c.beginPath(); for (i = 0; i <= C; i++) { var x = -1.15 + 2.3 * i / C; p = P(x, y, f(x, y)); c.lineTo(p[0], p[1]); } c.save(); p = P(1.15, y, -1.6); c.lineTo(p[0], p[1]); p = P(-1.15, y, -1.6); c.lineTo(p[0], p[1]); c.closePath(); c.globalAlpha = 1; c.fillStyle = "#0c1f66"; c.fill(); c.restore();
          var gr = c.createLinearGradient(0, OY - EZ * 0.8, 0, OY + EY + EZ * 0.7); gr.addColorStop(0, "#dbe4ff"); gr.addColorStop(0.45, "#5f82ff"); gr.addColorStop(1, "#2340a8"); c.strokeStyle = gr; c.lineWidth = 1.4; c.globalAlpha = 0.35 + 0.55 * j / L; c.beginPath(); for (i = 0; i <= C; i++) { x = -1.15 + 2.3 * i / C; p = P(x, y, f(x, y)); c.lineTo(p[0], p[1]); } c.stroke(); }
        c.globalCompositeOperation = "lighter";
        B.forEach(function (b) { for (var k = 1; k < b.r.length; k++) { var a = b.r[k - 1], e = b.r[k], A = P(a[0], a[1], f(a[0], a[1]) + 0.03), F = P(e[0], e[1], f(e[0], e[1]) + 0.03); c.globalAlpha = Math.pow(k / b.r.length, 2) * 0.85; c.strokeStyle = "#b4c5ff"; c.lineWidth = 0.6 + 2.6 * k / b.r.length; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(F[0], F[1]); c.stroke(); } var p = P(b.x, b.y, f(b.x, b.y) + 0.03); brilho(c, p[0], p[1], 4.6 * b.v, "#ffffff", b.v); });
      }
    };
  });

  // 5. Rede: cada neurônio só ouve os vizinhos, e ondas aparecem sozinhas
  peca("red", function () {
    var N = 86, V = [], S = [], espera = 0, W0 = 1, H0 = 1;
    while (V.length < N) { var a = R() * TAU, r = Math.sqrt(R()), x = Math.cos(a) * r, y = Math.sin(a) * r, z = R(); if (V.every(function (v) { return Math.hypot(v.x - x, (v.y - y)) > 0.13; })) V.push({ x: x, y: y, z: z, e: 0, b: 0, d: 0, l: [] }); }
    V.forEach(function (v, i) { V.map(function (w, j) { return [Math.hypot(v.x - w.x, v.y - w.y), j]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(1, 5).forEach(function (o) { v.l.push({ p: o[1], k: G() * 0.35, d: o[0] }); }); });
    function dispara(v) { v.b = 1; v.e = 0; v.d = 1.7; v.l.forEach(function (l) { if (S.length < 260) S.push({ a: v, l: l, p: 0 }); }); }
    function pos(v) { return [W0 / 2 + v.x * W0 * 0.46, H0 / 2 + v.y * H0 * 0.42]; }
    function curva(A, B, k, u) { var mx = (A[0] + B[0]) / 2 - (B[1] - A[1]) * k, my = (A[1] + B[1]) / 2 + (B[0] - A[0]) * k, q = 1 - u; return [q * q * A[0] + 2 * q * u * mx + u * u * B[0], q * q * A[1] + 2 * q * u * my + u * u * B[1], mx, my]; }
    function perto(x, y) { return V.reduce(function (m, v) { var p = pos(v), q = pos(m); return Math.hypot(p[0] - x, p[1] - y) < Math.hypot(q[0] - x, q[1] - y) ? v : m; }); }
    return {
      mede: function (W, H) { W0 = W; H0 = H; }, toque: function (x, y) { dispara(perto(x, y)); },
      passo: function (c, W, H, dt, t, rato) {
        espera -= dt; if (espera < 0) { espera = 1.1 + Math.random() * 1.2; dispara(V[Math.random() * N | 0]); }
        if (rato.em && dt) { var v = perto(rato.x, rato.y); if (v.d <= 0 && Math.random() < dt * 5) dispara(v); }
        V.forEach(function (v) { v.b *= Math.exp(-dt * 1.7); v.e *= Math.exp(-dt * 0.9); v.d -= dt; v.x += Math.sin(t * 0.5 + v.z * 40) * dt * 0.004; });
        S = S.filter(function (s) { s.p += dt * 0.55 / (s.l.d + 0.12); if (s.p < 1) return true; var w = V[s.l.p]; if (w.d <= 0) { w.e += 0.5 + Math.random() * 0.36; if (w.e > 0.66) dispara(w); } return false; });
        c.lineWidth = 1.1; c.strokeStyle = "#4a66b8"; V.forEach(function (v) { var A = pos(v); v.l.forEach(function (l) { var B = pos(V[l.p]), m = curva(A, B, l.k, 0.5); c.globalAlpha = 0.2 + (v.b + V[l.p].b) * 0.42; c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(m[2], m[3], B[0], B[1]); c.stroke(); }); });
        c.globalCompositeOperation = "lighter"; S.forEach(function (s) { var A = pos(s.a), B = pos(V[s.l.p]); for (var k = 0; k < 9; k++) { var u = s.p - k * 0.05; if (u < 0) break; var q = curva(A, B, s.l.k, u); c.globalAlpha = 0.9 * (1 - k / 9); c.fillStyle = k ? "#5f82ff" : "#dbe4ff"; c.beginPath(); c.arc(q[0], q[1], 3 - k * 0.22, 0, TAU); c.fill(); } });
        V.forEach(function (v) { var p = pos(v), r = 2.2 + v.z * 2.4; brilho(c, p[0], p[1], r + v.b * 4.2, v.b > 0.35 ? "#ffffff" : v.e > 0.3 ? "#9db6ff" : "#3f6bff", 0.6 + v.z * 0.35 + v.b * 0.4); });
      }
    };
  });

  // 6. Frase: o caminho escolhido e os que ficaram para trás
  peca("fra", function () {
    var F = ["the", ["machine", "answer", "silence"], ["looked", "waited", "stopped"], ["back", "away", "again"], ["and", "until", "because"], ["wondered", "smiled", "learned"], ["if", "why", "how"], ["the", "a", "every"], ["pattern", "future", "signal"], ["was", "could", "would"], ["always", "never", "almost"], ["there,", "alone,", "asleep,"], ["waiting", "hidden", "awake"], ["for", "in", "behind"]];
    var P = [0.58, 0.27, 0.15], n = 0, u = 0, y = [0], lado = [[0, -1, 1], [0, 1, -1]];
    function op(i) { var o = F[i % F.length]; return typeof o === "string" ? [o] : o; }
    function rota(i) { while (y.length <= i) y.push(lim(y[y.length - 1] * 0.55 + Math.sin(y.length * 2.4) * 0.34, -0.5, 0.5)); return y[i]; }
    return { passo: function (c, W, H, dt, t) {
      u += dt / 1.55; if (u >= 1) { u -= 1; n++; } var anda = sua(lim((u - 0.45) / 0.55, 0, 1)), D = Math.max(112, W * 0.235), x0 = W * 0.36, tam = W < 420 ? 16 : 20; c.textBaseline = "middle"; c.textAlign = "center";
      for (var i = Math.max(0, n - 4); i <= n + 3; i++) {
        var X = x0 + (i - n - anda) * D, Y = H / 2 + rota(i) * H * 0.5, o = op(i), dist = i - n - anda, futuro = i > n, certo = i <= n ? 1 : i === n + 1 ? sua(lim(u * 2.2, 0, 1)) : 0;
        for (var k = o.length; k--;) {
          var s = lado[i % 2][k], yk = Y + s * H * (0.25 + (i % 3) * 0.03), pr = o.length > 1 ? P[k] : 1, vis = k === 0 ? 1 : futuro ? 1 : lim(1 + dist * 1.25, 0, 1) * 0.6 + 0.08; if (i === n + 1 && k) vis *= 1 - certo * 0.5; if (i > n + 1) vis *= lim(1.15 - (dist - 1.2) * 0.75, 0, 0.7); if (dist < -2) vis *= lim(3.4 + dist, 0, 1);
          if (vis <= 0.01) continue; var lw = c.font = (k === 0 && certo > 0.6 ? 600 : 400) + " " + tam + "px Sora, sans-serif", meia = c.measureText(o[k]).width / 2 + 9;
          if (i > 0) { var pv = op(i - 1)[0], Xa = X - D + c.measureText(pv).width / 2 + 11, Ya = H / 2 + rota(i - 1) * H * 0.5, Xb = X - meia, m = (Xa + Xb) / 2; if (Xb > Xa) { c.globalAlpha = vis * (k === 0 ? 0.35 + certo * 0.65 : 0.6); c.strokeStyle = k === 0 && certo > 0.3 ? "#5f82ff" : "#4d64a6"; c.lineWidth = 0.8 + pr * 4.5; c.beginPath(); c.moveTo(Xa, Ya); c.bezierCurveTo(m, Ya, m, yk, Xb, yk); c.stroke(); if (i === n + 1 && k === 0 && certo < 1) { var q = certo, w = 1 - q; brilho(c, w * w * w * Xa + 3 * w * w * q * m + 3 * w * q * q * m + q * q * q * Xb, w * w * w * Ya + 3 * w * w * q * Ya + 3 * w * q * q * yk + q * q * q * yk, 3.4, "#ffffff", 1); } } }
          c.globalAlpha = vis * (k === 0 ? 0.45 + certo * 0.55 : 0.75); c.fillStyle = k === 0 && certo > 0.6 ? "#ffffff" : "#a9b9e6"; c.fillText(o[k], X, yk);
        }
      }
      c.globalCompositeOperation = "destination-in"; c.globalAlpha = 1; var g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "transparent"); g.addColorStop(0.12, "#000"); g.addColorStop(0.84, "#000"); g.addColorStop(1, "transparent"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    } };
  });
})();
