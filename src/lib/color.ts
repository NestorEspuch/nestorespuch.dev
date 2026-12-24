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

export function colorDeVariable(nombre: string, defecto: [number, number, number]): [number, number, number] {
  return colorDesdeCSS(getComputedStyle(document.documentElement).getPropertyValue(nombre)) ?? defecto;
}
