// Mundo: Pueblo Xochimilquito pseudo-3D estilo RPG portátil + interiores explorables.
export interface Building { id: string; name: string; sign: string; x: number; y: number; w: number; h: number; wall: string; roof: string; trim: string }
export const MAP_W = 46, MAP_H = 32;
export const BUILDINGS: Building[] = [
  { id: "casa", name: "Casa de Deozz y Danthe", sign: "🏠", x: 4, y: 4, w: 7, h: 5, wall: "#ffe3ec", roof: "#e63946", trim: "#4cc9f0" },
  { id: "tienda", name: "Tienda de Don Paco", sign: "🃏", x: 15, y: 3, w: 8, h: 5, wall: "#fff3d6", roof: "#1fb6a6", trim: "#ffb020" },
  { id: "centro", name: "Centro de Duelos", sign: "⚔️", x: 27, y: 3, w: 9, h: 6, wall: "#e3f2fd", roof: "#2b6cff", trim: "#ffc93c" },
  { id: "mercado", name: "Mercado Municipal", sign: "🧺", x: 5, y: 14, w: 8, h: 5, wall: "#fff0e0", roof: "#fb8500", trim: "#e63946" },
  { id: "ajolotario", name: "Ajolotario", sign: "🌊", x: 33, y: 12, w: 9, h: 6, wall: "#e0f7f4", roof: "#00a896", trim: "#ff8fb3" },
];
export const LAKE = { x: 32, y: 21, w: 12, h: 9 };

// ---------- Ciudad Ajolotepec ----------
// Segundo mapa exterior, más extenso que el pueblo (56x38): avenidas,
// parque central con kiosco, callejón y tiendas mexicanas entrando por
// su puerta como en el pueblo. Se llega en camión (pantalla de carga).
export const CITY_W = 56, CITY_H = 38;
export const CITY_BUILDINGS: Building[] = [
  { id: "oxxo", name: "OXXO", sign: "🏪", x: 3, y: 3, w: 8, h: 5, wall: "#fff6e0", roof: "#e63946", trim: "#ffd23f" },
  { id: "seven", name: "7-Eleven", sign: "🏪", x: 14, y: 3, w: 8, h: 5, wall: "#ffffff", roof: "#1a8a4a", trim: "#fb8500" },
  { id: "3b", name: "Tiendas 3B", sign: "🛒", x: 25, y: 3, w: 8, h: 5, wall: "#fff1f2", roof: "#c22e42", trim: "#e63946" },
  { id: "aurrera", name: "Bodega Aurrerá", sign: "🛒", x: 36, y: 3, w: 11, h: 6, wall: "#eaf7e0", roof: "#1a8a4a", trim: "#ffd23f" },
  { id: "metro", name: "Estación Metro", sign: "🚇", x: 3, y: 13, w: 9, h: 5, wall: "#fff0e0", roof: "#fb8500", trim: "#263238" },
  { id: "maquinitas", name: "Maquinitas", sign: "🕹️", x: 15, y: 13, w: 8, h: 5, wall: "#efe6ff", roof: "#7b2ff7", trim: "#ff4d8d" },
  { id: "tacos", name: "Tacos El Faro", sign: "🌮", x: 26, y: 13, w: 8, h: 5, wall: "#fff6e0", roof: "#e07b39", trim: "#1a8a4a" },
  { id: "arena-ciudad", name: "Arena Ciudad", sign: "⚔️", x: 37, y: 13, w: 11, h: 6, wall: "#e6e0ff", roof: "#472a85", trim: "#ffc93c" },
];
export const ALL_BUILDINGS: Building[] = [...BUILDINGS, ...CITY_BUILDINGS];
export function outdoorBuildings(map: string): Building[] {
  return map === "ciudad" ? CITY_BUILDINGS : BUILDINGS;
}
export function isOutdoor(map: string): boolean { return map === "pueblo" || map === "ciudad"; }
export function buildingHomeMap(id: string): string {
  return CITY_BUILDINGS.some((b) => b.id === id) ? "ciudad" : "pueblo";
}
// Paradas del camión que une pueblo y ciudad (interacción con A).
export const BUS_STOPS: Record<string, { x: number; y: number }> = {
  pueblo: { x: 24, y: 30.1 },
  ciudad: { x: 6, y: 31.4 },
};
export const CITY_TREES: Array<[number, number]> = [
  [1.8, 1.8], [23.5, 1.8], [50, 2], [53, 9], [1.8, 22], [9, 24], [13, 27],
  [19, 25], [37, 25], [43, 27], [52, 24], [20, 30.5], [36, 30.5], [50, 30],
  [2, 36], [18, 36], [44, 36], [53, 35],
];
export const CITY_LAMPS: Array<[number, number]> = [
  [8, 9.4], [19, 9.4], [30, 9.4], [42, 9.4], [8, 19.4], [20, 19.4], [31, 19.4],
  [43, 19.4], [22, 24.5], [34, 24.5], [22, 30], [34, 30], [10, 32.4], [28, 32.4], [46, 32.4],
];
// Coches estacionados, bancas del parque y contenedor del callejón.
export const CITY_PROPS: Array<{ x: number; y: number; w: number; h: number; kind: string; color?: string }> = [
  { x: 17.5, y: 10.25, w: 2.7, h: 1.1, kind: "car", color: "#e63946" },
  { x: 42, y: 10.25, w: 2.7, h: 1.1, kind: "car", color: "#3fa7ff" },
  { x: 5.5, y: 20.25, w: 2.7, h: 1.1, kind: "car", color: "#ffd23f" },
  { x: 46, y: 20.25, w: 2.7, h: 1.1, kind: "car", color: "#3ecf6f" },
  { x: 24, y: 33.35, w: 2.7, h: 1.1, kind: "car", color: "#ff8fb3" },
  { x: 23.2, y: 25.4, w: 1.6, h: 0.55, kind: "bench" },
  { x: 31.2, y: 25.4, w: 1.6, h: 0.55, kind: "bench" },
  { x: 23.2, y: 29.2, w: 1.6, h: 0.55, kind: "bench" },
  { x: 31.2, y: 29.2, w: 1.6, h: 0.55, kind: "bench" },
  { x: 50.6, y: 10.6, w: 1.8, h: 1, kind: "dumpster" },
];
export const CITY_KIOSK = { x: 28, y: 27.4 };
export const TREES: Array<[number, number]> = [
  [2, 2], [12.5, 2], [24.5, 2], [38, 2], [43, 4], [2, 11], [14, 11], [25, 11], [30.5, 11],
  [2, 21], [15, 22], [17, 26], [4, 26], [10, 28], [24, 27], [28, 23], [43, 19], [20, 29], [13, 14],
];
export const LAMPS: Array<[number, number]> = [[17, 12], [26, 12], [17, 19], [26, 19], [10, 10], [31, 10], [22.5, 23], [8, 21], [35, 20]];
export const FLOWERS: Array<[number, number, string]> = [];
for (let i = 0; i < 90; i++) {
  const x = (i * 37.7) % MAP_W, y = (i * 23.3) % MAP_H;
  FLOWERS.push([x, y, ["#ff6b9d", "#ffd23f", "#ffffff", "#b45cff"][i % 4] as string]);
}

// Decoración con colisión: setos frente a edificios, bancas, fuente, letrero y cerca.
export const FOUNTAIN = { x: 21.5, y: 15.9 };
export const HEDGES: Array<{ x: number; y: number; w: number; h: number }> = BUILDINGS.flatMap((b) => {
  const w = b.w / 2 - 1.35;
  return [
    { x: b.x + 0.25, y: b.y + b.h + 0.5, w, h: 0.55 },
    { x: b.x + b.w - 0.25 - w, y: b.y + b.h + 0.5, w, h: 0.55 },
  ];
});
export const BENCHES: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: 17.2, y: 13.1, w: 1.5, h: 0.55 }, { x: 24.3, y: 13.1, w: 1.5, h: 0.55 },
  { x: 17.2, y: 18.3, w: 1.5, h: 0.55 }, { x: 24.3, y: 18.3, w: 1.5, h: 0.55 },
];
// Lista combinada precalculada: collides() se llama decenas de veces por
// frame y no debe crear arreglos nuevos en cada llamada.
const HEDGES_BENCHES = [...HEDGES, ...BENCHES];

export interface Furniture { x: number; y: number; w: number; h: number; kind: string; label?: string }
export interface InteriorNpc { id: string; name: string; x: number; y: number; color: string; hat: string }
export interface Zone { id: string; x: number; y: number; label: string }
export interface Interior {
  id: string; name: string; w: number; h: number; floor: string; floor2: string; wall: string;
  furniture: Furniture[]; npcs: InteriorNpc[]; zones: Zone[];
}
export const INTERIORS: Record<string, Interior> = {
  casa: { id: "casa", name: "Casa de Deozz y Danthe", w: 18, h: 12, floor: "#f2d5a7", floor2: "#e8c48f", wall: "#ffd9e8",
    furniture: [
      { x: 1.5, y: 1.5, w: 3, h: 2, kind: "bed", label: "Cama de Deozz" }, { x: 13.5, y: 1.5, w: 3, h: 2, kind: "bed2", label: "Cama de Danthe" },
      { x: 7, y: 2, w: 4, h: 1.6, kind: "sofa" }, { x: 7.6, y: 4.4, w: 2.8, h: 1.4, kind: "table" },
      { x: 1.5, y: 6, w: 3.4, h: 1.4, kind: "desk" }, { x: 13.2, y: 6, w: 3.2, h: 1.4, kind: "shelf" },
      { x: 8, y: 7.6, w: 2, h: 1.2, kind: "tv" }, { x: 4.6, y: 9, w: 1, h: 1, kind: "plant" }, { x: 12.4, y: 9, w: 1, h: 1, kind: "plant" },
      { x: 6, y: 8.6, w: 6, h: 2.4, kind: "rug" },
    ], npcs: [],
    zones: [{ id: "bed", x: 3, y: 4, label: "Dormir y guardar" }, { id: "tv", x: 9, y: 9.4, label: "Ver la tele" }, { id: "desk", x: 3.2, y: 7.8, label: "Escritorio" }] },
  tienda: { id: "tienda", name: "Tienda de Don Paco", w: 18, h: 12, floor: "#d7ecff", floor2: "#bcd9f7", wall: "#fff3d6",
    furniture: [
      { x: 5, y: 2.6, w: 8, h: 1.5, kind: "counter", label: "Mostrador" },
      { x: 1.2, y: 1.4, w: 3, h: 1.2, kind: "packs" }, { x: 13.8, y: 1.4, w: 3, h: 1.2, kind: "packs" },
      { x: 1.2, y: 5, w: 1.4, h: 4.5, kind: "shelf" }, { x: 15.4, y: 5, w: 1.4, h: 4.5, kind: "shelf" },
      { x: 4, y: 7.5, w: 2.6, h: 1.6, kind: "table" }, { x: 11.4, y: 7.5, w: 2.6, h: 1.6, kind: "table" },
      { x: 8.2, y: 5.6, w: 1.6, h: 1.6, kind: "poster" },
    ], npcs: [{ id: "paco", name: "Don Paco", x: 9, y: 2.55, color: "#8a5a3b", hat: "#e8c877" }],
    zones: [{ id: "shop", x: 9, y: 4.6, label: "Hablar con Don Paco" }, { id: "poster", x: 9, y: 7.6, label: "Cartel de sobres" }] },
  centro: { id: "centro", name: "Centro de Duelos", w: 20, h: 13, floor: "#cfd8ff", floor2: "#aebdf5", wall: "#dbeafe",
    furniture: [
      { x: 6, y: 4.6, w: 8, h: 4.4, kind: "arena" },
      { x: 1.2, y: 1.9, w: 4, h: 1.2, kind: "counter" }, { x: 14.8, y: 1.9, w: 4, h: 1.2, kind: "trophy" },
      { x: 1.2, y: 5, w: 1.4, h: 5, kind: "shelf" }, { x: 17.4, y: 5, w: 1.4, h: 5, kind: "shelf" },
      { x: 4, y: 10.2, w: 3, h: 1.2, kind: "sofa" }, { x: 13, y: 10.2, w: 3, h: 1.2, kind: "sofa" },
    ], npcs: [{ id: "recepcion", name: "Recepcionista Lili", x: 3.2, y: 1.95, color: "#2b6cff", hat: "#ffc93c" }],
    zones: [{ id: "recepcion", x: 3.2, y: 3.75, label: "Hablar con Lili" }, { id: "arena", x: 10, y: 9.6, label: "Arena de duelos" }, { id: "trophy", x: 16.8, y: 3.75, label: "Vitrina de trofeos" }] },
  mercado: { id: "mercado", name: "Mercado Municipal", w: 20, h: 13, floor: "#ffe8c9", floor2: "#f7d3a1", wall: "#fff0e0",
    furniture: [
      { x: 1.5, y: 2.2, w: 4.6, h: 2, kind: "stall", label: "Frutas" }, { x: 7.7, y: 2.2, w: 4.6, h: 2, kind: "stall2", label: "Tacos" },
      { x: 13.9, y: 2.2, w: 4.6, h: 2, kind: "stall3", label: "Juguetes" },
      { x: 1.5, y: 6.4, w: 4.6, h: 2, kind: "stall2", label: "Elotes" }, { x: 13.9, y: 6.4, w: 4.6, h: 2, kind: "stall", label: "Dulces" },
      { x: 8.4, y: 6.8, w: 3.2, h: 2.4, kind: "fountain" },
      { x: 4, y: 10.4, w: 3, h: 1.2, kind: "table" }, { x: 13, y: 10.4, w: 3, h: 1.2, kind: "table" },
    ], npcs: [{ id: "marchanta", name: "Doña Chole", x: 10, y: 2.25, color: "#fb8500", hat: "#e63946" }],
    zones: [{ id: "market", x: 10, y: 4.95, label: "Hablar con Doña Chole" }, { id: "fountain", x: 10, y: 9.8, label: "Fuente de los deseos" }] },
  ajolotario: { id: "ajolotario", name: "Ajolotario", w: 20, h: 13, floor: "#c9f2ec", floor2: "#a5e3da", wall: "#e0f7f4",
    furniture: [
      { x: 1.2, y: 1.4, w: 5.4, h: 2.6, kind: "tank" }, { x: 13.4, y: 1.4, w: 5.4, h: 2.6, kind: "tank" },
      { x: 7.4, y: 1.4, w: 5.2, h: 2.6, kind: "tank2" },
      { x: 1.2, y: 6.4, w: 5.4, h: 2.6, kind: "tank2" }, { x: 13.4, y: 6.4, w: 5.4, h: 2.6, kind: "tank" },
      { x: 8.2, y: 6.6, w: 3.6, h: 2.6, kind: "pond" },
      { x: 4, y: 10.6, w: 3, h: 1.1, kind: "sofa" }, { x: 13, y: 10.6, w: 3, h: 1.1, kind: "sofa" },
    ], npcs: [],
    zones: [{ id: "tank", x: 4, y: 4.6, label: "Ver los ajolotes" }, { id: "pond", x: 10, y: 9.8, label: "Estanque central" }] },
  // ---------- Interiores de Ciudad Ajolotepec ----------
  oxxo: { id: "oxxo", name: "OXXO", w: 18, h: 12, floor: "#f2f2f2", floor2: "#e2e2e2", wall: "#fff6e0",
    furniture: [
      { x: 2, y: 2.6, w: 6, h: 1.5, kind: "counter", label: "Caja" },
      { x: 9.5, y: 1.4, w: 7, h: 1.6, kind: "fridge", label: "Refrescos" },
      { x: 2, y: 5.6, w: 4.6, h: 1.3, kind: "gondola", label: "Botanas" },
      { x: 8.2, y: 5.6, w: 4.6, h: 1.3, kind: "gondola", label: "Dulces" },
      { x: 2, y: 8.6, w: 4.6, h: 1.3, kind: "gondola", label: "Pan" },
      { x: 14.6, y: 5.4, w: 1.6, h: 4, kind: "shelf" },
      { x: 11.4, y: 8.6, w: 2.6, h: 1.4, kind: "table" },
    ], npcs: [{ id: "cajera-oxxo", name: "Cajera Brenda", x: 5, y: 2.55, color: "#e63946", hat: "#ffd23f" }],
    zones: [{ id: "shop-oxxo", x: 5, y: 4.7, label: "Hablar con la cajera" }, { id: "fridge", x: 13, y: 3.8, label: "Ver los refrescos" }] },
  seven: { id: "seven", name: "7-Eleven", w: 18, h: 12, floor: "#eef7ee", floor2: "#dcefe0", wall: "#ffffff",
    furniture: [
      { x: 2, y: 2.6, w: 6, h: 1.5, kind: "counter", label: "Caja" },
      { x: 9.5, y: 1.4, w: 7, h: 1.6, kind: "fridge", label: "Bebidas" },
      { x: 2, y: 5.6, w: 4.6, h: 1.3, kind: "gondola", label: "Sándwiches" },
      { x: 8.2, y: 5.6, w: 4.6, h: 1.3, kind: "gondola", label: "Café" },
      { x: 2, y: 8.6, w: 4.6, h: 1.3, kind: "gondola", label: "Galletas" },
      { x: 14.6, y: 5.4, w: 1.6, h: 4, kind: "shelf" },
      { x: 11.4, y: 8.6, w: 2.6, h: 1.4, kind: "table" },
    ], npcs: [{ id: "cajero-seven", name: "Cajero Diego", x: 5, y: 2.55, color: "#1a8a4a", hat: "#fb8500" }],
    zones: [{ id: "shop-seven", x: 5, y: 4.7, label: "Hablar con el cajero" }, { id: "fridge", x: 13, y: 3.8, label: "Ver las bebidas" }] },
  "3b": { id: "3b", name: "Tiendas 3B", w: 18, h: 12, floor: "#f7ecec", floor2: "#eedcdc", wall: "#fff1f2",
    furniture: [
      { x: 2, y: 2.6, w: 6, h: 1.5, kind: "counter", label: "Caja" },
      { x: 9.5, y: 1.4, w: 7, h: 1.6, kind: "gondola", label: "Despensa" },
      { x: 2, y: 5.6, w: 4.6, h: 1.3, kind: "gondola", label: "Barato" },
      { x: 8.2, y: 5.6, w: 4.6, h: 1.3, kind: "gondola", label: "Bueno" },
      { x: 2, y: 8.6, w: 4.6, h: 1.3, kind: "gondola", label: "Bonito" },
      { x: 14.6, y: 5.4, w: 1.6, h: 4, kind: "shelf" },
    ], npcs: [{ id: "lety", name: "Doña Lety", x: 5, y: 2.55, color: "#c22e42", hat: "#ffffff" }],
    zones: [{ id: "shop-3b", x: 5, y: 4.7, label: "Hablar con Doña Lety" }, { id: "gondola", x: 10.5, y: 7.5, label: "Ver las ofertas" }] },
  aurrera: { id: "aurrera", name: "Bodega Aurrerá", w: 22, h: 13, floor: "#eef7e6", floor2: "#dceccb", wall: "#eaf7e0",
    furniture: [
      { x: 2, y: 2.6, w: 7, h: 1.5, kind: "counter", label: "Cajas" },
      { x: 11, y: 1.4, w: 9, h: 1.6, kind: "fridge", label: "Congelados" },
      { x: 2, y: 5.8, w: 5.4, h: 1.3, kind: "gondola", label: "Abarrotes" },
      { x: 8.8, y: 5.8, w: 5.4, h: 1.3, kind: "gondola", label: "Ofertas" },
      { x: 15.6, y: 5.8, w: 5.4, h: 1.3, kind: "gondola", label: "Hogar" },
      { x: 2, y: 9, w: 5.4, h: 1.3, kind: "gondola", label: "Frutas" },
      { x: 15.6, y: 9, w: 5.4, h: 1.3, kind: "gondola", label: "Juguetes" },
    ], npcs: [{ id: "aurelio", name: "Don Aurelio", x: 5.5, y: 2.55, color: "#1a8a4a", hat: "#ffd23f" }],
    zones: [{ id: "shop-aurrera", x: 5.5, y: 4.7, label: "Hablar con Don Aurelio" }, { id: "gondola", x: 11.5, y: 7.7, label: "Ver las ofertas" }] },
  metro: { id: "metro", name: "Estación Metro", w: 22, h: 13, floor: "#e8e2d8", floor2: "#d8d0c2", wall: "#fff0e0",
    furniture: [
      { x: 1.5, y: 1.6, w: 13, h: 2.6, kind: "train", label: "Tren" },
      { x: 16, y: 2.4, w: 4.6, h: 1.5, kind: "counter", label: "Taquilla" },
      { x: 2, y: 6.2, w: 3.4, h: 1.1, kind: "sofa" }, { x: 7, y: 6.2, w: 3.4, h: 1.1, kind: "sofa" },
      { x: 16.4, y: 6.2, w: 1.4, h: 4, kind: "poster" },
      { x: 3, y: 9.6, w: 4, h: 1.2, kind: "gondola", label: "Puesto" },
    ], npcs: [{ id: "taquillera", name: "Taquillera Marta", x: 18.3, y: 2.35, color: "#fb8500", hat: "#263238" }],
    zones: [{ id: "tren", x: 8, y: 5.2, label: "Subir al tren (al pueblo)" }, { id: "taquilla", x: 18.3, y: 4.6, label: "Hablar con la taquillera" }, { id: "anden", x: 13.8, y: 5.2, label: "Mirar el andén" }] },
  maquinitas: { id: "maquinitas", name: "Maquinitas", w: 18, h: 12, floor: "#2c2340", floor2: "#241b36", wall: "#efe6ff",
    furniture: [
      { x: 1.4, y: 1.6, w: 2.2, h: 2.4, kind: "arcade", label: "Peleas" },
      { x: 4.6, y: 1.6, w: 2.2, h: 2.4, kind: "arcade", label: "Carreras" },
      { x: 7.8, y: 1.6, w: 2.2, h: 2.4, kind: "arcade", label: "Ajolotes" },
      { x: 1.4, y: 6, w: 2.2, h: 2.4, kind: "arcade", label: "Naves" },
      { x: 4.6, y: 6, w: 2.2, h: 2.4, kind: "arcade", label: "Fútbol" },
      { x: 12.6, y: 2.6, w: 4, h: 1.5, kind: "counter", label: "Fichas" },
      { x: 12.6, y: 7, w: 3, h: 1.6, kind: "table" },
    ], npcs: [{ id: "chicles", name: "El Chicles", x: 14.6, y: 2.55, color: "#7b2ff7", hat: "#ff4d8d" }],
    zones: [{ id: "arcade", x: 8.9, y: 4.9, label: "Jugar una maquinita (20🪙)" }, { id: "fichas", x: 14.6, y: 4.8, label: "Hablar con El Chicles" }] },
  tacos: { id: "tacos", name: "Tacos El Faro", w: 18, h: 12, floor: "#f7e8d0", floor2: "#edd9b8", wall: "#fff6e0",
    furniture: [
      { x: 8.6, y: 2.4, w: 7.4, h: 1.7, kind: "counter", label: "Plancha" },
      { x: 1.6, y: 1.8, w: 2.4, h: 2.6, kind: "trompo", label: "Al pastor" },
      { x: 2, y: 6.2, w: 3, h: 1.6, kind: "table" }, { x: 7.5, y: 6.2, w: 3, h: 1.6, kind: "table" },
      { x: 13, y: 6.2, w: 3, h: 1.6, kind: "table" },
      { x: 4.6, y: 9.4, w: 3, h: 1.4, kind: "table" }, { x: 10.4, y: 9.4, w: 3, h: 1.4, kind: "table" },
    ], npcs: [{ id: "pili", name: "Mesera Pili", x: 12.3, y: 2.35, color: "#e07b39", hat: "#1a8a4a" }],
    zones: [{ id: "shop-tacos", x: 12.3, y: 4.9, label: "Pedir tacos" }, { id: "trompo", x: 2.8, y: 5.3, label: "Ver el trompo" }] },
  "arena-ciudad": { id: "arena-ciudad", name: "Arena Ciudad", w: 20, h: 13, floor: "#e6e0ff", floor2: "#cfc4f5", wall: "#efeaff",
    furniture: [
      { x: 6, y: 4.6, w: 8, h: 4.4, kind: "arena" },
      { x: 1.2, y: 1.9, w: 4, h: 1.2, kind: "counter" }, { x: 14.8, y: 1.9, w: 4, h: 1.2, kind: "trophy" },
      { x: 1.2, y: 5, w: 1.4, h: 5, kind: "shelf" }, { x: 17.4, y: 5, w: 1.4, h: 5, kind: "shelf" },
      { x: 4, y: 10.2, w: 3, h: 1.2, kind: "sofa" }, { x: 13, y: 10.2, w: 3, h: 1.2, kind: "sofa" },
    ], npcs: [{ id: "regina", name: "Recepcionista Regina", x: 3.2, y: 1.95, color: "#7b2ff7", hat: "#ffc93c" }],
    zones: [{ id: "recepcion-ciudad", x: 3.2, y: 3.75, label: "Hablar con Regina" }, { id: "arena-ciudad", x: 10, y: 9.6, label: "Arena de la ciudad" }, { id: "trophy", x: 16.8, y: 3.75, label: "Vitrina de trofeos" }] },
};

