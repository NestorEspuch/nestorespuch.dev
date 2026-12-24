import { etiquetaAtajo } from "../lib/atajo";
import { esAccion, type Accion } from "../lib/destino";
import { filtrarDestinos } from "../lib/filtro";
import { esTactil } from "../lib/tactil";
import { sitio } from "../data/sitio";
import { esIdioma } from "../i18n/idioma";
import { recordarIdioma } from "./idioma";

const boton = document.getElementById("abrir-paleta") as HTMLButtonElement | null;
const dialogo = document.getElementById("paleta") as HTMLDialogElement | null;
const entrada = document.getElementById("paleta-q") as HTMLInputElement | null;
const vacio = document.getElementById("paleta-vacio");

if (boton && dialogo && entrada && vacio) {
  const etiqueta = etiquetaAtajo(navigator.platform, esTactil(), dialogo.dataset.irA);
  boton.textContent = etiqueta;
  boton.setAttribute("aria-label", `${etiqueta}, ${dialogo.dataset.abrir}`);
  boton.hidden = false;

  const opciones = [...dialogo.querySelectorAll<HTMLElement>("[role=option]")].map((el) => ({
    nombre: el.textContent?.trim() ?? "",
    el,
  }));
  let visibles = opciones;
  let activa = 0;
  let destino: HTMLElement | null = null;

  const pintar = (desplazar = true) => {
    opciones.forEach((o) => {
      o.el.hidden = !visibles.includes(o);
      o.el.setAttribute("aria-selected", "false");
    });
    const o = visibles[activa];
    if (o) {
      o.el.setAttribute("aria-selected", "true");
      entrada.setAttribute("aria-activedescendant", o.el.id);
      if (desplazar) o.el.scrollIntoView({ block: "nearest" });
    } else {
      entrada.removeAttribute("aria-activedescendant");
    }
    vacio.hidden = visibles.length > 0;
  };

  const filtrar = () => {
    visibles = filtrarDestinos(opciones, entrada.value);
    activa = 0;
    pintar();
  };

  const abrir = () => {
    if (dialogo.open) return;
    entrada.value = "";
    filtrar();
    dialogo.showModal();
    entrada.focus();
  };

  const ejecutar = (accion: Accion, href: string) => {
    switch (accion) {
      case "descarga": {
        const a = document.createElement("a");
        a.href = href;
        a.download = sitio.archivoCV;
        a.click();
        return;
      }
      case "visor":
        document.dispatchEvent(new CustomEvent("abrir-cv"));
        return;
      case "externo":
        window.open(href, "_blank", "noopener,noreferrer");
        return;
      case "seccion":
        location.hash = href;
        return;
      case "enlace":
        location.href = href;
        return;
      default: {
        const imposible: never = accion;
        return imposible;
      }
    }
  };

  const ir = (el: HTMLElement) => {
    const href = el.dataset.href;
    const accion = el.dataset.accion;
    if (!href || !esAccion(accion)) return;
    destino = accion === "seccion" ? document.querySelector<HTMLElement>(`${href} :is(h1, h2)`) : null;
    dialogo.close();
    if (esIdioma(el.dataset.idioma)) recordarIdioma(el.dataset.idioma);
    ejecutar(accion, href);
  };

  boton.addEventListener("click", abrir);
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (dialogo.open) dialogo.close();
      else abrir();
    }
  });

  entrada.addEventListener("input", filtrar);
  entrada.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!visibles.length) return;
      activa = (activa + (e.key === "ArrowDown" ? 1 : -1) + visibles.length) % visibles.length;
      pintar();
    } else if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      const o = visibles[activa];
      if (o) ir(o.el);
    }
  });

  dialogo.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    // Chromium headless deja salir el foco del <dialog> con Tab.
    const focos = [...dialogo.querySelectorAll<HTMLElement>("input, button, [href], [tabindex]:not([tabindex='-1'])")].filter(
      (el) => !el.hidden,
    );
    const i = focos.indexOf(document.activeElement as HTMLElement);
    const sig = (i + (e.shiftKey ? -1 : 1) + focos.length) % focos.length;
    e.preventDefault();
    focos[sig].focus();
  });
  dialogo.addEventListener("pointermove", (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>("[role=option]");
    const i = li ? visibles.findIndex((o) => o.el === li) : -1;
    if (i >= 0 && i !== activa) {
      activa = i;
      pintar(false);
    }
  });
  dialogo.addEventListener("click", (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>("[role=option]");
    if (li) ir(li);
    else if (e.target === dialogo) dialogo.close();
  });
  dialogo.addEventListener("close", () => {
    const d = destino;
    destino = null;
    if (d) d.focus({ preventScroll: true });
    else boton.focus();
  });
}
