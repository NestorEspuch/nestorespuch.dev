import { readdirSync } from "node:fs";
import { join } from "node:path";

import type { Idioma } from "../i18n/idioma";

export type { Idioma };

export function buscarCV(dirPublic: string, idioma: Idioma): string | null {
  try {
    const pdf = readdirSync(join(dirPublic, "cv", idioma), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.toLowerCase().endsWith(".pdf"))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }) || (a < b ? -1 : a > b ? 1 : 0))[0];
    return pdf ? `/cv/${idioma}/${encodeURIComponent(pdf)}` : null;
  } catch {
    return null;
  }
}

export const hayCV = (dirPublic: string, idioma: Idioma): boolean => buscarCV(dirPublic, idioma) !== null;

export const dirPublic = (): string => process.env.PORTFOLIO_PUBLIC_DIR || "public";