export function doorOf(b: Building): { x: number; y: number } { return { x: b.x + b.w / 2, y: b.y + b.h + 0.35 }; }

export function collides(map: string, x: number, y: number): boolean {
  const r = 0.32;
  if (map === "pueblo") {
    if (x < 0.6 || y < 0.6 || x > MAP_W - 0.6 || y > MAP_H - 0.6) return true;
    for (const b of BUILDINGS) {
      if (x > b.x - r && x < b.x + b.w + r && y > b.y - 0.4 && y < b.y + b.h + r) return true;
    }
    if (x > LAKE.x - 0.25 && x < LAKE.x + LAKE.w + 0.25 && y > LAKE.y - 0.25 && y < LAKE.y + LAKE.h + 0.25) return true;
    // Distancias al cuadrado: collides() corre decenas de veces por
    // frame y Math.hypot es de lo más caro que hay en gama baja.
    for (const [tx, ty] of TREES) { const dx = x - tx, dy = y - ty; if (dx * dx + dy * dy < 0.3025) return true; }
    for (const [lx, ly] of LAMPS) { const dx = x - lx, dy = y - ly; if (dx * dx + dy * dy < 0.09) return true; }
    { const dx = x - FOUNTAIN.x, dy = y - FOUNTAIN.y; if (dx * dx + dy * dy < 1.1025) return true; }
    for (const hd of HEDGES_BENCHES) {
      if (x > hd.x - r && x < hd.x + hd.w + r && y > hd.y - r && y < hd.y + hd.h + r) return true;
    }
    if (x > 15.6 - r && x < 19.8 + r && y > 24.6 - r && y < 25.55 + r) return true; // letrero
    if (x > 3 && x < 16 && y > 28.6 - r && y < 29.05 + r) return true; // cerca
    { const dx = x - (BUS_STOPS.pueblo?.x ?? 24), dy = y - ((BUS_STOPS.pueblo?.y ?? 30.1) - 0.55); if (dx * dx + dy * dy < 0.16) return true; } // poste de la parada
    return false;
  }
  if (map === "ciudad") {
    if (x < 0.6 || y < 0.6 || x > CITY_W - 0.6 || y > CITY_H - 0.6) return true;
    for (const b of CITY_BUILDINGS) {
      if (x > b.x - r && x < b.x + b.w + r && y > b.y - 0.4 && y < b.y + b.h + r) return true;
    }
    for (const [tx, ty] of CITY_TREES) { const dx = x - tx, dy = y - ty; if (dx * dx + dy * dy < 0.3025) return true; }
    for (const [lx, ly] of CITY_LAMPS) { const dx = x - lx, dy = y - ly; if (dx * dx + dy * dy < 0.09) return true; }
    { const dx = x - CITY_KIOSK.x, dy = y - CITY_KIOSK.y; if (dx * dx + dy * dy < 1.69) return true; }
    for (const p of CITY_PROPS) {
      if (x > p.x - r && x < p.x + p.w + r && y > p.y - r && y < p.y + p.h + r) return true;
    }
    { const dx = x - (BUS_STOPS.ciudad?.x ?? 6), dy = y - ((BUS_STOPS.ciudad?.y ?? 31.4) - 0.55); if (dx * dx + dy * dy < 0.16) return true; }
    return false;
  }
  const inter = INTERIORS[map];
  if (!inter) return false;
  if (x < 0.7 || y < 0.9 || x > inter.w - 0.7 || y > inter.h - 0.35) return true;
  for (const f of inter.furniture) {
    if (f.kind === "rug") continue;
    if (x > f.x - r && x < f.x + f.w + r && y > f.y - r && y < f.y + f.h + r) return true;
  }
  return false;
}

export type Phase = "dia" | "atardecer" | "noche" | "amanecer";
export function phaseOf(clock: number): Phase {
  const h = clock / 60;
  if (h >= 7.5 && h < 17.5) return "dia";
  if (h >= 17.5 && h < 19.7) return "atardecer";
  if (h >= 5.8 && h < 7.5) return "amanecer";
  return "noche";
}

type Ctx2 = CanvasRenderingContext2D;

export type Facing = "down" | "up" | "left" | "right";

// ---------- Apariencia de cada persona ----------
// Cada personaje tiene look propio: tono de piel, peinado, sombrero/gorra,
// estilo de ropa y accesorios según su oficio. Nada de clones.
export type HairStyle = "corto" | "largo" | "chongo" | "rizado" | "puntas" | "calvo" | "trenzas";
export type HatStyle = "gorra" | "gorra-atras" | "sombrero" | "boina" | "panuelo" | "diadema" | "gorro" | "ninguno";
export type Outfit = "playera" | "camisa" | "sudadera" | "chaleco" | "vestido";
export interface Appearance {
  skin: string; hair: string; hairStyle: HairStyle;
  hatStyle: HatStyle; hat: string; accent: string;
  outfit: Outfit; shirt: string; pants: string; shoes: string;
  shorts?: boolean; glasses?: boolean; backpack?: string; apron?: string;
  scarf?: string; beard?: "barba" | "bigote"; earrings?: boolean;
  freckles?: boolean; mask?: boolean; headphones?: boolean; flower?: string;
}

// Protagonistas, según su foto: ambos con lentes; Deozz gorra oscura hacia
// atrás y playera azul/verde; Danthe gorra clara y playera negra.
export const DEOZZ_LOOK: Appearance = {
  skin: "#e2a878", hair: "#2a1c12", hairStyle: "corto",
  hatStyle: "gorra-atras", hat: "#1c2733", accent: "#17b8b0",
  outfit: "playera", shirt: "#12a5a0", pants: "#2e4a6b", shoes: "#f4f6f8",
  glasses: true, backpack: "#35b6e8",
};
export const DANTHE_LOOK: Appearance = {
  skin: "#c98a5e", hair: "#14100e", hairStyle: "corto",
  hatStyle: "gorra", hat: "#f2ead8", accent: "#e63946",
  outfit: "playera", shirt: "#23262b", pants: "#3a3f47", shoes: "#e63946",
  glasses: true, backpack: "#e63946",
};

export const LOOKS: Record<string, Appearance> = {
  deozz: DEOZZ_LOOK,
  danthe: DANTHE_LOOK,
  // Rivales
  lupita: { skin: "#b97a4e", hair: "#241610", hairStyle: "largo", hatStyle: "ninguno", hat: "#ff6b9d", accent: "#ffd23f",
    outfit: "vestido", shirt: "#ff6b9d", pants: "#ff6b9d", shoes: "#8a5a3b", earrings: true, flower: "#ffd23f" },
  beto: { skin: "#8a5a38", hair: "#14100e", hairStyle: "corto", hatStyle: "sombrero", hat: "#e8c877", accent: "#2b6cff",
    outfit: "camisa", shirt: "#7ec8e3", pants: "#d9c49a", shoes: "#5f421a", shorts: true, beard: "bigote" },
  chuy: { skin: "#e8b98a", hair: "#3a2415", hairStyle: "corto", hatStyle: "gorra", hat: "#e63946", accent: "#ffffff",
    outfit: "playera", shirt: "#3ecf6f", pants: "#263238", shoes: "#ffb020", shorts: true, backpack: "#ffd23f" },
  rosa: { skin: "#d99a63", hair: "#6b4a35", hairStyle: "chongo", hatStyle: "ninguno", hat: "#b45cff", accent: "#ff8fb3",
    outfit: "vestido", shirt: "#8e5cc9", pants: "#8e5cc9", shoes: "#5f421a", apron: "#fff3f8", glasses: true, earrings: true },
  marco: { skin: "#a06a42", hair: "#1d1d24", hairStyle: "corto", hatStyle: "ninguno", hat: "#fb8500", accent: "#263238",
    outfit: "sudadera", shirt: "#fb8500", pants: "#546e7a", shoes: "#263238", headphones: true },
  valeria: { skin: "#f0c297", hair: "#4a2a6b", hairStyle: "largo", hatStyle: "boina", hat: "#472a85", accent: "#ffc93c",
    outfit: "chaleco", shirt: "#00b4a2", pants: "#263238", shoes: "#472a85", glasses: true },
  tomas: { skin: "#c98a5e", hair: "#c9c9c9", hairStyle: "calvo", hatStyle: "ninguno", hat: "#8a5a3b", accent: "#5f421a",
    outfit: "chaleco", shirt: "#a9744f", pants: "#6b4a35", shoes: "#3e2a1a", beard: "barba", glasses: true },
  campeona: { skin: "#b97a4e", hair: "#1a1210", hairStyle: "trenzas", hatStyle: "diadema", hat: "#ffc93c", accent: "#ffc93c",
    outfit: "sudadera", shirt: "#d62839", pants: "#f4f6f8", shoes: "#ffc93c", earrings: true },
  // Vecinos
  v1: { skin: "#e8b98a", hair: "#5a3a1e", hairStyle: "chongo", hatStyle: "ninguno", hat: "#ff8fb3", accent: "#ffffff",
    outfit: "vestido", shirt: "#ff9ebb", pants: "#ff9ebb", shoes: "#b91c2e", scarf: "#fff3d6", earrings: true },
  v2: { skin: "#d99a63", hair: "#14100e", hairStyle: "rizado", hatStyle: "gorra", hat: "#2b6cff", accent: "#ffd23f",
    outfit: "playera", shirt: "#8ee63e", pants: "#37474f", shoes: "#f4f6f8", shorts: true },
  v3: { skin: "#8a5a38", hair: "#1a1210", hairStyle: "largo", hatStyle: "ninguno", hat: "#b45cff", accent: "#ff6b9d",
    outfit: "vestido", shirt: "#b45cff", pants: "#b45cff", shoes: "#472a85", earrings: true, flower: "#ff6b9d" },
  v4: { skin: "#a06a42", hair: "#8a8a8a", hairStyle: "corto", hatStyle: "sombrero", hat: "#8a5a3b", accent: "#e63946",
    outfit: "camisa", shirt: "#e07b39", pants: "#3b4a5a", shoes: "#5f421a", beard: "bigote" },
  v5: { skin: "#f0c297", hair: "#8a5a26", hairStyle: "largo", hatStyle: "panuelo", hat: "#e63946", accent: "#ffffff",
    outfit: "vestido", shirt: "#ffd23f", pants: "#ffd23f", shoes: "#e07b39", freckles: true },
  v6: { skin: "#c98a5e", hair: "#2456a6", hairStyle: "puntas", hatStyle: "ninguno", hat: "#00b4a2", accent: "#b45cff",
    outfit: "playera", shirt: "#00b4a2", pants: "#263238", shoes: "#f4f6f8", backpack: "#7b4fd0" },
  v7: { skin: "#c98a5e", hair: "#d9d9d9", hairStyle: "calvo", hatStyle: "boina", hat: "#6b4a35", accent: "#ffd23f",
    outfit: "chaleco", shirt: "#7a9e43", pants: "#5a4632", shoes: "#3e2a1a", beard: "barba", glasses: true },
  v8: { skin: "#e2a878", hair: "#241610", hairStyle: "chongo", hatStyle: "ninguno", hat: "#3fa7ff", accent: "#ffffff",
    outfit: "camisa", shirt: "#3fa7ff", pants: "#263238", shoes: "#b91c2e", glasses: true, earrings: true },
  v9: { skin: "#d99a63", hair: "#14100e", hairStyle: "rizado", hatStyle: "gorra-atras", hat: "#ffb020", accent: "#e63946",
    outfit: "playera", shirt: "#ffd23f", pants: "#2b6cff", shoes: "#f4f6f8", shorts: true, freckles: true },
  v10: { skin: "#a06a42", hair: "#e8e8e8", hairStyle: "chongo", hatStyle: "panuelo", hat: "#b45cff", accent: "#ffffff",
    outfit: "vestido", shirt: "#7b4fd0", pants: "#7b4fd0", shoes: "#472a85", scarf: "#fff3d6", glasses: true, earrings: true },
  // Interiores (según oficio)
  paco: { skin: "#b97a4e", hair: "#c9c9c9", hairStyle: "calvo", hatStyle: "sombrero", hat: "#e8c877", accent: "#1fb6a6",
    outfit: "camisa", shirt: "#a9744f", pants: "#5f421a", shoes: "#3e2a1a", apron: "#1f8a70", beard: "bigote", glasses: true },
  recepcion: { skin: "#e2a878", hair: "#5a3a1e", hairStyle: "largo", hatStyle: "boina", hat: "#ffc93c", accent: "#2b6cff",
    outfit: "camisa", shirt: "#2b6cff", pants: "#263238", shoes: "#b91c2e", scarf: "#ffc93c", glasses: true },
  marchanta: { skin: "#8a5a38", hair: "#1a1210", hairStyle: "trenzas", hatStyle: "panuelo", hat: "#e63946", accent: "#ffd23f",
    outfit: "vestido", shirt: "#fb8500", pants: "#fb8500", shoes: "#5f421a", apron: "#fff8ec", earrings: true },
  // Ciudad Ajolotepec: rivales, tenderos y vecinos (look propio cada uno)
  kevin: { skin: "#d99a63", hair: "#14100e", hairStyle: "puntas", hatStyle: "gorra", hat: "#e63946", accent: "#ffd23f",
    outfit: "playera", shirt: "#e63946", pants: "#263238", shoes: "#f4f6f8", shorts: true },
  fernanda: { skin: "#f0c297", hair: "#b91c2e", hairStyle: "largo", hatStyle: "ninguno", hat: "#ff4d8d", accent: "#2b6cff",
    outfit: "sudadera", shirt: "#ff4d8d", pants: "#263238", shoes: "#f4f6f8", headphones: true, earrings: true },
  chava: { skin: "#a06a42", hair: "#c9c9c9", hairStyle: "calvo", hatStyle: "gorro", hat: "#ffffff", accent: "#e63946",
    outfit: "camisa", shirt: "#ffffff", pants: "#37474f", shoes: "#263238", apron: "#e63946", beard: "bigote" },
  rodrigo: { skin: "#8a5a38", hair: "#14100e", hairStyle: "corto", hatStyle: "gorra", hat: "#263238", accent: "#fb8500",
    outfit: "chaleco", shirt: "#fb8500", pants: "#263238", shoes: "#14181c", glasses: true, beard: "barba" },
  camila: { skin: "#e2a878", hair: "#241610", hairStyle: "trenzas", hatStyle: "diadema", hat: "#ffd23f", accent: "#00b4a2",
    outfit: "chaleco", shirt: "#00b4a2", pants: "#263238", shoes: "#ffd23f", earrings: true },
  valentina: { skin: "#b97a4e", hair: "#1a1210", hairStyle: "largo", hatStyle: "diadema", hat: "#ffc93c", accent: "#ffc93c",
    outfit: "sudadera", shirt: "#7b2ff7", pants: "#f4f6f8", shoes: "#ffc93c", earrings: true, flower: "#ffc93c" },
  "cajera-oxxo": { skin: "#e8b98a", hair: "#5a3a1e", hairStyle: "chongo", hatStyle: "gorra", hat: "#e63946", accent: "#ffd23f",
    outfit: "playera", shirt: "#e63946", pants: "#263238", shoes: "#f4f6f8", earrings: true },
  "cajero-seven": { skin: "#c98a5e", hair: "#14100e", hairStyle: "corto", hatStyle: "gorra", hat: "#1a8a4a", accent: "#fb8500",
    outfit: "playera", shirt: "#1a8a4a", pants: "#37474f", shoes: "#f4f6f8" },
  lety: { skin: "#d99a63", hair: "#8a8a8a", hairStyle: "chongo", hatStyle: "ninguno", hat: "#c22e42", accent: "#ffffff",
    outfit: "vestido", shirt: "#c22e42", pants: "#c22e42", shoes: "#5f421a", apron: "#fff8ec", glasses: true },
  aurelio: { skin: "#a06a42", hair: "#6b4a35", hairStyle: "corto", hatStyle: "ninguno", hat: "#1a8a4a", accent: "#ffd23f",
    outfit: "camisa", shirt: "#1a8a4a", pants: "#37474f", shoes: "#263238", apron: "#ffd23f", beard: "bigote" },
  taquillera: { skin: "#e2a878", hair: "#241610", hairStyle: "largo", hatStyle: "boina", hat: "#fb8500", accent: "#263238",
    outfit: "camisa", shirt: "#fb8500", pants: "#263238", shoes: "#b91c2e", scarf: "#fff3d6", glasses: true },
  chicles: { skin: "#d99a63", hair: "#2456a6", hairStyle: "puntas", hatStyle: "gorra-atras", hat: "#ff4d8d", accent: "#ffd23f",
    outfit: "playera", shirt: "#7b2ff7", pants: "#263238", shoes: "#f4f6f8", shorts: true, headphones: true },
  pili: { skin: "#f0c297", hair: "#8a5a26", hairStyle: "trenzas", hatStyle: "panuelo", hat: "#1a8a4a", accent: "#ffffff",
    outfit: "vestido", shirt: "#e07b39", pants: "#e07b39", shoes: "#5f421a", apron: "#fff8ec", freckles: true },
  regina: { skin: "#8a5a38", hair: "#1a1210", hairStyle: "rizado", hatStyle: "diadema", hat: "#ffc93c", accent: "#7b2ff7",
    outfit: "camisa", shirt: "#7b2ff7", pants: "#263238", shoes: "#ffc93c", earrings: true, glasses: true },
  // Vecinos de la ciudad (c1..c10, ver App.tsx)
  c1: { skin: "#e8b98a", hair: "#5a3a1e", hairStyle: "largo", hatStyle: "ninguno", hat: "#ff8fb3", accent: "#ffffff",
    outfit: "vestido", shirt: "#ff6b9d", pants: "#ff6b9d", shoes: "#b91c2e", earrings: true },
  c2: { skin: "#c98a5e", hair: "#14100e", hairStyle: "rizado", hatStyle: "gorra", hat: "#2b6cff", accent: "#ffffff",
    outfit: "playera", shirt: "#3fa7ff", pants: "#263238", shoes: "#f4f6f8", backpack: "#e63946" },
  c3: { skin: "#a06a42", hair: "#d9d9d9", hairStyle: "calvo", hatStyle: "sombrero", hat: "#8a5a3b", accent: "#ffd23f",
    outfit: "camisa", shirt: "#7a9e43", pants: "#5a4632", shoes: "#3e2a1a", beard: "barba", glasses: true },
  c4: { skin: "#f0c297", hair: "#b8862e", hairStyle: "chongo", hatStyle: "ninguno", hat: "#3ecf6f", accent: "#ffffff",
    outfit: "sudadera", shirt: "#3ecf6f", pants: "#472a85", shoes: "#f4f6f8", freckles: true },
  c5: { skin: "#8a5a38", hair: "#14100e", hairStyle: "corto", hatStyle: "ninguno", hat: "#fb8500", accent: "#ffffff",
    outfit: "chaleco", shirt: "#fb8500", pants: "#37474f", shoes: "#263238", apron: "#fff8ec", beard: "bigote" },
  c6: { skin: "#e2a878", hair: "#241610", hairStyle: "trenzas", hatStyle: "panuelo", hat: "#b45cff", accent: "#ffffff",
    outfit: "vestido", shirt: "#b45cff", pants: "#b45cff", shoes: "#472a85", earrings: true, flower: "#ffd23f" },
  c7: { skin: "#d99a63", hair: "#33241a", hairStyle: "corto", hatStyle: "gorra-atras", hat: "#263238", accent: "#3ecf6f",
    outfit: "playera", shirt: "#263238", pants: "#546e7a", shoes: "#3ecf6f", shorts: true, headphones: true },
  c8: { skin: "#b97a4e", hair: "#6b4a35", hairStyle: "chongo", hatStyle: "ninguno", hat: "#3fa7ff", accent: "#ffffff",
    outfit: "camisa", shirt: "#3fa7ff", pants: "#263238", shoes: "#b91c2e", glasses: true },
  c9: { skin: "#c98a5e", hair: "#14100e", hairStyle: "rizado", hatStyle: "gorra", hat: "#ffd23f", accent: "#e63946",
    outfit: "playera", shirt: "#ffd23f", pants: "#2b6cff", shoes: "#f4f6f8", shorts: true },
  c10: { skin: "#a06a42", hair: "#e8e8e8", hairStyle: "chongo", hatStyle: "panuelo", hat: "#e63946", accent: "#ffffff",
    outfit: "vestido", shirt: "#7b4fd0", pants: "#7b4fd0", shoes: "#472a85", scarf: "#fff3d6", glasses: true },
  // Eventos aleatorios (solo diálogo y batalla)
  ladron: { skin: "#d99a63", hair: "#241610", hairStyle: "corto", hatStyle: "gorro", hat: "#263238", accent: "#546e7a",
    outfit: "sudadera", shirt: "#37474f", pants: "#1d262e", shoes: "#14181c", mask: true, backpack: "#546e7a" },
  "retador-ivan": { skin: "#a06a42", hair: "#14100e", hairStyle: "rizado", hatStyle: "gorra", hat: "#2f9e57", accent: "#ffffff",
    outfit: "playera", shirt: "#3fa7ff", pants: "#263238", shoes: "#f4f6f8", shorts: true },
  "retadora-paula": { skin: "#e8b98a", hair: "#b8862e", hairStyle: "chongo", hatStyle: "ninguno", hat: "#ff8fb3", accent: "#ffffff",
    outfit: "sudadera", shirt: "#ff8fb3", pants: "#472a85", shoes: "#f4f6f8" },
  "retador-santi": { skin: "#c98a5e", hair: "#33241a", hairStyle: "corto", hatStyle: "ninguno", hat: "#3ecf6f", accent: "#ffd23f",
    outfit: "camisa", shirt: "#3ecf6f", pants: "#6b4a35", shoes: "#8a5a3b", glasses: true, backpack: "#fb8500" },
  "retadora-luna": { skin: "#f0c297", hair: "#232946", hairStyle: "largo", hatStyle: "diadema", hat: "#c9b8ff", accent: "#c9b8ff",
    outfit: "vestido", shirt: "#5b4b9e", pants: "#5b4b9e", shoes: "#232946", earrings: true },
};

const NAME_TO_LOOK: Record<string, string> = {
  Deozz: "deozz", Danthe: "danthe",
  Lupita: "lupita", Beto: "beto", Chuy: "chuy", "Doña Rosa": "rosa", Marco: "marco",
  Valeria: "valeria", "Don Tomás": "tomas", Ximena: "campeona",
  "Vecina Carmen": "v1", "Vecino Beto Jr.": "v2", "Vecina Flor": "v3",
  "Vecino Ramón": "v4", "Vecina Sol": "v5", "Vecino Iván": "v6",
  "Don Eusebio": "v7", "Maestra Alma": "v8", "Tito": "v9", "Abuela Petra": "v10",
  "Don Paco": "paco", Lili: "recepcion", "Recepcionista Lili": "recepcion",
  "Doña Chole": "marchanta",
  "Ladrón": "ladron", "Ladrón nocturno": "ladron",
  "Retador Iván": "retador-ivan", "Retadora Paula": "retadora-paula",
  "Retador Santi": "retador-santi", "Retadora Luna": "retadora-luna",
  Kevin: "kevin", Fernanda: "fernanda", "Don Chava": "chava", Rodrigo: "rodrigo",
  Camila: "camila", Valentina: "valentina",
  "Cajera Brenda": "cajera-oxxo", "Cajero Diego": "cajero-seven", "Doña Lety": "lety",
  "Don Aurelio": "aurelio", "Taquillera Marta": "taquillera", "El Chicles": "chicles",
  "Mesera Pili": "pili", Regina: "regina", "Recepcionista Regina": "regina",
  "Señora Gaby": "c1", "Repartidor Rafa": "c2", "Don Filemón": "c3", "Estudiante Nina": "c4",
  "Elotero Mario": "c5", "Vecina Yola": "c6", "Skater Leo": "c7", "Doctora Inés": "c8",
  "Niño Bruno": "c9", "Abuela Chela": "c10",
};

export function lookForName(name: string): Appearance | undefined {
  const id = NAME_TO_LOOK[name];
  return id ? LOOKS[id] : undefined;
}

