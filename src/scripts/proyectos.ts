import { elegirAlAzar } from "../lib/azar";

type Proyecto = { nombre: string; descripcion: string; stack: string; url: string };

const lista = document.getElementById("lista-repos");
const boton = document.getElementById("otros") as HTMLButtonElement | null;
const datos = document.getElementById("datos-repos");

if (lista && boton && datos && document.getElementById("plantilla-repo")) {
  const proyectos = JSON.parse(datos.textContent ?? "[]") as Proyecto[];
  boton.hidden = false;

  const plantilla = document.getElementById("plantilla-repo") as HTMLTemplateElement | null;
  const fila = (p: Proyecto) => {
    const li = (plantilla!.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
    const a = li.querySelector<HTMLAnchorElement>("a.repo")!;
    a.href = p.url;
    li.querySelector(".stack")!.textContent = p.stack;
    li.querySelector(".desc")!.textContent = p.descripcion;
    const nombre = li.querySelector(".nombre-repo")!;
    nombre.replaceChildren();
    p.nombre.split(".").forEach((parte, i, arr) => {
      nombre.append(parte);
      if (i < arr.length - 1) nombre.append(".", document.createElement("wbr"));
    });
    return li;
  };

  lista.replaceChildren(...elegirAlAzar(proyectos, 3).map(fila));

  boton.addEventListener("click", () => {
    const actuales = new Set([...lista.querySelectorAll<HTMLAnchorElement>("a.repo")].map((a) => a.href));
    const otros = proyectos.filter((p) => !actuales.has(new URL(p.url).href));
    const relleno = proyectos.filter((p) => actuales.has(new URL(p.url).href));
    const elegidos = [...elegirAlAzar(otros, 3), ...elegirAlAzar(relleno, 3)].slice(0, 3);
    lista.replaceChildren(...elegirAlAzar(elegidos, 3).map(fila));
  });
}
