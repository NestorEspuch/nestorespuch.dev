import { t, type Idioma } from "../i18n";

export type Periodo = { inicio: string; fin: string | null };

const indiceMes = (ym: string): number => {
  const [a, m] = ym.split("-").map(Number);
  return a * 12 + (m - 1);
};

export function mesesTrabajados(periodos: Periodo[], hoy: Date): number {
  const actual = hoy.getFullYear() * 12 + hoy.getMonth();
  const tramos = periodos
    .map((p) => [indiceMes(p.inicio), p.fin === null ? actual : indiceMes(p.fin)] as [number, number])
    .filter(([a, b]) => b >= a)
    .sort((x, y) => x[0] - y[0]);
  let total = 0;
  let fin = -Infinity;
  for (const [a, b] of tramos) {
    const desde = Math.max(a, fin + 1);
    if (b >= desde) total += b - desde + 1;
    fin = Math.max(fin, b);
  }
  return total;
}

export function textoAnios(meses: number, idioma: Idioma = "es"): string {
  const a = t(idioma).anios;
  const n = Math.floor(meses / 12);
  if (n < 1) return a.menos;
  return `+${n} ${n === 1 ? a.uno : a.varios}`;
}

export function textoMeses(meses: number, idioma: Idioma = "es"): string {
  const a = t(idioma).anios;
  return `${meses} ${meses === 1 ? a.mes : a.meses} ${a.experiencia}`;
}
