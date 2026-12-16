import type { CardDef } from "./data";
import { COST_BASIC, RARITY_COLOR, RARITY_LABEL, cardStats, powerDamage, specialDamage } from "./data";
import { charPortraitUrl, type Appearance } from "./world";

// Ajolote como SPRITE pixelart 2D (mapa de píxeles 30x25, bordes duros):
// cada carta conserva su color, branquias, patrón y accesorio propios.
// En duelo el tuyo se ve de espaldas (view="back": sin cara, con franja
// dorsal) y el rival de frente; en cartas y menús siempre de frente.
// Con `fluid` llena su contenedor (el campo manda el tamaño).
const AX_SPRITE: string[] = [
  "..............................",
  "...........KKKKKKKK...........",
  ".........KKBBBBBBBBKK.........",
  "........KBBBBBBBBBBBBK........",
  "..KK...KBBBBBBBBBBBBBBK...KK..",
  ".KGGKKKBBBWWBBBBBBBBBBKKKGGK.",
  ".KGGGGGBBBBBBBBBBBBBBBBGGGGGK.",
  "..KKKKKBBBBBBBBBBBBBBBBKKKKK..",
  "......KBBBBBBBBBBBBBBBBK......",
  ".KK...KBBBBBBBBBBBBBBBBK...KK.",
  "KGGKKKKBBBEEBBBBBBEEBBBKKKKGGK",
  "KGGGGGKBBBEEWBBBBWEEBBBKGGGGGK",
  ".KKKK.KBBBEEBBBBBBEEBBBK.KKKK.",
  "......KBBPPBBBBBBBBPPBBK......",
  "..KK..KBBBBBBKBBKBBBBBBK..KK..",
  ".KGGKKKBBBBBBBKKBBBBBBBKKKGGK.",
  ".KGGGGGKBBBLLLLLLLLBBBKGGGGGK.",
  "..KKKK.KBBLLLLLLLLLLBBK.KKKK..",
  ".....KKBBLLLLLLLLLLLLBBKK.....",
  "....KBBBKLLLLLLLLLLLLKBBBK....",
  "....KBBBKLLLLLLLLLLLLKBBBK....",
  ".....KKKKBBBBBBBBBBBBKKKK.....",
  ".......KBBBBK....KBBBBK.......",
  "......KBBBBBBK..KBBBBBBK......",
  "......KKKKKKKK..KKKKKKKK......",
];
// Patrón propio de cada carta: píxeles de branquia sobre el cuerpo.
const AX_PATTERNS: Array<Array<[number, number]>> = [
  [[9, 4], [20, 4], [8, 8], [21, 8], [10, 13], [19, 13]],                    // lunares
  [[8, 8], [9, 8], [20, 8], [21, 8], [9, 13], [20, 13]],                    // rayitas
  [[9, 3], [10, 4], [9, 5], [20, 3], [19, 4], [20, 5]],                    // estrellitas
  [[9, 4], [10, 4], [9, 5], [20, 4], [19, 4], [20, 5]],                    // corazoncitos
  [[9, 4], [8, 5], [10, 5], [9, 6], [20, 4], [19, 5], [21, 5], [20, 6]],  // rombos
  [[8, 13], [9, 13], [20, 13], [21, 13], [8, 14], [21, 14]],               // banda
];
// Accesorios en píxeles: [x, y, ancho, alto, color]
type PxRect = [number, number, number, number, string];
function accessoryPixels(accessory: number, back: boolean): PxRect[] {
  const K = "#263238";
  switch (accessory) {
    case 0: return [[7, 2, 16, 2, "#e8c877"], [7, 2, 16, 1, K], [11, 0, 8, 2, "#f4dc9a"], [11, 1, 8, 1, "#e63946"]]; // sombrero
    case 1: return [[19, 0, 4, 3, "#ff4d8d"], [24, 0, 4, 3, "#ff4d8d"], [22, 1, 3, 2, K]]; // moño
    case 2: return back ? [] : [[9, 9, 5, 1, K], [9, 13, 5, 1, K], [9, 10, 1, 3, K], [13, 10, 1, 3, K], [16, 9, 5, 1, K], [16, 13, 5, 1, K], [16, 10, 1, 3, K], [20, 10, 1, 3, K], [14, 10, 2, 1, K]]; // lentes
    case 3: return [[8, 16, 14, 2, "#e63946"], [19, 18, 3, 4, "#c22e42"], [8, 17, 14, 1, "#ffd23f"]]; // bufanda
    case 4: return [[21, 0, 3, 3, "#ffb020"], [22, 1, 1, 1, "#8a5a3b"], [20, 1, 1, 1, "#ffb020"], [24, 1, 1, 1, "#ffb020"]]; // flor
    case 5: return [[10, 0, 2, 3, "#ffc93c"], [14, 0, 2, 3, "#ffc93c"], [18, 0, 2, 3, "#ffc93c"], [10, 2, 10, 1, "#ffc93c"], [14, 2, 2, 1, "#ff4d8d"]]; // corona
    case 6: return back ? [[7, 9, 16, 2, "#2b6cff"]] : [[7, 9, 16, 3, "#2b6cff"], [10, 10, 3, 1, "#ffffff"], [17, 10, 3, 1, "#ffffff"]]; // antifaz
    case 7: return [[8, 1, 14, 2, "#3ecf6f"], [18, 0, 4, 2, "#2f9e57"]]; // gorra hoja
    case 8: return [[13, 0, 4, 3, "#ffd23f"], [14, 1, 2, 1, "#fb8500"], [15, 0, 1, 1, "#ffb020"]]; // sol
    case 9: return [[10, 0, 10, 1, "#c9f4ff"], [10, 0, 2, 1, "#ffffff"], [18, 0, 2, 1, "#ffffff"]]; // aureola fantasma
    default: return [];
  }
}

