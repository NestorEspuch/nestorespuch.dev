import { COOKIE_IDIOMA } from "../lib/preferencia";

export const recordarIdioma = (idioma: string): void => {
  document.cookie = `${COOKIE_IDIOMA}=${idioma}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
};

document.addEventListener("click", (e) => {
  const enlace = (e.target as HTMLElement).closest<HTMLElement>("[data-idioma]");
  if (enlace?.dataset.idioma) recordarIdioma(enlace.dataset.idioma);
});