// Look por id de NPC; si algún día aparece alguien nuevo sin look asignado,
// se le genera uno variado a partir de su nombre (piel, peinado y ropa).
export function lookFor(id: string, name: string, color: string, hat: string): Appearance {
  const known = LOOKS[id];
  if (known) return known;
  const h = Math.abs([...name].reduce((a, ch) => a + ch.charCodeAt(0) * 7, 0));
  const skins = ["#f0c297", "#e8b98a", "#d99a63", "#c98a5e", "#a06a42", "#8a5a38"];
  const hairs = ["#14100e", "#33241a", "#5a3a1e", "#8a5a26", "#6b4a35"];
  const styles: HairStyle[] = ["corto", "largo", "chongo", "rizado", "puntas", "trenzas"];
  const hats: HatStyle[] = ["ninguno", "gorra", "sombrero", "boina", "panuelo"];
  const outfits: Outfit[] = ["playera", "camisa", "sudadera", "chaleco", "vestido"];
  return {
    skin: skins[h % skins.length] as string,
    hair: hairs[h % hairs.length] as string,
    hairStyle: styles[h % styles.length] as HairStyle,
    hatStyle: hats[h % hats.length] as HatStyle,
    hat: hat.length === 4 ? `#${hat[1]}${hat[1]}${hat[2]}${hat[2]}${hat[3]}${hat[3]}` : hat, accent: "#ffffff",
    outfit: outfits[h % outfits.length] as Outfit,
    shirt: color, pants: "#3b4a5a", shoes: "#f4f6f8",
    glasses: h % 4 === 0, earrings: h % 3 === 0,
  };
}

export interface SceneNpc {
  id: string;
  x: number; y: number; color: string; hat: string; name: string;
  facing: Facing; phase: number; moving: boolean;
}
export interface SceneOpts {
  map: string; px: number; py: number; facing: Facing; walkPhase: number; moving: boolean; bike: boolean;
  // Quién va al frente (lo controlas tú); el otro es el seguidor.
  leader?: "deozz" | "danthe";
  follower: { x: number; y: number; facing: Facing; walkPhase: number; moving: boolean; bike: boolean };
  camX: number; camY: number;
  tile?: number; // píxeles internos por casilla (múltiplo de 16)
  clock: number; rain: boolean; quality: "baja" | "media" | "alta"; t: number;
  npcs: SceneNpc[];
  giftPending: boolean;
  // Easter eggs de terror (solo de noche, sutiles): veladora en la fuente
  // y una silueta pálida en el lago cuando ya se sigue el rumor. En la
  // ciudad: ojos en el callejón y el tren que no está en el horario.
  spooky?: { fountain: boolean; lake: boolean; alley?: boolean; metro?: boolean };
}

// Deterministic per-tile hash so speckles don't flicker between frames.
function hash2(x: number, y: number): number {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

const PLAZA = { x: 16, y: 12, w: 11, h: 8 };
const PAVED: Array<[number, number, number, number]> = [
  [1, 10, 44, 2],        // avenida norte
  [1, 20, 31, 2],        // avenida sur (hasta el lago)
  [20, 8, 2, 22],        // calle vertical central
  [PLAZA.x, PLAZA.y, PLAZA.w, PLAZA.h],
  [30, 18, 2, 13],       // malecón oeste del lago
  [36, 18, 3, 3],        // bajada del ajolotario a la avenida
  [1, 29, 44, 2],        // calle del sur
  [4, 8, 34, 2],         // banqueta frente a casa/tienda/centro
  [4, 18, 10, 2],        // banqueta del mercado
];
function isPaved(cx: number, cy: number): boolean {
  for (const [x, y, w, h] of PAVED) if (cx >= x && cx < x + w && cy >= y && cy < y + h) return true;
  for (const b of BUILDINGS) {
    if (cx >= b.x - 0.5 && cx < b.x + b.w + 0.5 && cy >= b.y + b.h && cy < b.y + b.h + 1.6) return true;
  }
  return false;
}
function inLake(cx: number, cy: number): boolean {
  return cx >= LAKE.x && cx < LAKE.x + LAKE.w && cy >= LAKE.y && cy < LAKE.y + LAKE.h;
}
// Rejillas precalculadas por casilla: el suelo se dibuja cada frame y no debe
// recorrer las zonas pavimentadas ni revisar flores una y otra vez.
const PAVED_GRID: boolean[][] = Array.from({ length: MAP_H }, (_, gy) =>
  Array.from({ length: MAP_W }, (_, gx) => isPaved(gx + 0.5, gy + 0.5)));
const LAKE_GRID: boolean[][] = Array.from({ length: MAP_H }, (_, gy) =>
  Array.from({ length: MAP_W }, (_, gx) => inLake(gx + 0.5, gy + 0.5)));
function tilePaved(gx: number, gy: number): boolean {
  return gx >= 0 && gy >= 0 && gx < MAP_W && gy < MAP_H && (PAVED_GRID[gy]?.[gx] ?? false);
}
function tileLake(gx: number, gy: number): boolean {
  return gx >= 0 && gy >= 0 && gx < MAP_W && gy < MAP_H && (LAKE_GRID[gy]?.[gx] ?? false);
}
const GRASS_FLOWERS = FLOWERS.filter(([fx, fy]) => !isPaved(fx, fy) && !inLake(fx, fy));

// =====================================================================
// RENDER PIXELART 2D TOP-DOWN (estilo RPG portátil / Pokémon, chibi)
// ---------------------------------------------------------------------
// Todo se dibuja como píxeles duros sobre una rejilla de 16 px por
// casilla: sin degradados, sin curvas suaves, sin emojis en el mundo.
// La cámara y cada sprite se alinean a píxeles enteros del canvas y el
// canvas se muestra a escala entera (ver App.tsx): al caminar el mundo
// se desplaza limpio, sin temblequeo ni píxeles que cambian de tamaño.
// =====================================================================

function clamp(v: number, a: number, b: number) { return Math.max(a, Math.min(b, v)); }

const SHADE_CACHE = new Map<string, string>();
function shade(hex: string, amt: number): string {
  if (!hex.startsWith("#") || hex.length < 7) return hex;
  const key = `${hex}|${amt}`;
  const cached = SHADE_CACHE.get(key);
  if (cached) return cached;
  const n = parseInt(hex.slice(1, 7), 16);
  const r = clamp((n >> 16) + amt, 0, 255), g = clamp(((n >> 8) & 255) + amt, 0, 255), b = clamp((n & 255) + amt, 0, 255);
  const out = `rgb(${r},${g},${b})`;
  if (SHADE_CACHE.size < 600) SHADE_CACHE.set(key, out);
  return out;
}

// Rectángulo de píxeles duros, siempre en coordenadas enteras.
function P(c: Ctx2, x: number, y: number, w: number, h: number, col: string) {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}
// Sombra pixelada: filas escalonadas, nada de elipses suaves.
function pxShadow(c: Ctx2, cx: number, cy: number, rx: number, ry: number, alpha = 0.25) {
  c.fillStyle = `rgba(20,40,25,${alpha})`;
  // ~7 filas gruesas: se lee como sombra pixelada y cuesta 3 veces menos
  // que una fila por píxel (importante en gama baja, 60 fps).
  const rows = 7, rowH = (ry * 2) / rows;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const w = rx * 2 * Math.sqrt(Math.max(0.05, 1 - Math.pow(t * 2 - 1, 2)));
    c.fillRect(Math.round(cx - w / 2), Math.round(cy - ry + i * rowH), Math.round(w), Math.ceil(rowH));
  }
}
// Círculo pixelado (copas, fuentes, ruedas): filas de rectángulos.
function pxDisc(c: Ctx2, cx: number, cy: number, rx: number, ry: number, col: string) {
  c.fillStyle = col;
  // Filas de ~1 píxel de sprite: disco escalonado de verdad y ligero.
  const rows = clamp(Math.round(ry / 2.2), 5, 15), rowH = (ry * 2) / rows;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const w = rx * 2 * Math.sqrt(Math.max(0.02, 1 - Math.pow(t * 2 - 1, 2)));
    c.fillRect(Math.round(cx - w / 2), Math.round(cy - ry + i * rowH), Math.max(1, Math.round(w)), Math.ceil(rowH));
  }
}
function pxRing(c: Ctx2, cx: number, cy: number, rx: number, ry: number, col: string, thick: number) {
  pxDisc(c, cx, cy, rx, ry, col);
  c.save();
  c.globalCompositeOperation = "destination-out";
  pxDisc(c, cx, cy, Math.max(1, rx - thick), Math.max(1, ry - thick), "#000");
  c.restore();
}

// ---------- Sprites pre-renderizados de entidades fijas ----------
// Edificios, árboles, faroles, setos, bancas, fuente, letrero y cerca
// son cientos de fillRect cada uno; repintarlos en cada frame era el
// mayor gasto del pueblo en gama baja. Cada uno se pinta UNA vez en un
// canvas propio (los animados, una vez por pose de su animación) y en
// cada frame solo se copia en su sitio, idéntico píxel a píxel.
const ENTITY_CACHE = new Map<string, { key: string; cv: HTMLCanvasElement }>();
function cachedSprite(id: string, key: string, width: number, height: number, paint: (g: Ctx2) => void): HTMLCanvasElement {
  const hit = ENTITY_CACHE.get(id);
  if (hit && hit.key === key && hit.cv.width === width && hit.cv.height === height) return hit.cv;
  const cv = document.createElement("canvas");
  cv.width = width; cv.height = height;
  const g = cv.getContext("2d");
  if (g) { g.imageSmoothingEnabled = false; paint(g); }
  ENTITY_CACHE.set(id, { key, cv });
  return cv;
}

// Copia solo la parte visible de un canvas grande pre-renderizado
// (suelo del pueblo / interior). Antes se copiaba el mapa entero
// escalado aunque en pantalla se viera un pedacito: en un A10 eso
// obligaba a rasterizar una imagen de miles de píxeles por frame.
function blitVisible(c: Ctx2, cv: HTMLCanvasElement, destX: number, destY: number, destW: number, destH: number, W: number, H: number) {
  const kx = destW / cv.width, ky = destH / cv.height;
  const srcX = Math.max(0, -destX / kx), srcY = Math.max(0, -destY / ky);
  const srcR = Math.min(cv.width, (W - destX) / kx), srcB = Math.min(cv.height, (H - destY) / ky);
  if (srcR <= srcX || srcB <= srcY) return;
  c.imageSmoothingEnabled = false;
  c.drawImage(cv, srcX, srcY, srcR - srcX, srcB - srcY,
    destX + srcX * kx, destY + srcY * ky, (srcR - srcX) * kx, (srcB - srcY) * ky);
}

export function drawScene(c: Ctx2, W: number, H: number, o: SceneOpts) {
  const inter = isOutdoor(o.map) ? undefined : INTERIORS[o.map];
  const mw = inter ? inter.w : o.map === "ciudad" ? CITY_W : MAP_W;
  const mh = inter ? inter.h : o.map === "ciudad" ? CITY_H : MAP_H;
  c.imageSmoothingEnabled = false;
  // Casilla múltiplo de 16: cada píxel de sprite mide lo mismo siempre.
  const T = Math.max(16, Math.round((o.tile ?? 48) / 16) * 16);
  // Cámara alineada a píxel entero y pegada al jugador (como en Pokémon):
  // el personaje queda fijo al centro y el mundo se mueve parejo. Si el
  // mapa es más chico que la pantalla (interiores en vertical), queda
  // centrado en vez de pegado arriba bajo el HUD.
  const camPx = mw * T <= W ? -Math.floor((W - mw * T) / 2)
    : Math.round(clamp(o.camX * T - W / 2, 0, mw * T - W));
  const camPy = mh * T <= H ? -Math.floor((H - mh * T) / 2)
    : Math.round(clamp(o.camY * T - H / 2, 0, mh * T - H));
  const X = (wx: number) => Math.round(wx * T - camPx);
  const Y = (wy: number) => Math.round(wy * T - camPy);
  const phase = phaseOf(o.clock);
  const night = phase === "noche", dusk = phase === "atardecer" || phase === "amanecer";
  // Marco del mapa: si el mapa es más chico que la pantalla queda centrado
  // sobre un fondo oscuro de pixelart, no flotando sobre la interfaz.
  c.fillStyle = inter ? "#241a33" : "#2e6b34";
  c.fillRect(0, 0, W, H);

  if (inter) drawInterior(c, W, H, T, X, Y, inter, o);
  else if (o.map === "ciudad") drawCiudadGround(c, W, H, T, X, Y, o);
  else drawPuebloGround(c, W, H, T, X, Y, o);

  const visible = (x0: number, y0: number, x1: number, y1: number) =>
    X(x1) > -8 && X(x0) < W + 8 && Y(y1) > -8 && Y(y0) < H + 8;
  const entities: Array<{ y: number; draw: () => void }> = [];
  if (!inter) {
    // Entidades fijas como sprites pre-renderizados (ver cachedSprite):
    // se pintan una vez y luego solo se copian. La clave incluye la
    // pose de su animación cuando tienen una (humo, ajolotes de la
    // pecera, regalo, chorros de la fuente), así nada se congela.
    const u = T / 16;
    const isCity = o.map === "ciudad";
    for (const b of outdoorBuildings(o.map)) {
      if (!visible(b.x - 1, b.y - 2.6, b.x + b.w + 1, b.y + b.h + 0.9)) continue;
      entities.push({
        y: b.y + b.h,
        draw: () => {
          const padL = Math.ceil(0.6 * T), padT = Math.ceil(2.5 * T);
          const anim = b.id === "casa" ? Math.floor(o.t / 520) % 3
            : b.id === "ajolotario" ? Math.floor(o.t / 420) % 2
            : b.id === "tienda" && o.giftPending ? Math.floor(o.t / 320) % 2 : 0;
          const cv = cachedSprite(`bld:${b.id}`,
            `${T}|${night ? 1 : 0}|${o.quality}|${o.giftPending ? 1 : 0}|${anim}`,
            Math.ceil(b.w * T) + padL * 2, Math.ceil(b.h * T) + padT + Math.ceil(0.6 * T),
            (g) => drawBuilding(g, T, (n) => (n - b.x) * T + padL, (n) => (n - b.y) * T + padT, b, night, o));
          c.drawImage(cv, X(b.x) - padL, Y(b.y) - padT);
        },
      });
    }
    for (const [tx, ty] of isCity ? CITY_TREES : TREES) {
      if (!visible(tx - 1.4, ty - 2.4, tx + 1.4, ty + 0.5)) continue;
      entities.push({
        y: ty + 0.25,
        draw: () => {
          const padL = Math.ceil(1.35 * T), padT = Math.ceil(2.1 * T);
          const sway = o.quality === "alta" ? Math.floor(o.t / 700 + tx) % 2 : 0;
          const cv = cachedSprite(`tree:${tx},${ty}`, `${T}|${o.quality}|${sway}`,
            padL * 2, padT + Math.ceil(0.5 * T),
            (g) => drawTree(g, T, padL, padT, tx, o));
          c.drawImage(cv, X(tx) - padL, Y(ty) - padT);
        },
      });
    }
    for (const [lx, ly] of isCity ? CITY_LAMPS : LAMPS) {
      if (!visible(lx - 0.8, ly - 2, lx + 0.8, ly + 0.4)) continue;
      entities.push({
        y: ly,
        draw: () => {
          const padL = Math.ceil(0.5 * T), padT = Math.ceil(1.9 * T);
          const cv = cachedSprite("lamp", `${T}|${night || dusk ? 1 : 0}`,
            padL * 2, padT + Math.ceil(0.4 * T),
            (g) => drawLamp(g, T, padL, padT, night || dusk));
          c.drawImage(cv, X(lx) - padL, Y(ly) - padT);
        },
      });
    }
    HEDGES.forEach((hd, i) => {
      if (isCity || !visible(hd.x - 0.3, hd.y - 0.3, hd.x + hd.w + 0.3, hd.y + hd.h + 0.3)) return;
      entities.push({
        y: hd.y + hd.h,
        draw: () => {
          const padL = Math.ceil(6 * u), padT = Math.ceil(4 * u);
          const cv = cachedSprite(`hedge:${i}`, `${T}`,
            Math.ceil(hd.w * T) + padL * 2, Math.ceil(hd.h * T) + padT + Math.ceil(6 * u),
            (g) => drawHedge(g, T, (n) => (n - hd.x) * T + padL, (n) => (n - hd.y) * T + padT, hd));
          c.drawImage(cv, X(hd.x) - padL, Y(hd.y) - padT);
        },
      });
    });
    BENCHES.forEach((bn, i) => {
      if (isCity || !visible(bn.x - 0.3, bn.y - 0.3, bn.x + bn.w + 0.3, bn.y + bn.h + 0.3)) return;
      entities.push({
        y: bn.y + bn.h,
        draw: () => {
          const padL = Math.ceil(6 * u), padT = Math.ceil(4 * u);
          const cv = cachedSprite(`bench:${i}`, `${T}`,
            Math.ceil(bn.w * T) + padL * 2, Math.ceil(bn.h * T) + padT + Math.ceil(6 * u),
            (g) => drawBench(g, T, (n) => (n - bn.x) * T + padL, (n) => (n - bn.y) * T + padT, bn));
          c.drawImage(cv, X(bn.x) - padL, Y(bn.y) - padT);
        },
      });
    });
    if (!isCity && visible(FOUNTAIN.x - 1.8, FOUNTAIN.y - 2, FOUNTAIN.x + 1.8, FOUNTAIN.y + 1)) {
      entities.push({
        y: FOUNTAIN.y + 0.7,
        draw: () => {
          const padL = Math.ceil(1.4 * T), padT = Math.ceil(1.4 * T);
          const cv = cachedSprite("fountain", `${T}|${Math.floor(o.t / 160) % 3}|${Math.floor(o.t / 240) % 2}`,
            padL * 2, padT + Math.ceil(1.1 * T),
            (g) => drawFountain(g, T, padL, padT, o.t));
          c.drawImage(cv, X(FOUNTAIN.x) - padL, Y(FOUNTAIN.y) - padT);
        },
      });
    }
    if (!isCity && visible(15.3, 24.3, 20.1, 26.2)) {
      entities.push({
        y: 25.6,
        draw: () => {
          const padL = Math.ceil(6 * u), padT = Math.ceil(4 * u);
          const cv = cachedSprite("sign", `${T}`,
            Math.ceil(4.2 * T) + padL * 2, Math.ceil(0.95 * T) + padT + Math.ceil(14 * u),
            (g) => drawTownSign(g, T, (n) => (n - 15.6) * T + padL, (n) => (n - 24.6) * T + padT));
          c.drawImage(cv, X(15.6) - padL, Y(24.6) - padT);
        },
      });
    }
    if (!isCity && visible(2.7, 28.3, 16.3, 29.3)) {
      entities.push({
        y: 29.0,
        draw: () => {
          const padL = Math.ceil(4 * u), padT = Math.ceil(4 * u);
          const cv = cachedSprite("fence", `${T}`,
            Math.ceil(13.4 * T) + padL * 2, Math.ceil(0.8 * T) + padT + Math.ceil(4 * u),
            (g) => drawFence(g, T, (n) => (n - 3) * T + padL, (n) => (n - 28.6) * T + padT));
          c.drawImage(cv, X(3) - padL, Y(28.6) - padT);
        },
      });
    }
    // Parada del camión (pueblo ⇄ ciudad): letrero grande y visible,
    // nada lo tapa porque se ordena por profundidad como todo.
    const stop = BUS_STOPS[o.map];
    if (stop && visible(stop.x - 2.4, stop.y - 3, stop.x + 2.4, stop.y + 0.6)) {
      entities.push({
        y: stop.y,
        draw: () => {
          const padL = Math.ceil(2.2 * T), padT = Math.ceil(2.8 * T);
          const cv = cachedSprite(`busstop:${o.map}`, `${T}`,
            padL * 2, padT + Math.ceil(0.5 * T),
            (g) => drawBusStop(g, T, padL, padT, isCity ? "AL PUEBLO" : "A LA CIUDAD"));
          c.drawImage(cv, X(stop.x) - padL, Y(stop.y) - padT);
        },
      });
    }
    if (isCity) {
      for (const p of CITY_PROPS) {
        if (!visible(p.x - 0.4, p.y - 1.2, p.x + p.w + 0.4, p.y + p.h + 0.4)) continue;
        entities.push({
          y: p.y + p.h,
          draw: () => drawCityProp(c, T, X, Y, p),
        });
      }
      if (visible(CITY_KIOSK.x - 2.2, CITY_KIOSK.y - 3.4, CITY_KIOSK.x + 2.2, CITY_KIOSK.y + 1.2)) {
        entities.push({
          y: CITY_KIOSK.y + 0.9,
          draw: () => drawKiosk(c, T, X(CITY_KIOSK.x), Y(CITY_KIOSK.y), o.t),
        });
      }
      // Semáforos en los cruces (cambian de luz, pasos enteros).
      for (const [sx2, sy2] of [[12.6, 10.6], [35.2, 20.6], [12.6, 33.6]] as const) {
        if (!visible(sx2 - 0.6, sy2 - 2.2, sx2 + 0.6, sy2 + 0.4)) continue;
        entities.push({ y: sy2, draw: () => drawTrafficLight(c, T, X(sx2), Y(sy2), o.t) });
      }
    }
  }
  if (inter) {
    // Profundidad de verdad en interiores: cada mueble se ordena por su
    // borde inferior junto a las personas. Quien atiende DETRÁS de un
    // mostrador/puesto/pecera queda tapado de las piernas por el mueble
    // (como en Pokémon), y quien está enfrente lo tapa a él. Antes los
    // muebles se pintaban siempre primero y la gente parecía parada
    // encima de mostradores y peceras.
    for (const f of inter.furniture) {
      if (!visible(f.x - 0.6, f.y - 1, f.x + f.w + 0.6, f.y + f.h + 0.6)) continue;
      const depthY = f.kind === "rug" ? -10 : f.kind === "arena" ? f.y : f.y + f.h;
      entities.push({ y: depthY, draw: () => drawFurnitureCached(c, T, X, Y, f, o.t) });
    }
  }
  for (const n of o.npcs) {
    if (!visible(n.x - 1.8, n.y - 2.3, n.x + 1.8, n.y + 0.4)) continue;
    entities.push({
      y: n.y,
      draw: () => {
        drawChar(c, X(n.x), Y(n.y), T, {
          look: lookFor(n.id, n.name, n.color, n.hat),
          facing: n.facing, phase: n.phase, moving: n.moving, bike: false, t: o.t,
        });
        if (n.name) drawNameTag(c, X(n.x), Y(n.y) - T * 1.62, n.name, T);
      },
    });
  }
  // Al frente va quien controlas (Deozz o Danthe, según Ajustes o el
  // botón ⇄); detrás, el otro siguiéndote. Intercambiarlos no mueve a
  // nadie de sitio: solo cambia quién responde al joystick.
  const leaderIsDanthe = o.leader === "danthe";
  entities.push({
    y: o.follower.y,
    draw: () => drawChar(c, X(o.follower.x), Y(o.follower.y), T, {
      look: leaderIsDanthe ? DEOZZ_LOOK : DANTHE_LOOK,
      facing: o.follower.facing, phase: o.follower.walkPhase, moving: o.follower.moving,
      bike: o.follower.bike, t: o.t,
    }),
  });
  entities.push({
    y: o.py,
    draw: () => drawChar(c, X(o.px), Y(o.py), T, {
      look: leaderIsDanthe ? DANTHE_LOOK : DEOZZ_LOOK,
      facing: o.facing, phase: o.walkPhase, moving: o.moving, bike: o.bike, t: o.t,
    }),
  });
  entities.sort((a, b) => a.y - b.y);
  for (const e of entities) e.draw();

  // Luz ambiental en bandas duras (sin degradado suave). De noche el
  // pueblo NO queda oscuro: velo azul ligero y cada farola encendida
  // ilumina su tramo de calle en TODAS las calidades (también baja,
  // la del A10); son discos de píxeles baratos, sin degradados.
  if (!inter && (night || dusk)) {
    c.fillStyle = night ? "rgba(18,24,72,0.32)" : "rgba(255,116,52,0.16)";
    c.fillRect(0, 0, W, H);
    for (const [lx, ly] of o.map === "ciudad" ? CITY_LAMPS : LAMPS) {
      if (!visible(lx - 3.4, ly - 4, lx + 3.4, ly + 2)) continue;
      const a = night ? 1 : 0.55;
      pxDisc(c, X(lx), Y(ly) - T * 0.55, T * 2.1, T * 1.5, `rgba(255,205,105,${0.16 * a})`);
      pxDisc(c, X(lx), Y(ly) - T * 0.8, T * 1.25, T * 0.95, `rgba(255,220,140,${0.2 * a})`);
      pxDisc(c, X(lx), Y(ly) + T * 0.12, T * 1.5, T * 0.42, `rgba(255,230,160,${0.22 * a})`);
      pxDisc(c, X(lx), Y(ly) - T * 1.32, T * 0.42, T * 0.42, `rgba(255,243,179,${0.85 * a})`);
    }
    if (night) pxDisc(c, X(o.px), Y(o.py) - T * 0.4, T * 1.6, T * 1.25, "rgba(255,240,200,0.12)");
  }
  if (inter && night) { c.fillStyle = "rgba(20,24,70,0.14)"; c.fillRect(0, 0, W, H); }

  // Easter eggs nocturnos, en píxeles como todo lo demás.
  if (o.map === "pueblo" && night && o.spooky?.fountain && visible(19.8, 15.6, 21.6, 17.6)) {
    const u = T / 16, cx = X(20.65), cy = Y(16.85);
    const flick = Math.floor(o.t / 140) % 2;
    pxDisc(c, cx, cy - 4 * u, 10 * u, 8 * u, "rgba(255,190,90,0.16)");
    P(c, cx - 1.5 * u, cy - 3 * u, 3 * u, 4 * u, "#f3e2c7");
    P(c, cx - u, cy - (6 + flick) * u, 2 * u, (3 + flick) * u, "#ffcf6e");
    P(c, cx - 0.5 * u, cy - (5 + flick) * u, u, 2 * u, "#fff3b3");
  }
  if (o.map === "pueblo" && night && o.spooky?.lake && visible(30.9, 25.4, 33.6, 28.2)) {
    const u = T / 16;
    const bob = (Math.floor(o.t / 420) % 2) * u;
    const gx = X(32.45), gy = Y(26.9) + bob;
    const alpha = 0.5 + (Math.floor(o.t / 600) % 2) * 0.14;
    c.save();
    c.globalAlpha = alpha;
    pxDisc(c, gx, gy, 6 * u, 5 * u, "#dff2ff");
    for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) {
      P(c, gx + sgn * 6 * u - u, gy - (4 - i * 3) * u, 2 * u, 2 * u, "#8fd8e8");
      P(c, gx + sgn * 8 * u - u, gy - (5 - i * 3) * u, 2 * u, 2 * u, "#8fd8e8");
    }
    c.globalAlpha = Math.min(0.9, alpha + 0.35);
    P(c, gx - 3 * u, gy - 2 * u, 2 * u, 3 * u, "#10222e");
    P(c, gx + u, gy - 2 * u, 2 * u, 3 * u, "#10222e");
    c.restore();
    const rr2 = (9 + (Math.floor(o.t / 300) % 4) * 2) * u;
    pxRing(c, gx, gy + 5 * u, rr2, rr2 * 0.32, "rgba(201,244,255,0.35)", Math.max(1, u * 0.7));
  }

  // Callejón de la ciudad: dos ojitos que parpadean junto al contenedor.
  if (o.map === "ciudad" && night && o.spooky?.alley && visible(49, 9.6, 53.6, 12.6)) {
    const u = T / 16;
    const blink = Math.floor(o.t / 900) % 4 !== 3;
    if (blink) {
      const ex = X(51.4), ey = Y(11.15);
      pxDisc(c, ex, ey, 7 * u, 5 * u, "rgba(20,10,40,0.55)");
      P(c, ex - 4 * u, ey - 2 * u, 2.4 * u, 3 * u, "#ffe9a8");
      P(c, ex + 1.6 * u, ey - 2 * u, 2.4 * u, 3 * u, "#ffe9a8");
      P(c, ex - 3.2 * u, ey - u, u, u, "#14100e");
      P(c, ex + 2.4 * u, ey - u, u, u, "#14100e");
    }
  }
  // Metro de madrugada: en el tren dormido, una silueta pálida en la
  // última ventana. Solo si ya se sigue ese rumor (ver App.tsx).
  if (o.map === "metro" && night && o.spooky?.metro && visible(0.8, 0.8, 15.4, 5)) {
    const u = T / 16;
    const bob = (Math.floor(o.t / 520) % 2) * u;
    const gx = X(13.1), gy = Y(2.75) + bob;
    c.save();
    c.globalAlpha = 0.55 + (Math.floor(o.t / 700) % 2) * 0.15;
    pxDisc(c, gx, gy, 6 * u, 5 * u, "#dff2ff");
    for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) {
      P(c, gx + sgn * 6 * u - u, gy - (4 - i * 3) * u, 2 * u, 2 * u, "#8fd8e8");
    }
    c.globalAlpha = 0.9;
    P(c, gx - 3 * u, gy - u, 2 * u, u, "#10222e");
    P(c, gx + u, gy - u, 2 * u, u, "#10222e");
    c.restore();
  }

  // Lluvia de píxeles: gotas cortas que caen en pasos enteros por frame
  // de simulación (o.t avanza en pasos fijos de 1/60 s, ver App.tsx).
  if (o.rain && !inter) {
    const n = o.quality === "alta" ? 110 : o.quality === "media" ? 70 : 36;
    const u = Math.max(1, T / 16);
    const frame = Math.floor(o.t / (1000 / 60));
    for (let i = 0; i < n; i++) {
      const rx = ((i * 173 + frame * 5) % (W + 40)) - 20;
      const ry = ((i * 97 + frame * 11) % (H + 30)) - 15;
      P(c, rx, ry, u * 0.8, u * 3.2, "rgba(175,215,255,0.8)");
      P(c, rx - u * 0.8, ry + u * 3.2, u * 0.8, u * 1.4, "rgba(175,215,255,0.45)");
    }
    c.fillStyle = "rgba(40,60,110,0.12)"; c.fillRect(0, 0, W, H);
  }
}

