(()=>{
// El tabique: cada rasilla es una caja en metros, vista con la cámara de la foto. Mismo código para el dibujo quieto (node, SVG) y para la caída (canvas).
const G=9.8;
const azar=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// e: {f,cx,hy,hc cámara · x,z,dx,dz arranque y dirección del tabique · W,H · bw,bh · borde(y,r) metros ya caídos por la izquierda · hueco [s0,y0,s1,y1,[baldas]]}
function levanta(e){
  const r=azar(e.sem||5),L=[],n=Math.round(e.H/e.bh),bh=e.H/n;
  for(let i=n-1;i>=0;i--){let s=i%2?-e.bw/2:0;for(;s<e.W-.01;s+=e.bw){
    let T=[[Math.max(0,s),Math.min(e.W,s+e.bw)]];const y=i*bh,h=e.hueco;
    if(h&&y+bh/2>h[1]&&y+bh/2<h[3])T=T.flatMap(([a,b])=>[[a,Math.min(b,h[0])],[Math.max(a,h[2]),b]]);
    for(const[a,b]of T){const w=b-a,m=(a+b)/2,b0=e.borde[0]+e.borde[1]*Math.pow((y+bh/2)/e.H,e.borde[2]),q=m-b0-(r()-.45)*.42;if(w<.045||q<0)continue;L.push({s:m,y:y+bh/2,w:w-.016,h:bh-.016,q})}}}
  if(e.hueco)for(const y of e.hueco[4])L.push({s:(e.hueco[0]+e.hueco[2])/2,y,w:e.hueco[2]-e.hueco[0],h:.035,q:.55,balda:1,g:.3});
  // orden: desde el borde roto y de arriba abajo; ninguna cae antes que las que carga encima
  L.sort((a,b)=>b.y-a.y);
  L.forEach((p,i)=>{p.t=p.q*e.ritmo[0]+(e.H-p.y)*e.ritmo[1]+r()*.1;
    for(let j=0;j<i;j++){const o=L[j];if(o.y>p.y+.01&&o.y-p.y<bh*1.4&&Math.abs(o.s-p.s)<(o.w+p.w)/2-.03)p.t=Math.max(p.t,o.t+.045)}
    p.g=p.g||.05;p.vn=e.vn[0]+r()*e.vn[1]+(p.y/e.H)*.35;p.vs=e.lado[0]+(r()-.5)*e.lado[1];p.w1=(2.2+r()*4.2)*(r()<.82?1:-1);p.w2=(r()-.5)*2.4;p.w3=(r()-.5)*2.6});
  const t0=Math.min(...L.map(p=>p.t));L.forEach(p=>p.t-=t0);// el final es de verdad el final: cuando la última sale del cuadro
  L.fin=0;for(const p of L){let u=.2;for(;u<3;u+=.04){const Q=caras(e,p,u);if(!Q||Q.every(q=>q.every(v=>v[1]>e.alto||v[0]<0||v[0]>e.ancho)))break}L.fin=Math.max(L.fin,p.t+u)}return L}
// dónde está una rasilla a los u segundos de soltarse: caída libre, dos botes y sigue rodando hacia quien mira
function estado(p,u){
  const o={s:p.s,y:p.y,n:0,a:0,b:0,c:0};if(u<=0)return o;
  const suelo=.07,T=Math.sqrt(2*Math.max(0,p.y-suelo)/G),k=1-Math.exp(-u*5);
  o.n=p.vn*(u-(1-Math.exp(-u*5))/5);o.s=p.s+p.vs*u;o.a=p.w1*u*k;o.b=p.w2*u*k;o.c=p.w3*u*k;
  if(u<T)o.y=p.y-G*u*u/2;
  else{let v=G*T*.27,x=u-T,j=0;while(j<5&&x>2*v/G){x-=2*v/G;v*=.52;j++}o.y=j<5?suelo+v*x-G*x*x/2:suelo}
  return o}
// las seis caras de la caja ya proyectadas; devuelve los polígonos visibles en px de la foto
const CARAS=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
function caras(e,p,u){
  const o=estado(p,u),nx=e.dz,nz=-e.dx,hw=p.w/2,hh=p.h/2,g=p.g,V=[],ca=Math.cos(o.a),sa=Math.sin(o.a),cb=Math.cos(o.b),sb=Math.sin(o.b),cc=Math.cos(o.c),sc=Math.sin(o.c);
  for(const[i,j,k]of[[-1,1,0],[1,1,0],[1,-1,0],[-1,-1,0],[-1,1,-1],[1,1,-1],[1,-1,-1],[-1,-1,-1]]){
    let a=i*hw,b=j*hh,c=k*g+(u>0?g/2:0),t;                // a: a lo largo · b: alto · c: hacia quien mira
    t=a*cc-b*sc;b=a*sc+b*cc;a=t;t=b*ca-c*sa;c=b*sa+c*ca;b=t;t=a*cb+c*sb;c=-a*sb+c*cb;a=t;
    const S=o.s+a,Y=o.y+b,N=o.n+c-(u>0?g/2:0),X=e.x+S*e.dx+N*nx,Z=e.z+S*e.dz+N*nz;if(Z<.35)return null;
    V.push([e.cx+e.f*X/Z,e.hy+e.f*(e.hc-Y)/Z])}
  const Q=[];(u>0?CARAS:CARAS.slice(0,1)).forEach((c,f)=>{const q=c.map(i=>V[i]);q.f=f;let A=0;for(let i=0;i<4;i++){const m=q[i],n=q[(i+1)%4];A+=m[0]*n[1]-n[0]*m[1]}if(A>0)Q.push(q)});
  Q.z=o.n;return Q}
// un punto del suelo o del techo (s a lo largo, n hacia quien mira, y altura), en px de la foto
function punto(e,s,n,y){const X=e.x+s*e.dx+n*e.dz,Z=e.z+s*e.dz-n*e.dx;return Z<.35?null:[e.cx+e.f*X/Z,e.hy+e.f*(e.hc-y)/Z]}
// la sombra de una rasilla en el suelo: más pequeña y más oscura cuanto más cerca
function sombra(e,p,u){const o=estado(p,u);if(u<=0||o.y>1.3)return null;const k=1-o.y/1.3,m=1+(1-k)*.5,c=Math.cos(o.b),s=Math.sin(o.b),hw=p.w/2*m,hh=(p.h/2*Math.abs(Math.cos(o.a))+p.g/2)*m+.02,Q=[];
  for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const a=i*hw,b=j*hh,v=punto(e,o.s+a*c+b*s,o.n-a*s+b*c,0);if(!v)return null;Q.push(v)}Q.k=k*k;return Q}
const ESC={"hero":{"huella":1,"f":1405,"cx":1440,"hy":988,"hc":1.0,"x":0.145,"z":3.85,"dx":0.793,"dz":-0.609,"W":2.95,"H":2.5,"bw":0.36,"bh":0.18,"borde":[0.12,0.95,0.8],"ritmo":[0.82,0.42],"vn":[1.15,0.75],"sem":7,"lin":4.2,"lado":[0.55,0.5],"ancho":2880,"alto":1920},"p1":{"f":3141,"cx":1404,"hy":858,"hc":1.47,"x":-1.16,"z":4.66,"dx":1,"dz":0,"W":3.6,"H":2.35,"bw":0.36,"bh":0.18,"borde":[1.0,1.0,0.9],"ritmo":[0.62,0.36],"vn":[1.3,0.8],"sem":9,"lin":4.6,"lado":[-0.22,0.4],"ancho":3327,"alto":2218},"p2":{"f":4332,"cx":2213,"hy":2303,"hc":1.22,"x":-1.05,"z":2.59,"dx":1,"dz":0,"W":1.5,"H":2.59,"bw":0.3,"bh":0.15,"borde":[-0.35,0.75,2.2],"hueco":[0.34,0.72,1.18,2.05,[1.14,1.6]],"ritmo":[0.5,0.26],"vn":[0.95,0.6],"sem":4,"lin":6.4,"lado":[-0.05,0.4],"ancho":4160,"alto":4655}},CAJA={"hero":[0,0,2880,1920],"hero-m":[1330,0,2830,1920],"p1":[0,0,3327,2218],"p1-m":[960,0,2660,2218],"p2":[0,980,4160,4655],"p2-m":[0,0,4160,5072]};
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)],raiz=document.documentElement,mv=raiz.classList.contains('mv'),MOV=matchMedia('(max-width:799px)'),CU='cubic-bezier(.19,1,.22,1)',lim=v=>Math.min(1,Math.max(0,v));
// al soltarse, la rasilla deja de ser dibujo y pesa: cada cara con su luz (frente, dorso, cantos, tabla de arriba, tabla de abajo)
const TONO=['#2B49FF','#1B34D6','#152BB8','#152BB8','#6E84FF','#0F1F8C'];
// ---------- un dibujo que puede caerse: pinta el instante t sobre su lienzo
function dibujo(dib){
  const k=dib.dataset.k,e=ESC[k];if(!e)return null;const li=$('.lienzo',dib),cv=document.createElement('canvas'),x=cv.getContext('2d'),P=levanta(e);let esc=1,ox=0,oy=0,ult=-1,X1=0,Y1=0;
  li.insertBefore(cv,$('.corte',li));
  const D={P,fin:P.fin,
    mide(){const c=CAJA[k+(MOV.matches?'-m':'')],w=li.offsetWidth,h=li.offsetHeight,d=Math.min(devicePixelRatio||1,2,2160/w);cv.width=Math.round(w*d);cv.height=Math.round(h*d);esc=cv.width/(c[2]-c[0]);ox=c[0];oy=c[1];X1=c[2];Y1=c[3];const t=ult;ult=-1;D.pinta(Math.max(0,t))},
    pinta(t){if(t===ult)return;ult=t;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);if(t>=P.fin&&!e.huella)return;
      x.setTransform(esc,0,0,esc,-ox*esc,-oy*esc);x.fillStyle='rgba(27,59,255,.36)';x.strokeStyle='#1B3BFF';x.lineWidth=e.lin;x.lineJoin='round';
      if(e.huella&&t>0)huella(lim(t/P.fin*1.5));if(t>=P.fin)return;
      const A=[];x.beginPath();
      for(const p of P){const u=t-p.t,Q=caras(e,p,u);if(!Q)continue;if(u<=0){for(const q of Q)traza(q)}else if(Q.some(q=>q.some(v=>v[0]>ox&&v[0]<X1&&v[1]<Y1))){Q.s=sombra(e,p,u);A.push(Q)}}
      x.fill();x.stroke();A.sort((a,b)=>a.z-b.z);
      x.fillStyle='#0a0d1c';for(const Q of A)if(Q.s){x.globalAlpha=.42*Q.s.k;x.beginPath();traza(Q.s);x.fill()}x.globalAlpha=1;
      x.strokeStyle='#0b22b8';x.lineWidth=e.lin*.55;for(const Q of A)for(const q of Q){x.fillStyle=TONO[q.f];x.beginPath();traza(q);x.fill();x.stroke()}}};
  // lo que queda en el plano cuando se tira un tabique: su sitio, a trazos, en el suelo y en el techo
  const huella=k=>{x.save();x.lineWidth=e.lin*1.25;x.setLineDash([e.lin*9,e.lin*5]);for(const y of[0,e.H])for(const n of[0,.09]){const a=punto(e,0,n,y);let b=null;for(let s=e.W*k;s>0&&!b;s-=.05)b=punto(e,s,n,y);if(a&&b){x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}}x.restore()};
  const traza=q=>{x.moveTo(q[0][0],q[0][1]);x.lineTo(q[1][0],q[1][1]);x.lineTo(q[2][0],q[2][1]);x.lineTo(q[3][0],q[3][1]);x.closePath()};
  D.mide();dib.classList.add('pintado');return D}
