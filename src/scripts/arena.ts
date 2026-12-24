import { colorDeVariable } from "../lib/color";
import { Rastro } from "../lib/surco";
import { Agenda, crearPasada, posicion, puedePasar } from "../lib/pasada";
import { viento as soplo } from "../lib/deshacer";
import { leerUniformes, prepararPantalla, prepararTextura, type Uniformes } from "../lib/webgl";
import { FRAGMENTO_ARENA, PUNTOS } from "./arena/sombreador";
import { rasterizarNombre } from "./arena/texto";

declare global {
  interface Window {
    __framesArena: number;
    __framesGrano: number;
  }
}

window.__framesArena = 0;
window.__framesGrano = 0;

const ANCHO = 12;
const PASO = 3;
const INTERVALO = 0.034;
const SEGUIMIENTO = 0.04;
const MARGEN = ANCHO * 3;
const INTERVALO_PASADA = 0.024;
const SUBIDA_ONDAS = 0.12;
const RITMO_GRANO = 15;
const VELOCIDAD_GRANO = 6;


function iniciar(): void {
  const h1 = document.querySelector<HTMLElement>("h1.nombre");
  const lienzo = document.getElementById("arena");
  const hero = document.getElementById("inicio");
  if (!h1 || !(lienzo instanceof HTMLCanvasElement) || !hero) return;

  const movimiento = matchMedia("(prefers-reduced-motion: reduce)");
  const forzados = matchMedia("(forced-colors: active)");

  let gl: WebGLRenderingContext | null = null;
  let texto: CanvasRenderingContext2D | null = null;
  const nombres = ["r", "pts", "ancho", "celda", "reg", "t", "esc", "ondas", "sem", "viento", "techo", "col", "lila"] as const;
  let u: Uniformes<(typeof nombres)[number]>;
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
  let pausado = false;

  const preparar = (g: WebGLRenderingContext): boolean => {
    const programa = prepararPantalla(g, FRAGMENTO_ARENA);
    if (!programa) return false;
    prepararTextura(g, programa);
    u = leerUniformes(g, programa, nombres);
    g.uniform3fv(u.col, colorDeVariable("--niebla", [1, 1, 1]));
    g.uniform3fv(u.lila, colorDeVariable("--lila", [0.72, 0.58, 0.84]));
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
    const r = rasterizarNombre(gl, texto, h1, lienzo, MARGEN);
    escala = r.escala;
    techo = r.techo;
    if (r.caja) Object.assign(cajaTexto, r.caja);
    return true;
  };

  const pintar = (ahora: number): number => {
    if (!gl) return 0;
    gl.uniform1f(u.sem, (ahora * VELOCIDAD_GRANO) % 1000);
    const abierto = rastro.volcar(datos, ahora, escala, lienzo.height);
    const cabeza = trazando ? palo : enPasada ? punta : null;
    const n = rastro.cantidad;
    if (cabeza && n > 0) {
      datos[n * 4] = cabeza.x * escala;
      datos[n * 4 + 1] = lienzo.height - cabeza.y * escala;
      datos[n * 4 + 2] = 1;
      datos[n * 4 + 3] = 1;
    }
    gl.uniform2f(u.r, lienzo.width, lienzo.height);
    gl.uniform4fv(u.pts, datos);
    gl.uniform1f(u.ancho, ANCHO * escala);
    gl.uniform1f(u.celda, Math.max(1, Math.round(escala)));
    gl.uniform2f(u.reg, 1.5 * escala, -escala);
    gl.uniform1f(u.t, ahora % 10000);
    gl.uniform1f(u.esc, escala);
    const k = 1 - Math.exp(-Math.max(0, ahora - ultimoDibujo) / SUBIDA_ONDAS);
    ondas = abierto > ondas ? ondas + (abierto - ondas) * k : abierto;
    ultimoDibujo = ahora;
    gl.uniform1f(u.ondas, ondas);
    gl.uniform1f(u.viento, viento);
    gl.uniform1f(u.techo, techo);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return abierto;
  };

  const dibujar = (ahora: number): number => {
    const abierto = pintar(ahora);
    window.__framesArena += 1;
    return abierto;
  };

  const dibujarGrano = (ahora: number): void => {
    pintar(ahora);
    window.__framesGrano += 1;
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
      if (!pendiente) dibujarGrano(performance.now() / 1000);
      latir();
    }, 1000 / RITMO_GRANO);
  };

  const permitido = () => !movimiento.matches && !forzados.matches && !perdido;

  const lanzar = () => {
    if (!activo) return;
    const ahora = performance.now() / 1000;
    if (heroVisible && !document.hidden && !trazando && !enPasada && puedePasar(ahora, ultimoUsuario)) {
      crearPasada(cajaTexto, Math.random, pasada);
      posicion(pasada, 0, punta);
      rastro.añadir(punta.x, punta.y, ahora, false);
      ultimaMarca = ahora;
      inicioPasada = ahora;
      enPasada = true;
      pedir();
    }
    agenda.siguiente();
  };
  const agenda = new Agenda(lanzar);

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
      agenda.empezar();
      latir();
    } finally {
      activando = false;
    }
  };

  const desactivar = () => {
    activo = false;
    agenda.parar();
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
      agenda.aplazar(ahora);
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
      agenda.parar();
      pausado = true;
    } else if (pausado) {
      pausado = false;
      agenda.siguiente();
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