// Letrero de nombre pre-renderizado por persona: medir y pintar texto
// en cada frame para cada vecino también sumaba en gama baja.
const NAME_TAG_CACHE = new Map<string, HTMLCanvasElement>();
function drawNameTag(c: Ctx2, cx: number, topY: number, name: string, T: number) {
  const fs = Math.max(10, Math.round(T * 0.27));
  const cacheKey = `${name}|${fs}`;
  let cv = NAME_TAG_CACHE.get(cacheKey);
  if (!cv) {
    if (NAME_TAG_CACHE.size > 60) NAME_TAG_CACHE.clear();
    const meas = document.createElement("canvas").getContext("2d");
    if (meas) meas.font = `bold ${fs}px Trebuchet MS, sans-serif`;
    const w = Math.round(meas ? meas.measureText(name).width : name.length * fs * 0.6) + 12;
    cv = document.createElement("canvas");
    cv.width = w + 2; cv.height = fs + 9;
    const g = cv.getContext("2d");
    if (g) {
      P(g, 2, 2, w, fs + 7, "rgba(0,0,0,0.35)");
      P(g, 0, 0, w, fs + 7, "rgba(24,32,44,0.78)");
      P(g, 0, 0, w, 2, "rgba(255,255,255,0.55)");
      P(g, 0, fs + 5, w, 2, "rgba(255,255,255,0.28)");
      g.font = `bold ${fs}px Trebuchet MS, sans-serif`;
      g.textAlign = "center";
      g.fillStyle = "#ffffff";
      g.fillText(name, w / 2, fs + 2);
    }
    NAME_TAG_CACHE.set(cacheKey, cv);
  }
  c.drawImage(cv, Math.round(cx - (cv.width - 2) / 2), Math.round(topY));
}

// ---------- Suelo del pueblo: tiles de 16 px ----------
// Capa estática del pueblo pre-renderizada una sola vez (pasto, caminos,
// plaza, flores, seto): en gama baja copiar la parte visible de un canvas
// ya pintado es muchísimo más barato que repintar cientos de tiles con
// sus detallitos en cada frame. Solo el agua y el papel picado se animan.
let GROUND_CACHE: { key: string; cv: HTMLCanvasElement } | null = null;
function drawPuebloGround(c: Ctx2, W: number, H: number, T: number, X: (n: number) => number, Y: (n: number) => number, o: SceneOpts) {
  // La capa estática siempre va pre-renderizada. Con casilla grande
  // (T=80/96, canvas a 2x) el caché se pinta a mitad de resolución y se
  // copia escalado x2 entero: mismo pixelart nítido, 4 veces menos
  // memoria y sin repintar cientos de tiles por frame en gama baja.
  const cacheT = T > 48 ? T / 2 : T;
  const key = `${T}|${o.quality}`;
  if (!GROUND_CACHE || GROUND_CACHE.key !== key) {
    const cv = document.createElement("canvas");
    cv.width = MAP_W * cacheT; cv.height = MAP_H * cacheT;
    const gctx = cv.getContext("2d");
    if (gctx) {
      gctx.imageSmoothingEnabled = false;
      drawGroundLayer(gctx, cv.width, cv.height, cacheT, (n) => n * cacheT, (n) => n * cacheT, o, "static");
    }
    GROUND_CACHE = { key, cv };
  }
  blitVisible(c, GROUND_CACHE.cv, X(0), Y(0), MAP_W * T, MAP_H * T, W, H);
  drawGroundLayer(c, W, H, T, X, Y, o, "dynamic");
}

// ---------- Suelo de la ciudad: banquetas, avenidas y parque ----------
// Solo se pintan las casillas visibles (~19x11): barato en gama baja y
// sin caché extra. Avenidas de asfalto con rayas, pasos peatonales en
// los cruces, parque de pasto con plaza de loseta y callejón oscuro.
const CITY_AVENUES: Array<[number, number, number, number]> = [
  [0, 10, CITY_W, 2], [0, 20, CITY_W, 2], [0, 33, CITY_W, 2],
  [12, 0, 2, CITY_H], [34, 0, 2, CITY_H],
];
function cityTileKind(gx: number, gy: number): "avenue" | "park" | "plaza" | "alley" | "sidewalk" {
  const cx = gx + 0.5, cy = gy + 0.5;
  if (cx >= 49.5 && cx < 54 && cy >= 9.5 && cy < 12.5) return "alley";
  for (const [x, y, w, h] of CITY_AVENUES) if (cx >= x && cx < x + w && cy >= y && cy < y + h) return "avenue";
  if (cx >= 20 && cx < 36 && cy >= 24 && cy < 31) return "plaza";
  if (cx >= 16 && cx < 40 && cy >= 23 && cy < 32) return "park";
  return "sidewalk";
}
function drawCiudadGround(c: Ctx2, W: number, H: number, T: number, X: (n: number) => number, Y: (n: number) => number, o: SceneOpts) {
  const u = T / 16;
  const gx0 = Math.max(0, Math.floor(-X(0) / T) - 1), gy0 = Math.max(0, Math.floor(-Y(0) / T) - 1);
  const gx1 = Math.min(CITY_W - 1, gx0 + Math.ceil(W / T) + 2), gy1 = Math.min(CITY_H - 1, gy0 + Math.ceil(H / T) + 2);
  const detail = o.quality !== "baja";
  for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
    const sx = X(gx), sy = Y(gy);
    const kind = cityTileKind(gx, gy);
    const hsh = hash2(gx + 80, gy + 13);
    if (kind === "avenue") {
      P(c, sx, sy, T, T, (gx + gy) % 2 ? "#3d4450" : "#454d59");
      // raya central punteada en avenidas horizontales y verticales
      if (gy === 10 || gy === 20 || gy === 33) {
        if (gx % 2 === 0) P(c, sx + 2 * u, sy + 15 * u, 12 * u, 2 * u, "#ffd23f");
      }
      if ((gx === 12 || gx === 34) && gy % 2 === 0) P(c, sx + 15 * u, sy + 2 * u, 2 * u, 12 * u, "#ffd23f");
      // pasos peatonales junto a los cruces
      const cross = (gx === 11 || gx === 14 || gx === 33 || gx === 36) && (gy === 10 || gy === 11 || gy === 20 || gy === 21 || gy === 33 || gy === 34);
      if (cross) for (let i = 0; i < 3; i++) P(c, sx + (1 + i * 5) * u, sy + 2 * u, 3 * u, 12 * u, "rgba(255,255,255,0.75)");
      if (detail && hsh > 0.8) P(c, sx + 4 * u, sy + 6 * u, 5 * u, u, "rgba(0,0,0,0.3)");
    } else if (kind === "park") {
      P(c, sx, sy, T, T, (gx + gy) % 2 ? "#57a82c" : "#4f9c28");
      if (detail && hsh > 0.45) {
        P(c, sx + 4 * u, sy + 9 * u, u, 3 * u, "#35701c");
        P(c, sx + 9 * u, sy + 5 * u, u, 3 * u, "#35701c");
        if (hsh > 0.88) P(c, sx + 11 * u, sy + 11 * u, 2 * u, 2 * u, "#ff8fb3");
      }
    } else if (kind === "plaza") {
      const border = gx === 20 || gy === 24 || gx === 35 || gy === 30;
      P(c, sx, sy, T, T, border ? "#b45a3b" : (gx + gy) % 2 ? "#e8dcc0" : "#dfd0ae");
      P(c, sx, sy, T, u, "rgba(255,255,255,0.35)");
      P(c, sx, sy + T - u, T, u, "rgba(120,80,40,0.35)");
    } else if (kind === "alley") {
      P(c, sx, sy, T, T, (gx + gy) % 2 ? "#4a4250" : "#423a48");
      if (detail && hsh > 0.6) P(c, sx + 5 * u, sy + 10 * u, 4 * u, u, "rgba(0,0,0,0.4)");
    } else {
      // banqueta de concreto con junta
      P(c, sx, sy, T, T, (gx + gy) % 2 ? "#c9cdd2" : "#bcc1c8");
      P(c, sx, sy, T, u, "rgba(255,255,255,0.45)");
      P(c, sx, sy + T - u, T, u, "rgba(80,90,100,0.4)");
      P(c, sx + T - u, sy, u, T, "rgba(80,90,100,0.25)");
      if (detail && hsh > 0.85) P(c, sx + 6 * u, sy + 8 * u, 3 * u, u, "rgba(80,90,100,0.35)");
    }
  }
  // Letrero de bienvenida junto a la parada (texto grande, sin tapar).
  if (X(22.5) > 0 && X(12) < W && Y(31) > 0 && Y(28.6) < H) {
    const bx = X(12.5), by = Y(28.9), bw = 9.4 * T, bh = 1.15 * T;
    P(c, bx + 3 * u, by + 3 * u, bw, bh, "rgba(0,0,0,0.3)");
    P(c, bx, by, bw, bh, "#1a8a4a");
    P(c, bx, by, bw, 3 * u, "#ffd23f");
    P(c, bx, by + bh - 3 * u, bw, 3 * u, "#14663a");
    c.fillStyle = "#ffffff";
    c.textAlign = "center";
    c.font = `bold ${Math.round(T * 0.42)}px Trebuchet MS, sans-serif`;
    c.fillText("CIUDAD AJOLOTEPEC", bx + bw / 2, by + bh * 0.66);
  }
}

// Parada del camión: banca, poste y letrero grande con el destino.
function drawBusStop(c: Ctx2, T: number, cx: number, cy: number, label: string) {
  const u = T / 16;
  pxShadow(c, cx + 3 * u, cy + 3 * u, 20 * u, 4 * u, 0.22);
  // banca
  P(c, cx - 18 * u, cy - 6 * u, 36 * u, 4 * u, "#c98d52");
  P(c, cx - 18 * u, cy - 6 * u, 36 * u, u, "#e0aa6e");
  P(c, cx - 15 * u, cy - 2 * u, 3 * u, 5 * u, "#37474f");
  P(c, cx + 12 * u, cy - 2 * u, 3 * u, 5 * u, "#37474f");
  // poste y letrero
  P(c, cx - u, cy - 30 * u, 2 * u, 25 * u, "#37474f");
  const sw = 58 * u, sh = 17 * u, sx = cx - sw / 2, sy = cy - 47 * u;
  P(c, sx + 2 * u, sy + 2 * u, sw, sh, "rgba(0,0,0,0.3)");
  P(c, sx, sy, sw, sh, "#1a8a4a");
  P(c, sx, sy, sw, 3 * u, "#ffd23f");
  P(c, sx, sy + sh - 3 * u, sw, 3 * u, "#14663a");
  c.fillStyle = "#ffffff";
  c.textAlign = "center";
  c.font = `bold ${Math.round(T * 0.34)}px Trebuchet MS, sans-serif`;
  c.fillText("🚌 CAMIÓN", cx, sy + 8 * u);
  c.font = `bold ${Math.round(T * 0.3)}px Trebuchet MS, sans-serif`;
  c.fillText(label, cx, sy + 14.5 * u);
}

function drawCityProp(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number, p: { x: number; y: number; w: number; h: number; kind: string; color?: string }) {
  const u = T / 16, x = X(p.x), y = Y(p.y), w = p.w * T, h = p.h * T;
  if (p.kind === "bench") { drawBench(c, T, X, Y, p); return; }
  if (p.kind === "dumpster") {
    pxShadow(c, x + w / 2 + 2 * u, y + h, w / 2, 2.6 * u, 0.25);
    P(c, x, y, w, h, "#2e6b4f");
    P(c, x, y, w, 4 * u, "#24573f");
    P(c, x + w / 2 - u, y, 2 * u, h, "rgba(0,0,0,0.35)");
    P(c, x + 3 * u, y + 6 * u, 8 * u, 2 * u, "rgba(255,255,255,0.25)");
    return;
  }
  // coche estacionado pixelado (vista de lado, como en los RPG 2D)
  const col = p.color ?? "#e63946";
  pxShadow(c, x + w / 2 + 2 * u, y + h, w / 2, 3 * u, 0.28);
  P(c, x, y + h * 0.38, w, h * 0.5, col);
  P(c, x, y + h * 0.38, w, 3 * u, shade(col, 36));
  P(c, x + w * 0.22, y, w * 0.52, h * 0.46, shade(col, -14));
  P(c, x + w * 0.27, y + 2 * u, w * 0.2, h * 0.34, "#bfeaff");
  P(c, x + w * 0.52, y + 2 * u, w * 0.18, h * 0.34, "#bfeaff");
  P(c, x + w - 5 * u, y + h * 0.52, 4 * u, 3 * u, "#fff3b3");
  P(c, x + u, y + h * 0.52, 3 * u, 3 * u, "#c22e42");
  for (const wx of [x + w * 0.18, x + w * 0.78]) {
    pxDisc(c, wx, y + h * 0.9, 5 * u, 5 * u, "#1d262e");
    pxDisc(c, wx, y + h * 0.9, 2.2 * u, 2.2 * u, "#cfd8dc");
  }
}

function drawKiosk(c: Ctx2, T: number, cx: number, cy: number, t: number) {
  const u = T / 16;
  pxShadow(c, cx + 4 * u, cy + 10 * u, 24 * u, 6 * u, 0.22);
  // base y columnas
  pxDisc(c, cx, cy + 6 * u, 22 * u, 7 * u, "#b45a3b");
  pxDisc(c, cx, cy + 3 * u, 22 * u, 7 * u, "#e8dcc0");
  for (const ox of [-16, -6, 6, 16]) {
    P(c, cx + ox * u - u, cy - 22 * u, 2.4 * u, 26 * u, "#37474f");
    P(c, cx + ox * u - u, cy - 22 * u, u, 26 * u, "#546e7a");
  }
  // barandal
  P(c, cx - 18 * u, cy - 6 * u, 36 * u, 2 * u, "#37474f");
  for (let i = 0; i < 9; i++) P(c, cx + (-16 + i * 4) * u, cy - 6 * u, u, 9 * u, "#546e7a");
  // techo escalonado con banderín
  const rows: Array<[number, string]> = [[26, "#1a8a4a"], [21, "#22a85c"], [16, "#1a8a4a"], [11, "#22a85c"], [6, "#14663a"]];
  rows.forEach(([half, col], i) => {
    P(c, cx - half * u, cy - (24 + i * 4) * u, half * 2 * u, 4 * u, col);
  });
  P(c, cx - u, cy - 50 * u, 2 * u, 8 * u, "#37474f");
  const wave = Math.floor(t / 360) % 2;
  P(c, cx + u, cy - 50 * u, (9 + wave * 2) * u, 5 * u, "#e63946");
  drawAxoEmblem(c, cx, cy - 13 * u, u * 0.9);
}

function drawTrafficLight(c: Ctx2, T: number, cx: number, cy: number, t: number) {
  const u = T / 16;
  pxShadow(c, cx + 2 * u, cy + 2 * u, 4 * u, 1.6 * u, 0.25);
  P(c, cx - u, cy - 24 * u, 2 * u, 25 * u, "#26313d");
  P(c, cx - 4 * u, cy - 38 * u, 8 * u, 15 * u, "#1d262e");
  const phase = Math.floor(t / 2600) % 3;
  const cols = ["#e63946", "#ffd23f", "#3ecf6f"];
  cols.forEach((col, i) => {
    pxDisc(c, cx, cy - (34 - i * 4.6) * u, 2.2 * u, 2.2 * u, phase === i ? col : shade(col, -70));
  });
}

function drawGroundLayer(c: Ctx2, W: number, H: number, T: number, X: (n: number) => number, Y: (n: number) => number, o: SceneOpts, layer: "all" | "static" | "dynamic") {
  const u = T / 16;
  const gx0 = Math.max(0, Math.floor(-X(0) / T) - 1), gy0 = Math.max(0, Math.floor(-Y(0) / T) - 1);
  const gx1 = Math.min(MAP_W - 1, gx0 + Math.ceil(W / T) + 2), gy1 = Math.min(MAP_H - 1, gy0 + Math.ceil(H / T) + 2);
  const detail = o.quality !== "baja";
  const frame = Math.floor(o.t / 480) % 2;

  // En la capa dinámica solo el agua se repinta: si el lago no se ve,
  // ni siquiera se recorre la rejilla de casillas visibles.
  const lakeVisible = X(LAKE.x + LAKE.w) > 0 && X(LAKE.x) < W && Y(LAKE.y + LAKE.h) > 0 && Y(LAKE.y) < H;
  if (layer !== "dynamic" || lakeVisible) for (let gy = gy0; gy <= gy1; gy++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const sx = X(gx), sy = Y(gy);
      if (tileLake(gx, gy)) { if (layer !== "static") drawWaterTileCached(c, sx, sy, T, gx, gy, frame, detail); continue; }
      if (layer === "dynamic") continue;
      const hsh = hash2(gx, gy);
      if (tilePaved(gx, gy)) {
        const cx = gx + 0.5, cy = gy + 0.5;
        const inPlaza = cx >= PLAZA.x && cx < PLAZA.x + PLAZA.w && cy >= PLAZA.y && cy < PLAZA.y + PLAZA.h;
        if (inPlaza) {
          const border = gx === PLAZA.x || gy === PLAZA.y || gx === PLAZA.x + PLAZA.w - 1 || gy === PLAZA.y + PLAZA.h - 1;
          P(c, sx, sy, T, T, border ? "#c96f4a" : (gx + gy) % 2 ? "#f0dfba" : "#e9d6ae");
          P(c, sx, sy, T, u, "rgba(255,255,255,0.35)");
          P(c, sx, sy + T - u, T, u, "rgba(120,80,40,0.35)");
          P(c, sx + T - u, sy, u, T, "rgba(120,80,40,0.22)");
          if (detail && !border && hsh > 0.6) P(c, sx + 7 * u, sy + 7 * u, 2 * u, 2 * u, border ? "#a8542f" : "#cbb27f");
        } else {
          // camino de piedra: loseta con junta y piedritas
          P(c, sx, sy, T, T, hsh < 0.33 ? "#dcc794" : hsh < 0.66 ? "#d2ba82" : "#e6d3a4");
          P(c, sx, sy, T, u, "rgba(255,255,255,0.4)");
          P(c, sx, sy + T - u, T, u, "rgba(140,110,60,0.45)");
          P(c, sx + T - u, sy, u, T, "rgba(140,110,60,0.3)");
          if (detail) {
            P(c, sx + (3 + Math.floor(hsh * 8)) * u, sy + 11 * u, 3 * u, u, "rgba(140,110,60,0.4)");
            if (hsh > 0.75) P(c, sx + 4 * u, sy + 5 * u, 2 * u, u, "rgba(255,255,255,0.5)");
          }
        }
        // borde de banqueta donde el camino toca el pasto
        const edge = "#9a7c4c";
        if (!tilePaved(gx, gy - 1) && !tileLake(gx, gy - 1)) { P(c, sx, sy, T, 2 * u, edge); P(c, sx, sy, T, u, "#c9ab72"); }
        if (!tilePaved(gx, gy + 1) && !tileLake(gx, gy + 1)) { P(c, sx, sy + T - 2 * u, T, 2 * u, edge); P(c, sx, sy + T - 2 * u, T, u, "#c9ab72"); }
        if (!tilePaved(gx - 1, gy) && !tileLake(gx - 1, gy)) P(c, sx, sy, 2 * u, T, edge);
        if (!tilePaved(gx + 1, gy) && !tileLake(gx + 1, gy)) P(c, sx + T - 2 * u, sy, 2 * u, T, edge);
      } else {
        // pasto en damero suave con matitas pixeladas
        P(c, sx, sy, T, T, (gx + gy) % 2 ? "#63b843" : "#5cb03d");
        if (detail) {
          const tufts = hsh > 0.4 ? 2 : 1;
          for (let i = 0; i < tufts; i++) {
            const tx = sx + (2 + Math.floor(hash2(gx * 3 + i, gy) * 11)) * u;
            const ty = sy + (4 + Math.floor(hash2(gx, gy * 3 + i) * 9)) * u;
            P(c, tx, ty, u, 3 * u, "#3f8a2c");
            P(c, tx + 2 * u, ty - u, u, 4 * u, "#478f31");
            P(c, tx + 4 * u, ty, u, 3 * u, "#3f8a2c");
            P(c, tx + u, ty + 3 * u, 4 * u, u, "rgba(46,110,40,0.5)");
          }
          if (hsh > 0.88) { // pasto alto ocasional, como en las rutas
            for (let i = 0; i < 4; i++) {
              const tx = sx + (1 + i * 4) * u;
              P(c, tx, sy + 6 * u, 2 * u, 9 * u, "#4c9a34");
              P(c, tx, sy + 4 * u, u, 3 * u, "#63b843");
              P(c, tx + u, sy + 5 * u, u, 2 * u, "#7cc653");
            }
          }
        }
        // orilla de arena junto al lago
        if (tileLake(gx, gy - 1) || tileLake(gx, gy + 1) || tileLake(gx - 1, gy) || tileLake(gx + 1, gy)) {
          P(c, sx, sy, T, T, "#ecd9a0");
          P(c, sx, sy, T, u, "#f7ecc4");
          if (detail) P(c, sx + (3 + Math.floor(hsh * 9)) * u, sy + 10 * u, 2 * u, u, "#cbb27f");
          if (tileLake(gx, gy + 1)) P(c, sx, sy + T - 3 * u, T, 3 * u, "#f7ecc4");
          if (tileLake(gx, gy - 1)) P(c, sx, sy, T, 3 * u, "#d9c48f");
        }
      }
    }
  }

  // flores pixeladas sobre el pasto
  if (layer !== "dynamic") for (const [fx, fy, col] of GRASS_FLOWERS) {
    const sx = X(fx), sy = Y(fy);
    if (sx < -10 || sy < -10 || sx > W + 10 || sy > H + 10) continue;
    P(c, sx - u, sy, u, u, col); P(c, sx + u, sy, u, u, col);
    P(c, sx, sy - u, u, u, col); P(c, sx, sy + u, u, u, col);
    P(c, sx, sy, u, u, "#fff3b3");
  }

  if (layer !== "static" && X(LAKE.x + LAKE.w + 0.6) > 0 && X(LAKE.x - 0.6) < W && Y(LAKE.y + LAKE.h + 0.6) > 0 && Y(LAKE.y - 0.6) < H) {
    // Vida del lago como sprite por pose (se mueve cada ~260 ms):
    // copiarla cuesta mucho menos que repintar nenúfares y ajolotes.
    const cv = cachedSprite("lake-life", `${T}|${Math.floor(o.t / 260)}|${Math.floor(o.t / 500) % 2}`,
      Math.ceil(LAKE.w * T), Math.ceil(LAKE.h * T),
      (g) => drawLakeLife(g, T, (n) => (n - LAKE.x) * T, (n) => (n - LAKE.y) * T, o));
    c.drawImage(cv, X(LAKE.x), Y(LAKE.y));
  }
  if (layer !== "static" && o.quality !== "baja" && X(27) > 0 && X(16) < W && Y(19) > 0 && Y(12.4) < H) {
    // Papel picado: dos poses de balanceo, sprite por pose.
    const cv = cachedSprite("papel", `${T}|${Math.floor(o.t / 360) % 2}`,
      Math.ceil(10.4 * T), Math.ceil(7 * T),
      (g) => drawPapelPicado(g, T, (n) => (n - 16.3) * T, (n) => (n - 12.3) * T, o.t));
    c.drawImage(cv, X(16.3), Y(12.3));
  }
  if (layer === "dynamic") return;

  // seto perimetral: bloques de arbusto con luz arriba
  const hedgeRow = (x: number, y: number, w: number, h: number) => {
    P(c, x, y, w, h, "#2e7d32");
    P(c, x, y, w, Math.max(2, h * 0.32), "#3f9e44");
    const step = Math.max(6, T * 0.5);
    for (let hx = x; hx < x + w; hx += step) {
      P(c, hx + step * 0.25, y + h * 0.18, step * 0.4, Math.max(2, h * 0.22), "#57b84f");
      P(c, hx + step * 0.6, y + h * 0.62, step * 0.3, Math.max(2, h * 0.2), "#256b2a");
    }
  };
  hedgeRow(X(0), Y(0) - T * 0.34, MAP_W * T, T * 0.6);
  hedgeRow(X(0), Y(MAP_H) - T * 0.26, MAP_W * T, T * 0.6);
  hedgeRow(X(0) - T * 0.34, Y(0), T * 0.6, MAP_H * T);
  hedgeRow(X(MAP_W) - T * 0.26, Y(0), T * 0.6, MAP_H * T);
}

