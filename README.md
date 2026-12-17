# Ajolotes de Deozz y Danthe — APK Android

Juego de cartas por turnos con ajolotes mexicanos, protagonizado por
Deozz y Danthe en un pueblo explorable y Ciudad Ajolotepec (v1.2), con viaje en camión/metro, tiendas mexicanas, liga urbana y más historia. Esta es la versión **APK
instalable y 100% offline** del juego: no necesita internet ni cuenta,
y la partida se guarda en el propio teléfono.

Pensado para gama baja (probado en diseño para Galaxy A10):
Android 8.0+ (`minSdk 26`), horizontal, pantalla completa sin bordes.

## Cómo obtener el APK (GitHub Actions)

1. Sube este proyecto a un repositorio de GitHub.
2. Si el workflow no subió con el resto (la integración de Muse no
   puede escribir en `.github/workflows/`), créalo a mano en GitHub:
   **Add file → Create new file**, ruta
   `.github/workflows/build-apk.yml`, y pega el contenido del archivo
   que ya viene en este proyecto.
3. Ve a la pestaña **Actions** → **Build APK** → espera a que termine
   en verde (también corre solo con cada push).
4. Entra a la corrida terminada y descarga el artefacto
   **Ajolotes-APK**; dentro viene `app-debug.apk`.
5. Pasa el APK al teléfono e instálalo (Android pedirá permitir
   instalar desde esa app la primera vez). Mándaselo a Danthe igual:
   es el mismo archivo, cada quien con su partida en su teléfono.

Versiones fijadas (las mismas que MkMusic, ya probadas):
Gradle 8.7, Android Gradle Plugin 8.5.2, JDK 17, `compileSdk/targetSdk 34`.
La app es Java simple sin dependencias: solo el WebView del sistema.

## Cómo funciona por dentro

- `app/src/main/assets/game/index.html` — **todo el juego en un solo
  archivo** (JS + CSS incrustados, ~494 KB). Se abre desde assets, sin
  red: el APK **no declara permiso INTERNET**.
- `app/src/main/java/com/djdeozz/ajolotes/MainActivity.java` — WebView
  en pantalla completa horizontal (inmersivo, sin barra de título ni
  bordes), pantalla encendida mientras juegas, y el botón **Atrás**
  actúa como el botón **B** del juego (cancelar/cerrar); dos veces
  seguidas sale.
- **Guardado local** (`SaveBridge` en `MainActivity.java` +
  `web/src/api.ts`): misma interfaz que el Space
  (`loadSave`/`saveGame`/`resetSave`), pero la partida vive en
  SharedPreferences privadas de la app, con escritura síncrona
  (`commit()`). El guardado automático y el botón 💾 Guardar funcionan
  igual; al volver a entrar continúas tal cual. La partida se conserva
  al actualizar el APK y solo se borra si desinstalas la app o borras
  sus datos. El código de respaldo de Ajustes sigue sirviendo para
  pasar la partida a otro teléfono.
- Icono: logo pixel art (`design/icono-original.png`) con mipmaps y
  icono adaptable generados con escalado nearest-neighbor
  (`tools/generar-iconos.py`, requiere Pillow).

## Regenerar el juego empaquetado (solo si cambia el cliente)

El APK ya trae el juego hecho; esto es solo para actualizarlo:

```bash
cd web
bun install
bun run build   # reescribe app/src/main/assets/game/index.html
```

`web/src/` es el cliente del juego con dos cambios respecto al Space:
`api.ts` guarda en local (puente nativo → localStorage de respaldo) y
`onescreen.tsx` reemplaza el contenedor de pantalla del Space. Nada
del cliente llama a un servidor.

## Compilar en tu computadora (opcional)

Con JDK 17 y el SDK de Android instalados:

```bash
gradle assembleDebug
# APK en app/build/outputs/apk/debug/app-debug.apk
```

## Notas

- Es un APK **debug** (firmado con la llave de depuración), suficiente
  para instalarlo y compartirlo entre ustedes. Para Play Store haría
  falta firma release, que no es el objetivo.
- `applicationId`: `com.djdeozz.ajolotes`, versión 1.2 (versionCode 3).
  Para publicar una actualización encima sin perder la partida, sube
  el `versionCode` en `app/build.gradle` y no cambies el
  `applicationId`.
