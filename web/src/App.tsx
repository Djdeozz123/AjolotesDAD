import { useCallback, useEffect, useRef, useState } from "react";
import { OneScreen } from "./onescreen";
import { api } from "./api";
import {
BIKE_PRICE, CARD_MAP, CARDS, CITY_RIVAL_IDS, COST_BASIC, ENERGY_MAX, ENERGY_PER_TURN, GHOST_ID,
ENERGY_START, METRO_ID, MISSIONS, NAHUAL_ID, PACK_PRICE, POWER_NAME, RARITIES, RARITY_COLOR, RARITY_LABEL, RARITY_PLURAL,
FUSION_UNLOCK, RIVALS, SECRET_CARD_IDS, SELL_PRICE, STARTER_IDS, STORE_ITEMS, STORY_MILESTONES, cardStats, effectiveness, evolveCost, newSave, openPack, powerDamage, rivalTeam, specialDamage, storyProgress, upgradeCost,
type CardDef, type Leader, type Rarity, type Rival, type SaveState,
} from "./game/data";
import { AjoloteArt, CardView, PersonPortrait } from "./game/art";
import { ALL_BUILDINGS, BUILDINGS, BUS_STOPS, DEOZZ_LOOK, DANTHE_LOOK, INTERIORS, buildingHomeMap, collides, doorOf, drawScene, isOutdoor, lookForName, outdoorBuildings, phaseOf, type Facing } from "./game/world";
import { setMusic, unlockMusic, type MusicContext } from "./game/music";

interface Line { who: string; text: string }
interface Choice { label: string; fn: () => void }
interface Dialogue { lines: Line[]; choices?: Choice[]; onDone?: () => void }
interface BattleConfig {
  name: string; title: string; teamIds: string[]; enemyLevel: number; coins: number;
  pack: Rarity | null; kind: "rival" | "vecino" | "ladron" | "retador"; rivalId?: string;
  winLine: string; loseLine: string; canFlee: boolean;
  strength: number; difficulty: string; heals: boolean; enemyEvo: number;
  scene?: BattleScene;
}
interface PackReveal { label: string; cards: string[]; newFlags: boolean[] }
type MenuTab = "coleccion" | "tienda" | "misiones" | "ajustes";
function formatSavedAt(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit", second: "2-digit" });
}

// Vecinos del pueblo: NO todos son duelistas. La mayoría platica y da
// consejos; solo Beto Jr. e Iván aceptan duelos amistosos.
interface Vecino {
  id: string; name: string; color: string; hat: string; x: number; y: number;
  duelista: boolean; line: string; consejos: string[];
  strength?: number; difficulty?: string; teamTier?: number;
  map?: string; // sin map = pueblo; "ciudad" = Ciudad Ajolotepec
}
const VECINOS: Vecino[] = [
  { id: "v1", name: "Vecina Carmen", color: "#ff8fb3", hat: "#ffd23f", x: 14, y: 16, duelista: false,
    line: "Ay, muchachos, yo no duelo, pero consejos sí doy, jaja.",
    consejos: [
      "Consejo: la vida NO se regenera sola. Solo vuelve con ítems de curación, o si ese ajolote específico trae poder de curar en su carta (cuesta energía y es 1 vez por duelo).",
      "Consejo: fíjate en la energía de cada carta. Hay ajolotes con poderes baratos de 1⚡ y otros con especiales carísimos de 7⚡ que pegan durísimo.",
      "Consejo: Lupita y Beto son los rivales fáciles para empezar. Gánenles, junten monedas y compren su primer sobre con Don Paco.",
    ] },
  { id: "v2", name: "Vecino Beto Jr.", color: "#3ecf6f", hat: "#2b6cff", x: 24, y: 21, duelista: true,
    line: "¡Yo sí duelo con quien sea! Bueno… casi. Soy de los fáciles, para practicar.",
    consejos: ["Consejo: el golpe básico no cuesta energía. Úsalo mientras cargas para el especial."],
    strength: 0.7, difficulty: "Fácil", teamTier: 0 },
  { id: "v3", name: "Vecina Flor", color: "#b45cff", hat: "#ff6b9d", x: 9, y: 24, duelista: false,
    line: "Mis ajolotes son de colección, no de pelea. Pero les cuento lo que sé.",
    consejos: [
      "Consejo: la ventaja de tipo manda. Agua vence a Fuego, Fuego a Planta y Planta a Agua: ese daño se multiplica por 1.5.",
      "Consejo: cada sobre trae ajolotes de su rareza. El común trae comunes distintos al azar; si buscan algo raro, ahorren para el sobre raro.",
      "Consejo: las cartas repetidas no se tiran: véndanlas o úsenlas para mejorar a su ajolote favorito.",
    ] },
  { id: "v4", name: "Vecino Ramón", color: "#fb8500", hat: "#37474f", x: 28, y: 15, duelista: false,
    line: "En mis tiempos duelábamos en la banqueta, jaja. Ya me retiré, pero la experiencia queda.",
    consejos: [
      "Consejo de viejo: defenderse no es cobardía. Recibes mitad de daño y cargas +2⚡ para el siguiente turno.",
      "Consejo: no gasten el especial nomás porque sí. Si el rival casi cae, un básico gratis y guardan la energía.",
      "Consejo: contra la campeona Ximena no vayan con equipo de papel. Primero derroten a 4 rivales y mejoren cartas.",
    ] },
  { id: "v5", name: "Vecina Sol", color: "#ffd23f", hat: "#e63946", x: 18, y: 27, duelista: false,
    line: "¿Ya fueron con Don Paco? Él sabe de sobres. Yo de duelos, nada, jaja.",
    consejos: [
      "Consejo: en la tienda, el sobre común cuesta 60 monedas. Con dos victorias contra Lupita o Beto ya les alcanza.",
      "Consejo: si un duelo se les hace eterno, revisen el tipo: pegar con desventaja hace solo ×0.75 de daño. Cambien de ajolote y se acorta.",
      "Consejo: las trampas se ponen antes de que ataquen. La de salsa quema al que te pegue, jaja.",
    ] },
  { id: "v6", name: "Vecino Iván", color: "#00b4a2", hat: "#472a85", x: 38, y: 10, duelista: true,
    line: "Del ajolotario salen los ajolotes más bonitos, neta. Y sí, yo sí duelo: nivel normal, sin miedo.",
    consejos: ["Consejo: los ajolotes de Sombra tienen especiales caros, pero su crítico pega como camión."],
    strength: 0.9, difficulty: "Normal", teamTier: 1 },
  { id: "v7", name: "Don Eusebio", color: "#7a9e43", hat: "#6b4a35", x: 11, y: 17.5, duelista: false,
    line: "Yo nomás vengo a la plaza a ver pasar el día, jóvenes. ¿Un consejo? Claro.",
    consejos: [
      "Consejo: cada ajolote tiene su propio costo de energía. Un Tierra puede especializar por 3⚡ y un Sombra por 7⚡. Revisen su carta antes de duelar.",
      "Consejo: la energía sube +2 por turno. Si su especial cuesta 6 o 7, planeen dos turnos de básicos o una defensa.",
      "Consejo: de noche sale el ladrón duelista. Si les gana se lleva el 15% de sus monedas, así que de noche, con cuidado.",
    ] },
  { id: "v8", name: "Maestra Alma", color: "#3fa7ff", hat: "#3fa7ff", x: 35, y: 19.5, duelista: false,
    line: "Soy maestra, no duelista. Pero la tabla de tipos me la sé de memoria.",
    consejos: [
      "Apunten: Eléctrico vence a Agua, Tierra vence a Eléctrico y a Fuego, Hielo vence a Planta y Tierra, y Luz y Sombra se vencen entre sí.",
      "Consejo: armen equipo con tipos distintos. Si los tres son del mismo tipo, un solo rival con ventaja les gana a todos.",
      "Consejo: mejorar una carta sube sus stats 9% por nivel. A veces eso acorta más el duelo que un sobre nuevo.",
    ] },
  { id: "v9", name: "Tito", color: "#ffd23f", hat: "#ffb020", x: 7, y: 27.5, duelista: false,
    line: "¡Yo todavía no duelo, estoy chiquito! Pero junto estampas de ajolotes.",
    consejos: [
      "Consejo: el agua de jamaica te da +4⚡ de golpe. Úsala cuando te falte poquito para el especial.",
      "Consejo: si tu ajolote cae, el pan de muerto lo revive con mitad de vida. Guárdalo para el final del duelo.",
      "Consejo: mi primo Beto Jr. sí duela y es facilito. Con él practican sin que les duela, jaja.",
    ] },
  { id: "v10", name: "Abuela Petra", color: "#7b4fd0", hat: "#b45cff", x: 25, y: 25.5, duelista: false,
    line: "Vengan, siéntense tantito. Yo no peleo, pero les enseño a cuidarse.",
    consejos: [
      "Consejo: ningún ajolote se cura solo, ni el del rival. Si recupera vida, es por un ítem o porque su carta dice que su especial cura: cuesta energía y solo 1 vez por duelo.",
      "Consejo: el elote cura 55 y quita la quemadura. Contra ajolotes de Fuego vale oro.",
      "Consejo: duerman en su casa para guardar y amanecer frescos. Y coman bien antes de duelar, ¿eh?",
    ] },
  // ---------- Vecinos de Ciudad Ajolotepec ----------
  // Igual que en el pueblo: NO todos duelan. La mayoría platica y da
  // consejos de ciudad; solo Rafa, Leo y Nina aceptan duelos amistosos.
  { id: "c1", name: "Señora Gaby", color: "#ff6b9d", hat: "#ff8fb3", x: 18, y: 23.2, duelista: false, map: "ciudad",
    line: "Ay, muchachos, yo nomás vengo al parque a caminar. ¿Duelar? No, pero consejos de ciudad sí doy, jaja.",
    consejos: [
      "Consejo de ciudad: el OXXO y el 7-Eleven cobran más caro por la comodidad. En el 3B y en Aurrerá lo mismo sale más barato.",
      "Consejo: Kevin, el del OXXO, es el rival amable de la ciudad. Fernanda y Don Chava ya traen cartas raras, ¿eh?",
      "Consejo: la parada del camión de regreso al pueblo está junto al letrero de bienvenida, al sur. Y el metro también los lleva.",
    ] },
  { id: "c2", name: "Repartidor Rafa", color: "#3fa7ff", hat: "#2b6cff", x: 28.5, y: 9.2, duelista: true, map: "ciudad",
    line: "¡Yo reparto en bici por toda la ciudad y duelo en cada semáforo! Nivel normal, ¿va?",
    consejos: ["Consejo: en la ciudad los duelos pagan más monedas que en el pueblo, pero también pegan más fuerte."],
    strength: 0.95, difficulty: "Normal", teamTier: 1 },
  { id: "c3", name: "Don Filemón", color: "#7a9e43", hat: "#8a5a3b", x: 24, y: 27.8, duelista: false, map: "ciudad",
    line: "Yo ya me retiré de duelar, jóvenes. Nomás vengo al kiosco a ver pasar la ciudad.",
    consejos: [
      "Consejo de viejo: Valentina, la campeona de la ciudad, solo acepta retos de quien ya venció a 11 rivales. Sin prisa.",
      "Consejo: en las maquinitas pueden ganar monedas jugando, pero también perderlas. Como la vida, jaja.",
      "Consejo: Rodrigo, el capitán del metro, trae equipo épico. No vayan con cartas de papel.",
    ] },
  { id: "c4", name: "Estudiante Nina", color: "#3ecf6f", hat: "#3ecf6f", x: 44, y: 23.2, duelista: false, map: "ciudad",
    line: "Estudio entre duelos, jaja. Yo no duelo en la calle, pero les paso mis apuntes.",
    consejos: [
      "Apunte: Camila, la de la avenida, usa trampas como Valeria del pueblo. Lleven papel picado mágico si pueden.",
      "Consejo: compren ítems antes de la Arena Ciudad. Un pan de muerto a tiempo vale más que un sobre.",
      "Consejo: si un duelo de la ciudad se les hace eterno, revisen tipos. Aquí todos traen equipo mezclado.",
    ] },
  { id: "c5", name: "Elotero Mario", color: "#fb8500", hat: "#fb8500", x: 15, y: 19.2, duelista: false, map: "ciudad",
    line: "¡Elotes, elotes! Yo no duelo, joven, pero mis elotes curan hasta el orgullo, jaja.",
    consejos: [
      "Consejo: el elote preparado cura 55 y quita la quemadura. Contra Fuego, en la ciudad vale oro.",
      "Consejo: Don Chava vende los tacos más baratos de la ciudad y además duela durísimo. Doble respeto.",
      "Consejo: de noche la ciudad cambia: sale gente rara a retar. Si les gana el ladrón, se lleva el 15% de sus monedas.",
    ] },
  { id: "c6", name: "Vecina Yola", color: "#b45cff", hat: "#b45cff", x: 49.4, y: 16.5, duelista: false, map: "ciudad",
    line: "Vivo aquí junto a la Arena. Escucho los duelos desde mi ventana, jaja. Yo nomás platico.",
    consejos: [
      "Consejo: en Aurrerá el chile en nogada sale más barato que en cualquier otro lado. Cura 80 y sube el ataque.",
      "Consejo: la Arena Ciudad tiene vitrina de trofeos. Valentina es la campeona; Regina en recepción les cuenta todo.",
      "Consejo: guarden seguido con el botón 💾. La ciudad es grande y perderse también es parte del paseo.",
    ] },
  { id: "c7", name: "Skater Leo", color: "#263238", hat: "#263238", x: 38, y: 30.8, duelista: true, map: "ciudad",
    line: "¡A duelar, bro! En el parque todos me conocen. Nivel difícil, sin miedo.",
    consejos: ["Consejo: mi especial cuesta caro, pero cuando cae, cae como truco mal hecho: duele. Defiéndanse para cargar energía."],
    strength: 1.02, difficulty: "Difícil", teamTier: 2 },
  { id: "c8", name: "Doctora Inés", color: "#3fa7ff", hat: "#3fa7ff", x: 8, y: 23.2, duelista: false, map: "ciudad",
    line: "Soy doctora, no duelista. Pero de cuidar ajolotes sí sé, y de consejos también.",
    consejos: [
      "Consejo médico: la vida no se regenera sola, ni en la ciudad. Ítems o el poder curativo de la carta, nada más.",
      "Consejo: si su ajolote trae poder de curar, úsenlo una sola vez por duelo y con la energía contada.",
      "Consejo: duerman bien en su casa del pueblo antes de la gran final. El camión tarda, pero el descanso no.",
    ] },
  { id: "c9", name: "Niño Bruno", color: "#ffd23f", hat: "#ffd23f", x: 27, y: 31.2, duelista: false, map: "ciudad",
    line: "¡Yo junto estampas de la liga de la ciudad! Todavía no duelo, estoy chiquito.",
    consejos: [
      "Consejo: Fernanda tiene el récord en las maquinitas. Si le ganan en duelo, les da sobre raro a veces.",
      "Consejo: en el 3B todo es barato, bueno y bonito. Mi mamá dice que ahí sí rinde el dinero.",
      "Consejo: el semáforo de la avenida a veces trae retadores. ¡Pasa en cada esquina, neta!",
    ] },
  { id: "c10", name: "Abuela Chela", color: "#7b4fd0", hat: "#e63946", x: 21, y: 29.6, duelista: false, map: "ciudad",
    line: "Vengan, siéntense en la banca tantito. Yo no peleo, pero les enseño la ciudad.",
    consejos: [
      "Consejo: el metro los regresa al pueblo rapidito, y la taquillera Marta sabe todos los chismes.",
      "Consejo: coman tacos con Don Chava antes de duelar. Con la panza llena se piensa mejor, ¿eh?",
      "Consejo: la ciudad de noche es bonita con las farolas, pero no se metan a callejones solos, muchachos.",
    ] },
];
// ---------- Easter eggs de terror ----------
// Nadie te manda a buscarlos: no hay misión, ni objetivo, ni marcador.
// Solo rumores vagos de algunos vecinos (ya avanzada la historia) y
// rincones que, de noche, se pueden examinar si pasas por casualidad.
// No afectan la historia ni dan ventaja en sobres: es puro gusto.
const hasSecret = (s: SaveState, id: string) => (s.secrets ?? []).includes(id);
const RUMORS: Record<string, string> = {
  v10: "Dicen que de noche, junto al lago, se escucha un llanto chiquito, como de ajolote… ay, yo nomás repito lo que dicen, ¿eh? No vayan a andar de curiosos.",
  v7: "En mis tiempos decían que la fuente de la plaza amanece con una veladora que nadie puso. Yo nunca la vi… porque nunca salgo de noche, jaja.",
  v9: "¡Mi primo dice que en el ajolotario hay un tanque vacío que de noche hace burbujas solo! Yo no he visto nada, ¿eh? Nada de nada.",
  v3: "Una vez, de noche en el mercado, vi mi reflejo en la fuente… y había un ajolotito detrás de mí. Me volteé y nada. Seguro fue mi imaginación.",
};
// Rumores de la ciudad: SOLO ya muy avanzada la historia (ver
// interactNpc). Al principio nadie menciona nada de esto.
const CITY_RUMORS: Record<string, string> = {
  c10: "Dicen que en el callejón junto a la Arena, de noche, algo con branquias te sigue sin hacer ruido… ay, yo nomás repito, ¿eh? No se metan ahí solos.",
  c3: "En mis tiempos decían que el kiosco del parque amanece con huellitas mojadas que nadie dejó. Yo nunca las vi… porque de noche no salgo, jaja.",
  c9: "¡Mi primo dice que en el metro, ya de madrugada, pasa un tren que no está en el horario! Yo no he visto nada, ¿eh? Nada.",
  c2: "Una vez, repartiendo de noche, en la última ventana del tren del metro vi un ajolotito dormido… y el tren ni estaba en servicio. Seguro fue el cansancio.",
};
// Rincones examinables. La etiqueta es genérica a propósito: el botón
// solo aparece si estás justo ahí (y de noche, en su caso).
const SECRET_SPOTS = [
  { id: "sec-fuente", map: "pueblo", x: 21.5, y: 17.35, label: "Examinar la fuente", nightOnly: true },
  { id: "sec-lago", map: "pueblo", x: 31.15, y: 27.5, label: "Escuchar junto al lago", nightOnly: true },
  { id: "sec-piedra", map: "pueblo", x: 4.2, y: 27.6, label: "Examinar", nightOnly: false },
  { id: "sec-callejon", map: "ciudad", x: 50.2, y: 11.6, label: "Examinar", nightOnly: true },
  { id: "sec-kiosco", map: "ciudad", x: 28, y: 29.3, label: "Examinar el kiosco", nightOnly: true },
];
const WHO_COLOR: Record<string, string> = { Deozz: "#2196c9", Danthe: "#e63946", "???": "#3d6e8a", Lloroncita: "#3d6e8a", "Vagóncito": "#3d6e8a", Nahualito: "#5b4b9e" };
const dz = (text: string): Line => ({ who: "Deozz", text });
const da = (text: string): Line => ({ who: "Danthe", text });
const npcLine = (who: string, text: string): Line => ({ who, text });
// Quién controlas con el joystick; el otro te sigue. Partidas viejas sin
// el campo cargan como Deozz, como siempre.
const leaderOf = (s: SaveState | null | undefined): Leader => (s?.leader === "danthe" ? "danthe" : "deozz");
const leaderName = (l: Leader): string => (l === "danthe" ? "Danthe" : "Deozz");

function cloneSave(s: SaveState): SaveState { return JSON.parse(JSON.stringify(s)) as SaveState; }
function bestTeam(s: SaveState): string[] {
  return Object.keys(s.collection)
    .filter((id) => CARD_MAP.get(id)?.kind === "ajolote" && (s.collection[id]?.count ?? 0) > 0)
    .sort((a, b) => {
      const ca = CARD_MAP.get(a) as CardDef, cb = CARD_MAP.get(b) as CardDef;
      return RARITIES.indexOf(cb.rarity) - RARITIES.indexOf(ca.rarity) || cb.hp - ca.hp;
    }).slice(0, 3);
}