// Casilla de agua como sprite: solo hay unas pocas variantes (orillas,
// damero, olita) en 2 frames; se pintan una vez y luego se copian.
const WATER_CACHE = new Map<string, HTMLCanvasElement>();
function drawWaterTileCached(c: Ctx2, sx: number, sy: number, T: number, gx: number, gy: number, frame: number, detail: boolean) {
  const mask = (tileLake(gx, gy - 1) ? 0 : 1) | (tileLake(gx, gy + 1) ? 0 : 2)
    | (tileLake(gx - 1, gy) ? 0 : 4) | (tileLake(gx + 1, gy) ? 0 : 8);
  const hsh = hash2(gx + 40, gy + 9);
  const variant = !detail ? "x" : hsh > 0.55 ? `w${Math.floor(hsh * 7)}-${Math.floor(hash2(gx, gy + 30) * 8)}` : hsh < 0.18 ? "d" : "n";
  const key = `${T}|${frame}|${mask}|${(gx + gy) % 2}|${variant}`;
  let cv = WATER_CACHE.get(key);
  if (!cv) {
    if (WATER_CACHE.size > 220) WATER_CACHE.clear();
    cv = document.createElement("canvas");
    cv.width = T; cv.height = T;
    const g = cv.getContext("2d");
    if (g) { g.imageSmoothingEnabled = false; drawWaterTile(g, 0, 0, T, gx, gy, frame, detail); }
    WATER_CACHE.set(key, cv);
  }
  c.drawImage(cv, sx, sy);
}

function drawWaterTile(c: Ctx2, sx: number, sy: number, T: number, gx: number, gy: number, frame: number, detail: boolean) {
  const u = T / 16;
  P(c, sx, sy, T, T, (gx + gy) % 2 ? "#3595d6" : "#2e88c9");
  // espuma en la orilla
  if (!tileLake(gx, gy - 1)) { P(c, sx, sy, T, 3 * u, "#bfeaff"); P(c, sx, sy + 3 * u, T, u, "#7fd4f2"); }
  if (!tileLake(gx, gy + 1)) { P(c, sx, sy + T - 3 * u, T, 3 * u, "#8fd8f5"); }
  if (!tileLake(gx - 1, gy)) P(c, sx, sy, 3 * u, T, "#a8e2fa");
  if (!tileLake(gx + 1, gy)) P(c, sx + T - 3 * u, sy, 3 * u, T, "#8fd8f5");
  if (!detail) return;
  const hsh = hash2(gx + 40, gy + 9);
  if (hsh > 0.55) {
    // olita de dos frames, como el agua de los RPG portátiles
    const ox = sx + (2 + Math.floor(hsh * 7) + frame * 2) * u;
    const oy = sy + (4 + Math.floor(hash2(gx, gy + 30) * 8)) * u;
    P(c, ox, oy, 5 * u, u, "rgba(210,240,255,0.85)");
    P(c, ox + u, oy + 2 * u, 3 * u, u, "rgba(210,240,255,0.5)");
  }
  if (hsh < 0.18) P(c, sx + 11 * u, sy + 12 * u, 3 * u, u, "rgba(20,80,140,0.45)");
}

function drawLakeLife(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number, o: SceneOpts) {
  const u = T / 16;
  // nenúfares pixelados
  for (const [lx, ly] of [[2.2, 1.6], [8.6, 2.4], [4.4, 6.8], [10, 7.4]] as const) {
    const cx = X(LAKE.x + lx), cy = Y(LAKE.y + ly);
    pxDisc(c, cx, cy, 6 * u, 4 * u, "#2f9e57");
    pxDisc(c, cx - u, cy - u, 4 * u, 2.6 * u, "#3cb868");
    P(c, cx + 2 * u, cy - 3 * u, 2 * u, 2 * u, "#ff9ec4");
    P(c, cx + 2.5 * u, cy - 2.5 * u, u, u, "#fff3b3");
  }
  // ajolotes nadando: sprite chiquito de píxeles, avanza en pasos
  const cols = ["#ffb3c9", "#ffffff", "#ffd9a0", "#c9b8ff"];
  for (let i = 0; i < 4; i++) {
    const ax = LAKE.x + 2 + ((i * 2.9 + Math.floor(o.t / 260) * 0.045) % (LAKE.w - 4));
    const ay = LAKE.y + 2 + (i * 1.9) % (LAKE.h - 4) + ((Math.floor(o.t / 500) + i) % 2) * 0.07;
    const cx = X(ax), cy = Y(ay);
    pxShadow(c, cx, cy + 4 * u, 7 * u, 2 * u, 0.18);
    pxDisc(c, cx, cy, 6.5 * u, 4 * u, cols[i] ?? "#ffb3c9");
    P(c, cx - 9 * u, cy - 3 * u, 3 * u, 2 * u, "#ff8fb3");
    P(c, cx - 10 * u, cy - u, 3 * u, 2 * u, "#ff8fb3");
    P(c, cx - 9 * u, cy + u, 3 * u, 2 * u, "#ff8fb3");
    P(c, cx + 3 * u, cy - 2 * u, 2 * u, 2 * u, "#263238");
    P(c, cx + 3.5 * u, cy - 1.5 * u, u, u, "#ffffff");
  }
}

function drawPapelPicado(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number, t: number) {
  const u = T / 16;
  const cols = ["#ff4d8d", "#ffd23f", "#3ecf6f", "#3fa7ff", "#b45cff", "#fb8500"];
  for (let row = 0; row < 3; row++) {
    const yy = 12.7 + row * 2.6;
    for (let i = 0; i < 9; i++) {
      const tt = i / 8, bx = 16.6 + tt * 9.4;
      const sag = Math.sin(tt * Math.PI) * 0.5;
      const sway = ((Math.floor(t / 360) + i + row) % 2) * u;
      const sx = X(bx), sy = Y(yy + sag) + sway;
      if (i > 0) P(c, X(bx - 1.1), Y(yy + Math.sin(((i - 1) / 8) * Math.PI) * 0.5), T * 1.1, Math.max(1, u * 0.7), "rgba(60,40,20,0.55)");
      const col = cols[(i + row * 2) % cols.length] ?? "#ff4d8d";
      P(c, sx, sy, 8 * u, 10 * u, col);
      P(c, sx, sy + 9 * u, 8 * u, u, shade(col, -36));
      // calado: circulito y esquinas recortadas con el color del fondo no;
      // se simula con píxeles claros en el centro
      P(c, sx + 3 * u, sy + 3 * u, 2 * u, 2 * u, "rgba(255,255,255,0.9)");
      P(c, sx + u, sy + 6 * u, u, u, "rgba(255,255,255,0.75)");
      P(c, sx + 6 * u, sy + 6 * u, u, u, "rgba(255,255,255,0.75)");
    }
  }
}

function drawFountain(c: Ctx2, T: number, fx: number, fy: number, t: number) {
  const u = T / 16;
  pxShadow(c, fx + 3 * u, fy + 9 * u, 19 * u, 6 * u, 0.22);
  pxDisc(c, fx, fy + 4 * u, 19 * u, 7.5 * u, "#8fa9bd");
  pxDisc(c, fx, fy + u, 19 * u, 7.5 * u, "#c3d4df");
  pxDisc(c, fx, fy, 16 * u, 5.8 * u, "#3595d6");
  pxDisc(c, fx - 4 * u, fy - 1.4 * u, 8 * u, 2.6 * u, "#5db9ec");
  const frame = Math.floor(t / 240) % 2;
  P(c, fx - 10 * u + frame * 2 * u, fy + 2 * u, 6 * u, u, "rgba(255,255,255,0.8)");
  P(c, fx + 5 * u - frame * 2 * u, fy + 4 * u, 5 * u, u, "rgba(255,255,255,0.6)");
  // columna y chorros en píxeles
  P(c, fx - 2 * u, fy - 13 * u, 4 * u, 13 * u, "#8fa9bd");
  P(c, fx - 2 * u, fy - 13 * u, u, 13 * u, "#c3d4df");
  pxDisc(c, fx, fy - 14 * u, 7 * u, 3 * u, "#c3d4df");
  pxDisc(c, fx, fy - 15 * u, 5.4 * u, 2.2 * u, "#5db9ec");
  for (let i = -2; i <= 2; i++) {
    const drop = (Math.floor(t / 160) + Math.abs(i)) % 3;
    P(c, fx + i * 5 * u - u, fy - (17 - drop) * u, 2 * u, 2 * u, "#dff4ff");
    P(c, fx + i * 7 * u - u, fy - (11 - drop) * u, 2 * u, 3 * u, "rgba(223,244,255,0.85)");
    P(c, fx + i * 8 * u - u, fy - (4 - drop) * u, 2 * u, 2 * u, "rgba(223,244,255,0.6)");
  }
  P(c, fx - u, fy - 19 * u, 2 * u, 3 * u, "#ffffff");
}

function drawTree(c: Ctx2, T: number, x: number, y: number, seed: number, o: SceneOpts) {
  const u = T / 16;
  pxShadow(c, x + 4 * u, y + 3 * u, 11 * u, 3.4 * u, 0.25);
  // tronco con raíz y luz lateral
  P(c, x - 2 * u, y - 9 * u, 4 * u, 11 * u, "#6d4525");
  P(c, x - 2 * u, y - 9 * u, u, 11 * u, "#8a5a3b");
  P(c, x - 4 * u, y + u, 3 * u, 2 * u, "#5a3a1e");
  P(c, x + u, y + u, 3 * u, 2 * u, "#5a3a1e");
  P(c, x - 6 * u, y - 13 * u, 5 * u, 3 * u, "#6d4525");
  P(c, x + u, y - 13 * u, 5 * u, 3 * u, "#6d4525");
  // copa: bloques redondeados de píxeles, sombra abajo y luz arriba-izquierda
  const sway = o.quality === "alta" ? (Math.floor(o.t / 700 + seed) % 2) * u : 0;
  const blobs: Array<[number, number, number, number, string]> = [
    [0, -20, 13, 11, "#256b2a"], [-8, -15, 9, 8, "#2e7d32"], [8, -15, 9, 8, "#256b2a"],
    [-5, -24, 9, 8, "#2e7d32"], [5, -24, 9, 8, "#359544"], [0, -17, 10, 9, "#3f9e44"],
    [-4, -21, 6, 5, "#57b84f"], [3, -18, 5, 4, "#57b84f"],
  ];
  for (const [ox, oy, rx, ry, col] of blobs) pxDisc(c, x + ox * u + sway, y + oy * u, rx * u, ry * u, col);
  // racimos cuadrados encima: la copa se lee como píxeles, no como nube
  const clusters: Array<[number, number, string]> = [
    [-9, -24, "#359544"], [-3, -27, "#3f9e44"], [4, -26, "#57b84f"], [9, -21, "#359544"],
    [-11, -18, "#2e7d32"], [-5, -19, "#57b84f"], [2, -21, "#3f9e44"], [8, -16, "#2e7d32"],
    [-7, -13, "#256b2a"], [0, -14, "#359544"], [6, -12, "#256b2a"],
  ];
  for (const [ox, oy, col] of clusters) P(c, x + ox * u + sway, y + oy * u, 4 * u, 3 * u, col);
  P(c, x - 8 * u + sway, y - 27 * u, 5 * u, 2 * u, "rgba(255,255,255,0.28)");
  P(c, x + 2 * u + sway, y - 22 * u, 4 * u, 2 * u, "rgba(255,255,255,0.2)");
  if (hash2(seed, 7) > 0.45) {
    for (let i = 0; i < 6; i++) {
      const a = hash2(seed + i, 3) * Math.PI * 2, rr2 = (5 + hash2(seed, i) * 8) * u;
      P(c, x + Math.cos(a) * rr2 + sway, y - 19 * u + Math.sin(a) * rr2 * 0.8, 2 * u, 2 * u, i % 2 ? "#ff8fb3" : "#ffd23f");
    }
  }
}

function drawLamp(c: Ctx2, T: number, x: number, y: number, night: boolean) {
  const u = T / 16;
  pxShadow(c, x + 2 * u, y + 2 * u, 4 * u, 1.6 * u, 0.25);
  P(c, x - 2.5 * u, y - 2 * u, 5 * u, 3 * u, "#26313d");
  P(c, x - u, y - 17 * u, 2 * u, 16 * u, "#26313d");
  P(c, x - u, y - 17 * u, u, 16 * u, "#46586a");
  P(c, x - 2 * u, y - 10 * u, 4 * u, u, "#26313d");
  // farolito de jaula
  const ly = y - 17 * u;
  P(c, x - 3 * u, ly - 6 * u, 6 * u, 6 * u, night ? "#ffe08a" : "#d7e6ee");
  P(c, x - 3 * u, ly - 6 * u, 6 * u, u, "#26313d");
  P(c, x - 3 * u, ly - u, 6 * u, u, "#26313d");
  P(c, x - 3 * u, ly - 6 * u, u, 6 * u, "#26313d");
  P(c, x + 2 * u, ly - 6 * u, u, 6 * u, "#26313d");
  P(c, x - 0.5 * u, ly - 6 * u, u, 6 * u, "#26313d");
  if (night) P(c, x - u, ly - 4 * u, 2 * u, 3 * u, "#fff3b3");
  // tejadito escalonado
  P(c, x - 4 * u, ly - 7 * u, 8 * u, u, "#26313d");
  P(c, x - 3 * u, ly - 8 * u, 6 * u, u, "#26313d");
  P(c, x - u, ly - 10 * u, 2 * u, 2 * u, "#26313d");
}

function drawHedge(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number, hd: { x: number; y: number; w: number; h: number }) {
  const u = T / 16, x = X(hd.x), y = Y(hd.y), w = hd.w * T, h = hd.h * T;
  pxShadow(c, x + w / 2 + 2 * u, y + h, w / 2, 2.4 * u, 0.18);
  P(c, x, y + 2 * u, w, h - 2 * u, "#2e7d32");
  const bumps = Math.max(2, Math.round(hd.w * 2));
  for (let i = 0; i < bumps; i++) {
    const bx = x + (w / bumps) * (i + 0.5);
    pxDisc(c, bx, y + h * 0.42, w / bumps * 0.62, h * 0.52, i % 2 ? "#359544" : "#3f9e44");
    P(c, bx - 3 * u, y + h * 0.16, 4 * u, 2 * u, "#57b84f");
    if (i % 3 === 0) P(c, bx + u, y + h * 0.4, 2 * u, 2 * u, "#ff8fb3");
  }
  P(c, x, y + h - 2 * u, w, 2 * u, "#256b2a");
}

function drawBench(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number, bn: { x: number; y: number; w: number; h: number }) {
  const u = T / 16, x = X(bn.x), y = Y(bn.y), w = bn.w * T;
  pxShadow(c, x + w / 2 + 2 * u, y + 9 * u, w / 2, 2.4 * u, 0.18);
  P(c, x + 2 * u, y + 6 * u, 2 * u, 4 * u, "#37474f");
  P(c, x + w - 4 * u, y + 6 * u, 2 * u, 4 * u, "#37474f");
  P(c, x, y, w, 3 * u, "#c98d52");
  P(c, x, y, w, u, "#e0aa6e");
  P(c, x, y + 4 * u, w, 3 * u, "#a9713f");
  P(c, x, y + 4 * u, w, u, "#c98d52");
  for (let i = 1; i < 4; i++) P(c, x + (w / 4) * i, y, u, 7 * u, "rgba(90,58,30,0.5)");
}

function drawTownSign(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number) {
  const u = T / 16, x = X(15.6), y = Y(24.6), w = 4.2 * T, h = 0.95 * T;
  pxShadow(c, x + w / 2 + 2 * u, y + h + 6 * u, w / 2, 3 * u, 0.2);
  P(c, x + w * 0.12, y + h * 0.7, 3 * u, 9 * u, "#5a3a1e");
  P(c, x + w * 0.84, y + h * 0.7, 3 * u, 9 * u, "#5a3a1e");
  P(c, x, y, w, h, "#8a5a3b");
  P(c, x, y, w, 2 * u, "#a9713f");
  P(c, x, y + h - 2 * u, w, 2 * u, "#6d4525");
  P(c, x + 2 * u, y + 2 * u, w - 4 * u, h - 4 * u, "#fff6e0");
  c.fillStyle = "#263238";
  c.font = `bold ${Math.round(T * 0.34)}px Trebuchet MS, sans-serif`;
  c.textAlign = "center";
  c.fillText("Pueblo Xochimilquito", x + w / 2, y + h * 0.66);
}

function drawFence(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number) {
  const u = T / 16, y = Y(28.6);
  P(c, X(3), y + 3 * u, 13 * T, 2 * u, "#d9d2be");
  P(c, X(3), y + 6 * u, 13 * T, 2 * u, "#d9d2be");
  for (let fx = 3; fx <= 16; fx += 0.55) {
    const sx = X(fx);
    P(c, sx - 1.5 * u, y, 3 * u, 9 * u, "#f4efe2");
    P(c, sx - 0.5 * u, y - 2 * u, u, 2 * u, "#f4efe2");
    P(c, sx + 0.5 * u, y, u, 9 * u, "#cfc6ac");
  }
}

