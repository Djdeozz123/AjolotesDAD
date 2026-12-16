// Datos del juego: 48 ajolotes (8 tipos x 6), cartas de apoyo, sobres, rivales y misiones.
export type Rarity = "comun" | "poco" | "raro" | "epico" | "legendario" | "exotico";
export type CardKind = "ajolote" | "item" | "trap" | "fusion";

export const RARITIES: Rarity[] = ["comun", "poco", "raro", "epico", "legendario", "exotico"];
export const RARITY_LABEL: Record<Rarity, string> = {
  comun: "Común", poco: "Poco común", raro: "Raro", epico: "Épico", legendario: "Legendario", exotico: "Exótico",
};
export const RARITY_PLURAL: Record<Rarity, string> = {
  comun: "comunes", poco: "poco comunes", raro: "raros", epico: "épicos", legendario: "legendarios", exotico: "exóticos",
};
export const RARITY_COLOR: Record<Rarity, string> = {
  comun: "#9aa7b1", poco: "#3ecf6f", raro: "#3fa7ff", epico: "#b45cff", legendario: "#ffb020", exotico: "#ff4d8d",
};
export const PACK_PRICE: Record<Rarity, number> = { comun: 60, poco: 120, raro: 240, epico: 450, legendario: 800, exotico: 1400 };
export const SELL_PRICE: Record<Rarity, number> = { comun: 8, poco: 16, raro: 35, epico: 70, legendario: 140, exotico: 260 };
export const BIKE_PRICE = 650;

export interface CardDef {
  id: string; name: string; kind: CardKind; type: string; rarity: Rarity;
  hp: number; atk: number; special: number; specialName: string; desc: string;
  powerCost: number; specialCost: number; heal: number;
  body: string; gill: string; belly: string; pattern: number; accessory: number; icon: string;
}

interface TypeDef { name: string; body: string[]; gill: string; belly: string; special: string; names: string[]; icon: string; desc: string }
const TYPES: TypeDef[] = [
  { name: "Agua", icon: "💧", gill: "#ff8fb3", belly: "#eaf7ff", special: "Chorro de Manantial",
    body: ["#ffd9e8", "#bfe6ff", "#9fd8ff", "#7cc4ff", "#4da3ff", "#2b6cff"],
    names: ["Xochitl", "Aguamiel", "Lagunero", "Chinampa", "Manantial", "Tlálocito"],
    desc: "Su especial limpia la quemadura y le devuelve energía. Algunos de Agua traen poder de curar, visible en su carta." },
  { name: "Fuego", icon: "🔥", gill: "#ffcf3f", belly: "#fff1d6", special: "Brasa de Comal",
    body: ["#ffd9b3", "#ffc38f", "#ff9e5e", "#ff7434", "#f04e23", "#c22e12"],
    names: ["Comalito", "Brasita", "Chile Bravo", "Fogata", "Volcán", "Sol Azteca"],
    desc: "Su especial quema: daño extra al rival en su turno." },
  { name: "Planta", icon: "🌿", gill: "#ff9ec4", belly: "#eef9dc", special: "Raíz de Nopal",
    body: ["#d8f3c3", "#b5e48c", "#8fd14f", "#5cb531", "#3d8b1e", "#256b12"],
    names: ["Nopalito", "Milpita", "Agave", "Flor de Cempasúchil", "Ceiba", "Madre Selva"],
    desc: "Su especial enraíza al rival y le roba energía. Solo algunos de Planta traen poder de curar, visible en su carta." },
  { name: "Eléctrico", icon: "⚡", gill: "#ffe14d", belly: "#fffbe0", special: "Descarga de Rayo",
    body: ["#fff3b3", "#ffe680", "#ffd23f", "#ffb703", "#fb8500", "#e36414"],
    names: ["Chispita", "Foco", "Tormentín", "Relámpago", "Dinamo", "Quetzal Eléctrico"],
    desc: "Su especial puede dejar al rival aturdido un turno." },
  { name: "Hielo", icon: "❄️", gill: "#a8e6ff", belly: "#ffffff", special: "Aliento del Iztaccíhuatl",
    body: ["#eafcff", "#cdefff", "#a5e3ff", "#74c7f2", "#3d9bdc", "#1f6fb8"],
    names: ["Copito", "Granizo", "Nevadito", "Glaciar", "Iztaccíhuatl", "Popocatépetl Frío"],
    desc: "Su especial congela energía: el rival pierde 2 de energía." },
  { name: "Tierra", icon: "🪨", gill: "#d9a05b", belly: "#f7e8d0", special: "Sacudida de Cantera",
    body: ["#ecd9b8", "#dcbc85", "#c69a5e", "#a97a3f", "#85602c", "#5f421a"],
    names: ["Terroncito", "Adobe", "Cantera", "Pirámide", "Templo Mayor", "Guardián de Piedra"],
    desc: "Su especial le pone un escudo de piedra." },
  { name: "Sombra", icon: "🌙", gill: "#b45cff", belly: "#e6dcff", special: "Mordida de Medianoche",
    body: ["#d9c8ff", "#b79ced", "#8f6fd8", "#6a44b8", "#472a85", "#2a1854"],
    names: ["Sombrilla", "Murcielaguito", "Eclipse", "Nahual", "Mictlán", "Señor de la Noche"],
    desc: "Su especial tiene alta probabilidad de golpe crítico." },
  { name: "Luz", icon: "☀️", gill: "#ffb3d9", belly: "#ffffff", special: "Destello de Amanecer",
    body: ["#fff6d8", "#ffeec2", "#ffe08a", "#ffd166", "#ffb84d", "#f08c1e"],
    names: ["Luciérnaga", "Amanecer", "Solcito", "Aurora", "Estrella Guía", "Huitzilopochtli"],
    desc: "Su especial limpia la quemadura y le pone un escudo de luz. Algunos de Luz traen poder de curar, visible en su carta." },
];

