import { estadoNumero } from "../lib/deshacer";
import { colorDesdeCSS } from "../lib/surco";

declare global {
  interface Window {
    __framesNumeros: number;
  }
}

window.__framesNumeros = 0;

const RITMO = 15;
const VELOCIDAD = 4;
const OPACIDAD = 0.06;
const OPACIDAD_BORDE = 0.05;

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;
uniform sampler2D tx;uniform float esc,sem,opa,opb;uniform vec3 col;
uniform vec4 caja0,caja1,uv0,uv1;uniform float v0,v1,d0,d1;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float gv(vec2 p){float k=floor(sem),u=fract(sem);u=u*u*(3.-2.*u);return .5+(mix(hs(p+fract(k*.618)*97.),hs(p+fract((k+1.)*.618)*97.),u)-.5)/sqrt(u*u+(1.-u)*(1.-u));}
float A(vec2 s,vec4 caja,vec4 uv){vec2 q=(s-caja.xy)/caja.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return texture2D(tx,uv.xy+q*uv.zw).a;}
vec2 borde(vec2 s,vec4 caja,vec4 uv){
 vec2 c=s/esc;
 vec2 d=vec2(sin(sem*.45),cos(sem*.35))*4.;
 vec2 j=vec2(n((c+d)/5.)+.5*n((c-d)/2.2+5.3),n((c-d)/5.+9.7)+.5*n((c+d)/2.2+2.1))-.75;
 j*=.6+.8*n(c/24.+vec2(sem*.28,-sem*.17));
 vec2 q=s+j*5.*esc;float k=3.*esc;
 float a=A(q,caja,uv)*.4+(A(q+vec2(k,0.),caja,uv)+A(q-vec2(k,0.),caja,uv)+A(q+vec2(0.,k),caja,uv)+A(q-vec2(0.,k),caja,uv))*.15;
 float e=clamp(4.*a*(1.-a)*2.,0.,1.);
 float g=gv(floor(c*.5))*.6+gv(floor(c))*.4;
 return vec2(clamp(a+(g-.5)*1.3*e,0.,1.),e*smoothstep(.45,.8,g));
}
float numero(vec2 f,vec4 caja,vec4 uv,float v,float dir){
 if(v>=1.||caja.z<1.)return 0.;
 vec2 cv=f/esc;
 float rh=h(floor(cv/1.6)+vec2(3.1,7.7));
 float yN=clamp((f.y-caja.y)/caja.w,0.,1.);
 float thr=.3*n(cv/40.+7.3)+.45*rh+.25*(dir>0.?1.-yN:yN);
 float lp=clamp((v*1.9-thr)/.8,0.,1.);
 vec2 o=vec2((n(cv/30.+1.9)-.5)*.5*lp,dir*lp*lp*(.35+.7*rh))*caja.w;
 vec2 b=borde(f-o,caja,uv);
 float fuera=1.-smoothstep(.35,1.,lp*(.7+.6*rh));
 float grano=smoothstep(.25,.75,h(floor(cv/1.3)+vec2(41.7,9.2))*.8+n(cv/14.+3.1)*.5);
 return (b.x*grano*opa+b.y*opb)*fuera;
}
void main(){
 vec2 f=gl_FragCoord.xy;
 float a=max(numero(f,caja0,uv0,v0,d0),numero(f,caja1,uv1,v1,d1));
 gl_FragColor=vec4(col*a,a);
}`;

type Numero = { seccion: HTMLElement; texto: string; der: boolean };

function iniciar(): void {
  const lienzo = document.getElementById("numeros");
  if (!(lienzo instanceof HTMLCanvasElement)) return;
  const movimiento = matchMedia("(prefers-reduced-motion: reduce)");
  const forzados = matchMedia("(forced-colors: active)");
  if (movimiento.matches || forzados.matches) return;

  const nums: Numero[] = [];
  document.querySelectorAll<HTMLElement>("main > section").forEach((seccion) => {
    const cap = seccion.querySelector(".cap");
    const texto = cap?.querySelector(".num")?.textContent?.replace("/", "");
    if (cap && texto) nums.push({ seccion, texto, der: cap.classList.contains("der") });
  });
  if (!nums.length) return;

  const gl = lienzo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  const texto = document.createElement("canvas").getContext("2d");
  if (!gl || !texto) return;

  const compilar = (tipo: number, fuente: string): WebGLShader | null => {
    const sh = gl.createShader(tipo);
    if (!sh) return null;
    gl.shaderSource(sh, fuente);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };

  const u: Record<string, WebGLUniformLocation | null> = {};
  const preparar = (): boolean => {
    const vs = compilar(gl.VERTEX_SHADER, VERT);
    const fs = compilar(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return false;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "p");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const nombre of ["tx", "esc", "sem", "opa", "opb", "col", "caja0", "caja1", "uv0", "uv1", "v0", "v1", "d0", "d1"]) {
      u[nombre] = gl.getUniformLocation(prog, nombre);
    }
    gl.uniform1i(u.tx, 0);
    gl.uniform1f(u.opa, OPACIDAD);
    gl.uniform1f(u.opb, OPACIDAD_BORDE);
    const color = colorDesdeCSS(getComputedStyle(document.documentElement).getPropertyValue("--niebla")) ?? [0.937, 0.914, 0.953];
    gl.uniform3fv(u.col, color);
    return true;
  };
  if (!preparar()) return;

  let escala = 1;
  let celdaAlto = 0;
  let anchos: number[] = [];
  let hayVivos = false;
  let perdido = false;

  const rasterizar = () => {
    escala = Math.min(devicePixelRatio || 1, 1.5);
    lienzo.width = Math.max(1, Math.round(innerWidth * escala));
    lienzo.height = Math.max(1, Math.round(innerHeight * escala));
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    const tam = Math.min(190, Math.max(80, innerWidth * 0.11));
    const fuente = `600 ${tam}px "Space Grotesk", system-ui, sans-serif`;
    texto.font = fuente;
    anchos = nums.map((nm) => Math.ceil(texto.measureText(nm.texto).width + tam * 0.1));
    celdaAlto = Math.ceil(tam * 0.9);
    const c = texto.canvas;
    c.width = Math.ceil(Math.max(...anchos) * escala);
    c.height = Math.ceil(celdaAlto * nums.length * escala);
    texto.setTransform(escala, 0, 0, escala, 0, 0);
    texto.clearRect(0, 0, c.width, c.height);
    texto.font = fuente;
    texto.fillStyle = "#fff";
    texto.textBaseline = "alphabetic";
    nums.forEach((nm, i) => texto.fillText(nm.texto, tam * 0.05, i * celdaAlto + tam * 0.8));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  };

  const margen = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--m")) || 24;

  const dibujar = () => {
    if (perdido) return;
    const vh = innerHeight;
    const m = margen();
    const vivos: { i: number; v: number; dir: number; x: number; y: number }[] = [];
    nums.forEach((nm, i) => {
      const { y, v, dir } = estadoNumero(nm.seccion.getBoundingClientRect().top, vh, celdaAlto);
      if (v >= 1) return;
      vivos.push({ i, v, dir, x: nm.der ? innerWidth - m - anchos[i] : m, y });
    });
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    hayVivos = vivos.length > 0;
    if (!hayVivos) return;
    const c = texto.canvas;
    const filas = nums.length;
    for (let k = 0; k < 2; k++) {
      const vivo = vivos[k];
      if (!vivo) {
        gl.uniform4f(u[`caja${k}`], 0, 0, 0, 0);
        gl.uniform1f(u[`v${k}`], 1);
        continue;
      }
      const w = anchos[vivo.i];
      gl.uniform4f(u[`caja${k}`], vivo.x * escala, lienzo.height - (vivo.y + celdaAlto) * escala, w * escala, celdaAlto * escala);
      gl.uniform4f(u[`uv${k}`], 0, 1 - (vivo.i + 1) / filas, (w * escala) / c.width, 1 / filas);
      gl.uniform1f(u[`v${k}`], vivo.v);
      gl.uniform1f(u[`d${k}`], vivo.dir);
    }
    gl.uniform1f(u.esc, escala);
    gl.uniform1f(u.sem, ((performance.now() / 1000) * VELOCIDAD) % 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    window.__framesNumeros += 1;
  };

  let pendiente = false;
  const pedir = () => {
    if (pendiente || perdido) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      dibujar();
    });
  };

  let latido = 0;
  const latir = () => {
    clearTimeout(latido);
    if (document.hidden || perdido) return;
    latido = window.setTimeout(() => {
      if (hayVivos) pedir();
      latir();
    }, 1000 / RITMO);
  };

  const apagar = () => {
    clearTimeout(latido);
    perdido = true;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    lienzo.hidden = true;
  };

  document.fonts.ready.then(() => {
    rasterizar();
    dibujar();
    latir();
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", () => {
      if (perdido) return;
      rasterizar();
      pedir();
    });
    document.addEventListener("visibilitychange", () => {
      latir();
      pedir();
    });
    movimiento.addEventListener("change", () => movimiento.matches && apagar());
    forzados.addEventListener("change", () => forzados.matches && apagar());
  });

  lienzo.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    perdido = true;
    clearTimeout(latido);
  });
  lienzo.addEventListener("webglcontextrestored", () => {
    if (!preparar()) return;
    perdido = false;
    rasterizar();
    latir();
    pedir();
  });
}

iniciar();