export function App() {
  const [screen, setScreen] = useState<"loading" | "title" | "world" | "exited">("loading");
  const [save, setSave] = useState<SaveState | null>(null);
  const [hasSave, setHasSave] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [menu, setMenu] = useState<MenuTab | null>(null);
  const [dialogue, setDialogue] = useState<Dialogue | null>(null);
  const [dlgIdx, setDlgIdx] = useState(0);
  const [battle, setBattle] = useState<BattleConfig | null>(null);
  const [packQueue, setPackQueue] = useState<PackReveal[]>([]);
  const [toast, setToast] = useState("");
  const [interactLabel, setInteractLabel] = useState("");
  const [clockUi, setClockUi] = useState(9 * 60);
  const [rainUi, setRainUi] = useState(false);
  const [bikeOn, setBikeOn] = useState(false);
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const [battleSeq, setBattleSeq] = useState(0);
  const [currentMap, setCurrentMap] = useState("pueblo");
  // Viaje pueblo ⇄ ciudad con mini pantalla de carga (camión o metro).
  const [travel, setTravel] = useState<{ to: string; title: string; tip: string; via: "camion" | "metro" } | null>(null);
  // Elección del ajolote inicial con Don Paco: primero Deozz, luego Danthe.
  const [starterPick, setStarterPick] = useState<{ step: 0 | 1; first: string | null } | null>(null);

  const saveRef = useRef<SaveState | null>(null);
  const posRef = useRef({ map: "pueblo", x: 21.5, y: 17.5 });
  const facingRef = useRef<Facing>("down");
  const walkPhaseRef = useRef(0);
  const movingRef = useRef(false);
  // El compañero (quien no controlas) sigue tu rastro de pasos, a distancia y con su propio paso.
  const followerRef = useRef({ x: 21.5, y: 18.8, facing: "down" as Facing, phase: 1.4, moving: false });
  const trailRef = useRef<Array<{ x: number; y: number }>>([{ x: 21.5, y: 17.5 }]);
  const camRef = useRef<{ x: number; y: number } | null>(null);
  const npcStateRef = useRef(new Map<string, NpcState>());
  const joyRef = useRef({ x: 0, y: 0 });
  const keysRef = useRef<Set<string>>(new Set());
  const clockRef = useRef(9 * 60);
  const rainRef = useRef(false);
  const blockedRef = useRef(false);
  const interactRef = useRef<{ kind: string; id: string; label: string } | null>(null);
  const teleportCdRef = useRef(0);
  const eventTimerRef = useRef(35);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasSizeRef = useRef({ w: 0, h: 0 });
  const canvasCtxRef = useRef<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null>(null);
  // Pantallas opacas (duelo, menú, sobre): el mundo no se ve, así que no se
  // dibuja el canvas detrás. En gama baja eso libera mucho procesador.
  const visualBlockedRef = useRef(false);
  visualBlockedRef.current = !!(battle || menu || packQueue.length || starterPick || travel);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const bikeRef = useRef(false);
  bikeRef.current = bikeOn;
  blockedRef.current = !!(menu || dialogue || battle || packQueue.length || starterPick || travel);

  // Coloca al compañero detrás de ti y reinicia el rastro (al cargar,
  // empezar o cruzar una puerta, para que no atraviese paredes siguiéndote).
  const resetFollower = useCallback(() => {
    const p = posRef.current;
    const back: [number, number] = facingRef.current === "up" ? [0, 1.25] : facingRef.current === "down" ? [0, -1.25]
      : facingRef.current === "left" ? [1.25, 0] : [-1.25, 0];
    const spots: Array<[number, number]> = [
      [p.x + back[0], p.y + back[1]],
      [p.x - 1.25, p.y], [p.x + 1.25, p.y], [p.x, p.y + 1.25], [p.x, p.y - 1.25],
    ];
    const spot = spots.find(([sx, sy]) => !collides(p.map, sx, sy)) ?? [p.x, p.y + 1.25];
    followerRef.current = { x: spot[0], y: spot[1], facing: facingRef.current, phase: followerRef.current.phase, moving: false };
    trailRef.current = [{ x: p.x, y: p.y }];
    camRef.current = null;
  }, []);

  const beep = useCallback((freq: number, dur = 0.09, type: OscillatorType = "square") => {
    if (!saveRef.current?.sound) return;
    try {
      audioRef.current ??= new AudioContext();
      const ctx = audioRef.current;
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = type; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + dur);
    } catch { /* sin audio */ }
  }, []);

  // Guarda la partida COMPLETA en el servidor (posición, hora, cartas,
  // monedas, equipo, historia). Devuelve la hora del guardado o null.
  const persist = useCallback(async (): Promise<string | null> => {
    const s = saveRef.current;
    if (!s) return null;
    const snapshot = cloneSave(s);
    snapshot.map = posRef.current.map; snapshot.x = posRef.current.x; snapshot.y = posRef.current.y;
    snapshot.clock = Math.floor(clockRef.current);
    saveRef.current = snapshot;
    setSaveStatus("saving");
    try {
      const res = await api.saveGame({ state: JSON.stringify(snapshot) });
      const label = formatSavedAt(res.updatedAt);
      setLastSavedAt(label);
      setSaveStatus("saved");
      setHasSave(true);
      return label;
    } catch {
      setSaveStatus("error");
      return null;
    }
  }, []);

  const updateSave = useCallback((fn: (s: SaveState) => void, saveNow = false) => {
    const cur = saveRef.current;
    if (!cur) return;
    const next = cloneSave(cur);
    fn(next);
    saveRef.current = next;
    setSave(next);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    if (saveNow) void persist();
    else saveTimerRef.current = setTimeout(() => void persist(), 800);
  }, [persist]);

  // Música según el contexto: duelo, tienda/menú, interior o pueblo
  // de día/noche. Respeta el ajuste de sonido; setMusic no hace nada
  // si el contexto no cambió, así que puede correr seguido.
  const soundOn = save?.sound ?? true;
  const musicPhase = phaseOf(clockUi);
  useEffect(() => {
    let track: MusicContext | null = null;
    if (screen === "world") {
      if (battle) track = "duelo";
      else if (menu) track = "tienda";
      else if (["tienda", "mercado", "oxxo", "seven", "3b", "aurrera", "tacos"].includes(currentMap)) track = "tienda";
      else if (currentMap === "ciudad") track = musicPhase === "noche" ? "ciudad-noche" : "ciudad-dia";
      else if (currentMap !== "pueblo") track = "interior";
      else track = musicPhase === "noche" ? "pueblo-noche" : "pueblo-dia";
    } else if (screen === "title") track = "pueblo-dia";
    setMusic(track, soundOn);
  }, [screen, battle, menu, currentMap, musicPhase, soundOn]);
  useEffect(() => {
    const unlock = () => unlockMusic();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => { window.removeEventListener("pointerdown", unlock); window.removeEventListener("keydown", unlock); };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }, []);

  // Guardado MANUAL (botón 💾 Guardar / Ajustes), además del automático:
  // guarda todo en el servidor y confirma con la hora exacta.
  const manualSave = useCallback(async (): Promise<string | null> => {
    const label = await persist();
    if (label) { beep(1040, 0.12, "triangle"); showToast(`✓ Guardado · ${label}`); }
    else showToast("⚠️ No se pudo guardar. Revisa tu conexión y toca Guardar otra vez");
    return label;
  }, [persist, beep, showToast]);

  const say = useCallback((lines: Line[], choices?: Choice[], onDone?: () => void) => {
    setDlgIdx(0);
    setDialogue({ lines, choices, onDone });
  }, []);

  // Intercambia a quién controlas: si andas como Deozz pasas a Danthe y
  // Deozz te sigue (y al revés). Se guarda al instante en la partida.
  const setLeader = useCallback((next: Leader) => {
    const cur = saveRef.current;
    if (!cur || leaderOf(cur) === next) return;
    updateSave((s) => { s.leader = next; }, true);
    beep(next === "danthe" ? 880 : 660, 0.1, "triangle");
    showToast(`⇄ Ahora controlas a ${leaderName(next)}; ${leaderName(next === "danthe" ? "deozz" : "danthe")} te sigue. ✓ Guardado`);
  }, [updateSave, beep, showToast]);
  const toggleLeader = useCallback(() => {
    const cur = saveRef.current;
    if (!cur) return;
    setLeader(leaderOf(cur) === "danthe" ? "deozz" : "danthe");
  }, [setLeader]);

  // Viaje entre pueblo y ciudad: mini pantalla de carga mientras el
  // camión (o el metro) llega, y al bajar ya estás en el otro sitio,
  // guardado. La primera llegada a la ciudad trae su diálogo de historia.
  const travelTo = useCallback((to: "pueblo" | "ciudad", via: "camion" | "metro") => {
    const s = saveRef.current;
    if (!s || travel) return;
    if (!s.giftClaimed) {
      say([da("Primero lo primero: elige tu ajolote con Don Paco. Sin equipo no hay viaje."), dz("Cierto jaja, ni modo de ir a la ciudad con las manos vacías.")]);
      return;
    }
    const tips = to === "ciudad"
      ? ["Consejo: en el 3B y en Aurrerá los ítems salen más baratos que en el OXXO.",
         "Consejo: Kevin, el del OXXO, es el rival amable para empezar en la ciudad.",
         "Consejo: la Arena Ciudad está al noreste. Valentina solo acepta retos de veteranos."]
      : ["Consejo: duerman en su casa para guardar y amanecer frescos.",
         "Consejo: Don Paco sigue vendiendo sobres de todas las rarezas.",
         "Consejo: el camión de regreso a la ciudad sale de esta misma parada."];
    const tip = tips[Math.floor(Math.random() * tips.length)] as string;
    setDialogue(null);
    beep(392, 0.18, "triangle");
    setTravel({
      to, via, tip,
      title: via === "metro" ? "🚇 Metro a Xochimilquito…" : to === "ciudad" ? "🚌 Camión a Ciudad Ajolotepec…" : "🚌 Camión a Xochimilquito…",
    });
    const firstCity = to === "ciudad" && (s.cityVisits ?? 0) === 0;
    window.setTimeout(() => {
      const stop = BUS_STOPS[to] ?? { x: 21.5, y: 17.5 };
      posRef.current = { map: to, x: stop.x, y: stop.y + 0.9 };
      setCurrentMap(to);
      facingRef.current = "down";
      resetFollower();
      teleportCdRef.current = 1;
      eventTimerRef.current = 30;
      setTravel(null);
      updateSave((x) => { if (to === "ciudad") x.cityVisits = (x.cityVisits ?? 0) + 1; }, true);
      beep(660, 0.14, "triangle");
      if (firstCity) {
        say([
          dz("¡Llegamos a la ciudad, Danthe! Mira eso: OXXO, 7-Eleven, 3B, Aurrerá… ¡todo junto!"),
          da("Ciudad Ajolotepec. Avenidas, parque con kiosco, metro, maquinitas y una Arena. Y una liga de duelistas propia, según el letrero."),
          dz("Jaja, ¿aquí también duelan en cada esquina?"),
          da("Casi. Kevin en el OXXO es el amable; Fernanda en las maquinitas y Don Chava en los tacos ya son serios. La campeona se llama Valentina."),
          dz("Va. Primero a pasear, comprar algo y luego a duelar. ¡La ciudad es nuestra, bro!"),
          da("Con estrategia, Deozz. Y recuerda: el camión de regreso sale de esta parada, y el metro también nos lleva al pueblo."),
        ]);
      } else {
        showToast(to === "ciudad" ? "🏙️ Ciudad Ajolotepec · ✓ Guardado" : "🏡 Pueblo Xochimilquito · ✓ Guardado");
      }
    }, 1500);
  }, [travel, say, beep, resetFollower, updateSave, showToast]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.loadSave({});
        if (res.state) {
          const s = JSON.parse(res.state) as SaveState;
          saveRef.current = s; setSave(s); setHasSave(true);
          if (res.updatedAt) setLastSavedAt(formatSavedAt(res.updatedAt));
          posRef.current = { map: s.map, x: s.x, y: s.y }; setCurrentMap(s.map);
          clockRef.current = s.clock; setClockUi(s.clock);
          resetFollower();
        }
      } catch { /* primera vez */ }
      setScreen("title");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startNew = useCallback(() => {
    const s = newSave();
    // Reiniciar la partida no debe cambiar tus ajustes: si jugabas en
    // gráficos bajos o controlando a Danthe, la partida nueva arranca igual.
    const prev = saveRef.current;
    if (prev) { s.quality = prev.quality; s.sound = prev.sound; s.leader = leaderOf(prev); }
    saveRef.current = s; setSave(s); setHasSave(true);
    posRef.current = { map: "pueblo", x: 21.5, y: 17.5 }; setCurrentMap("pueblo");
    facingRef.current = "down";
    resetFollower();
    clockRef.current = 9 * 60; setClockUi(9 * 60);
    rainRef.current = false; setRainUi(false);
    setBikeOn(false);
    setMenu(null); setBattle(null); setPackQueue([]); setStarterPick(null); setTravel(null);
    setConfirmNewGame(false);
    npcStateRef.current.clear();
    eventTimerRef.current = 35;
    setScreen("world");
    void persist();
    say([
      dz("¡Llegamos, Danthe! Pueblo Xochimilquito… suena a lugar donde pasan cosas."),
      da("Según mis cálculos, aquí todo el pueblo batalla con cartas de ajolotes. Lógico: hay un Centro de Duelos."),
      dz("Jaja, ¿cartas de ajolotes? Eso sí no me lo esperaba. ¿Y con qué dinero empezamos?"),
      da("Con cero monedas, como debe ser. En la tienda de Don Paco cada quien elige su primer ajolote común, y de ahí a duelar para ganar monedas y comprar sobres."),
      da("Tutorial rápido: muévete con el joystick de la izquierda y habla con el botón A. Nada más por ahora."),
      leaderOf(s) === "danthe"
        ? da("Y ojo: esta vez yo muevo el joystick y tú me sigues, Deozz. Con el botón ⇄ de arriba cambiamos cuando quieras.")
        : dz("Va. Tú caminas conmigo, yo muevo el joystick. Y si quieres andar como Danthe, el botón ⇄ de arriba nos intercambia jaja. ¡A darle!"),
    ]);
  }, [persist, say, resetFollower]);

  // Borra la partida guardada y empieza de cero. Aunque el borrado falle,
  // la partida nueva se guarda encima de la anterior al arrancar.
  const resetAndStart = useCallback(async () => {
    try { await api.resetSave({}); } catch { /* startNew sobrescribe el guardado */ }
    startNew();
  }, [startNew]);

  const exitGame = async () => {
    const label = await persist();
    if (!label) { showToast("⚠️ No se pudo guardar, por eso no saliste. Revisa tu conexión e inténtalo otra vez"); return; }
    setMenu(null);
    setScreen("exited");
  };

  const reEnter = async () => {
    try {
      const res = await api.loadSave({});
      if (res.state) {
        const s = JSON.parse(res.state) as SaveState;
        saveRef.current = s; setSave(s);
        posRef.current = { map: s.map, x: s.x, y: s.y }; setCurrentMap(s.map);
        clockRef.current = s.clock; setClockUi(s.clock);
        resetFollower();
      }
    } catch { /* sigue con el estado local */ }
    setScreen("world");
    showToast("✓ Progreso restaurado");
  };

  const applyPack = useCallback((rarity: Rarity, label: string): PackReveal => {
    const cards = openPack(rarity);
    const cur = saveRef.current;
    const newFlags = cards.map((id) => !(cur && (cur.collection[id]?.count ?? 0) > 0));
    updateSave((s) => {
      for (const id of cards) {
        const owned = s.collection[id] ?? { count: 0, level: 1 };
        owned.count += 1;
        s.collection[id] = owned;
      }
      s.packsOpened += 1;
      if (s.team.length === 0) s.team = bestTeam(s);
    }, true);
    return { label, cards, newFlags };
  }, [updateSave]);

  const closePack = () => {
    beep(880, 0.12, "triangle");
    setPackQueue((q) => q.slice(1));
    const s = saveRef.current;
    if (s && s.team.length < 3) {
      const bt = bestTeam(s);
      if (bt.length > s.team.length) updateSave((x) => { x.team = bt; }, true);
    }
  };

  // Elección inicial: Deozz escoge un común y luego Danthe escoge el suyo
  // (distinto). Ese es todo el equipo inicial: 2 ajolotes y 0 monedas.
  const chooseStarter = useCallback((id: string) => {
    if (!starterPick) return;
    beep(880, 0.12, "triangle");
    if (starterPick.step === 0) {
      setStarterPick({ step: 1, first: id });
      return;
    }
    const first = starterPick.first as string;
    setStarterPick(null);
    updateSave((s) => {
      for (const cid of [first, id]) {
        const owned = s.collection[cid] ?? { count: 0, level: 1 };
        owned.count += 1;
        s.collection[cid] = owned;
      }
      s.team = [first, id];
      s.giftClaimed = true;
    }, true);
    const a = CARD_MAP.get(first) as CardDef;
    const b = CARD_MAP.get(id) as CardDef;
    say([
      dz(`¡Yo me quedo con ${a.name}, de tipo ${a.type}! Se ve con todo jaja.`),
      da(`Y yo con ${b.name}, tipo ${b.type}. Buena combinación: hay que cuidar la ventaja de tipo en cada duelo.`),
      npcLine("Don Paco", "¡Listo, muchachos! Lo básico del duelo: ustedes atacan primero, luego el rival, por turnos. El golpe básico no cuesta energía; el poder y el especial cuestan lo que dice cada carta, y la energía sube +2 por turno."),
      da("Y ojo con el tipo: si tu ajolote tiene ventaja, pega ×1.5. Lupita y Beto son fáciles para practicar."),
      npcLine("Don Paco", "Ganen monedas y vuelvan por sobres: el común cuesta 60. Lo demás se aprende jugando, paso a paso."),
    ]);
    showToast("🩷 ¡Equipo inicial listo! ✓ Guardado");
  }, [starterPick, beep, updateSave, say, showToast]);

  const startBattle = useCallback((cfg: BattleConfig) => {
    const s = saveRef.current;
    if (!s) return;
    // Equipo válido: solo ajolotes que sí tienes. Si el equipo guardado quedó
    // vacío o con cartas que ya no están, se rearma solo con tus mejores.
    const validTeam = s.team.filter((id) => CARD_MAP.get(id)?.kind === "ajolote" && (s.collection[id]?.count ?? 0) > 0);
    if (validTeam.length === 0) {
      const bt = bestTeam(s);
      if (bt.length === 0) {
        say([da("Sin equipo no hay duelo. Primero consigue cartas y arma tu equipo de 3 en el menú."), dz("Cierto jaja, ni modo de aventar las cartas así nomás.")]);
        return;
      }
      updateSave((x) => { x.team = bt; }, true);
    } else if (validTeam.length !== s.team.length) {
      updateSave((x) => { x.team = validTeam; }, true);
    }
    const enemyTeam = cfg.teamIds.filter((id) => CARD_MAP.get(id)?.kind === "ajolote");
    const scene: BattleScene = { map: posRef.current.map, x: posRef.current.x, y: posRef.current.y, phase: phaseOf(clockRef.current), rain: rainRef.current };
    const safeCfg = { ...(enemyTeam.length ? { ...cfg, teamIds: enemyTeam } : { ...cfg, teamIds: rivalTeam({ ...(RIVALS[0] as Rival), teamSize: 2 }) }), scene };
    setDialogue(null);
    setMenu(null);
    setBattleSeq((n) => n + 1);
    setBattle(safeCfg);
    beep(520, 0.15, "sawtooth");
  }, [say, beep, updateSave]);

  const rivalBattle = useCallback((r: Rival) => {
    startBattle({
      name: r.name, title: r.title, teamIds: rivalTeam(r), enemyLevel: Math.min(5, 1 + r.tier),
      coins: Math.round(r.coins[0] + Math.random() * (r.coins[1] - r.coins[0])),
      pack: r.pack && Math.random() < r.packChance ? r.pack : null,
      kind: "rival", rivalId: r.id, winLine: r.win, loseLine: r.lose, canFlee: r.id !== "campeona",
      strength: r.strength, difficulty: r.difficulty, heals: r.heals,
      enemyEvo: r.id === "campeona" ? 2 : r.tier >= 2 ? 1 : 0,
    });
  }, [startBattle]);

  const finishBattle = useCallback((outcome: "win" | "lose" | "flee") => {
    const cfg = battle;
    setBattle(null);
    if (!cfg) return;
    let stolen = 0;
    const beatenBefore = saveRef.current ? storyProgress(saveRef.current).beaten : 0;
    const wasChampion = saveRef.current?.championBeaten ?? false;
    updateSave((s) => {
      if (outcome === "win") {
        s.coins += cfg.coins; s.wins += 1;
        if (cfg.rivalId && !s.beatenRivals.includes(cfg.rivalId)) s.beatenRivals.push(cfg.rivalId);
        if (cfg.rivalId === "campeona") s.championBeaten = true;
        const inCity = (cfg.rivalId && CITY_RIVAL_IDS.includes(cfg.rivalId))
          || cfg.scene?.map === "ciudad"
          || ["oxxo", "seven", "3b", "aurrera", "metro", "maquinitas", "tacos", "arena-ciudad"].includes(cfg.scene?.map ?? "");
        if (inCity) s.cityWins = (s.cityWins ?? 0) + 1;
      } else if (outcome === "lose") {
        s.losses += 1;
        if (cfg.kind === "ladron") { stolen = Math.min(s.coins, Math.max(0, Math.round(s.coins * 0.15))); s.coins -= stolen; }
      }
    }, true);
    if (outcome === "flee") { showToast("Escaparon del duelo. ✓ Guardado"); return; }
    const lines: Line[] = outcome === "win"
      ? [npcLine(cfg.name, cfg.winLine), dz(`¡Ganamos ${cfg.coins} monedas! 🪙`), da("Victoria registrada y guardada automáticamente. Como debe ser.")]
      : [npcLine(cfg.name, cfg.loseLine), dz(stolen > 0 ? `Nos robaron ${stolen} monedas… alv, a recuperarlas duelando.` : "Perdimos, pero no pasa nada. A mejorar las cartas y volver.")];
    if (outcome === "win" && cfg.rivalId === "valentina") {
      lines.push(dz("¡CAMPEONES DE LA CIUDAD, BRO! Del pueblito a la gran ciudad jaja."));
      lines.push(da("Pueblo y ciudad. Esto ya no es suerte, Deozz: es estrategia… y un poco de tu locura."));
    }
    if (outcome === "win" && saveRef.current) {
      const after = storyProgress(saveRef.current);
      for (const m of STORY_MILESTONES) {
        const crossed = m.id === "final" ? (!wasChampion && after.freeMode) : (beatenBefore < m.req && after.beaten >= m.req);
        if (crossed) {
          lines.push(da(`📖 ¡${m.chapter}: ${m.name}! Se desbloqueó: ${m.unlock}.`));
          const explain: Record<string, Line[]> = {
            cap2: [da("Nueva mecánica: las fusiones. En duelo, abre Ítems y usa la Fusión de Río por 4⚡: tu ajolote activo se fusiona con uno de la banca y suma vida y ataque."),
                   dz("¡O sea que nos volvemos un ajolote gigante! Eso sí me gusta jaja.")],
            cap3: [da("Nueva mecánica: la evolución. Un ajolote nivel 3 o más puede evolucionar desde Colección, tocando su carta. Cuesta monedas y sube sus stats 18%."),
                   dz("A evolucionar a los favoritos, pues. Sin prisa, uno por uno."),
                   da("Y ojo: ya podemos tomar el camión a Ciudad Ajolotepec. La parada está al sur del pueblo, junto a la calle grande."),
                   dz("¿Ciudad? ¡Órale! OXXO, metro, maquinitas… cuando quieras vamos, bro.")],
            cap4: [da("La Fusión Sol y Luna es más poderosa que la de Río. Y Ximena ya aceptará nuestro reto en el Centro de Duelos."),
                   dz("La campeona nos espera… pero primero a prepararnos bien jaja.")],
            cap5: [da("Evolución II desbloqueada: un ajolote nivel 5 ya evolucionado puede evolucionar otra vez, con otro +18% de stats."),
                   dz("Ya somos veteranos del pueblo, bro.")],
            cap6: [da("La liga de Ciudad Ajolotepec ya nos respeta. Rodrigo en el metro y Camila en la avenida son el siguiente escalón."),
                   dz("¡La ciudad ya sabe quiénes somos, bro! A seguir subiendo.")],
            cap7: [da("Valentina, campeona de la ciudad, ya acepta nuestro reto en la Arena Ciudad. Equipo de campeonato, Deozz."),
                   dz("La gran final urbana… a prepararnos con ítems y todo, we.")],
            final: [da("Historia del pueblo terminada. Modo libre: duelen, coleccionen, evolucionen y usen la Fusión Ancestral sin límite. Y la ciudad sigue abierta, con su propia campeona."),
                    dz("¡Modo libre, bro! Y si nos aburrimos, camión a la ciudad jaja.")],
          };
          lines.push(...(explain[m.id] ?? [dz("¡Eso! Cada vez más fuertes jaja.")]));
        }
      }
    }
    say(lines, undefined, () => {
      if (outcome === "win" && cfg.pack) {
        const reveal = applyPack(cfg.pack, `🎁 ¡Sobre ${RARITY_LABEL[cfg.pack]} ganado!`);
        setPackQueue((q) => [...q, reveal]);
      }
    });
  }, [battle, updateSave, say, applyPack, showToast]);

  const consumeSupport = useCallback((cardId: string) => {
    updateSave((s) => {
      const owned = s.collection[cardId];
      if (owned && owned.count > 0) owned.count -= 1;
    });
  }, [updateSave]);

  const arenaChoices = useCallback(() => {
    const centro = RIVALS.filter((r) => r.map === "centro");
    say([da("Rivales del centro. Elige con cabeza, no con el corazón.")],
      [...centro.map((r) => ({ label: `⚔️ ${r.name} — ${r.title}`, fn: () => interactNpcRef.current("rival", r.id) })),
       { label: "Cancelar", fn: () => setDialogue(null) }]);
  }, [say]);

  const arenaCiudadChoices = useCallback(() => {
    const city = RIVALS.filter((r) => CITY_RIVAL_IDS.includes(r.id));
    say([da("Liga de Ciudad Ajolotepec. Cada quien en su sitio: Kevin en el OXXO, Fernanda en las maquinitas, Don Chava en los tacos, Rodrigo en el metro, Camila en la avenida y Valentina aquí en la Arena.")],
      [...city.map((r) => ({ label: `⚔️ ${r.name} — ${r.title}`, fn: () => interactNpcRef.current("rival", r.id) })),
       { label: "Cancelar", fn: () => setDialogue(null) }]);
  }, [say]);

  // Comprar un ítem en una tienda de la ciudad: se suma a tu colección
  // y se guarda al instante, igual que un sobre.
  const buyStoreItem = useCallback((storeId: string, cardId: string, price: number, seller: string) => {
    const s = saveRef.current;
    const card = CARD_MAP.get(cardId);
    if (!s || !card) return;
    if (s.coins < price) {
      say([npcLine(seller, `Ese cuesta ${price} monedas y traen ${s.coins}. A duelar un rato y vuelven, ¿va?`), dz("Ni modo jaja, a juntar monedas.")]);
      return;
    }
    updateSave((x) => {
      x.coins -= price;
      const owned = x.collection[cardId] ?? { count: 0, level: 1 };
      owned.count += 1;
      x.collection[cardId] = owned;
      x.cityBuys = (x.cityBuys ?? 0) + 1;
    }, true);
    beep(1180, 0.12, "triangle");
    showToast(`${card.icon} ${card.name} comprado por ${price}🪙 · ✓ Guardado`);
    void storeId;
  }, [say, updateSave, beep, showToast]);

  const shopChoices = useCallback((storeId: string, seller: string, greeting: string, consejo: string) => {
    const items = STORE_ITEMS[storeId] ?? [];
    say([npcLine(seller, greeting)], [
      ...items.map((it) => {
        const card = CARD_MAP.get(it.cardId) as CardDef;
        return {
          label: `${card.icon} ${card.name} — ${it.price}🪙`,
          fn: () => buyStoreItem(storeId, it.cardId, it.price, seller),
        };
      }),
      { label: "💬 Pedir un consejo", fn: () => say([npcLine(seller, consejo), dz("Anotado jaja, eso sí ayuda."), da("Información útil. La guardo en mi estrategia.")]) },
      { label: "Irse", fn: () => setDialogue(null) },
    ]);
  }, [say, buyStoreItem]);

  const interactNpc = useCallback((kind: string, id: string) => {
    const s = saveRef.current;
    if (!s) return;
    beep(660, 0.07, "triangle");
    void kind;
    if (id === "paco") {
      if (!s.giftClaimed) {
        say([
          npcLine("Don Paco", "¡Bienvenidos a Xochimilquito, muchachos! Se ven nuevos… y sin ajolotes, ¿verdad?"),
          dz("Jaja, ¿tan obvio es, Don Paco? Llegamos con cero monedas."),
          npcLine("Don Paco", "Aquí todos empiezan así. Pasen, pasen: cada quien elige UN ajolote común, el que más les guste. Deozz primero."),
          da("Lógico: un ajolote cada uno, y a duelar para ganar monedas. Con 60 ya alcanza para el primer sobre común."),
        ], undefined, () => setStarterPick({ step: 0, first: null }));
      } else {
        say([npcLine("Don Paco", "¿Qué van a llevar hoy? Sobres de común a exótico, y hasta bici tengo.")],
          [{ label: "🛒 Ver la tienda", fn: () => { setDialogue(null); setMenu("tienda"); } },
           { label: "Platicar", fn: () => say([npcLine("Don Paco", storyProgress(s).beaten >= 1 ? "Consejo: las repetidas véndanlas o úsenlas para mejorar. Nada de gastar a lo loco." : "Consejo: empiecen con Lupita o Beto, son fáciles. El básico es gratis mientras cargan energía."), dz("Anotado, Don Paco. Danthe, no gastes a lo loco jaja."), da("Yo nunca gasto a lo loco. Tú sí.")]) },
           { label: "Irse", fn: () => setDialogue(null) }]);
      }
      return;
    }
    if (id === "recepcion") {
      say([npcLine("Lili", "Bienvenidos al Centro de Duelos. Marco, Valeria y la campeona Ximena están aquí. La arena es para duelos serios.")],
        [{ label: "⚔️ Ver rivales del centro", fn: () => arenaChoices() }, { label: "Irse", fn: () => setDialogue(null) }]);
      return;
    }
    if (id === "marchanta") {
      say([npcLine("Doña Chole", "¡Pásele, joven! Aquí compro sus cartas repetidas a buen precio, y vendo de todo.")],
        [{ label: "🧺 Vender repetidas", fn: () => { setDialogue(null); setMenu("tienda"); } }, { label: "Irse", fn: () => setDialogue(null) }]);
      return;
    }
    // ---------- Tiendas y gente de la ciudad ----------
    if (id === "cajera-oxxo") {
      shopChoices("oxxo", "Cajera Brenda", "¡Hola! Bienvenidos al OXXO. ¿Van a llevar algo? Kevin anda por ahí, siempre quiere duelar.",
        "Consejo: aquí todo está a la mano, pero en el 3B sale más barato. Kevin es el rival amable de la ciudad, por si empiezan.");
      return;
    }
    if (id === "cajero-seven") {
      shopChoices("seven", "Cajero Diego", "Buenas, bienvenidos al 7-Eleven. Café, sándwiches e ítems de duelo, todo en un solo lugar.",
        "Consejo: el pan de muerto revive a un ajolote caído. Guárdenlo para el final de los duelos difíciles.");
      return;
    }
    if (id === "lety") {
      shopChoices("3b", "Doña Lety", "¡Pásenle, muchachos! Aquí todo es barato, bueno y bonito, como dice el letrero.",
        "Consejo: comparen precios, jóvenes. El mismo taco aquí cuesta menos que en el OXXO. Así rinde el dinero del duelo.");
      return;
    }
    if (id === "aurelio") {
      shopChoices("aurrera", "Don Aurelio", "Bienvenidos a Bodega Aurrerá. Despensa, ofertas e ítems de duelo a precio de bodega.",
        "Consejo: el chile en nogada cura 80 y sube el ataque. Aquí es donde más barato sale, palabra de bodeguero.");
      return;
    }
    if (id === "pili") {
      shopChoices("tacos", "Mesera Pili", "¡Pásenle! Don Chava está en la plancha. ¿Tacos con todo? También vendemos ítems para el duelo.",
        "Consejo: Don Chava duela durísimo, pero primero coman. Con la panza llena se piensa mejor la estrategia.");
      return;
    }
    if (id === "taquillera") {
      const storyNow = storyProgress(s);
      say([npcLine("Taquillera Marta", "Buenas. El tren de aquí los lleva de regreso a Xochimilquito. Rodrigo, el capitán, anda en el andén retando gente.")],
        [{ label: "🚇 Tomar el tren al pueblo", fn: () => travelTo("pueblo", "metro") },
         { label: "💬 Pedir un consejo", fn: () => {
             if (storyNow.beaten >= 6 && storyNow.cityBeaten >= 2 && Math.random() < 0.5) {
               say([npcLine("Taquillera Marta", "Entre nos… de madrugada a veces se escucha un tren que no está en el horario. Yo no he visto nada, ¿eh?"), dz("…¿Escuchaste eso, Danthe?"), da("Rumores sin evidencia. Aunque… anótalo, por si acaso.")]);
             } else {
               say([npcLine("Taquillera Marta", "Consejo: el metro es el regreso rápido al pueblo. Y si van a la Arena, lleven ítems: Valentina no perdona."), dz("Anotado jaja.")]);
             }
           } },
         { label: "Irse", fn: () => setDialogue(null) }]);
      return;
    }
    if (id === "chicles") {
      say([npcLine("El Chicles", "¡Qué onda! Fichas, maquinitas y el récord de Fernanda en la pared. ¿Juegan una? Cuesta 20 monedas.")],
        [{ label: "🕹️ Jugar una maquinita (20🪙)", fn: () => interactZoneRef.current("arcade") },
         { label: "💬 Pedir un consejo", fn: () => say([npcLine("El Chicles", "Consejo: Fernanda duela como juega: rápido y sin piedad. Lleven tipos mezclados y un ítem de curación."), da("Información útil. La guardo en mi estrategia.")]) },
         { label: "Irse", fn: () => setDialogue(null) }]);
      return;
    }
    if (id === "regina") {
      say([npcLine("Regina", "Bienvenidos a la Arena Ciudad. Valentina es nuestra campeona. ¿Quieren ver la liga completa?")],
        [{ label: "⚔️ Ver la liga de la ciudad", fn: () => arenaCiudadChoices() }, { label: "Irse", fn: () => setDialogue(null) }]);
      return;
    }
    const rival = RIVALS.find((r) => r.id === id);
    if (rival) {
      if (rival.id === "campeona" && s.beatenRivals.length < 4 && !s.championBeaten) {
        say([npcLine("Ximena", "Soy la campeona. Primero derroten a 4 rivales del pueblo y luego hablamos."), da(`Llevamos ${s.beatenRivals.length} de 4. A seguir duelando.`), dz("Va, campeona, espéranos tantito jaja.")]);
        return;
      }
      if (rival.id === "valentina" && storyProgress(s).beaten < 11 && !s.beatenRivals.includes("valentina")) {
        say([npcLine("Valentina", "Soy la campeona de la ciudad. Primero derroten a 11 rivales entre pueblo y ciudad, y luego hablamos de la gran final."),
             da(`Llevamos ${storyProgress(s).beaten} de 11. La liga de la ciudad nos espera: Kevin, Fernanda, Don Chava, Rodrigo y Camila.`),
             dz("Va, campeona, espéranos tantito jaja. ¡A subir de nivel!")]);
        return;
      }
      say([npcLine(rival.name, rival.intro)], [
        { label: `⚔️ Duelar contra ${rival.name} (${rival.difficulty})`, fn: () => rivalBattle(rival) },
        { label: "Platicar", fn: () => say([npcLine(rival.name, rivalTierHint(rival.tier)), da(`Dificultad ${rival.difficulty}. Revisa los costos de energía de nuestras cartas antes de empezar.`)]) },
        { label: "Irse", fn: () => setDialogue(null) },
      ]);
      return;
    }
    const vecino = VECINOS.find((v) => v.id === id);
    if (vecino) {
      const storyNow = storyProgress(s);
      const rawConsejo = vecino.consejos[s.wins % vecino.consejos.length] ?? vecino.consejos[0] as string;
      // Tutorial progresivo: los vecinos no adelantan sistemas que aún no
      // se desbloquean; hasta entonces dan consejos básicos.
      const advanced =
        (/fusi/i.test(rawConsejo) && !storyNow.fusionRio) ||
        (/evoluc/i.test(rawConsejo) && !storyNow.evo1) ||
        (/trampa/i.test(rawConsejo) && storyNow.beaten < 1) ||
        (/pan de muerto/i.test(rawConsejo) && storyNow.beaten < 2) ||
        (/(campeona|ximena)/i.test(rawConsejo) && storyNow.beaten < 4) ||
        (/mejorar/i.test(rawConsejo) && storyNow.beaten < 1);
      const consejo = advanced
        ? "Consejo básico: ustedes atacan primero y luego el rival. El golpe básico es gratis, y la energía sube +2 por turno para pagar poderes."
        : rawConsejo;
      const platicar = () => {
        // Rumores de terror: solo ya avanzada la historia y de vez en
        // cuando, sin que nadie te mande a investigar nada. Los de la
        // ciudad salen MUCHO después (6+ rivales y liga empezada).
        const cityRumor = CITY_RUMORS[vecino.id];
        if (cityRumor && storyNow.beaten >= 6 && storyNow.cityBeaten >= 2 && Math.random() < 0.5) {
          say([
            npcLine(vecino.name, cityRumor),
            dz("…¿Escuchaste eso, Danthe?"),
            da("Rumores sin evidencia. Aunque… anótalo, por si acaso."),
          ]);
          return;
        }
        const rumor = RUMORS[vecino.id];
        if (rumor && storyNow.beaten >= 1 && Math.random() < 0.5) {
          say([
            npcLine(vecino.name, rumor),
            dz("…¿Escuchaste eso, Danthe?"),
            da("Rumores sin evidencia. Aunque… anótalo, por si acaso."),
          ]);
          return;
        }
        say([
          npcLine(vecino.name, consejo),
          dz("Anotado jaja, eso sí ayuda."),
          da("Información útil. La guardo en mi estrategia."),
        ]);
      };
      if (!vecino.duelista) {
        // La mayoría del pueblo no duela: platica y da consejos.
        say([npcLine(vecino.name, vecino.line)], [
          { label: "💬 Pedir un consejo", fn: platicar },
          { label: "Irse", fn: () => setDialogue(null) },
        ]);
        return;
      }
      say([npcLine(vecino.name, vecino.line)], [
        { label: `⚔️ Duelar (${vecino.difficulty ?? "Normal"})`, fn: () => startBattle({
            name: vecino.name, title: "Vecino duelista",
            teamIds: rivalTeam({ ...(RIVALS[0] as Rival), tier: vecino.teamTier ?? 0, teamSize: 2 }),
            enemyLevel: 1, coins: 20 + Math.floor(Math.random() * 16),
            pack: Math.random() < 0.3 ? "comun" : null, kind: "vecino",
            winLine: "¡Bien jugado, vecinos!", loseLine: "Jeje, otra vez será.", canFlee: true,
            strength: vecino.strength ?? 0.85, difficulty: vecino.difficulty ?? "Normal", heals: false, enemyEvo: 0,
          }) },
        { label: "💬 Pedir un consejo", fn: platicar },
        { label: "Irse", fn: () => setDialogue(null) },
      ]);
    }
  }, [say, beep, updateSave, applyPack, rivalBattle, startBattle, arenaChoices, arenaCiudadChoices, shopChoices, travelTo]);
  const interactNpcRef = useRef(interactNpc);
  interactNpcRef.current = interactNpc;

  // Marca un easter egg como descubierto y guarda al instante. Solo suma
  // un id a `secrets`: no toca monedas, cartas ni historia.
  const markSecret = useCallback((id: string) => {
    updateSave((s) => {
      if (!(s.secrets ?? []).includes(id)) s.secrets = [...(s.secrets ?? []), id];
    }, true);
  }, [updateSave]);

  const interactZone = useCallback((zoneId: string) => {
    const s = saveRef.current;
    if (!s) return;
    beep(660, 0.07, "triangle");
    const night = phaseOf(clockRef.current) === "noche";
    switch (zoneId) {
      case "shop": interactNpc("npc", "paco"); break;
      case "recepcion": interactNpc("npc", "recepcion"); break;
      case "market": interactNpc("npc", "marchanta"); break;
      case "arena": arenaChoices(); break;
      case "bed":
        say([dz("A dormir un rato…"), da("Descansamos, guardamos y amanecemos frescos. Lógico.")], undefined, () => {
          clockRef.current = 8 * 60; setClockUi(8 * 60);
          void persist();
          showToast("💤 Descansaron. ✓ Guardado");
        });
        break;
      case "tv":
        if (night && storyProgress(s).beaten >= 1 && !hasSecret(s, "tv")) {
          markSecret("tv");
          say([dz("¿Eh? La tele está en estática… espera, ¿eso es una carita de ajolote en la estática?"), da("Interferencia. Seguro. Apágala y ya."), dz("La apagué, Danthe… y la carita se quedó un segundo más. Nmms jaja, a dormir.")]);
        } else {
          say([dz("¡Están pasando duelos de ajolotes en la tele! Ese exótico está rotísimo."), da("Obsérvalo bien: cada ajolote tiene su propio costo de energía. Hay especiales de 3⚡ rápidos y de 7⚡ que pegan como camión. El básico es gratis.")]);
        }
        break;
      case "desk": say([da("Aquí anoto estrategias: energía inicial 4 de 10, +2 por turno; básico gratis, y el poder y especial cuestan lo que dice cada carta (poder 1-3⚡, especial 3-7⚡). Defender da +2⚡. La vida no se regenera sola: solo con ítems o con el poder curativo de los ajolotes que lo traen en su carta. Y súper efectivo hace ×1.5."), dz("Y yo anoto: no perder. Gran estrategia jaja.")]); break;
      case "poster": say([npcLine("Cartel", "Sobres: Común 60 · Poco común 120 · Raro 240 · Épico 450 · Legendario 800 · Exótico 1400 monedas. Cada sobre trae 4 ajolotes distintos de su rareza + 1 apoyo, al azar. ¡Sin pay-to-win, todo se gana duelando!")]); break;
      case "trophy":
        if (night && storyProgress(s).beaten >= 1 && !hasSecret(s, "trofeo")) {
          markSecret("trofeo");
          say([dz("Oye… ese trofeo chiquito del fondo tiene grabado «Deozz y Danthe». ¿Desde cuándo está ahí?"), da("No estaba ayer. Y la fecha grabada es… mañana."), dz("Jaja… qué buena broma de Ximena. ¿Verdad que es broma, Danthe? ¿Danthe?")]);
        } else {
          say([dz("¡Mira esos trofeos! Alguno va a ser nuestro."), da("El de Ximena es el grande. Primero, a entrenar.")]);
        }
        break;
      case "fountain":
        if (night && storyProgress(s).beaten >= 1 && !hasSecret(s, "reflejo")) {
          markSecret("reflejo");
          say([dz("En el agua se refleja un ajolotito detrás de nosotros…"), da("Me volteé. No hay nadie, Deozz."), dz("Ya sé. Por eso me dio cosita jaja. Vámonos de aquí.")]);
        } else {
          say([dz("Pedí un deseo: que nos salga un exótico."), da("La probabilidad no funciona con deseos… pero ojalá.")]);
        }
        break;
      case "tank":
        // Pista del rumor: el tanque vacío solo "habla" de noche y si ya
        // seguiste las huellas hasta el lago. Antes, es un tanque normal.
        if (night && hasSecret(s, "pista-lago") && !hasSecret(s, "pista-tanque")) {
          markSecret("pista-tanque");
          say([
            dz("Este tanque está vacío… pero el agua se mueve sola. Mira las burbujas."),
            da("Y la plaquita está borrada. Solo se lee «…roncita». Alguien vivió aquí y ya no está."),
            dz("¿La del llanto del lago? Danthe… creo que hay que volver al lago de noche."),
            da("Lógico. Esta noche. Y lleva una linterna, por si acaso."),
          ]);
        } else if (night && hasSecret(s, "pista-tanque") && !hasSecret(s, "fantasma")) {
          say([dz("El tanque vacío sigue haciendo burbujas solo…"), da("Lo que sea que vivía aquí, está en el lago. De noche se escucha.")]);
        } else {
          say([dz("¡Mira ese ajolote rosita! Se parece a Xochitl de mis cartas."), da("El ajolotario cuida la especie. Por eso el pueblo los quiere tanto.")]);
        }
        break;
      case "pond": say([dz("El estanque central… aquí los ajolotes viven felices."), da("Agua limpia, plantas, silencio. Perfecto para pensar estrategias.")]); break;
      // ---------- Zonas de la ciudad ----------
      case "shop-oxxo": interactNpc("npc", "cajera-oxxo"); break;
      case "shop-seven": interactNpc("npc", "cajero-seven"); break;
      case "shop-3b": interactNpc("npc", "lety"); break;
      case "shop-aurrera": interactNpc("npc", "aurelio"); break;
      case "shop-tacos": interactNpc("npc", "pili"); break;
      case "taquilla": interactNpc("npc", "taquillera"); break;
      case "fichas": interactNpc("npc", "chicles"); break;
      case "recepcion-ciudad": interactNpc("npc", "regina"); break;
      case "arena-ciudad": arenaCiudadChoices(); break;
      case "fridge": say([dz("Refrescos bien fríos… se me antoja uno jaja."), da("La cajera vende ítems de duelo en la caja. Esto nomás es para antojar.")]); break;
      case "gondola": say([dz("¡Mira los precios! Aquí sí rinde el dinero."), da("Comparar tiendas es estrategia también, Deozz.")]); break;
      case "trompo": say([dz("Ese trompo al pastor se ve buenísimo… con piña y todo."), da("Don Chava lleva 30 años. Su equipo de ajolotes también, cuidado.")]); break;
      case "arcade": {
        if (s.coins < 20) {
          say([dz("Cuesta 20 monedas la ficha… y traemos menos jaja."), da("A duelar primero. Las maquinitas no se van a ir.")]);
          break;
        }
        updateSave((x) => { x.coins -= 20; }, true);
        const roll = Math.random();
        if (roll < 0.18) {
          const reveal = applyPack("comun", "🕹️ ¡Premio de la maquinita!");
          say([dz("¡LE ATINÉ! ¡La maquinita soltó un sobre!"), da("Probabilidad baja, recompensa alta. Hoy es nuestro día.")],
            undefined, () => setPackQueue((q) => [...q, reveal]));
        } else if (roll < 0.55) {
          const prize = 25 + Math.floor(Math.random() * 36);
          updateSave((x) => { x.coins += prize; }, true);
          beep(1240, 0.18, "triangle");
          say([dz(`¡Ganamos ${prize} monedas en la maquinita!`), da("Saldo positivo. No siempre pasa, que conste.")]);
        } else {
          beep(220, 0.2, "sawtooth");
          say([dz("Game over… la maquinita se quedó nuestras 20 monedas jaja."), da("Fernanda tiene el récord por algo. A practicar duelando mejor.")]);
        }
        break;
      }
      case "anden": {
        const storyNow = storyProgress(s);
        if (night && storyNow.beaten >= 6 && storyNow.cityBeaten >= 2 && hasSecret(s, "pista-callejon") && !hasSecret(s, "pista-metro") && !hasSecret(s, "vagoncito")) {
          markSecret("pista-metro");
          say([
            dz("¿Escuchaste? Como un tren llegando… pero el andén está vacío."),
            da("Y mira el letrero de horarios: el último tren salió hace horas. Esto no debería estar pasando."),
            dz("Primero el callejón, ahora el metro… Danthe, la ciudad también tiene su fantasma."),
            da("Lógico. Si vuelve a pasar, será junto al tren dormido. De noche, claro."),
          ]);
        } else if (night && hasSecret(s, "pista-metro") && !hasSecret(s, "vagoncito")) {
          say([dz("El andén está en silencio… pero el tren dormido se siente despierto."), da("Acércate al tren. Con cuidado, Deozz.")]);
        } else {
          say([dz("El andén del metro… huele a ciudad y a prisa."), da("El tren de aquí nos regresa al pueblo cuando queramos.")]);
        }
        break;
      }
      case "tren": {
        const storyNow = storyProgress(s);
        if (night && storyNow.beaten >= 6 && storyNow.cityBeaten >= 2 && hasSecret(s, "pista-metro") && !hasSecret(s, "vagoncito")) {
          updateSave((x) => {
            if (!(x.secrets ?? []).includes("vagoncito")) x.secrets = [...(x.secrets ?? []), "vagoncito"];
            const owned = x.collection[METRO_ID] ?? { count: 0, level: 1 };
            if (owned.count < 1) owned.count = 1;
            x.collection[METRO_ID] = owned;
          }, true);
          beep(262, 0.35, "sine");
          say([
            npcLine("???", "…¿ya llegamos?"),
            dz("¡En la última ventana! Es un ajolote… dormido en el tren que no existe."),
            da("Translúcido, branquias brillantes. Otro fantasma, Deozz. La ciudad también guarda los suyos."),
            dz("Oye… ¿quieres venir con nosotros? Duelamos, comemos tacos, nadie viaja solo."),
            npcLine("Vagóncito", "…va. Pero yo elijo la estación."),
            da("Bienvenido, Vagóncito. Tipo Fantasma, exótico. Esto no sale en ningún sobre."),
          ], undefined, () => {
            setPackQueue((q) => [...q, { label: "🚇 ¡Vagóncito se unió a tu colección!", cards: [METRO_ID], newFlags: [true] }]);
          });
        } else {
          travelTo("pueblo", "metro");
        }
        break;
      }
      default: break;
    }
  }, [beep, interactNpc, arenaChoices, arenaCiudadChoices, say, persist, showToast, markSecret, updateSave, applyPack, travelTo]);
  const interactZoneRef = useRef(interactZone);
  interactZoneRef.current = interactZone;

  // Rincones secretos del pueblo (fuente, lago, piedra). La cadena de
  // pistas es: veladora en la fuente → llanto en el lago → tanque vacío
  // del ajolotario → volver al lago. Todo de noche, todo opcional.
  const interactSecret = useCallback((id: string) => {
    const s = saveRef.current;
    if (!s) return;
    beep(392, 0.16, "sine");
    if (id === "sec-piedra") {
      if (hasSecret(s, "piedra")) {
        say([dz("La piedra-ajolote sigue aquí. Vigilando. Sin parpadear."), da("Es una piedra, Deozz.")]);
      } else {
        markSecret("piedra");
        say([
          dz("¡Mira! Una piedra con forma de ajolote… y tiene los ojos pintados. ¿Quién la puso aquí?"),
          da("Alguien con mucho tiempo libre. O algo que quiere que la veamos."),
          dz("Nmms, Danthe, no digas eso jaja… ¿o sí?"),
        ]);
      }
      return;
    }
    if (id === "sec-fuente") {
      if (storyProgress(s).beaten < 1) {
        say([dz("La fuente de la plaza. Agua fresquita."), da("Nada raro. Por ahora.")]);
      } else if (hasSecret(s, "pista-fuente")) {
        say([dz("La veladora sigue encendida… y las huellitas mojadas siguen yendo hacia el lago."), da("Huellas de ajolote. Pequeñas. Recientes.")]);
      } else {
        markSecret("pista-fuente");
        say([
          dz("¿Una veladora encendida? ¿Quién la puso aquí a esta hora?"),
          da("Nadie del pueblo sale de noche… y mira: huellas mojadas, chiquitas, como de ajolote. Van hacia el lago."),
          dz("Alv… ¿seguimos las huellas o nos hacemos los que no vimos nada?"),
          da("Lógicamente, seguirlas. Con cuidado."),
        ]);
      }
      return;
    }
    if (id === "sec-callejon" || id === "sec-kiosco") {
      // Secretos de la ciudad: MUY avanzada la historia. Antes de eso
      // son rincones normales, sin ninguna pista de que escondan algo.
      const storyNow = storyProgress(s);
      const late = storyNow.beaten >= 6 && storyNow.cityBeaten >= 2;
      if (id === "sec-kiosco") {
        if (!late || !hasSecret(s, "pista-callejon")) {
          say([dz("El kiosco del parque. Bonito para sentarse a ver la ciudad."), da("Y para pensar estrategias. Nada raro por aquí.")]);
        } else if (!hasSecret(s, "pista-kiosco")) {
          markSecret("pista-kiosco");
          say([
            dz("Mira el piso del kiosco… huellitas mojadas, chiquitas, como de ajolote. En plena ciudad."),
            da("Van del parque hacia el callejón junto a la Arena. Lo que sea que nos siguió, duerme ahí."),
            dz("¿Volvemos al callejón de noche, we? …Va, pero tú vas primero."),
            da("Negativo. Vamos juntos, como siempre."),
          ]);
        } else {
          say([dz("Las huellitas siguen yendo hacia el callejón…"), da("De noche se resuelve esto, Deozz.")]);
        }
        return;
      }
      // sec-callejon
      if (hasSecret(s, "nahualito")) {
        say([dz("El callejón está tranquilo esta noche."), da("Nahualito ya no sigue a nadie en silencio. Ahora duela con nosotros.")]);
      } else if (!late) {
        say([dz("Un callejón junto a la Arena. Huele a tacos y a ciudad."), da("Nada raro. Sigamos paseando, Deozz.")]);
      } else if (!hasSecret(s, "pista-callejon")) {
        markSecret("pista-callejon");
        say([
          dz("¿Viste eso? Dos ojitos junto al contenedor… y se apagaron cuando miré."),
          da("Y hay huellitas mojadas saliendo del callejón, rumbo al parque. Como las del lago, pero en la ciudad."),
          dz("Alv… ¿seguimos las huellas o nos hacemos los que no vimos nada?"),
          da("Lógicamente, seguirlas. Con cuidado. El kiosco del parque es el siguiente paso."),
        ]);
      } else if (!hasSecret(s, "pista-kiosco")) {
        say([dz("Los ojitos otra vez… pero se alejan hacia el parque."), da("Primero el kiosco, Deozz. De noche, claro.")]);
      } else if (!hasSecret(s, "pista-metro")) {
        say([dz("Aquí duerme algo… pero todavía no se deja ver. Como si esperara otra señal."), da("La ciudad guarda sus secretos por partes. Sigamos avanzando y volvemos.")]);
      } else {
        updateSave((x) => {
          if (!(x.secrets ?? []).includes("nahualito")) x.secrets = [...(x.secrets ?? []), "nahualito"];
          const owned = x.collection[NAHUAL_ID] ?? { count: 0, level: 1 };
          if (owned.count < 1) owned.count = 1;
          x.collection[NAHUAL_ID] = owned;
        }, true);
        beep(196, 0.4, "sine");
        say([
          npcLine("???", "…¿ya me vieron?"),
          dz("¡Ahí está! Un ajolote oscuro, con branquias moradas brillando en el callejón."),
          da("Tipo Sombra, exótico. Nos siguió desde el parque sin hacer ruido. Un nahualito de ciudad."),
          dz("Oye… ¿quieres venir con nosotros? Duelamos, comemos tacos, nadie se queda solo en un callejón."),
          npcLine("Nahualito", "…va. Pero de noche yo manejo."),
          da("Bienvenido, Nahualito. Esto no sale en ningún sobre."),
        ], undefined, () => {
          setPackQueue((q) => [...q, { label: "🌑 ¡Nahualito se unió a tu colección!", cards: [NAHUAL_ID], newFlags: [true] }]);
        });
      }
      return;
    }
    if (id === "sec-lago") {
      if (hasSecret(s, "fantasma")) {
        say([dz("El lago está tranquilo esta noche."), da("Lloroncita ya no llora sola. Ahora duela con nosotros.")]);
      } else if (!hasSecret(s, "pista-fuente")) {
        say([dz("Solo se escucha el agua…"), da("Y algo más, muy bajito. ¿O lo imaginé?")]);
      } else if (!hasSecret(s, "pista-lago")) {
        markSecret("pista-lago");
        say([
          npcLine("???", "…snif… snif…"),
          dz("¿Escuchaste eso? Como un llanto chiquito…"),
          da("Viene del agua, pero no hay nadie. Y las huellas se pierden rumbo al ajolotario."),
          dz("¿Al ajolotario? ¿De noche? …Va, pero tú vas primero, we."),
          da("Negativo. Vamos juntos, como siempre."),
        ]);
      } else if (!hasSecret(s, "pista-tanque")) {
        say([dz("El llanto se escucha otra vez… pero se aleja hacia el ajolotario."), da("Primero hay que ver qué hay ahí dentro. De noche, claro.")]);
      } else {
        // Encuentro final: se une a la colección una sola vez. No se
        // fuerza al equipo; si hay hueco, al cerrar la carta entra sola.
        updateSave((x) => {
          if (!(x.secrets ?? []).includes("fantasma")) x.secrets = [...(x.secrets ?? []), "fantasma"];
          const owned = x.collection[GHOST_ID] ?? { count: 0, level: 1 };
          if (owned.count < 1) owned.count = 1;
          x.collection[GHOST_ID] = owned;
        }, true);
        beep(262, 0.35, "sine");
        say([
          npcLine("???", "…¿ya no voy a estar sola?"),
          dz("¡Ahí está! Es un ajolote… pero se ve a través de ella."),
          da("Translúcida, branquias brillantes, ojos huecos. Es real, Deozz. Es una ajolote fantasma."),
          dz("Oye… ¿quieres venir con nosotros? Duelamos, comemos tacos, nadie se queda solo."),
          npcLine("Lloroncita", "…snif. Va. Pero si me ganan, lloro."),
          da("Bienvenida, Lloroncita. Tipo Fantasma, exótica. Esto no sale en ningún sobre."),
        ], undefined, () => {
          setPackQueue((q) => [...q, { label: "👻 ¡Lloroncita se unió a tu colección!", cards: [GHOST_ID], newFlags: [true] }]);
        });
      }
    }
  }, [say, beep, markSecret, updateSave]);

  const advanceDialogue = useCallback(() => {
    if (!dialogue) return;
    beep(740, 0.05, "triangle");
    if (dlgIdx < dialogue.lines.length - 1) setDlgIdx(dlgIdx + 1);
    else if (!dialogue.choices) {
      const done = dialogue.onDone;
      setDialogue(null);
      done?.();
    }
  }, [dialogue, dlgIdx, beep]);

  // Botón A: hablar / entrar / confirmar. En un diálogo avanza y, si ya
  // se ven las opciones, confirma la primera (duelar, aceptar, ver…).
  const doInteract = useCallback(() => {
    if (menu || packQueue.length > 0 || starterPick) return; // ahí manda B para volver
    if (dialogue) {
      const first = dialogue.choices?.[0];
      if (first && dlgIdx >= dialogue.lines.length - 1) { beep(880, 0.08, "triangle"); first.fn(); return; }
      advanceDialogue(); return;
    }
    const t = interactRef.current;
    if (!t) return;
    if (t.kind === "zone") interactZone(t.id);
    else if (t.kind === "secret") interactSecret(t.id);
    else if (t.kind === "travel") travelTo(t.id === "ciudad" ? "ciudad" : "pueblo", "camion");
    else interactNpc(t.kind, t.id);
  }, [menu, packQueue.length, starterPick, dialogue, dlgIdx, advanceDialogue, interactNpc, interactZone, interactSecret, beep, travelTo]);

  // Botón B: cancelar, rechazar un duelo, cerrar menús y diálogos y
  // volver atrás. Solo los duelos y los menús de cartas son táctiles;
  // todo lo demás se puede hacer con A/B (o Z/X en teclado).
  const doBack = useCallback(() => {
    beep(380, 0.06);
    if (confirmNewGame) { setConfirmNewGame(false); return; }
    if (battle) return; // el duelo se juega tocando los poderes
    if (packQueue.length > 0) { setPackQueue((q) => q.slice(1)); return; }
    if (starterPick) {
      if (starterPick.step === 1) setStarterPick({ step: 0, first: null });
      else { setStarterPick(null); showToast("Vuelve con Don Paco cuando quieras elegir tu ajolote 🃏"); }
      return;
    }
    if (dialogue) {
      const choices = dialogue.choices;
      if (choices && dlgIdx >= dialogue.lines.length - 1) {
        const reject = choices.find((ch) => /irse|cancelar|corriendo|rechazar|mejor no|volver|seguir caminando|no gracias/i.test(ch.label));
        if (reject) { reject.fn(); return; }
        if (!dialogue.onDone) { setDialogue(null); return; }
        return;
      }
      // Diálogo sin opciones: B salta al final y luego cierra, sin
      // perder lo que el guion iba a entregar al terminar (onDone).
      if (dlgIdx < dialogue.lines.length - 1) { setDlgIdx(dialogue.lines.length - 1); return; }
      advanceDialogue();
      return;
    }
    if (menu) { setMenu(null); return; }
  }, [confirmNewGame, battle, packQueue.length, starterPick, dialogue, dlgIdx, menu, advanceDialogue, beep, showToast]);

  const randomEvent = useCallback(() => {
    const s = saveRef.current;
    if (!s || s.team.length === 0) return;
    const night = phaseOf(clockRef.current) === "noche";
    // ---------- Eventos de la ciudad ----------
    // Cada sitio tiene lo suyo: semáforo, vendedor ambulante, mariachi,
    // payaso del parque y, de noche, el ladrón de la avenida.
    if (posRef.current.map === "ciudad") {
      const roll = Math.random();
      const cityTier = s.wins >= 16 ? 3 : s.wins >= 9 ? 2 : 1;
      if (night && roll < 0.4) {
        say([
          npcLine("Ladrón", "¡Alto ahí, forasteros! Denme sus monedas… o duelamos por ellas, jaja."),
          dz("¿También en la ciudad hay ladrones duelistas? Alv jaja."),
          da("Si perdemos se lleva el 15% de nuestras monedas. A ganar, pues."),
        ], [
          { label: "⚔️ ¡A duelar, ratero!", fn: () => startBattle({
              name: "Ladrón nocturno", title: "Ratero de la avenida",
              teamIds: rivalTeam({ ...(RIVALS[0] as Rival), tier: cityTier, teamSize: 3 }),
              enemyLevel: 1 + Math.min(4, Math.floor(s.wins / 5)), coins: 70 + Math.floor(Math.random() * 60),
              pack: Math.random() < 0.4 ? "raro" : null, kind: "ladron",
              winLine: "¡Ay! Está bien, me voy… la ciudad los respeta.", loseLine: "Jeje, gracias por las monedas, forasteros.", canFlee: true,
              strength: s.wins >= 14 ? 1.05 : 0.95, difficulty: s.wins >= 14 ? "Muy difícil" : "Difícil", heals: s.wins >= 8, enemyEvo: s.wins >= 14 ? 1 : 0,
            }) },
          { label: "🏃 Salir corriendo", fn: () => { setDialogue(null); showToast("Escaparon del ladrón 🏃"); } },
        ]);
        return;
      }
      if (roll < 0.34) {
        const names = ["Retador Iván", "Retadora Paula", "Retador Santi", "Retadora Luna"];
        const name = names[Math.floor(Math.random() * names.length)] as string;
        say([
          npcLine(name, "¡Eh! En este semáforo todos duelan mientras cambia la luz. ¿Un duelo rápido, forasteros?"),
          dz("¡Va! En la ciudad hasta el tráfico duela jaja."),
        ], [
          { label: "⚔️ Aceptar el duelo", fn: () => startBattle({
              name, title: "Retador del semáforo",
              teamIds: rivalTeam({ ...(RIVALS[0] as Rival), tier: cityTier, teamSize: 3 }),
              enemyLevel: 1 + Math.min(4, Math.floor(s.wins / 6)), coins: 55 + Math.floor(Math.random() * 50),
              pack: Math.random() < 0.35 ? "poco" : null, kind: "retador",
              winLine: "¡Qué buen duelo! Cambió la luz, nos vemos.", loseLine: "Jeje, practiquen y vuelvan al semáforo.", canFlee: true,
              strength: s.wins >= 14 ? 1.02 : 0.95, difficulty: s.wins >= 14 ? "Muy difícil" : "Difícil", heals: s.wins >= 10, enemyEvo: s.wins >= 16 ? 1 : 0,
            }) },
          { label: "Mejor no", fn: () => setDialogue(null) },
        ]);
        return;
      }
      if (roll < 0.55) {
        say([
          npcLine("Vendedora ambulante", "¡Lleve, lleve! Tacos de canasta y agua de jamaica para el duelo, baratitos, joven."),
          dz("Huele buenísimo… ¿compramos algo, Danthe?"),
        ], [
          { label: "🌮 Taco de canasta — 28🪙", fn: () => buyStoreItem("ambulante", "item-taco", 28, "Vendedora ambulante") },
          { label: "🥤 Agua de jamaica — 24🪙", fn: () => buyStoreItem("ambulante", "item-agua", 24, "Vendedora ambulante") },
          { label: "No gracias", fn: () => setDialogue(null) },
        ]);
        return;
      }
      if (roll < 0.75) {
        say([
          npcLine("Mariachi", "🎺 ¡Una cancioncita para los duelistas del pueblo! Si les gusta, cooperan con lo que gusten."),
          dz("¡Échale, mariachi! Esto sí es ciudad jaja."),
        ], [
          { label: "🎺 Cooperar 15🪙", fn: () => {
              const cur = saveRef.current;
              if (!cur || cur.coins < 15) { say([dz("No traemos ni para la canción jaja. A duelar primero.")]); return; }
              const lucky = Math.random() < 0.3;
              updateSave((x) => { x.coins -= 15; if (lucky) x.coins += 60; }, true);
              beep(880, 0.2, "triangle");
              say(lucky
                ? [npcLine("Mariachi", "¡Gracias, jóvenes! Tomen, un cliente dejó esto para ustedes."), dz("¡Nos regalaron 60 monedas! La música paga, bro.")]
                : [npcLine("Mariachi", "🎶 ¡Y que vivan los ajolotes…! Gracias por cooperar, jóvenes."), dz("Qué bonita canción. Valió cada moneda jaja.")]);
            } },
          { label: "Seguir caminando", fn: () => setDialogue(null) },
        ]);
        return;
      }
      say([
        npcLine("Payaso del parque", "¡Jóvenes! Un truco rápido: piensen un número… ya sé, mejor un consejo de duelo, ¿va?"),
        da("Consejo gratis del parque. Escuchemos, Deozz."),
      ], [
        { label: "💬 Escuchar el consejo", fn: () => say([
            npcLine("Payaso del parque", "Consejo: en la Arena, Valentina trae equipo legendario y exótico. Sin evolución II y sin ítems, ni se acerquen, jaja."),
            dz("Anotado, payaso. A prepararnos bien."),
          ]) },
        { label: "Seguir caminando", fn: () => setDialogue(null) },
      ]);
      return;
    }
    // ---------- Eventos del pueblo (los de siempre) ----------
    const thief = Math.random() < (night ? 0.55 : 0.22);
    if (thief) {
      say([
        npcLine("Ladrón", "¡Alto ahí! Denme sus monedas… o duelamos por ellas, jaja."),
        dz("¿Un ladrón duelista? Este pueblo está loco jaja."),
        da("Si perdemos se lleva el 15% de nuestras monedas. A ganar, pues."),
      ], [
        { label: "⚔️ ¡A duelar, ratero!", fn: () => startBattle({
            name: "Ladrón nocturno", title: "Ratero del pueblo",
            teamIds: rivalTeam({ ...(RIVALS[0] as Rival), tier: s.wins >= 10 ? 2 : s.wins >= 4 ? 1 : 0, teamSize: 3 }),
            enemyLevel: 1 + Math.min(3, Math.floor(s.wins / 5)), coins: 45 + Math.floor(Math.random() * 45),
            pack: Math.random() < 0.35 ? "poco" : null, kind: "ladron",
            winLine: "¡Ay! Está bien, me voy… qué buenos son.", loseLine: "Jeje, gracias por las monedas.", canFlee: true,
            strength: s.wins >= 10 ? 1 : 0.85, difficulty: s.wins >= 10 ? "Difícil" : "Normal", heals: s.wins >= 6, enemyEvo: s.wins >= 10 ? 1 : 0,
          }) },
        { label: "🏃 Salir corriendo", fn: () => { setDialogue(null); showToast("Escaparon del ladrón 🏃"); } },
      ]);
    } else {
      const names = ["Retador Iván", "Retadora Paula", "Retador Santi", "Retadora Luna"];
      const name = names[Math.floor(Math.random() * names.length)] as string;
      say([
        npcLine(name, "¡Eh, ustedes! Se dice que son los nuevos duelistas. ¿Un duelo rápido?"),
        dz("¡Va! Así se conoce gente en este pueblo jaja."),
      ], [
        { label: "⚔️ Aceptar el duelo", fn: () => startBattle({
            name, title: "Retador callejero",
            teamIds: rivalTeam({ ...(RIVALS[0] as Rival), tier: s.wins >= 12 ? 2 : s.wins >= 5 ? 1 : 0, teamSize: 3 }),
            enemyLevel: 1 + Math.min(3, Math.floor(s.wins / 6)), coins: 30 + Math.floor(Math.random() * 35),
            pack: Math.random() < 0.3 ? "comun" : null, kind: "retador",
            winLine: "¡Qué buen duelo! Nos vemos por el pueblo.", loseLine: "Jeje, practiquen y vuelvan.", canFlee: true,
            strength: s.wins >= 12 ? 1 : 0.85, difficulty: s.wins >= 12 ? "Difícil" : "Normal", heals: s.wins >= 8, enemyEvo: s.wins >= 12 ? 1 : 0,
          }) },
        { label: "Mejor no", fn: () => setDialogue(null) },
      ]);
    }
  }, [say, startBattle, showToast, buyStoreItem, updateSave, beep]);
  const randomEventRef = useRef(randomEvent);
  randomEventRef.current = randomEvent;

  useEffect(() => {
    if (screen !== "world") return;
    let raf = 0; let last = performance.now(); let uiTimer = 0; let saveTimer = 0; let weatherTimer = 50;
    // ===== Simulación a paso fijo (la cura del temblor) =====
    // El mundo avanza en pasos exactos de 1/60 s, no con el dt variable
    // de cada frame. En cada paso el jugador se desplaza un número
    // ENTERO y CONSTANTE de píxeles del canvas (dirección ajustada a 8
    // rumbos, velocidad por niveles según cuánto empujes el joystick),
    // así la cámara —pegada al jugador y alineada a píxel entero— se
    // mueve siempre igual: nada de pasos 3,4,3,4 px ni de velocidad que
    // persigue al pulgar, que era lo que hacía temblar todo en el A10.
    // Si un frame tarda (30 fps), se dan 2 pasos iguales; si la pantalla
    // va a más de 60 Hz, se repite el mismo estado. Sin subpíxeles.
    const STEP = 1 / 60;
    let acc = 0; let simMs = 0; let lastClockMinute = -1;
    let snappedAng = Number.NaN; // rumbo de 8 direcciones con histéresis
    let lastNpcs: RuntimeNpc[] = [];
    let prevWantsMove = false; // para dar el primer paso en cuanto tocas
    let lastDrawnKey = ""; // en pantallas >60 Hz no se repinta lo mismo
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const canvas = canvasRef.current; const s = saveRef.current;
      if (!canvas || !s) return;
      clockRef.current = (clockRef.current + dt / 0.35) % 1440;
      weatherTimer -= dt;
      if (weatherTimer <= 0) {
        weatherTimer = 70 + Math.random() * 60;
        rainRef.current = Math.random() < 0.3;
        setRainUi(rainRef.current);
      }
      // El reloj del HUD se actualiza poco y solo si cambió el minuto:
      // repintar la interfaz varias veces por segundo robaba frames.
      uiTimer += dt;
      if (uiTimer > 1.2) {
        uiTimer = 0;
        const minute = Math.floor(clockRef.current);
        if (!visualBlockedRef.current && minute !== lastClockMinute) { lastClockMinute = minute; setClockUi(minute); }
      }
      saveTimer += dt;
      if (saveTimer > 45) { saveTimer = 0; void persist(); }
      // Duelo, menú o sobre tapan el pueblo por completo: se ahorra todo el
      // dibujo del mundo (y el paseo de vecinos) hasta volver a verlo.
      if (visualBlockedRef.current) { movingRef.current = false; acc = 0; return; }
      // Tamaño en píxeles CSS pares: el centro de pantalla cae en píxel
      // entero y un cambio de 1 px del contenedor no reescala el canvas.
      const rawW = canvasSizeRef.current.w || window.innerWidth;
      const rawH = canvasSizeRef.current.h || window.innerHeight;
      const W = Math.max(160, Math.floor(rawW / 2) * 2);
      const H = Math.max(120, Math.floor(rawH / 2) * 2);
      // Cámara un poco más alejada que antes (casilla 48→40 en horizontal,
      // 32→24 en vertical, 64→48 en pantallas grandes: se ven ~19x9
      // casillas en el teléfono, como un RPG portátil) sin perder nitidez:
      // el canvas interno va a 2x en pantallas tipo A10 (DPR 2), así la
      // casilla interna mide 80/48 px —múltiplo exacto de 16— y cada
      // píxel de sprite es un bloque entero de píxeles físicos. Nunca se
      // estira el canvas a un tamaño fraccionario.
      const dpr = window.devicePixelRatio || 1;
      const portrait = W < H;
      const bigScreen = Math.min(W / 19, H / 9) >= 58;
      let tileCss = portrait ? 24 : bigScreen ? 48 : 40;
      let scale = 1;
      if (s.quality === "baja") {
        // Baja: canvas 1x (sin detalle extra, ligero para gama baja) y
        // casilla múltiplo de 16 MENOR que antes: horizontal 48→32 px
        // (en un teléfono apaisado se pasa de ~16x7.5 a ~24x11 casillas
        // visibles: la cámara por fin se aleja también en baja, igual
        // que en media/alta en pantallas tipo A10) y vertical 32→16 px.
        // 24 en vertical no sirve: no es múltiplo de 16 y cada píxel de
        // sprite mediría 1.5 px, reescalado fraccionario = temblor.
        // Con 32/16 cada píxel de sprite es 1 o 2 px físicos exactos y
        // los pasos de movimiento siguen siendo enteros constantes.
        tileCss = portrait ? 16 : bigScreen ? 48 : 32; scale = 1;
      } else if (dpr >= 1.5 && W * H <= (s.quality === "alta" ? 900000 : 520000)) {
        scale = 2;
      } else if (tileCss % 16 !== 0) {
        tileCss = 32; // pantalla 1x chica: casilla múltiplo de 16 a 1x
      }
      const IW = W * scale;
      const IH = H * scale;
      if (canvas.width !== IW || canvas.height !== IH) {
        canvas.width = IW; canvas.height = IH;
        canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
        canvas.style.left = `${Math.floor((rawW - W) / 2)}px`;
        canvas.style.top = `${Math.floor((rawH - H) / 2)}px`;
      }
      const tilePx = tileCss * scale; // siempre múltiplo de 16
      if (canvasCtxRef.current?.canvas !== canvas) {
        // desynchronized: el canvas se presenta sin esperar a la
        // composición del navegador; menos latencia al caminar en Android.
        const fresh = canvas.getContext("2d", { alpha: false, desynchronized: true });
        if (!fresh) return;
        canvasCtxRef.current = { canvas, ctx: fresh };
      }
      const ctx = canvasCtxRef.current.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;

      let mx = joyRef.current.x, my = joyRef.current.y;
      const keys = keysRef.current;
      let keyMove = false;
      if (keys.has("arrowleft") || keys.has("a")) { mx -= 1; keyMove = true; }
      if (keys.has("arrowright") || keys.has("d")) { mx += 1; keyMove = true; }
      if (keys.has("arrowup") || keys.has("w")) { my -= 1; keyMove = true; }
      if (keys.has("arrowdown") || keys.has("s")) { my += 1; keyMove = true; }
      const mag = Math.hypot(mx, my);
      const onBike = bikeRef.current && s.hasBike && isOutdoor(posRef.current.map);
      // Zona muerta chiquita (antes 0.18): con empujar ~4 px el personaje
      // ya arranca, sin tener que hundir el pulgar en el joystick.
      const wantsMove = mag > 0.09 && !blockedRef.current;
      // Desplazamiento por paso: vector de píxeles enteros y constante
      // mientras mantengas el rumbo. Dirección a 8 rumbos y velocidad en
      // 3 niveles (empujón corto/medio/fuerte): el temblor del pulgar ya
      // no se traslada a la cámara.
      let stepPxX = 0, stepPxY = 0;
      if (!wantsMove) snappedAng = Number.NaN;
      if (wantsMove) {
        // Histéresis de rumbo: si el pulgar tiembla justo en la frontera
        // entre dos de las 8 direcciones, el rumbo NO alterna cada frame
        // (eso se sentía como temblor de cámara). Solo cambia cuando el
        // ángulo nuevo se aleja de verdad (>~26°) del rumbo actual: un
        // poco menos que antes para que el giro se sienta más rápido.
        const rawAng = Math.atan2(my, mx);
        let ang = Math.round(rawAng / (Math.PI / 4)) * (Math.PI / 4);
        if (!Number.isNaN(snappedAng) && ang !== snappedAng) {
          let diff = Math.abs(rawAng - snappedAng) % (Math.PI * 2);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff < Math.PI / 7) ang = snappedAng;
        }
        snappedAng = ang;
        const ux = Math.round(Math.cos(ang) * 1000) / 1000;
        const uy = Math.round(Math.sin(ang) * 1000) / 1000;
        // Curva más viva: velocidad completa empujando al 70% (antes
        // 85%) y arranque más rápido con empujón corto. La velocidad
        // máxima no cambia, solo se alcanza antes.
        const level = keyMove || mag >= 0.7 ? 1 : mag >= 0.35 ? 0.88 : 0.68;
        const speed = (onBike ? 7.5 : 4.5) * level; // casillas por segundo
        stepPxX = Math.round(ux * speed * tilePx / 60);
        stepPxY = Math.round(uy * speed * tilePx / 60);
        if (stepPxX === 0 && stepPxY === 0) {
          if (Math.abs(mx) >= Math.abs(my)) stepPxX = mx > 0 ? 1 : -1;
          else stepPxY = my > 0 ? 1 : -1;
        }
        if (Math.abs(mx) > Math.abs(my) * 1.12) facingRef.current = mx > 0 ? "right" : "left";
        else if (Math.abs(my) > Math.abs(mx) * 1.12) facingRef.current = my > 0 ? "down" : "up";
      }

      const stepWorld = () => {
        simMs += STEP * 1000;
        const p = posRef.current;
        const ox = p.x, oy = p.y;
        if (stepPxX !== 0 && !collides(p.map, p.x + stepPxX / tilePx, p.y)) p.x += stepPxX / tilePx;
        if (stepPxY !== 0 && !collides(p.map, p.x, p.y + stepPxY / tilePx)) p.y += stepPxY / tilePx;
        const movedDist = Math.hypot(p.x - ox, p.y - oy);
        movingRef.current = movedDist > 0;
        const playerSpeed = movedDist / STEP;
        if (movingRef.current) {
          // la fase de pasos avanza con la distancia real: no patina contra paredes
          walkPhaseRef.current += movedDist * (onBike ? 2.6 : 3.7);
          const trail = trailRef.current;
          const lastPt = trail[trail.length - 1];
          if (!lastPt || Math.hypot(p.x - lastPt.x, p.y - lastPt.y) > 0.07) {
            trail.push({ x: p.x, y: p.y });
            if (trail.length > 140) trail.splice(0, trail.length - 140);
          }
        }
        if (wantsMove && isOutdoor(p.map) && s.giftClaimed) {
          eventTimerRef.current -= STEP;
          if (eventTimerRef.current <= 0) {
            eventTimerRef.current = 75 + Math.random() * 60;
            randomEventRef.current();
          }
        }

        teleportCdRef.current -= STEP;
        if (teleportCdRef.current <= 0 && !blockedRef.current) {
          const cur = posRef.current;
          if (isOutdoor(cur.map)) {
            for (const b of outdoorBuildings(cur.map)) {
              const d = doorOf(b);
              if (Math.hypot(cur.x - d.x, cur.y - d.y) < 0.62) {
                const inter = INTERIORS[b.id];
                if (inter) {
                  posRef.current = { map: b.id, x: inter.w / 2, y: inter.h - 1.6 }; setCurrentMap(b.id);
                  facingRef.current = "up";
                  resetFollower();
                  teleportCdRef.current = 1;
                  beep(440, 0.1, "triangle");
                  showToast(`🏠 ${inter.name}`);
                  void persist();
                }
                break;
              }
            }
          } else {
            const inter = INTERIORS[cur.map];
            if (inter && cur.y > inter.h - 0.95 && Math.abs(cur.x - inter.w / 2) < 1.1) {
              const b = ALL_BUILDINGS.find((x) => x.id === cur.map);
              if (b) {
                const d = doorOf(b);
                const home = buildingHomeMap(b.id);
                posRef.current = { map: home, x: d.x, y: d.y + 0.9 }; setCurrentMap(home);
                facingRef.current = "down";
                resetFollower();
                teleportCdRef.current = 1;
                beep(440, 0.1, "triangle");
                void persist();
              }
            }
          }
        }

        // --- El compañero sigue el rastro: apunta al punto que dejaste ~1.3 casillas
        // atrás, camina con su propio paso en píxeles enteros, se detiene
        // al llegar y espera mirando hacia donde miras tú.
        const pp = posRef.current;
        const fol = followerRef.current;
        const trail = trailRef.current;
        const gap = onBike ? 1.9 : 1.3;
        let tx = pp.x, ty = pp.y, accDist = 0;
        for (let i = trail.length - 1; i > 0; i--) {
          const a = trail[i] as { x: number; y: number };
          const bpt = trail[i - 1] as { x: number; y: number };
          const seg = Math.hypot(a.x - bpt.x, a.y - bpt.y);
          if (accDist + seg >= gap) {
            const tt = seg > 0 ? (gap - accDist) / seg : 0;
            tx = a.x + (bpt.x - a.x) * tt;
            ty = a.y + (bpt.y - a.y) * tt;
            accDist = gap;
            break;
          }
          accDist += seg; tx = bpt.x; ty = bpt.y;
        }
        if (accDist < gap) {
          // Rastro aún corto (recién cargó o cruzó una puerta): el punto de
          // espera queda detrás del jugador según hacia dónde mira, no encima.
          const back = facingRef.current === "up" ? [0, 1] : facingRef.current === "down" ? [0, -1]
            : facingRef.current === "left" ? [1, 0] : [-1, 0];
          const oldest = trail[0] ?? pp;
          tx = oldest.x + (back[0] as number) * (gap - accDist);
          ty = oldest.y + (back[1] as number) * (gap - accDist);
        }
        if (collides(pp.map, tx, ty)) { tx = fol.x; ty = fol.y; } // punto tapado: espera donde está
        const dx = tx - fol.x, dy = ty - fol.y;
        const dist = Math.hypot(dx, dy);
        const distToPlayer = Math.hypot(pp.x - fol.x, pp.y - fol.y);
        if (distToPlayer > 7) {
          resetFollower(); // se quedó muy atrás (puerta, esquina): reaparece detrás
        } else if (dist > 0.07) {
          const base = onBike ? 8.4 : Math.max(3.4, playerSpeed * 1.18);
          const speed = base * Math.min(1, 0.35 + dist / 0.9);
          const wantPx = Math.min(dist, speed * STEP) * tilePx;
          let dxPx = Math.round((dx / dist) * wantPx);
          let dyPx = Math.round((dy / dist) * wantPx);
          if (dxPx === 0 && dyPx === 0) {
            if (Math.abs(dx) >= Math.abs(dy)) dxPx = dx > 0 ? 1 : -1;
            else dyPx = dy > 0 ? 1 : -1;
          }
          const fox = fol.x, foy = fol.y;
          if (dxPx !== 0 && !collides(pp.map, fol.x + dxPx / tilePx, fol.y)) fol.x += dxPx / tilePx;
          if (dyPx !== 0 && !collides(pp.map, fol.x, fol.y + dyPx / tilePx)) fol.y += dyPx / tilePx;
          const folMoved = Math.hypot(fol.x - fox, fol.y - foy);
          fol.moving = folMoved > 0;
          if (fol.moving) {
            fol.phase += folMoved * (onBike ? 2.6 : 3.7);
            if (Math.abs(dx) > Math.abs(dy) * 1.12) fol.facing = dx > 0 ? "right" : "left";
            else if (Math.abs(dy) > Math.abs(dx) * 1.12) fol.facing = dy > 0 ? "down" : "up";
          }
        } else {
          fol.moving = false;
          if (!movingRef.current) fol.facing = facingRef.current;
        }

      };

      // Respuesta inmediata: en el primer frame en que empujas el
      // joystick se da un paso sí o sí. Sin esto, el acumulador de paso
      // fijo podía dejar ese frame en 0 pasos y el personaje arrancaba
      // un frame tarde, que se sentía como que tardaba en reaccionar.
      if (wantsMove && !prevWantsMove) acc = Math.max(acc, STEP);
      prevWantsMove = wantsMove;
      acc += dt;
      let steps = Math.floor(acc / STEP);
      if (steps > 4) { steps = 4; acc = 0; } else acc -= steps * STEP;
      for (let i = 0; i < steps; i++) stepWorld();
      // Vecinos una sola vez por frame (antes una por paso de simulación:
      // a 30 fps eran 2 pasadas completas con colisiones por frame).
      lastNpcs = updateNpcs(posRef.current.map, steps * STEP, npcStateRef.current, blockedRef.current || steps === 0, tilePx);

      // Cámara pegada al jugador, como en Pokémon: el personaje queda fijo
      // al centro y el mundo se desplaza en píxeles enteros constantes.
      camRef.current = { x: posRef.current.x, y: posRef.current.y };

      let target: { kind: string; id: string; label: string } | null = null;
      let bestDist = 1.7;
      for (const n of lastNpcs) {
        const dist = Math.hypot(posRef.current.x - n.x, posRef.current.y - n.y);
        if (dist < bestDist) { bestDist = dist; target = { kind: n.kind, id: n.id, label: `Hablar con ${n.name}` }; }
      }
      const inter = !isOutdoor(posRef.current.map) ? INTERIORS[posRef.current.map] : undefined;
      if (inter) for (const z of inter.zones) {
        const dist = Math.hypot(posRef.current.x - z.x, posRef.current.y - z.y);
        if (dist < bestDist) { bestDist = dist; target = { kind: "zone", id: z.id, label: z.label }; }
      }
      // Parada del camión: con A viajas al otro sitio (pantalla de carga).
      if (isOutdoor(posRef.current.map)) {
        const stop = BUS_STOPS[posRef.current.map];
        if (stop) {
          const dist = Math.hypot(posRef.current.x - stop.x, posRef.current.y - stop.y);
          if (dist < 1.9 && dist < bestDist + 0.4) {
            bestDist = dist;
            target = posRef.current.map === "pueblo"
              ? { kind: "travel", id: "ciudad", label: "Tomar el camión a la ciudad 🚌" }
              : { kind: "travel", id: "pueblo", label: "Tomar el camión al pueblo 🚌" };
          }
        }
      }
      // Rincones secretos: radio corto, para encontrarlos por casualidad
      // al pasar, no desde media plaza. De noche en su caso.
      if (isOutdoor(posRef.current.map)) {
        const isNight = phaseOf(clockRef.current) === "noche";
        for (const spot of SECRET_SPOTS) {
          if (spot.map !== posRef.current.map) continue;
          if (spot.nightOnly && !isNight) continue;
          const dist = Math.hypot(posRef.current.x - spot.x, posRef.current.y - spot.y);
          if (dist < 1.45 && dist < bestDist) { bestDist = dist; target = { kind: "secret", id: spot.id, label: spot.label }; }
        }
      }
      if ((target?.id ?? "") !== (interactRef.current?.id ?? "") || (target?.label ?? "") !== (interactRef.current?.label ?? "")) {
        interactRef.current = target;
        setInteractLabel(target ? target.label : "");
      }

      // Pantallas de más de 60 Hz: entre paso y paso la escena es la
      // misma (o.t no avanza), así que no se repinta el mundo entero
      // para mostrar exactamente el mismo cuadro.
      const drawKey = `${simMs}|${IW}x${IH}|${tilePx}|${posRef.current.map}|${rainRef.current ? 1 : 0}|${phaseOf(clockRef.current)}|${s.quality}|${onBike ? 1 : 0}|${facingRef.current}|${followerRef.current.facing}|${leaderOf(s)}`;
      if (steps === 0 && drawKey === lastDrawnKey) return;
      lastDrawnKey = drawKey;

      drawScene(ctx, IW, IH, {
        map: posRef.current.map, px: posRef.current.x, py: posRef.current.y,
        facing: facingRef.current, walkPhase: walkPhaseRef.current, moving: movingRef.current,
        bike: onBike, leader: leaderOf(s),
        follower: {
          x: followerRef.current.x, y: followerRef.current.y, facing: followerRef.current.facing,
          walkPhase: followerRef.current.phase, moving: followerRef.current.moving, bike: onBike,
        },
        camX: camRef.current?.x ?? posRef.current.x, camY: camRef.current?.y ?? posRef.current.y, tile: tilePx,
        clock: clockRef.current, rain: rainRef.current, quality: s.quality, t: simMs,
        npcs: lastNpcs,
        giftPending: !s.giftClaimed,
        // La veladora aparece ya avanzada la historia; la silueta del
        // lago, solo si ya seguiste las huellas y aún no la encuentras.
        spooky: {
          fountain: s.beatenRivals.length >= 1,
          lake: hasSecret(s, "pista-fuente") && !hasSecret(s, "fantasma"),
          // Ciudad: los ojos del callejón solo ya muy avanzada la
          // historia; la silueta del metro, solo siguiendo el rumor.
          alley: storyProgress(s).beaten >= 6 && storyProgress(s).cityBeaten >= 2 && !hasSecret(s, "nahualito"),
          metro: hasSecret(s, "pista-metro") && !hasSecret(s, "vagoncito"),
        },
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current.add(k);
      if (k === "e" || k === "z" || k === "enter" || k === " ") { e.preventDefault(); doInteract(); }
      if (k === "x" || k === "escape") { e.preventDefault(); doBack(); }
      if (k === "m") setMenu((m) => (m ? null : "coleccion"));
      // C = cambiar de personaje (Deozz ⇄ Danthe), solo caminando por el pueblo.
      if (k === "c" && !blockedRef.current) toggleLeader();
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [doInteract, doBack, toggleLeader]);

  // Tamaño del canvas sin leer el layout en cada frame (eso frena gama baja):
  // un ResizeObserver avisa solo cuando cambia de verdad.
  useEffect(() => {
    if (screen !== "world") return;
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const update = () => { canvasSizeRef.current = { w: parent.clientWidth, h: parent.clientHeight }; };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [screen]);

  if (screen === "loading") {
    return <OneScreen maxWidth="100%"><OneScreen.Fill><div className="flex h-full items-center justify-center bg-[#1b2340] text-white"><div className="text-center"><div className="bob-soft text-6xl">🩷</div><p className="mt-3 font-bold">Cargando tu partida…</p></div></div></OneScreen.Fill></OneScreen>;
  }

  if (screen === "title" || screen === "exited") {
    const s = save;
    return (
      <OneScreen maxWidth="100%"><OneScreen.Fill>
        <div className="relative flex h-full flex-col items-center justify-center overflow-hidden px-4 py-6 text-center" style={{ background: "linear-gradient(180deg,#4db8ec 0 30%,#7fd4f2 30% 46%,#bfeaff 46% 58%,#63b843 58% 60%,#57a82c 60% 100%)" }}>
          <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center gap-1.5" aria-hidden>
            {["#ff4d8d", "#ffd23f", "#3ecf6f", "#3fa7ff", "#b45cff", "#fb8500", "#ff4d8d", "#ffd23f", "#3ecf6f", "#3fa7ff"].map((col, i) => (
              <span key={i} className="block h-7 w-6" style={{ background: col, transform: `translateY(${Math.round(Math.sin(i) * 6)}px)`, boxShadow: "inset 0 -4px 0 rgba(0,0,0,.22)", clipPath: "polygon(0 0,100% 0,100% 82%,82% 100%,62% 82%,38% 100%,18% 82%,0 100%)" }} />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%]" style={{ zIndex: -1, backgroundImage: "repeating-conic-gradient(rgba(255,255,255,.10) 0% 25%, rgba(0,0,0,.06) 0% 50%)", backgroundSize: "32px 32px" }} aria-hidden />
          <h1 className="pop-in text-4xl font-black leading-tight text-[#263238] drop-shadow-[0_2px_0_#fff] sm:text-5xl">
            Ajolotes de <span className="text-[#2196c9]">Deozz</span> y <span className="text-[#e63946]">Danthe</span>
          </h1>
          <p className="mt-1 font-bold text-[#37474f]">Pueblo Xochimilquito y Ciudad Ajolotepec · Duelos de cartas por turnos</p>
          <div className="my-3 flex items-end gap-2">
            {(["ax-0-5", "ax-6-5", "ax-3-4"] as const).map((id, i) => {
              const c = CARD_MAP.get(id) as CardDef;
              return <div key={id} className="bob-soft" style={{ animationDelay: `${i * 0.35}s` }}><AjoloteArt card={c} size={i === 1 ? 130 : 96} /></div>;
            })}
          </div>
          {screen === "exited" ? (
            <>
              <p className="mb-3 rounded-2xl bg-white/85 px-4 py-2 font-bold text-[#263238]">✓ Guardado{lastSavedAt ? ` · ${lastSavedAt}` : ""}. ¡Hasta luego, duelistas!</p>
              <button type="button" onClick={() => void reEnter()} className="flex items-center gap-2.5 rounded-full bg-[#1fb6a6] px-8 py-3.5 text-lg font-black text-white shadow-lg active:scale-95"><PlayIcon /> Volver a entrar</button>
            </>
          ) : hasSave && s ? (
            <>
              <p className="mb-3 rounded-2xl bg-white/85 px-4 py-2 text-sm font-bold text-[#263238]">
                🪙 {s.coins} monedas · ⚔️ {s.wins} victorias · 🃏 {Object.values(s.collection).reduce((a, o) => a + o.count, 0)} cartas
                {s.championBeaten ? " · 🏆 ¡Campeones!" : ""}{lastSavedAt ? ` · 💾 Guardado ${lastSavedAt}` : ""}
              </p>
              <button type="button" onClick={() => { setScreen("world"); showToast("✓ Partida cargada tal cual la dejaste"); }} className="flex items-center gap-2.5 rounded-full bg-[#1fb6a6] px-8 py-3.5 text-lg font-black text-white shadow-lg active:scale-95"><PlayIcon /> Continuar partida</button>
              <button type="button" onClick={toggleLeader} aria-label={`Cambiar a ${leaderName(leaderOf(s) === "danthe" ? "deozz" : "danthe")}`}
                className="mt-3 flex items-center gap-2 rounded-full bg-white/90 py-1.5 pl-1.5 pr-4 text-sm font-black text-[#263238] shadow active:scale-95">
                <span className="flex -space-x-2">
                  <span className={`overflow-hidden rounded-full ring-2 ring-[#2196c9] ${leaderOf(s) === "deozz" ? "" : "opacity-45"}`}><PersonPortrait look={DEOZZ_LOOK} size={26} label="Retrato de Deozz" /></span>
                  <span className={`overflow-hidden rounded-full ring-2 ring-[#e63946] ${leaderOf(s) === "danthe" ? "" : "opacity-45"}`}><PersonPortrait look={DANTHE_LOOK} size={26} label="Retrato de Danthe" /></span>
                </span>
                Controlas a {leaderName(leaderOf(s))} · ⇄ Cambiar a {leaderName(leaderOf(s) === "danthe" ? "deozz" : "danthe")}
              </button>
              <button type="button" onClick={() => setConfirmNewGame(true)} className="mt-3 rounded-full bg-white/80 px-5 py-2 text-sm font-bold text-[#b91c2e] active:scale-95">Reiniciar partida desde 0</button>
            </>
          ) : (
            <button type="button" onClick={startNew} className="flex items-center gap-2.5 rounded-full bg-[#1fb6a6] px-8 py-3.5 text-lg font-black text-white shadow-lg active:scale-95"><PlayIcon /> Empezar la aventura</button>
          )}
          <p className="mt-4 max-w-md text-xs font-semibold text-[#37474f]">Joystick para caminar · Botón A para hablar y entrar · Gira tu teléfono a horizontal para jugar mejor 📱↻<br />El progreso se guarda solo tras cada combate, compra y sobre.</p>
          {confirmNewGame && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div className="pop-in w-full max-w-sm rounded-3xl bg-white p-5 text-center shadow-2xl">
                <div className="text-5xl">🗑️</div>
                <h2 className="mt-2 text-xl font-black text-[#263238]">¿Reiniciar desde 0?</h2>
                <p className="mt-1 text-sm font-semibold text-[#546e7a]">Se borran cartas, monedas y todo el progreso guardado. Empezarán otra vez con 0 monedas en Pueblo Xochimilquito.</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => setConfirmNewGame(false)} className="flex-1 rounded-full bg-[#eceff1] py-3 font-black text-[#263238] active:scale-95">Cancelar</button>
                  <button type="button" onClick={() => void resetAndStart()} className="flex-1 rounded-full bg-[#e63946] py-3 font-black text-white active:scale-95">Sí, empezar de cero</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </OneScreen.Fill></OneScreen>
    );
  }

  const s = save as SaveState;
  const leader = leaderOf(s);
  const otherLeader: Leader = leader === "danthe" ? "deozz" : "danthe";
  const phase = phaseOf(clockUi);
  const phaseIcon = phase === "dia" ? "☀️" : phase === "noche" ? "🌙" : "🌇";
  const hh = Math.floor(clockUi / 60), mm = Math.floor(clockUi % 60);
  const story = storyProgress(s);
  const objective = !s.giftClaimed
    ? "🩷 Capítulo 1: ve a la Tienda de Don Paco a elegir tu primer ajolote"
    : s.wins === 0
      ? "⚔️ Capítulo 1: gana tu primer duelo (Lupita o Beto, fáciles) y junta monedas"
      : story.beaten >= 2 && (s.cityVisits ?? 0) === 0
        ? "🚌 Capítulo 3: toma el camión al sur del pueblo y conoce Ciudad Ajolotepec"
        : story.cityChampionBeaten
          ? "🏆 Campeones del pueblo y de la ciudad: modo libre sin límite"
          : story.beaten >= 11
            ? "👑 ¡Gran final urbana! Valentina te espera en la Arena Ciudad"
            : story.freeMode && story.beaten < 9
              ? "🏆 Modo libre · La liga de Ciudad Ajolotepec sigue abierta 🚌"
              : story.next && story.next.id !== "final"
                ? `📖 ${story.chapter.chapter} · Vence a ${story.next.req} rival${story.next.req === 1 ? "" : "es"} para avanzar la historia`
                : "👑 ¡Reto final! Ximena te espera en el Centro de Duelos";

  return (
    <OneScreen maxWidth="100%"><OneScreen.Fill>
      <div className="relative h-full w-full select-none overflow-hidden bg-[#2e6b34]">
        <canvas ref={canvasRef} className="pixel-canvas absolute left-0 top-0" aria-label={currentMap === "ciudad" ? "Ciudad Ajolotepec en pixelart 2D" : "Pueblo Xochimilquito en pixelart 2D"} />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
          <div className="flex flex-col items-start gap-1.5">
            <div className="flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 font-black text-[#ffd23f]">🪙 {s.coins}</div>
            <button type="button" disabled={saveStatus === "saving"} onClick={() => void manualSave()} aria-label="Guardar partida ahora"
              className="rounded-full bg-[#1fb6a6] px-3.5 py-1.5 text-[13px] font-black text-white shadow active:scale-95 disabled:opacity-60">
              {saveStatus === "saving" ? "💾 Guardando…" : "💾 Guardar"}
            </button>
            <div aria-live="polite" className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${saveStatus === "error" ? "bg-[#e63946] text-white" : "bg-black/45 text-white"}`}>
              {saveStatus === "error" ? "⚠️ Sin guardar — toca Guardar" : lastSavedAt ? `✓ Guardado ${lastSavedAt}` : "Guardado automático activo"}
            </div>
            {!dialogue && !menu && !battle && packQueue.length === 0 && !starterPick && (
              <button type="button" onClick={toggleLeader} aria-label={`Cambiar a ${leaderName(otherLeader)}`}
                title={`Ahora controlas a ${leaderName(leader)}. Toca para cambiar a ${leaderName(otherLeader)} (tecla C).`}
                className="flex items-center gap-1.5 rounded-full bg-black/55 py-1 pl-1.5 pr-3 text-white shadow active:scale-95">
                <span className="flex shrink-0 -space-x-2">
                  <span className={`overflow-hidden rounded-full ring-2 ring-[#2196c9] ${leader === "deozz" ? "" : "opacity-45"}`}><PersonPortrait look={DEOZZ_LOOK} size={22} label="Retrato de Deozz" /></span>
                  <span className={`overflow-hidden rounded-full ring-2 ring-[#e63946] ${leader === "danthe" ? "" : "opacity-45"}`}><PersonPortrait look={DANTHE_LOOK} size={22} label="Retrato de Danthe" /></span>
                </span>
                <span className="whitespace-nowrap text-xs font-black">⇄ a {leaderName(otherLeader)}</span>
              </button>
            )}
          </div>
          <div className="hidden max-w-[46%] rounded-2xl bg-white/90 px-3 py-1.5 text-center text-[13px] font-bold text-[#263238] shadow sm:block">{objective}</div>
          <div className="flex items-center gap-1.5">
            <div className="rounded-full bg-black/55 px-3 py-1.5 text-sm font-bold text-white">{phaseIcon} {String(hh).padStart(2, "0")}:{String(mm).padStart(2, "0")}{rainUi ? " 🌧️" : ""}</div>
            <button type="button" aria-label="Abrir menú" onClick={() => { beep(700, 0.06, "triangle"); setMenu("coleccion"); }} className="rounded-full bg-[#ffb020] px-4 py-2 font-black text-[#263238] shadow active:scale-95">☰ Menú</button>
          </div>
        </div>
        <div className="absolute inset-x-0 top-[128px] flex justify-center sm:hidden">
          <div className="max-w-[92%] rounded-2xl bg-white/90 px-3 py-1 text-center text-xs font-bold text-[#263238] shadow">{objective}</div>
        </div>
        {toast && <div className="pop-in pointer-events-none absolute inset-x-0 top-[162px] flex justify-center sm:top-32"><div className="rounded-full bg-[#263238]/95 px-4 py-2 font-bold text-white shadow-lg">{toast}</div></div>}
        {interactLabel && !dialogue && !menu && !battle && (
          <div className="pointer-events-none absolute inset-x-0 bottom-36 flex justify-center">
            <button type="button" onClick={doInteract} className="pop-in pointer-events-auto rounded-full bg-white px-4 py-2 font-black text-[#263238] shadow-xl ring-4 ring-[#1fb6a6]/60 active:scale-95">🅰 {interactLabel}</button>
          </div>
        )}
        {!battle && (
          <>
            <Joystick joyRef={joyRef} />
            <div className="absolute bottom-5 right-4 z-[60] flex items-end gap-3">
              {s.hasBike && (
                <button type="button" aria-label={bikeOn ? "Bajarse de la bici" : "Subirse a la bici"} onClick={() => { setBikeOn(!bikeOn); beep(980, 0.08, "triangle"); }}
                  className={`mb-16 flex h-12 w-12 items-center justify-center rounded-full text-2xl shadow-lg active:scale-90 ${bikeOn ? "bg-[#1fb6a6]" : "bg-white/90"}`}>🚲</button>
              )}
              <button type="button" aria-label="Botón B: cancelar o volver atrás" onClick={doBack}
                className="mb-1 flex h-14 w-14 items-center justify-center rounded-full bg-[#e63946] text-xl font-black text-white shadow-xl ring-4 ring-white/50 active:scale-90">B</button>
              <button type="button" aria-label="Botón A: interactuar" onClick={doInteract}
                className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#1fb6a6] text-2xl font-black text-white shadow-xl ring-4 ring-white/50 active:scale-90">A</button>
            </div>
          </>
        )}
        {travel && (
          <div className="absolute inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-[#1b2340] px-6 text-center" role="status" aria-label={travel.title}>
            <div className="pointer-events-none absolute inset-x-0 top-[16%] flex justify-center gap-1.5" aria-hidden>
              {["#ff4d8d", "#ffd23f", "#3ecf6f", "#3fa7ff", "#b45cff", "#fb8500", "#ff4d8d", "#ffd23f"].map((col, i) => (
                <span key={i} className="block h-6 w-5" style={{ background: col, transform: `translateY(${Math.round(Math.sin(i) * 5)}px)`, clipPath: "polygon(0 0,100% 0,100% 82%,82% 100%,62% 82%,38% 100%,18% 82%,0 100%)" }} />
              ))}
            </div>
            <div className="bus-bounce text-7xl" aria-hidden>{travel.via === "metro" ? "🚇" : "🚌"}</div>
            <h2 className="mt-3 text-2xl font-black text-white">{travel.title}</h2>
            <p className="mt-1 max-w-md text-sm font-bold text-[#aee3ff]">{travel.tip}</p>
            <div className="mt-5 h-3.5 w-full max-w-sm overflow-hidden rounded-full bg-white/20" aria-hidden>
              <div className="travel-bar h-full rounded-full bg-[#1fb6a6]" />
            </div>
            <p className="mt-2 text-xs font-black tracking-wide text-white/70">CARGANDO EL SITIO…</p>
            <div className="road-stripes pointer-events-none absolute inset-x-0 bottom-[14%] h-3" aria-hidden />
          </div>
        )}
        {dialogue && <DialogueBox dialogue={dialogue} idx={dlgIdx} onAdvance={advanceDialogue} />}
        {menu && (
          <MenuOverlay
            tab={menu} setTab={setMenu} save={s} updateSave={updateSave}
            close={() => setMenu(null)} showToast={showToast} beep={beep}
            onRestore={(parsed) => {
              saveRef.current = parsed; setSave(parsed);
              posRef.current = { map: parsed.map, x: parsed.x, y: parsed.y }; setCurrentMap(parsed.map);
              clockRef.current = parsed.clock; setClockUi(parsed.clock);
              camRef.current = null; resetFollower();
              void persist();
            }}
            onBuyPack={(rarity) => {
              const price = PACK_PRICE[rarity];
              if ((saveRef.current?.coins ?? 0) < price) { showToast("No te alcanzan las monedas 🪙 ¡A duelar!"); return; }
              updateSave((x) => { x.coins -= price; }, true);
              const reveal = applyPack(rarity, `🎴 Sobre ${RARITY_LABEL[rarity]}`);
              setMenu(null);
              setPackQueue((q) => [...q, reveal]);
            }}
            onManualSave={manualSave} lastSavedAt={lastSavedAt} saveStatus={saveStatus}
            onSaveAndExit={() => void exitGame()}
            onReset={resetAndStart}
          />
        )}
        {starterPick && (
          <StarterPick step={starterPick.step} takenId={starterPick.first} onPick={chooseStarter} />
        )}
        {packQueue.length > 0 && (
          <PackOpening key={`${packQueue[0]?.label}-${packQueue.length}`} reveal={packQueue[0] as PackReveal} onClose={closePack} beep={beep} remaining={packQueue.length - 1} save={s} />
        )}
        {battle && <BattleView key={battleSeq} config={battle} save={s} onFinish={finishBattle} onConsume={consumeSupport} beep={beep} />}
      </div>
    </OneScreen.Fill></OneScreen>
  );
}

function rivalTierHint(tier: number): string {
  return ["Soy de los rivales tranquilos del pueblo. Ideal para empezar.",
    "Ya traigo cartas poco comunes. No vengan con equipo de papel, jaja.",
    "En el centro traemos cartas raras. Vengan preparados.",
    "Mi equipo es épico. Sin mejoras, no pasan.",
    "Equipo legendario y exótico. Solo campeones."][tier] ?? "";
}

interface RuntimeNpc {
  id: string; name: string; color: string; hat: string; x: number; y: number; kind: string;
  facing: Facing; phase: number; moving: boolean;
}
interface NpcState {
  x: number; y: number; tx: number; ty: number; wait: number;
  facing: Facing; phase: number; moving: boolean;
  remX: number; remY: number; // resto subpíxel acumulado (ver updateNpcs)
}

// Vecinos y rivales pasean de verdad: caminan a un punto cercano con su
// ciclo de pasos, se detienen un rato mirando a un lado y luego siguen.
// Nada de flotar en el sitio con rebote.
interface NpcHome { id: string; name: string; color: string; hat: string; x: number; y: number; kind: string; radius: number; speed: number }
const NPC_HOMES = new Map<string, NpcHome[]>();
function npcHomes(map: string): NpcHome[] {
  const cached = NPC_HOMES.get(map);
  if (cached) return cached;
  const homes: NpcHome[] = [];
  for (const r of RIVALS) {
    if (r.map !== map) continue;
    // En interiores el paseo es corto y lejos de muebles: nadie se sube
    // a peceras, arena ni mostradores al deambular.
    homes.push({ id: r.id, name: r.name, color: r.color, hat: r.hat, x: r.x, y: r.y, kind: "rival", radius: isOutdoor(map) ? 1.25 : map === "ajolotario" ? 0.35 : 0.45, speed: 0.95 });
  }
  for (const v of VECINOS) {
    if ((v.map ?? "pueblo") !== map) continue;
    homes.push({ id: v.id, name: v.name, color: v.color, hat: v.hat, x: v.x, y: v.y, kind: "vecino", radius: 1.5, speed: 0.85 });
  }
  const inter = INTERIORS[map];
  if (inter) for (const n of inter.npcs) {
    homes.push({ id: n.id, name: n.name, color: n.color, hat: n.hat, x: n.x, y: n.y, kind: "npc", radius: 0, speed: 0 });
  }
  NPC_HOMES.set(map, homes);
  return homes;
}
function updateNpcs(map: string, dt: number, states: Map<string, NpcState>, paused: boolean, tilePx: number): RuntimeNpc[] {
  const homes = npcHomes(map);

  return homes.map((home) => {
    const key = `${map}:${home.id}`;
    let st = states.get(key);
    if (!st) {
      st = {
        x: home.x, y: home.y, tx: home.x, ty: home.y,
        wait: 0.6 + Math.random() * 2.4,
        facing: "down", phase: Math.random() * Math.PI * 2, moving: false,
        remX: 0, remY: 0,
      };
      states.set(key, st);
    }
    if (!paused && home.radius > 0) {
      if (st.wait > 0) {
        st.wait -= dt;
        st.moving = false;
        if (st.wait <= 0) {
          const a = Math.random() * Math.PI * 2;
          const rr2 = home.radius * (0.35 + Math.random() * 0.65);
          st.tx = home.x + Math.cos(a) * rr2;
          st.ty = home.y + Math.sin(a) * rr2 * 0.75;
        }
      } else {
        const dx = st.tx - st.x, dy = st.ty - st.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.06) {
          st.moving = false;
          st.wait = 1.4 + Math.random() * 3.2;
          const dirs: Facing[] = ["down", "left", "right", "down"];
          st.facing = dirs[Math.floor(Math.random() * dirs.length)] ?? "down";
        } else {
          // Desplazamiento en píxeles enteros con resto acumulado: la
          // posición siempre cae en píxel entero del canvas (sin
          // subpíxel que tiemble) y la velocidad media es la de siempre.
          const stepPx = Math.min(dist, home.speed * dt) * tilePx;
          const wantX = (dx / dist) * stepPx + st.remX;
          const wantY = (dy / dist) * stepPx + st.remY;
          const pxX = Math.round(wantX), pxY = Math.round(wantY);
          st.remX = wantX - pxX; st.remY = wantY - pxY;
          const ox = st.x, oy = st.y;
          if (pxX !== 0 && !collides(map, st.x + pxX / tilePx, st.y)) st.x += pxX / tilePx;
          if (pxY !== 0 && !collides(map, st.x, st.y + pxY / tilePx)) st.y += pxY / tilePx;
          const moved = Math.hypot(st.x - ox, st.y - oy);
          const wanted = Math.hypot(pxX, pxY) / tilePx;
          if (wanted > 0 && moved < wanted * 0.25) {
            // chocó con algo: se detiene y luego elige otro rumbo
            st.moving = false;
            st.wait = 0.8 + Math.random() * 1.6;
            st.remX = 0; st.remY = 0;
          } else {
            st.moving = true;
            st.phase += moved * 3.7;
            if (Math.abs(dx) > Math.abs(dy) * 1.1) st.facing = dx > 0 ? "right" : "left";
            else if (Math.abs(dy) > Math.abs(dx) * 1.1) st.facing = dy > 0 ? "down" : "up";
          }
        }
      }
    } else {
      st.moving = false;
    }
    return {
      id: home.id, name: home.name, color: home.color, hat: home.hat,
      x: st.x, y: st.y, kind: home.kind,
      facing: st.facing, phase: st.phase, moving: st.moving,
    };
  });
}

function PlayIcon() {
  return (
    <span
      aria-hidden
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white shadow-[inset_0_-2px_4px_rgba(0,0,0,.18),0_2px_5px_rgba(0,0,0,.25)]"
    >
      <svg width="13" height="15" viewBox="0 0 13 15" fill="none" aria-hidden>
        <path
          d="M2.2 1.9c0-.9 1-1.5 1.8-1L11.6 6c.8.5.8 1.6 0 2.1L4 14.1c-.8.5-1.8-.1-1.8-1V1.9Z"
          fill="#0e8f81"
        />
      </svg>
    </span>
  );
}

function Joystick({ joyRef }: { joyRef: React.RefObject<{ x: number; y: number }> }) {
  const [active, setActive] = useState(false);
  const baseRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<number | null>(null);
  // Centro medido una sola vez al tocar: leer el layout
  // (getBoundingClientRect) y repintar React en cada pointermove
  // robaba frames justo mientras caminabas. Ahora la palanca se mueve
  // directo por estilo y el valor va al ref al instante.
  const centerRef = useRef({ x: 0, y: 0 });
  const R = 40;
  const handle = (clientX: number, clientY: number) => {
    let dx = clientX - centerRef.current.x;
    let dy = clientY - centerRef.current.y;
    const d = Math.hypot(dx, dy);
    if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
    const knob = knobRef.current;
    if (knob) knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (joyRef.current) { joyRef.current.x = dx / R; joyRef.current.y = dy / R; }
  };
  const release = () => {
    activeRef.current = null;
    setActive(false);
    const knob = knobRef.current;
    if (knob) {
      knob.style.transition = "transform .22s cubic-bezier(.2,1.6,.4,1), box-shadow .15s ease";
      knob.style.transform = "translate(0px, 0px)";
    }
    if (joyRef.current) { joyRef.current.x = 0; joyRef.current.y = 0; }
  };
  const chevron = (rotate: number) => (
    <svg
      width="13" height="9" viewBox="0 0 13 9" aria-hidden
      style={{ transform: `rotate(${rotate}deg)`, opacity: active ? 0.95 : 0.55 }}
    >
      <path d="M1.5 7.5 6.5 2 11.5 7.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <div ref={baseRef} role="application" aria-label="Joystick para caminar"
      className="absolute bottom-[14px] left-4 flex h-[118px] w-[118px] touch-none items-center justify-center rounded-full"
      style={{
        background: "radial-gradient(circle at 50% 38%, rgba(38,50,56,.42), rgba(18,26,34,.58) 72%)",
        boxShadow: active
          ? "inset 0 2px 10px rgba(0,0,0,.55), inset 0 0 0 2px rgba(31,182,166,.85), 0 0 18px rgba(31,182,166,.45), 0 6px 16px rgba(0,0,0,.35)"
          : "inset 0 2px 10px rgba(0,0,0,.55), inset 0 0 0 2px rgba(255,255,255,.4), 0 6px 16px rgba(0,0,0,.3)",
        transition: "box-shadow .18s ease",
      }}
      onPointerDown={(e) => {
        activeRef.current = e.pointerId; setActive(true);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        const rect = e.currentTarget.getBoundingClientRect();
        centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        const knob = knobRef.current;
        if (knob) knob.style.transition = "box-shadow .15s ease";
        handle(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activeRef.current !== e.pointerId) return;
        // El punto más reciente de los eventos agrupados por Android:
        // sin esto el personaje persigue una posición vieja del dedo.
        const pts = e.nativeEvent.getCoalescedEvents?.();
        const last = pts && pts.length > 0 ? pts[pts.length - 1] : undefined;
        handle(last ? last.clientX : e.clientX, last ? last.clientY : e.clientY);
      }}
      onPointerUp={release} onPointerCancel={release}>
      {/* guías de dirección */}
      <div className="pointer-events-none absolute left-1/2 top-[7px] -translate-x-1/2">{chevron(0)}</div>
      <div className="pointer-events-none absolute bottom-[7px] left-1/2 -translate-x-1/2">{chevron(180)}</div>
      <div className="pointer-events-none absolute left-[7px] top-1/2 -translate-y-1/2">{chevron(-90)}</div>
      <div className="pointer-events-none absolute right-[7px] top-1/2 -translate-y-1/2">{chevron(90)}</div>
      {/* cuenca central */}
      <div className="pointer-events-none absolute h-[74px] w-[74px] rounded-full"
        style={{ background: "radial-gradient(circle at 50% 42%, rgba(0,0,0,.38), rgba(0,0,0,.12) 70%)", boxShadow: "inset 0 3px 8px rgba(0,0,0,.5), inset 0 -1px 2px rgba(255,255,255,.25)" }} />
      {/* palanca */}
      <div
        ref={knobRef}
        className="pointer-events-none relative flex h-14 w-14 items-center justify-center rounded-full will-change-transform"
        style={{
          background: "radial-gradient(circle at 34% 28%, #ffffff 0%, #eef4f6 42%, #c3d2d9 78%, #9db4bf 100%)",
          boxShadow: active
            ? "0 7px 14px rgba(0,0,0,.45), inset 0 -4px 7px rgba(70,100,115,.45), inset 0 2px 3px rgba(255,255,255,.9), 0 0 0 2px rgba(31,182,166,.7)"
            : "0 6px 12px rgba(0,0,0,.4), inset 0 -4px 7px rgba(70,100,115,.45), inset 0 2px 3px rgba(255,255,255,.9)",
        }}
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full"
          style={{ background: "radial-gradient(circle at 42% 34%, #35c9b8, #149a8a 72%)", boxShadow: "inset 0 2px 4px rgba(255,255,255,.55), inset 0 -3px 5px rgba(0,70,60,.5)" }}>
          <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden>
            <circle cx="8.5" cy="8.5" r="2.1" fill="rgba(255,255,255,.95)" />
            <circle cx="8.5" cy="2.6" r="1.35" fill="rgba(255,255,255,.75)" />
            <circle cx="8.5" cy="14.4" r="1.35" fill="rgba(255,255,255,.75)" />
            <circle cx="2.6" cy="8.5" r="1.35" fill="rgba(255,255,255,.75)" />
            <circle cx="14.4" cy="8.5" r="1.35" fill="rgba(255,255,255,.75)" />
          </svg>
        </div>
        <div className="absolute left-[13px] top-[8px] h-[10px] w-[16px] rounded-full bg-white/70 blur-[2px]" aria-hidden />
      </div>
    </div>
  );
}

function DialogueBox({ dialogue, idx, onAdvance }: { dialogue: Dialogue; idx: number; onAdvance: () => void }) {
  const line = dialogue.lines[idx] ?? (dialogue.lines[dialogue.lines.length - 1] as Line);
  const isLast = idx >= dialogue.lines.length - 1;
  const color = WHO_COLOR[line.who] ?? "#e8930c";
  const look = lookForName(line.who);
  return (
    <div className="absolute inset-x-0 bottom-0 z-40 flex justify-center p-3">
      <div className="pop-in w-full max-w-2xl rounded-md bg-[#fffdf5] p-4" style={{ boxShadow: `inset 0 0 0 3px #263238, inset 0 0 0 6px #fffdf5, inset 0 0 0 9px ${color}, 6px 6px 0 rgba(0,0,0,.35)` }}>
        <div className="flex items-start gap-3">
          {look && (
            <div className="shrink-0 overflow-hidden rounded-sm" style={{ boxShadow: `0 0 0 3px #263238, 3px 3px 0 rgba(0,0,0,.3)` }}>
              <PersonPortrait look={look} size={62} label={`Retrato de ${line.who}`} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="mb-1 inline-block rounded-sm px-3 py-0.5 text-sm font-black text-white" style={{ background: color, boxShadow: "3px 3px 0 rgba(38,50,56,.35)" }}>{line.who}</div>
            <p className="min-h-[48px] text-[17px] font-semibold leading-snug text-[#263238]">{line.text}</p>
          </div>
        </div>
        <div className="mt-1 text-[11px] font-bold text-[#90a4ae]">🅰 confirmar · 🅱 cancelar / volver</div>
        {isLast && dialogue.choices ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {dialogue.choices.map((ch) => (
              <button key={ch.label} type="button" onClick={ch.fn} className="rounded-full bg-[#1fb6a6] px-4 py-2.5 font-black text-white shadow active:scale-95">{ch.label}</button>
            ))}
          </div>
        ) : (
          <button type="button" onClick={onAdvance} className="mt-1 w-full rounded-full bg-[#eceff1] py-2 font-black text-[#263238] active:scale-[.98]">
            {isLast ? "Cerrar ▼" : "Siguiente ▼"}
          </button>
        )}
      </div>
    </div>
  );
}

// Elección del ajolote inicial en la tienda de Don Paco: 8 comunes, uno
// por tipo. Primero elige Deozz y luego Danthe elige el suyo (distinto).
function StarterPick({ step, takenId, onPick }: { step: 0 | 1; takenId: string | null; onPick: (id: string) => void }) {
  const who = step === 0 ? "Deozz" : "Danthe";
  const whoColor = step === 0 ? "#2196c9" : "#e63946";
  return (
    <div className="absolute inset-0 z-50 overflow-y-auto p-3" style={{ background: "linear-gradient(180deg,#ffe9c9 0%,#fff6e0 40%,#ffe3ee 100%)" }}>
      <div className="mx-auto max-w-4xl text-center">
        <div className="pop-in rounded-3xl bg-white/90 px-4 py-3 shadow-lg">
          <div className="flex items-center justify-center gap-2.5">
            <span className="overflow-hidden rounded-full ring-2" style={{ ["--tw-ring-color" as string]: whoColor }}>
              <PersonPortrait look={step === 0 ? DEOZZ_LOOK : DANTHE_LOOK} size={44} label={`Retrato de ${who}`} />
            </span>
            <h2 className="text-xl font-black text-[#263238] sm:text-2xl">
              <span style={{ color: whoColor }}>{who}</span>, elige tu ajolote
            </h2>
          </div>
          <p className="mt-1 text-sm font-bold text-[#546e7a]">
            {step === 0
              ? "Don Paco les deja escoger un ajolote común a cada uno. Toca el que más te guste: cada uno es de un tipo distinto."
              : "Ahora Danthe elige el suyo. Piensa en la ventaja de tipo: Agua vence a Fuego, Fuego a Planta, Planta a Agua…"}
          </p>
          <div className="mt-2 flex justify-center gap-1.5 text-xs font-black">
            <span className={`rounded-full px-3 py-1 ${step === 0 ? "bg-[#2196c9] text-white" : "bg-[#e0f7f4] text-[#0b7a6e]"}`}>{step === 0 ? "1 · Deozz elige" : "✓ Deozz ya eligió"}</span>
            <span className={`rounded-full px-3 py-1 ${step === 1 ? "bg-[#e63946] text-white" : "bg-[#eceff1] text-[#78909c]"}`}>2 · Danthe elige</span>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 pb-2 sm:grid-cols-4">
          {STARTER_IDS.map((id) => {
            const card = CARD_MAP.get(id) as CardDef;
            const taken = id === takenId;
            return (
              <button key={id} type="button" disabled={taken} onClick={() => onPick(id)}
                aria-label={taken ? `${card.name}, ya lo eligió Deozz` : `Elegir a ${card.name}, tipo ${card.type}, para ${who}`}
                className={`relative text-left transition active:scale-95 ${taken ? "opacity-45 grayscale" : "hover:-translate-y-0.5"}`}>
                <CardView card={card} small />
                <span className={`mt-1 block rounded-full py-1.5 text-center text-sm font-black text-white shadow ${taken ? "bg-[#90a4ae]" : ""}`}
                  style={taken ? undefined : { background: whoColor }}>
                  {taken ? "✓ De Deozz" : `Elegir para ${who}`}
                </span>
              </button>
            );
          })}
        </div>
        <p className="pb-1 text-xs font-bold text-[#78909c]">Empiezan con 0 monedas: duelen para ganar monedas y comprar sobres en esta misma tienda 🪙</p>
      </div>
    </div>
  );
}

function PackOpening({ reveal, onClose, beep, remaining, save }: { reveal: PackReveal; onClose: () => void; beep: (f: number, d?: number, t?: OscillatorType) => void; remaining: number; save: SaveState }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    setShown(0);
    const timers = reveal.cards.map((_, i) => setTimeout(() => { setShown(i + 1); beep(620 + i * 90, 0.09, "triangle"); }, 420 * (i + 1)));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal]);
  const allShown = shown >= reveal.cards.length;
  return (
    <div className="absolute inset-0 z-50 overflow-y-auto bg-[#1b2340]/95 p-4">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="pop-in text-2xl font-black text-white sm:text-3xl">{reveal.label}</h2>
        <p className="mb-3 font-bold text-[#aee3ff]">{allShown ? "¡Qué buenas cartas!" : "Abriendo sobre… 🎴"}{remaining > 0 ? ` · Queda ${remaining} sobre más` : ""}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {reveal.cards.map((id, i) => {
            const card = CARD_MAP.get(id) as CardDef;
            if (i >= shown) {
              return <div key={i} className="flex min-h-[150px] items-center justify-center rounded-2xl bg-gradient-to-br from-[#2b6cff] to-[#b45cff] text-5xl shadow-lg ring-4 ring-white/25">🩷</div>;
            }
            return (
              <div key={i} className="flip-in relative">
                {reveal.newFlags[i] && <div className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#e63946] px-3 py-0.5 text-xs font-black text-white shadow">¡NUEVA!</div>}
                <CardView card={card} small locked={!!(FUSION_UNLOCK[card.id] && !storyProgress(save)[FUSION_UNLOCK[card.id]?.key as "fusionRio"])} />
              </div>
            );
          })}
        </div>
        <button type="button" disabled={!allShown} onClick={onClose}
          className="mt-4 rounded-full bg-[#1fb6a6] px-8 py-3 text-lg font-black text-white shadow-lg active:scale-95 disabled:opacity-40">
          {allShown ? "✓ Recoger cartas (guardado automático)" : "Espera…"}
        </button>
      </div>
    </div>
  );
}

// ---------- Batalla por turnos ----------
interface Fighter {
  card: CardDef; level: number; hp: number; maxHp: number; atk: number; sp: number;
  shield: boolean; burn: number; atkBuff: number; fused: boolean; gone: boolean;
  heal: number; powerHealed: boolean; evo: number;
}
function makeFighter(cardId: string, level: number, strength = 1, evo = 0): Fighter {
  const card = CARD_MAP.get(cardId) as CardDef;
  const st = cardStats(card, level, evo);
  // La fuerza del rival escala sus stats: Lupita y Beto pegan y aguantan
  // menos (duelo fácil y corto); la campeona, más que su carta.
  const hp = Math.max(20, Math.round(st.hp * strength));
  return {
    card, level, hp, maxHp: hp,
    atk: Math.max(5, Math.round(st.atk * strength)),
    sp: Math.max(7, Math.round(st.sp * strength)),
    shield: false, burn: 0, atkBuff: 0, fused: false, gone: false,
    heal: Math.round(card.heal * strength * (1 + (level - 1) * 0.09) * (1 + evo * 0.18)),
    powerHealed: false, evo,
  };
}

// ---------- Fondo de combate según el lugar ----------
// Interior (tienda/mercado/ajolotario/centro/casa): se ve ese interior.
// Pueblo: lago, plaza, calle o afueras según tu posición, con la hora
// del juego (día/amanecer/atardecer/noche) y lluvia si está lloviendo.
// Todo son divs estáticos con degradados: cero animaciones nuevas y
// cero costo por frame, para que el A10 ni lo note.
interface BattleScene { map: string; x: number; y: number; phase: string; rain: boolean }
type BattleArea = "lago" | "plaza" | "calle" | "campo";
function battleAreaOf(x: number, y: number): BattleArea {
  if (x >= 28.5 && y >= 18.5) return "lago";
  if (x >= 14.5 && x <= 31 && y >= 10.5 && y <= 21.5) return "plaza";
  if (y < 11.5) return "calle";
  return "campo";
}
function battlePlaceLabel(scene: BattleScene): string {
  const inter = INTERIORS[scene.map];
  if (inter) return inter.name;
  if (scene.map === "ciudad") {
    return scene.y >= 23 && scene.x >= 16 && scene.x <= 40 ? "Parque de Ciudad Ajolotepec" : "Avenida de Ciudad Ajolotepec";
  }
  return { lago: "Lago de Xochimilquito", plaza: "Plaza del pueblo", calle: "Calle del pueblo", campo: "Afueras del pueblo" }[battleAreaOf(scene.x, scene.y)];
}
const SKY: Record<string, { sky: string; far: string; ground: string; ground2: string; sun: string }> = {
  dia: { sky: "linear-gradient(180deg,#3fa9e0 0%,#7fd4f2 45%,#c8efff 62%)", far: "#8fd14f", ground: "#63b843", ground2: "#57a82c", sun: "#fff3b3" },
  amanecer: { sky: "linear-gradient(180deg,#8a7bd8 0%,#ffb3c8 38%,#ffe3b3 62%)", far: "#a8c686", ground: "#74b84f", ground2: "#679e42", sun: "#ffd9a0" },
  atardecer: { sky: "linear-gradient(180deg,#5b4b8a 0%,#e76f51 40%,#f7b267 62%)", far: "#7a9e57", ground: "#5da244", ground2: "#4f8c38", sun: "#ffb35c" },
  noche: { sky: "linear-gradient(180deg,#10182e 0%,#1d2c4e 45%,#33507a 62%)", far: "#2e5d46", ground: "#2f6b3c", ground2: "#275c33", sun: "#f4f6ff" },
};

function BattleBackdrop({ scene }: { scene: BattleScene }) {
  const inter = INTERIORS[scene.map];
  const night = scene.phase === "noche";
  const dusk = scene.phase === "atardecer" || scene.phase === "amanecer";
  if (inter) {
    // Pared + piso del interior real, con sus muebles de fondo.
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute inset-x-0 top-0 h-[58%]" style={{ background: `linear-gradient(180deg, ${inter.wall} 0%, ${inter.wall} 82%, rgba(0,0,0,.14) 100%)` }} />
        <div className="absolute inset-x-0 bottom-0 h-[42%]" style={{ backgroundColor: inter.floor, backgroundImage: `repeating-conic-gradient(${inter.floor2} 0% 25%, transparent 0% 50%)`, backgroundSize: "44px 44px" }} />
        <div className="absolute inset-x-0 top-[58%] h-[3px] bg-black/20" />
        {["tienda", "oxxo", "seven", "3b", "aurrera"].includes(scene.map) && <>
          {[6, 38, 70].map((left) => (
            <div key={left} className="absolute top-[12%] h-[34%] w-[24%]" style={{ left: `${left}%` }}>
              {[0, 1, 2].map((row) => (
                <div key={row} className="absolute inset-x-0" style={{ top: `${row * 36}%` }}>
                  <div className="flex gap-[3px] px-1">{["#e63946", "#ffb020", "#1fb6a6", "#b45cff", "#2b6cff"].map((c) => <span key={c} className="h-5 flex-1 rounded-[2px] ring-1 ring-black/15 sm:h-7" style={{ background: c }} />)}</div>
                  <div className="mt-[2px] h-[5px] bg-[#8a5a3b]" />
                </div>
              ))}
            </div>
          ))}
          <div className="absolute inset-x-[8%] top-[48%] h-[9%] rounded-t-md bg-[#a9744f] shadow-[inset_0_6px_0_#c98d5f]" />
          <div className="absolute left-1/2 top-[9%] -translate-x-1/2 rounded px-3 py-0.5 text-[12px] font-black text-white shadow"
            style={{ background: scene.map === "oxxo" ? "#e63946" : scene.map === "seven" ? "#1a8a4a" : scene.map === "3b" ? "#c22e42" : scene.map === "aurrera" ? "#1a8a4a" : "#1fb6a6" }}>
            {scene.map === "tienda" ? "🃏 TIENDA" : `🏪 ${inter.name.toUpperCase()}`}
          </div>
        </>}
        {scene.map === "tacos" && <>
          <div className="absolute left-1/2 top-[9%] -translate-x-1/2 rounded bg-[#e07b39] px-3 py-0.5 text-[12px] font-black text-white shadow">🌮 TACOS EL FARO</div>
          {[8, 78].map((left) => (
            <div key={left} className="absolute top-[18%] text-4xl sm:text-6xl" style={{ left: `${left}%` }}>🌮</div>
          ))}
          <div className="absolute inset-x-[10%] top-[46%] h-[10%] rounded-t-md bg-[#8a5a3b] shadow-[inset_0_6px_0_#c98d5f]" />
        </>}
        {scene.map === "maquinitas" && <>
          <div className="absolute left-1/2 top-[9%] -translate-x-1/2 rounded bg-[#7b2ff7] px-3 py-0.5 text-[12px] font-black text-white shadow">🕹️ MAQUINITAS</div>
          {[6, 30, 62, 84].map((left, i) => (
            <div key={left} className="absolute top-[16%] h-[36%] w-[11%] rounded-t-md ring-4 ring-[#263238]" style={{ left: `${left}%`, background: ["#7ee0ff", "#ff8fb3", "#ffe680", "#8ee63e"][i] }}>
              <div className="mx-[12%] mt-[12%] h-[42%] rounded-sm bg-[#263238]/85" />
              <div className="mx-auto mt-[10%] h-3 w-3 rounded-full bg-[#e63946] ring-2 ring-white/70" />
            </div>
          ))}
        </>}
        {scene.map === "metro" && <>
          <div className="absolute left-1/2 top-[9%] -translate-x-1/2 rounded bg-[#fb8500] px-3 py-0.5 text-[12px] font-black text-white shadow">🚇 ESTACIÓN METRO</div>
          <div className="absolute inset-x-[4%] top-[20%] h-[30%] rounded-md bg-[#e07b39] ring-4 ring-[#8a4a1e]">
            <div className="flex h-[46%] items-center gap-[2%] px-[3%] pt-[4%]">
              {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="h-full flex-1 rounded-sm bg-[#263238]" />)}
            </div>
            <div className="mt-[3%] h-[16%] bg-[#8a4a1e]" />
          </div>
        </>}
        {scene.map === "mercado" && <>
          {[4, 36, 68].map((left, i) => (
            <div key={left} className="absolute top-[16%] h-[40%] w-[28%]" style={{ left: `${left}%` }}>
              <div className="h-[26%] rounded-t-lg shadow" style={{ background: `repeating-linear-gradient(90deg, ${["#e63946", "#fb8500", "#1fb6a6"][i]} 0 18px, #fff6e0 18px 36px)` }} />
              <div className="mx-[6%] flex h-[52%] items-end gap-1 bg-[#8a5a3b]/85 px-1 pb-1">
                {["#ff6b9d", "#ffd23f", "#3ecf6f", "#fb8500"].map((c) => <span key={c} className="h-4 flex-1 rounded-full ring-1 ring-black/10 sm:h-6" style={{ background: c }} />)}
              </div>
            </div>
          ))}
          <div className="absolute left-1/2 top-[9%] -translate-x-1/2 rounded bg-[#fb8500] px-3 py-0.5 text-[12px] font-black text-white shadow">🧺 MERCADO</div>
        </>}
        {scene.map === "ajolotario" && <>
          {[4, 36, 68].map((left) => (
            <div key={left} className="absolute top-[10%] h-[42%] w-[28%] overflow-hidden rounded-md ring-4 ring-[#37474f]" style={{ left: `${left}%`, background: "linear-gradient(180deg,#a5e3f5 0%,#4db8d8 55%,#2b8fb8 100%)" }}>
              <span className="absolute bottom-[16%] left-[14%] h-4 w-8 rounded-full bg-[#ff8fb3] opacity-90 sm:h-6 sm:w-12" />
              <span className="absolute bottom-[34%] right-[16%] h-3 w-6 rounded-full bg-[#ffe680] opacity-90 sm:h-5 sm:w-10" />
              {[18, 46, 74].map((l) => <span key={l} className="absolute h-1.5 w-1.5 rounded-full bg-white/80" style={{ left: `${l}%`, top: `${18 + (l % 30)}%` }} />)}
              <div className="absolute inset-x-0 bottom-0 h-[12%] bg-[#e8d8a8]" />
            </div>
          ))}
          <div className="absolute left-1/2 top-[2%] -translate-x-1/2 rounded bg-[#00a896] px-3 py-0.5 text-[12px] font-black text-white shadow">🌊 AJOLOTARIO</div>
        </>}
        {(scene.map === "centro" || scene.map === "arena-ciudad") && <>
          <div className="absolute left-1/2 top-[4%] -translate-x-1/2 rounded px-3 py-0.5 text-[12px] font-black text-white shadow" style={{ background: scene.map === "arena-ciudad" ? "#7b2ff7" : "#2b6cff" }}>
            {scene.map === "arena-ciudad" ? "⚔️ ARENA CIUDAD" : "⚔️ CENTRO DE DUELOS"}
          </div>
          {[8, 78].map((left) => (
            <div key={left} className="absolute top-[16%] h-[36%] w-[14%]" style={{ left: `${left}%` }}>
              {[0, 1, 2].map((row) => (
                <div key={row} className="absolute inset-x-0 text-center text-lg sm:text-2xl" style={{ top: `${row * 36}%` }}>🏆<div className="h-[5px] bg-[#8a5a3b]" /></div>
              ))}
            </div>
          ))}
          <div className="absolute left-1/2 top-[60%] h-[34%] w-[76%] -translate-x-1/2 rounded-[50%] ring-8 ring-[#2b6cff]/70" style={{ background: "radial-gradient(ellipse at center, rgba(255,255,255,.35) 0%, rgba(43,108,255,.18) 70%)" }} />
        </>}
        {scene.map === "casa" && <>
          <div className="absolute left-[8%] top-[8%] h-[34%] w-[22%] overflow-hidden rounded-md ring-4 ring-[#8a5a3b]" style={{ background: night ? "linear-gradient(180deg,#141c33,#33507a)" : dusk ? "linear-gradient(180deg,#e76f51,#f7b267)" : "linear-gradient(180deg,#7fd4f2,#c8efff)" }}>
            <div className="absolute inset-y-0 left-1/2 w-[4px] -translate-x-1/2 bg-[#8a5a3b]" />
            <div className="absolute inset-x-0 top-1/2 h-[4px] -translate-y-1/2 bg-[#8a5a3b]" />
            {night && <span className="absolute right-[12%] top-[10%] text-sm">🌙</span>}
          </div>
          <div className="absolute right-[8%] top-[14%] h-[26%] w-[24%] rounded-md bg-[#263238] ring-4 ring-black/30">
            <div className="m-[6%] h-[76%] rounded-sm" style={{ background: night ? "linear-gradient(135deg,#4cc9f0,#2b6cff)" : "#546e7a" }} />
          </div>
          <div className="absolute bottom-[30%] left-[16%] h-[12%] w-[26%] rounded-t-xl bg-[#ff8fb3] shadow-[inset_0_-8px_0_rgba(0,0,0,.15)]" />
          <div className="absolute bottom-[30%] right-[16%] h-[12%] w-[26%] rounded-t-xl bg-[#4cc9f0] shadow-[inset_0_-8px_0_rgba(0,0,0,.15)]" />
          <div className="absolute left-1/2 top-[9%] -translate-x-1/2 rounded bg-[#e63946] px-3 py-0.5 text-[12px] font-black text-white shadow">🏠 CASA</div>
        </>}
        {/* Luz del interior según la hora: de noche, lámpara cálida. */}
        {night && <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 70% 45% at 50% 0%, rgba(255,210,120,.38), rgba(16,20,50,.42) 75%)" }} />}
        {dusk && <div className="absolute inset-0 bg-[#ff9a5c]/15" />}
      </div>
    );
  }

  const area = battleAreaOf(scene.x, scene.y);
  const pal: (typeof SKY)["dia"] = SKY[scene.phase] ?? (SKY.dia as (typeof SKY)["dia"]);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-x-0 top-0 h-[62%]" style={{ background: pal.sky }} />
      {night ? <>
        <div className="absolute inset-x-0 top-0 h-[55%]" style={{ backgroundImage: "radial-gradient(2px 2px at 12% 22%, #fff 50%, transparent 51%), radial-gradient(2px 2px at 32% 12%, #fff 50%, transparent 51%), radial-gradient(2px 2px at 55% 28%, #fff 50%, transparent 51%), radial-gradient(2px 2px at 72% 14%, #fff 50%, transparent 51%), radial-gradient(2px 2px at 88% 30%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 44% 40%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 64% 42%, #fff 50%, transparent 51%)" }} />
        <div className="absolute right-[10%] top-[6%] h-9 w-9 rounded-full bg-[#f4f6ff] shadow-[0_0_24px_rgba(244,246,255,.8)] sm:h-12 sm:w-12" />
      </> : <>
        <div className="absolute right-[10%] top-[7%] h-10 w-10 rounded-full sm:h-14 sm:w-14" style={{ background: pal.sun, boxShadow: `0 0 34px ${pal.sun}` }} />
        <div className="absolute left-[12%] top-[10%] h-4 w-28 bg-white/85" style={{ clipPath: "polygon(8% 100%,8% 45%,28% 45%,28% 12%,62% 12%,62% 38%,88% 38%,88% 100%)" }} />
        <div className="absolute left-[46%] top-[18%] h-3 w-20 bg-white/60" style={{ clipPath: "polygon(10% 100%,10% 40%,35% 40%,35% 10%,70% 10%,70% 45%,92% 45%,92% 100%)" }} />
      </>}
      {/* fondo lejano según la zona */}
      {scene.map === "ciudad" && (
        <div className="absolute inset-x-0 top-[24%] flex h-[38%] items-end justify-center gap-[1.5%] px-[3%]">
          {outdoorBuildings("ciudad").map((b, i) => (
            <div key={b.id} className="relative flex-1" style={{ height: `${72 + (i % 3) * 14}%`, background: night ? "#3a4666" : b.wall }}>
              <div className="absolute inset-x-0 top-0 h-[16%]" style={{ background: night ? "#2c3550" : b.roof }} />
              <div className="absolute inset-x-[6%] top-[20%] truncate rounded-sm px-0.5 text-center text-[9px] font-black text-[#263238] sm:text-[11px]" style={{ background: b.trim }}>{b.name}</div>
              <div className="absolute left-[14%] top-[42%] h-[18%] w-[26%]" style={{ background: night ? "#ffd98a" : "#bfeaff" }} />
              <div className="absolute right-[14%] top-[42%] h-[18%] w-[26%]" style={{ background: night ? "#ffd98a" : "#bfeaff" }} />
              <div className="absolute bottom-0 left-1/2 h-[30%] w-[28%] -translate-x-1/2 bg-[#37474f]" />
            </div>
          ))}
        </div>
      )}
      {scene.map !== "ciudad" && area === "calle" && (
        <div className="absolute inset-x-0 top-[30%] flex h-[32%] items-end justify-center gap-[2%] px-[4%]">
          {BUILDINGS.map((b) => (
            <div key={b.id} className="relative h-full flex-1" style={{ background: night ? "#3a4666" : b.wall }}>
              <div className="absolute -inset-x-[6%] top-0 h-[22%]" style={{ background: night ? "#2c3550" : b.roof, clipPath: "polygon(8% 100%,50% 0,92% 100%)" }} />
              <div className="absolute left-[16%] top-[38%] h-[20%] w-[24%]" style={{ background: night ? "#ffd98a" : "#bfeaff" }} />
              <div className="absolute right-[16%] top-[38%] h-[20%] w-[24%]" style={{ background: night ? "#ffd98a" : "#bfeaff" }} />
              <div className="absolute bottom-0 left-1/2 h-[34%] w-[26%] -translate-x-1/2 bg-[#6d4525]" />
              <div className="absolute left-1/2 top-[24%] -translate-x-1/2 text-[11px] sm:text-sm">{b.sign}</div>
            </div>
          ))}
        </div>
      )}
      {area === "plaza" && <>
        <div className="absolute inset-x-0 top-[44%] h-[18%]" style={{ background: pal.far, clipPath: "polygon(0 100%,0 45%,14% 45%,14% 20%,34% 20%,34% 42%,58% 42%,58% 14%,78% 14%,78% 40%,100% 40%,100% 100%)" }} />
        {/* fuente de la plaza al centro, detrás de los ajolotes */}
        <div className="absolute left-1/2 top-[40%] h-[22%] w-[18%] min-w-[84px] -translate-x-1/2">
          <div className="absolute left-1/2 top-[8%] h-[34%] w-[9%] -translate-x-1/2 bg-[#90a4ae]" />
          <div className="absolute left-1/2 top-[30%] h-[20%] w-[58%] -translate-x-1/2 rounded-[50%] bg-[#4db8d8] ring-4 ring-[#90a4ae]" />
          <div className="absolute bottom-0 left-1/2 h-[34%] w-full -translate-x-1/2 rounded-[50%] bg-[#35a3cc] ring-[6px] ring-[#78909c]" />
          <div className="absolute left-1/2 top-[-14%] -translate-x-1/2 text-base sm:text-xl">💦</div>
        </div>
        {[10, 86].map((left) => (
          <div key={left} className="absolute top-[40%] h-[22%] w-[6px]" style={{ left: `${left}%`, background: "#37474f" }}>
            <span className="absolute -left-[7px] -top-4 block h-5 w-5 rounded-full" style={{ background: night || dusk ? "#ffd98a" : "#eceff1", boxShadow: night || dusk ? "0 0 22px rgba(255,217,138,.95)" : "none" }} />
          </div>
        ))}
      </>}
      {area === "lago" && <>
        <div className="absolute inset-x-0 top-[42%] h-[20%]" style={{ background: pal.far, clipPath: "polygon(0 100%,0 55%,18% 55%,18% 28%,42% 28%,42% 12%,68% 12%,68% 38%,88% 38%,88% 62%,100% 62%,100% 100%)" }} />
        {[6, 16, 80, 90].map((left) => (
          <div key={left} className="absolute top-[46%] h-[18%] w-[10px]" style={{ left: `${left}%`, background: "repeating-linear-gradient(90deg,#2e7d32 0 3px,transparent 3px 6px)" }} />
        ))}
      </>}
      {area === "campo" && <>
        <div className="absolute inset-x-0 top-[42%] h-[20%]" style={{ background: pal.far, clipPath: "polygon(0 100%,0 50%,16% 50%,16% 24%,40% 24%,40% 10%,64% 10%,64% 34%,84% 34%,84% 58%,100% 58%,100% 100%)" }} />
        {[5, 14, 82, 91].map((left) => (
          <div key={left} className="absolute top-[36%] h-[26%] w-[7%]" style={{ left: `${left}%` }}>
            <div className="mx-auto h-full w-[14%] bg-[#6d4525]" />
            <div className="absolute inset-x-0 top-0 h-[68%] bg-[#2e7d32]" style={{ clipPath: "polygon(18% 0,82% 0,100% 22%,100% 78%,82% 100%,18% 100%,0 78%,0 22%)", boxShadow: "inset 0 -10px 0 #256b2a, inset 8px 8px 0 #57b84f" }} />
          </div>
        ))}
      </>}
      {/* suelo según la zona */}
      <div className="absolute inset-x-0 bottom-0 h-[40%]" style={
        scene.map === "ciudad"
          ? { backgroundColor: night ? "#2c313a" : "#454d59", backgroundImage: "repeating-linear-gradient(90deg, transparent 0 54px, rgba(255,210,63,.55) 54px 92px, transparent 92px 146px)", backgroundSize: "146px 8px", backgroundRepeat: "repeat-x", backgroundPosition: "0 18%" }
          : area === "lago"
          ? { background: night ? "linear-gradient(180deg,#2b6f96,#1d4e6b)" : "linear-gradient(180deg,#4dc3e8,#2b9fd8)", backgroundImage: `${night ? "linear-gradient(180deg,#2b6f96,#1d4e6b)" : "linear-gradient(180deg,#4dc3e8,#2b9fd8)"}, repeating-linear-gradient(0deg, transparent 0 22px, rgba(255,255,255,.28) 22px 25px)` }
          : area === "plaza"
            ? { backgroundColor: night ? "#4a5568" : "#d8c9a8", backgroundImage: `repeating-conic-gradient(${night ? "#3d4757" : "#c9b891"} 0% 25%, transparent 0% 50%)`, backgroundSize: "46px 46px" }
            : { backgroundColor: pal.ground, backgroundImage: `repeating-conic-gradient(rgba(255,255,255,.09) 0% 25%, rgba(0,0,0,.06) 0% 50%)`, backgroundSize: "40px 40px" }
      } />
      {scene.map !== "ciudad" && area === "lago" && <div className="absolute inset-x-[6%] bottom-[26%] h-[7%] rounded-sm shadow" style={{ background: "repeating-linear-gradient(90deg,#b07a45 0 46px,#8a5a3b 46px 50px)" }} />}
      {scene.rain && <div className="absolute inset-0 bg-[#33507a]/25" style={{ backgroundImage: "repeating-linear-gradient(105deg, transparent 0 14px, rgba(200,230,255,.35) 14px 16px, transparent 16px 30px)" }} />}
    </div>
  );
}