// Rarezas por posición dentro del tipo: progreso justo, lo mejor cuesta encontrarlo.
const SLOT_RARITY: Rarity[] = ["comun", "comun", "poco", "raro", "epico", "legendario"];
const STATS: Record<Rarity, { hp: number; atk: number; sp: number }> = {
  comun: { hp: 58, atk: 15, sp: 22 }, poco: { hp: 70, atk: 18, sp: 27 }, raro: { hp: 82, atk: 21, sp: 32 },
  epico: { hp: 96, atk: 25, sp: 38 }, legendario: { hp: 112, atk: 29, sp: 46 }, exotico: { hp: 126, atk: 33, sp: 52 },
};

export const CARDS: CardDef[] = [];
TYPES.forEach((t, ti) => {
  t.names.forEach((name, i) => {
    let rarity = SLOT_RARITY[i] ?? "comun";
    if (i === 5 && ti % 2 === 1) rarity = "exotico"; // mitad de los tipos corona en exótico
    const s = STATS[rarity];
    const jitter = ((ti * 7 + i * 3) % 5) - 2;
    // Energía propia de CADA ajolote: el tipo da una base (Tierra y Luz son
    // baratos, Sombra y Eléctrico caros pero pegan más) y cada carta varía
    // ±1 según su lugar, así ningún poder cuesta lo mismo para todos.
    const basePower = [2, 2, 1, 3, 2, 1, 3, 1][ti] ?? 2;
    const baseSpecial = [4, 5, 4, 6, 5, 3, 7, 4][ti] ?? 5;
    const powerCost = Math.max(1, Math.min(3, basePower + ((ti + i) % 3) - 1));
    const specialCost = Math.max(3, Math.min(7, baseSpecial + ((ti * 2 + i) % 3) - 1));
    // Poder de curar SOLO en ajolotes específicos (algunos de Agua, Planta
    // y Luz): cantidad limitada, visible en la carta, cuesta la energía
    // del especial y se puede usar 1 vez por duelo. El resto, heal = 0:
    // su vida solo vuelve con ítems de curación.
    const heal = (ti === 0 && i % 2 === 0) ? 10 + i * 3
      : (ti === 7 && i % 2 === 1) ? 11 + i * 3
      : (ti === 2 && i >= 3) ? 9 + i * 3 : 0;
    CARDS.push({
      id: `ax-${ti}-${i}`, name, kind: "ajolote", type: t.name, rarity,
      hp: s.hp + jitter * 2, atk: s.atk + (jitter > 0 ? 1 : 0), special: s.sp + jitter,
      specialName: t.special, desc: t.desc, powerCost, specialCost, heal,
      body: t.body[i] ?? "#ffd9e8", gill: t.gill, belly: t.belly,
      pattern: (ti + i) % 6, accessory: (ti * 2 + i) % 9, icon: t.icon,
    });
  });
});

