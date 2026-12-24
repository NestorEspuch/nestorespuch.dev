const RECORRIDO_NOMBRE = 0.55;
const ANCLA = 0.5;
const LENTITUD = 0.5;
const HOLGURA = 28;
const FORMA_DESDE = 0.55;
const FORMA_TRAMO = 0.3;
const DESHACE_DESDE = 0.4;
const DESHACE_TRAMO = 0.25;

const acotar = (x: number) => Math.min(1, Math.max(0, x));

export function viento(scroll: number, alto: number): number {
  return acotar(scroll / (alto * RECORRIDO_NOMBRE));
}

export type EstadoNumero = { y: number; v: number; dir: 1 | -1 };

export function estadoNumero(arriba: number, alto: number, altoNumero: number): EstadoNumero {
  const ancla = alto * ANCLA;
  const y = (arriba > ancla ? arriba : ancla + (arriba - ancla) * LENTITUD) + HOLGURA;
  const centro = y + altoNumero / 2;
  const forma = acotar((centro - alto * FORMA_DESDE) / (alto * FORMA_TRAMO));
  const deshace = acotar((alto * DESHACE_DESDE - centro) / (alto * DESHACE_TRAMO));
  return { y, v: Math.max(forma, deshace), dir: forma >= deshace ? 1 : -1 };
}
