// Guardado LOCAL para el APK (offline, sin servidor).
//
// Misma interfaz que usaba el Space (loadSave / saveGame / resetSave),
// pero la partida vive en el teléfono:
//  1) Puente nativo `window.AjoloteSave` (MainActivity.java), que guarda
//     en SharedPreferences privadas de la app. Sobrevive a cerrar el
//     juego, reiniciar el teléfono y actualizar el APK (mismo paquete).
//  2) Si el puente no existe (p. ej. abrir el HTML en un navegador),
//     cae a localStorage del WebView/navegador.
//
// Nada de esto hace llamadas de red: el APK no lleva permiso INTERNET.

interface NativeSaveBridge {
  /** JSON {"state": string, "updatedAt": string} o "" si no hay partida. */
  load(): string;
  /** Guarda y devuelve la fecha ISO del guardado, o "" si falló. */
  save(state: string): string;
  /** Borra la partida guardada. */
  reset(): void;
}

declare global {
  interface Window {
    AjoloteSave?: NativeSaveBridge;
  }
}

const STATE_KEY = "ajolotes-de-deozz-y-danthe:save-state";
const UPDATED_KEY = "ajolotes-de-deozz-y-danthe:save-updated-at";

function bridge(): NativeSaveBridge | null {
  try {
    return window.AjoloteSave ?? null;
  } catch {
    return null;
  }
}

export const api = {
  async loadSave(_args: Record<string, never>): Promise<{ state: string | null; updatedAt: string | null }> {
    const native = bridge();
    if (native) {
      const raw = native.load();
      if (!raw) return { state: null, updatedAt: null };
      const parsed = JSON.parse(raw) as { state?: unknown; updatedAt?: unknown };
      return {
        state: typeof parsed.state === "string" && parsed.state ? parsed.state : null,
        updatedAt: typeof parsed.updatedAt === "string" && parsed.updatedAt ? parsed.updatedAt : null,
      };
    }
    const state = window.localStorage.getItem(STATE_KEY);
    return { state: state || null, updatedAt: window.localStorage.getItem(UPDATED_KEY) };
  },

  async saveGame(args: { state: string }): Promise<{ ok: true; updatedAt: string }> {
    // Igual que el servidor: validar que sea JSON antes de persistir,
    // para que una escritura corrupta no arruine la partida.
    JSON.parse(args.state);
    const native = bridge();
    if (native) {
      const updatedAt = native.save(args.state);
      if (!updatedAt) throw new Error("No se pudo guardar en este teléfono");
      return { ok: true, updatedAt };
    }
    const updatedAt = new Date().toISOString();
    window.localStorage.setItem(STATE_KEY, args.state);
    window.localStorage.setItem(UPDATED_KEY, updatedAt);
    return { ok: true, updatedAt };
  },

  async resetSave(_args: Record<string, never>): Promise<{ ok: true }> {
    const native = bridge();
    if (native) {
      native.reset();
    } else {
      window.localStorage.removeItem(STATE_KEY);
      window.localStorage.removeItem(UPDATED_KEY);
    }
    return { ok: true };
  },
};
