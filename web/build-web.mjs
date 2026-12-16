// Regenera app/src/main/assets/game/index.html: un solo archivo con el
// JS y el CSS del juego incrustados, para que el WebView lo abra desde
// assets sin red, sin servidor y sin depender de rutas file://.
//
// Uso (solo si cambias web/src):  cd web && bun install && bun run build
import tailwindPlugin from "bun-plugin-tailwind";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transformSync } from "esbuild";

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
// ===== Compatibilidad WebView viejo (Galaxy A10 / Android 9) =====
// El WebView de fábrica de un A10 sin actualizar es de la era Chrome
// 66-72: no entiende optional chaining (?., ES2020), nullish (??),
// asignación lógica (??=), ni el CSS moderno de Tailwind 4 (@layer,
// color-mix, @property, dvh, translate/scale como propiedades). Con eso
// el script moría al parsear y la app se veía cerrada/en blanco.
// Bajamos el JS a Chrome 67 con esbuild y reescribimos el CSS a mano.
js = transformSync(js, { loader: "js", target: "chrome67", minify: true }).code;
js = js.replaceAll("</script", "<\\/script");

function bajarCss(css) {
  // Valores iniciales que Tailwind declara con @property (Chrome 85+):
  // se rescatan como variables :root para que var(--tw-*) no quede vacío.
  const defaults = [];
  css = css.replace(/@property\s+(--[\w-]+)\s*\{([^}]*)\}/g, (_m, name, body) => {
    const init = /initial-value:\s*([^;]+);?/.exec(body);
    if (init) defaults.push(name + ":" + init[1].trim());
    return "";
  });
  // Desenvolver @layer (Chrome 99+): el orden del archivo ya es
  // theme -> base -> components -> utilities, así que basta quitar la
  // envoltura conservando el contenido en su sitio.
  let out = "";
  for (let i = 0; i < css.length;) {
    const at = css.indexOf("@layer", i);
    if (at === -1) { out += css.slice(i); break; }
    out += css.slice(i, at);
    const brace = css.indexOf("{", at);
    const semi = css.indexOf(";", at);
    if (semi !== -1 && (brace === -1 || semi < brace)) { i = semi + 1; continue; }
    let depth = 0, j = brace;
    for (; j < css.length; j++) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}" && --depth === 0) break;
    }
    out += bajarCss(css.slice(brace + 1, j));
    i = j + 1;
  }
  css = out;
  // color-mix con negro/blanco y transparencia = rgba de toda la vida.
  css = css.replace(/color-mix\(in oklab,var\(--color-(black|white)\)\s*(\d+(?:\.\d+)?)%,transparent\)/g,
    (_m, c, pct) => "rgba(" + (c === "black" ? "0,0,0" : "255,255,255") + "," + (Number(pct) / 100) + ")");
  css = css.replace(/color-mix\(in oklab,currentcolor\s*(\d+(?:\.\d+)?)%,transparent\)/g,
    (_m, pct) => "rgba(128,128,128," + (Number(pct) / 100) + ")");
  // Unidades y atajos que el WebView viejo no conoce.
  css = css.replace(/(\d+(?:\.\d+)?)dvh/g, "$1vh").replace(/(\d+(?:\.\d+)?)svh/g, "$1vh");
  css = css.replace(/(?<![-\w])inset:([^;}]+)/g, "top:$1;right:$1;bottom:$1;left:$1");
  css = css.replace(/translate:var\(--tw-translate-x\)\s*var\(--tw-translate-y\)/g,
    "transform:translate(var(--tw-translate-x,0),var(--tw-translate-y,0))");
  css = css.replace(/scale:var\(--tw-scale-x\)\s*var\(--tw-scale-y\)/g,
    "transform:scale(var(--tw-scale-x,1),var(--tw-scale-y,1))");
  css = css.replace(/(?<![-\w])scale:(\.?\d+(?:\.\d+)?)(?=[;}])/g, "transform:scale($1)");
  if (defaults.length) css = ":root{" + defaults.join(";") + "}" + css;
  return css;
}
css = bajarCss(css);

// Polyfills ES5 + aviso visible de error: si algo truena en un WebView
// viejo, el juego muestra el mensaje en pantalla en vez de cerrarse
// sin decir nada (y Luis nos puede mandar captura del error exacto).
const compat = `<script>
(function(){
  var w=window;
  if(!w.globalThis)w.globalThis=w;
  if(!w.queueMicrotask)w.queueMicrotask=function(f){Promise.resolve().then(f);};
  if(!Object.fromEntries)Object.fromEntries=function(e){var o={};for(var i=0;i<e.length;i++)o[e[i][0]]=e[i][1];return o;};
  if(!Object.hasOwn)Object.hasOwn=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;var r=[];(function f(a,n){for(var i=0;i<a.length;i++){var v=a[i];if(Array.isArray(v)&&n>0)f(v,n-1);else r.push(v);}})(this,d);return r;};
  if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f,t){return this.map(f,t).flat(1);};
  if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return this.split(a).join(b);};
  if(!Promise.allSettled)Promise.allSettled=function(ps){return Promise.all(ps.map(function(p){return Promise.resolve(p).then(function(v){return{status:"fulfilled",value:v};},function(r){return{status:"rejected",reason:r};});}));};
  if(!w.structuredClone)w.structuredClone=function(v){return v===undefined?v:JSON.parse(JSON.stringify(v));};
  if(!w.AudioContext&&w.webkitAudioContext)w.AudioContext=w.webkitAudioContext;
  if(!w.ResizeObserver){w.ResizeObserver=function(cb){this.cb=cb;};w.ResizeObserver.prototype.observe=function(){var s=this;s.cb();w.addEventListener("resize",function(){s.cb();});};w.ResizeObserver.prototype.unobserve=function(){};w.ResizeObserver.prototype.disconnect=function(){};}
  function aviso(msg){
    try{
      var d=document.getElementById("ajolote-error");
      if(!d){d=document.createElement("div");d.id="ajolote-error";
        d.style.cssText="position:fixed;left:8px;right:8px;top:8px;z-index:99999;background:#7f1d1d;color:#fff;padding:10px 12px;border-radius:10px;font:14px sans-serif;white-space:pre-wrap";
        d.onclick=function(){d.style.display="none";};
        (document.body||document.documentElement).appendChild(d);}
      d.textContent="Algo falló al cargar el juego:\\n"+msg+"\\n(Toca para cerrar este aviso. Mándale captura a Muse.)";
      d.style.display="block";
    }catch(e){}
  }
  w.addEventListener("error",function(e){aviso((e.message||"error")+(e.filename?"\\n"+e.filename+":"+(e.lineno||""):""));});
  w.addEventListener("unhandledrejection",function(e){var r=e.reason;aviso(r&&r.message?r.message:String(r));});
})();
</script>`;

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
    ${compat}
    <script>${js}</script>
  </body>
</html>
`;

await mkdir(outDir, { recursive: true });
await Bun.write(join(outDir, "index.html"), html);
console.log(`OK assets/game/index.html (${(html.length / 1024).toFixed(0)} KB, JS ${(js.length / 1024).toFixed(0)} KB, CSS ${(css.length / 1024).toFixed(0)} KB)`);