function shadeHex(hex: string, amt: number): string {
  if (!hex.startsWith("#") || hex.length < 7) return hex;
  const n = parseInt(hex.slice(1, 7), 16);
  const cl = (v: number) => Math.max(0, Math.min(255, v));
  return `rgb(${cl((n >> 16) + amt)},${cl(((n >> 8) & 255) + amt)},${cl((n & 255) + amt)})`;
}

export function AjoloteArt({ card, size = 90, fainted = false, view = "front", fluid = false, align = "center" }: {
  card: CardDef; size?: number; fainted?: boolean; view?: "front" | "back"; fluid?: boolean; align?: "center" | "bottom";
}) {
  const { body, gill, belly, pattern, accessory } = card;
  const back = view === "back";
  const ghost = card.id === "ax-fantasma";
  const palette: Record<string, string> = {
    K: shadeHex(body, -105), B: body, G: gill, L: belly, W: "#ffffff",
    E: ghost && !back ? "#10222e" : "#263238",
    P: ghost ? "#8fd8e8" : "#ff82a0",
  };
  // De espaldas: sin ojos, mejillas, boca ni pancita; franja dorsal de
  // branquia al centro para que se lea clarísimo que mira al rival.
  const rows = AX_SPRITE.map((row, y) => {
    if (!back) return row;
    return row.split("").map((ch, x) => {
      if (ch === "E" || ch === "P" || ch === "W") return "B";
      if (ch === "L") return "B";
      if ((x === 14 || x === 15) && y >= 3 && y <= 20 && ch === "B") return "G";
      if (y === 14 && (x === 12 || x === 17) && ch === "K") return "B";
      if (y === 15 && (x === 14 || x === 15) && ch === "K") return "G";
      return ch;
    }).join("");
  });
  // Píxeles fusionados por tramos del mismo color (SVG ligero, sin suavizar).
  const rects: Array<{ x: number; y: number; w: number; fill: string }> = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x] as string;
      if (ch === ".") { x += 1; continue; }
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w += 1;
      rects.push({ x, y, w, fill: palette[ch] ?? body });
      x += w;
    }
  });
  const patternPx = (AX_PATTERNS[pattern % AX_PATTERNS.length] ?? [])
    .filter(([x, y]) => (rows[y]?.[x] ?? ".") === "B");
  return (
    <svg
      className="pixel-sprite"
      width={fluid ? "100%" : size}
      height={fluid ? "100%" : size * 0.84}
      viewBox="0 -1 30 26"
      preserveAspectRatio={align === "bottom" ? "xMidYMax meet" : "xMidYMid meet"}
      shapeRendering="crispEdges"
      style={{ display: "block", opacity: ghost ? 0.94 : undefined, filter: fainted ? "grayscale(1) opacity(.55)" : ghost ? "drop-shadow(0 0 7px rgba(143,216,232,.95))" : undefined }}
      aria-label={card.name}
      role="img"
    >
      {rects.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={1.02} fill={r.fill} />)}
      {/* luz arriba-izquierda y sombra abajo-derecha, en píxeles */}
      <rect x={9} y={3} width={5} height={1} fill="#ffffff" opacity={0.5} />
      <rect x={8} y={4} width={3} height={1} fill="#ffffff" opacity={0.4} />
      <rect x={21} y={5} width={2} height={11} fill={shadeHex(body, -52)} opacity={0.55} />
      <rect x={9} y={21} width={12} height={1} fill={shadeHex(body, -52)} opacity={0.45} />
      <rect x={7} y={16} width={2} height={4} fill="#ffffff" opacity={0.28} />
      {patternPx.map(([x, y], i) => <rect key={`p${i}`} x={x} y={y} width={1} height={1} fill={gill} opacity={0.75} />)}
      {fainted && !back && (
        <g fill="#263238">
          <rect x={10} y={10} width={1} height={1} /><rect x={12} y={10} width={1} height={1} />
          <rect x={11} y={11} width={1} height={1} />
          <rect x={10} y={12} width={1} height={1} /><rect x={12} y={12} width={1} height={1} />
          <rect x={17} y={10} width={1} height={1} /><rect x={19} y={10} width={1} height={1} />
          <rect x={18} y={11} width={1} height={1} />
          <rect x={17} y={12} width={1} height={1} /><rect x={19} y={12} width={1} height={1} />
        </g>
      )}
      {accessoryPixels(accessory, back).map(([x, y, w, h, fill], i) => (
        <rect key={`a${i}`} x={x} y={y - 1} width={w} height={h} fill={fill} />
      ))}
    </svg>
  );
}

