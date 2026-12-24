export const CALMA = 2;

export interface Pasada {
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  duracion: number;
}

export interface Caja {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

export function espera(rand: () => number = Math.random, primera = false): number {
  return primera ? 3 + 2 * rand() : 7 + 7 * rand();
}

export function puedePasar(ahora: number, ultimoUsuario: number): boolean {
  return ahora - ultimoUsuario >= CALMA;
}

export function crearPasada(
  caja: Caja,
  rand: () => number = Math.random,
  destino: Pasada = { x0: 0, y0: 0, cx: 0, cy: 0, x1: 0, y1: 0, duracion: 0 },
): Pasada {
  const ida = rand() < 0.5;
  const tramo = caja.ancho * (0.4 + 0.45 * rand());
  const desde = caja.x + (caja.ancho - tramo) * rand();
  const y0 = caja.y + caja.alto * (0.15 + 0.7 * rand());
  const y1 = Math.min(caja.y + caja.alto * 0.9, Math.max(caja.y + caja.alto * 0.1, y0 + (rand() - 0.5) * caja.alto * 0.5));
  destino.x0 = ida ? desde : desde + tramo;
  destino.x1 = ida ? desde + tramo : desde;
  destino.y0 = y0;
  destino.y1 = y1;
  const dx = destino.x1 - destino.x0;
  const dy = y1 - y0;
  const largo = Math.hypot(dx, dy) || 1;
  const curva = rand();
  const flecha = largo * (0.06 + 0.14 * Math.abs(curva - 0.5) * 2) * (curva < 0.5 ? -1 : 1);
  destino.cx = (destino.x0 + destino.x1) / 2 - (dy / largo) * flecha;
  destino.cy = (y0 + y1) / 2 + (dx / largo) * flecha;
  destino.duracion = 0.35 + 0.25 * rand();
  return destino;
}

export function posicion(p: Pasada, t: number, destino: { x: number; y: number }): boolean {
  const u = Math.min(1, Math.max(0, t / p.duracion));
  const e = 0.5 - 0.5 * Math.cos(Math.PI * u);
  const a = (1 - e) * (1 - e);
  const b = 2 * (1 - e) * e;
  const c = e * e;
  destino.x = a * p.x0 + b * p.cx + c * p.x1;
  destino.y = a * p.y0 + b * p.cy + c * p.y1;
  return u < 1;
}

const MARGEN_TEMPORIZADOR = 20;

export class Agenda {
  private readonly alVencer: () => void;
  private readonly ahora: () => number;
  private readonly rand: () => number;
  private proxima = 0;
  private temporizador: ReturnType<typeof setTimeout> | undefined;

  constructor(alVencer: () => void, ahora: () => number = () => performance.now() / 1000, rand: () => number = Math.random) {
    this.alVencer = alVencer;
    this.ahora = ahora;
    this.rand = rand;
  }

  empezar(): void {
    this.proxima = this.ahora() + espera(this.rand, true);
    this.armar();
  }

  siguiente(): void {
    this.proxima = this.ahora() + espera(this.rand);
    this.armar();
  }

  aplazar(desde: number): void {
    this.proxima = Math.max(this.proxima, desde + espera(this.rand));
  }

  parar(): void {
    clearTimeout(this.temporizador);
  }

  private armar(): void {
    clearTimeout(this.temporizador);
    const falta = Math.max(0, this.proxima - this.ahora()) * 1000 + MARGEN_TEMPORIZADOR;
    this.temporizador = setTimeout(() => this.vencer(), falta);
  }

  private vencer(): void {
    if (this.ahora() < this.proxima) this.armar();
    else this.alVencer();
  }
}
