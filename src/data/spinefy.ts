export const spinefy = {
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
} as const;