// ---------- la caída va con el scroll, hacia abajo y hacia arriba
if(mv){
  const caida=$('.caida'),ES=[];let vh=innerHeight,corre=false,ant=0;
  const nueva=(sec,k,desde,hasta)=>{const dib=$(`.dib[data-k=${k}]`,sec),d=dibujo(dib);if(!d)return;const o={sec,d,dib,desde,hasta,t:0,a:0,b:1,pon:null,nota:$('.nota',k=='hero'?dib:$('.marco',sec))};ES.push(o);return o};
  if(caida){const o=nueva(caida,'hero',0,1);if(o)o.vuelve=1}
  const an=$('.obra#angli'),ll=$('.obra#llull');
  if(an){const o=nueva(an,'p1',.04,.6),asi=$('.asi',an),marco=$('.marco',an),peg=$('.pega',an);let m,W,H,s0;
    o.crece=()=>{const dw=o.dib;W=peg.clientWidth;H=peg.clientHeight;m={l:marco.offsetLeft,t:marco.offsetTop,w:marco.offsetWidth,h:marco.offsetHeight};Object.assign(dw.style,{left:-m.l+'px',top:-m.t+'px',right:'auto',bottom:'auto',width:W+'px',height:H+'px'});
      const r=parseFloat(getComputedStyle($('.lienzo',dw)).getPropertyValue(MOV.matches?'--rm':'--r'));s0=Math.max(m.w,r*m.h)/Math.max(W,r*H)};
    o.pon=p=>{let e=lim((p-.64)/.26);e=e*e*(3-2*e);const z=(a,b)=>a+(b-a)*e,s=z(s0,1),cx=z(m.l+m.w/2,W/2),cy=z(m.t+m.h/2,H/2),L=z(m.l,0),T=z(m.t,0),Rr=z(m.l+m.w,W),B=z(m.t+m.h,H);
      o.dib.style.transform=`translate(${(cx-W/2).toFixed(2)}px,${(cy-H/2).toFixed(2)}px) scale(${s.toFixed(5)})`;
      o.dib.style.clipPath=`inset(${((T-cy)/s+H/2).toFixed(2)}px ${(W/2-(Rr-cx)/s).toFixed(2)}px ${(H/2-(B-cy)/s).toFixed(2)}px ${((L-cx)/s+W/2).toFixed(2)}px)`;asi.classList.toggle('ve',e>.93)}}
  if(ll)nueva(ll,'p2',.06,.94);
  // medidas: solo al cargar y al cambiar de tamaño, nunca durante el scroll
  const mide=()=>{vh=innerHeight;for(const o of ES){if(o.crece)o.crece();o.d.mide();const r=o.sec.getBoundingClientRect(),y=r.top+scrollY,p=$('.pega',o.sec),h=p.offsetHeight,top=parseFloat(getComputedStyle(p).top)||0;o.a=o.sec===caida?0:y-top;o.b=Math.max(o.a+1,y-top+r.height-h-(o.sec===caida?vh*.12:0))}pide()};
  const meta=o=>lim((scrollY-o.a)/(o.b-o.a));
  const paso=ts=>{const dt=Math.min(.05,(ts-ant)/1000||.016);ant=ts;let sigue=false;
    for(const o of ES){const p=meta(o),q=o.p===undefined?p:o.p+(p-o.p)*(1-Math.exp(-dt*13)),n=Math.abs(p-q)<.0004?p:q;if(n===o.p)continue;o.p=n;if(n!==p)sigue=true;
      const t=lim((n-o.desde)/(o.hasta-o.desde))*o.d.fin;o.d.pinta(t);if(o.nota)o.nota.classList.toggle('ida',t>o.d.fin*.3&&!(o.vuelve&&t>o.d.fin*.86));if(o.pon)o.pon(n)}
    if(sigue)requestAnimationFrame(paso);else corre=false};
  const pide=()=>{if(!corre){corre=true;ant=performance.now();requestAnimationFrame(paso)}};
  addEventListener('scroll',pide,{passive:true});let an0=innerWidth,al0=innerHeight,re;
  addEventListener('resize',()=>{if(MOV.matches&&innerWidth==an0&&Math.abs(innerHeight-al0)<130)return;an0=innerWidth;al0=innerHeight;clearTimeout(re);re=setTimeout(()=>{ES.forEach(o=>o.p=undefined);mide()},80)});
  let H0=0;mide();new ResizeObserver(()=>{const h=raiz.scrollHeight;if(Math.abs(h-H0)>1){H0=h;mide()}}).observe(document.body)}