const SUPPORT: Array<[string, string, CardKind, Rarity, string, string]> = [
  ["item-taco", "Taco de Canasta", "item", "comun", "🌮", "Cura 35 PV a tu ajolote activo. Cuesta 1 de energía."],
  ["item-agua", "Agua de Jamaica", "item", "comun", "🥤", "Recuperas 4 de energía al instante. Cuesta 1 de energía."],
  ["item-elote", "Elote Preparado", "item", "poco", "🌽", "Cura 55 PV y quita la quemadura. Cuesta 1 de energía."],
  ["item-pan", "Pan de Muerto", "item", "raro", "🍞", "Revive a un ajolote caído con la mitad de su vida. Cuesta 2 de energía."],
  ["item-chile", "Chile en Nogada", "item", "epico", "🫑", "Cura 80 PV y sube el ataque +4 el resto del duelo. Cuesta 2 de energía."],
  ["trap-chinampa", "Trampa Chinampa", "trap", "comun", "🪤", "Colócala por 2 de energía: el próximo ataque rival se reduce a la mitad y devuelve 10 de daño."],
  ["trap-salsa", "Salsa que Pica", "trap", "poco", "🌶️", "Colócala por 2 de energía: quien te ataque se quema y recibe 14 de daño."],
  ["trap-red", "Red de Pescador", "trap", "raro", "🕸️", "Colócala por 2 de energía: el atacante pierde su siguiente turno."],
  ["trap-papel", "Papel Picado Mágico", "trap", "epico", "🎏", "Colócala por 2 de energía: anula el ataque rival y recuperas 3 de energía."],
  ["fusion-rio", "Fusión de Río", "fusion", "raro", "🌀", "Fusiona tu ajolote activo con uno de la banca por 4 de energía: suma vida y ataque."],
  ["fusion-sol", "Fusión Sol y Luna", "fusion", "epico", "🌗", "Fusiona tu ajolote activo con uno de la banca por 4 de energía: fusión poderosa."],
  ["fusion-ancestral", "Fusión Ancestral", "fusion", "legendario", "🗿", "Fusiona tu ajolote activo con uno de la banca por 4 de energía: poder de los antiguos."],
];
for (const [id, name, kind, rarity, icon, desc] of SUPPORT) {
  CARDS.push({ id, name, kind, type: kind === "item" ? "Ítem" : kind === "trap" ? "Trampa" : "Fusión", rarity,
    hp: 0, atk: 0, special: 0, specialName: "", desc, powerCost: 0, specialCost: 0, heal: 0, body: "#fff6e0", gill: "#ff8fb3", belly: "#ffffff", pattern: 0, accessory: 0, icon });
}
// ---------- Ajolote secreto (easter egg) ----------
// No sale en sobres, no lo usa ningún rival y no aparece en la colección
// hasta encontrarlo siguiendo los rumores del pueblo. Solo se consigue
// una vez, explorando de noche; no afecta la historia ni el balance
// (stats de exótico alto, pero sin repetidas para mejorar/evolucionar).
export const GHOST_ID = "ax-fantasma";
CARDS.push({
  id: GHOST_ID, name: "Lloroncita", kind: "ajolote", type: "Fantasma", rarity: "exotico",
  hp: 104, atk: 27, special: 44, specialName: "Lamento del Lago",
  desc: "Dicen que llora junto al lago cuando el pueblo duerme. Su especial puede paralizar al rival del susto y perder su turno. Vence a Sombra; la Luz la ahuyenta.",
  powerCost: 2, specialCost: 6, heal: 0,
  body: "#dff2ff", gill: "#8fd8e8", belly: "#ffffff", pattern: 1, accessory: 9, icon: "👻",
});
export const CARD_MAP = new Map(CARDS.map((c) => [c.id, c]));
// AJOLOTES alimenta sobres, rivales e iniciales: la secreta queda fuera.
export const AJOLOTES = CARDS.filter((c) => c.kind === "ajolote" && c.id !== GHOST_ID);

