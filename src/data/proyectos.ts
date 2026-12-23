export type Proyecto = {
  nombre: string;
  stack: string;
  url: string;
};

const gh = "https://github.com/NestorEspuch";

export const proyectos: Proyecto[] = [
  {
    nombre: "nestorespuch.dev",
    stack: "Astro · TypeScript · WebGL",
    url: `${gh}/nestorespuch.dev`,
  },
  {
    nombre: "webdavsync.koplugin",
    stack: "Lua",
    url: `${gh}/webdavsync.koplugin`,
  },
  {
    nombre: "WhatsappBetaBot",
    stack: "Python",
    url: `${gh}/WhatsappBetaBot`,
  },
  {
    nombre: "AllowArrows_TMO",
    stack: "JavaScript",
    url: `${gh}/AllowArrows_TMO`,
  },
  {
    nombre: "MangList",
    stack: "Angular · Ionic · Node.js",
    url: `${gh}/MangList`,
  },
  {
    nombre: "WallDash-demo",
    stack: "React · Supabase",
    url: `${gh}/WallDash-demo`,
  },
];
