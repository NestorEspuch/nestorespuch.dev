const RECORRIDO_NOMBRE = 0.55;
const ANCLA = 0.5;
const LENTITUD = 0.5;
const HOLGURA = 28;
const FORMA_DESDE = 0.55;
const FORMA_TRAMO = 0.3;
const DESHACE_DESDE = 0.4;
const DESHACE_TRAMO = 0.25;
const RESTO_SECCION = 0.25;

const acotar = (x: number) => Math.min(1, Math.max(0, x));

export function viento(scroll: number, alto: number): number {
  return acotar(scroll / (alto * RECORRIDO_NOMBRE));
}

export type EstadoNumero = { y: number; v: number; dir: 1 | -1 };

export function estadoNumero(arriba: number, alto: number, altoNumero: number, altoSeccion: number): EstadoNumero {
  const ancla = alto * ANCLA;
  const arribaConCentro = (centro: number) => ancla + (centro - altoNumero / 2 - HOLGURA - ancla) / LENTITUD;
  const reposo = arribaConCentro(alto * (FORMA_DESDE + DESHACE_DESDE) / 2);
  const ido = arribaConCentro(alto * (DESHACE_DESDE - DESHACE_TRAMO));
  const espera = Math.max(0, altoSeccion + ido - alto * RESTO_SECCION);
  const efectivo = arriba > reposo ? arriba : Math.min(reposo, arriba + espera);
  const y = (efectivo > ancla ? efectivo : ancla + (efectivo - ancla) * LENTITUD) + HOLGURA;
  const centro = y + altoNumero / 2;
  const forma = acotar((centro - alto * FORMA_DESDE) / (alto * FORMA_TRAMO));
  const deshace = acotar((alto * DESHACE_DESDE - centro) / (alto * DESHACE_TRAMO));
  return { y, v: Math.max(forma, deshace), dir: forma >= deshace ? 1 : -1 };
}
