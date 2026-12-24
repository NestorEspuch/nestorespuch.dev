export type Periodo = { inicio: string; fin: string | null };

export type Puesto = {
  id: "ntt-actual" | "gestem" | "tich" | "ntt-inicio";
  empresa: string;
  periodos: Periodo[];
  stack: string[];
};

export const experiencia: Puesto[] = [
  {
    id: "ntt-actual",
    empresa: "NTT DATA Europe & Latam",
    periodos: [{ inicio: "2025-12", fin: null }],
    stack: ["Angular", "Spring Boot", "Java", "Oracle", "TypeScript", "JavaScript", "Git", "Docker", "WSL2", "REST", "HTML", "CSS", "SCSS"],
  },
  {
    id: "gestem",
    empresa: "Gestem Turística",
    periodos: [{ inicio: "2025-05", fin: "2025-12" }],
    stack: ["Angular", "Spring Boot", "Java", "PostgreSQL", "TypeScript", "JavaScript", "Git", "Docker", "REST", "HTML", "CSS", "SCSS"],
  },
  {
    id: "tich",
    empresa: "TICH Consulting",
    periodos: [{ inicio: "2023-09", fin: "2024-10" }],
    stack: ["Angular", "Node.js", "TypeScript", "JavaScript", "SQL", "Docker", "Git", "Elasticsearch", "Redux", "SCSS", "JasperReports"],
  },
  {
    id: "ntt-inicio",
    empresa: "NTT DATA Europe & Latam",
    periodos: [
      { inicio: "2023-03", fin: "2023-05" },
      { inicio: "2023-06", fin: "2023-09" },
    ],
    stack: ["Angular", "Node.js", "Java", "C#", ".NET Framework", "TypeScript", "JavaScript", "SQL", "MySQL", "Git", "VBA", "Blue Prism", "SCSS"],
  },
];

export const formacion = {
  centro: "IES San Vicente",
  periodo: "2021–2023",
};