export const STRONG: Record<string, string[]> = {
  Agua: ["Fuego", "Tierra"], Fuego: ["Planta", "Hielo"], Planta: ["Agua", "Tierra"],
  "Eléctrico": ["Agua"], Hielo: ["Planta", "Tierra"], Tierra: ["Eléctrico", "Fuego"],
  Sombra: ["Luz"], Luz: ["Sombra", "Fantasma"], Fantasma: ["Sombra"],
};
export function effectiveness(atkType: string, defType: string): number {
  if ((STRONG[atkType] ?? []).includes(defType)) return 1.5;
  if ((STRONG[defType] ?? []).includes(atkType)) return 0.75;
  return 1;
}

// ---------- Energía de duelo ----------
// Golpe básico gratis (siempre puedes atacar). El poder de tipo y el
// especial cuestan la energía PROPIA de cada ajolote (powerCost 1-3⚡,
// specialCost 3-7⚡): unos son baratos y rápidos, otros caros pero con
// daño extra acorde a su costo. La energía se regenera por turno, así los
// poderes fuertes no se pueden aventar infinitamente.
export const ENERGY_START = 4;
export const ENERGY_MAX = 10;
export const ENERGY_PER_TURN = 2;
export const COST_BASIC = 0;
export const POWER_NAME: Record<string, string> = {
  Agua: "Chorro", Fuego: "Brasa", Planta: "Latigazo de Raíz", "Eléctrico": "Chispazo",
  Hielo: "Soplo Frío", Tierra: "Pedrada", Sombra: "Zarpazo Oscuro", Luz: "Destello",
  Fantasma: "Toque Frío",
};
// Daño del poder de tipo según lo que cuesta: 1⚡ pega menos, 3⚡ pega fuerte.
export function powerDamage(sp: number, cost = 2): number {
  return Math.round(sp * (0.62 + cost * 0.18));
}
// Daño del especial según su costo: el de 3⚡ es rápido, el de 7⚡ es un cañonazo.
export function specialDamage(sp: number, cost = 5): number {
  return Math.round(sp * (0.72 + cost * 0.07));
}

// ---------- Ajolotes iniciales ----------
// Uno común por tipo (8 opciones con tipos distintos): Deozz elige el suyo
// y Danthe elige el suyo en la tienda de Don Paco. Sin sobres de regalo y
// con 0 monedas: el resto se consigue duelando y comprando sobres.
export const STARTER_IDS: string[] = AJOLOTES
  .filter((c) => c.rarity === "comun" && c.id.endsWith("-0"))
  .map((c) => c.id);

// ---------- Sobres ----------
// Aleatorios de verdad y fieles a su rareza: un sobre común trae comunes
// distintos, uno raro trae raros distintos, y así con cada rareza.
// Cada sobre = 5 cartas: 4 ajolotes de la rareza del sobre, todos
// diferentes entre sí y elegidos al azar, + 1 carta de apoyo de esa
// rareza (en exótico, que no tiene apoyos, sale un apoyo legendario).
function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] as T; }
function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i] as T; a[i] = a[j] as T; a[j] = tmp;
  }
  return a;
}
export function openPack(rarity: Rarity): string[] {
  const pool = AJOLOTES.filter((c) => c.rarity === rarity);
  const ajolotes = shuffled(pool).slice(0, Math.min(4, pool.length)).map((c) => c.id);
  // Apoyo de la misma rareza; si esa rareza no tiene apoyos (exótico),
  // se baja a la rareza inmediata que sí tenga.
  let support: CardDef | undefined;
  for (let i = RARITIES.indexOf(rarity); i >= 0 && !support; i--) {
    const supports = CARDS.filter((c) => c.kind !== "ajolote" && c.rarity === RARITIES[i]);
    if (supports.length) support = pick(supports);
  }
  const out = support ? [...ajolotes, support.id] : ajolotes;
  return shuffled(out);
}