// ---------- Edificios: techo de tejas + fachada, como en Pokémon ----------
function drawBuilding(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number, b: Building, night: boolean, o: SceneOpts) {
  const u = T / 16;
  const x = X(b.x), y = Y(b.y), w = b.w * T, h = b.h * T;
  const roofTop = y - T * 0.85;
  const eaveY = y + T * 1.55;
  const wallTop = eaveY;
  const baseY = y + h;

  pxShadow(c, x + w / 2 + 4 * u, baseY + 2 * u, w / 2 + 4 * u, 5 * u, 0.22);

  // fachada
  P(c, x, wallTop, w, baseY - wallTop, b.wall);
  // textura de pared: hileras suaves de píxeles
  if (o.quality !== "baja") {
    for (let ry = wallTop + 8 * u; ry < baseY - 8 * u; ry += 8 * u) {
      P(c, x + 2 * u, ry, w - 4 * u, u, "rgba(120,90,60,0.14)");
    }
  }
  // esquinas y franja de color
  P(c, x, wallTop, 4 * u, baseY - wallTop, b.trim);
  P(c, x + w - 4 * u, wallTop, 4 * u, baseY - wallTop, shade(b.trim, -22));
  P(c, x, wallTop, w, 4 * u, b.trim);
  P(c, x, wallTop + 4 * u, w, u, shade(b.trim, -30));
  // zócalo de piedra pixelado
  P(c, x, baseY - 8 * u, w, 8 * u, "#9aa5ad");
  P(c, x, baseY - 8 * u, w, u, "#c3ced6");
  for (let i = 0; i < b.w * 2; i++) P(c, x + (w / (b.w * 2)) * i, baseY - 8 * u, u, 8 * u, "rgba(60,70,80,0.5)");
  P(c, x, baseY - 4 * u, w, u, "rgba(60,70,80,0.45)");
  // contorno duro
  P(c, x, wallTop, u, baseY - wallTop, "rgba(58,42,32,0.65)");
  P(c, x + w - u, wallTop, u, baseY - wallTop, "rgba(58,42,32,0.65)");
  P(c, x, baseY - u, w, u, "rgba(58,42,32,0.65)");

  // techo a dos aguas escalonado con tejas
  const inset = T * 0.72;
  const rows = Math.max(6, Math.round((eaveY - roofTop) / (3 * u)));
  for (let i = 0; i < rows; i++) {
    const t0 = i / rows;
    const ry = roofTop + (eaveY - roofTop) * t0;
    const rh = (eaveY - roofTop) / rows + 1;
    const lx = x - 4 * u + (inset + 4 * u) * (1 - t0);
    const rx = x + w + 4 * u - (inset + 4 * u) * (1 - t0);
    P(c, lx, ry, rx - lx, rh, i % 2 ? shade(b.roof, -14) : b.roof);
    // tejas: arcos de píxeles por hilera
    if (o.quality !== "baja") {
      for (let tx = lx + 6 * u; tx < rx - 6 * u; tx += 8 * u) {
        P(c, tx, ry + rh - 2 * u, 5 * u, u, "rgba(0,0,0,0.22)");
        P(c, tx + u, ry + u, 3 * u, u, "rgba(255,255,255,0.16)");
      }
    }
  }
  // cumbrera
  P(c, x + inset - 2 * u, roofTop - 2 * u, w - inset * 2 + 4 * u, 4 * u, shade(b.roof, 34));
  P(c, x + inset - 2 * u, roofTop - 2 * u, w - inset * 2 + 4 * u, u, "rgba(255,255,255,0.4)");
  for (let tx = x + inset + 4 * u; tx < x + w - inset - 4 * u; tx += 8 * u) {
    P(c, tx, roofTop - 2 * u, u, 4 * u, "rgba(0,0,0,0.25)");
  }
  // alero y su sombra sobre la fachada
  P(c, x - 5 * u, eaveY - 2 * u, w + 10 * u, 3 * u, shade(b.roof, -42));
  P(c, x - 5 * u, eaveY - 2 * u, w + 10 * u, u, shade(b.roof, 18));
  P(c, x, eaveY + u, w, 3 * u, "rgba(0,0,0,0.18)");

  if (b.id === "casa") {
    // chimenea con humito pixelado
    const chx = x + w - T * 1.5, chy = roofTop + T * 0.28;
    P(c, chx, chy, 9 * u, 16 * u, "#b5654d");
    P(c, chx, chy, 9 * u, 3 * u, "#8a4a38");
    P(c, chx - u, chy - 2 * u, 11 * u, 3 * u, "#6d4525");
    const puff = Math.floor(o.t / 520) % 3;
    P(c, chx + 3 * u, chy - (6 + puff * 2) * u, 4 * u, 3 * u, "rgba(255,255,255,0.75)");
    P(c, chx + 6 * u, chy - (10 + puff * 2) * u, 5 * u, 3 * u, "rgba(255,255,255,0.5)");
  }

  // letrero de madera con el nombre (sin emoji: texto y marco de píxeles)
  const signW = Math.min(w - T * 1.1, T * 4.8), signX = x + w / 2 - signW / 2, signY = wallTop + 4 * u;
  P(c, signX + 2 * u, signY + 2 * u, signW, 12 * u, "rgba(0,0,0,0.25)");
  P(c, signX, signY, signW, 12 * u, "#7a4a26");
  P(c, signX + u, signY + u, signW - 2 * u, 10 * u, "#fff8e6");
  P(c, signX + u, signY + u, signW - 2 * u, u, b.trim);
  P(c, signX + u, signY + 10 * u, signW - 2 * u, u, b.trim);
  const short = b.name.replace(" de Deozz y Danthe", "").replace(" Municipal", "");
  c.fillStyle = "#263238";
  c.textAlign = "center";
  c.font = `bold ${Math.round(Math.min(T * 0.34, (signW / (short.length + 1.5)) * 1.75))}px Trebuchet MS, sans-serif`;
  c.fillText(short, x + w / 2, signY + 9 * u);

  const doorW = 20 * u, doorH = 30 * u;
  const dx = x + w / 2 - doorW / 2, dy = baseY - doorH;

  if (["centro", "oxxo", "seven", "aurrera", "metro", "arena-ciudad"].includes(b.id)) {
    // ventanal de cristal con marcos (centro, tiendas de la ciudad,
    // metro y arena) y emblema de ajolote donde es de duelos
    const gx = x + 9 * u, gy = wallTop + 22 * u, gw = w - 18 * u, gh = baseY - gy - 12 * u;
    P(c, gx, gy, gw, gh, night ? "#f7c65c" : "#5db9ec");
    P(c, gx, gy, gw, gh * 0.4, night ? "#ffe9a8" : "#a8e2fa");
    for (let i = 0; i <= 5; i++) P(c, gx + (gw / 5) * i - u, gy, 2 * u, gh, "#2b4a6b");
    P(c, gx, gy, gw, 2 * u, "#2b4a6b");
    P(c, gx, gy + gh - 2 * u, gw, 2 * u, "#2b4a6b");
    P(c, gx, gy + gh * 0.45, gw, 2 * u, "#2b4a6b");
    // brillo diagonal escalonado
    for (let i = 0; i < 5; i++) P(c, gx + gw * 0.14 + i * 4 * u, gy + gh - 6 * u - i * (gh / 6), 6 * u, 5 * u, "rgba(255,255,255,0.35)");
    if (b.id === "centro" || b.id === "arena-ciudad") drawAxoEmblem(c, x + w / 2, gy + gh * 0.24, u);
    if (b.id === "metro") {
      // la M del metro, grande y naranja, sobre el cristal
      pxDisc(c, x + w / 2, gy + gh * 0.26, 9 * u, 9 * u, "#fb8500");
      c.fillStyle = "#ffffff";
      c.font = `bold ${Math.round(T * 0.5)}px Trebuchet MS, sans-serif`;
      c.textAlign = "center";
      c.fillText("M", x + w / 2, gy + gh * 0.26 + T * 0.18);
    }
  } else if (b.id === "ajolotario") {
    // pecera gigante en la fachada con ajolotes pixelados
    const gx = x + 9 * u, gy = wallTop + 22 * u, gw = w - 18 * u, gh = baseY - gy - 12 * u;
    P(c, gx, gy, gw, gh, "#14719e");
    P(c, gx, gy, gw, gh * 0.45, "#39c2d7");
    P(c, gx, gy + gh - 6 * u, gw, 6 * u, "#e8d8a8");
    for (let i = 0; i < 7; i++) {
      const px2 = gx + gw * (0.07 + i * 0.14);
      P(c, px2, gy + gh - (12 + (i % 2) * 6) * u, 2 * u, (6 + (i % 2) * 6) * u, "#2f9e57");
      P(c, px2 + 2 * u, gy + gh - (10 + (i % 2) * 6) * u, 2 * u, (4 + (i % 2) * 6) * u, "#3cb868");
    }
    const cols = ["#ffb3c9", "#ffffff", "#ffd9a0"];
    for (let i = 0; i < 3; i++) {
      const ax = gx + gw * (0.24 + i * 0.27) + ((Math.floor(o.t / 420) + i) % 2) * 2 * u;
      const ay = gy + gh * (0.34 + (i % 2) * 0.28);
      pxDisc(c, ax, ay, 7 * u, 4.4 * u, cols[i] ?? "#ffb3c9");
      P(c, ax - 10 * u, ay - 3 * u, 3 * u, 2 * u, "#ff8fb3");
      P(c, ax - 11 * u, ay - u, 3 * u, 2 * u, "#ff8fb3");
      P(c, ax - 10 * u, ay + u, 3 * u, 2 * u, "#ff8fb3");
      P(c, ax + 3 * u, ay - 2 * u, 2 * u, 2 * u, "#263238");
    }
    P(c, gx, gy, gw, 3 * u, "#0d4a66");
    P(c, gx, gy + gh - 3 * u, gw, 3 * u, "#0d4a66");
    P(c, gx, gy, 3 * u, gh, "#0d4a66");
    P(c, gx + gw - 3 * u, gy, 3 * u, gh, "#0d4a66");
    for (let i = 0; i < 4; i++) P(c, gx + gw * 0.16 + i * 4 * u, gy + gh - 8 * u - i * (gh / 5), 5 * u, 4 * u, "rgba(255,255,255,0.3)");
  } else {
    // ventanas con contraventanas, cortina y jardinera
    const wins = Math.floor(b.w / 2);
    for (let i = 0; i < wins; i++) {
      const wx = x + (10 + i * 32) * u, wy = wallTop + 23 * u;
      if (Math.abs(wx + 7 * u - (x + w / 2)) < 19 * u) continue;
      if (wx + 20 * u > x + w - 6 * u) continue;
      P(c, wx - 5 * u, wy, 4 * u, 17 * u, b.trim);
      P(c, wx + 15 * u, wy, 4 * u, 17 * u, shade(b.trim, -22));
      for (let s = 0; s < 4; s++) {
        P(c, wx - 5 * u, wy + (3 + s * 4) * u, 4 * u, u, "rgba(0,0,0,0.25)");
        P(c, wx + 15 * u, wy + (3 + s * 4) * u, 4 * u, u, "rgba(0,0,0,0.25)");
      }
      P(c, wx, wy, 14 * u, 17 * u, night ? "#ffd76e" : "#aee3ff");
      P(c, wx, wy, 14 * u, 6 * u, night ? "#ffe9a8" : "#dff4ff");
      P(c, wx, wy, 14 * u, 2 * u, "#6d4c2f");
      P(c, wx, wy + 15 * u, 14 * u, 2 * u, "#6d4c2f");
      P(c, wx, wy, 2 * u, 17 * u, "#6d4c2f");
      P(c, wx + 12 * u, wy, 2 * u, 17 * u, "#6d4c2f");
      P(c, wx + 6 * u, wy, 2 * u, 17 * u, "#6d4c2f");
      P(c, wx, wy + 8 * u, 14 * u, u, "#6d4c2f");
      // jardinera con flores
      P(c, wx - 2 * u, wy + 17 * u, 18 * u, 4 * u, "#8a5a3b");
      P(c, wx - 2 * u, wy + 15 * u, 18 * u, 3 * u, "#37b24d");
      const fcols = ["#ff6b9d", "#ffd23f", "#ffffff", "#ff8fb3"];
      for (let f = 0; f < 4; f++) P(c, wx + (1 + f * 4) * u, wy + 14 * u, 2 * u, 2 * u, fcols[f] ?? "#ff6b9d");
    }
    if (b.id === "casa") {
      const cols = ["#ff4d8d", "#ffd23f", "#3ecf6f", "#3fa7ff"];
      for (let i = 0; i < 8; i++) {
        const bx = x + 10 * u + i * ((w - 20 * u) / 8);
        const by = wallTop + 20 * u + Math.round(Math.sin((i / 7) * Math.PI) * 2) * u;
        P(c, bx, by, 7 * u, 2 * u, cols[i % cols.length] ?? "#ff4d8d");
        P(c, bx + u, by + 2 * u, 5 * u, 2 * u, cols[i % cols.length] ?? "#ff4d8d");
        P(c, bx + 2 * u, by + 4 * u, 3 * u, 2 * u, cols[i % cols.length] ?? "#ff4d8d");
        P(c, bx + 3 * u, by + 6 * u, u, 2 * u, cols[i % cols.length] ?? "#ff4d8d");
      }
    }
  }

  // toldo a rayas sobre la puerta (tiendas del pueblo y de la ciudad)
  if (["tienda", "mercado", "oxxo", "seven", "3b", "aurrera", "tacos", "maquinitas"].includes(b.id)) {
    const aw = doorW + 26 * u, ax = x + w / 2 - aw / 2, ay = dy - 8 * u;
    for (let i = 0; i < 7; i++) {
      const sx = ax + (aw / 7) * i;
      P(c, sx, ay, aw / 7, 7 * u, i % 2 ? "#ffffff" : b.trim);
      P(c, sx + u, ay + 7 * u, aw / 7 - 2 * u, 3 * u, i % 2 ? "#f0e6d2" : shade(b.trim, -26));
    }
    P(c, ax, ay, aw, u, "rgba(0,0,0,0.3)");
    P(c, ax + 2 * u, ay + 10 * u, aw - 4 * u, 2 * u, "rgba(0,0,0,0.18)");
  }
  if (b.id === "tienda") {
    // sobre gigante pixelado junto a la puerta
    const px2 = dx + doorW + 8 * u, py2 = dy + 8 * u;
    P(c, px2, py2, 13 * u, 18 * u, "#e63946");
    P(c, px2 + u, py2 + u, 11 * u, 16 * u, "#ff8fb3");
    P(c, px2 + u, py2 + u, 11 * u, 4 * u, "#ffd23f");
    drawAxoEmblem(c, px2 + 6.5 * u, py2 + 11 * u, u * 0.62);
  }
  if (b.id === "mercado") {
    // cajones de fruta pixelados
    for (const sgn of [-1, 1]) {
      const bx = x + w / 2 + sgn * (doorW / 2 + 16 * u) - 8 * u, by = baseY - 13 * u;
      P(c, bx, by, 16 * u, 11 * u, "#a9713f");
      P(c, bx, by + 4 * u, 16 * u, u, "#7a4a26");
      P(c, bx, by + 8 * u, 16 * u, u, "#7a4a26");
      const fcols = sgn < 0 ? ["#ff6b35", "#ffd23f", "#e63946"] : ["#3ecf6f", "#ff8fb3", "#b45cff"];
      for (let i = 0; i < 3; i++) pxDisc(c, bx + (3.5 + i * 4.5) * u, by - u, 2.6 * u, 2.6 * u, fcols[i] ?? "#ff6b35");
    }
  }

  // puerta de madera con ventanita, perillas y escalón
  P(c, dx - 2 * u, dy - 2 * u, doorW + 4 * u, doorH + 2 * u, "#4a2f1d");
  P(c, dx, dy, doorW, doorH, "#6d4525");
  P(c, dx + 2 * u, dy + 2 * u, doorW / 2 - 3 * u, doorH - 4 * u, "#845631");
  P(c, dx + doorW / 2 + u, dy + 2 * u, doorW / 2 - 3 * u, doorH - 4 * u, "#7a4c2a");
  P(c, dx + 4 * u, dy + 3 * u, doorW - 8 * u, 9 * u, night ? "#ffe9a8" : "#bfe9ff");
  P(c, dx + 4 * u, dy + 3 * u, doorW - 8 * u, 2 * u, "#4a2f1d");
  P(c, dx + 4 * u, dy + 10 * u, doorW - 8 * u, 2 * u, "#4a2f1d");
  P(c, dx + doorW / 2 - u, dy + 3 * u, 2 * u, 9 * u, "#4a2f1d");
  P(c, dx + doorW / 2 - 4 * u, dy + 18 * u, 2.4 * u, 2.4 * u, "#ffd23f");
  P(c, dx + doorW / 2 + 1.6 * u, dy + 18 * u, 2.4 * u, 2.4 * u, "#ffd23f");
  P(c, dx - 4 * u, baseY - 2 * u, doorW + 8 * u, 3 * u, "#b9c4cc");
  // tapete de entrada
  P(c, dx - 3 * u, baseY + u, doorW + 6 * u, 5 * u, "#e63946");
  P(c, dx - 3 * u, baseY + u, doorW + 6 * u, u, "#ff8fb3");
  c.fillStyle = "#ffffff";
  c.font = `bold ${Math.round(T * 0.2)}px Trebuchet MS, sans-serif`;
  c.textAlign = "center";
  c.fillText("ENTRA ▼", x + w / 2, baseY + 5 * u);

  if (b.id === "tienda" && o.giftPending) {
    // regalo pixelado flotando sobre el techo: aquí eliges tu inicial
    const bobY = (Math.floor(o.t / 320) % 2) * 2 * u;
    const gx = x + w / 2, gy = roofTop - 16 * u + bobY;
    P(c, gx - 7 * u, gy, 14 * u, 11 * u, "#e63946");
    P(c, gx - 8 * u, gy - 3 * u, 16 * u, 4 * u, "#c22e42");
    P(c, gx - 1.5 * u, gy - 3 * u, 3 * u, 14 * u, "#ffd23f");
    P(c, gx - 6 * u, gy - 7 * u, 5 * u, 4 * u, "#ffd23f");
    P(c, gx + u, gy - 7 * u, 5 * u, 4 * u, "#ffd23f");
  }
}

// Emblema de ajolote en píxeles (centro de duelos, sobres).
function drawAxoEmblem(c: Ctx2, cx: number, cy: number, u: number) {
  pxDisc(c, cx, cy, 8 * u, 8 * u, "#ffc93c");
  pxDisc(c, cx, cy, 6.6 * u, 6.6 * u, "#fff6e0");
  pxDisc(c, cx, cy + u, 4.6 * u, 3.8 * u, "#ffb3c9");
  for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) {
    P(c, cx + sgn * 5 * u - u, cy - (3 - i * 2.4) * u, 2 * u, 1.6 * u, "#ff8fb3");
  }
  P(c, cx - 2.6 * u, cy - u, 1.8 * u, 2.4 * u, "#263238");
  P(c, cx + 0.8 * u, cy - u, 1.8 * u, 2.4 * u, "#263238");
  P(c, cx - 3.4 * u, cy + 2 * u, 2 * u, 1.4 * u, "#ff82a0");
  P(c, cx + 1.4 * u, cy + 2 * u, 2 * u, 1.4 * u, "#ff82a0");
}

// ---------- Interiores: piso de tiles, pared con papel tapiz ----------
// Igual que el pueblo: piso, pared y muebles fijos se pre-renderizan;
// solo el reloj y los muebles con agua/ajolotes se animan por frame.
let INTERIOR_CACHE: { key: string; cv: HTMLCanvasElement } | null = null;
function drawInterior(c: Ctx2, W: number, H: number, T: number, X: (n: number) => number, Y: (n: number) => number, inter: Interior, o: SceneOpts) {
  // Piso, pared y ventanas pre-renderizados (a mitad de resolución si la
  // casilla es grande, copiados x2 entero). Los muebles ya NO van aquí:
  // se dibujan como entidades con profundidad en drawScene, para que
  // tapen a quien atiende detrás de ellos.
  const u = T / 16;
  const cacheT = T > 48 ? T / 2 : T;
  const cu = cacheT / 16;
  const night = phaseOf(o.clock) === "noche";
  const key = `${inter.id}|${T}|${o.quality}|${night ? 1 : 0}`;
  if (!INTERIOR_CACHE || INTERIOR_CACHE.key !== key) {
    const cv = document.createElement("canvas");
    cv.width = Math.ceil(inter.w * cacheT + 12 * cu);
    cv.height = Math.ceil((inter.h + 1.2) * cacheT);
    const gctx = cv.getContext("2d");
    if (gctx) {
      gctx.imageSmoothingEnabled = false;
      gctx.translate(6 * cu, cacheT * 1.05);
      drawInteriorLayer(gctx, cv.width, cv.height, cacheT, (n) => n * cacheT, (n) => n * cacheT, inter, o, "static");
    }
    INTERIOR_CACHE = { key, cv };
  }
  const k = T / cacheT;
  blitVisible(c, INTERIOR_CACHE.cv, Math.round(X(0) - 6 * u), Math.round(Y(0) - T * 1.05),
    Math.round(INTERIOR_CACHE.cv.width * k), Math.round(INTERIOR_CACHE.cv.height * k), W, H);
  drawInteriorLayer(c, W, H, T, X, Y, inter, o, "dynamic");
}

function drawInteriorLayer(c: Ctx2, W: number, H: number, T: number, X: (n: number) => number, Y: (n: number) => number, inter: Interior, o: SceneOpts, layer: "all" | "static" | "dynamic") {
  const u = T / 16;
  const gx0 = Math.max(0, Math.floor(-X(0) / T) - 1), gy0 = Math.max(0, Math.floor(-Y(0) / T) - 1);
  const gx1 = Math.min(inter.w - 1, gx0 + Math.ceil(W / T) + 2), gy1 = Math.min(inter.h - 1, gy0 + Math.ceil(H / T) + 2);
  const wood = inter.id === "casa" || inter.id === "mercado" || inter.id === "tacos";
  if (layer !== "dynamic") for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
    const sx = X(gx), sy = Y(gy);
    if (wood) {
      // duela de madera: tablones con veta pixelada
      P(c, sx, sy, T, T, (gx + gy) % 2 ? inter.floor : inter.floor2);
      P(c, sx, sy + T - u, T, u, "rgba(120,80,40,0.4)");
      P(c, sx + ((gx * 7 + gy * 3) % 12) * u, sy + 5 * u, 4 * u, u, "rgba(120,80,40,0.3)");
      P(c, sx, sy, u, T, "rgba(120,80,40,0.25)");
    } else {
      P(c, sx, sy, T, T, (gx + gy) % 2 ? inter.floor : inter.floor2);
      P(c, sx, sy, T, u, "rgba(255,255,255,0.35)");
      P(c, sx, sy + T - u, T, u, "rgba(90,70,50,0.3)");
      P(c, sx + T - u, sy, u, T, "rgba(90,70,50,0.2)");
      if (o.quality !== "baja" && hash2(gx, gy) > 0.7) P(c, sx + 7 * u, sy + 7 * u, 2 * u, 2 * u, "rgba(90,70,50,0.18)");
    }
  }
  // pared superior: papel tapiz con patrón, friso y zócalo
  const wallY = Y(0) - T * 1.05, wallH = T * 1.3;
  if (layer !== "dynamic") {
  P(c, X(0), wallY, inter.w * T, wallH, inter.wall);
  if (o.quality !== "baja") {
    for (let wx = X(0) + 4 * u; wx < X(inter.w) - 4 * u; wx += 16 * u) {
      P(c, wx, wallY + 5 * u, 2 * u, 2 * u, "rgba(120,90,60,0.22)");
      P(c, wx + 8 * u, wallY + 11 * u, 2 * u, 2 * u, "rgba(120,90,60,0.18)");
    }
  }
  P(c, X(0), wallY, inter.w * T, 3 * u, shade(inter.wall, -30));
  P(c, X(0), wallY + wallH - 6 * u, inter.w * T, 6 * u, shade(inter.wall, -36));
  P(c, X(0), wallY + wallH - 6 * u, inter.w * T, u, "rgba(255,255,255,0.4)");
  P(c, X(0), wallY + wallH, inter.w * T, 2 * u, "rgba(0,0,0,0.2)");
  }
  // reloj de pared pixelado (se mueve: capa dinámica)
  if (layer !== "static") {
  const clockX = X(inter.w / 2), clockY = wallY + T * 0.52;
  pxDisc(c, clockX, clockY, 6 * u, 6 * u, "#7a4a26");
  pxDisc(c, clockX, clockY, 5 * u, 5 * u, "#fffdf5");
  const ang = ((o.clock % 720) / 720) * Math.PI * 2 - Math.PI / 2;
  P(c, clockX - 0.5 * u, clockY - 0.5 * u, u, u, "#263238");
  P(c, clockX + Math.cos(ang) * 3.4 * u - 0.5 * u, clockY + Math.sin(ang) * 3.4 * u - 0.5 * u, u, u, "#263238");
  P(c, clockX + Math.cos(ang + 2.4) * 2.2 * u - 0.5 * u, clockY + Math.sin(ang + 2.4) * 2.2 * u - 0.5 * u, u, u, "#e63946");
  }
  // ventanas con cortinas de píxeles
  const night = phaseOf(o.clock) === "noche";
  if (layer !== "dynamic") for (let i = 0; i < 4; i++) {
    const wx = X(2 + i * (inter.w - 4) / 3) - 8 * u, wy = wallY + 4 * u;
    P(c, wx, wy, 16 * u, 13 * u, night ? "#1b2340" : "#aee3ff");
    P(c, wx, wy, 16 * u, 5 * u, night ? "#232c52" : "#dff4ff");
    if (night) {
      P(c, wx + 10 * u, wy + 2 * u, 3 * u, 3 * u, "#ffe9a8");
      P(c, wx + 3 * u, wy + 3 * u, u, u, "#ffffff");
      P(c, wx + 6 * u, wy + 7 * u, u, u, "#ffffff");
    } else {
      P(c, wx + 2 * u, wy + 2 * u, 5 * u, 2 * u, "#ffffff");
      P(c, wx + 9 * u, wy + 4 * u, 4 * u, 2 * u, "#ffffff");
    }
    P(c, wx, wy, 16 * u, 2 * u, "#8a5a3b");
    P(c, wx, wy + 11 * u, 16 * u, 2 * u, "#8a5a3b");
    P(c, wx, wy, 2 * u, 13 * u, "#8a5a3b");
    P(c, wx + 14 * u, wy, 2 * u, 13 * u, "#8a5a3b");
    P(c, wx + 7 * u, wy, 2 * u, 13 * u, "#8a5a3b");
    // cortinas
    P(c, wx - 2 * u, wy - u, 5 * u, 15 * u, "#e63946");
    P(c, wx + 13 * u, wy - u, 5 * u, 15 * u, "#c22e42");
    P(c, wx - 2 * u, wy - u, 5 * u, 2 * u, "#ff8fb3");
    P(c, wx + 13 * u, wy - u, 5 * u, 2 * u, "#ff8fb3");
  }
  // paredes laterales
  if (layer !== "dynamic") {
  P(c, X(0) - 6 * u, wallY, 6 * u, (inter.h + 1.05) * T, shade(inter.wall, -44));
  P(c, X(inter.w), wallY, 6 * u, (inter.h + 1.05) * T, shade(inter.wall, -44));
  P(c, X(0) - 6 * u, wallY, u, (inter.h + 1.05) * T, "rgba(255,255,255,0.3)");
  P(c, X(inter.w) + 5 * u, wallY, u, (inter.h + 1.05) * T, "rgba(0,0,0,0.3)");
  }
  // Los muebles se dibujan en drawScene como entidades con profundidad.
  if (layer === "dynamic") return;
  // tapete de salida
  const ex = X(inter.w / 2), ey = Y(inter.h - 0.55);
  P(c, ex - 14 * u, ey, 28 * u, 9 * u, "#7a4a26");
  P(c, ex - 14 * u, ey, 28 * u, 2 * u, "#a9713f");
  P(c, ex - 12 * u, ey + 2 * u, 24 * u, 5 * u, "#e63946");
  c.fillStyle = "#ffffff";
  c.font = `bold ${Math.round(T * 0.26)}px Trebuchet MS, sans-serif`;
  c.textAlign = "center";
  c.fillText("SALIR ▼", ex, ey + 6.4 * u);
}

