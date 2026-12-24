import type { Textos } from "./es";

export const en: Textos = {
  meta: {
    titulo: "Néstor Espuch — Full-Stack Angular + Spring Boot Developer",
    descripcion: "Full-stack Angular + Spring Boot developer in Petrer (Alicante, Spain). Experience in consulting and product, and creator of Spinefy, on web, Android and iOS.",
    puesto: "Full-stack Angular + Spring Boot developer",
    locale: "en_GB",
    ogAlt: "Néstor Espuch, Angular + Spring Boot",
  },
  cabecera: {
    inicio: "home",
    navegacion: "Main",
    escribeme: "Email me",
    cv: "CV",
    cambio: "ES",
    cambioEtiqueta: "Leer en español",
  },
  inicio: {
    desliza: "(Scroll)",
  },
  anios: {
    menos: "less than 1 year",
    uno: "year",
    varios: "years",
    mes: "month",
    meses: "months",
    experiencia: "of experience",
  },
  secciones: {
    inicio: "Home",
    "quien-soy": "About me",
    experiencia: "Experience",
    certificaciones: "Certifications",
    spinefy: "Spinefy (project)",
    ia: "AI in my day-to-day",
    proyectos: "More projects",
    "como-soy": "What I'm like",
    "esta-web": "This website",
    contacto: "Contact",
  },
  quienSoy: {
    titulo: "About me",
    frase: "Technical, with my own judgement.",
    antes: "I've spent",
    despues:
      "building end-to-end applications with Angular and Spring Boot, in consulting and in product. I like to understand the problem before writing code, and to care as much about the architecture as about the details.",
  },
  experiencia: {
    titulo: "Experience",
    frase: "Where I've worked and what I did at each place.",
    hoy: "present",
    formacion: { titulo: "Higher National Diploma in Web Application Development" },
    puestos: {
      "ntt-actual": {
        rol: "Full-Stack Angular + Spring\u00a0Boot Developer",
        lugar: "Alicante · Remote",
        resumen: "End-to-end features with Angular and Spring Boot, in a Scrum team.",
        detalle: [
          "I build features with Angular and Spring Boot from defined requirements.",
          "I design and consume REST APIs between frontend and backend.",
          "I review and approve merge requests in Git.",
          "I take part in the technical analysis of tasks and in choosing solutions and libraries.",
          "I work in Scrum: planning, dailies and retros.",
          "I use Docker to keep development environments consistent.",
        ],
      },
      gestem: {
        rol: "Full-Stack Angular + Spring\u00a0Boot Developer",
        lugar: "Novelda · On-site",
        resumen: "New features in Angular and Spring Boot, and PostgreSQL performance.",
        detalle: [
          "Built and shipped new features in Angular and Spring Boot.",
          "Created and consumed REST APIs between frontend and backend.",
          "Improved PostgreSQL performance with advanced SQL queries and indexes.",
          "Worked in a team with Git, Scrum and Docker.",
        ],
      },
      tich: {
        rol: "Full-Stack Angular + Node.js Developer",
        lugar: "Alicante · Hybrid",
        resumen: "Frontend in Angular, backend in Node.js and Spring Boot, and SQL databases.",
        detalle: [
          "Built and maintained features in Angular, Node.js and Spring Boot.",
          "Optimised queries and performance in SQL databases.",
          "Debugged and fixed critical issues.",
          "Built reusable components and a modular frontend architecture.",
          "Brought Docker, Elasticsearch and JasperReports into the workflow.",
          "Worked with Scrum: dailies, sprint planning and retrospectives.",
        ],
      },
      "ntt-inicio": {
        rol: "Intern and Junior Full-Stack Developer",
        lugar: "Sant Joan d'Alacant · Hybrid",
        resumen: "Started as a full-stack development intern and stayed on as a junior developer.",
        detalle: [
          "Internship (Mar–May 2023): web applications with Angular and Spring Boot, and internal apps with Angular and Node.js.",
          "Internship: process automation with Blue Prism, supervised by a senior team.",
          "Junior (Jun–Sep 2023): web applications with Angular, Node.js and .NET Framework.",
          "Junior: REST APIs with C# and Node.js.",
          "Junior: SQL and MySQL databases, including performance tuning.",
          "Junior: corrective and evolutionary maintenance across several projects, with Scrum.",
        ],
      },
    },
  },
  certificaciones: {
    titulo: "Certifications",
    frase: "What I've got on paper.",
  },
  spinefy: {
    titulo: "Spinefy",
    frase: "Your library as a real bookshelf, not a list.",
    estado:
      "Spinefy is live with real users on web, Android and iOS, and it also has apps for Apple Watch and Wear OS. It is available in six languages, and I am now integrating the payment gateway.",
    capas: [
      {
        nombre: "Interface",
        tecnologia: "Angular 20, Ionic 8 and Capacitor 8",
        decision:
          "I started it before the AI boom, when maintaining three native projects on my own was not realistic. As I already knew Angular well, I chose a single codebase that builds for web, Android and iOS.",
      },
      {
        nombre: "API",
        tecnologia: "Node.js, Express 5, JWT and Google and Apple OAuth",
        decision:
          "I designed it while working at TICH and chose what I used every day to move fast; later I specialised in Spring Boot. Administrators moderate reports and content, and groups have owner, admin, librarian and member roles that the server checks on every request.",
      },
      {
        nombre: "Data",
        tecnologia: "MongoDB with Mongoose, plus the Google Books and Open Library APIs",
        decision:
          "MongoDB, because the app was heading towards chats and a social side, with a lot of data and structures that evolve. I combine two book sources to cover the widest possible catalogue, even though merging them was a bigger challenge.",
      },
      {
        nombre: "Bookshelf",
        tecnologia: "My own sorting algorithm",
        decision:
          "With many books, a messy shelf turns into visual noise, and that pushes people to drop the app. So favourites and the highest-rated books come first, and each series is grouped in reading order.",
      },
      {
        nombre: "Infrastructure",
        tecnologia: "Hetzner VPS with Coolify",
        decision:
          "I wanted to learn how to run a server from the inside, and it also costs less and gives me more control than a managed service. Covers go through my own proxy, which resizes and caches them: it avoids usage limits and slow external servers, and they load much faster on mobile.",
      },
    ],
  },
  ia: {
    titulo: "AI in my day-to-day",
    frase: "What I use, what I've built and where it fits inside my products.",
    filas: [
      { que: "What I work with", como: "I use Claude Code, OpenCode, Codex and other tools." },
      {
        que: "What I've built",
        como: "My own agent and skill in OpenCode. They review code against my rules: zero comments and my naming conventions.",
      },
      {
        que: "In Spinefy",
        como: "I designed and bootstrapped the architecture before using AI. Then I used it to speed up the API in my spare time.",
      },
      {
        que: "Book recommender",
        como: "Lives inside Spinefy, in production. It combines my own algorithm with AI to search the web in an organised way and summarise.",
      },
      {
        que: "Aion2Build",
        como: "A private Rust app for Windows, in testing. An adviser chat combines my algorithm with an AI API.",
      },
    ],
  },
  proyectos: {
    titulo: "More projects",
    frase: "Small things I've made for fun or out of need.",
    otros: "Show me others",
    todo: "Everything on GitHub",
    descripciones: {
      "nestorespuch.dev": "This portfolio: a static site with a custom WebGL background, tested with Vitest and Playwright.",
      "webdavsync.koplugin": "KOReader plugin that syncs the Kindle library with a WebDAV server.",
      WhatsappBetaBot: "Telegram bot that lets you know when the WhatsApp iOS beta has open spots.",
      AllowArrows_TMO: "Userscript to move between chapters with the keyboard arrow keys.",
      MangList: "My final project for my web development degree: website, mobile app and REST API to manage manga lists.",
      "WallDash-demo": "Public demo of a smart-home dashboard for wall-mounted tablets, with a voice assistant.",
    },
  },
  comoSoy: {
    titulo: "What I'm like",
    frase: "In and out of code.",
    texto:
      "I like to understand why something works before calling it done, and I don't let go of a task until it's done right. Outside work I keep building: I automate things at home, do crafts and the odd small gadget. The rest goes to sport, video games and my cats, Sukuna and Gojo. And yes, my favourite colour is purple.",
  },
  estaWeb: {
    titulo: "This website",
    frase: "Why it's built with Astro and not Angular.",
    filas: [
      {
        que: "Decision",
        como: "I work with Angular every day, but this is a content page: no sessions, no forms, no state. Angular would ship a whole framework just to show text.",
      },
      {
        que: "Astro",
        como: "It generates static HTML at build time. Anything that isn't interactive arrives without JavaScript, and the few parts that are (the palette, the CV viewer, the background) are small hand-written scripts.",
      },
      {
        que: "Performance",
        como: "No third-party libraries, a single local woff2 font and a half-resolution WebGL background that pauses when the tab isn't visible.",
      },
      {
        que: "Quality",
        como: "Unit tests with Vitest and browser tests with Playwright: responsive layout, reduced motion, no WebGL and accessibility.",
      },
    ],
    codigo: { que: "Code", texto: "See the code on GitHub" },
  },
  contacto: {
    titulo: "Contact",
    frase: "Drop me a line and I'll get back to you.",
  },
  paleta: {
    titulo: "Go to…",
    buscar: "Search destination",
    destinos: "Destinations",
    vacio: "Nothing by that name. Try another word.",
    cerrar: "Close",
    abrir: "Open command palette",
    escribeme: "Email me",
    spinefy: "Open Spinefy (app)",
    verCV: "View CV",
    descargarCV: "Download CV",
    cambio: "Leer en español",
  },
  visorCV: {
    titulo: "My CV",
    descargar: "Download",
    cerrar: "Close",
    vista: "CV preview",
    sinVisor: "Your browser can't show the PDF here.",
    pestana: "Open it in a new tab",
    o: "or",
    descargalo: "download it",
  },
  noEncontrada: {
    titulo: "Page not found — Néstor Espuch",
    frase: "This page doesn't exist.",
    volver: "Back to home",
  },
};
