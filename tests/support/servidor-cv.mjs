import { cpSync, copyFileSync, rmSync, mkdirSync, existsSync, statSync, createReadStream } from "node:fs";
import { spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const tipos = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".pdf": "application/pdf", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };

function construir(publico, salida, conCV) {
  rmSync(publico, { recursive: true, force: true });
  cpSync("public", publico, { recursive: true });
  rmSync(join(publico, "cv"), { recursive: true, force: true });
  mkdirSync(join(publico, "cv", "es"), { recursive: true });
  mkdirSync(join(publico, "cv", "en"), { recursive: true });
  if (conCV) copyFileSync("tests/fixtures/cv.pdf", join(publico, "cv", "es", "Mi CV 2026.pdf"));
  const env = { ...process.env, AI_AGENT: "", CLAUDECODE: "", PORTFOLIO_PUBLIC_DIR: publico };
  const build = spawnSync("npx", ["astro", "build", "--outDir", salida], { stdio: "inherit", env });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

function servir(salida, puerto) {
  createServer((req, res) => {
    let ruta;
    try {
      ruta = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    } catch {
      res.writeHead(400).end("Petición no válida");
      return;
    }
    if (ruta.endsWith("/")) ruta += "index.html";
    const archivo = join(salida, ruta);
    if (!archivo.startsWith(salida) || !existsSync(archivo) || statSync(archivo).isDirectory()) {
      res.writeHead(404).end("No encontrado");
      return;
    }
    res.writeHead(200, { "content-type": tipos[extname(archivo)] ?? "application/octet-stream" });
    createReadStream(archivo).pipe(res);
  }).listen(puerto, "127.0.0.1");
}

construir("dist-sin-cv-public", "dist-sin-cv", false);
construir("dist-cv-public", "dist-cv", true);
servir("dist-sin-cv", Number(process.env.PUERTO_SIN_CV || 4325));
servir("dist-cv", Number(process.env.PUERTO_CV || 4323));