// ---------- las cinco obras: tirar y volver a levantar con el botón
$$('.quita').forEach(b=>{const m=$('.marco',b.closest('.ob')),dib=$('.dib',m),d=dibujo(dib);let t=0,va=0,ant=0,pend=0;const paso=ts=>{const dt=Math.min(.05,(ts-ant)/1000);ant=ts;t=Math.min(d.fin,Math.max(0,t+va*dt*(va<0?1.8:1)));d.pinta(t);pend=t>0&&t<d.fin?requestAnimationFrame(paso):0};
  if(d)addEventListener('resize',d.mide);
  b.addEventListener('click',()=>{const f=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',f);b.textContent=f?b.dataset.no:b.dataset.si;m.classList.toggle('ida',f);if(!d)return;va=f?1:-1;if(!mv){t=f?d.fin:0;d.pinta(t);return}ant=performance.now();if(!pend){t=Math.min(d.fin-.001,Math.max(.001,t));pend=requestAnimationFrame(paso)}})});
// ---------- cabecera: vuelve al subir, cuando ya se ha pasado la portada
const cab=$('.cab'),sale=$('.caida')||$('.port');if(cab&&!MOV.matches){let y0=scrollY,lejos=false;new IntersectionObserver(([e])=>{lejos=!e.isIntersecting&&e.boundingClientRect.top<0;if(!lejos)cab.classList.remove('ve','arriba');else setTimeout(()=>lejos&&cab.classList.add('arriba'),0)}).observe(sale);
  addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-y0)<8)return;cab.classList.toggle('ve',lejos&&y<y0);y0=y},{passive:true})}
