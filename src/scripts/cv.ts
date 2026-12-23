import { esTactil } from "../lib/tactil";

const visor = document.getElementById("visor-cv") as HTMLDialogElement | null;
const objeto = visor?.querySelector("object") ?? null;

if (visor && objeto) {
  let origen: HTMLElement | null = null;

  const abrir = (desde: HTMLElement | null) => {
    if (esTactil()) {
      window.open(objeto.dataset.src, "_blank", "noopener");
      return;
    }
    origen = desde;
    if (!objeto.getAttribute("data")) objeto.setAttribute("data", objeto.dataset.src!);
    visor.showModal();
  };

  document.getElementById("abrir-cv")?.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (esTactil()) return;
    e.preventDefault();
    abrir(e.currentTarget as HTMLElement);
  });
  document.addEventListener("abrir-cv", () => abrir(document.getElementById("abrir-paleta")));

  visor.addEventListener("click", (e) => {
    if (e.target === visor) visor.close();
  });
  visor.addEventListener("close", () => origen?.focus());
}
