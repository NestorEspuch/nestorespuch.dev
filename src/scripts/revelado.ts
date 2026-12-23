const consulta = matchMedia("(prefers-reduced-motion: reduce)");
const parrafos = [...document.querySelectorAll<HTMLElement>("[data-revelado]")];

type Estado = { el: HTMLElement; original: string; spans: HTMLElement[] };
let estados: Estado[] = [];

function pintar(): void {
  const vh = innerHeight;
  for (const { el, spans } of estados) {
    const r = el.getBoundingClientRect();
    const prog = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = spans.length;
    spans.forEach((s, i) => s.style.setProperty("--o", i / n < prog ? "1" : "0.36"));
  }
}

let pendiente = false;
function alScroll(): void {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    pintar();
    pendiente = false;
  });
}

function activar(): void {
  if (estados.length) return;
  estados = parrafos.map((el) => {
    const original = el.textContent ?? "";
    const palabras = original.trim().split(/\s+/);
    el.textContent = "";
    const spans = palabras.map((p, i) => {
      const s = document.createElement("span");
      s.className = "w";
      s.textContent = p;
      el.append(s);
      if (i < palabras.length - 1) el.append(" ");
      return s;
    });
    el.classList.add("activo");
    return { el, original, spans };
  });
  addEventListener("scroll", alScroll, { passive: true });
  addEventListener("resize", pintar);
  pintar();
}

function desactivar(): void {
  if (!estados.length) return;
  removeEventListener("scroll", alScroll);
  removeEventListener("resize", pintar);
  for (const { el, original } of estados) {
    el.textContent = original;
    el.classList.remove("activo");
  }
  estados = [];
}

const sincronizar = () => (consulta.matches ? desactivar() : activar());
if (parrafos.length) {
  consulta.addEventListener("change", sincronizar);
  sincronizar();
}
