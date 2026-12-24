import type { Caja } from "../../lib/pasada";

export type NombreRasterizado = { escala: number; techo: number; caja: Caja | null };

export function rasterizarNombre(
  gl: WebGLRenderingContext,
  texto: CanvasRenderingContext2D,
  h1: HTMLElement,
  lienzo: HTMLCanvasElement,
  margen: number,
): NombreRasterizado {
  const estilo = getComputedStyle(h1);
  const tam = parseFloat(estilo.fontSize);
  const pad = Math.ceil(Math.max(tam * 0.3, margen));
  const ancho = h1.offsetWidth;
  const extra = Math.round(Math.min(innerHeight * 0.7, h1.offsetHeight * 1.1));
  const alto = h1.offsetHeight + pad * 2 + extra;
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
  const escala = Math.min(devicePixelRatio || 1, max / ancho, max / alto);
  lienzo.style.top = `${-pad - extra}px`;
  lienzo.style.width = `${ancho}px`;
  lienzo.style.height = `${alto}px`;
  lienzo.style.transform = "";
  const caja = lienzo.getBoundingClientRect();
  const docX = caja.left + scrollX;
  const docY = caja.top + scrollY;
  const dx = (Math.round(docX * escala) - docX * escala) / escala;
  const dy = (Math.round(docY * escala) - docY * escala) / escala;
  lienzo.style.transform = `translate(${dx}px, ${dy}px)`;
  const origenX = caja.left + dx;
  const origenY = caja.top + dy;

  const w = Math.max(1, Math.round(ancho * escala));
  const h = Math.max(1, Math.round(alto * escala));
  lienzo.width = w;
  lienzo.height = h;
  const techo = h - extra * escala;
  const c = texto.canvas;
  c.width = w;
  c.height = h;
  texto.setTransform(escala, 0, 0, escala, 0, 0);
  texto.clearRect(0, 0, ancho, alto);
  texto.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
  texto.fillStyle = "#fff";
  texto.textBaseline = "alphabetic";
  let izq = Infinity;
  let der = -Infinity;
  let arriba = Infinity;
  let abajo = -Infinity;
  const rango = document.createRange();
  const nodos = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
  const pintar = (ch: string, x: number, y: number, ancho: number, altura: number) => {
    texto.fillText(ch, x, y + texto.measureText(ch).fontBoundingBoxAscent);
    izq = Math.min(izq, x);
    der = Math.max(der, x + ancho);
    arriba = Math.min(arriba, y);
    abajo = Math.max(abajo, y + altura);
  };
  for (let n = nodos.nextNode(); n; n = nodos.nextNode()) {
    const valor = n.nodeValue ?? "";
    let i = 0;
    let ultimo: DOMRect | null = null;
    for (const ch of valor) {
      const fin = i + ch.length;
      if (ch.trim()) {
        rango.setStart(n, i);
        rango.setEnd(n, fin);
        ultimo = rango.getBoundingClientRect();
        pintar(ch, ultimo.left - origenX, ultimo.top - origenY, ultimo.width, ultimo.height);
      }
      i = fin;
    }
    const cola = n.parentElement?.dataset.fin;
    if (cola && ultimo && n === n.parentElement?.lastChild) {
      pintar(cola, ultimo.right - origenX, ultimo.top - origenY, texto.measureText(cola).width, ultimo.height);
    }
  }
  gl.viewport(0, 0, w, h);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  return { escala, techo, caja: der > izq ? { x: izq, y: arriba, ancho: der - izq, alto: abajo - arriba } : null };
}
