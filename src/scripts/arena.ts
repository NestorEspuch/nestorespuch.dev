import { esTactil } from "../lib/tactil";

declare global {
  interface Window {
    __framesArena: number;
  }
}

window.__framesArena = 0;

const PUNTOS = 16;
const RADIO = 115;
const RECOMPOSICION = 0.55;

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;
uniform sampler2D tx;uniform vec2 r;uniform vec3 pts[${PUNTOS}];uniform float rad,celda;uniform vec3 col;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec2 f=gl_FragCoord.xy;
 vec2 c=floor(f/celda);
 float g=h(c),g2=h(c+vec2(17.3,4.1));
 vec2 dir=vec2(0.);float inf=0.;
 for(int i=0;i<${PUNTOS};i++){vec2 d=f-pts[i].xy;float l=length(d);
  float caida=1.-smoothstep(0.,rad,l);float k=pts[i].z*pts[i].z*caida*caida;
  dir+=(l>.5?d/l:vec2(0.))*k;inf=max(inf,k);}
 float m=length(dir);if(m>1.)dir/=m;
 vec2 jit=vec2(g,g2)*2.-1.;
 vec2 desp=(dir*(.3+.7*g)*.2+jit*.04*inf)*rad;
 float a=texture2D(tx,(f-desp)/r).a;
 if(inf>.001){
  a=mix(a,step(g2*.9+.05,a),.8*smoothstep(0.,.5,inf));
  a*=step(inf*.22,g);
 }
 gl_FragColor=vec4(col*a,a);
}`;

function iniciar(): void {
  const h1 = document.querySelector<HTMLElement>("h1.nombre");
  const lienzo = document.getElementById("arena");
  const hero = document.getElementById("inicio");
  if (!h1 || !(lienzo instanceof HTMLCanvasElement) || !hero) return;

  const movimiento = matchMedia("(prefers-reduced-motion: reduce)");
  const tactil = matchMedia("(pointer: coarse)");

  let gl: WebGLRenderingContext | null = null;
  let texto: CanvasRenderingContext2D | null = null;
  let uR: WebGLUniformLocation | null = null;
  let uPts: WebGLUniformLocation | null = null;
  let uRad: WebGLUniformLocation | null = null;
  let uCelda: WebGLUniformLocation | null = null;
  let uCol: WebGLUniformLocation | null = null;
  let roto = false;
  let perdido = false;
  let activo = false;
  let heroVisible = true;
  let pendiente = false;
  let anterior = 0;
  let escala = 1;
  const pts = new Float32Array(PUNTOS * 3);
  let ultimo = 0;

  const compilar = (g: WebGLRenderingContext, tipo: number, fuente: string): WebGLShader | null => {
    const sh = g.createShader(tipo);
    if (!sh) return null;
    g.shaderSource(sh, fuente);
    g.compileShader(sh);
    return g.getShaderParameter(sh, g.COMPILE_STATUS) ? sh : null;
  };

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
    uRad = g.getUniformLocation(programa, "rad");
    uCelda = g.getUniformLocation(programa, "celda");
    uCol = g.getUniformLocation(programa, "col");
    g.uniform3f(uCol, 0xef / 255, 0xe9 / 255, 0xf3 / 255);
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
    const pad = Math.ceil(Math.max(tam * 0.3, RADIO * 0.5));
    const ancho = h1.offsetWidth;
    const alto = h1.offsetHeight + pad * 2;
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    escala = Math.min(devicePixelRatio || 1, max / ancho, max / alto);
    lienzo.style.top = `${-pad}px`;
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
    const c = texto.canvas;
    c.width = w;
    c.height = h;
    texto.setTransform(escala, 0, 0, escala, 0, 0);
    texto.clearRect(0, 0, ancho, alto);
    texto.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    texto.fillStyle = "#fff";
    texto.textBaseline = "alphabetic";
    const rango = document.createRange();
    const nodos = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let n = nodos.nextNode(); n; n = nodos.nextNode()) {
      const valor = n.nodeValue ?? "";
      let i = 0;
      for (const ch of valor) {
        const fin = i + ch.length;
        if (ch.trim()) {
          rango.setStart(n, i);
          rango.setEnd(n, fin);
          const r = rango.getBoundingClientRect();
          const ascent = texto.measureText(ch).fontBoundingBoxAscent;
          texto.fillText(ch, r.left - origenX, r.top - origenY + ascent);
        }
        i = fin;
      }
    }
    gl.viewport(0, 0, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    return true;
  };

  const dibujar = () => {
    if (!gl) return;
    const datos = new Float32Array(PUNTOS * 3);
    for (let i = 0; i < PUNTOS; i++) {
      datos[i * 3] = pts[i * 3] * escala;
      datos[i * 3 + 1] = lienzo.height - pts[i * 3 + 1] * escala;
      datos[i * 3 + 2] = pts[i * 3 + 2];
    }
    gl.uniform2f(uR, lienzo.width, lienzo.height);
    gl.uniform3fv(uPts, datos);
    gl.uniform1f(uRad, RADIO * escala);
    gl.uniform1f(uCelda, Math.max(1, Math.round(escala)));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    window.__framesArena += 1;
  };
  const fotograma = (ahora: number) => {
    pendiente = false;
    if (!activo || perdido) return;
    const dt = Math.min(0.05, (ahora - anterior) / 1000);
    anterior = ahora;
    let queda = 0;
    for (let i = 0; i < PUNTOS; i++) {
      const e = heroVisible ? Math.max(0, pts[i * 3 + 2] - dt / RECOMPOSICION) : 0;
      pts[i * 3 + 2] = e;
      queda = Math.max(queda, e);
    }
    dibujar();
    if (queda > 0) pedir();
  };
  const pedir = () => {
    if (pendiente || !activo) return;
    if (!anterior || performance.now() - anterior > 100) anterior = performance.now();
    pendiente = true;
    requestAnimationFrame(fotograma);
  };

  const permitido = () => !movimiento.matches && !esTactil() && !perdido;

  const activar = async () => {
    await document.fonts.ready;
    if (activo || !permitido() || !contexto()) return;
    lienzo.hidden = false;
    if (!rasterizar()) {
      lienzo.hidden = true;
      return;
    }
    pts.fill(0);
    activo = true;
    dibujar();
    h1.classList.add("arena-activa");
  };
  const desactivar = () => {
    activo = false;
    pts.fill(0);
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
      if (activo && rasterizar()) dibujar();
    });
  };

  addEventListener(
    "pointermove",
    (e) => {
      if (!activo || !heroVisible || (e.pointerType !== "mouse" && e.pointerType !== "pen")) return;
      const caja = lienzo.getBoundingClientRect();
      const x = e.clientX - caja.left;
      const y = e.clientY - caja.top;
      if (x < -RADIO || y < -RADIO || x > caja.width + RADIO || y > caja.height + RADIO) return;
      const k = ultimo * 3;
      if (Math.hypot(x - pts[k], y - pts[k + 1]) > 24 || pts[k + 2] === 0) {
        ultimo = (ultimo + 1) % PUNTOS;
      }
      const j = ultimo * 3;
      pts[j] = x;
      pts[j + 1] = y;
      pts[j + 2] = 1;
      pedir();
    },
    { passive: true },
  );

  new IntersectionObserver(([entrada]) => {
    heroVisible = entrada.isIntersecting;
  }).observe(hero);
  new ResizeObserver(reconstruir).observe(h1);
  addEventListener("resize", reconstruir);
  document.fonts.addEventListener("loadingdone", reconstruir);
  movimiento.addEventListener("change", actualizar);
  tactil.addEventListener("change", actualizar);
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
