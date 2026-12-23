import type { Idioma } from "../i18n/idioma";

export const COOKIE_IDIOMA = "idioma";

const ESPANA = new Set(["es", "ca", "va", "gl", "eu", "ast", "an"]);

const BOT = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse/i;

export function idiomaGuardado(cookie: string | null): Idioma | null {
  const valor = cookie?.match(new RegExp(`(?:^|;\\s*)${COOKIE_IDIOMA}=(es|en)(?:;|$)`))?.[1];
  return valor === "es" || valor === "en" ? valor : null;
}

export function idiomaPreferido(acceptLanguage: string | null): Idioma | null {
  if (!acceptLanguage?.trim()) return null;
  const opciones = acceptLanguage
    .split(",")
    .map((parte, orden) => {
      const [etiqueta, ...params] = parte.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { base: etiqueta.trim().toLowerCase().split("-")[0], q: q ? Number(q.slice(2)) : 1, orden };
    })
    .filter((o) => o.base && o.base !== "*" && Number.isFinite(o.q) && o.q > 0)
    .sort((a, b) => b.q - a.q || a.orden - b.orden);
  if (!opciones.length) return null;
  return ESPANA.has(opciones[0].base) ? "es" : "en";
}

export function idiomaPortada(cabeceras: { cookie: string | null; acceptLanguage: string | null; userAgent: string | null }): Idioma {
  const guardado = idiomaGuardado(cabeceras.cookie);
  if (guardado) return guardado;
  if (BOT.test(cabeceras.userAgent ?? "")) return "es";
  return idiomaPreferido(cabeceras.acceptLanguage) ?? "es";
}
