import { describe, expect, it } from "vitest";
import { idiomaGuardado, idiomaPortada, idiomaPreferido } from "../../src/lib/preferencia";

const visita = (acceptLanguage: string | null, cookie: string | null = null, userAgent = "Mozilla/5.0 Chrome/140") =>
  idiomaPortada({ acceptLanguage, cookie, userAgent });

describe("idioma de la portada", () => {
  it("navegador en español, de cualquier país, se queda en español", () => {
    expect(visita("es-ES,es;q=0.9,en;q=0.8")).toBe("es");
    expect(visita("es-MX")).toBe("es");
    expect(visita("es")).toBe("es");
  });
  it("catalán, valenciano, gallego, euskera y demás lenguas de España se quedan en español", () => {
    expect(visita("ca-ES,ca;q=0.9,en;q=0.8")).toBe("es");
    expect(visita("ca-ES-valencia")).toBe("es");
    expect(visita("va")).toBe("es");
    expect(visita("gl-ES")).toBe("es");
    expect(visita("eu")).toBe("es");
    expect(visita("ast")).toBe("es");
  });
  it("inglés u otro idioma va a inglés", () => {
    expect(visita("en-US,en;q=0.9")).toBe("en");
    expect(visita("fr-FR,fr;q=0.9,es;q=0.5")).toBe("en");
    expect(visita("de")).toBe("en");
  });
  it("respeta los pesos q y no el orden", () => {
    expect(visita("en;q=0.4,es;q=0.9")).toBe("es");
    expect(idiomaPreferido("*;q=1, es;q=0.5")).toBe("es");
  });
  it("sin cabecera, vacía o rota se queda en español", () => {
    expect(visita(null)).toBe("es");
    expect(visita("")).toBe("es");
    expect(visita("*")).toBe("es");
    expect(visita(";;;")).toBe("es");
  });
  it("los buscadores siempre ven la versión en español", () => {
    expect(visita("en-US", null, "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe("es");
    expect(visita("en", null, "Mozilla/5.0 (compatible; bingbot/2.0)")).toBe("es");
  });
  it("lo que eligió el usuario manda sobre el navegador", () => {
    expect(visita("en-US", "idioma=es")).toBe("es");
    expect(visita("es-ES", "otra=1; idioma=en")).toBe("en");
    expect(idiomaGuardado("idioma=fr")).toBeNull();
    expect(idiomaGuardado("miidioma=en")).toBeNull();
  });
});
