/* Formas da nuvem de pontos, calculadas em segundo plano.
   Cada ponto: x, y, z, normal (3), brilho ou sulco, acaso. */
"use strict";
var N;
function ga(){return (R()+R()+R()+R()-2)*.87}
// Cérebro em 3D por função de distância. x = frente, y = cima, z = lado
var sem=77;function R(){sem=(sem*48271)%2147483647;return sem/2147483647}
var K=[];for(var i=0;i<18;i++){var u=R()*2-1,t=R()*6.2832,q=Math.sqrt(1-u*u),m=19+R()*5;K.push([q*Math.cos(t)*m*.85,u*m,q*Math.sin(t)*m,R()*6.2832])}
function ell(x,y,z,a,b,c,r,s,t){x-=a;y-=b;z-=c;var k0=Math.hypot(x/r,y/s,z/t),k1=Math.hypot(x/r/r,y/s/s,z/t/t);return k0*(k0-1)/(k1||1e-6)}
function su(a,b,k){var h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
var S=0; // quão fundo no sulco está o último ponto avaliado
function sulco(x,y,z){var f=0;for(var i=0;i<K.length;i++){var k=K[i];f+=Math.cos(k[0]*x+k[1]*y+k[2]*z+k[3])}f/=3;return Math.exp(-f*f*7)}
function D(x,y,zz,liso){var z=Math.abs(zz);
 var d=ell(x,y,z,0,.13,.25,.95,.6,.37);d=su(d,ell(x,y,z,.46,.02,.24,.52,.45,.33),.18);d=su(d,ell(x,y,z,-.55,.03,.23,.46,.42,.32),.18);
 d=su(d,ell(x,y,z,.14,-.34,.40,.58,.22,.22),.035);
 d=Math.max(d,-(y+.52-.1*x*x)); var fis=.022-z;d=-su(-d,-fis,.06);
 S=0;var c=1,s=1;
 if(d<.2){var g=liso?0:sulco(x,y,zz);S=g;d+=g*.06}
 c=ell(x,y,z,-.58,-.47,.19,.34,.215,.30);if(c<.12&&!liso){var o=.5+.5*Math.cos(y*78+x*26+z*8);if(c<d)S=o*.85;c+=o*.016}
 var h=Math.min(1,Math.max(0,((x+.2)*-.14+(y+.35)*-.72)/(.14*.14+.72*.72)));s=Math.hypot(x+.2+.14*h,y+.35+.72*h,z)-(.125-.03*h);if(s<d&&s<c)S=0;
 return Math.min(d,c,s)}
function N3(x,y,z){var e=.006,a=D(x+e,y,z)-D(x-e,y,z),b=D(x,y+e,z)-D(x,y-e,z),c=D(x,y,z+e)-D(x,y,z-e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]}
// n pontos espalhados pela superfície: posição, normal, sulco, acaso
function superficie(n){var o=[],c=0;while(c<n){var x=R()*2.1-1.05,y=R()*1.95-1.12,z=R()*1.36-.68,d=D(x,y,z);if(Math.abs(d)>.09)continue;for(var k=0;k<4;k++){var g=N3(x,y,z);x-=g[0]*d*.9;y-=g[1]*d*.9;z-=g[2]*d*.9;d=D(x,y,z)}if(Math.abs(d)>.01)continue;g=N3(x,y,z);D(x,y,z);o.push(x,y,z,g[0],g[1],g[2],S,R());c++}return o}
function chata(f,ang){var l=[];for(var i=0;i<N;i++)l.push(f(i));var c=Math.cos(ang),s=Math.sin(ang);l.forEach(p=>p._=p[0]*c+p[2]*s+(R()-.5)*.25);l.sort((a,b)=>a._-b._);var o=new Float32Array(N*8);l.forEach((p,i)=>o.set(p,i*8));return o}
function fCerebro(){var s=[],b=superficie(N*1.12|0);for(var i=0;i<b.length&&s.length<N*8;i+=8)if(!(b[i+1]<-.5&&Math.abs(b[i+2])<.16&&b[i]>-.45))for(var j=0;j<8;j++)s.push(b[i+j]);while(s.length<N*8)s.push(s[s.length-N]);return i=>s.slice(i*8,i*8+8)}

// fios curvos entre centros difusos
function fRede(){var c=[];while(c.length<26){var p=[ga()*1.05,ga()*.62,ga()*.62];if(c.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])>.2))c.push(p)}var l=[];c.forEach((a,i)=>c.map((b,j)=>[Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),j]).sort((x,y)=>x[0]-y[0]).slice(1,6).forEach(o=>{for(var k=0;k<4;k++)l.push([a,c[o[1]],[ga()*.3,ga()*.3,ga()*.3],R()])}));
 return i=>{if(i<N*.2){var a=c[i%c.length],s=.02+R()*R()*.11;return[a[0]+ga()*s,a[1]+ga()*s,a[2]+ga()*s,0,0,0,.9,-1]}var e=l[i%l.length],k=R(),q=Math.sin(k*3.1416);return[0,1,2].map(d=>e[0][d]+(e[1][d]-e[0][d])*k+e[2][d]*q+ga()*.006).concat([0,0,0,e[3],k])}}