function BattleView({ config, save, onFinish, onConsume, beep }: {
  config: BattleConfig; save: SaveState;
  onFinish: (o: "win" | "lose" | "flee") => void;
  onConsume: (id: string) => void;
  beep: (f: number, d?: number, t?: OscillatorType) => void;
}) {
  const [, setTick] = useState(0);
  const bump = () => setTick((t) => t + 1);
  const stRef = useRef<{
    pTeam: Fighter[]; eTeam: Fighter[]; pActive: number; eActive: number;
    pEnergy: number; eEnergy: number; turn: "player" | "enemy" | "switch" | "over";
    busy: boolean; log: string[]; trap: string | null; outcome: "win" | "lose" | "flee" | null;
    animP: string; animE: string; dmgP: string; dmgE: string;
    support: Record<string, number>; panel: "main" | "items" | "switch" | "fusion" | "revive";
    pendingFusion: string | null; skipEnemy: boolean; enemyStarted: boolean;
    lock: boolean; enemyScheduled: boolean; enemyHealed: boolean;
    auto: boolean; autoScheduled: boolean;
  } | null>(null);
  // Todos los temporizadores del duelo se registran y se cancelan al salir:
  // ningún ataque viejo puede dispararse fuera de su turno.
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const autoFnRef = useRef<(() => void) | null>(null);
  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };
  useEffect(() => () => { timersRef.current.forEach(clearTimeout); }, []);
  // Modo automático: un relojito revisa si ya te toca y, si el automático
  // sigue encendido, elige la mejor jugada. Así funciona igual si lo
  // enciendes en tu turno, en el del rival o tras un cambio forzado.
  useEffect(() => {
    const id = setInterval(() => autoFnRef.current?.(), 400);
    return () => clearInterval(id);
  }, []);
  if (!stRef.current) {
    const support: Record<string, number> = {};
    for (const [id, owned] of Object.entries(save.collection)) {
      const c = CARD_MAP.get(id);
      if (c && c.kind !== "ajolote" && owned.count > 0) support[id] = owned.count;
    }
    const playerIds = save.team.filter((id) => CARD_MAP.get(id)?.kind === "ajolote");
    const enemyIds = config.teamIds.filter((id) => CARD_MAP.get(id)?.kind === "ajolote");
    stRef.current = {
      pTeam: (playerIds.length ? playerIds : bestTeam(save)).map((id) => makeFighter(id, save.collection[id]?.level ?? 1, 1, save.collection[id]?.evo ?? 0)),
      eTeam: (enemyIds.length ? enemyIds : rivalTeam({ ...(RIVALS[0] as Rival), teamSize: 2 })).map((id) => makeFighter(id, config.enemyLevel, config.strength, config.enemyEvo)),
      pActive: 0, eActive: 0, pEnergy: ENERGY_START, eEnergy: ENERGY_START, turn: "player", busy: false,
      log: [`¡${config.name} quiere duelar! Dificultad ${config.difficulty}. Empiezas tú: elige tu ataque o enciende el botón 🤖 Automático. Energía ${ENERGY_START}⚡, +${ENERGY_PER_TURN}⚡ por turno; cada ajolote tiene sus propios costos.`],
      trap: null, outcome: null, animP: "", animE: "", dmgP: "", dmgE: "", support, panel: "main", pendingFusion: null, skipEnemy: false, enemyStarted: false,
      lock: false, enemyScheduled: false, enemyHealed: false,
      auto: false, autoScheduled: false,
    };
  }
  const st = stRef.current;
  const pF = st.pTeam[st.pActive] as Fighter;
  const eF = st.eTeam[st.eActive] as Fighter;
  if (!pF || !eF) {
    return (
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#1b2340]/95 p-4">
        <div className="pop-in w-full max-w-sm rounded-3xl bg-white p-5 text-center shadow-2xl">
          <div className="text-5xl">🩷</div>
          <h2 className="mt-2 text-xl font-black text-[#263238]">Este duelo no pudo empezar</h2>
          <p className="mt-1 text-sm font-semibold text-[#546e7a]">Arma tu equipo de 3 ajolotes en el menú y vuelve a retar.</p>
          <button type="button" onClick={() => onFinish("flee")} className="mt-4 w-full rounded-full bg-[#1fb6a6] py-3 font-black text-white active:scale-95">Volver al pueblo</button>
        </div>
      </div>
    );
  }
  const log = (msg: string) => { st.log = [msg, ...st.log].slice(0, 4); };
  // Activos SIEMPRE frescos desde el estado: los temporizadores del duelo
  // no deben quedarse con el ajolote de un render anterior (p. ej. el que
  // acaba de caer), porque el daño caería en el ajolote equivocado.
  const curP = () => st.pTeam[st.pActive] as Fighter;
  const curE = () => st.eTeam[st.eActive] as Fighter;

  const alive = (team: Fighter[]) => team.some((f) => f.hp > 0 && !f.gone);

  const checkEnd = (): boolean => {
    if (!alive(st.eTeam)) {
      st.turn = "over"; st.outcome = "win"; st.busy = false; st.lock = false; st.auto = false;
      log("¡Ganaron el duelo! 🎉"); beep(880, 0.25, "triangle"); bump();
      return true;
    }
    if (!alive(st.pTeam)) {
      st.turn = "over"; st.outcome = "lose"; st.busy = false; st.lock = false; st.auto = false;
      log("Su equipo cayó… 💫"); beep(220, 0.3, "sawtooth"); bump();
      return true;
    }
    return false;
  };

  const afterFaint = (side: "player" | "enemy"): boolean => {
    if (checkEnd()) return true;
    if (side === "enemy" && curE().hp <= 0) {
      const next = st.eTeam.findIndex((f) => f.hp > 0 && !f.gone);
      if (next >= 0) { st.eActive = next; log(`${config.name} manda a ${(st.eTeam[next] as Fighter).card.name}.`); }
    }
    if (side === "player" && curP().hp <= 0) {
      st.turn = "switch"; st.panel = "switch"; st.busy = false; st.lock = false;
      log("¡Tu ajolote cayó! Elige quién sigue (sin gastar turno).");
      bump();
      return true;
    }
    return false;
  };

  const startTurn = (side: "player" | "enemy") => {
    if (side === "enemy" && st.skipEnemy) {
      st.skipEnemy = false;
      log("🕸️ ¡La red lo dejó sin turno! Ataca otra vez.");
      st.turn = "player"; st.busy = false; st.lock = false; st.panel = "main";
      st.pEnergy = Math.min(ENERGY_MAX, st.pEnergy + ENERGY_PER_TURN);
      bump();
      return;
    }
    st.turn = side;
    const f = side === "player" ? curP() : curE();
    // Regeneración de energía por turno; el rival no regenera en su primer turno para
    // que ambos empiecen con la misma energía.
    if (side === "player") st.pEnergy = Math.min(ENERGY_MAX, st.pEnergy + ENERGY_PER_TURN);
    else if (st.enemyStarted) st.eEnergy = Math.min(ENERGY_MAX, st.eEnergy + ENERGY_PER_TURN);
    else st.enemyStarted = true;
    if (f.burn > 0 && f.hp > 0) {
      const dmg = Math.max(4, Math.round(f.maxHp * 0.07));
      f.hp = Math.max(0, f.hp - dmg); f.burn -= 1;
      log(`🔥 ${f.card.name} sufre ${dmg} de quemadura.`);
      if (afterFaint(side)) return; // cayó: cambio forzado o fin del duelo
    }
    if (side === "player") { st.turn = "player"; st.busy = false; st.lock = false; st.panel = "main"; bump(); }
    else { st.turn = "enemy"; st.busy = true; bump(); enemyTurnSoon(); }
  };

  const enemyTurnSoon = () => {
    // Candado: el turno rival se programa UNA sola vez. Nada de que un
    // temporizador viejo lo haga atacar antes que tú o dos veces.
    if (st.enemyScheduled || st.turn === "over") return;
    st.enemyScheduled = true;
    later(() => {
      st.enemyScheduled = false;
      if (st.turn !== "enemy") return; // ya no es su turno: no ataca
      const f = st.eTeam[st.eActive] as Fighter;
      if (f.hp <= 0) { if (!afterFaint("enemy")) startTurn("player"); return; }
      const lowHp = f.hp / f.maxHp < 0.35;
      const easy = config.strength < 0.8;
      const hard = config.strength >= 1;
      // La vida no se regenera sola: si el rival se cura, es con un ítem
      // visible y gasta su turno (los fáciles ni eso traen).
      if (config.heals && !st.enemyHealed && f.hp / f.maxHp < 0.3) {
        st.enemyHealed = true;
        const heal = Math.min(35, f.maxHp - f.hp);
        f.hp += heal;
        log(`🌮 ${config.name} usa un Taco de Canasta: ${f.card.name} cura ${heal} PV.`);
        beep(840, 0.12, "triangle"); bump();
        later(() => startTurn("player"), 650);
        return;
      }
      // El rival paga los costos de SU ajolote: cada carta cuesta distinto.
      // Los fáciles casi solo pegan básico/poder barato; los duros guardan
      // energía para el especial y se defienden cuando están débiles.
      const pCost = f.card.powerCost, sCost = f.card.specialCost;
      if (f.heal > 0 && !f.powerHealed && f.hp / f.maxHp < 0.45 && st.eEnergy >= sCost) { doAttack("enemy", "special"); return; }
      if (st.eEnergy >= sCost && Math.random() < (easy ? 0.15 : hard ? 0.75 : 0.5)) doAttack("enemy", "special");
      else if (lowHp && hard && st.eEnergy < pCost && Math.random() < 0.5) {
        f.shield = true; st.eEnergy = Math.min(ENERGY_MAX, st.eEnergy + ENERGY_PER_TURN);
        log(`🛡️ ${f.card.name} se defiende y recupera energía (+${ENERGY_PER_TURN}⚡).`);
        beep(340, 0.1, "triangle"); bump();
        later(() => startTurn("player"), 650);
      }
      else if (st.eEnergy >= pCost && Math.random() < (easy ? 0.45 : 0.7)) doAttack("enemy", "power");
      else doAttack("enemy", "basic");
    }, 620);
  };

  type AttackMode = "basic" | "power" | "special";
  // Costo según la carta del atacante: cada ajolote paga lo suyo.
  const attackCost = (f: Fighter, mode: AttackMode) =>
    mode === "special" ? f.card.specialCost : mode === "power" ? f.card.powerCost : COST_BASIC;
  const attackBase = (f: Fighter, mode: AttackMode) =>
    (mode === "special" ? specialDamage(f.sp, f.card.specialCost)
      : mode === "power" ? powerDamage(f.sp, f.card.powerCost) : f.atk) + f.atkBuff;
  // Daño estimado que se muestra en los botones, ya con ventaja de tipo.
  const estimatedDamage = (mode: AttackMode) =>
    Math.round(attackBase(pF, mode) * effectiveness(pF.card.type, eF.card.type));

  const doAttack = (side: "player" | "enemy", mode: AttackMode) => {
    // CANDADO DE TURNO: solo ataca quien tiene el turno, una sola vez.
    // El candado se pone al instante (sin esperar a que la pantalla
    // repinte), así un doble toque en un teléfono lento no puede colar
    // un segundo ataque ni adelantar el del rival.
    if (side === "player") {
      if (st.turn !== "player" || st.lock) return;
    } else if (st.turn !== "enemy") return;
    st.lock = true;
    // Atacante y defensor se resuelven al momento, desde el estado vivo:
    // si atacas tú, el daño cae en el ajolote activo del rival, y al revés.
    const atkF = side === "player" ? curP() : curE();
    const defF = side === "player" ? curE() : curP();
    if (!atkF || !defF || atkF.hp <= 0) { st.lock = false; return; }
    const special = mode === "special";
    const cost = attackCost(atkF, mode);
    if ((side === "player" ? st.pEnergy : st.eEnergy) < cost) { st.lock = false; return; }
    if (side === "player") st.pEnergy = Math.max(0, st.pEnergy - cost); else st.eEnergy = Math.max(0, st.eEnergy - cost);
    st.busy = true;
    // Quien ataca se lanza hacia su rival y el mensaje sale en ese mismo
    // instante, para que se vea clarísimo quién está atacando; el defensor
    // solo se mueve cuando el golpe cae (retroceso + daño).
    const moveLabel = special ? `su especial ${atkF.card.specialName} (${cost}⚡)` : mode === "power" ? `${POWER_NAME[atkF.card.type] ?? "Poder"} de tipo ${atkF.card.type} (${cost}⚡)` : `un golpe básico (0⚡)`;
    // Tu ajolote está abajo a la derecha y se lanza arriba a la izquierda;
    // el rival, arriba a la izquierda, se lanza abajo a la derecha.
    if (side === "player") { st.animP = "lunge-player"; st.animE = ""; } else { st.animE = "lunge-enemy"; st.animP = ""; }
    st.dmgP = ""; st.dmgE = "";
    log(`${special ? "✨" : mode === "power" ? atkF.card.icon : "⚔️"} ¡${atkF.card.name} ataca con ${moveLabel}!`);
    bump();
    beep(special ? 980 : mode === "power" ? 780 : 620, 0.12, special ? "sawtooth" : "square");
    later(() => {
      const base = attackBase(atkF, mode);
      const eff = effectiveness(atkF.card.type, defF.card.type);
      let dmg = Math.round(base * eff * (0.9 + Math.random() * 0.2));
      let note = "";
      // El especial puede ser crítico (Sombra y Fantasma, más seguido).
      if (special && (atkF.card.type === "Sombra" || atkF.card.type === "Fantasma") && Math.random() < 0.35) { dmg = Math.round(dmg * 1.6); note = atkF.card.type === "Fantasma" ? " ¡CRÍTICO! 👻" : " ¡CRÍTICO! 🌙"; }
      else if (special && Math.random() < 0.2) { dmg = Math.round(dmg * 1.5); note = " ¡CRÍTICO! 💥"; }
      if (eff > 1) note += ` ¡Súper efectivo! (${atkF.card.type} vence a ${defF.card.type}, ×1.5)`;
      if (eff < 1) note += ` Poco efectivo… (${defF.card.type} resiste a ${atkF.card.type}, ×0.75)`;
      // Trampa del jugador
      let trapMsg = "";
      let skipNext = false;
      if (side === "enemy" && st.trap) {
        const trap = st.trap; st.trap = null;
        if (trap === "trap-chinampa") { dmg = Math.round(dmg / 2); atkF.hp = Math.max(0, atkF.hp - 10); trapMsg = " 🪤 ¡Trampa Chinampa! Daño a la mitad y devuelve 10."; }
        if (trap === "trap-salsa") { atkF.burn = 2; atkF.hp = Math.max(0, atkF.hp - 14); trapMsg = " 🌶️ ¡Salsa que Pica! El rival se quema y recibe 14."; }
        if (trap === "trap-red") { st.skipEnemy = true; trapMsg = " 🕸️ ¡Red de Pescador! El rival perderá su siguiente turno."; }
        if (trap === "trap-papel") { dmg = 0; st.pEnergy = Math.min(ENERGY_MAX, st.pEnergy + 3); trapMsg = " 🎏 ¡Papel Picado Mágico! Ataque anulado y +3⚡."; }
      }
      if (defF.shield && dmg > 0) { dmg = Math.round(dmg / 2); defF.shield = false; note += " 🛡️ Escudo: daño a la mitad."; }
      defF.hp = Math.max(0, defF.hp - dmg);
      // El golpe cae con el ATACANTE todavía lanzado hacia su rival (su
      // animación sigue hasta regresar a su sitio); el DEFENSOR solo
      // tiembla en su lugar con el flash y el daño encima de él.
      // Recibir daño NO es lanzarse: el defensor se aplasta en su sitio
      // con flash rojo (clase hurt), sin viajar hacia ningún lado.
      if (side === "player") { st.animE = "hurt"; st.dmgE = `💥-${dmg}`; } else { st.animP = "hurt"; st.dmgP = `💥-${dmg}`; }
      // El resultado reemplaza el anuncio del ataque (misma línea).
      st.log = [`${special ? "✨" : mode === "power" ? atkF.card.icon : "⚔️"} ${atkF.card.name} usa ${moveLabel} y le hace ${dmg} de daño a ${defF.card.name}.${note}${trapMsg}`, ...st.log.slice(1)].slice(0, 4);
      // Efectos del especial
      if (special && atkF.hp > 0) {
        const t = atkF.card.type;
        if (t === "Fuego") { defF.burn = 2; log("🔥 ¡El rival quedó quemado!"); }
        // Nada de regenerar vida de la nada: la vida solo vuelve con
        // ítems, o con el poder curativo de los ajolotes específicos que
        // lo traen en su carta: cantidad limitada y 1 vez por duelo.
        if (atkF.heal > 0 && !atkF.powerHealed && atkF.hp < atkF.maxHp) {
          atkF.powerHealed = true;
          const healed = Math.min(atkF.heal, atkF.maxHp - atkF.hp);
          atkF.hp += healed;
          log(`💚 ¡Poder curativo de ${atkF.card.name}! Recupera ${healed} PV (ya no puede repetirlo en este duelo).`);
        }
        if (t === "Agua") { atkF.burn = 0; if (atkF.heal === 0) { if (side === "player") st.pEnergy = Math.min(ENERGY_MAX, st.pEnergy + 2); else st.eEnergy = Math.min(ENERGY_MAX, st.eEnergy + 2); log(`💧 ${atkF.card.name} se refresca: sin quemadura y +2⚡.`); } }
        if (t === "Luz") { atkF.burn = 0; if (atkF.heal === 0) { atkF.shield = true; log("☀️ Escudo de luz activado y quemadura limpia."); } }
        if (t === "Planta") {
          if (side === "player") { st.eEnergy = Math.max(0, st.eEnergy - 2); st.pEnergy = Math.min(ENERGY_MAX, st.pEnergy + 1); }
          else { st.pEnergy = Math.max(0, st.pEnergy - 2); st.eEnergy = Math.min(ENERGY_MAX, st.eEnergy + 1); }
          log("🌿 Las raíces le roban energía al rival (-2⚡).");
        }
        if (t === "Tierra") { atkF.shield = true; log("🪨 Escudo de piedra activado."); }
        if (t === "Hielo") {
          if (side === "player") st.eEnergy = Math.max(0, st.eEnergy - 2); else st.pEnergy = Math.max(0, st.pEnergy - 2);
          log("❄️ ¡Congela 2 de energía del rival!");
        }
        if (t === "Eléctrico" && Math.random() < 0.3) { skipNext = true; log("⚡ ¡Rival aturdido! Pierde su turno."); }
        if (t === "Fantasma" && Math.random() < 0.35) { skipNext = true; log("👻 ¡El lamento paraliza al rival del susto! Pierde su turno."); }
      }
      bump();
      later(() => {
        st.animP = ""; st.animE = ""; st.dmgP = ""; st.dmgE = "";
        const defSide = side === "player" ? "enemy" : "player";
        if (atkF.hp <= 0 && afterFaint(side)) { bump(); return; }
        if (defF.hp <= 0) {
          log(`💫 ${defF.card.name} cayó.`);
          if (afterFaint(defSide)) { bump(); return; }
        }
        if (checkEnd()) return;
        if (skipNext) {
          // El defensor pierde su turno: vuelve a quien atacó (con su +2)
          log("⏭️ Turno saltado.");
          bump();
          later(() => startTurn(side), 500);
          return;
        }
        startTurn(defSide);
      }, 520);
    }, 380);
  };

  const playerBusy = st.busy || st.lock || st.turn !== "player";
  // Reclama el turno del jugador de forma síncrona: si ya hay una acción
  // en curso, cualquier toque extra se ignora.
  const claimPlayerTurn = (): boolean => {
    if (st.turn !== "player" || st.lock) return false;
    st.lock = true; st.busy = true;
    return true;
  };

  const doDefend = () => {
    if (!claimPlayerTurn()) return;
    const pF = curP();
    pF.shield = true;
    st.pEnergy = Math.min(ENERGY_MAX, st.pEnergy + ENERGY_PER_TURN);
    log(`🛡️ ${pF.card.name} se defiende: próximo daño a la mitad y +2⚡.`);
    beep(340, 0.1, "triangle"); bump();
    later(() => startTurn("enemy"), 580);
  };

  const doSwitch = (idx: number, forced: boolean) => {
    const target = st.pTeam[idx] as Fighter;
    if (!target || target.hp <= 0 || target.gone || idx === st.pActive) return;
    if (forced) {
      if (st.turn !== "switch") return;
    } else if (!claimPlayerTurn()) return;
    st.pActive = idx; st.panel = "main";
    log(`🔄 ¡Entra ${target.card.name}!`);
    beep(760, 0.1, "triangle");
    if (forced) { st.turn = "player"; st.busy = false; st.lock = false; bump(); }
    else { bump(); later(() => startTurn("enemy"), 550); }
  };

  const useSupport = (cardId: string) => {
    const pF = curP();
    const card = CARD_MAP.get(cardId) as CardDef;
    const cost = card.kind === "fusion" ? 4 : cardId === "item-pan" || cardId === "item-chile" ? 2 : card.kind === "trap" ? 2 : 1;
    if (st.pEnergy < cost) { log(`⚡ No alcanza la energía: ${card.name} cuesta ${cost}⚡.`); bump(); return; }
    if (card.kind === "fusion") {
      const gate = FUSION_UNLOCK[cardId];
      if (gate && !storyProgress(save)[gate.key]) {
        log("🔒 Esa carta sellada aún no se revela. Avanza en la historia y se explicará cuando se desbloquee.");
        bump(); return;
      }
      const bench = st.pTeam.filter((f, i) => i !== st.pActive && f.hp > 0 && !f.gone);
      if (!bench.length) { log("🌀 Necesitas otro ajolote vivo en la banca para fusionar."); bump(); return; }
      st.pendingFusion = cardId; st.panel = "fusion"; bump(); return;
    }
    if (cardId === "item-pan") {
      const fainted = st.pTeam.filter((f) => f.hp <= 0 && !f.gone);
      if (!fainted.length) { log("🍞 Nadie está caído todavía."); bump(); return; }
      st.pendingFusion = cardId; st.panel = "revive"; bump(); return;
    }
    if (!claimPlayerTurn()) return;
    st.pEnergy -= cost;
    st.support[cardId] = (st.support[cardId] ?? 1) - 1;
    onConsume(cardId);
    st.panel = "main";
    if (card.kind === "trap") {
      st.trap = cardId;
      log(`🪤 Colocaste ${card.name}. Se activará cuando el rival ataque.`);
    } else if (cardId === "item-taco") { pF.hp = Math.min(pF.maxHp, pF.hp + 35); log(`🌮 ${pF.card.name} come un taco y cura 35 PV.`); }
    else if (cardId === "item-agua") { st.pEnergy = Math.min(ENERGY_MAX, st.pEnergy + 4); log("🥤 Agua de jamaica: +4⚡ de energía."); }
    else if (cardId === "item-elote") { pF.hp = Math.min(pF.maxHp, pF.hp + 55); pF.burn = 0; log(`🌽 ${pF.card.name} cura 55 PV y se le quita la quemadura.`); }
    else if (cardId === "item-chile") { pF.hp = Math.min(pF.maxHp, pF.hp + 80); pF.atkBuff += 4; log(`🫑 ${pF.card.name} cura 80 PV y su ataque sube +4.`); }
    beep(840, 0.12, "triangle"); bump();
    later(() => startTurn("enemy"), 620);
  };

  const doFusion = (idx: number) => {
    if (!claimPlayerTurn()) return;
    const pF = curP();
    const cardId = st.pendingFusion as string;
    const bench = st.pTeam[idx] as Fighter;
    st.pEnergy -= 4;
    st.support[cardId] = (st.support[cardId] ?? 1) - 1;
    onConsume(cardId);
    pF.maxHp = Math.round((pF.maxHp + bench.maxHp) * 0.85);
    pF.hp = Math.min(pF.maxHp, pF.hp + Math.round(bench.hp * 0.6));
    pF.atk += Math.round(bench.atk * 0.45);
    pF.sp += Math.round(bench.sp * 0.45);
    pF.fused = true;
    bench.gone = true; bench.hp = 0;
    st.pendingFusion = null; st.panel = "main";
    log(`🌀 ¡FUSIÓN! ${pF.card.name} + ${bench.card.name} = poder combinado. PV ${pF.hp}/${pF.maxHp}, ataque ${pF.atk}.`);
    beep(1100, 0.25, "sawtooth"); bump();
    later(() => startTurn("enemy"), 750);
  };

  const doRevive = (idx: number) => {
    if (!claimPlayerTurn()) return;
    const cardId = st.pendingFusion as string;
    const target = st.pTeam[idx] as Fighter;
    st.pEnergy -= 2;
    st.support[cardId] = (st.support[cardId] ?? 1) - 1;
    onConsume(cardId);
    target.hp = Math.round(target.maxHp / 2);
    st.pendingFusion = null; st.panel = "main";
    log(`🍞 ¡${target.card.name} revivió con ${target.hp} PV!`);
    beep(920, 0.15, "triangle"); bump();
    later(() => startTurn("enemy"), 650);
  };


  // ---------- 🤖 Modo automático ----------
  // Se enciende/apaga a mano dentro del duelo. Encendido, en cada turno
  // tuyo elige la mejor jugada del momento: golpe que remata al menor
  // costo, especial cuando conviene, curación si estás débil, trampa,
  // fusión, revivir, cambiar por ventaja de tipo o defender para cargar
  // energía. Al terminar el duelo se apaga solo (ver checkEnd).
  const chooseAutoAction = (): { label: string; run: () => void } | null => {
    const p = curP(); const e = curE();
    if (!p || !e) return null;
    const benchScore = (f: Fighter) =>
      (f.hp / f.maxHp) * 42 + effectiveness(f.card.type, e.card.type) * 26
      + (f.atk + f.sp) / 3 - f.card.specialCost;
    const bestBench = (filter: (f: Fighter, i: number) => boolean) => {
      let best = -1; let bestScore = -Infinity;
      st.pTeam.forEach((f, i) => {
        if (i === st.pActive || !filter(f, i)) return;
        const sc = benchScore(f);
        if (sc > bestScore) { bestScore = sc; best = i; }
      });
      return best;
    };
    if (st.turn === "switch") {
      const idx = bestBench((f) => f.hp > 0 && !f.gone);
      if (idx < 0) return null;
      const f = st.pTeam[idx] as Fighter;
      return { label: `manda a ${f.card.name} (mejor banca contra ${e.card.name})`, run: () => doSwitch(idx, true) };
    }
    if (st.turn !== "player" || st.panel !== "main") return null;
    const eff = effectiveness(p.card.type, e.card.type);
    const dmg = (mode: AttackMode) => Math.round(attackBase(p, mode) * eff);
    const can = (mode: AttackMode) => st.pEnergy >= attackCost(p, mode);
    const hpRatio = p.hp / p.maxHp;
    const eRatio = e.hp / e.maxHp;
    const has = (id: string) => (st.support[id] ?? 0) > 0;
    const enemyEff = effectiveness(e.card.type, p.card.type);
    const incoming = Math.round(Math.max(
      e.atk + e.atkBuff,
      st.eEnergy >= e.card.powerCost ? powerDamage(e.sp, e.card.powerCost) + e.atkBuff : 0,
      st.eEnergy >= e.card.specialCost ? specialDamage(e.sp, e.card.specialCost) + e.atkBuff : 0,
    ) * enemyEff);
    const aliveBench = st.pTeam.filter((f, i) => i !== st.pActive && f.hp > 0 && !f.gone);

    // 1) Rematar al menor costo posible: no gasta especial si el básico mata.
    for (const mode of ["basic", "power", "special"] as AttackMode[]) {
      if (can(mode) && dmg(mode) * 0.92 >= e.hp) {
        const label = mode === "basic" ? "golpe básico para rematar (gratis)"
          : mode === "power" ? `${POWER_NAME[p.card.type] ?? "poder"} para rematar`
          : `especial ${p.card.specialName} para rematar`;
        return { label, run: () => doAttack("player", mode) };
      }
    }
    // 2) Revivir si no queda banca viva o estás débil y hay un caído fuerte.
    const faintedIdx = bestBench((f) => f.hp <= 0 && !f.gone);
    if (has("item-pan") && st.pEnergy >= 2 && faintedIdx >= 0
      && (aliveBench.length === 0 || hpRatio < 0.45)) {
      const f = st.pTeam[faintedIdx] as Fighter;
      return {
        label: `Pan de Muerto para revivir a ${f.card.name}`,
        run: () => { st.pendingFusion = "item-pan"; doRevive(faintedIdx); },
      };
    }
    // 3) Curarse con ítem si el siguiente golpe rival te puede tumbar.
    if (hpRatio <= 0.42 || p.hp <= incoming) {
      const heals: Array<[string, number, number]> = [
        ["item-taco", 35, 1], ["item-elote", 55, 1], ["item-chile", 80, 2],
      ];
      const usable = heals.filter(([id, , cost]) => has(id) && st.pEnergy >= cost);
      if (usable.length) {
        const pickHeal = (p.burn > 0 && usable.some(([id]) => id === "item-elote"))
          ? usable.find(([id]) => id === "item-elote") as [string, number, number]
          : hpRatio < 0.24
            ? (usable[usable.length - 1] as [string, number, number])
            : (usable.find(([, amount]) => amount >= (p.maxHp - p.hp) * 0.65) ?? usable[usable.length - 1]) as [string, number, number];
        const card = CARD_MAP.get(pickHeal[0]) as CardDef;
        return { label: `${card.name} para curarse (${p.hp}/${p.maxHp} PV)`, run: () => useSupport(pickHeal[0]) };
      }
      // Sin ítem: su poder curativo propio, si lo trae.
      if (p.heal > 0 && !p.powerHealed && can("special")) {
        return { label: `especial ${p.card.specialName}: pega y se cura ${p.heal} PV`, run: () => doAttack("player", "special") };
      }
    }
    // 4) Fusión como último recurso: activo débil y banca también floja.
    if (st.pEnergy >= 4 && aliveBench.length > 0 && hpRatio < 0.38
      && aliveBench.every((f) => f.hp / f.maxHp < 0.65)) {
      const fusionId = ["fusion-rio", "fusion-sol", "fusion-ancestral"].find((id) => {
        const gate = FUSION_UNLOCK[id];
        return has(id) && (!gate || storyProgress(save)[gate.key]);
      });
      if (fusionId) {
        // Se fusiona con el más débil de la banca para no sacrificar al fuerte.
        let weak = -1; let weakHp = Infinity;
        st.pTeam.forEach((f, i) => {
          if (i !== st.pActive && f.hp > 0 && !f.gone && f.hp < weakHp) { weakHp = f.hp; weak = i; }
        });
        if (weak >= 0) {
          const card = CARD_MAP.get(fusionId) as CardDef;
          const mate = st.pTeam[weak] as Fighter;
          return {
            label: `${card.name} con ${mate.card.name} para aguantar`,
            run: () => { st.pendingFusion = fusionId; doFusion(weak); },
          };
        }
      }
    }
    // 5) Cambiar si el tipo te castiga y la banca trae ventaja, o si estás
    //    a un golpe de caer y la banca está fresca.
    const switchIdx = bestBench((f) => f.hp > 0 && !f.gone);
    if (switchIdx >= 0) {
      const cand = st.pTeam[switchIdx] as Fighter;
      const candEff = effectiveness(cand.card.type, e.card.type);
      if ((eff <= 0.75 && candEff >= 1.5 && cand.hp / cand.maxHp > 0.55)
        || (hpRatio < 0.18 && cand.hp / cand.maxHp > 0.7 && p.hp <= incoming)) {
        return { label: `cambia a ${cand.card.name} por ventaja de tipo`, run: () => doSwitch(switchIdx, false) };
      }
    }
    // 6) Trampa si el rival pega fuerte, aún tiene vida y sobra energía.
    if (!st.trap && st.pEnergy >= 5 && eRatio > 0.5
      && (hpRatio < 0.7 || incoming > p.maxHp * 0.26)) {
      const trapId = ["trap-papel", "trap-red", "trap-salsa", "trap-chinampa"].find(has);
      if (trapId) {
        const card = CARD_MAP.get(trapId) as CardDef;
        return { label: `coloca ${card.name}`, run: () => useSupport(trapId) };
      }
    }
    // 7) Agua de Jamaica solo si desbloquea el especial del siguiente turno.
    if (has("item-agua") && st.pEnergy >= 1 && st.pEnergy <= 1
      && p.card.specialCost <= st.pEnergy + 4 + ENERGY_PER_TURN && hpRatio > 0.5
      && dmg("basic") * 2 < e.hp) {
      return { label: "Agua de Jamaica para cargar el especial", run: () => useSupport("item-agua") };
    }
    // 8) Defender para cargar el especial que remata o si estás muy débil.
    if (!can("special") && st.pEnergy + ENERGY_PER_TURN >= p.card.specialCost
      && (dmg("special") >= e.hp * 0.75 || hpRatio < 0.4)
      && dmg("power") < e.hp * 0.4) {
      return { label: "se defiende y carga energía para el especial", run: () => doDefend() };
    }
    if (hpRatio < 0.25 && p.hp <= incoming && !can("special")) {
      return { label: "se defiende: mitad de daño y +energía", run: () => doDefend() };
    }
    // 9) Ataque con mejor valor: daño + efecto del especial - costo.
    const specialBonus = p.card.type === "Fuego" ? 12
      : p.card.type === "Tierra" || p.card.type === "Luz" ? 10
      : p.card.type === "Eléctrico" || p.card.type === "Fantasma" ? 14
      : p.card.type === "Planta" || p.card.type === "Hielo" ? 8
      : p.card.type === "Agua" ? 7 : 9;
    // Guardar energía si el especial del próximo turno es mucho mejor.
    if (!can("special") && st.pEnergy + ENERGY_PER_TURN >= p.card.specialCost
      && dmg("special") > dmg("power") * 1.45 && e.hp > dmg("power") * 1.25
      && hpRatio > 0.45) {
      return { label: "golpe básico gratis, guardando energía para el especial", run: () => doAttack("player", "basic") };
    }
    const options: Array<{ mode: AttackMode; score: number }> = [
      { mode: "basic", score: dmg("basic") },
    ];
    if (can("power")) options.push({ mode: "power", score: dmg("power") - p.card.powerCost * 4 });
    if (can("special")) {
      options.push({
        mode: "special",
        score: dmg("special") + specialBonus - p.card.specialCost * 3.4
          + (eRatio < 0.6 ? 10 : 0) + (st.pEnergy >= p.card.specialCost + 3 ? 8 : 0),
      });
    }
    options.sort((a, b) => b.score - a.score);
    const best = options[0] as { mode: AttackMode; score: number };
    const label = best.mode === "basic" ? "golpe básico (gratis)"
      : best.mode === "power" ? `${POWER_NAME[p.card.type] ?? "poder"} de tipo ${p.card.type}`
      : `especial ${p.card.specialName}`;
    return { label, run: () => doAttack("player", best.mode) };
  };

  const maybeAuto = () => {
    if (!st.auto || st.autoScheduled || st.outcome || st.turn === "over" || st.turn === "enemy") return;
    if (st.lock || st.busy) return;
    if (st.turn === "player" && st.panel !== "main") return;
    st.autoScheduled = true;
    later(() => {
      st.autoScheduled = false;
      // Si lo apagaste a mano mientras esperaba, ya no actúa.
      if (!st.auto || st.outcome || st.lock || st.busy) return;
      const action = chooseAutoAction();
      if (!action) return;
      log(`🤖 Automático: ${action.label}.`);
      bump();
      action.run();
    }, 620);
  };
  autoFnRef.current = maybeAuto;

  const toggleAuto = () => {
    if (st.turn === "over" || st.outcome) { st.auto = false; bump(); return; }
    st.auto = !st.auto;
    log(st.auto
      ? "🤖 Automático ENCENDIDO: el juego elige poderes, ítems y cambios por ti. Tócalo otra vez para apagarlo."
      : "🤖 Automático apagado: tú mandas otra vez.");
    beep(st.auto ? 1040 : 520, 0.12, "triangle");
    bump();
    if (st.auto) maybeAuto();
  };

  const supportList = Object.entries(st.support).filter(([, n]) => n > 0);
  const effNow = effectiveness(pF.card.type, eF.card.type);
  const effLabel = effNow > 1 ? `¡Súper efectivo ×1.5! ${pF.card.type} vence a ${eF.card.type}`
    : effNow < 1 ? `Poco efectivo ×0.75 · ${eF.card.type} resiste a ${pF.card.type}`
    : `Daño normal · ${pF.card.type} vs ${eF.card.type}`;
  const enemyLook = lookForName(config.name);
  const battleLeader = leaderOf(save);

  // Barra de vida COMPACTA y difuminada (glass): vive en una franja
  // DEBAJO del campo, nunca encima de los ajolotes. Rival a la
  // izquierda, tuyo a la derecha, en el mismo lado que cada sprite.
  const fighterPanel = (f: Fighter, side: "player" | "enemy") => {
    const energy = side === "player" ? st.pEnergy : st.eEnergy;
    const team = side === "player" ? st.pTeam : st.eTeam;
    const active = side === "player" ? st.pActive : st.eActive;
    const hpPct = Math.max(0, (f.hp / f.maxHp) * 100);
    return (
      <div data-panel={side}
        className={`min-w-0 flex-1 overflow-hidden rounded-xl bg-white/85 px-2 pb-1.5 pt-1 shadow-lg ring-2 backdrop-blur-sm ${side === "player" ? "ring-[#1fb6a6]" : "ring-[#e63946]"}`}>
        <div className="flex items-center gap-1.5">
          {side === "player" ? (
            <span className="flex shrink-0 -space-x-2" title={`Controlas a ${leaderName(battleLeader)}`}>
              <span className={`overflow-hidden rounded-full ring-2 ring-[#2196c9] ${battleLeader === "deozz" ? "relative z-10" : "opacity-45"}`}><PersonPortrait look={DEOZZ_LOOK} size={20} label={battleLeader === "deozz" ? "Retrato de Deozz, a quien controlas" : "Retrato de Deozz"} /></span>
              <span className={`overflow-hidden rounded-full ring-2 ring-[#e63946] ${battleLeader === "danthe" ? "relative z-10" : "opacity-45"}`}><PersonPortrait look={DANTHE_LOOK} size={20} label={battleLeader === "danthe" ? "Retrato de Danthe, a quien controlas" : "Retrato de Danthe"} /></span>
            </span>
          ) : enemyLook ? (
            <span className="shrink-0 overflow-hidden rounded-full ring-2 ring-[#e63946]"><PersonPortrait look={enemyLook} size={20} label={`Retrato de ${config.name}`} /></span>
          ) : null}
          <span className={`hidden shrink-0 rounded px-1.5 py-px text-[9px] font-black text-white min-[560px]:inline-block ${side === "player" ? "bg-[#1fb6a6]" : "bg-[#e63946]"}`}>
            {side === "player" ? "🩷 TUYO" : `⚔️ ${config.name.toUpperCase()}`}
          </span>
          <span className="min-w-0 flex-1 truncate text-[13px] font-black leading-tight text-[#263238] sm:text-[14px]" title={`${f.card.name} · ${f.card.type} · ${RARITY_LABEL[f.card.rarity]}`}>
            {f.fused ? "🌀 " : ""}{f.card.icon} {f.card.name}{f.evo > 0 ? ` ${"✨".repeat(f.evo)}` : ""}
            <span className="hidden font-bold text-[#607d8b] min-[420px]:inline"> Nv.{f.level}</span>
            {f.shield ? " 🛡️" : ""}{f.burn > 0 ? " 🔥" : ""}{f.heal > 0 && !f.powerHealed ? ` 💚${f.heal}` : ""}
          </span>
          <span className="hidden shrink-0 gap-0.5 min-[560px]:flex" aria-hidden>
            {team.map((t, i) => (
              <span key={i} title={t.card.name} className={`flex h-4 w-4 items-center justify-center rounded-sm text-[9px] ring-1 ${i === active ? (side === "player" ? "bg-[#1fb6a6] ring-white" : "bg-[#e63946] ring-white") : t.hp > 0 && !t.gone ? "bg-[#ffe3ee] ring-black/10" : "bg-black/25 opacity-50 ring-black/10"}`}>{t.gone ? "🌀" : t.hp > 0 ? "🩷" : "💫"}</span>
            ))}
          </span>
          <span className="shrink-0 text-[11px] font-black text-[#8a6100]" aria-label={`Energía ${energy} de ${ENERGY_MAX}`}>⚡{energy}/{ENERGY_MAX}</span>
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-black/15 ring-1 ring-black/10" role="progressbar" aria-valuenow={f.hp} aria-valuemin={0} aria-valuemax={f.maxHp} aria-label={`Vida de ${f.card.name}: ${f.hp} de ${f.maxHp}`}>
            <div className="h-full rounded-full transition-all duration-500" style={{
              width: `${hpPct}%`,
              background: hpPct > 50 ? "#3ecf6f" : hpPct > 25 ? "#ffb020" : "#e63946",
            }} />
          </div>
          <span className="shrink-0 text-[11px] font-black leading-none text-[#37474f]">PV {f.hp}/{f.maxHp}</span>
        </div>
        <div className="mt-1 flex gap-[2px]" aria-hidden>
          {Array.from({ length: ENERGY_MAX }, (_, i) => (
            <span key={i} className={`h-[5px] flex-1 rounded-full ${i < energy ? "bg-[#ffb020]" : "bg-black/15"}`} />
          ))}
        </div>
      </div>
    );
  };

  const actBtn = "flex min-h-[44px] min-w-0 flex-col items-center justify-center rounded-lg px-1 py-1 text-center font-black text-white shadow transition active:scale-95 disabled:opacity-40 [@media(max-height:520px)]:min-h-[40px]";
  const actTitle = "block max-w-full text-[12.5px] leading-tight sm:text-[14px]";
  // Un solo renglón claro por botón (nombre · daño · costo): compacto
  // para que el campo conserve altura y los ajolotes se vean completos.
  const actSub = "block max-w-full text-center text-[10.5px] font-bold leading-[1.12] text-white/92 sm:text-[11px]";
  // Con el automático encendido los botones manuales se bloquean (para no
  // pelear contra la IA); el botón 🤖 siempre se puede tocar para apagarlo.
  const manualBusy = playerBusy || st.auto;
  const scene: BattleScene = config.scene ?? { map: "pueblo", x: 21.5, y: 17.5, phase: "dia", rain: false };
  const placeLabel = battlePlaceLabel(scene);
  const phaseIcon = scene.phase === "noche" ? "🌙" : scene.phase === "dia" ? "☀️" : "🌇";
  const platBg = INTERIORS[scene.map]
    ? (scene.map === "centro" ? "#8fb8ff" : scene.map === "ajolotario" ? "#7fd4c9" : "#e8c48f")
    : battleAreaOf(scene.x, scene.y) === "lago" ? "#c98d5f"
    : battleAreaOf(scene.x, scene.y) === "plaza" ? "#e6dcc0"
    : scene.phase === "noche" ? "#3f8a52" : "#8fd14f";

  return (
    <div className="absolute inset-0 z-40 flex min-h-0 flex-col overflow-hidden bg-[#7fd4f2]">
      <BattleBackdrop scene={scene} />
      {/* La cabecera va sobre las hojas (z-50): el botón automático se
          puede apagar a mano en cualquier momento del duelo. */}
      <div className="relative z-50 flex shrink-0 items-center justify-between gap-2 px-2 pt-1">
        <div className="min-w-0 truncate rounded-lg bg-black/55 px-2.5 py-0.5 text-[12.5px] font-black text-white">⚔️ vs {config.name} <span className="hidden font-bold text-white/75 min-[560px]:inline">· 📍 {placeLabel} {phaseIcon}{scene.rain && !INTERIORS[scene.map] ? " 🌧️" : ""}</span> <span className="hidden font-bold text-white/75 lg:inline">· {config.title} · {config.difficulty}</span></div>
        <button type="button" onClick={toggleAuto} aria-pressed={st.auto}
          aria-label={st.auto ? "Apagar modo automático de duelo" : "Encender modo automático de duelo: el juego elige poderes, ítems y cambios por ti"}
          className={`shrink-0 rounded-lg px-2.5 py-1 text-[12.5px] font-black shadow-lg transition active:scale-95 ${st.auto ? "auto-on bg-[#ffd23f] text-[#263238]" : "bg-[#263238] text-white ring-2 ring-white/70"}`}>
          🤖 Automático {st.auto ? "ON" : "OFF"}
        </button>
        <div className="hidden shrink-0 rounded-lg bg-black/55 px-2.5 py-0.5 text-[12.5px] font-bold text-[#ffd23f] sm:block">Premio: {config.coins}🪙{config.pack ? ` + sobre ${RARITY_LABEL[config.pack]}` : ""}</div>
      </div>

      {/* Campo pixelart limpio: RIVAL a la IZQUIERDA de frente y TUYO a
          la DERECHA de espaldas, grandes y completos. Las barras de
          vida van en la franja difuminada de abajo, fuera del campo. */}
      <div className="relative z-10 mx-auto min-h-0 w-full max-w-5xl flex-1">
        {/* plataformas bajo cada sprite, en su propio lado */}
        <div className="absolute bottom-[3%] left-[4%] h-[13%] w-[44%] sm:left-[10%] sm:w-[32%]" style={{ background: platBg, clipPath: "polygon(12% 18%,88% 18%,100% 42%,100% 62%,88% 86%,12% 86%,0 62%,0 42%)", boxShadow: "inset 0 -10px 0 rgba(0,0,0,.18), inset 0 6px 0 rgba(255,255,255,.35)" }} />
        <div className="absolute bottom-[2%] right-[4%] h-[14%] w-[46%] sm:right-[9%] sm:w-[34%]" style={{ background: platBg, clipPath: "polygon(12% 18%,88% 18%,100% 42%,100% 62%,88% 86%,12% 86%,0 62%,0 42%)", boxShadow: "inset 0 -10px 0 rgba(0,0,0,.2), inset 0 6px 0 rgba(255,255,255,.35)" }} />

        {/* Rival de frente, grande y sin nada encima. */}
        <div data-fighter="enemy" className={`absolute bottom-[7%] left-[3%] z-10 h-[88%] w-[46%] max-w-[420px] sm:left-[11%] sm:w-[33%] ${st.animE}`}>
          <div key={`e-${st.eActive}-${eF.card.id}`} className="battle-enter-e h-full">
            <div className="bob-soft h-full" style={{ animationDelay: ".55s" }}>
              <AjoloteArt card={eF.card} fluid align="bottom" fainted={eF.hp <= 0} />
            </div>
          </div>
          {st.dmgE && <>
            <div className="impact-burst absolute left-1/2 top-[42%] z-20 text-5xl" aria-hidden>💥</div>
            <div className="float-dmg absolute left-1/2 top-[10%] z-20 text-4xl font-black text-[#e63946] drop-shadow-[0_2px_0_#fff]">{st.dmgE}</div>
          </>}
          {st.animE.startsWith("lunge") && <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 whitespace-nowrap rounded bg-[#e63946] px-2 py-0.5 text-[11px] font-black text-white shadow">⚔️ ¡Ataca {eF.card.name}!</div>}
        </div>

        {/* Tuyo de espaldas, grande y completo. */}
        <div data-fighter="player" className={`absolute bottom-[5%] right-[3%] z-10 h-[94%] w-[48%] max-w-[460px] sm:right-[10%] sm:w-[35%] ${st.animP}`}>
          <div key={`p-${st.pActive}-${pF.card.id}`} className="battle-enter-p h-full">
            <div className="bob-soft h-full">
              <AjoloteArt card={pF.card} fluid align="bottom" view="back" fainted={pF.hp <= 0} />
            </div>
          </div>
          {pF.fused && <div className="pointer-events-none absolute inset-[6%] rounded-full ring-4 ring-[#b45cff]/70" />}
          {st.dmgP && <>
            <div className="impact-burst absolute left-1/2 top-[42%] z-20 text-5xl" aria-hidden>💥</div>
            <div className="float-dmg absolute left-1/2 top-[4%] z-20 text-4xl font-black text-[#e63946] drop-shadow-[0_2px_0_#fff]">{st.dmgP}</div>
          </>}
          {st.animP.startsWith("lunge") && <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 whitespace-nowrap rounded bg-[#1fb6a6] px-2 py-0.5 text-[11px] font-black text-white shadow">⚔️ ¡Ataca {pF.card.name}!</div>}
        </div>
      </div>

      {/* Franja de vida difuminada DEBAJO del campo: las barras ya no
          tapan a ningún ajolote y se leen de un vistazo. */}
      <div className="relative z-20 mx-auto -mt-2 flex w-full max-w-5xl shrink-0 gap-1.5 px-2 sm:gap-2">
        {fighterPanel(eF, "enemy")}
        {fighterPanel(pF, "player")}
      </div>

      {/* Registro + acciones: en horizontal van lado a lado para que el
          campo conserve su altura; en vertical se apilan. */}
      <div className="relative z-20 shrink-0 px-2 pb-1.5 pt-1.5">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-1.5 sm:flex-row sm:items-stretch">
          <div className="min-w-0 rounded-xl bg-[#263238]/95 px-2.5 py-1.5 text-white shadow sm:basis-[30%]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-black ${st.turn === "player" && !st.busy ? "bg-[#1fb6a6] text-white" : st.turn === "switch" ? "bg-[#ffb020] text-[#263238]" : "bg-white/20 text-white"}`}>
                {st.turn === "over" ? "🏁 Fin" : st.auto ? "🤖 Automático jugando…" : st.turn === "switch" ? "💫 Elige quién sigue" : st.turn === "player" && !st.busy ? "⚡ Tu turno" : "⏳ Turno rival…"}
              </span>
              <span className={`text-[11px] font-black ${effNow > 1 ? "text-[#5eead4]" : effNow < 1 ? "text-[#fda4af]" : "text-white/70"}`}>{effLabel}</span>
            </div>
            <div className="mt-0.5 text-[12.5px] font-semibold leading-snug">
              {st.log[0]}
              {st.log[1] && <div className="text-[12px] text-white/55 [@media(max-height:620px)]:hidden">{st.log[1]}</div>}
            </div>
            <div className="mt-0.5 text-[11px] font-bold text-white/65 [@media(max-height:520px)]:hidden">✨ Especial: {pF.card.specialName} · {pF.card.specialCost}⚡ y puede ser crítico{pF.card.heal > 0 ? ` · 💚 cura ${pF.heal} PV (1 vez)` : ""}</div>
          </div>

          <div className="grid grid-cols-4 content-stretch gap-1.5 sm:basis-[70%]">
            <button type="button" disabled={manualBusy} onClick={() => doAttack("player", "basic")}
              aria-label={`Golpe básico, cuesta ${COST_BASIC} de energía, daño estimado ${estimatedDamage("basic")}`}
              className={`${actBtn} bg-[#e63946]`}>
              <span className={actTitle}>⚔️ Básico</span>
              <span className={actSub}>≈{estimatedDamage("basic")} daño · gratis</span>
            </button>
            <button type="button" disabled={manualBusy || st.pEnergy < pF.card.powerCost} onClick={() => doAttack("player", "power")}
              aria-label={`Poder ${POWER_NAME[pF.card.type] ?? ""} de tipo ${pF.card.type}, cuesta ${pF.card.powerCost} de energía, daño estimado ${estimatedDamage("power")}`}
              className={`${actBtn} bg-[#fb8500]`}>
              <span className={actTitle}>{pF.card.icon} Poder</span>
              <span className={actSub} title={POWER_NAME[pF.card.type] ?? ""}>{POWER_NAME[pF.card.type] ?? "Poder"} · ≈{estimatedDamage("power")} · {pF.card.powerCost}⚡</span>
            </button>
            <button type="button" disabled={manualBusy || st.pEnergy < pF.card.specialCost} onClick={() => doAttack("player", "special")}
              aria-label={`Especial ${pF.card.specialName}, cuesta ${pF.card.specialCost} de energía, daño estimado ${estimatedDamage("special")}, puede ser crítico`}
              className={`${actBtn} bg-[#b45cff] ${st.pEnergy >= pF.card.specialCost && !manualBusy ? "ring-2 ring-white" : ""}`}>
              <span className={actTitle}>✨ Especial</span>
              <span className={actSub} title={pF.card.specialName}>{pF.card.specialName} · ≈{estimatedDamage("special")} · {pF.card.specialCost}⚡</span>
            </button>
            <button type="button" disabled={manualBusy} onClick={doDefend}
              aria-label={`Defender: mitad de daño y recuperas ${ENERGY_PER_TURN} de energía`}
              className={`${actBtn} bg-[#2b6cff]`}>
              <span className={actTitle}>🛡️ Defender</span>
              <span className={actSub}>mitad daño · +{ENERGY_PER_TURN}⚡</span>
            </button>
            <button type="button" disabled={manualBusy} onClick={() => { st.panel = "items"; bump(); }}
              className={`${actBtn} bg-[#2f9e44]`}>
              <span className={actTitle}>🎒 Ítems</span>
              <span className={actSub}>trampas y fusión</span>
            </button>
            <button type="button" disabled={manualBusy} onClick={() => { st.panel = "switch"; bump(); }}
              className={`${actBtn} bg-[#1fb6a6]`}>
              <span className={actTitle}>🔄 Cambiar</span>
              <span className={actSub}>gasta turno</span>
            </button>
            <button type="button" disabled={manualBusy || !config.canFlee} onClick={() => onFinish("flee")}
              className={`${actBtn} bg-[#78909c]`}>
              <span className={actTitle}>🏃 Huir</span>
              <span className={actSub}>{config.canFlee ? "sin premio" : "no se puede"}</span>
            </button>
            <div className="flex min-h-[44px] min-w-0 flex-col items-center justify-center rounded-lg bg-[#263238]/90 px-1 py-1 text-center shadow [@media(max-height:520px)]:min-h-[40px]" aria-label={`Tu energía ${st.pEnergy} de ${ENERGY_MAX}, se regenera ${ENERGY_PER_TURN} por turno`}>
              <span className="text-[14px] font-black leading-tight text-[#ffd23f]">⚡ {st.pEnergy}/{ENERGY_MAX}</span>
              <span className="text-[10.5px] font-bold leading-tight text-white/85">+{ENERGY_PER_TURN} por turno</span>
            </div>
          </div>
        </div>
      </div>

      {/* Ítems / cambiar / fin: hoja sobre el campo, sin mover el layout */}
      {((st.turn === "over" && st.outcome) || st.panel !== "main") && (
        <div className="absolute inset-0 z-30 flex items-end justify-center bg-black/40 p-2 sm:items-center">
          {st.turn === "over" && st.outcome ? (
            <div className="pop-in w-full max-w-md rounded-3xl bg-white p-4 text-center shadow-2xl">
              <div className="text-2xl font-black leading-tight text-[#263238] sm:text-3xl">
                {st.outcome === "win" ? `🏆 ¡Victoria! +${config.coins}🪙${config.pack ? ` y un sobre ${RARITY_LABEL[config.pack]}` : ""}` : "💫 Derrota… a mejorar cartas y volver"}
              </div>
              <p className="mt-1 text-sm font-bold text-[#546e7a]">✓ El resultado se guardará automáticamente</p>
              <button type="button" onClick={() => { st.auto = false; onFinish(st.outcome as "win" | "lose"); }} className="mt-3 rounded-full bg-[#1fb6a6] px-8 py-3 text-lg font-black text-white active:scale-95">Aceptar y salir</button>
            </div>
          ) : st.panel === "items" ? (
            <div className="pop-in max-h-full w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-3 shadow-2xl">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-black text-[#263238]">🎒 Ítems, trampas y fusiones (energía: {st.pEnergy}⚡)</span>
                <button type="button" onClick={() => { st.panel = "main"; bump(); }} className="shrink-0 rounded-full bg-[#eceff1] px-3 py-1.5 font-black text-[#263238]">← Volver</button>
              </div>
              {supportList.length === 0 ? <p className="py-3 text-center font-bold text-[#78909c]">No tienes cartas de apoyo. Salen en los sobres 🎴</p> : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {supportList.map(([id, n]) => {
                    const c = CARD_MAP.get(id) as CardDef;
                    const cost = c.kind === "fusion" ? 4 : id === "item-pan" || id === "item-chile" ? 2 : c.kind === "trap" ? 2 : 1;
                    const gate = FUSION_UNLOCK[id];
                    const locked = !!(gate && !storyProgress(save)[gate.key]);
                    return (
                      <button key={id} type="button" disabled={st.auto || st.pEnergy < cost || locked} onClick={() => useSupport(id)}
                        className="rounded-2xl bg-[#fff6e0] p-2.5 text-left shadow ring-2 disabled:opacity-40" style={{ ["--tw-ring-color" as string]: RARITY_COLOR[c.rarity] }}>
                        <div className="font-black text-[#263238]">{locked ? "🔒 Carta sellada" : `${c.icon} ${c.name}`} ×{n}</div>
                        <div className="text-[11px] font-semibold leading-tight text-[#546e7a]">{locked ? "Se revelará cuando avances en la historia." : c.desc}</div>
                        <div className="mt-1 text-xs font-black text-[#b8860b]">{locked ? "🔒 Aún no se revela" : `Cuesta ${cost}⚡`}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="pop-in max-h-full w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-3 shadow-2xl">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-black text-[#263238]">
                  {st.panel === "fusion" ? "🌀 Elige con quién fusionar (4⚡)" : st.panel === "revive" ? "🍞 Elige a quién revivir (2⚡)" : st.turn === "switch" ? "💫 Elige quién sigue peleando" : "🔄 Cambiar ajolote (gasta tu turno)"}
                </span>
                {st.turn !== "switch" && <button type="button" onClick={() => { st.panel = "main"; st.pendingFusion = null; bump(); }} className="shrink-0 rounded-full bg-[#eceff1] px-3 py-1.5 font-black text-[#263238]">← Volver</button>}
              </div>
              <div className="flex flex-wrap gap-2">
                {st.pTeam.map((f, i) => {
                  const eligible = st.panel === "revive" ? f.hp <= 0 && !f.gone : f.hp > 0 && !f.gone && i !== st.pActive;
                  if (!eligible) return null;
                  return (
                    <button key={i} type="button" disabled={st.auto}
                      onClick={() => st.panel === "fusion" ? doFusion(i) : st.panel === "revive" ? doRevive(i) : doSwitch(i, st.turn === "switch")}
                      className="flex items-center gap-2 rounded-2xl bg-[#e0f7f4] px-3 py-2 font-black text-[#263238] shadow ring-2 ring-[#1fb6a6] active:scale-95">
                      <AjoloteArt card={f.card} size={52} fainted={f.hp <= 0} />
                      {f.card.name} · PV {f.hp}/{f.maxHp}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------- Menú: colección / tienda / misiones / ajustes ----------
function MenuOverlay({ tab, setTab, save, updateSave, close, showToast, beep, onBuyPack, onReset, onRestore, onManualSave, lastSavedAt, saveStatus, onSaveAndExit }: {
  tab: MenuTab; setTab: (t: MenuTab) => void; save: SaveState;
  updateSave: (fn: (s: SaveState) => void, saveNow?: boolean) => void;
  close: () => void; showToast: (m: string) => void;
  beep: (f: number, d?: number, t?: OscillatorType) => void;
  onBuyPack: (r: Rarity) => void; onReset: () => Promise<void>;
  onManualSave: () => Promise<string | null>; lastSavedAt: string | null;
  saveStatus: "idle" | "saving" | "saved" | "error"; onSaveAndExit: () => void;
  onRestore: (parsed: SaveState) => void;
}) {
  const [filter, setFilter] = useState<string>("todos");
  const [selected, setSelected] = useState<string | null>(null);
  const [backup, setBackup] = useState("");
  const [importText, setImportText] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [manualMsg, setManualMsg] = useState("");

  const ownedIds = Object.keys(save.collection).filter((id) => (save.collection[id]?.count ?? 0) > 0);
  const distinct = ownedIds.length;
  const totalCards = Object.values(save.collection).reduce((a, o) => a + o.count, 0);

  const toggleTeam = (id: string) => {
    const card = CARD_MAP.get(id) as CardDef;
    if (card.kind !== "ajolote") return;
    updateSave((s) => {
      if (s.team.includes(id)) s.team = s.team.filter((t) => t !== id);
      else if (s.team.length < 3) s.team = [...s.team, id];
    }, true);
    beep(760, 0.08, "triangle");
  };

  const upgrade = (id: string) => {
    const card = CARD_MAP.get(id) as CardDef;
    const owned = save.collection[id];
    if (!owned || owned.level >= 5) return;
    const cost = upgradeCost(card, owned.level);
    if (owned.count < 2) { showToast("Necesitas una carta repetida para mejorar 🃏"); return; }
    if (save.coins < cost) { showToast(`Te faltan monedas: cuesta ${cost}🪙`); return; }
    updateSave((s) => {
      const o = s.collection[id] as { count: number; level: number };
      o.count -= 1; o.level += 1; s.coins -= cost; s.upgrades += 1;
    }, true);
    beep(1040, 0.15, "triangle");
    showToast(`⭐ ${card.name} subió a nivel ${owned.level + 1} (+9% stats). ✓ Guardado`);
  };

  const evolve = (id: string) => {
    const card = CARD_MAP.get(id) as CardDef;
    const owned = save.collection[id];
    if (!owned || card.kind !== "ajolote") return;
    const evo = owned.evo ?? 0;
    if (evo >= 2) return;
    const story = storyProgress(save);
    if (evo === 0 && !story.evo1) { showToast("🔒 Evolución I se desbloquea en el Capítulo 3: vence a 2 rivales"); return; }
    if (evo === 1 && !story.evo2) { showToast("🔒 Evolución II se desbloquea en el Capítulo 5: vence a 6 rivales"); return; }
    const needLevel = evo === 0 ? 3 : 5;
    if (owned.level < needLevel) { showToast(`Necesitas nivel ${needLevel} para evolucionar (mejórala con repetidas)`); return; }
    const cost = evolveCost(card, evo);
    if (save.coins < cost) { showToast(`Te faltan monedas: evolucionar cuesta ${cost}🪙`); return; }
    updateSave((x) => {
      const o = x.collection[id] as { count: number; level: number; evo?: number };
      o.evo = evo + 1; x.coins -= cost;
    }, true);
    beep(1240, 0.25, "triangle");
    showToast(`✨ ¡${card.name} evolucionó a Evolución ${evo + 1 === 1 ? "I" : "II"}! +18% stats. ✓ Guardado`);
  };

  const sellDup = (id: string, all: boolean) => {
    const card = CARD_MAP.get(id) as CardDef;
    const owned = save.collection[id];
    if (!owned || owned.count < 2) return;
    const n = all ? owned.count - 1 : 1;
    const gain = SELL_PRICE[card.rarity] * n;
    updateSave((s) => {
      const o = s.collection[id] as { count: number; level: number };
      o.count -= n; s.coins += gain;
    }, true);
    beep(1180, 0.1, "triangle");
    showToast(`🪙 Vendiste ${n}× ${card.name} por ${gain} monedas. ✓ Guardado`);
  };

  const missionValue = (metric: string): number => {
    switch (metric) {
      case "wins": return save.wins;
      case "packs": return save.packsOpened;
      case "distinct": return distinct;
      case "upgrades": return save.upgrades;
      case "bike": return save.hasBike ? 1 : 0;
      case "champion": return save.championBeaten ? 1 : 0;
      case "cityVisits": return save.cityVisits ?? 0;
      case "cityWins": return save.cityWins ?? 0;
      case "cityBuys": return save.cityBuys ?? 0;
      case "cityChampion": return save.beatenRivals.includes("valentina") ? 1 : 0;
      default: return 0;
    }
  };

  const tabs: Array<{ id: MenuTab; label: string }> = [
    { id: "coleccion", label: "🃏 Colección" },
    { id: "tienda", label: "🛒 Tienda" },
    { id: "misiones", label: "📖 Historia" },
    { id: "ajustes", label: "⚙️ Ajustes" },
  ];
  const selCard = selected ? CARD_MAP.get(selected) : undefined;
  const selOwned = selected ? save.collection[selected] : undefined;

  // Los ajolotes secretos no existen en la colección hasta encontrarlos:
  // ni su carta, ni su tipo, ni en el conteo total.
  const secretOwned = (id: string) => (save.collection[id]?.count ?? 0) > 0;
  const ghostOwned = SECRET_CARD_IDS.some((id) => secretOwned(id) && CARD_MAP.get(id)?.type === "Fantasma");
  const visibleTotal = CARDS.length - SECRET_CARD_IDS.filter((id) => !secretOwned(id)).length;
  const filtered = CARDS.filter((c) => {
    if (SECRET_CARD_IDS.includes(c.id) && !secretOwned(c.id)) return false;
    if (filter === "todos") return true;
    if (filter === "mios") return (save.collection[c.id]?.count ?? 0) > 0;
    if (filter === "apoyo") return c.kind !== "ajolote";
    return c.type === filter;
  }).sort((a, b) => RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity) || a.name.localeCompare(b.name));

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-[#fff8ea]/98">
      <div className="flex items-center gap-2 p-3 pb-2">
        <div className="flex flex-1 flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button key={t.id} type="button" onClick={() => { setTab(t.id); beep(700, 0.05, "triangle"); }}
              className={`rounded-full px-3.5 py-2 font-black shadow active:scale-95 ${tab === t.id ? "bg-[#1fb6a6] text-white" : "bg-white text-[#37474f]"}`}>{t.label}</button>
          ))}
        </div>
        <div className="rounded-full bg-[#263238] px-3 py-2 font-black text-[#ffd23f]">🪙 {save.coins}</div>
        <button type="button" aria-label="Cerrar menú" onClick={close} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e63946] text-lg font-black text-white shadow active:scale-90">✕</button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {tab === "coleccion" && (
          <div className="mx-auto max-w-4xl">
            <div className="mb-3 rounded-3xl bg-white p-3 shadow">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-black text-[#263238]">⚔️ Tu equipo de duelo ({save.team.length}/3)</h2>
                <span className="text-sm font-bold text-[#78909c]">Colección: {distinct}/{visibleTotal} distintas · {totalCards} cartas · {save.wins} victorias</span>
              </div>
              {save.team.length === 0 ? (
                <p className="font-bold text-[#78909c]">Sin equipo todavía. Ve con Don Paco a elegir tu primer ajolote 🩷</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {save.team.map((id) => {
                    const c = CARD_MAP.get(id) as CardDef;
                    return <CardView key={id} card={c} level={save.collection[id]?.level ?? 1} evo={save.collection[id]?.evo ?? 0} small onClick={() => setSelected(id)} selected />;
                  })}
                  {Array.from({ length: 3 - save.team.length }).map((_, i) => (
                    <div key={i} className="flex min-h-[120px] items-center justify-center rounded-2xl border-4 border-dashed border-[#cfd8dc] font-black text-[#90a4ae]">Vacío</div>
                  ))}
                </div>
              )}
              <p className="mt-2 text-xs font-semibold text-[#78909c]">Toca una carta para verla, mejorarla con repetidas o meterla/sacarla del equipo.</p>
            </div>
            <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto pb-1">
              {["mios", "todos", "Agua", "Fuego", "Planta", "Eléctrico", "Hielo", "Tierra", "Sombra", "Luz", ...(ghostOwned ? ["Fantasma"] : []), "apoyo"].map((f) => (
                <button key={f} type="button" onClick={() => setFilter(f)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-black shadow active:scale-95 ${filter === f ? "bg-[#263238] text-white" : "bg-white text-[#37474f]"}`}>
                  {f === "mios" ? "⭐ Mis cartas" : f === "todos" ? `Todas (${visibleTotal})` : f === "apoyo" ? "🎒 Apoyo" : f === "Fantasma" ? "👻 Fantasma" : f}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((c) => {
                const owned = save.collection[c.id];
                const has = (owned?.count ?? 0) > 0;
                return (
                  <div key={c.id} className={has ? "" : "opacity-45 grayscale"}>
                    <CardView card={c} level={owned?.level ?? 1} evo={owned?.evo ?? 0} count={owned?.count} small
                      locked={!!(FUSION_UNLOCK[c.id] && !storyProgress(save)[FUSION_UNLOCK[c.id]?.key as "fusionRio"])}
                      selected={save.team.includes(c.id)}
                      onClick={() => setSelected(c.id)} />
                    {!has && <div className="mt-0.5 text-center text-[11px] font-black text-[#78909c]">🔒 Aún no la tienes</div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "tienda" && (
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-1 text-xl font-black text-[#263238]">🛒 Tienda de Don Paco</h2>
            <p className="mb-3 text-sm font-semibold text-[#546e7a]">Cada sobre trae 5 cartas al azar de su rareza: 4 ajolotes distintos de esa rareza + 1 carta de apoyo. Un sobre común trae comunes, uno raro trae raros, y así. Todo se gana duelando, nada de pay-to-win.</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {RARITIES.map((r) => (
                <div key={r} className="relative overflow-hidden rounded-3xl p-3.5 text-center shadow-lg" style={{ background: `linear-gradient(150deg, ${RARITY_COLOR[r]}, ${RARITY_COLOR[r]}99 55%, #fff6e0)` }}>
                  {(r === "legendario" || r === "exotico" || r === "epico") && <div className="card-shine pointer-events-none absolute inset-0" />}
                  <div className="text-5xl">🎴</div>
                  <div className="mt-1 font-black text-[#263238]">Sobre {RARITY_LABEL[r]}</div>
                  <div className="text-xs font-bold text-[#37474f]">4 ajolotes {RARITY_PLURAL[r]} distintos + 1 apoyo, al azar</div>
                  <button type="button" disabled={save.coins < PACK_PRICE[r]} onClick={() => onBuyPack(r)}
                    aria-label={`Comprar sobre ${RARITY_LABEL[r]} por ${PACK_PRICE[r]} monedas`}
                    className="mt-2.5 w-full rounded-full bg-[#263238] py-2.5 font-black text-[#ffd23f] shadow active:scale-95 disabled:opacity-40">
                    🪙 {PACK_PRICE[r]} — Comprar
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 shadow">
              <div className="text-6xl">🚲</div>
              <div className="min-w-[200px] flex-1">
                <div className="text-lg font-black text-[#263238]">Bicicleta del pueblo</div>
                <p className="text-sm font-semibold text-[#546e7a]">Cruza Xochimilquito pedaleando casi al doble de rápido. Se activa con el botón 🚲 en pantalla.</p>
              </div>
              {save.hasBike ? (
                <div className="rounded-full bg-[#e0f7f4] px-4 py-2.5 font-black text-[#0b7a6e]">✓ Ya es tuya</div>
              ) : (
                <button type="button" disabled={save.coins < BIKE_PRICE}
                  onClick={() => {
                    updateSave((s) => { s.coins -= BIKE_PRICE; s.hasBike = true; }, true);
                    beep(1040, 0.18, "triangle");
                    showToast("🚲 ¡Bici comprada! Toca el botón 🚲 para pedalear. ✓ Guardado");
                  }}
                  className="rounded-full bg-[#1fb6a6] px-5 py-3 font-black text-white shadow active:scale-95 disabled:opacity-40">
                  🪙 {BIKE_PRICE} — Comprar bici
                </button>
              )}
            </div>

            <h3 className="mb-2 mt-5 text-lg font-black text-[#263238]">🧺 Vender cartas repetidas</h3>
            {ownedIds.filter((id) => (save.collection[id]?.count ?? 0) > 1).length === 0 ? (
              <p className="rounded-2xl bg-white p-3 font-bold text-[#78909c] shadow">No tienes repetidas por ahora. Cuando te salgan, aquí las vendes o las usas para mejorar.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {ownedIds.filter((id) => (save.collection[id]?.count ?? 0) > 1).map((id) => {
                  const c = CARD_MAP.get(id) as CardDef;
                  const owned = save.collection[id] as { count: number; level: number };
                  return (
                    <div key={id} className="flex items-center gap-2.5 rounded-2xl bg-white p-2.5 shadow">
                      {c.kind === "ajolote" ? <AjoloteArt card={c} size={52} /> : <span className="text-4xl">{c.icon}</span>}
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-black text-[#263238]">{c.name} ×{owned.count}</div>
                        <div className="text-xs font-bold" style={{ color: RARITY_COLOR[c.rarity] }}>{RARITY_LABEL[c.rarity]} · {SELL_PRICE[c.rarity]}🪙 c/u</div>
                      </div>
                      <button type="button" onClick={() => sellDup(id, false)} aria-label={`Vender una ${c.name}`} className="rounded-full bg-[#ffb020] px-3 py-2 text-sm font-black text-[#263238] active:scale-95">Vender 1</button>
                      <button type="button" onClick={() => sellDup(id, true)} aria-label={`Vender todas las repetidas de ${c.name}`} className="rounded-full bg-[#263238] px-3 py-2 text-sm font-black text-[#ffd23f] active:scale-95">Todas</button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "misiones" && (
          <div className="mx-auto max-w-2xl">
            {(() => {
              const story = storyProgress(save);
              return (
                <div className="mb-4 rounded-3xl bg-[#263238] p-4 text-white shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-black">📖 {story.cityChampionBeaten ? "🏆 Campeones de todo" : story.freeMode && story.beaten < 9 ? "🏆 Modo libre" : `${story.chapter.chapter}: ${story.chapter.name}`}</h2>
                    <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-black">Rivales vencidos: {story.beaten}/13{save.championBeaten ? " + campeona 👑" : ""}</span>
                  </div>
                  <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-white/20">
                    <div className="h-full rounded-full bg-[#1fb6a6] transition-all" style={{ width: `${Math.min(100, (story.beaten / 13) * 100)}%` }} />
                  </div>
                  <p className="mt-2 text-sm font-bold text-white/85">
                    {story.cityChampionBeaten
                      ? "Pueblo y ciudad conquistados 🎉 Modo libre sin límite: duelen, coleccionen y evolucionen."
                      : story.beaten >= 11
                        ? "Siguiente: la gran final urbana contra Valentina en la Arena Ciudad."
                        : story.freeMode && story.beaten < 9
                          ? "Historia del pueblo terminada 🎉 La liga de Ciudad Ajolotepec sigue abierta: camión al sur del pueblo."
                          : story.next
                            ? story.next.id === "final"
                              ? "Siguiente: el reto final contra la campeona en el Centro de Duelos."
                              : `Siguiente capítulo: vence a ${story.next.req} rival${story.next.req === 1 ? "" : "es"} en total. Lo nuevo se explicará en diálogo cuando se desbloquee.`
                            : "Solo falta la campeona."}
                  </p>
                  <div className="mt-3 grid gap-1.5">
                    {STORY_MILESTONES.map((m) => {
                      const done = m.id === "final" ? story.freeMode : story.beaten >= m.req;
                      const current = story.chapter.id === m.id;
                      return (
                        <div key={m.id} className={`flex items-center gap-2.5 rounded-2xl px-3 py-2 ${current ? "bg-[#1fb6a6]/30 ring-2 ring-[#1fb6a6]" : "bg-white/10"}`}>
                          <span className="text-lg">{done ? "✅" : current ? "▶️" : "🔒"}</span>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-black leading-tight">{done || current ? `${m.chapter}: ${m.name}` : `${m.chapter}: ???`}</div>
                            <div className="text-xs font-semibold text-white/75">{done ? `Desbloqueado: ${m.unlock}` : current ? m.desc : "Se revelará al avanzar en la historia."}</div>
                          </div>
                          {!done && m.id !== "final" && <span className="shrink-0 text-xs font-black text-[#ffd23f]">{story.beaten}/{m.req} rivales</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
            <h2 className="mb-3 text-xl font-black text-[#263238]">🎯 Misiones del pueblo y la ciudad</h2>
            <div className="grid gap-2.5">
              {MISSIONS.map((m) => {
                const value = Math.min(missionValue(m.metric), m.goal);
                const done = value >= m.goal;
                const claimed = save.missionsClaimed.includes(m.id);
                return (
                  <div key={m.id} className="rounded-3xl bg-white p-3.5 shadow">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-black text-[#263238]">{claimed ? "✅" : done ? "🎁" : "🎯"} {m.name}</div>
                        <div className="text-sm font-semibold text-[#546e7a]">{m.desc} · {value}/{m.goal}</div>
                      </div>
                      {claimed ? <span className="rounded-full bg-[#eceff1] px-3 py-2 text-sm font-black text-[#78909c]">Cobrada</span>
                        : done ? (
                          <button type="button" onClick={() => {
                            updateSave((s) => { s.coins += m.reward; s.missionsClaimed.push(m.id); }, true);
                            beep(1180, 0.15, "triangle");
                            showToast(`🎯 Misión cumplida: +${m.reward}🪙. ✓ Guardado`);
                          }} className="rounded-full bg-[#1fb6a6] px-4 py-2.5 font-black text-white shadow active:scale-95">Cobrar {m.reward}🪙</button>
                        ) : <span className="rounded-full bg-[#fff3d6] px-3 py-2 text-sm font-black text-[#b8860b]">Premio {m.reward}🪙</span>}
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#eceff1]">
                      <div className="h-full rounded-full bg-[#1fb6a6] transition-all" style={{ width: `${(value / m.goal) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 rounded-3xl bg-white p-4 shadow">
              <h3 className="font-black text-[#263238]">🏆 Rivales derrotados ({save.beatenRivals.length}/{RIVALS.length})</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {RIVALS.map((r) => (
                  <span key={r.id} className={`rounded-full px-3 py-1.5 text-sm font-black ${save.beatenRivals.includes(r.id) ? "bg-[#1fb6a6] text-white" : "bg-[#eceff1] text-[#78909c]"}`}>
                    {save.beatenRivals.includes(r.id) ? "✓" : "○"} {r.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "ajustes" && (
          <div className="mx-auto max-w-2xl">
            <h2 className="mb-3 text-xl font-black text-[#263238]">⚙️ Ajustes</h2>
            <div className="grid gap-3">
              <div className="rounded-3xl bg-white p-4 shadow">
                <div className="mb-2 font-black text-[#263238]">🧑‍🤝‍🧑 Personaje que controlas</div>
                <div className="flex gap-2">
                  {([
                    { id: "deozz" as Leader, name: "Deozz", look: DEOZZ_LOOK, ring: "ring-[#2196c9]", bg: "bg-[#2196c9]" },
                    { id: "danthe" as Leader, name: "Danthe", look: DANTHE_LOOK, ring: "ring-[#e63946]", bg: "bg-[#e63946]" },
                  ]).map((c) => {
                    const active = leaderOf(save) === c.id;
                    return (
                      <button key={c.id} type="button" aria-pressed={active} aria-label={`Controlar a ${c.name}`}
                        onClick={() => {
                          if (active) return;
                          updateSave((s) => { s.leader = c.id; }, true);
                          beep(c.id === "danthe" ? 880 : 660, 0.1, "triangle");
                          showToast(`⇄ Ahora controlas a ${c.name}; ${c.id === "danthe" ? "Deozz" : "Danthe"} te sigue. ✓ Guardado`);
                        }}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2 font-black shadow active:scale-95 ${active ? `${c.bg} text-white` : "bg-[#eceff1] text-[#37474f]"}`}>
                        <span className={`overflow-hidden rounded-full ring-2 ${c.ring} ${active ? "" : "opacity-60"}`}><PersonPortrait look={c.look} size={30} label={`Retrato de ${c.name}`} /></span>
                        {c.name}{active ? " ✓" : ""}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs font-semibold text-[#78909c]">El que elijas camina al frente con el joystick y el otro te sigue. También puedes intercambiarlos al instante con el botón ⇄ arriba a la izquierda en el pueblo (o la tecla C). Tu elección se guarda en la partida.</p>
              </div>
              <div className="rounded-3xl bg-white p-4 shadow">
                <div className="mb-2 font-black text-[#263238]">🎨 Calidad gráfica</div>
                <div className="flex gap-2">
                  {(["baja", "media", "alta"] as const).map((q) => (
                    <button key={q} type="button" onClick={() => { updateSave((s) => { s.quality = q; }, true); showToast(`Calidad ${q}. ✓ Guardado`); }}
                      className={`flex-1 rounded-full py-2.5 font-black capitalize shadow active:scale-95 ${save.quality === q ? "bg-[#1fb6a6] text-white" : "bg-[#eceff1] text-[#37474f]"}`}>{q}</button>
                  ))}
                </div>
                <p className="mt-2 text-xs font-semibold text-[#78909c]">Baja: fluida en teléfonos gama baja (como el A10) sin verse barata. Alta: sombras, brillos de faroles y más lluvia.</p>
              </div>
              <div className="flex items-center justify-between rounded-3xl bg-white p-4 shadow">
                <span className="font-black text-[#263238]">🔊 Sonidos y música</span>
                <button type="button" onClick={() => updateSave((s) => { s.sound = !s.sound; }, true)}
                  className={`rounded-full px-5 py-2.5 font-black text-white shadow active:scale-95 ${save.sound ? "bg-[#1fb6a6]" : "bg-[#90a4ae]"}`}>{save.sound ? "Activados" : "Silencio"}</button>
              </div>
              <div className="rounded-3xl bg-white p-4 shadow">
                <div className="font-black text-[#263238]">💾 Guardado de la partida</div>
                <p className="mt-1 text-sm font-semibold text-[#546e7a]">Se guarda sola en el servidor después de cada combate, compra, sobre y mejora, y también cuando tocas Guardar. Al volver a entrar, continúas tal cual la dejaste, sin pegar códigos.</p>
                <p aria-live="polite" className="mt-1.5 text-sm font-black text-[#0b7a6e]">
                  {saveStatus === "saving" ? "💾 Guardando…" : saveStatus === "error" ? "⚠️ El último guardado falló: toca Guardar para reintentar" : lastSavedAt ? `✓ Guardado · ${lastSavedAt}` : "Aún no hay guardado en esta sesión"}
                </p>
                {manualMsg && <p aria-live="polite" className="mt-1 rounded-xl bg-[#e0f7f4] px-3 py-1.5 text-sm font-black text-[#0b7a6e]">{manualMsg}</p>}
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button type="button" disabled={saveStatus === "saving"} aria-label="Guardar partida ahora"
                    onClick={() => { void onManualSave().then((label) => setManualMsg(label ? `✓ Guardado · ${label}` : "⚠️ No se pudo guardar. Revisa tu conexión e inténtalo otra vez")); }}
                    className="rounded-full bg-[#1fb6a6] px-5 py-2.5 font-black text-white shadow active:scale-95 disabled:opacity-60">
                    {saveStatus === "saving" ? "💾 Guardando…" : "💾 Guardar"}
                  </button>
                  <button type="button" disabled={saveStatus === "saving"} onClick={onSaveAndExit}
                    className="rounded-full bg-[#263238] px-5 py-2.5 font-black text-white shadow active:scale-95 disabled:opacity-60">
                    🚪 Guardar y salir
                  </button>
                </div>
                <button type="button" onClick={() => {
                  const code = btoa(unescape(encodeURIComponent(JSON.stringify(save))));
                  setBackup(code);
                }} className="mt-2.5 rounded-full bg-[#eceff1] px-4 py-2.5 font-black text-[#263238] active:scale-95">Ver código de respaldo (opcional)</button>
                {backup && (
                  <div className="mt-2">
                    <textarea readOnly value={backup} aria-label="Código de respaldo" className="h-20 w-full rounded-2xl bg-[#f5f5f5] p-2 text-[11px]" />
                    <button type="button" onClick={() => { void navigator.clipboard?.writeText(backup); showToast("📋 Código copiado"); }} className="mt-1.5 rounded-full bg-[#263238] px-4 py-2 font-black text-white active:scale-95">Copiar código</button>
                  </div>
                )}
                <div className="mt-3">
                  <label htmlFor="import-code" className="text-sm font-black text-[#37474f]">Restaurar desde un código</label>
                  <textarea id="import-code" value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="Pega aquí tu código de respaldo…" className="mt-1 h-16 w-full rounded-2xl bg-[#f5f5f5] p-2 text-[11px]" />
                  <button type="button" onClick={() => {
                    try {
                      const parsed = JSON.parse(decodeURIComponent(escape(atob(importText.trim())))) as SaveState;
                      if (parsed.v !== 1 || typeof parsed.coins !== "number") throw new Error("bad");
                      onRestore(parsed);
                      showToast("✓ Partida restaurada desde el código");
                      close();
                    } catch { showToast("⚠️ Ese código no es válido"); }
                  }} className="mt-1.5 rounded-full bg-[#ffb020] px-4 py-2 font-black text-[#263238] active:scale-95">Restaurar partida</button>
                </div>
              </div>
              <button type="button" disabled={saveStatus === "saving"} onClick={onSaveAndExit} className="rounded-3xl bg-[#e63946] p-4 text-lg font-black text-white shadow-lg active:scale-[.98] disabled:opacity-60">
                🚪 Guardar y salir
                <span className="block text-sm font-bold text-white/85">Guarda la partida completa en el servidor y sale{lastSavedAt ? ` · último guardado ${lastSavedAt}` : ""}</span>
              </button>
              {!confirmReset ? (
                <button type="button" onClick={() => setConfirmReset(true)} className="rounded-3xl bg-white p-3.5 font-black text-[#b91c2e] shadow active:scale-[.98]">🗑️ Borrar partida y empezar de cero</button>
              ) : (
                <div className="rounded-3xl bg-[#fff1f2] p-4 text-center shadow">
                  <p className="font-black text-[#b91c2e]">¿Seguro? Se borran cartas, monedas y todo el progreso.</p>
                  <div className="mt-2.5 flex gap-2">
                    <button type="button" onClick={() => setConfirmReset(false)} className="flex-1 rounded-full bg-white py-2.5 font-black text-[#263238]">Cancelar</button>
                    <button type="button" onClick={() => void onReset()} className="flex-1 rounded-full bg-[#e63946] py-2.5 font-black text-white">Sí, borrar todo</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Detalle de carta */}
      {selCard && (
        <div className="absolute inset-0 z-10 flex items-center justify-center overflow-y-auto bg-black/60 p-4" onClick={() => setSelected(null)}>
          <div className="pop-in w-full max-w-xs" onClick={(e) => e.stopPropagation()}>
            <CardView card={selCard} level={selOwned?.level ?? 1} evo={selOwned?.evo ?? 0} count={selOwned?.count}
              locked={!!(FUSION_UNLOCK[selCard.id] && !storyProgress(save)[FUSION_UNLOCK[selCard.id]?.key as "fusionRio"])} />
            <div className="mt-2 rounded-3xl bg-white p-3.5 shadow-2xl">
              <p className="text-sm font-semibold text-[#37474f]">{FUSION_UNLOCK[selCard.id] && !storyProgress(save)[FUSION_UNLOCK[selCard.id]?.key as "fusionRio"] ? "Esta carta se revelará cuando avances en la historia, con su explicación en diálogo." : selCard.desc}</p>
              {selCard.kind === "ajolote" && (() => {
                const st = cardStats(selCard, selOwned?.level ?? 1, selOwned?.evo ?? 0);
                const next = cardStats(selCard, Math.min(5, (selOwned?.level ?? 1) + 1), selOwned?.evo ?? 0);
                return <p className="mt-1 text-sm font-bold text-[#263238]">PV {st.hp} · Básico {st.atk} (0⚡) · Poder {powerDamage(st.sp, selCard.powerCost)} ({selCard.powerCost}⚡) · {selCard.specialName} {specialDamage(st.sp, selCard.specialCost)} ({selCard.specialCost}⚡, puede ser crítico){selCard.heal > 0 ? ` · 💚 su especial cura ${selCard.heal} PV, 1 vez por duelo` : ""}
                  {(selOwned?.level ?? 1) < 5 && <span className="text-[#0b7a6e]"><br />Al mejorar: PV {next.hp} · Ataque {next.atk} · Especial {next.sp} (+9%)</span>}</p>;
              })()}
              <div className="mt-3 grid gap-2">
                {selCard.kind === "ajolote" && (selOwned?.count ?? 0) > 0 && (
                  <button type="button" onClick={() => toggleTeam(selCard.id)}
                    className={`rounded-full py-2.5 font-black text-white active:scale-95 ${save.team.includes(selCard.id) ? "bg-[#78909c]" : "bg-[#1fb6a6]"}`}>
                    {save.team.includes(selCard.id) ? "Quitar del equipo" : save.team.length >= 3 ? "Equipo lleno (3/3)" : "⚔️ Meter al equipo"}
                  </button>
                )}
                {selCard.kind === "ajolote" && (selOwned?.count ?? 0) > 0 && (selOwned?.level ?? 1) < 5 && (
                  <button type="button" onClick={() => upgrade(selCard.id)} className="rounded-full bg-[#b45cff] py-2.5 font-black text-white active:scale-95">
                    ⭐ Mejorar a nivel {(selOwned?.level ?? 1) + 1} (1 repetida + {upgradeCost(selCard, selOwned?.level ?? 1)}🪙)
                  </button>
                )}
                {selCard.kind === "ajolote" && (selOwned?.count ?? 0) > 0 && (selOwned?.evo ?? 0) < 2 && storyProgress(save).evo1 && (() => {
                  const evo = selOwned?.evo ?? 0;
                  const story = storyProgress(save);
                  const unlocked = evo === 0 ? story.evo1 : story.evo2;
                  const needLevel = evo === 0 ? 3 : 5;
                  return (
                    <button type="button" onClick={() => evolve(selCard.id)}
                      className={`rounded-full py-2.5 font-black text-white active:scale-95 ${unlocked ? "bg-[#7b2ff7]" : "bg-[#90a4ae]"}`}>
                      {unlocked
                        ? `✨ Evolucionar a ${evo === 0 ? "I" : "II"} (nivel ${needLevel}+ · ${evolveCost(selCard, evo)}🪙)`
                        : `🔒 Siguiente evolución: sigue avanzando en la historia`}
                    </button>
                  );
                })()}
                {(selOwned?.count ?? 0) > 1 && (
                  <button type="button" onClick={() => sellDup(selCard.id, false)} className="rounded-full bg-[#ffb020] py-2.5 font-black text-[#263238] active:scale-95">
                    🪙 Vender una repetida ({SELL_PRICE[selCard.rarity]} monedas)
                  </button>
                )}
                <button type="button" onClick={() => setSelected(null)} className="rounded-full bg-[#eceff1] py-2.5 font-black text-[#263238] active:scale-95">Cerrar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
