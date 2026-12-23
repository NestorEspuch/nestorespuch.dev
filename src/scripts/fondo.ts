export {};

declare global {
  interface Window {
    __framesFondo: number;
  }
}

window.__framesFondo = 0;

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const HUMO = `precision highp float;uniform vec2 r;uniform float t,s,movil;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<5;k++){v+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 fc=gl_FragCoord.xy;vec2 uv=fc/r;vec2 q=uv*vec2(r.x/r.y,1.)*1.35;
 float tt=t*.035;
 vec2 w=vec2(fbm(q+vec2(0.,tt)+s*.12),fbm(q+vec2(5.2,1.3)-tt));
 float f=fbm(q+2.4*w+vec2(tt*.6,-s*.18));
 float arriba=smoothstep(.3,1.,uv.y)*movil*(1.-clamp(s,0.,1.));
 vec3 noche=vec3(.106,.082,.125),ciruela=vec3(.29,.165,.369),niebla=vec3(.62,.56,.68);
 float m=smoothstep(.35-.2*arriba,.85-.14*arriba,f);
 vec3 c=mix(noche,ciruela,m);
 float k=clamp(s*.12,0.,1.);
 c=mix(c,niebla,smoothstep(.72-.1*arriba,.98,f)*.55*(1.-.4*k));
 float osc=1.-.2*k;
 c*=osc;
 float gr=h(fc+fract(t)*100.)-.5;c+=gr*.07*osc;
 gl_FragColor=vec4(c,1.);}`;

function iniciar(): void {
  const lienzo = document.getElementById("fondo");
  if (!(lienzo instanceof HTMLCanvasElement)) return;
  const gl = lienzo.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) return;

  const crear = (tipo: number, fuente: string): WebGLShader | null => {
    const sh = gl.createShader(tipo);
    if (!sh) return null;
    gl.shaderSource(sh, fuente);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };

  const enlazar = (fuente: string): WebGLProgram | null => {
    const vs = crear(gl.VERTEX_SHADER, VERT);
    const fs = crear(gl.FRAGMENT_SHADER, fuente);
    const programa = gl.createProgram();
    if (!vs || !fs || !programa) return null;
    gl.attachShader(programa, vs);
    gl.attachShader(programa, fs);
    gl.bindAttribLocation(programa, 0, "p");
    gl.linkProgram(programa);
    return gl.getProgramParameter(programa, gl.LINK_STATUS) ? programa : null;
  };

  const u: Record<string, WebGLUniformLocation | null> = {};

  const preparar = (): boolean => {
    const humo = enlazar(HUMO);
    if (!humo) return false;
    gl.useProgram(humo);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const nombre of ["r", "t", "s", "movil"]) u[nombre] = gl.getUniformLocation(humo, nombre);
    return true;
  };
  if (!preparar()) return;

  const consulta = matchMedia("(prefers-reduced-motion: reduce)");
  const escala = 0.5;
  const ajustar = () => {
    lienzo.width = Math.max(1, Math.round(innerWidth * escala));
    lienzo.height = Math.max(1, Math.round((lienzo.clientHeight || innerHeight) * escala));
    gl.viewport(0, 0, lienzo.width, lienzo.height);
  };
  ajustar();

  const inicio = performance.now();
  let visible = !document.hidden;
  let perdido = false;
  let pendiente = false;
  const animado = () => visible && !perdido && !consulta.matches;

  const dibujar = (ahora: number) => {
    pendiente = false;
    if (perdido) return;
    const t = consulta.matches ? 12 : (ahora - inicio) / 1000;
    gl.uniform2f(u.r, lienzo.width, lienzo.height);
    gl.uniform1f(u.t, t);
    gl.uniform1f(u.s, scrollY / innerHeight);
    gl.uniform1f(u.movil, Math.min(1, Math.max(0, (1100 - innerWidth) / 400)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    window.__framesFondo += 1;
    if (animado()) pedir();
  };
  const pedir = () => {
    if (pendiente || perdido) return;
    pendiente = true;
    requestAnimationFrame(dibujar);
  };

  addEventListener("resize", () => {
    ajustar();
    if (consulta.matches) pedir();
  });
  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    if (visible) pedir();
  });
  consulta.addEventListener("change", () => pedir());
  lienzo.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    perdido = true;
  });
  lienzo.addEventListener("webglcontextrestored", () => {
    if (!preparar()) return;
    ajustar();
    perdido = false;
    pedir();
  });
  pedir();
}

iniciar();
