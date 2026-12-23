export function etiquetaAtajo(plataforma: string, tactil: boolean, irA = "Ir a…"): string {
  if (tactil) return irA;
  return /mac/i.test(plataforma) ? "⌘K" : "Ctrl K";
}
