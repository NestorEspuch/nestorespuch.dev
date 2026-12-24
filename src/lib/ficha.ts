import { experiencia, formacion } from "../data/experiencia";
import { sitio } from "../data/sitio";
import type { Idioma } from "../i18n/idioma";

const tecnologias = ["Angular", "Spring Boot", "Java", "TypeScript", "Node.js", "PostgreSQL", "Docker", "REST"];

export function fichaPersona(idioma: Idioma, url: string, puesto: string, raiz: string) {
  const persona = `${raiz}#persona`;
  const actual = experiencia.find((p) => p.periodos.some((x) => x.fin === null));
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${raiz}#web`, url: raiz, name: sitio.nombre, inLanguage: ["es", "en"], publisher: { "@id": persona } },
      { "@type": "ProfilePage", "@id": `${url}#perfil`, url, inLanguage: idioma, isPartOf: { "@id": `${raiz}#web` }, mainEntity: { "@id": persona } },
      {
        "@type": "Person",
        "@id": persona,
        name: sitio.nombre,
        alternateName: "Néstor Espuch Nicolau",
        url: raiz,
        jobTitle: puesto,
        ...(actual ? { worksFor: { "@type": "Organization", name: actual.empresa } } : {}),
        address: { "@type": "PostalAddress", addressLocality: "Petrer", addressRegion: "Alicante", addressCountry: "ES" },
        alumniOf: { "@type": "EducationalOrganization", name: formacion.centro },
        knowsAbout: tecnologias,
        sameAs: [sitio.linkedin, sitio.github],
      },
    ],
  };
}
