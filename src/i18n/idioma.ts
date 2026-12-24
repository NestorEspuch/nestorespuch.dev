export type Idioma = "es" | "en";

export const idiomas: readonly Idioma[] = ["es", "en"];

export const esIdioma = (valor: string | null | undefined): valor is Idioma => idiomas.includes(valor as Idioma);

export const otroIdioma = (idioma: Idioma): Idioma => (idioma === "es" ? "en" : "es");

export const rutaInicio = (idioma: Idioma): string => (idioma === "es" ? "/" : "/en/");
