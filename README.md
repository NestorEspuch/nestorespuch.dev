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

El CV va en una carpeta por idioma: `public/cv/es/` para el español y `public/cv/en/` para el inglés. Deja el PDF dentro, con el nombre que quieras, y vuelve a desplegar. Pon solo uno por carpeta: si hay varios, la web usa el primero por orden alfabético. La descarga siempre se llama `CV-Nestor-Espuch.pdf`. Si la carpeta de un idioma no tiene ningún `.pdf`, la web en ese idioma no muestra el botón de CV.

El PDF se sube al repositorio: el despliegue compila desde git, así que un CV que no esté en git no llega a la web. Como el repositorio es público, sube una versión sin teléfono ni dirección.

## Estructura

- `src/data/`: el contenido (textos, experiencia, proyectos). Casi todo se edita aquí.
- `src/components/`: una pieza por sección de la página.
- `src/scripts/`: el JavaScript del navegador (fondo, paleta de comandos, revelado de texto). El efecto del nombre tiene su shader y su dibujado del texto en `src/scripts/arena/`.
- `src/lib/`: funciones puras con sus pruebas en `tests/unit/`, y las ayudas comunes del navegador (`webgl.ts`, `tactil.ts`).
- `tests/e2e/`: pruebas de extremo a extremo.
- `public/`: iconos, fuente y archivos estáticos.

## Licencias

- El código se publica bajo licencia MIT (ver `LICENSE`).
- Los textos, el logo, la marca «ne;» y la imagen `og.png` son de Néstor Espuch, todos los derechos reservados.
- La fuente Space Grotesk va bajo SIL Open Font License 1.1 (ver `public/fonts/OFL.txt`).
