export type Proyecto = {
  nombre: string;
  descripcion: string;
  stack: string;
  url: string;
};

const gh = "https://github.com/NestorEspuch";

export const proyectos: Proyecto[] = [
  {
    nombre: "nestorespuch.dev",
    descripcion: "Este portfolio: web estática con un fondo WebGL propio y tests con Vitest y Playwright.",
    stack: "Astro · TypeScript · WebGL",
    url: `${gh}/nestorespuch.dev`,
  },
  {
    nombre: "webdavsync.koplugin",
    descripcion: "Plugin de KOReader que sincroniza la biblioteca del Kindle con un servidor WebDAV.",
    stack: "Lua",
    url: `${gh}/webdavsync.koplugin`,
  },
  {
    nombre: "WhatsappBetaBot",
    descripcion: "Bot de Telegram que avisa cuando hay plazas en la beta de WhatsApp para iOS.",
    stack: "Python",
    url: `${gh}/WhatsappBetaBot`,
  },
  {
    nombre: "AllowArrows_TMO",
    descripcion: "Userscript para navegar entre capítulos con las flechas del teclado.",
    stack: "JavaScript",
    url: `${gh}/AllowArrows_TMO`,
  },
  {
    nombre: "MangList",
    descripcion: "Mi proyecto final de DAW: web, app móvil y API REST para gestionar listas de manga.",
    stack: "Angular · Ionic · Node.js",
    url: `${gh}/MangList`,
  },
  {
    nombre: "WallDash-demo",
    descripcion: "Demo pública de un dashboard domótico para tablets de pared, con asistente de voz.",
    stack: "React · Supabase",
    url: `${gh}/WallDash-demo`,
  },
];
