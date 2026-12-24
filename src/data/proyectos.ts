export type NombreProyecto = "nestorespuch.dev" | "webdavsync.koplugin" | "WhatsappBetaBot" | "AllowArrows_TMO" | "MangList" | "WallDash-demo";

export type Proyecto = {
  nombre: NombreProyecto;
  stack: string;
  url: string;
};

import { sitio } from "./sitio";

const gh = sitio.github;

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
