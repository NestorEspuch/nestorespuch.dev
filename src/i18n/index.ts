import { en } from "./en";
import { es, type Textos } from "./es";
import type { Idioma } from "./idioma";

const textos: Record<Idioma, Textos> = { es, en };

export const t = (idioma: Idioma): Textos => textos[idioma];

export type { Textos };
export * from "./idioma";