// ---------- las obras de línea: el dibujo se traza al llegar
if(mv){const io=new IntersectionObserver(L=>L.forEach(e=>{if(e.isIntersecting){e.target.classList.add('trazado');io.unobserve(e.target)}}),{threshold:.55});$$('.dib').forEach(d=>{if(!ESC[d.dataset.k]){d.classList.add('traza');io.observe(d)}})}
// ---------- barra del móvil: se quita cuando el cierre ya está en pantalla
const fija=$('.fija'),cta=$('.cta');if(fija&&cta)new IntersectionObserver(([e])=>fija.classList.toggle('no',e.isIntersecting),{threshold:.02}).observe(cta);
// ---------- menú
const menu=$('.menu');if(menu){const cierra=()=>{if(!mv)return menu.close();menu.animate([{clipPath:'inset(0)'},{clipPath:'inset(100% 0 0 0)'}],{duration:180,easing:CU}).finished.then(()=>menu.close())};
  $('.men').onclick=()=>{menu.showModal();if(mv)menu.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0)'}],{duration:250,easing:CU})};$('.cer').onclick=cierra;menu.addEventListener('cancel',e=>{e.preventDefault();cierra()});$$('a',menu).forEach(a=>a.addEventListener('click',()=>menu.close()))}
// ---------- la frase del cierre
const fr=$('.fr');if(fr){const S=$$('select',fr),wa=$('#wa'),reg=document.createElement('span'),campo=CSS.supports('field-sizing','content');reg.style.cssText='position:absolute;visibility:hidden;white-space:pre;left:0;top:0';if(!campo)$('.f').append(reg);
  const ve=()=>{if(!campo)S.forEach(s=>{reg.textContent=s.selectedOptions[0].text;s.style.width=`calc(${Math.ceil(reg.getBoundingClientRect().width)}px + 1.5em)`});
    const v=n=>fr[n].value;wa.href='https://wa.me/?text='+encodeURIComponent(`Hola, tengo un piso de ${v('m2')} en ${v('barrio')} y quiero ${v('que')}. Me gustaría empezar ${v('cuando')}. ¿Cuándo podríais venir a verlo?`)};
  fr.addEventListener('change',ve);fr.addEventListener('submit',e=>e.preventDefault());addEventListener('pageshow',ve);if(!campo)addEventListener('resize',ve);ve()}
})();