// ---------- Rivales ----------
export interface Rival {
  id: string; name: string; title: string; tier: number; teamSize: number;
  coins: [number, number]; pack: Rarity | null; packChance: number;
  color: string; hat: string; map: string; x: number; y: number;
  intro: string; win: string; lose: string; refusesNewbies?: boolean;
  strength: number; difficulty: string; heals: boolean;
}
export const RIVALS: Rival[] = [
  { id: "lupita", name: "Lupita", title: "Vecina del mercado", tier: 0, teamSize: 2, coins: [28, 40], pack: "comun", packChance: 0.35, color: "#ff6b9d", hat: "#ffd23f", map: "pueblo", x: 30, y: 16, intro: "¿Nuevos en el pueblo? ¡Pues a duelar, a ver qué traen!", win: "¡Ay, me ganaron! Se nota que practican.", lose: "Jeje, a practicar más, muchachos.", strength: 0.68, difficulty: "Fácil", heals: false, },
  { id: "beto", name: "Beto", title: "Pescador del lago", tier: 0, teamSize: 2, coins: [30, 42], pack: "comun", packChance: 0.4, color: "#3fa7ff", hat: "#2b6cff", map: "pueblo", x: 30.6, y: 24, intro: "Mis ajolotes nadan diario en el lago. ¿Se atreven?", win: "¡Qué buena batalla! El lago los respeta.", lose: "El lago manda, amigos.", strength: 0.72, difficulty: "Fácil", heals: false, },
  { id: "chuy", name: "Chuy", title: "El de la bici", tier: 1, teamSize: 3, coins: [38, 55], pack: "poco", packChance: 0.35, color: "#3ecf6f", hat: "#e63946", map: "pueblo", x: 12, y: 20, intro: "¡Rápido como mi bici, así ataco! ¿Listos?", win: "Uf… me dejaron atrás. ¡Bien jugado!", lose: "¡Ni en bici me alcanzan, jaja!", strength: 0.88, difficulty: "Normal", heals: false, },
  { id: "rosa", name: "Doña Rosa", title: "Guardiana del ajolotario", tier: 1, teamSize: 3, coins: [42, 60], pack: "poco", packChance: 0.4, color: "#b45cff", hat: "#ff8fb3", map: "ajolotario", x: 10, y: 4.75, intro: "Cuido ajolotes desde niña. A ver si los suyos están bien cuidados.", win: "Se nota el cariño en sus cartas. ¡Felicidades!", lose: "A sus ajolotes les falta cariño, jóvenes.", strength: 0.92, difficulty: "Normal", heals: true, },
  { id: "marco", name: "Marco", title: "Retador del centro", tier: 2, teamSize: 3, coins: [58, 82], pack: "raro", packChance: 0.35, color: "#fb8500", hat: "#333", map: "centro", x: 5, y: 6, intro: "En el centro no regalamos victorias. ¡A duelar!", win: "Me ganaron limpio. Respeto.", lose: "El centro sigue siendo mío.", strength: 1, difficulty: "Difícil", heals: true, },
  { id: "valeria", name: "Valeria", title: "Estratega de trampas", tier: 2, teamSize: 3, coins: [62, 88], pack: "raro", packChance: 0.4, color: "#00b4a2", hat: "#472a85", map: "centro", x: 15.8, y: 6.5, intro: "Cuidado dónde pisan… mis trampas ya están puestas.", win: "¡Vieron todas mis trampas! Impresionante.", lose: "Cayeron en todas, jaja.", strength: 1.02, difficulty: "Difícil", heals: true, },
  { id: "tomas", name: "Don Tomás", title: "Viejo campeón retirado", tier: 3, teamSize: 3, coins: [85, 115], pack: "epico", packChance: 0.4, color: "#8a5a3b", hat: "#5f421a", map: "pueblo", x: 19, y: 10.9, intro: "Hace 30 años fui campeón. Todavía me queda algo, ¿eh?", win: "¡Como en mis tiempos! Qué gran duelo.", lose: "La experiencia pesa, muchachos.", strength: 1.08, difficulty: "Muy difícil", heals: true, },
  { id: "campeona", name: "Ximena", title: "Campeona de Xochimilquito", tier: 4, teamSize: 3, coins: [150, 200], pack: "legendario", packChance: 0.7, color: "#e63946", hat: "#ffc93c", map: "centro", x: 10, y: 3.6, intro: "Soy la campeona del pueblo. Si me ganan, el título es suyo.", win: "¡Me ganaron! Xochimilquito tiene nuevos campeones.", lose: "Buen intento. Vuelvan con mejores cartas.", strength: 1.05, difficulty: "Campeona", heals: true, },
];
export function rivalTeam(r: Rival): string[] {
  const pools: Rarity[][] = [
    ["comun", "comun", "comun"], ["comun", "poco", "poco"], ["poco", "raro", "raro"],
    ["raro", "epico", "epico"], ["epico", "legendario", "exotico"],
  ];
  const pool = pools[r.tier] ?? pools[0] as Rarity[];
  const team: string[] = [];
  for (let i = 0; i < r.teamSize; i++) {
    const rar = pool[Math.min(i, pool.length - 1)] ?? "comun";
    const options = AJOLOTES.filter((c) => c.rarity === rar && !team.includes(c.id));
    team.push(pick(options.length ? options : AJOLOTES.filter((c) => c.rarity === rar)).id);
  }
  return team;
}

