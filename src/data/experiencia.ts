import type { Periodo } from "../lib/experiencia";

export type Puesto = {
  empresa: string;
  rol: string;
  lugar: string;
  periodos: Periodo[];
  resumen: string;
  detalle: string[];
  stack: string[];
};

export const experiencia: Puesto[] = [
  {
    empresa: "NTT DATA Europe & Latam",
    rol: "Desarrollador Angular + Spring Boot",
    lugar: "Alicante · Remoto",
    periodos: [{ inicio: "2025-12", fin: null }],
    resumen: "Funcionalidades de extremo a extremo con Angular y Spring Boot, en equipo Scrum.",
    detalle: [
      "Desarrollo funcionalidades con Angular y Spring Boot a partir de requisitos definidos.",
      "Diseño y consumo APIs REST entre frontend y backend.",
      "Reviso y valido merge requests en Git.",
      "Participo en el análisis técnico de tareas y en la elección de soluciones y librerías.",
      "Trabajo con WSL2 y Scrum: planning, dailies y retros.",
      "Uso Docker para tener entornos de desarrollo consistentes.",
    ],
    stack: ["Angular", "Spring Boot", "Java", "Oracle", "TypeScript", "JavaScript", "Git", "Docker", "WSL2", "REST", "HTML", "CSS", "SCSS"],
  },
  {
    empresa: "Gestem Turística",
    rol: "Desarrollador Angular + Spring Boot",
    lugar: "Novelda · Presencial",
    periodos: [{ inicio: "2025-05", fin: "2025-12" }],
    resumen: "Nuevas funcionalidades en Angular y Spring Boot, y rendimiento en PostgreSQL.",
    detalle: [
      "Desarrollé e implementé funcionalidades nuevas en Angular y Spring Boot.",
      "Creé y consumí APIs REST entre frontend y backend.",
      "Optimicé el rendimiento de PostgreSQL con consultas SQL avanzadas e índices.",
      "Trabajé con Git en equipo, Scrum y Docker.",
    ],
    stack: ["Angular", "Spring Boot", "Java", "PostgreSQL", "TypeScript", "JavaScript", "Git", "Docker", "REST", "HTML", "CSS", "SCSS"],
  },
  {
    empresa: "TICH Consulting",
    rol: "Desarrollador Angular y Node.js",
    lugar: "Alicante · Híbrido",
    periodos: [{ inicio: "2023-09", fin: "2024-10" }],
    resumen: "Frontend en Angular, backend en Node.js y Spring Boot, y bases de datos SQL.",
    detalle: [
      "Desarrollé y mantuve funcionalidades en Angular, Node.js y Spring Boot.",
      "Optimicé consultas y rendimiento en bases de datos SQL.",
      "Resolví incidencias críticas con debugging avanzado.",
      "Construí componentes reutilizables y una arquitectura modular en el frontend.",
      "Integré Docker, Elasticsearch y JasperReports en el flujo de trabajo.",
      "Trabajé con Scrum: dailies, sprint planning y retrospectivas.",
    ],
    stack: ["Angular", "Node.js", "TypeScript", "JavaScript", "SQL", "Docker", "Git", "Elasticsearch", "Redux", "SCSS", "JasperReports"],
  },
  {
    empresa: "NTT DATA Europe & Latam",
    rol: "Prácticas y programador junior",
    lugar: "Sant Joan d'Alacant · Híbrido",
    periodos: [
      { inicio: "2023-03", fin: "2023-05" },
      { inicio: "2023-06", fin: "2023-09" },
    ],
    resumen: "Empecé en prácticas de desarrollo fullstack y seguí como programador junior.",
    detalle: [
      "Prácticas (mar–may 2023): aplicaciones web con Angular y Spring Boot, y apps internas con Angular y Node.js.",
      "Prácticas: automatización de procesos con Blue Prism, con un equipo senior que me supervisaba.",
      "Junior (jun–sep 2023): aplicaciones web con Angular, Node.js y .NET Framework.",
      "Junior: APIs REST con C# y Node.js.",
      "Junior: bases de datos SQL y MySQL, con optimización de rendimiento.",
      "Junior: mantenimiento correctivo y evolutivo en varios proyectos, con Scrum.",
    ],
    stack: ["Angular", "Node.js", "Java", "C#", ".NET Framework", "TypeScript", "JavaScript", "SQL", "MySQL", "Git", "VBA", "Blue Prism", "SCSS"],
  },
];

export const formacion = {
  centro: "IES San Vicente",
  titulo: "CFGS Desarrollo de Aplicaciones Web",
  periodo: "2021–2023",
};