export function CardView({ card, level = 1, evo = 0, count, small = false, onClick, selected = false, locked = false }: {
  card: CardDef; level?: number; evo?: number; count?: number; small?: boolean; onClick?: () => void; selected?: boolean; locked?: boolean;
}) {
  const rc = RARITY_COLOR[card.rarity];
  const st = cardStats(card, level, evo);
  const shiny = card.rarity === "legendario" || card.rarity === "exotico" || card.rarity === "epico";
  const inner = (
    <div className="relative overflow-hidden rounded-md text-left" style={{
      background: card.id === "ax-fantasma"
        ? "linear-gradient(160deg, #141c33 0%, #33507a 42%, #dfefff 78%, #8fd8e8 100%)"
        : `linear-gradient(160deg, ${rc} 0%, #fff6e0 34%, #ffffff 60%, ${rc}55 100%)`,
      border: `3px solid ${selected ? "#1fb6a6" : rc}`,
      boxShadow: selected ? "0 0 0 3px #1fb6a6, 5px 5px 0 rgba(38,50,56,.35)" : shiny ? `0 0 14px ${rc}88, 5px 5px 0 rgba(38,50,56,.3)` : "4px 4px 0 rgba(38,50,56,.28)",
      padding: small ? 6 : 9, width: "100%",
    }}>
      {shiny && <div className="pointer-events-none absolute inset-0 card-shine" />}
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0">
          <div className={`font-extrabold leading-tight ${small ? "text-[11px]" : "text-[13px]"}`} style={{ color: card.id === "ax-fantasma" && !locked ? "#eaf7ff" : "#263238" }}>{locked ? "🔒 Carta sellada" : card.name}{!locked && evo > 0 ? ` ${"✨".repeat(evo)}` : ""}</div>
          <div className="text-[10px] font-bold" style={{ color: rc }}>{locked ? "Se revelará al avanzar en la historia" : `${RARITY_LABEL[card.rarity]} · ${card.type} ${card.icon}`}</div>
        </div>
        {card.kind === "ajolote" && <div className="shrink-0 rounded-full bg-[#e63946] px-1.5 py-0.5 text-[10px] font-extrabold text-white">PV {st.hp}</div>}
        {count !== undefined && count > 1 && <div className="shrink-0 rounded-full bg-[#263238] px-1.5 py-0.5 text-[10px] font-extrabold text-white">×{count}</div>}
      </div>
      <div className="my-1 flex items-center justify-center rounded-sm" style={{ background: `repeating-conic-gradient(rgba(255,255,255,.55) 0% 25%, rgba(255,255,255,.18) 0% 50%) 0 0/14px 14px, linear-gradient(180deg,#bfe9ff 0 46%,${card.body}88 46% 100%)`, minHeight: small ? 58 : 84, boxShadow: evo > 0 ? "inset 0 0 0 3px #b45cff" : "inset 0 0 0 2px rgba(38,50,56,.35)" }}>
        {locked ? <span style={{ fontSize: small ? 40 : 56 }}>🔒</span> : card.kind === "ajolote" ? <AjoloteArt card={card} size={small ? 74 : 104} /> : <span style={{ fontSize: small ? 40 : 56 }}>{card.icon}</span>}
      </div>
      {card.kind === "ajolote" ? (
        <div className={`${small ? "text-[10px]" : "text-[11px]"} font-bold text-[#37474f]`}>
          <div>⚔️ Básico {st.atk} <span className="text-[#b8860b]">({COST_BASIC}⚡)</span> · {card.icon} Poder {powerDamage(st.sp, card.powerCost)} <span className="text-[#b8860b]">({card.powerCost}⚡)</span> · ✨ {card.specialName} {specialDamage(st.sp, card.specialCost)} <span className="text-[#b8860b]">({card.specialCost}⚡)</span></div>
          {card.heal > 0 && <div className="text-[#1e9e57]">💚 Su especial cura {card.heal} PV (1 vez por duelo)</div>}
          {level > 1 && <div className="text-[#1fb6a6]">Nivel {level} {"★".repeat(level - 1)}</div>}
          {evo > 0 && <div className="text-[#b45cff]">✨ Evolución {evo === 1 ? "I" : "II"} (+{evo * 18}% stats)</div>}
        </div>
      ) : (
        <div className={`${small ? "text-[10px]" : "text-[11px]"} leading-snug text-[#37474f]`}>{locked ? "Avanza en la historia y esta carta se revelará con su explicación." : card.desc}</div>
      )}
    </div>
  );
  if (onClick) return <button type="button" onClick={onClick} aria-label={`Carta ${card.name}`} className="block w-full p-0">{inner}</button>;
  return inner;
}

// Retrato chibi pixelart: el MISMO sprite 16x20 que camina por el
// pueblo, sobre un fondo de damero. Diálogos y duelo se ven como el
// mundo, no como un dibujo vectorial aparte.
export function PersonPortrait({ look, size = 56, label }: { look: Appearance; size?: number; label?: string }) {
  return (
    <span
      role="img"
      aria-label={label ?? "Retrato"}
      style={{
        display: "block", width: size, height: size, overflow: "hidden",
        background: `repeating-conic-gradient(rgba(255,255,255,.5) 0% 25%, rgba(255,255,255,.12) 0% 50%) 0 0/12px 12px, linear-gradient(180deg,#bfe9ff 0 55%,#8fd14f 55% 100%)`,
      }}
    >
      <img
        src={charPortraitUrl(look)}
        alt=""
        draggable={false}
        style={{
          width: "100%", height: "118%", objectFit: "contain", objectPosition: "50% 0%",
          imageRendering: "pixelated", display: "block",
        }}
      />
    </span>
  );
}