// abertura: anéis e raios em volta de um vazio
function fOlho(){return i=>{var u=i/N,a,r;if(u<.62){a=Math.round(R()*120)/120*6.2832+ga()*.02;r=.24+Math.pow(R(),1.5)*.42;a+=r*.7}else if(u<.8){r=[.235,.52,.7,.9][R()*4|0]+ga()*.012;a=R()*6.2832}else{a=R()*6.2832;r=.6+Math.pow(R(),2)*.75}var b=r<.27?1.05:.75-.5*Math.min(1,(r-.24)/.7);return[Math.cos(a)*r*1.12,Math.sin(a)*r*.86,.32-.55*r*r+ga()*.02,0,0,0,b,R()]}}
// restos de escrita em anéis inclinados
function fTexto(pts){var w=1500;
 var G=[[1.0,.25,.0],[.80,-.5,.7],[.60,.75,-.5],[.42,-.2,1.1]];return i=>{var j=[0,0,0,1,1,1,2,2,3][i%9],l=pts[j],q=l[R()*l.length|0],a=-(q%w+R())/w*6.2832,g=G[j],r=g[0],y=(47.5-((q/w|0)+R()))*.0042*(.55+r*.5),p=[Math.cos(a)*r,y,Math.sin(a)*r],s=Math.sin(g[1]),k=Math.cos(g[1]);p=[p[0]*k-p[1]*s,p[0]*s+p[1]*k,p[2]];s=Math.sin(g[2]*.6);k=Math.cos(g[2]*.6);p=[p[0],p[1]*k-p[2]*s,p[1]*s+p[2]*k];var so=R()<.4?.04:.004;p=p.map(v=>v+ga()*so);return[p[0],p[1],p[2],0,0,0,[.75,.6,.85,.95][j],R()]}}
// feixe de fios torcidos num toro
function fPadrao(){var f=54;return i=>{var k=i%f,u=R()*6.2832,v=k/f*6.2832+u*2.5,m=.27+.09*Math.sin(u*3),c=.62+m*Math.cos(v),n=[Math.cos(u)*Math.cos(v),Math.sin(v),Math.sin(u)*Math.cos(v)];return[Math.cos(u)*c,m*Math.sin(v)*1.1,Math.sin(u)*c,n[0],n[1],n[2],.62,k/f]}}
// véu: poucos fios longos, ondulando
function fRelevo(){var f=64;return i=>{var k=i%f,x=(R()-.5)*2.3,z=(k/(f-1)-.5)*1.3;return[x,0,z,0,1,0,.5,k/f]}}

var CIC=5.6;var ANG=[t=>Math.PI+.62-t*.26,t=>.75-t*.13,t=>.55-t*.14,t=>.4-t*.2,t=>.3+t*.16,t=>-.35+t*.1];
onmessage=function(e){N=e.data.n;
 // o cérebro é o mais demorado e abre a página, por isso vem primeiro
 [[0,fCerebro],[1,fRede],[2,fOlho],[4,fPadrao],[5,fRelevo],[3,function(){return fTexto(e.data.texto)}]].forEach(function(o){var d=chata(o[1](),ANG[o[0]](CIC*.6));postMessage({i:o[0],d:d},[d.buffer])});close()};