// Cada mueble se pre-renderiza una vez como sprite (los animados, un
// sprite por frame de su animación de 2 poses) y luego solo se copia en
// su sitio con profundidad. Así ordenar muebles y personas por borde
// inferior no cuesta repintar cientos de rectángulos por frame.
const FURNITURE_CACHE = new Map<string, HTMLCanvasElement>();
function drawFurnitureCached(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number, f: Furniture, t: number) {
  const u = T / 16;
  const frame = f.kind === "tank" || f.kind === "tank2" ? Math.floor(t / 460) % 2
    : f.kind === "fountain" || f.kind === "pond" ? Math.floor(t / 360) % 2 : 0;
  const key = `${f.kind}|${f.w}x${f.h}|${T}|${f.label ?? ""}|${frame}`;
  let cv = FURNITURE_CACHE.get(key);
  if (!cv) {
    if (FURNITURE_CACHE.size > 90) FURNITURE_CACHE.clear();
    const padL = Math.ceil(4 * u), padT = Math.ceil(22 * u); // el toldo del puesto sube 20u
    cv = document.createElement("canvas");
    cv.width = Math.ceil(f.w * T) + padL * 2;
    cv.height = Math.ceil(f.h * T) + padT + Math.ceil(11 * u);
    const gctx = cv.getContext("2d");
    if (gctx) {
      gctx.imageSmoothingEnabled = false;
      drawFurniture(gctx, T, (n) => (n - f.x) * T + padL, (n) => (n - f.y) * T + padT, f, t);
    }
    FURNITURE_CACHE.set(key, cv);
  }
  c.imageSmoothingEnabled = false;
  c.drawImage(cv, X(f.x) - Math.ceil(4 * u), Y(f.y) - Math.ceil(22 * u));
}

function drawFurniture(c: Ctx2, T: number, X: (n: number) => number, Y: (n: number) => number, f: Furniture, t: number) {
  const u = T / 16;
  const x = X(f.x), y = Y(f.y), w = f.w * T, h = f.h * T;
  const box = (col: string) => {
    pxShadow(c, x + w / 2 + 2 * u, y + h, w / 2, 2.6 * u, 0.18);
    P(c, x, y, w, h, col);
    P(c, x, y, w, 2 * u, "rgba(255,255,255,0.3)");
    P(c, x, y + h - 2 * u, w, 2 * u, "rgba(0,0,0,0.22)");
    P(c, x, y, u, h, "rgba(58,42,32,0.5)");
    P(c, x + w - u, y, u, h, "rgba(58,42,32,0.5)");
  };
  c.textAlign = "center";
  switch (f.kind) {
    case "rug": {
      P(c, x, y, w, h, "#c22e42");
      P(c, x + 3 * u, y + 3 * u, w - 6 * u, h - 6 * u, "#e63946");
      P(c, x + 6 * u, y + 6 * u, w - 12 * u, h - 12 * u, "#ffd23f");
      P(c, x + 9 * u, y + 9 * u, w - 18 * u, h - 18 * u, "#e63946");
      for (let i = 0; i < Math.floor(f.w * 2); i++) P(c, x + (4 + i * 8) * u, y + h / 2 - u, 2 * u, 2 * u, "#fff6e0");
      break;
    }
    case "bed": case "bed2": {
      const blanket = f.kind === "bed" ? "#2b9fd8" : "#e63946";
      box("#8a5a3b");
      P(c, x + 2 * u, y + 2 * u, w - 4 * u, h - 4 * u, "#fffdf5");
      P(c, x + 4 * u, y + 4 * u, w - 8 * u, 9 * u, "#ffffff");
      P(c, x + 4 * u, y + 4 * u, w - 8 * u, 2 * u, "#dfe9f2");
      P(c, x + 2 * u, y + h * 0.42, w - 4 * u, h * 0.54, blanket);
      P(c, x + 2 * u, y + h * 0.42, w - 4 * u, 3 * u, shade(blanket, 36));
      for (let i = 0; i < 3; i++) P(c, x + (6 + i * 12) * u, y + h * 0.62, 3 * u, 3 * u, "rgba(255,255,255,0.55)");
      P(c, x, y - 4 * u, w, 5 * u, "#6d4525");
      P(c, x, y - 4 * u, w, u, "#8a5a3b");
      break;
    }
    case "sofa": {
      box("#6a4fb0");
      P(c, x, y, w, 7 * u, "#7c5cbf");
      P(c, x, y, 6 * u, h, "#7c5cbf");
      P(c, x + w - 6 * u, y, 6 * u, h, "#5f439e");
      P(c, x + 8 * u, y + 8 * u, w / 2 - 10 * u, h - 11 * u, "#8a6fd0");
      P(c, x + w / 2 + 2 * u, y + 8 * u, w / 2 - 10 * u, h - 11 * u, "#7c5cbf");
      P(c, x + w * 0.3, y + 9 * u, 7 * u, 6 * u, "#ffd23f");
      break;
    }
    case "table": {
      box("#a9713f");
      P(c, x + 3 * u, y + 3 * u, w - 6 * u, h - 6 * u, "#c98d52");
      // cartas sobre la mesa
      P(c, x + w * 0.3, y + h * 0.3, 7 * u, 10 * u, "#ffffff");
      P(c, x + w * 0.3 + u, y + h * 0.3 + u, 5 * u, 3 * u, "#e63946");
      P(c, x + w * 0.58, y + h * 0.42, 7 * u, 10 * u, "#ffffff");
      P(c, x + w * 0.58 + u, y + h * 0.42 + u, 5 * u, 3 * u, "#2b6cff");
      break;
    }
    case "desk": {
      box("#8a5a3b");
      P(c, x + 4 * u, y + 3 * u, 14 * u, 10 * u, "#263238");
      P(c, x + 5 * u, y + 4 * u, 12 * u, 8 * u, "#7ee0ff");
      P(c, x + 6 * u, y + 5 * u, 6 * u, u, "#ffffff");
      P(c, x + 6 * u, y + 7 * u, 8 * u, u, "#2b6cff");
      const bookCols = ["#e63946", "#3fa7ff", "#3ecf6f"];
      bookCols.forEach((col, i) => P(c, x + w - (16 - i * 4) * u, y + 4 * u, 3 * u, 10 * u, col));
      break;
    }
    case "shelf": {
      box("#7a4a26");
      const cols = ["#e63946", "#3fa7ff", "#3ecf6f", "#ffd23f", "#b45cff", "#fb8500"];
      const rowsN = Math.max(2, Math.round(f.h / 1.1));
      for (let r = 0; r < rowsN; r++) {
        const ry = y + 3 * u + r * ((h - 6 * u) / rowsN);
        P(c, x + 2 * u, ry + (h - 6 * u) / rowsN - 2 * u, w - 4 * u, 2 * u, "#5a3a1e");
        const books = Math.max(3, Math.floor(f.w * 2.4));
        for (let i = 0; i < books; i++) {
          const bw = (w - 8 * u) / books;
          P(c, x + 4 * u + i * bw, ry + 2 * u, bw - u, (h - 6 * u) / rowsN - 5 * u, cols[(i + r * 2) % cols.length] ?? "#e63946");
        }
      }
      break;
    }
    case "tv": {
      box("#263238");
      P(c, x + 3 * u, y + 3 * u, w - 6 * u, h - 6 * u, "#7ee0ff");
      P(c, x + 3 * u, y + h * 0.55, w - 6 * u, h * 0.4, "#57b84f");
      pxDisc(c, x + w * 0.72, y + h * 0.3, 4 * u, 4 * u, "#ffd23f");
      drawAxoEmblem(c, x + w * 0.38, y + h * 0.52, u * 0.8);
      break;
    }
    case "plant": {
      pxShadow(c, x + w / 2, y + h, w * 0.34, 2 * u, 0.2);
      P(c, x + w * 0.3, y + h * 0.58, w * 0.4, h * 0.4, "#c96f3b");
      P(c, x + w * 0.3, y + h * 0.58, w * 0.4, 3 * u, "#a8542f");
      pxDisc(c, x + w / 2, y + h * 0.34, w * 0.36, h * 0.34, "#2e7d32");
      pxDisc(c, x + w * 0.38, y + h * 0.26, w * 0.22, h * 0.22, "#3f9e44");
      pxDisc(c, x + w * 0.62, y + h * 0.3, w * 0.2, h * 0.2, "#359544");
      P(c, x + w * 0.4, y + h * 0.2, 2 * u, 2 * u, "#ff8fb3");
      break;
    }
    case "counter": {
      box("#a9713f");
      P(c, x, y, w, 7 * u, "#d9a05b");
      P(c, x, y, w, 2 * u, "#f0c98a");
      for (let i = 1; i < Math.floor(f.w); i++) P(c, x + i * T, y + 9 * u, u, h - 11 * u, "rgba(90,58,30,0.5)");
      // campanita y sobres en el mostrador
      pxDisc(c, x + w / 2, y + 4 * u, 3.4 * u, 2.6 * u, "#ffd23f");
      P(c, x + w / 2 - 4 * u, y + 6 * u, 8 * u, u, "#8a6100");
      P(c, x + w * 0.18, y + u, 6 * u, 5 * u, "#e63946");
      P(c, x + w * 0.8, y + u, 6 * u, 5 * u, "#2b6cff");
      break;
    }
    case "packs": {
      box("#fff3d6");
      const cols = ["#e63946", "#3fa7ff", "#b45cff"];
      for (let i = 0; i < 3; i++) {
        const px2 = x + w * (0.14 + i * 0.3), py2 = y + h * 0.16;
        P(c, px2, py2, 11 * u, h * 0.68, cols[i] ?? "#e63946");
        P(c, px2 + u, py2 + u, 9 * u, 4 * u, "#ffd23f");
        drawAxoEmblem(c, px2 + 5.5 * u, py2 + h * 0.42, u * 0.55);
      }
      break;
    }
    case "poster": {
      box("#fffdf5");
      P(c, x + 3 * u, y + 3 * u, w - 6 * u, h - 6 * u, "#ffe3ee");
      drawAxoEmblem(c, x + w / 2, y + h * 0.42, u * 1.1);
      P(c, x + 5 * u, y + h - 8 * u, w - 10 * u, 2 * u, "#e63946");
      P(c, x + 8 * u, y + h - 5 * u, w - 16 * u, 2 * u, "#2b6cff");
      break;
    }
    case "arena": {
      P(c, x, y, w, h, "#2b6cff");
      P(c, x + 4 * u, y + 4 * u, w - 8 * u, h - 8 * u, "#3fa7ff");
      P(c, x + 4 * u, y + 4 * u, w - 8 * u, 2 * u, "#ffffff");
      P(c, x + 4 * u, y + h - 6 * u, w - 8 * u, 2 * u, "#ffffff");
      P(c, x + 4 * u, y + 4 * u, 2 * u, h - 8 * u, "#ffffff");
      P(c, x + w - 6 * u, y + 4 * u, 2 * u, h - 8 * u, "#ffffff");
      pxRing(c, x + w / 2, y + h / 2, h * 0.3, h * 0.3, "#ffffff", 2 * u);
      pxDisc(c, x + w / 2, y + h / 2, 3 * u, 3 * u, "#ffd23f");
      c.fillStyle = "#ffffff";
      c.font = `bold ${Math.round(T * 0.4)}px Trebuchet MS, sans-serif`;
      c.fillText("ARENA", x + w / 2, y + 13 * u);
      break;
    }
    case "trophy": {
      box("#5f421a");
      P(c, x + 3 * u, y + 3 * u, w - 6 * u, h - 6 * u, "#dff4ff");
      for (let i = 0; i < 3; i++) {
        const tx = x + w * (0.24 + i * 0.26), ty = y + h * 0.3;
        P(c, tx - 4 * u, ty, 8 * u, 7 * u, "#ffd23f");
        P(c, tx - 6 * u, ty + u, 2 * u, 4 * u, "#ffb020");
        P(c, tx + 4 * u, ty + u, 2 * u, 4 * u, "#ffb020");
        P(c, tx - u, ty + 7 * u, 2 * u, 4 * u, "#b8860b");
        P(c, tx - 4 * u, ty + 11 * u, 8 * u, 2 * u, "#8a5a3b");
      }
      break;
    }
    case "stall": case "stall2": case "stall3": {
      const awn = f.kind === "stall" ? "#e63946" : f.kind === "stall2" ? "#1fb6a6" : "#b45cff";
      box("#a9713f");
      // Toldo alto sobre postes: quien atiende detrás del puesto asoma
      // la cabeza BAJO el toldo y el puesto le tapa las piernas, como
      // en un mercado de verdad (antes el toldo le tapaba la cara).
      P(c, x + u, y - 14 * u, 2 * u, 16 * u, "#6d4525");
      P(c, x + w - 3 * u, y - 14 * u, 2 * u, 16 * u, "#6d4525");
      for (let i = 0; i < 6; i++) {
        P(c, x + (w / 6) * i, y - 20 * u, w / 6, 7 * u, i % 2 ? "#ffffff" : awn);
        P(c, x + (w / 6) * i + u, y - 13 * u, w / 6 - 2 * u, 3 * u, i % 2 ? "#f0e6d2" : shade(awn, -26));
      }
      const goods = f.kind === "stall" ? ["#ff6b35", "#ffd23f", "#e63946", "#3ecf6f"]
        : f.kind === "stall2" ? ["#f7d3a1", "#e63946", "#3ecf6f", "#ffd23f"]
        : ["#ff8fb3", "#3fa7ff", "#ffd23f", "#b45cff"];
      for (let i = 0; i < 4; i++) {
        pxDisc(c, x + w * (0.16 + i * 0.23), y + h * 0.52, 4.4 * u, 4.4 * u, goods[i] ?? "#ff6b35");
        P(c, x + w * (0.16 + i * 0.23) - 2 * u, y + h * 0.52 - 3 * u, 2 * u, 2 * u, "rgba(255,255,255,0.6)");
      }
      if (f.label) {
        P(c, x + w / 2 - 16 * u, y + h - 8 * u, 32 * u, 7 * u, "#fff6e0");
        c.fillStyle = "#263238";
        c.font = `bold ${Math.round(T * 0.26)}px Trebuchet MS, sans-serif`;
        c.fillText(f.label, x + w / 2, y + h - 2.6 * u);
      }
      break;
    }
    case "fountain": case "pond": {
      pxShadow(c, x + w / 2, y + h, w / 2, 3 * u, 0.18);
      pxDisc(c, x + w / 2, y + h / 2 + 2 * u, w / 2, h / 2, "#8fa9bd");
      pxDisc(c, x + w / 2, y + h / 2, w / 2, h / 2, "#c3d4df");
      pxDisc(c, x + w / 2, y + h / 2, w / 2 - 5 * u, h / 2 - 5 * u, "#3595d6");
      const frame = Math.floor(t / 360) % 2;
      P(c, x + w * 0.3 + frame * 2 * u, y + h * 0.42, 7 * u, u, "rgba(255,255,255,0.8)");
      P(c, x + w * 0.58 - frame * 2 * u, y + h * 0.62, 6 * u, u, "rgba(255,255,255,0.6)");
      if (f.kind === "pond") drawAxoEmblem(c, x + w / 2, y + h / 2, u * 0.9);
      else {
        P(c, x + w / 2 - u, y + h * 0.2, 2 * u, h * 0.34, "#8fa9bd");
        P(c, x + w / 2 - 3 * u, y + h * 0.14, 6 * u, 3 * u, "#dff4ff");
      }
      break;
    }
    case "tank": case "tank2": {
      box("#173a5e");
      P(c, x + 3 * u, y + 3 * u, w - 6 * u, h - 6 * u, "#14648f");
      P(c, x + 3 * u, y + 3 * u, w - 6 * u, (h - 6 * u) * 0.45, "#39c2d7");
      P(c, x + 3 * u, y + h - 8 * u, w - 6 * u, 5 * u, "#e8d8a8");
      for (let i = 0; i < 4; i++) {
        const px2 = x + w * (0.14 + i * 0.24);
        P(c, px2, y + h - (14 + (i % 2) * 6) * u, 2 * u, (6 + (i % 2) * 6) * u, "#2f9e57");
      }
      const cols = f.kind === "tank" ? ["#ffb3c9", "#ffb3c9", "#ffffff"] : ["#ffffff", "#ffd9a0", "#c9b8ff"];
      for (let i = 0; i < 3; i++) {
        const ax = x + w * (0.24 + i * 0.26) + ((Math.floor(t / 460) + i) % 2) * 2 * u;
        const ay = y + h * (0.36 + (i % 2) * 0.3);
        pxDisc(c, ax, ay, 6.5 * u, 4 * u, cols[i] ?? "#ffb3c9");
        P(c, ax - 9 * u, ay - 3 * u, 3 * u, 2 * u, "#ff8fb3");
        P(c, ax - 10 * u, ay - u, 3 * u, 2 * u, "#ff8fb3");
        P(c, ax - 9 * u, ay + u, 3 * u, 2 * u, "#ff8fb3");
        P(c, ax + 3 * u, ay - 2 * u, 2 * u, 2 * u, "#263238");
        P(c, ax + 6 * u, ay - 7 * u, u, u, "rgba(255,255,255,0.85)");
      }
      for (let i = 0; i < 3; i++) P(c, x + w * 0.16 + i * 4 * u, y + h - 10 * u - i * (h / 4), 5 * u, 4 * u, "rgba(255,255,255,0.28)");
      break;
    }
    case "fridge": {
      // refrigerador de tienda: puertas de cristal con bebidas de colores
      box("#dfe9f2");
      const cols = ["#e63946", "#3fa7ff", "#3ecf6f", "#ffd23f", "#fb8500", "#b45cff"];
      const doors = Math.max(2, Math.round(f.w / 1.8));
      for (let d = 0; d < doors; d++) {
        const dx2 = x + 3 * u + d * ((w - 6 * u) / doors);
        const dw = (w - 6 * u) / doors - 2 * u;
        P(c, dx2, y + 3 * u, dw, h - 6 * u, "#a8e2fa");
        for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) {
          P(c, dx2 + 2 * u + i * (dw / 3), y + 5 * u + r * (h * 0.42), dw / 3 - 3 * u, h * 0.3, cols[(d * 3 + r + i) % cols.length] ?? "#e63946");
        }
        P(c, dx2 + dw - 3 * u, y + h * 0.4, 2 * u, 6 * u, "#37474f");
      }
      if (f.label) {
        c.fillStyle = "#263238";
        c.font = `bold ${Math.round(T * 0.24)}px Trebuchet MS, sans-serif`;
        c.fillText(f.label, x + w / 2, y - 2 * u);
      }
      break;
    }
    case "gondola": {
      // góndola de súper: repisas con productos de colores y letrerito
      box("#f4f6f8");
      const cols = ["#e63946", "#ffd23f", "#3ecf6f", "#3fa7ff", "#fb8500", "#ff8fb3", "#b45cff"];
      for (let r = 0; r < 2; r++) {
        const ry = y + 3 * u + r * (h * 0.46);
        P(c, x + 2 * u, ry + h * 0.36, w - 4 * u, 2 * u, "#90a4ae");
        const n = Math.max(4, Math.floor(f.w * 1.6));
        for (let i = 0; i < n; i++) {
          const bw = (w - 8 * u) / n;
          P(c, x + 4 * u + i * bw, ry, bw - 2 * u, h * 0.36, cols[(i + r * 3) % cols.length] ?? "#e63946");
          P(c, x + 4 * u + i * bw, ry, bw - 2 * u, 2 * u, "rgba(255,255,255,0.5)");
        }
      }
      if (f.label) {
        P(c, x + w / 2 - 17 * u, y - 9 * u, 34 * u, 8 * u, "#ffd23f");
        c.fillStyle = "#263238";
        c.font = `bold ${Math.round(T * 0.26)}px Trebuchet MS, sans-serif`;
        c.fillText(f.label, x + w / 2, y - 3 * u);
      }
      break;
    }
    case "arcade": {
      // maquinita: gabinete con pantalla brillante y palanca
      box("#263238");
      P(c, x + 3 * u, y + 3 * u, w - 6 * u, h * 0.42, "#7ee0ff");
      P(c, x + 3 * u, y + 3 * u, w - 6 * u, h * 0.16, "#dff4ff");
      drawAxoEmblem(c, x + w / 2, y + h * 0.26, u * 0.62);
      P(c, x + 3 * u, y + h * 0.52, w - 6 * u, 4 * u, "#37474f");
      pxDisc(c, x + w * 0.36, y + h * 0.62, 2.6 * u, 2.6 * u, "#e63946");
      P(c, x + w * 0.36 - u, y + h * 0.62, 2 * u, 5 * u, "#90a4ae");
      pxDisc(c, x + w * 0.66, y + h * 0.66, 2.4 * u, 2.4 * u, "#ffd23f");
      pxDisc(c, x + w * 0.82, y + h * 0.66, 2.4 * u, 2.4 * u, "#3ecf6f");
      if (f.label) {
        c.fillStyle = "#ffffff";
        c.font = `bold ${Math.round(T * 0.22)}px Trebuchet MS, sans-serif`;
        c.fillText(f.label, x + w / 2, y - 2 * u);
      }
      break;
    }
    case "train": {
      // tren del metro dormido en el andén: vagones naranjas con ventanas
      pxShadow(c, x + w / 2, y + h, w / 2, 3 * u, 0.2);
      P(c, x, y + 4 * u, w, h - 4 * u, "#e07b39");
      P(c, x, y + 4 * u, w, 4 * u, "#fb8500");
      P(c, x, y + h - 6 * u, w, 6 * u, "#8a4a1e");
      const wins = Math.max(4, Math.floor(f.w / 1.7));
      for (let i = 0; i < wins; i++) {
        const wx = x + 5 * u + i * ((w - 10 * u) / wins);
        P(c, wx, y + 11 * u, (w - 10 * u) / wins - 4 * u, h * 0.34, "#263238");
        P(c, wx, y + 11 * u, (w - 10 * u) / wins - 4 * u, 3 * u, "#546e7a");
      }
      for (let i = 0; i < 3; i++) {
        const dx2 = x + w * (0.2 + i * 0.3);
        P(c, dx2, y + 10 * u, 10 * u, h - 16 * u, "#c96a2e");
        P(c, dx2 + 4 * u, y + 10 * u, 2 * u, h - 16 * u, "#8a4a1e");
      }
      pxDisc(c, x + 10 * u, y + 9 * u, 4.4 * u, 4.4 * u, "#fb8500");
      c.fillStyle = "#ffffff";
      c.font = `bold ${Math.round(T * 0.3)}px Trebuchet MS, sans-serif`;
      c.fillText("M", x + 10 * u, y + 11.4 * u);
      break;
    }
    case "trompo": {
      // trompo al pastor con su piña arriba
      box("#8a5a3b");
      P(c, x + w / 2 - u, y - 6 * u, 2 * u, h + 4 * u, "#90a4ae");
      for (let i = 0; i < 5; i++) {
        const half = (4 + Math.sin((i / 4) * Math.PI) * 7) * u;
        P(c, x + w / 2 - half, y + 3 * u + i * ((h - 8 * u) / 5), half * 2, (h - 8 * u) / 5, i % 2 ? "#c96a2e" : "#a8542f");
      }
      pxDisc(c, x + w / 2, y + u, 4 * u, 3.4 * u, "#ffd23f");
      P(c, x + w / 2 - u, y - 7 * u, 2 * u, 5 * u, "#2e7d32");
      if (f.label) {
        c.fillStyle = "#263238";
        c.font = `bold ${Math.round(T * 0.24)}px Trebuchet MS, sans-serif`;
        c.fillText(f.label, x + w / 2, y + h + 7 * u);
      }
      break;
    }
    default: box("#b07a45");
  }
}

// =====================================================================
// SPRITES CHIBI 16x20: cada persona se pinta píxel a píxel según su
// apariencia (piel, peinado, gorra/sombrero, ropa y accesorios), en las
// 4 direcciones y con ciclo de caminata de 3 poses. Se cachean como
// canvas chiquitos y se dibujan escalados sin suavizar: sprite de
// verdad, como en Pokémon, no una figura vectorial.
// =====================================================================
export interface CharOpts {
  look: Appearance;
  facing: Facing; phase: number; moving: boolean; bike: boolean; t: number;
}

type PixGrid = Array<Array<string | null>>;
const SPR_W = 16, SPR_H = 20;
function newGrid(): PixGrid {
  return Array.from({ length: SPR_H }, () => Array.from({ length: SPR_W }, () => null));
}
function gp(g: PixGrid, x: number, y: number, col: string) {
  if (x >= 0 && x < SPR_W && y >= 0 && y < SPR_H) (g[y] as Array<string | null>)[x] = col;
}
function gr(g: PixGrid, x: number, y: number, w: number, h: number, col: string) {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) gp(g, xx, yy, col);
}

