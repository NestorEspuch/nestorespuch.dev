export function normalizar(s: string): string {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function filtrarDestinos<T extends { nombre: string }>(destinos: T[], q: string): T[] {
  const buscado = normalizar(q.trim());
  if (!buscado) return destinos;
  return destinos.filter((d) => normalizar(d.nombre).includes(buscado));
}
