# nestorespuch.dev

Portfolio de Néstor Espuch, desarrollador Angular + Spring Boot. Se publica en [nestorespuch.dev](https://nestorespuch.dev).

## Stack

- Astro, en modo estático (sin servidor)
- TypeScript
- Fondo en WebGL propio, sin librerías
- Vitest para las pruebas unitarias
- Playwright para las pruebas de extremo a extremo
- Tipografía Space Grotesk variable, autoalojada

## Comandos

```sh
npm install
npm run dev        # servidor de desarrollo
npm run build      # genera dist/
npm run preview    # sirve dist/
npm test           # pruebas unitarias
npm run test:e2e   # pruebas de extremo a extremo (compila y levanta sus propios servidores)
```

## Actualizar el CV

Copia el PDF a `public/cv.pdf` (nombre exacto, en minúsculas) y vuelve a desplegar. Mientras ese archivo no exista, la web no muestra ningún botón de CV.

Como este repositorio es público, sube una versión del CV sin teléfono ni dirección.

## Estructura

- `src/data/`: el contenido (textos, experiencia, proyectos). Casi todo se edita aquí.
- `src/components/`: una pieza por sección de la página.
- `src/scripts/`: el JavaScript del navegador (fondo, paleta de comandos, revelado de texto).
- `src/lib/`: funciones puras con sus pruebas en `tests/unit/`.
- `tests/e2e/`: pruebas de extremo a extremo.
- `public/`: iconos, fuente y archivos estáticos.

## Licencias

- El código se publica bajo licencia MIT (ver `LICENSE`).
- Los textos, el logo, la marca «ne;» y la imagen `og.png` son de Néstor Espuch, todos los derechos reservados.
- La fuente Space Grotesk va bajo SIL Open Font License 1.1 (ver `public/fonts/OFL.txt`).
