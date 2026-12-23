import { readdirSync } from "node:fs";

export function hayCV(dirPublic: string): boolean {
  try {
    return readdirSync(dirPublic).includes("cv.pdf");
  } catch {
    return false;
  }
}

export const dirPublic = (): string => process.env.PORTFOLIO_PUBLIC_DIR || "public";
