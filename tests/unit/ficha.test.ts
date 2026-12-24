import { expect, it } from "vitest";
import { fichaPersona } from "../../src/lib/ficha";

it("fichaPersona enlaza la página de perfil con la persona", () => {
  const ficha = fichaPersona("en", "https://nestorespuch.dev/en/", "Developer", "https://nestorespuch.dev/");
  const [web, perfil, persona] = ficha["@graph"] as Record<string, any>[];
  expect(web["@type"]).toBe("WebSite");
  expect(perfil.url).toBe("https://nestorespuch.dev/en/");
  expect(perfil.inLanguage).toBe("en");
  expect(perfil.mainEntity["@id"]).toBe(persona["@id"]);
  expect(persona.name).toBe("Néstor Espuch");
  expect(persona.jobTitle).toBe("Developer");
  expect(persona.worksFor.name).toBe("NTT DATA Europe & Latam");
  expect(persona.sameAs).toEqual(["https://www.linkedin.com/in/nestorespuch/", "https://github.com/NestorEspuch"]);
});
