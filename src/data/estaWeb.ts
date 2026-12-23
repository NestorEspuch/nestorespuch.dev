export const estaWeb = {
  titulo: "Esta web",
  frase: "Por qué está hecha con Astro y no con Angular.",
  filas: [
    {
      que: "Decisión",
      como: "Trabajo con Angular a diario, pero esto es una página de contenido: no hay sesiones, formularios ni estado. Angular cargaría un framework entero para enseñar texto.",
    },
    {
      que: "Astro",
      como: "Genera HTML estático al compilar. Lo que no es interactivo llega sin JavaScript, y lo poco que sí lo es (la paleta, el visor del CV, el fondo) son scripts pequeños escritos a mano.",
    },
    {
      que: "Rendimiento",
      como: "Sin librerías de terceros, una sola fuente local en woff2 y un fondo WebGL a media resolución que se pausa cuando la pestaña no se ve.",
    },
    {
      que: "Calidad",
      como: "Tests unitarios con Vitest y de navegador con Playwright: responsive, movimiento reducido, sin WebGL y accesibilidad.",
    },
  ],
  codigo: { que: "Código", texto: "Ver el código en GitHub" },
} as const;