// ---------- Misiones ----------
export interface Mission { id: string; name: string; desc: string; goal: number; reward: number; metric: string }
export const MISSIONS: Mission[] = [
  { id: "m1", name: "Primer duelo", desc: "Gana tu primer duelo", goal: 1, reward: 40, metric: "wins" },
  { id: "m2", name: "Ya agarraron ritmo", desc: "Gana 5 duelos", goal: 5, reward: 90, metric: "wins" },
  { id: "m3", name: "Duelistas del pueblo", desc: "Gana 15 duelos", goal: 15, reward: 220, metric: "wins" },
  { id: "m4", name: "Abre sobres", desc: "Abre 4 sobres", goal: 4, reward: 70, metric: "packs" },
  { id: "m5", name: "Coleccionista", desc: "Ten 15 cartas distintas", goal: 15, reward: 150, metric: "distinct" },
  { id: "m6", name: "A mejorar", desc: "Mejora cartas 3 veces", goal: 3, reward: 100, metric: "upgrades" },
  { id: "m7", name: "Sobre ruedas", desc: "Cómprate la bici", goal: 1, reward: 80, metric: "bike" },
  { id: "m8", name: "Campeones", desc: "Derrota a Ximena, la campeona", goal: 1, reward: 400, metric: "champion" },
];

// ---------- Estado guardado ----------
export type Leader = "deozz" | "danthe";
export interface OwnedCard { count: number; level: number; evo?: number }
export interface SaveState {
  v: 1; coins: number; collection: Record<string, OwnedCard>; team: string[];
  wins: number; losses: number; packsOpened: number; upgrades: number;
  giftClaimed: boolean; hasBike: boolean; championBeaten: boolean;
  beatenRivals: string[]; missionsClaimed: string[];
  map: string; x: number; y: number; clock: number;
  quality: "baja" | "media" | "alta"; sound: boolean; startedAt: string;
  // Personaje que controlas con el joystick; el otro te sigue. Opcional:
  // las partidas guardadas antes de este campo cargan como Deozz.
  leader?: Leader;
  // Easter eggs descubiertos (opcional: las partidas guardadas antes de
  // este campo cargan igual, sin tocar nada de su progreso).
  secrets?: string[];
}
export function newSave(): SaveState {
  return {
    v: 1, coins: 0, collection: {}, team: [], wins: 0, losses: 0, packsOpened: 0, upgrades: 0,
    giftClaimed: false, hasBike: false, championBeaten: false, beatenRivals: [], missionsClaimed: [],
    map: "pueblo", x: 21.5, y: 17.5, clock: 9 * 60, quality: "media", sound: true,
    leader: "deozz",
    startedAt: new Date().toISOString(), secrets: [],
  };
}
export function cardStats(c: CardDef, level: number, evo = 0): { hp: number; atk: number; sp: number } {
  // Mejora gradual: +9% por nivel y +18% por evolución, sin saltos absurdos.
  const mult = (1 + (level - 1) * 0.09) * (1 + evo * 0.18);
  return { hp: Math.round(c.hp * mult), atk: Math.round(c.atk * mult), sp: Math.round(c.special * mult) };
}
export function evolveCost(c: CardDef, evo: number): number {
  return Math.round((70 + RARITIES.indexOf(c.rarity) * 45) * (evo + 1));
}

