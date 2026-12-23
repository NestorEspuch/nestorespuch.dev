export function etiquetaAtajo(plataforma: string, tactil: boolean): "⌘K" | "Ctrl K" | "Ir a…" {
  if (tactil) return "Ir a…";
  return /mac/i.test(plataforma) ? "⌘K" : "Ctrl K";
}
