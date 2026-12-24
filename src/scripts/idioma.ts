import { esIdioma, type Idioma } from "../i18n/idioma";
import { COOKIE_IDIOMA } from "../lib/preferencia";

export const recordarIdioma = (idioma: Idioma): void => {
  document.cookie = `${COOKIE_IDIOMA}=${idioma}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
};

document.addEventListener("click", (e) => {
  const enlace = (e.target as HTMLElement).closest<HTMLElement>("[data-idioma]");
  const idioma = enlace?.dataset.idioma;
  if (esIdioma(idioma)) recordarIdioma(idioma);
});
