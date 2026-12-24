import { experiencia, formacion } from "../data/experiencia";
import { sitio } from "../data/sitio";
import type { Idioma } from "../i18n/idioma";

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
        alternateName: sitio.nombreCompleto,
        url: raiz,
        jobTitle: puesto,
        ...(actual ? { worksFor: { "@type": "Organization", name: actual.empresa } } : {}),
        address: {
          "@type": "PostalAddress",
          addressLocality: sitio.ubicacion.localidad,
          addressRegion: sitio.ubicacion.region,
          addressCountry: sitio.ubicacion.pais,
        },
        alumniOf: { "@type": "EducationalOrganization", name: formacion.centro },
        knowsAbout: sitio.especialidades,
        sameAs: [sitio.linkedin, sitio.github],
      },
    ],
  };
}
