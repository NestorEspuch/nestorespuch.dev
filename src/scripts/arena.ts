import { Rastro, colorDesdeCSS } from "../lib/surco";
import { crearPasada, espera, posicion, puedePasar } from "../lib/pasada";
import { viento as soplo } from "../lib/deshacer";

declare global {
  interface Window {
    __framesArena: number;
    __framesGrano: number;
  }
}

window.__framesArena = 0;
window.__framesGrano = 0;

const PUNTOS = 32;
const ANCHO = 12;
const PASO = 3;
const INTERVALO = 0.034;
const SEGUIMIENTO = 0.04;
const MARGEN = ANCHO * 3;
const INTERVALO_PASADA = 0.024;
const SUBIDA_ONDAS = 0.12;
const RITMO_GRANO = 15;
const VELOCIDAD_GRANO = 6;

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;
uniform sampler2D tx;uniform vec2 r;uniform vec4 pts[${PUNTOS + 1}];uniform float ancho,celda;uniform vec3 col,lila;uniform vec2 reg;uniform float t,esc,ondas,sem,viento,techo;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gv(vec2 p,float o){float k=floor(sem),u=fract(sem);u=u*u*(3.-2.*u);return .5+(mix(hs(p+fract(k*.618+o)*97.),hs(p+fract((k+1.)*.618+o)*97.),u)-.5)/sqrt(u*u+(1.-u)*(1.-u));}
float A(vec2 p){return texture2D(tx,p/r).a;}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float T(vec2 p,vec2 f){
 vec2 c=f/esc;
 vec2 d=vec2(sin(sem*.45),cos(sem*.35))*4.;
 vec2 j=vec2(n((c+d)/2.6)+.5*n((c-d)/1.1+5.3),n((c-d)/2.6+9.7)+.5*n((c+d)/1.1+2.1))-.75;
 j*=.6+.8*n(c/16.+vec2(sem*.28,-sem*.17));
 float a=A(p+j*1.1*esc);
 float e=clamp(4.*a*(1.-a)*1.6,0.,1.);
 float g=gv(floor(c*.5),0.)*.6+gv(floor(c),.37)*.4;
 return clamp(a+(g-.5)*.9*e,0.,1.);
}
vec3 tinta(vec2 f){
 vec2 p=f/esc/260.;
 float tt=t*.22;
 vec2 w=vec2(sin(p.y*2.3+tt)+.6*sin(p.x*1.4-tt*.7+1.3),sin(p.x*1.9-tt*.8+2.1)+.6*sin(p.y*1.2+tt*.5+.4));
 vec2 q=p+.32*w;
 w=vec2(sin(q.y*3.1-tt*.6+4.2),sin(q.x*2.7+tt*.9+.7));
 q+=.22*w;
 float fase=q.x*1.15+q.y*1.95+.35*sin(q.x*2.2-q.y*1.6+tt*.4);
 float onda=.5+.5*sin(fase*3.1416*1.6);
 return mix(col,mix(lila,vec3(.29,.165,.369),.25),onda*.32*ondas);
}
void main(){
 vec2 f=gl_FragCoord.xy;
 if(viento<.001&&f.y>techo){gl_FragColor=vec4(0.);return;}
 float mejor=1e9,w=0.,dist=0.;vec2 eje=f,nor=vec2(0.,1.),tg=vec2(1.,0.);
 for(int i=1;i<${PUNTOS + 1};i++){
  if(viento>.001)break;
  vec4 a=pts[i-1];vec4 b=pts[i];
  if(b.w<.5||a.z+b.z<.001)continue;
  vec2 ab=b.xy-a.xy;float l2=dot(ab,ab);
  float t=l2>.0001?clamp(dot(f-a.xy,ab)/l2,0.,1.):0.;
  vec2 q=a.xy+ab*t;
  float we=ancho*mix(a.z,b.z,t);
  if(we<.5)continue;
  float d=length(f-q);float n=d/we;
  if(n<mejor){mejor=n;w=we;dist=d;eje=q;
   vec2 u=l2>.0001?ab/sqrt(l2):vec2(1.,0.);tg=u;
   nor=d>.5?(f-q)/d:vec2(-u.y,u.x);}
 }
 vec2 s=f;
 float a=T(f,f),cerca=0.;
 if(mejor<6.){
  float fuerza=clamp(w/ancho,0.,1.);
  float activa=smoothstep(.05,.4,fuerza);
  vec2 lado=vec2(-nor.y,nor.x);
  vec2 cel=floor(f/celda);
  vec2 loc=fract(f/celda)-.5;
  float gh2=h(cel+vec2(17.3,4.1)),gh3=h(cel+vec2(41.7,9.2));
  float grano=smoothstep(.62,.12,length(loc-(vec2(gh2,gh3)-.5)*.5));
  float gm=n(f/(celda*7.)+3.1);
  float x=dist/w;
  float empuje=w*1.35*exp(-x*x*.45)*activa;
  float arrastre=w*2.4*fuerza*exp(-x*x*.28)*(.55+.9*gm);
  s=eje+nor*max(dist-empuje,0.)-tg*arrastre+lado*(gm-.5)*w*.35*activa;
  a=T(s,f);
  float l=(dist-w*.5)/(w*4.6);
  if(l>0.&&l<1.){
   float p=.85*pow(1.-l,1.5)*fuerza;
   vec2 o=eje+nor*(w*.7*gm)-tg*w*(.5+1.4*gh2)*fuerza+lado*(gh3-.5)*w*1.4;
   float suelto=A(o)*smoothstep(1.-p-.05,1.-p+.05,h(cel+vec2(88.1,23.7)))*grano;
   a=max(a,suelto*.95);
  }
  cerca=fuerza*(1.-smoothstep(w*2.,w*5.,dist));
 }
 if(viento>.001){
  vec2 cv=f/esc;
  float rh=h(floor(cv/1.6)+vec2(3.1,7.7));
  float thr=.3*n(cv/46.+7.3)+.45*rh+.25*(1.-f.y/r.y);
  float lp=clamp((viento*1.9-thr)/.8,0.,1.);
  vec2 o=vec2((n(cv/34.+1.9)-.5)*120.*lp,lp*lp*(120.+260.*rh))*esc;
  s=f-o;
  a=T(s,f)*(1.-smoothstep(.35,1.,lp*(.7+.6*rh)));
  cerca=0.;
 }
 float b=max(A(s+reg)-A(s),0.)*.4*cerca;
 vec2 cm=f/esc;
 float man=n(cm/22.+vec2(sem*.28,-sem*.17))+.5*n(cm/8.-vec2(sem*.21,sem*.33)+4.2);
 vec3 c=tinta(f)*(1.+(gv(floor(f/esc*.5),0.)-.5)*.09+(man-.75)*.2);
 gl_FragColor=vec4(c*a+lila*b,a+b);
}`;

function iniciar(): void {
  const h1 = document.querySelector<HTMLElement>("h1.nombre");
  const lienzo = document.getElementById("arena");
  const hero = document.getElementById("inicio");
  if (!h1 || !(lienzo instanceof HTMLCanvasElement) || !hero) return;

  const movimiento = matchMedia("(prefers-reduced-motion: reduce)");
  const forzados = matchMedia("(forced-colors: active)");

  let gl: WebGLRenderingContext | null = null;
  let texto: CanvasRenderingContext2D | null = null;
  let uR: WebGLUniformLocation | null = null;
  let uPts: WebGLUniformLocation | null = null;
  let uAncho: WebGLUniformLocation | null = null;
  let uCelda: WebGLUniformLocation | null = null;
  let uReg: WebGLUniformLocation | null = null;
  let uT: WebGLUniformLocation | null = null;
  let uEsc: WebGLUniformLocation | null = null;
  let uOndas: WebGLUniformLocation | null = null;
  let uSem: WebGLUniformLocation | null = null;
  let uViento: WebGLUniformLocation | null = null;
  let uTecho: WebGLUniformLocation | null = null;
  let techo = 0;
  let viento = 0;
  let latido = 0;
  let ondas = 0;
  let ultimoDibujo = 0;
  let roto = false;
  let perdido = false;
  let activo = false;
  let activando = false;
  let heroVisible = true;
  let pendiente = false;
  let anterior = 0;
  let escala = 1;
  const rastro = new Rastro(PUNTOS);
  const datos = new Float32Array((PUNTOS + 1) * 4);
  const objetivo = { x: 0, y: 0 };
  let trazando = false;
  const palo = { x: 0, y: 0 };
  const previo = { x: 0, y: 0 };
  let ultimaMarca = 0;
  const cajaTexto = { x: 0, y: 0, ancho: 1, alto: 1 };
  const pasada = crearPasada(cajaTexto);
  const punta = { x: 0, y: 0 };
  let enPasada = false;
  let inicioPasada = 0;
  let ultimoUsuario = -Infinity;
  let proxima = 0;
  let temporizador = 0;
  let pausado = false;

  const compilar = (g: WebGLRenderingContext, tipo: number, fuente: string): WebGLShader | null => {
    const sh = g.createShader(tipo);
    if (!sh) return null;
    g.shaderSource(sh, fuente);
    g.compileShader(sh);
    return g.getShaderParameter(sh, g.COMPILE_STATUS) ? sh : null;
  };

  const color = (nombre: string, defecto: [number, number, number]): [number, number, number] =>
    colorDesdeCSS(getComputedStyle(document.documentElement).getPropertyValue(nombre)) ?? defecto;

  const preparar = (g: WebGLRenderingContext): boolean => {
    const vs = compilar(g, g.VERTEX_SHADER, VERT);
    const fs = compilar(g, g.FRAGMENT_SHADER, FRAG);
    const programa = g.createProgram();
    if (!vs || !fs || !programa) return false;
    g.attachShader(programa, vs);
    g.attachShader(programa, fs);
    g.linkProgram(programa);
    if (!g.getProgramParameter(programa, g.LINK_STATUS)) return false;
    g.useProgram(programa);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const posicion = g.getAttribLocation(programa, "p");
    g.enableVertexAttribArray(posicion);
    g.vertexAttribPointer(posicion, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    g.uniform1i(g.getUniformLocation(programa, "tx"), 0);
    uR = g.getUniformLocation(programa, "r");
    uPts = g.getUniformLocation(programa, "pts");
    uAncho = g.getUniformLocation(programa, "ancho");
    uCelda = g.getUniformLocation(programa, "celda");
    uReg = g.getUniformLocation(programa, "reg");
    uT = g.getUniformLocation(programa, "t");
    uEsc = g.getUniformLocation(programa, "esc");
    uOndas = g.getUniformLocation(programa, "ondas");
    uSem = g.getUniformLocation(programa, "sem");
    uViento = g.getUniformLocation(programa, "viento");
    uTecho = g.getUniformLocation(programa, "techo");
    g.uniform3fv(g.getUniformLocation(programa, "col"), color("--niebla", [1, 1, 1]));
    g.uniform3fv(g.getUniformLocation(programa, "lila"), color("--lila", [0.72, 0.58, 0.84]));
    return true;
  };

  const contexto = (): WebGLRenderingContext | null => {
    if (gl || roto) return gl;
    const g = lienzo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    texto = document.createElement("canvas").getContext("2d");
    if (!g || !texto || !preparar(g)) {
      roto = true;
      return null;
    }
    gl = g;
    return gl;
  };

  const rasterizar = (): boolean => {
    if (!gl || !texto) return false;
    const estilo = getComputedStyle(h1);
    const tam = parseFloat(estilo.fontSize);
    const pad = Math.ceil(Math.max(tam * 0.3, MARGEN));
    const ancho = h1.offsetWidth;
    const extra = Math.round(Math.min(innerHeight * 0.7, h1.offsetHeight * 1.1));
    const alto = h1.offsetHeight + pad * 2 + extra;
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    escala = Math.min(devicePixelRatio || 1, max / ancho, max / alto);
    lienzo.style.top = `${-pad - extra}px`;
    lienzo.style.width = `${ancho}px`;
    lienzo.style.height = `${alto}px`;
    lienzo.style.transform = "";
    const caja = lienzo.getBoundingClientRect();
    const docX = caja.left + scrollX;
    const docY = caja.top + scrollY;
    const dx = (Math.round(docX * escala) - docX * escala) / escala;
    const dy = (Math.round(docY * escala) - docY * escala) / escala;
    lienzo.style.transform = `translate(${dx}px, ${dy}px)`;
    const origenX = caja.left + dx;
    const origenY = caja.top + dy;

    const w = Math.max(1, Math.round(ancho * escala));
    const h = Math.max(1, Math.round(alto * escala));
    lienzo.width = w;
    lienzo.height = h;
    techo = h - extra * escala;
    const c = texto.canvas;
    c.width = w;
    c.height = h;
    texto.setTransform(escala, 0, 0, escala, 0, 0);
    texto.clearRect(0, 0, ancho, alto);
    texto.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    texto.fillStyle = "#fff";
    texto.textBaseline = "alphabetic";
    let izq = Infinity;
    let der = -Infinity;
    let arriba = Infinity;
    let abajo = -Infinity;
    const rango = document.createRange();
    const nodos = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    const pintar = (ch: string, x: number, y: number, ancho: number, altura: number) => {
      if (!texto) return;
      texto.fillText(ch, x, y + texto.measureText(ch).fontBoundingBoxAscent);
      izq = Math.min(izq, x);
      der = Math.max(der, x + ancho);
      arriba = Math.min(arriba, y);
      abajo = Math.max(abajo, y + altura);
    };
    for (let n = nodos.nextNode(); n; n = nodos.nextNode()) {
      const valor = n.nodeValue ?? "";
      let i = 0;
      let ultimo: DOMRect | null = null;
      for (const ch of valor) {
        const fin = i + ch.length;
        if (ch.trim()) {
          rango.setStart(n, i);
          rango.setEnd(n, fin);
          ultimo = rango.getBoundingClientRect();
          pintar(ch, ultimo.left - origenX, ultimo.top - origenY, ultimo.width, ultimo.height);
        }
        i = fin;
      }
      const cola = n.parentElement?.dataset.fin;
      if (cola && ultimo && n === n.parentElement?.lastChild) {
        pintar(cola, ultimo.right - origenX, ultimo.top - origenY, texto.measureText(cola).width, ultimo.height);
      }
    }
    if (der > izq) {
      cajaTexto.x = izq;
      cajaTexto.y = arriba;
      cajaTexto.ancho = der - izq;
      cajaTexto.alto = abajo - arriba;
    }
    gl.viewport(0, 0, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    return true;
  };

  const dibujar = (ahora: number, grano = false): number => {
    if (!gl) return 0;
    gl.uniform1f(uSem, (ahora * VELOCIDAD_GRANO) % 1000);
    const abierto = rastro.volcar(datos, ahora, escala, lienzo.height);
    const cabeza = trazando ? palo : enPasada ? punta : null;
    const n = rastro.cantidad;
    if (cabeza && n > 0) {
      datos[n * 4] = cabeza.x * escala;
      datos[n * 4 + 1] = lienzo.height - cabeza.y * escala;
      datos[n * 4 + 2] = 1;
      datos[n * 4 + 3] = 1;
    }
    gl.uniform2f(uR, lienzo.width, lienzo.height);
    gl.uniform4fv(uPts, datos);
    gl.uniform1f(uAncho, ANCHO * escala);
    gl.uniform1f(uCelda, Math.max(1, Math.round(escala)));
    gl.uniform2f(uReg, 1.5 * escala, -escala);
    gl.uniform1f(uT, ahora % 10000);
    gl.uniform1f(uEsc, escala);
    const k = 1 - Math.exp(-Math.max(0, ahora - ultimoDibujo) / SUBIDA_ONDAS);
    ondas = abierto > ondas ? ondas + (abierto - ondas) * k : abierto;
    ultimoDibujo = ahora;
    gl.uniform1f(uOndas, ondas);
    gl.uniform1f(uViento, viento);
    gl.uniform1f(uTecho, techo);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (grano) window.__framesGrano += 1;
    else window.__framesArena += 1;
    return abierto;
  };

  const arrastrar = (ahora: number, dt: number): boolean => {
    if (!trazando) return false;
    const k = 1 - Math.exp(-dt / SEGUIMIENTO);
    palo.x += (objetivo.x - palo.x) * k;
    palo.y += (objetivo.y - palo.y) * k;
    const falta = Math.hypot(objetivo.x - palo.x, objetivo.y - palo.y);
    if (falta < 0.5) {
      palo.x = objetivo.x;
      palo.y = objetivo.y;
    }
    if (rastro.ultimo(previo) && Math.hypot(palo.x - previo.x, palo.y - previo.y) >= PASO && ahora - ultimaMarca >= INTERVALO) {
      rastro.añadir(palo.x, palo.y, ahora, true);
      ultimaMarca = ahora;
    }
    return falta >= 0.5;
  };

  const avanzarPasada = (ahora: number): boolean => {
    if (!enPasada) return false;
    const sigue = posicion(pasada, ahora - inicioPasada, punta);
    if (rastro.ultimo(previo) && (!sigue || (Math.hypot(punta.x - previo.x, punta.y - previo.y) >= PASO && ahora - ultimaMarca >= INTERVALO_PASADA))) {
      rastro.añadir(punta.x, punta.y, ahora, true);
      ultimaMarca = ahora;
    }
    enPasada = sigue;
    return sigue;
  };

  const fotograma = (marca: number) => {
    pendiente = false;
    if (!activo || perdido) return;
    const dt = Math.min(0.05, (marca - anterior) / 1000);
    anterior = marca;
    const ahora = marca / 1000;
    if (!heroVisible) {
      trazando = false;
      enPasada = false;
      rastro.vaciar();
    }
    const siguiendo = arrastrar(ahora, dt);
    const automatica = avanzarPasada(ahora);
    const abierto = dibujar(ahora);
    if (abierto > 0 || siguiendo || automatica) pedir();
  };

  const pedir = () => {
    if (pendiente || !activo) return;
    if (!anterior || performance.now() - anterior > 100) anterior = performance.now();
    pendiente = true;
    requestAnimationFrame(fotograma);
  };

  const latir = () => {
    clearTimeout(latido);
    if (!activo || !heroVisible || document.hidden) return;
    latido = window.setTimeout(() => {
      if (!pendiente) dibujar(performance.now() / 1000, true);
      latir();
    }, 1000 / RITMO_GRANO);
  };

  const permitido = () => !movimiento.matches && !forzados.matches && !perdido;

  const armar = () => {
    clearTimeout(temporizador);
    temporizador = window.setTimeout(lanzar, Math.max(0, proxima - performance.now() / 1000) * 1000 + 20);
  };

  const programar = (primera = false) => {
    proxima = performance.now() / 1000 + espera(Math.random, primera);
    armar();
  };

  const lanzar = () => {
    if (!activo) return;
    const ahora = performance.now() / 1000;
    if (ahora < proxima) {
      armar();
      return;
    }
    if (heroVisible && !document.hidden && !trazando && !enPasada && puedePasar(ahora, ultimoUsuario)) {
      crearPasada(cajaTexto, Math.random, pasada);
      posicion(pasada, 0, punta);
      rastro.añadir(punta.x, punta.y, ahora, false);
      ultimaMarca = ahora;
      inicioPasada = ahora;
      enPasada = true;
      pedir();
    }
    programar();
  };

  const activar = async () => {
    if (activo || activando) return;
    activando = true;
    try {
      await document.fonts.ready;
      if (activo || !permitido() || !contexto()) return;
      lienzo.hidden = false;
      if (!rasterizar()) {
        lienzo.hidden = true;
        return;
      }
      rastro.vaciar();
      trazando = false;
      activo = true;
      viento = medirViento();
      dibujar(performance.now() / 1000);
      h1.classList.add("arena-activa");
      pausado = false;
      programar(true);
      latir();
    } finally {
      activando = false;
    }
  };

  const desactivar = () => {
    activo = false;
    clearTimeout(temporizador);
    clearTimeout(latido);
    enPasada = false;
    rastro.vaciar();
    trazando = false;
    h1.classList.remove("arena-activa");
    lienzo.hidden = true;
  };

  const actualizar = () => {
    if (permitido()) void activar();
    else if (activo) desactivar();
  };

  let reajuste = false;
  const reconstruir = () => {
    if (!activo || reajuste) return;
    reajuste = true;
    requestAnimationFrame(() => {
      reajuste = false;
      if (activo && rasterizar()) dibujar(performance.now() / 1000);
    });
  };

  addEventListener(
    "pointermove",
    (e) => {
      if (!activo || !heroVisible || (e.pointerType !== "mouse" && e.pointerType !== "pen")) return;
      const caja = lienzo.getBoundingClientRect();
      const x = e.clientX - caja.left;
      const y = e.clientY - caja.top;
      if (x < -MARGEN || y < -MARGEN || x > caja.width + MARGEN || y > caja.height + MARGEN) {
        trazando = false;
        return;
      }
      const ahora = performance.now() / 1000;
      ultimoUsuario = ahora;
      proxima = Math.max(proxima, ahora + espera());
      enPasada = false;
      if (!trazando) {
        palo.x = x;
        palo.y = y;
        rastro.añadir(x, y, ahora, false);
        ultimaMarca = ahora;
      }
      objetivo.x = x;
      objetivo.y = y;
      trazando = true;
      pedir();
    },
    { passive: true },
  );

  const medirViento = () => soplo(scrollY, innerHeight);
  addEventListener(
    "scroll",
    () => {
      if (!activo || !heroVisible) return;
      const v = medirViento();
      if (v === viento) return;
      viento = v;
      pedir();
    },
    { passive: true },
  );

  const reanudar = () => {
    if (!activo) return;
    viento = medirViento();
    if (heroVisible) pedir();
    latir();
    if (!heroVisible || document.hidden) {
      clearTimeout(temporizador);
      pausado = true;
    } else if (pausado) {
      pausado = false;
      programar();
      pedir();
    }
  };
  new IntersectionObserver(([entrada]) => {
    heroVisible = entrada.isIntersecting;
    reanudar();
  }).observe(hero);
  document.addEventListener("visibilitychange", reanudar);
  new ResizeObserver(reconstruir).observe(h1);
  addEventListener("resize", reconstruir);
  document.fonts.addEventListener("loadingdone", reconstruir);
  movimiento.addEventListener("change", actualizar);
  forzados.addEventListener("change", actualizar);
  lienzo.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    perdido = true;
    desactivar();
  });
  lienzo.addEventListener("webglcontextrestored", () => {
    perdido = false;
    if (gl && !preparar(gl)) {
      roto = true;
      return;
    }
    actualizar();
  });

  actualizar();
}

iniciar();
