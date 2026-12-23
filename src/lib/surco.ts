const RETRASO = 0.12;
const CIERRE = 0.95;
export const VIDA = RETRASO + CIERRE;

export function curvaCierre(retraso: number, cierre: number): (edad: number) => number {
  const vida = retraso + cierre;
  return (edad) => {
    if (edad <= retraso) return 1;
    if (edad >= vida) return 0;
    return (1 - (edad - retraso) / cierre) ** 3;
  };
}

export const apertura = curvaCierre(RETRASO, CIERRE);

export class Rastro {
  readonly capacidad: number;
  private readonly xs: Float64Array;
  private readonly ys: Float64Array;
  private readonly ts: Float64Array;
  private readonly sigue: Uint8Array;
  private total = 0;
  private cabeza = 0;

  private readonly curva: (edad: number) => number;

  constructor(capacidad: number, curva: (edad: number) => number = apertura) {
    this.capacidad = capacidad;
    this.curva = curva;
    this.xs = new Float64Array(capacidad);
    this.ys = new Float64Array(capacidad);
    this.ts = new Float64Array(capacidad);
    this.sigue = new Uint8Array(capacidad);
  }

  añadir(x: number, y: number, t: number, continua: boolean): void {
    const i = this.cabeza;
    this.xs[i] = x;
    this.ys[i] = y;
    this.ts[i] = t;
    this.sigue[i] = continua ? 1 : 0;
    this.cabeza = (i + 1) % this.capacidad;
    this.total = Math.min(this.total + 1, this.capacidad);
  }

  ultimo(destino: { x: number; y: number }): boolean {
    if (!this.total) return false;
    const i = (this.cabeza - 1 + this.capacidad) % this.capacidad;
    destino.x = this.xs[i];
    destino.y = this.ys[i];
    return true;
  }

  get cantidad(): number {
    return this.total;
  }

  vaciar(): void {
    this.total = 0;
    this.cabeza = 0;
  }

  volcar(destino: Float32Array, ahora: number, escala: number, alto: number): number {
    destino.fill(0);
    let max = 0;
    const inicio = (this.cabeza - this.total + this.capacidad) % this.capacidad;
    for (let k = 0; k < this.total; k++) {
      const i = (inicio + k) % this.capacidad;
      const a = this.curva(ahora - this.ts[i]);
      destino[k * 4] = this.xs[i] * escala;
      destino[k * 4 + 1] = alto - this.ys[i] * escala;
      destino[k * 4 + 2] = a;
      destino[k * 4 + 3] = k > 0 && this.sigue[i] ? 1 : 0;
      max = Math.max(max, a);
    }
    return max;
  }
}

export function colorDesdeCSS(valor: string): [number, number, number] | null {
  const v = valor.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
  }
  const rgb = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(v);
  return rgb ? [rgb[1], rgb[2], rgb[3]].map((n) => Number(n) / 255) as [number, number, number] : null;
}
