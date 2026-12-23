export type Idioma = "es" | "en";

export const idiomas: readonly Idioma[] = ["es", "en"];

export const otroIdioma = (idioma: Idioma): Idioma => (idioma === "es" ? "en" : "es");

export const rutaInicio = (idioma: Idioma): string => (idioma === "es" ? "/" : "/en/");
