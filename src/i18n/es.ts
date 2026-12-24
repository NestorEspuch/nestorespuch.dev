import type { NombreProyecto } from "../data/proyectos";

export const es = {
  meta: {
    titulo: "Néstor Espuch — Desarrollador Fullstack Angular + Spring Boot",
    descripcion: "Desarrollador fullstack Angular + Spring Boot en Petrer (Alicante). Experiencia en consultoría y producto, y creador de Spinefy, en web, Android e iOS.",
    puesto: "Desarrollador fullstack Angular + Spring Boot",
    locale: "es_ES",
    ogAlt: "Néstor Espuch, Angular + Spring Boot",
  },
  cabecera: {
    inicio: "inicio",
    navegacion: "Principal",
    escribeme: "Escríbeme",
    cv: "CV",
    cambio: "EN",
    cambioEtiqueta: "Read in English",
  },
  inicio: {
    desliza: "(Desliza)",
  },
  anios: {
    menos: "menos de 1 año",
    uno: "año",
    varios: "años",
    mes: "mes",
    meses: "meses",
    experiencia: "de experiencia",
  },
  secciones: {
    inicio: "Inicio",
    "quien-soy": "Quién soy",
    experiencia: "Experiencia",
    certificaciones: "Certificaciones",
    spinefy: "Spinefy (proyecto)",
    ia: "IA en mi día a día",
    proyectos: "Más proyectos",
    "como-soy": "Cómo soy",
    "esta-web": "Esta web",
    contacto: "Contacto",
  },
  quienSoy: {
    titulo: "Quién soy",
    frase: "Técnico, con criterio propio.",
    antes: "Llevo",
    despues:
      "construyendo aplicaciones de extremo a extremo con Angular y Spring Boot, en consultoría y en producto. Me gusta entender el problema antes de escribir código, y cuidar tanto la arquitectura como el detalle.",
  },
  experiencia: {
    titulo: "Experiencia",
    frase: "Dónde he trabajado y qué hice en cada sitio.",
    hoy: "hoy",
    formacion: { titulo: "CFGS Desarrollo de Aplicaciones Web" },
    puestos: {
      "ntt-actual": {
        rol: "Desarrollador Angular + Spring Boot",
        lugar: "Alicante · Remoto",
        resumen: "Funcionalidades de extremo a extremo con Angular y Spring Boot, en equipo Scrum.",
        detalle: [
          "Desarrollo funcionalidades con Angular y Spring Boot a partir de requisitos definidos.",
          "Diseño y consumo APIs REST entre frontend y backend.",
          "Reviso y valido merge requests en Git.",
          "Participo en el análisis técnico de tareas y en la elección de soluciones y librerías.",
          "Trabajo con WSL2 y Scrum: planning, dailies y retros.",
          "Uso Docker para tener entornos de desarrollo consistentes.",
        ],
      },
      gestem: {
        rol: "Desarrollador Angular + Spring Boot",
        lugar: "Novelda · Presencial",
        resumen: "Nuevas funcionalidades en Angular y Spring Boot, y rendimiento en PostgreSQL.",
        detalle: [
          "Desarrollé e implementé funcionalidades nuevas en Angular y Spring Boot.",
          "Creé y consumí APIs REST entre frontend y backend.",
          "Optimicé el rendimiento de PostgreSQL con consultas SQL avanzadas e índices.",
          "Trabajé con Git en equipo, Scrum y Docker.",
        ],
      },
      tich: {
        rol: "Desarrollador Angular y Node.js",
        lugar: "Alicante · Híbrido",
        resumen: "Frontend en Angular, backend en Node.js y Spring Boot, y bases de datos SQL.",
        detalle: [
          "Desarrollé y mantuve funcionalidades en Angular, Node.js y Spring Boot.",
          "Optimicé consultas y rendimiento en bases de datos SQL.",
          "Resolví incidencias críticas con debugging avanzado.",
          "Construí componentes reutilizables y una arquitectura modular en el frontend.",
          "Integré Docker, Elasticsearch y JasperReports en el flujo de trabajo.",
          "Trabajé con Scrum: dailies, sprint planning y retrospectivas.",
        ],
      },
      "ntt-inicio": {
        rol: "Prácticas y programador junior",
        lugar: "Sant Joan d'Alacant · Híbrido",
        resumen: "Empecé en prácticas de desarrollo fullstack y seguí como programador junior.",
        detalle: [
          "Prácticas (mar–may 2023): aplicaciones web con Angular y Spring Boot, y apps internas con Angular y Node.js.",
          "Prácticas: automatización de procesos con Blue Prism, con un equipo senior que me supervisaba.",
          "Junior (jun–sep 2023): aplicaciones web con Angular, Node.js y .NET Framework.",
          "Junior: APIs REST con C# y Node.js.",
          "Junior: bases de datos SQL y MySQL, con optimización de rendimiento.",
          "Junior: mantenimiento correctivo y evolutivo en varios proyectos, con Scrum.",
        ],
      },
    },
  },
  certificaciones: {
    titulo: "Certificaciones",
    frase: "Lo que he acreditado.",
  },
  spinefy: {
    titulo: "Spinefy",
    frase: "Tu biblioteca como una estantería real, no como una lista.",
    estado:
      "Spinefy está en producción con usuarios reales en web, Android, iOS y PWA. Habla seis idiomas. Y puede que pronto tenga suscripciones.",
    capas: [
      {
        nombre: "Interfaz",
        tecnologia: "Angular 20, Ionic 8 y Capacitor 8",
        decision: "Una sola base de código para web, Android, iOS y PWA, con i18n en seis idiomas con Transloco.",
      },
      {
        nombre: "API",
        tecnologia: "Node.js, Express 5, JWT y Google OAuth",
        decision: "Autenticación multirrol con verificación por email y auditoría.",
      },
      {
        nombre: "Datos",
        tecnologia: "MongoDB con Mongoose, y las APIs de Google Books y Open Library",
        decision: "Metadatos y portadas de dos fuentes, y ordenación de estanterías que agrupa por sagas.",
      },
      {
        nombre: "Infraestructura",
        tecnologia: "VPS en Hetzner con Coolify",
        decision: "Un proxy de imágenes con caché en disco de 5 GB, con evicción LRU y TTL.",
      },
    ],
  },
  ia: {
    titulo: "IA en mi día a día",
    frase: "Qué uso, qué he construido y dónde va dentro de mis productos.",
    filas: [
      { que: "Con qué trabajo", como: "Uso Claude Code, OpenCode, Codex y otras herramientas." },
      {
        que: "Lo que he construido",
        como: "Un agente y una skill propios en OpenCode. Revisan el código con mis normas: cero comentarios y mis convenciones de nombres.",
      },
      {
        que: "En Spinefy",
        como: "Diseñé y arranqué la arquitectura antes de usar IA. Después la usé para acelerar la API en mis ratos libres.",
      },
      {
        que: "Recomendador de libros",
        como: "Vive dentro de Spinefy, en producción. Combina un algoritmo propio con IA para buscar en internet de forma organizada y resumir.",
      },
      {
        que: "Aion2Build",
        como: "App privada en Rust para Windows, en pruebas. Un chat consejero combina mi algoritmo con una API de IA.",
      },
    ],
  },
  proyectos: {
    titulo: "Más proyectos",
    frase: "Cosas pequeñas que he hecho por gusto o por necesidad.",
    otros: "Enséñame otros",
    todo: "Todo en GitHub",
    descripciones: {
      "nestorespuch.dev": "Este portfolio: web estática con un fondo WebGL propio y tests con Vitest y Playwright.",
      "webdavsync.koplugin": "Plugin de KOReader que sincroniza la biblioteca del Kindle con un servidor WebDAV.",
      WhatsappBetaBot: "Bot de Telegram que avisa cuando hay plazas en la beta de WhatsApp para iOS.",
      AllowArrows_TMO: "Userscript para navegar entre capítulos con las flechas del teclado.",
      MangList: "Mi proyecto final de DAW: web, app móvil y API REST para gestionar listas de manga.",
      "WallDash-demo": "Demo pública de un dashboard domótico para tablets de pared, con asistente de voz.",
    } satisfies Record<NombreProyecto, string>,
  },
  comoSoy: {
    titulo: "Cómo soy",
    frase: "Dentro y fuera del código.",
    texto:
      "Me gusta entender por qué funciona algo antes de darlo por bueno, y no suelto una tarea hasta que está bien hecha. Fuera del trabajo sigo construyendo: automatizo cosas de casa, hago manualidades y algún trasto pequeño. El resto es para el deporte, los videojuegos y mis gatos, Sukuna y Gojo. Y sí, mi color favorito es el púrpura.",
  },
  estaWeb: {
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
  },
  contacto: {
    titulo: "Contacto",
    frase: "Escríbeme y te respondo.",
  },
  paleta: {
    titulo: "Ir a…",
    buscar: "Buscar destino",
    destinos: "Destinos",
    vacio: "Nada con ese nombre. Prueba con otra palabra.",
    cerrar: "Cerrar",
    abrir: "Abrir paleta de comandos",
    escribeme: "Escríbeme",
    spinefy: "Abrir Spinefy (app)",
    verCV: "Ver CV",
    descargarCV: "Descargar CV",
    cambio: "Read in English",
  },
  visorCV: {
    titulo: "Mi CV",
    descargar: "Descargar",
    cerrar: "Cerrar",
    vista: "Vista previa del CV",
    sinVisor: "Tu navegador no puede mostrar el PDF aquí.",
    pestana: "Ábrelo en una pestaña nueva",
    o: "o",
    descargalo: "descárgalo",
  },
  noEncontrada: {
    titulo: "Página no encontrada — Néstor Espuch",
    frase: "Esta página no existe.",
    volver: "Volver al inicio",
  },
};

export type Textos = typeof es;