// ---------- Modo historia: capítulos y desbloqueos ----------
// Las evoluciones y las fusiones especiales NO están desde el inicio: se
// desbloquean al avanzar (rivales vencidos). Al derrotar a la campeona se
// termina la historia y se abre el modo libre sin límite.
export interface StoryMilestone {
  id: string; chapter: string; name: string; req: number; unlock: string; desc: string;
}
export const STORY_MILESTONES: StoryMilestone[] = [
  { id: "cap1", chapter: "Capítulo 1", name: "Llegada a Xochimilquito", req: 0, unlock: "Duelos fáciles: Lupita y Beto", desc: "Elige tu primer ajolote con Don Paco y gana tus primeras monedas." },
  { id: "cap2", chapter: "Capítulo 2", name: "Primera victoria", req: 1, unlock: "🌀 Fusión de Río", desc: "Vence a tu primer rival del pueblo." },
  { id: "cap3", chapter: "Capítulo 3", name: "El despertar", req: 2, unlock: "✨ Evolución I (ajolotes nivel 3+)", desc: "Vence a 2 rivales: tus ajolotes pueden evolucionar por primera vez." },
  { id: "cap4", chapter: "Capítulo 4", name: "Camino a la campeona", req: 4, unlock: "🌗 Fusión Sol y Luna", desc: "Vence a 4 rivales y Ximena aceptará tu reto." },
  { id: "cap5", chapter: "Capítulo 5", name: "Veteranos del pueblo", req: 6, unlock: "✨✨ Evolución II (ajolotes nivel 5)", desc: "Vence a 6 rivales: evolución completa desbloqueada." },
  { id: "final", chapter: "Final", name: "Campeones de Xochimilquito", req: 99, unlock: "🏆 Modo libre + 🗿 Fusión Ancestral", desc: "Derrota a Ximena para terminar la historia y seguir sin límite." },
];
export interface StoryProgress {
  beaten: number; chapter: StoryMilestone; next: StoryMilestone | null;
  fusionRio: boolean; evo1: boolean; fusionSol: boolean; evo2: boolean;
  freeMode: boolean; fusionAncestral: boolean;
}
export function storyProgress(s: { beatenRivals: string[]; championBeaten: boolean }): StoryProgress {
  const beaten = s.beatenRivals.filter((id) => id !== "campeona").length;
  const freeMode = s.championBeaten;
  let chapter = STORY_MILESTONES[0] as StoryMilestone;
  for (const m of STORY_MILESTONES) {
    if (m.id === "final" ? freeMode : beaten >= m.req) chapter = m;
  }
  const next = STORY_MILESTONES.find((m) => m.id === "final" ? !freeMode : beaten < m.req) ?? null;
  return {
    beaten, chapter, next,
    fusionRio: beaten >= 1, evo1: beaten >= 2, fusionSol: beaten >= 4, evo2: beaten >= 6,
    freeMode, fusionAncestral: freeMode,
  };
}
export const FUSION_UNLOCK: Record<string, { key: "fusionRio" | "fusionSol" | "fusionAncestral"; label: string }> = {
  "fusion-rio": { key: "fusionRio", label: "Capítulo 2: vence a 1 rival" },
  "fusion-sol": { key: "fusionSol", label: "Capítulo 4: vence a 4 rivales" },
  "fusion-ancestral": { key: "fusionAncestral", label: "Final: derrota a la campeona (modo libre)" },
};
export function upgradeCost(c: CardDef, level: number): number {
  return Math.round((10 + RARITIES.indexOf(c.rarity) * 12) * level);
}