function paintChar(L: Appearance, facing: Facing, frame: number, bike: boolean): PixGrid {
  const g = newGrid();
  const side = facing === "left" || facing === "right";
  const up = facing === "up";
  const dress = L.outfit === "vestido";
  const skinD = shade(L.skin, -34), hairD = shade(L.hair, -30), hairL = shade(L.hair, 34);
  const shirtD = shade(L.shirt, -34), pantsD = shade(L.pants, -30);
  const stepA = frame === 1, stepB = frame === 2;

  // --- pelo largo / trenzas por detrás ---
  if (L.hairStyle === "largo" || L.hairStyle === "trenzas") {
    if (up) { gr(g, 3, 3, 10, 12, L.hair); gr(g, 4, 14, 8, 2, hairD); }
    else if (side) { gr(g, 2, 4, 4, 11, L.hair); gr(g, 2, 13, 4, 2, hairD); }
    else { gr(g, 2, 4, 2, 11, L.hair); gr(g, 12, 4, 2, 11, L.hair); }
  }
  // --- mochila detrás (perfil y espaldas) ---
  if (L.backpack && side) { gr(g, 1, 11, 4, 6, L.backpack); gr(g, 1, 11, 4, 2, shade(L.backpack, -28)); gr(g, 2, 14, 2, 2, "#ffffff"); }

  // --- piernas y zapatos ---
  const legCol = dress ? L.skin : L.pants;
  const shoe = (x: number, y: number, w = 3) => { gr(g, x, y, w, 1, L.shoes); gp(g, x + w - 1, y, "#ffffff"); };
  if (bike) {
    // piernas a los pedales, alternan con el pedaleo
    const a = frame % 2 === 0;
    gr(g, 5, 16, 3, 2, legCol); gr(g, 8, 16, 3, 2, pantsD);
    shoe(a ? 4 : 6, a ? 18 : 19); shoe(a ? 9 : 7, a ? 19 : 18);
  } else if (side) {
    if (stepA) {
      gr(g, 9, 16, 3, 3, legCol); shoe(9, 19, 4);
      gr(g, 4, 16, 3, 2, pantsD); shoe(3, 18, 4);
    } else if (stepB) {
      gr(g, 4, 16, 3, 3, legCol); shoe(3, 19, 4);
      gr(g, 9, 16, 3, 2, pantsD); shoe(9, 18, 4);
    } else {
      gr(g, 6, 16, 2, 3, legCol); shoe(5, 19, 4);
      gr(g, 9, 16, 2, 3, pantsD); shoe(8, 19, 4);
    }
    if (L.shorts && !dress) { gr(g, 4, 17, 8, 2, L.skin); }
  } else {
    const liftL = stepA ? 1 : 0, liftR = stepB ? 1 : 0;
    gr(g, 4, 16, 3, 3 - liftL, legCol);
    gr(g, 9, 16, 3, 3 - liftR, dress ? L.skin : pantsD);
    if (L.shorts && !dress) { gr(g, 4, 17, 3, 2 - liftL, L.skin); gr(g, 9, 17, 3, 2 - liftR, L.skin); }
    shoe(4, 19 - liftL); shoe(9, 19 - liftR);
  }

  // --- torso según ropa ---
  const tx = side ? 5 : 4, tw = side ? 7 : 8;
  gr(g, tx, 12, tw, 4, L.shirt);
  gr(g, tx, 15, tw, 1, shirtD);
  if (dress) {
    gr(g, side ? 4 : 3, 14, side ? 9 : 10, 2, L.shirt);
    gr(g, side ? 4 : 3, 16, side ? 9 : 10, 1, L.accent);
    gr(g, tx, 13, tw, 1, shirtD);
  }
  if (!side && !up) {
    if (L.outfit === "playera") { gr(g, 4, 14, 8, 1, L.accent); gp(g, 7, 12, "#ffffff"); gp(g, 8, 12, "#ffffff"); }
    else if (L.outfit === "camisa") {
      gp(g, 7, 12, L.skin); gp(g, 8, 12, L.skin); gp(g, 7, 13, L.skin);
      gr(g, 6, 12, 1, 2, shirtD); gr(g, 9, 12, 1, 2, shirtD);
      gp(g, 7, 14, "#ffffff"); gp(g, 7, 15, "#ffffff");
      gr(g, 9, 13, 2, 2, shirtD);
    } else if (L.outfit === "sudadera") {
      gp(g, 6, 12, "#ffffff"); gp(g, 9, 12, "#ffffff");
      gr(g, 5, 14, 6, 2, shirtD); gr(g, 4, 15, 8, 1, L.accent);
    } else if (L.outfit === "chaleco") {
      gr(g, 6, 12, 4, 4, L.accent === "#263238" ? "#f4f6f8" : L.accent);
    } else if (dress) { gp(g, 7, 12, L.accent); gp(g, 8, 12, L.accent); }
    if (L.backpack) { gr(g, 4, 12, 2, 4, L.backpack); gr(g, 10, 12, 2, 4, L.backpack); }
  }
  if (up) {
    if (L.backpack) {
      gr(g, 4, 11, 8, 6, L.backpack);
      gr(g, 4, 11, 8, 2, shade(L.backpack, -28));
      gr(g, 6, 14, 4, 3, "#ffffff");
      gp(g, 7, 15, L.accent); gp(g, 8, 15, L.accent);
    } else if (L.outfit === "playera") gr(g, 4, 14, 8, 1, L.accent);
    else if (L.outfit === "sudadera") { gr(g, 5, 11, 6, 2, shirtD); }
  }
  if (L.apron && !up) {
    if (side) gr(g, 8, 13, 4, 4, L.apron);
    else {
      gr(g, 5, 13, 6, 4, L.apron);
      gr(g, 5, 12, 1, 2, L.apron); gr(g, 10, 12, 1, 2, L.apron);
      gr(g, 7, 15, 2, 1, shade(L.apron, -36));
    }
  }
  if (L.scarf && !up) {
    gr(g, side ? 5 : 4, 11, side ? 7 : 8, 2, L.scarf);
    if (!side) gr(g, 9, 13, 2, 3, shade(L.scarf, -18));
  }

  // --- brazos: se balancean al contrario de las piernas ---
  const arm = (x: number, yOff: number, col: string) => {
    gr(g, x, 12 + yOff, 2, 2, dress ? L.shirt : col);
    gr(g, x, 14 + yOff, 2, 2, L.skin);
  };
  if (bike) { arm(2, -1, L.shirt); arm(12, -1, L.shirt); }
  else if (side) {
    const swing = stepA ? 1 : stepB ? -1 : 0;
    arm(7 + swing, 0, L.shirt);
  } else {
    arm(2, stepA ? 1 : stepB ? -1 : 0, shirtD);
    arm(12, stepA ? -1 : stepB ? 1 : 0, L.shirt);
  }

  // --- cabeza chibi: grande, 10x9 ---
  const hx = side ? 4 : 3;
  gr(g, 7, 11, 2, 1, skinD); // cuello
  gr(g, hx + 1, 2, 8, 1, L.skin);
  gr(g, hx, 3, 10, 7, L.skin);
  gr(g, hx + 1, 10, 8, 1, L.skin);
  if (!side) { gr(g, 2, 6, 1, 2, L.skin); gr(g, 13, 6, 1, 2, L.skin); }
  // luz y sombra de la cara
  gr(g, hx, 3, 1, 7, shade(L.skin, 22));
  gr(g, hx + 9, 3, 1, 7, skinD);

  if (up) {
    // nuca de pelo (salvo calvos)
    if (L.hairStyle !== "calvo") {
      gr(g, hx + 1, 2, 8, 1, L.hair);
      gr(g, hx, 3, 10, 7, L.hair);
      gr(g, hx + 1, 10, 8, 1, hairD);
      gr(g, hx, 3, 2, 7, hairL);
      if (L.hairStyle === "chongo") { gr(g, 6, 0, 4, 2, L.hair); gr(g, 7, 0, 2, 1, hairL); }
      if (L.hairStyle === "trenzas") for (const bx of [4, 10]) {
        for (let i = 0; i < 3; i++) gr(g, bx, 10 + i * 2, 2, 2, i % 2 ? hairL : L.hair);
        gp(g, bx, 16, L.accent); gp(g, bx + 1, 16, L.accent);
      }
    } else {
      gr(g, hx, 5, 1, 4, L.hair); gr(g, hx + 9, 5, 1, 4, L.hair);
    }
    if (L.glasses) { gp(g, 2, 6, "#263238"); gp(g, 13, 6, "#263238"); }
  } else if (side) {
    // pelo por detrás y fleco
    if (L.hairStyle !== "calvo") {
      gr(g, 3, 2, 7, 2, L.hair);
      gr(g, 3, 4, 3, 6, L.hair);
      gr(g, 3, 2, 2, 8, hairL);
      if (L.hairStyle === "chongo") { gr(g, 1, 1, 4, 3, L.hair); }
      if (L.hairStyle === "rizado") { gr(g, 2, 1, 3, 3, L.hair); gr(g, 5, 0, 4, 2, L.hair); gr(g, 9, 1, 3, 2, L.hair); }
      if (L.hairStyle === "puntas") { gp(g, 4, 0, L.hair); gp(g, 6, 0, L.hair); gp(g, 8, 0, L.hair); gr(g, 4, 1, 6, 1, L.hair); }
    } else gr(g, 3, 5, 2, 4, L.hair);
    // ojo, nariz, boca, mejilla
    if (L.mask) {
      gr(g, 5, 6, 9, 3, "#1d262e");
      gr(g, 11, 7, 2, 1, "#ffffff");
    } else {
      gr(g, 11, 7, 2, 2, "#263238");
      gp(g, 12, 7, "#ffffff");
      if (!L.glasses) gr(g, 10, 6, 3, 1, L.hair);
    }
    gp(g, 13, 9, skinD);
    if (L.beard === "barba") { gr(g, 9, 9, 5, 2, L.hair); }
    else if (L.beard === "bigote") gr(g, 10, 9, 4, 1, L.hair);
    else { gp(g, 11, 10, "#8a4a3a"); gp(g, 12, 10, "#8a4a3a"); }
    gr(g, 8, 9, 2, 1, "#ff9eb5");
    if (L.glasses) {
      gr(g, 10, 6, 4, 1, "#263238");
      gp(g, 10, 7, "#263238");
      gp(g, 11, 9, "#263238"); gp(g, 12, 9, "#263238");
      gr(g, 4, 6, 6, 1, "#263238");
    }
    if (L.earrings) gp(g, 6, 9, "#ffc93c");
  } else {
    // de frente: peinado
    switch (L.hairStyle) {
      case "calvo":
        gr(g, 3, 5, 1, 4, L.hair); gr(g, 12, 5, 1, 4, L.hair);
        break;
      case "chongo":
        gr(g, 4, 2, 8, 2, L.hair); gr(g, 3, 4, 10, 1, L.hair);
        gr(g, 10, 0, 4, 3, L.hair); gr(g, 11, 0, 2, 1, hairL);
        break;
      case "rizado":
        gr(g, 3, 2, 3, 3, L.hair); gr(g, 6, 1, 4, 3, L.hair); gr(g, 10, 2, 3, 3, L.hair);
        gr(g, 2, 4, 2, 4, L.hair); gr(g, 12, 4, 2, 4, L.hair);
        break;
      case "puntas":
        gr(g, 4, 2, 8, 2, L.hair);
        gp(g, 4, 0, L.hair); gp(g, 6, 0, L.hair); gp(g, 8, 0, L.hair); gp(g, 10, 0, L.hair);
        gr(g, 4, 1, 8, 1, L.hair);
        break;
      case "trenzas":
        gr(g, 4, 2, 8, 2, L.hair); gr(g, 3, 4, 10, 1, L.hair);
        gp(g, 7, 2, hairL); gp(g, 7, 3, hairL);
        for (const bx of [1, 13]) {
          for (let i = 0; i < 4; i++) gr(g, bx, 8 + i * 2, 2, 2, i % 2 ? hairL : L.hair);
          gp(g, bx, 16, L.accent); gp(g, bx + 1, 16, L.accent);
        }
        break;
      default: // corto / largo: fleco con onda
        gr(g, 4, 2, 8, 2, L.hair);
        gr(g, 3, 4, 4, 1, L.hair); gr(g, 9, 4, 4, 1, L.hair);
        gr(g, 3, 5, 1, 3, L.hair); gr(g, 12, 5, 1, 3, L.hair);
        gr(g, 4, 2, 3, 1, hairL);
    }
    // cara
    if (L.beard === "barba") {
      gr(g, 3, 8, 2, 3, L.hair); gr(g, 11, 8, 2, 3, L.hair); gr(g, 5, 10, 6, 1, L.hair);
    }
    if (L.mask) {
      gr(g, 3, 6, 10, 3, "#1d262e");
      gr(g, 5, 7, 2, 1, "#ffffff"); gr(g, 9, 7, 2, 1, "#ffffff");
    } else {
      if (!L.glasses) { gr(g, 4, 6, 2, 1, L.hair); gr(g, 10, 6, 2, 1, L.hair); }
      gr(g, 5, 7, 2, 2, "#263238"); gr(g, 9, 7, 2, 2, "#263238");
      gp(g, 6, 7, "#ffffff"); gp(g, 10, 7, "#ffffff");
    }
    if (L.freckles) { gp(g, 4, 9, skinD); gp(g, 11, 9, skinD); }
    if (L.beard === "bigote") { gr(g, 5, 9, 3, 1, L.hair); gr(g, 8, 9, 3, 1, L.hair); }
    else { gp(g, 7, 10, "#8a4a3a"); gp(g, 8, 10, "#8a4a3a"); }
    gr(g, 3, 9, 2, 1, "#ff9eb5"); gr(g, 11, 9, 2, 1, "#ff9eb5");
    if (L.glasses) {
      for (const gx of [4, 8]) {
        gr(g, gx, 6, 4, 1, "#263238");
        gp(g, gx, 7, "#263238");
        gp(g, gx + 1, 9, "#263238"); gp(g, gx + 2, 9, "#263238");
      }
      gp(g, 3, 6, "#263238"); gp(g, 12, 6, "#263238");
    }
    if (L.earrings) { gp(g, 2, 8, "#ffc93c"); gp(g, 13, 8, "#ffc93c"); }
  }

  // --- gorra / sombrero / accesorio de cabeza ---
  paintHat(g, L, facing);
  if (L.flower && !up) {
    const fx = side ? 11 : 12, fy = 2;
    gp(g, fx, fy, L.flower); gp(g, fx + 2, fy, L.flower);
    gp(g, fx + 1, fy - 1, L.flower); gp(g, fx + 1, fy + 1, L.flower);
    gp(g, fx + 1, fy, "#fff3b3");
  }
  if (L.headphones) {
    if (side) {
      gr(g, 4, 1, 8, 1, "#263238");
      gr(g, 5, 5, 3, 4, "#263238"); gp(g, 6, 6, "#ffb020"); gp(g, 6, 7, "#ffb020");
    } else {
      gr(g, 4, 1, 8, 1, "#263238");
      gr(g, 2, 5, 2, 4, "#263238"); gr(g, 12, 5, 2, 4, "#263238");
      gp(g, 2, 6, "#ffb020"); gp(g, 13, 6, "#ffb020");
    }
  }

  // contorno duro automático, como los sprites de RPG portátil
  const out = g.map((row) => [...row]);
  for (let y = 0; y < SPR_H; y++) for (let x = 0; x < SPR_W; x++) {
    if (g[y]?.[x]) continue;
    const near = g[y - 1]?.[x] || g[y + 1]?.[x] || g[y]?.[x - 1] || g[y]?.[x + 1];
    if (near) (out[y] as Array<string | null>)[x] = "rgba(38,50,56,0.92)";
  }
  return out;
}

function paintHat(g: PixGrid, L: Appearance, facing: Facing) {
  const side = facing === "left" || facing === "right";
  const up = facing === "up";
  const hatD = shade(L.hat, -30), hatL = shade(L.hat, 34);
  switch (L.hatStyle) {
    case "gorra": {
      if (side) {
        gr(g, 4, 1, 9, 3, L.hat); gr(g, 4, 1, 9, 1, hatL);
        gr(g, 12, 4, 4, 1, L.accent); // visera hacia adelante
        gp(g, 8, 0, L.accent);
      } else {
        gr(g, 4, 1, 8, 3, L.hat); gr(g, 4, 1, 8, 1, hatL);
        gr(g, 7, 1, 2, 3, hatD);
        if (up) gr(g, 6, 4, 4, 1, hatD); // correa trasera
        else gr(g, 2, 4, 12, 1, L.accent); // visera
        gp(g, 7, 0, L.accent); gp(g, 8, 0, L.accent);
      }
      break;
    }
    case "gorra-atras": {
      if (side) {
        gr(g, 4, 1, 9, 3, L.hat); gr(g, 4, 1, 9, 1, hatL);
        gr(g, 0, 4, 4, 1, hatD); // visera hacia atrás
        gr(g, 11, 4, 2, 1, hatL); // correa en la frente
        gp(g, 8, 0, L.accent);
      } else {
        gr(g, 4, 1, 8, 3, L.hat); gr(g, 4, 1, 8, 1, hatL);
        if (up) gr(g, 3, 4, 10, 2, hatD); // visera apuntando a quien mira
        else {
          gr(g, 1, 5, 2, 1, hatD); gr(g, 13, 5, 2, 1, hatD);
          gr(g, 4, 4, 8, 1, hatL); // correa sobre la frente
          gr(g, 7, 4, 2, 1, L.accent);
        }
        gp(g, 7, 0, L.accent); gp(g, 8, 0, L.accent);
      }
      break;
    }
    case "sombrero": {
      gr(g, 0, 4, 16, 2, hatD);
      gr(g, 0, 4, 16, 1, L.hat);
      gr(g, 5, 1, 6, 3, L.hat);
      gr(g, 5, 1, 6, 1, hatL);
      gr(g, 5, 3, 6, 1, L.accent);
      break;
    }
    case "boina": {
      gr(g, 4, 1, 10, 2, L.hat);
      gr(g, 3, 3, 11, 1, hatD);
      gr(g, 5, 1, 5, 1, hatL);
      gp(g, 9, 0, L.hat);
      break;
    }
    case "panuelo": {
      gr(g, 3, 2, 10, 3, L.hat);
      gr(g, 4, 1, 8, 1, L.hat);
      gp(g, 5, 2, "#ffffff"); gp(g, 8, 2, "#ffffff"); gp(g, 11, 2, "#ffffff");
      gp(g, 6, 4, "#ffffff"); gp(g, 10, 4, "#ffffff");
      if (!up) { gr(g, 13, 4, 2, 2, hatD); gr(g, 13, 6, 2, 3, L.hat); }
      break;
    }
    case "diadema": {
      gr(g, 4, 2, 8, 1, L.hat);
      gp(g, 3, 3, L.hat); gp(g, 12, 3, L.hat);
      gr(g, 11, 1, 2, 2, L.accent);
      gp(g, 11, 1, "#ffffff");
      break;
    }
    case "gorro": {
      gr(g, 4, 1, 8, 3, L.hat);
      gr(g, 3, 4, 10, 2, hatL);
      for (let i = 0; i < 5; i++) gp(g, 4 + i * 2, 5, hatD);
      break;
    }
    default: break;
  }
}

const SPRITE_CACHE = new WeakMap<Appearance, Map<string, HTMLCanvasElement>>();
function charSprite(L: Appearance, facing: Facing, frame: number, bike: boolean): HTMLCanvasElement {
  const dir = facing === "left" ? "right" : facing; // izquierda = espejo
  const key = `${dir}|${frame}|${bike ? 1 : 0}`;
  let byLook = SPRITE_CACHE.get(L);
  if (!byLook) { byLook = new Map(); SPRITE_CACHE.set(L, byLook); }
  const cached = byLook.get(key);
  if (cached) return cached;
  const grid = paintChar(L, dir as Facing, frame, bike);
  const cv = document.createElement("canvas");
  cv.width = SPR_W; cv.height = SPR_H;
  const ctx = cv.getContext("2d");
  if (ctx) {
    for (let y = 0; y < SPR_H; y++) for (let x = 0; x < SPR_W; x++) {
      const col = grid[y]?.[x];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  byLook.set(key, cv);
  return cv;
}

// Retrato chibi para diálogos y duelo: el mismo sprite del mundo.
const PORTRAIT_CACHE = new WeakMap<Appearance, string>();
export function charPortraitUrl(L: Appearance): string {
  const cached = PORTRAIT_CACHE.get(L);
  if (cached) return cached;
  const url = charSprite(L, "down", 0, false).toDataURL();
  PORTRAIT_CACHE.set(L, url);
  return url;
}

export function drawChar(c: Ctx2, x: number, y: number, T: number, o: CharOpts) {
  const u = T / 16;
  const side = o.facing === "left" || o.facing === "right";
  // Pose según el paso real: paso izquierdo, centro, paso derecho.
  const s = Math.sin(o.phase);
  const frame = !o.moving ? 0 : o.bike ? (Math.floor(o.phase / (Math.PI / 2)) % 2) : s > 0.38 ? 1 : s < -0.38 ? 2 : 0;
  const bob = o.moving && frame === 0 && !o.bike ? -u : 0;

  pxShadow(c, x, y + 4.6 * u, (o.bike ? 15 : 8.5) * u, 2.8 * u, 0.28);
  if (o.bike) drawBike(c, x, y, u, o);

  const spr = charSprite(o.look, o.facing, frame, o.bike);
  const w = T, h = T * (SPR_H / SPR_W);
  const dx = Math.round(x - w / 2);
  const dy = Math.round(y + 5 * u - h + bob - (o.bike ? 3 * u : 0));
  c.save();
  c.imageSmoothingEnabled = false;
  if (o.facing === "left") {
    c.translate(dx + w, dy);
    c.scale(-1, 1);
    c.drawImage(spr, 0, 0, w, h);
  } else {
    c.drawImage(spr, dx, dy, w, h);
  }
  c.restore();
  void side;
}

function pxLine(c: Ctx2, x0: number, y0: number, x1: number, y1: number, u: number, col: string) {
  const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / u));
  for (let i = 0; i <= steps; i++) {
    P(c, x0 + ((x1 - x0) * i) / steps - u, y0 + ((y1 - y0) * i) / steps - u, 2 * u, 2 * u, col);
  }
}
function drawBike(c: Ctx2, x: number, y: number, u: number, o: CharOpts) {
  const side = o.facing === "left" || o.facing === "right";
  const dir = o.facing === "left" ? -1 : 1;
  const wy = y + 2 * u;
  if (side) {
    for (const wx of [x - dir * 11 * u, x + dir * 12 * u]) {
      pxRing(c, wx, wy - 5 * u, 7 * u, 7 * u, "#26313d", 1.8 * u);
      pxDisc(c, wx, wy - 5 * u, 1.8 * u, 1.8 * u, "#9aa5ad");
      const rot = Math.floor(o.phase * 1.6 / (Math.PI / 3)) * (Math.PI / 3);
      for (let i = 0; i < 3; i++) {
        const a = rot + (i * Math.PI) / 3;
        pxLine(c, wx - Math.cos(a) * 6 * u, wy - 5 * u - Math.sin(a) * 6 * u, wx + Math.cos(a) * 6 * u, wy - 5 * u + Math.sin(a) * 6 * u, u * 0.55, "rgba(38,49,61,0.5)");
      }
    }
    pxLine(c, x - dir * 11 * u, wy - 5 * u, x - dir * 2 * u, wy - 13 * u, u, "#e63946");
    pxLine(c, x - dir * 2 * u, wy - 13 * u, x + dir * 12 * u, wy - 5 * u, u, "#e63946");
    pxLine(c, x + dir * 8 * u, wy - 14 * u, x + dir * 12 * u, wy - 5 * u, u, "#c22e42");
    P(c, x - dir * 6 * u, wy - 15 * u, 6 * u, 2 * u, "#26313d"); // asiento
    P(c, x + dir * 7 * u, wy - 16 * u, 4 * u, 2 * u, "#26313d"); // manubrio
  } else {
    // de frente/espaldas: rueda angosta y manubrio ancho
    pxRing(c, x, wy - 5 * u, 3.4 * u, 7 * u, "#26313d", 1.8 * u);
    P(c, x - u, wy - 13 * u, 2 * u, 8 * u, "#e63946");
    P(c, x - 8 * u, wy - 15 * u, 16 * u, 2 * u, "#26313d");
    P(c, x - 8 * u, wy - 15 * u, 3 * u, 3 * u, "#37474f");
    P(c, x + 5 * u, wy - 15 * u, 3 * u, 3 * u, "#37474f");
    if (o.facing === "up") P(c, x - 4 * u, wy - 10 * u, 8 * u, 2 * u, "#26313d");
  }
}
