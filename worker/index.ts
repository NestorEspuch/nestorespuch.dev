import { idiomaPortada } from "../src/lib/preferencia";

interface Env {
  ASSETS: { fetch: (peticion: Request) => Promise<Response> };
}

const VARIA = "Accept-Language, Cookie";

export default {
  async fetch(peticion: Request, env: Env): Promise<Response> {
    const url = new URL(peticion.url);
    if (url.pathname !== "/" || (peticion.method !== "GET" && peticion.method !== "HEAD")) return env.ASSETS.fetch(peticion);

    const idioma = idiomaPortada({
      cookie: peticion.headers.get("Cookie"),
      acceptLanguage: peticion.headers.get("Accept-Language"),
      userAgent: peticion.headers.get("User-Agent"),
    });

    if (idioma === "en") {
      return new Response(null, {
        status: 302,
        headers: { Location: `/en/${url.search}`, Vary: VARIA, "Cache-Control": "private, no-store" },
      });
    }

    const respuesta = await env.ASSETS.fetch(peticion);
    const copia = new Response(respuesta.body, respuesta);
    copia.headers.set("Vary", VARIA);
    return copia;
  },
};
