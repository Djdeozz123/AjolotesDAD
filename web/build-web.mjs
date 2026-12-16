// Regenera app/src/main/assets/game/index.html: un solo archivo con el
// JS y el CSS del juego incrustados, para que el WebView lo abra desde
// assets sin red, sin servidor y sin depender de rutas file://.
//
// Uso (solo si cambias web/src):  cd web && bun install && bun run build
import tailwindPlugin from "bun-plugin-tailwind";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "app", "src", "main", "assets", "game");

const result = await Bun.build({
  entrypoints: [join(here, "src", "main.tsx")],
  target: "browser",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [tailwindPlugin],
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

let js = "";
let css = "";
for (const output of result.outputs) {
  const text = await output.text();
  if (output.path.endsWith(".css")) css += text;
  else js += text;
}
if (!js || !css) {
  console.error("Bundle incompleto: falta JS o CSS");
  process.exit(1);
}
// Un "</script>" dentro de una cadena rompería el HTML incrustado.
js = js.replaceAll("</script", "<\\/script");

const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no" />
    <meta name="color-scheme" content="light dark" />
    <title>Ajolotes de Deozz y Danthe</title>
    <style>${css}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${js}</script>
  </body>
</html>
`;

await mkdir(outDir, { recursive: true });
await Bun.write(join(outDir, "index.html"), html);
console.log(`OK assets/game/index.html (${(html.length / 1024).toFixed(0)} KB, JS ${(js.length / 1024).toFixed(0)} KB, CSS ${(css.length / 1024).toFixed(0)} KB)`);
