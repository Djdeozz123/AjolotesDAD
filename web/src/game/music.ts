// Música por contexto con WebAudio, ligera para gama baja (A10):
// un solo AudioContext, un temporizador de 120 ms que agenda notas
// con anticipación y como máximo 3 osciladores cortos por paso.
// Cada contexto tiene su melodía, tempo y timbre propios y EVOLUCIONA
// por secciones: el orden de frases sigue una forma (A B A C B D…),
// la armonía rota y se sustituye, el registro sube/baja, y la
// densidad (arpegio, bajo, rellenos) cambia cada ciclo. Nada de un
// loop corto repetido. Respeta el ajuste de sonido del juego.
export type MusicContext = "pueblo-dia" | "pueblo-noche" | "interior" | "duelo" | "tienda" | "ciudad-dia" | "ciudad-noche";

type Note = number | null; // MIDI o silencio
interface Track {
  bpm: number;
  wave: OscillatorType;
  bassWave: OscillatorType;
  volume: number;
  chords: number[][]; // un acorde por compás (raíz + tonos)
  phrases: Note[][]; // 4 frases de 32 corcheas (4 compases)
  bassSteps: number[]; // pasos del compás con bajo
  arp: boolean; // arpegio suave en contratiempos
}

const TRACKS: Record<MusicContext, Track> = {
  // Pueblo de día: alegre, pentatónica de Do, como caminar por la plaza.
  "pueblo-dia": {
    bpm: 112, wave: "triangle", bassWave: "sine", volume: 0.16, arp: true, bassSteps: [0, 4, 6],
    chords: [[48, 60, 64, 67], [41, 53, 57, 60], [43, 55, 59, 62], [48, 60, 64, 67]],
    phrases: [
      [76, null, 79, null, 81, 79, 76, 74, 72, null, 74, 76, 79, null, null, null, 81, null, 79, 76, 74, 76, 79, null, 76, null, null, null, 74, null, null, null],
      [79, null, 76, null, 74, null, 72, 74, 76, null, null, null, 79, null, 81, null, 84, null, 81, 79, 76, null, 74, 76, 72, null, null, null, null, null, null, null],
      [72, 74, 76, null, 79, null, 76, null, 81, null, 79, 76, 74, null, 72, null, 74, null, 76, 79, 81, null, 79, 76, 74, null, 72, null, null, null, null],
      [81, null, null, 79, 76, null, 79, null, 74, null, 76, null, 72, null, null, null, 76, null, 79, null, 84, 81, 79, 76, 79, null, 76, null, 74, null, 72, null],
    ],
  },
  // Pueblo de noche: lenta, menor, espaciada, con arpegio de luna.
  "pueblo-noche": {
    bpm: 72, wave: "sine", bassWave: "sine", volume: 0.15, arp: true, bassSteps: [0, 4],
    chords: [[45, 57, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [45, 57, 60, 64]],
    phrases: [
      [69, null, null, 72, null, null, 76, null, 74, null, null, null, 72, null, null, null, 69, null, null, 67, null, null, 64, null, 69, null, null, null, null, null, null],
      [76, null, null, null, 74, null, 72, null, 69, null, null, 72, null, null, null, null, 67, null, null, 69, null, null, 64, null, 65, null, null, null, null, null, null],
      [69, null, 72, null, 76, null, null, 74, 72, null, null, null, 69, null, null, null, 74, null, null, 72, null, null, 69, null, 67, null, null, null, null, null, null, null],
      [72, null, null, null, 69, null, null, null, 65, null, 67, null, 69, null, null, null, 64, null, null, 67, null, null, 69, null, 72, null, null, 69, null, null, null],
    ],
  },
  // Interior (casa, centro, ajolotario): cálida y tranquila en Fa.
  interior: {
    bpm: 92, wave: "triangle", bassWave: "sine", volume: 0.14, arp: false, bassSteps: [0, 4],
    chords: [[41, 53, 57, 60], [46, 58, 62, 65], [48, 60, 64, 67], [41, 53, 57, 60]],
    phrases: [
      [65, null, 69, null, 72, null, 69, null, 70, null, 69, 65, 62, null, null, null, 67, null, 69, null, 72, null, 69, 65, 65, null, null, null, null, null, null, null],
      [72, null, null, 70, 69, null, 65, null, 62, null, 65, null, 69, null, null, null, 70, null, 72, null, 74, null, 72, 70, 69, null, null, null, null, null, null, null],
      [69, null, 65, null, 62, null, 65, null, 67, null, 69, null, 72, null, 69, null, 65, null, null, null, 62, null, 60, null, 65, null, null, null, null, null, null, null],
      [65, null, null, null, 69, null, 72, null, 70, null, null, 69, 67, null, 65, null, 62, null, 65, null, 69, null, null, 67, 65, null, null, null, null, null, null],
    ],
  },
  // Duelo: tensa y con pulso, menor de Re, bajo en cada corchea fuerte.
  duelo: {
    bpm: 132, wave: "square", bassWave: "triangle", volume: 0.1, arp: false, bassSteps: [0, 2, 4, 6],
    chords: [[38, 50, 53, 57], [38, 50, 53, 57], [41, 53, 57, 60], [43, 55, 59, 62]],
    phrases: [
      [62, null, 62, 65, null, 62, 69, null, 65, null, 62, null, 60, 62, null, null, 62, null, 62, 65, null, 69, 72, null, 70, 69, 65, null, 62, null, null, null],
      [69, null, null, 65, 62, null, 65, null, 70, null, 69, 65, 62, null, null, null, 65, null, 69, null, 72, null, 70, 69, 65, null, 62, null, 60, null, 62, null],
      [62, 62, null, 62, 65, null, 69, null, 72, null, 70, 69, 65, null, 69, null, 62, 62, null, 62, 65, null, 60, null, 58, null, 60, 62, null, null, null, null],
      [74, null, 72, 70, 69, null, 65, null, 69, null, null, 65, 62, null, null, null, 65, null, 69, null, 72, null, 74, null, 72, 70, 69, 65, 62, null, null, null],
    ],
  },
  // Tienda y menú: saltarina en Sol, como vitrina de sobres.
  tienda: {
    bpm: 104, wave: "sine", bassWave: "triangle", volume: 0.16, arp: true, bassSteps: [0, 3, 4, 6],
    chords: [[43, 55, 59, 62], [48, 60, 64, 67], [45, 57, 60, 64], [50, 62, 66, 69]],
    phrases: [
      [67, null, 71, null, 74, null, 71, null, 72, null, 76, null, 72, null, null, null, 69, null, 72, null, 76, null, 72, 69, 74, null, 71, null, 67, null, null, null],
      [74, null, null, 71, 67, null, 71, null, 76, null, 72, null, 69, null, null, null, 72, null, 74, null, 79, null, 76, 74, 71, null, 67, null, null, null, null, null],
      [67, 71, null, 74, null, 71, null, 67, 72, null, 76, null, 79, null, 76, null, 69, null, 72, null, 76, null, 74, 71, 67, null, null, null, null, null, null, null],
      [79, null, 76, null, 74, null, 71, null, 72, null, 76, null, 74, null, null, null, 71, null, 74, null, 79, null, 76, 74, 71, null, 67, null, 71, null, 67, null],
    ],
  },
  // Ciudad de día: más movida, con bajo caminando como tráfico alegre.
  "ciudad-dia": {
    bpm: 124, wave: "triangle", bassWave: "triangle", volume: 0.15, arp: true, bassSteps: [0, 2, 4, 6],
    chords: [[43, 55, 59, 62], [45, 57, 60, 64], [41, 53, 57, 60], [50, 62, 66, 69]],
    phrases: [
      [74, null, 79, null, 76, 74, 71, null, 72, null, 76, null, 79, null, null, null, 81, null, 79, 76, 74, null, 71, 74, 76, null, null, null, 74, null, null, null],
      [79, 76, null, 74, 71, null, 74, null, 76, null, 79, null, 81, 79, 76, null, 74, null, 71, null, 72, 74, 76, null, 74, null, null, null, 71, null, null, null],
      [71, 74, 76, null, 79, null, 81, null, 79, 76, 74, null, 76, null, null, null, 74, null, 79, null, 76, null, 71, null, 72, null, 74, 76, 74, null, null, null],
      [81, null, 79, 76, 79, null, 74, null, 76, null, 71, null, 74, null, null, null, 79, null, 84, null, 81, 79, 76, 74, 76, null, 74, null, 71, null, null, null],
    ],
  },
  // Ciudad de noche: neón y farolas, menor con pulso suave.
  "ciudad-noche": {
    bpm: 96, wave: "sine", bassWave: "triangle", volume: 0.14, arp: true, bassSteps: [0, 3, 4, 6],
    chords: [[40, 52, 55, 59], [38, 50, 53, 57], [41, 53, 57, 60], [43, 55, 59, 62]],
    phrases: [
      [76, null, null, 74, 71, null, 74, null, 76, null, null, null, 79, null, 76, null, 74, null, 71, null, 67, null, 71, null, 74, null, null, null, null, null, null, null],
      [71, null, 74, null, 76, null, null, 79, 76, null, 74, null, 71, null, null, null, 67, null, 71, null, 74, null, 71, null, 64, null, null, null, 67, null, null, null],
      [76, 74, null, 71, null, 74, null, 76, 79, null, 76, null, 74, null, 71, null, 74, null, null, 71, 67, null, 71, null, 74, null, 76, null, null, null, null, null],
      [79, null, null, 76, 74, null, 71, null, 74, null, 76, null, null, null, 71, null, 67, null, 64, null, 67, null, 71, null, 74, null, 71, null, null, null, null, null],
    ],
  },
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let current: MusicContext | null = null;
let enabled = false;
let step = 0; // corchea global dentro de la frase
let phraseIdx = 0;
let cycle = 0;
let nextTime = 0;

function ensureCtx(): AudioContext | null {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 2600;
      master.connect(filter);
      filter.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(midi: number, at: number, dur: number, wave: OscillatorType, vol: number) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

// Forma por secciones: qué frase toca en cada ciclo de 4 compases.
const SECTION_FORM = [0, 1, 0, 2, 1, 3, 2, 1, 0, 3, 2, 3];
// Registro melódico por sección (semitonos): sube en el clímax y baja al volver.
const SECTION_REGISTER = [0, 0, 12, 0, 0, 12, 0, -0, 0, 12, 0, 0];

function scheduleStep() {
  if (!ctx || !current) return;
  const track = TRACKS[current];
  const stepDur = 60 / track.bpm / 2;
  while (nextTime < ctx.currentTime + 0.28) {
    const section = cycle % SECTION_FORM.length;
    phraseIdx = SECTION_FORM[section] as number;
    const bar = Math.floor(step / 8) % 4;
    const inBar = step % 8;
    // Armonía evolutiva: la progresión rota según la sección y, en
    // secciones tardías, el último compás se sustituye por el acorde
    // vecino (tensión antes de volver a la frase principal).
    let chordIdx = (bar + phraseIdx + (section >= 6 ? 1 : 0)) % 4;
    if (section >= 4 && bar === 3) chordIdx = (chordIdx + 2) % 4;
    const chord = track.chords[chordIdx] as number[];
    const phrase = track.phrases[phraseIdx % track.phrases.length] as Note[];
    const note = phrase[step % 32] ?? null;
    const register = SECTION_REGISTER[section] as number;
    if (note !== null) {
      // Variación melódica: cierre de frase a la octava en ciclos
      // alternos y adorno de paso en secciones de clímax.
      const lift = cycle % 2 === 1 && step % 32 >= 28 ? 12 : 0;
      tone(note + register + lift, nextTime, stepDur * 1.7, track.wave, 0.5);
      if (section >= 5 && step % 32 === 30) {
        tone(note + register + 7, nextTime + stepDur / 2, stepDur * 0.9, track.wave, 0.28);
      }
    }
    // Bajo: patrón base; en secciones avanzadas entra también en el
    // contratiempo final, empujando hacia la siguiente frase.
    const bassHit = track.bassSteps.includes(inBar) || (section >= 4 && inBar === 7);
    if (bassHit) {
      const root = (chord[0] as number) + (inBar === 6 ? 7 : inBar === 7 ? 10 : 0);
      tone(root, nextTime, stepDur * 1.8, track.bassWave, 0.42);
    }
    // Arpegio: aparece y desaparece por secciones (densidad cambiante);
    // en duelo/interior entra solo en el clímax como relleno armónico.
    const arpOn = track.arp ? section % 3 !== 2 : section >= 5 && section % 2 === 1;
    if (arpOn && inBar % 2 === 1) {
      const toneIdx = 1 + ((step >> 1) % 3);
      tone((chord[toneIdx] as number) + 12, nextTime, stepDur * 1.2, "sine", 0.12);
    }
    // Relleno de fin de sección: tres notas del acorde subiendo.
    if (section % 4 === 3 && step % 32 >= 29) {
      const idx = 1 + (step % 32 - 29);
      tone((chord[idx] as number) + 12 + register, nextTime, stepDur * 1.1, "triangle", 0.2);
    }
    step += 1;
    if (step >= 32) {
      step = 0;
      cycle += 1;
    }
    nextTime += stepDur;
  }
}

function startScheduler() {
  if (!ctx || timer !== null) return;
  nextTime = ctx.currentTime + 0.08;
  timer = setInterval(scheduleStep, 120);
  scheduleStep();
}

function stopScheduler() {
  if (timer !== null) { clearInterval(timer); timer = null; }
}

/** Llamar tras un gesto del usuario para desbloquear el audio. */
export function unlockMusic() {
  if (enabled && current) {
    ensureCtx();
    startScheduler();
  }
}

/**
 * Cambia el contexto musical (o apaga con null / enabled=false).
 * Si ya suena ese contexto, no hace nada: se puede llamar seguido.
 */
export function setMusic(next: MusicContext | null, on: boolean) {
  const changed = next !== current || on !== enabled;
  current = next;
  enabled = on;
  if (!on || !next) {
    if (ctx && master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    stopScheduler();
    return;
  }
  const ac = ensureCtx();
  if (!ac || !master) return;
  if (changed) {
    // Reinicia la frase del nuevo contexto con una entrada suave.
    step = 0;
    phraseIdx = 0;
    cycle = 0;
    nextTime = ac.currentTime + 0.08;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(TRACKS[next].volume, ac.currentTime, 0.25);
  }
  startScheduler();
}

// Ahorro de batería: en segundo plano se pausa el reloj de audio.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else if (enabled && current) { void ctx.resume(); nextTime = ctx.currentTime + 0.08; }
  });
}
