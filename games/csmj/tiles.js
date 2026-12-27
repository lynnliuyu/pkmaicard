/**
 * Pure-vector 3D Ivory-Jade Changsha Mahjong Tile Renderer (27 tiles: 万 / 筒 / 条).
 * Zero external image dependencies; pre-cached SVG strings for instant 60fps rendering.
 */

const ZH_NUM = ["一", "二", "三", "四", "五", "六", "七", "八", "九"];
const SUIT_ZH = ["万", "筒", "条"];
const SUIT_CLS = ["wan", "tong", "tiao"];

const INK_DARK = "#17202c";
const INK_RED = "#c4201f";
const INK_GREEN = "#147a4c";
const INK_BLUE = "#1d4f91";
const INK_GOLD = "#c7922c";
const IVORY = "#fcfaf2";

function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function getTileMeta(tid) {
  const t = Math.max(0, Math.min(26, Number(tid) || 0));
  const suitIdx = Math.floor(t / 9);
  const rank0 = t % 9;
  const is258 = rank0 === 1 || rank0 === 4 || rank0 === 7;
  const is159 = rank0 === 0 || rank0 === 4 || rank0 === 8;
  return {
    id: t,
    suitIdx,
    suitCls: SUIT_CLS[suitIdx],
    rank0,
    rank: rank0 + 1,
    zhNum: ZH_NUM[rank0],
    suitZh: SUIT_ZH[suitIdx],
    label: `${ZH_NUM[rank0]}${SUIT_ZH[suitIdx]}`,
    is258,
    is159,
  };
}

/**
 * Changsha Mahjong 1/5/9 Zha-Niao bird hit check.
 */
export function isBirdHit(tid) {
  const r = Number(tid) % 9;
  return r === 0 || r === 4 || r === 8;
}

function coinPip(cx, cy, r, color) {
  const innerR = (r * 0.62).toFixed(2);
  const sw = Math.max(1.3, r * 0.21).toFixed(2);
  const dotR = (r * 0.27).toFixed(2);
  const glintR = Math.max(0.7, r * 0.1).toFixed(2);
  const tickR1 = (r * 0.66).toFixed(2);
  const tickR2 = (r * 0.9).toFixed(2);
  const tickW = Math.max(0.9, r * 0.12).toFixed(2);
  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>
      <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="none" stroke="${IVORY}" stroke-width="${sw}"/>
      <line x1="${cx}" y1="${(cy - Number(tickR2)).toFixed(1)}" x2="${cx}" y2="${(cy - Number(tickR1)).toFixed(1)}" stroke="${IVORY}" stroke-width="${tickW}" stroke-linecap="round"/>
      <line x1="${cx}" y1="${(cy + Number(tickR1)).toFixed(1)}" x2="${cx}" y2="${(cy + Number(tickR2)).toFixed(1)}" stroke="${IVORY}" stroke-width="${tickW}" stroke-linecap="round"/>
      <line x1="${(cx - Number(tickR2)).toFixed(1)}" y1="${cy}" x2="${(cx - Number(tickR1)).toFixed(1)}" y2="${cy}" stroke="${IVORY}" stroke-width="${tickW}" stroke-linecap="round"/>
      <line x1="${(cx + Number(tickR1)).toFixed(1)}" y1="${cy}" x2="${(cx + Number(tickR2)).toFixed(1)}" y2="${cy}" stroke="${IVORY}" stroke-width="${tickW}" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="${dotR}" fill="${color}"/>
      <circle cx="${cx}" cy="${cy}" r="${glintR}" fill="${IVORY}"/>
    </g>`;
}

function renderOneTongSvg() {
  const petals = [];
  for (let i = 0; i < 8; i++) {
    const angle = i * 45;
    const fill = i % 2 === 0 ? INK_GREEN : INK_GOLD;
    petals.push(
      `<ellipse cx="32" cy="25.5" rx="3.1" ry="6.4" fill="${fill}" transform="rotate(${angle} 32 42)"/>`
    );
  }
  return `
    <g>
      <circle cx="32" cy="42" r="24.5" fill="${INK_BLUE}"/>
      <circle cx="32" cy="42" r="21.4" fill="none" stroke="${IVORY}" stroke-width="1.9" stroke-dasharray="3.2 2.4"/>
      <circle cx="32" cy="42" r="18.6" fill="${IVORY}"/>
      <circle cx="32" cy="42" r="17.2" fill="none" stroke="${INK_RED}" stroke-width="1.6"/>
      ${petals.join("")}
      <circle cx="32" cy="42" r="9.4" fill="${INK_RED}"/>
      <circle cx="32" cy="42" r="6.1" fill="none" stroke="${IVORY}" stroke-width="1.7"/>
      <circle cx="32" cy="42" r="2.7" fill="${INK_RED}"/>
      <circle cx="32" cy="42" r="1.1" fill="${IVORY}"/>
    </g>`;
}

function bambooStalk(cx, cy, w, h, color, angle = 0) {
  const hw = w / 2;
  const hh = h / 2;
  const pinch = hw * 0.68;
  const capY = hh * 0.62;
  const d = [
    `M 0 ${(-hh).toFixed(2)}`,
    `C ${(hw * 0.95).toFixed(2)} ${(-hh).toFixed(2)} ${hw.toFixed(2)} ${(-capY).toFixed(2)} ${pinch.toFixed(2)} 0`,
    `C ${hw.toFixed(2)} ${capY.toFixed(2)} ${(hw * 0.95).toFixed(2)} ${hh.toFixed(2)} 0 ${hh.toFixed(2)}`,
    `C ${(-hw * 0.95).toFixed(2)} ${hh.toFixed(2)} ${(-hw).toFixed(2)} ${capY.toFixed(2)} ${(-pinch).toFixed(2)} 0`,
    `C ${(-hw).toFixed(2)} ${(-capY).toFixed(2)} ${(-hw * 0.95).toFixed(2)} ${(-hh).toFixed(2)} 0 ${(-hh).toFixed(2)} Z`,
  ].join(" ");

  const nodeW = (pinch * 1.05).toFixed(2);
  const hlY1 = (-hh * 0.56).toFixed(2);
  const hlY2 = (-hh * 0.14).toFixed(2);
  const hlY3 = (hh * 0.14).toFixed(2);
  const hlY4 = (hh * 0.56).toFixed(2);
  const sw = Math.max(1.1, w * 0.15).toFixed(2);
  const tf = angle ? `translate(${cx} ${cy}) rotate(${angle})` : `translate(${cx} ${cy})`;

  return `
    <g transform="${tf}">
      <path d="${d}" fill="${color}"/>
      <line x1="${(-Number(nodeW)).toFixed(2)}" y1="0" x2="${nodeW}" y2="0" stroke="${IVORY}" stroke-width="${sw}" stroke-linecap="round"/>
      <line x1="0" y1="${hlY1}" x2="0" y2="${hlY2}" stroke="${IVORY}" stroke-width="${(Number(sw) * 0.85).toFixed(2)}" stroke-linecap="round"/>
      <line x1="0" y1="${hlY3}" x2="0" y2="${hlY4}" stroke="${IVORY}" stroke-width="${(Number(sw) * 0.85).toFixed(2)}" stroke-linecap="round"/>
    </g>`;
}

/**
 * Auspicious Jade Sparrow / Peacock Totem (一条 · 幺鸡)
 */
function renderOneTiaoSvg() {
  return `
    <g>
      <!-- Graceful fanned jade & gold tail feathers -->
      <path d="M35 45 C47 47 56 56 54 67 C48 67 42 62 34 55 Z" fill="${INK_GREEN}"/>
      <path d="M33 49 C43 56 49 66 44 75 C38 72 34 65 29 56 Z" fill="${INK_BLUE}"/>
      <path d="M29 53 C34 63 35 72 28 77 C24 72 24 64 24 55 Z" fill="${INK_GREEN}"/>
      <circle cx="48.5" cy="61.5" r="2.2" fill="${INK_GOLD}"/>
      <circle cx="40.5" cy="68.5" r="2.1" fill="${INK_GOLD}"/>
      <circle cx="28.5" cy="71.5" r="1.9" fill="${INK_RED}"/>
      <!-- Plump jade bird body -->
      <path d="M22 33 C25 25 34 24 38 31 C42 38 39 51 30 56 C21 60 13 53 15 44 C16 38 19 36 22 33 Z" fill="${INK_GREEN}"/>
      <!-- Sculpted crimson & ivory wing -->
      <path d="M23 38 C31 35 37 40 35 48 C31 52 22 52 19 46 C18 42 20 39 23 38 Z" fill="${INK_RED}"/>
      <path d="M22 43 C27 41 31 43 32 46" fill="none" stroke="${IVORY}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M21 47 C25 46 29 47 30 49" fill="none" stroke="${INK_GOLD}" stroke-width="1.3" stroke-linecap="round"/>
      <!-- Head, red crest & golden beak -->
      <circle cx="26.5" cy="23.5" r="7.5" fill="${INK_GREEN}"/>
      <path d="M25 16 C27 10 33 10 35 14 C32 14.5 31 16 30 18 Z" fill="${INK_RED}"/>
      <path d="M23 16.5 C24 11.5 28 10 30 13.5 Z" fill="${INK_GOLD}"/>
      <path d="M19.5 23 L12.5 25.5 L19.8 27.6 Z" fill="${INK_GOLD}"/>
      <circle cx="24" cy="22.5" r="2.1" fill="${IVORY}"/>
      <circle cx="23.6" cy="22.5" r="1.1" fill="${INK_DARK}"/>
      <!-- Delicate perched feet -->
      <path d="M22 56 L19 66 M19 66 L14 68 M19 66 L22 69" fill="none" stroke="${INK_GOLD}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M27 56 L26 65 M26 65 L22 67" fill="none" stroke="${INK_GOLD}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
}

function buildTileInnerSvg(tid) {
  const { suitIdx, rank0, zhNum } = getTileMeta(tid);

  // 0..8: 万 (Wan)
  if (suitIdx === 0) {
    const topEl =
      rank0 === 0
        ? `<path d="M14 26 Q32 23.5 50 26.5 L48.5 31.5 Q32 29.5 15.5 31.5 Z" fill="${INK_DARK}"/>`
        : `<text x="32" y="34.5" text-anchor="middle" font-size="30" font-weight="800" fill="${INK_DARK}" stroke="${INK_DARK}" stroke-width="0.55" font-family="'Songti SC','STSong','Noto Serif SC','Kaiti SC','SimSun',serif">${zhNum}</text>`;
    return `
      ${topEl}
      <text x="32" y="70.5" text-anchor="middle" font-size="31" font-weight="800" fill="${INK_RED}" stroke="${INK_RED}" stroke-width="0.5" font-family="'Songti SC','STSong','Noto Serif SC','Kaiti SC','SimSun',serif">萬</text>
    `;
  }

  // 9..17: 筒 (Tong / Circles)
  if (suitIdx === 1) {
    switch (rank0) {
      case 0:
        return renderOneTongSvg();
      case 1:
        return coinPip(32, 23, 14.5, INK_GREEN) + coinPip(32, 61, 14.5, INK_BLUE);
      case 2:
        return (
          coinPip(16.5, 18.5, 10.6, INK_BLUE) +
          coinPip(32, 42, 10.6, INK_RED) +
          coinPip(47.5, 65.5, 10.6, INK_GREEN)
        );
      case 3:
        return (
          coinPip(19, 23.5, 11.4, INK_BLUE) +
          coinPip(45, 23.5, 11.4, INK_GREEN) +
          coinPip(19, 60.5, 11.4, INK_GREEN) +
          coinPip(45, 60.5, 11.4, INK_BLUE)
        );
      case 4:
        return (
          coinPip(17, 19.5, 9.6, INK_BLUE) +
          coinPip(47, 19.5, 9.6, INK_GREEN) +
          coinPip(32, 42, 10.2, INK_RED) +
          coinPip(17, 64.5, 9.6, INK_GREEN) +
          coinPip(47, 64.5, 9.6, INK_BLUE)
        );
      case 5:
        return (
          coinPip(20, 17, 9.5, INK_GREEN) +
          coinPip(44, 17, 9.5, INK_GREEN) +
          coinPip(20, 47.5, 9.5, INK_RED) +
          coinPip(44, 47.5, 9.5, INK_RED) +
          coinPip(20, 69, 9.5, INK_RED) +
          coinPip(44, 69, 9.5, INK_RED)
        );
      case 6:
        return (
          coinPip(15, 24, 8.2, INK_GREEN) +
          coinPip(32, 18.5, 8.2, INK_GREEN) +
          coinPip(49, 13, 8.2, INK_GREEN) +
          coinPip(20, 48.5, 9.2, INK_RED) +
          coinPip(44, 48.5, 9.2, INK_RED) +
          coinPip(20, 69.5, 9.2, INK_RED) +
          coinPip(44, 69.5, 9.2, INK_RED)
        );
      case 7:
        return [14, 32.5, 51, 69.5]
          .map((y) => coinPip(20, y, 8.2, INK_BLUE) + coinPip(44, y, 8.2, INK_BLUE))
          .join("");
      case 8: {
        const rows = [
          [17, INK_GREEN],
          [42, INK_RED],
          [67, INK_BLUE],
        ];
        return rows
          .map(
            ([y, c]) =>
              coinPip(13.5, y, 8.1, c) + coinPip(32, y, 8.1, c) + coinPip(50.5, y, 8.1, c)
          )
          .join("");
      }
      default:
        return "";
    }
  }

  // 18..26: 条 (Tiao / Bamboo)
  switch (rank0) {
    case 0:
      return renderOneTiaoSvg();
    case 1:
      return bambooStalk(32, 23, 11.5, 29, INK_BLUE) + bambooStalk(32, 61, 11.5, 29, INK_GREEN);
    case 2:
      return (
        bambooStalk(32, 22.5, 10.4, 27.5, INK_BLUE) +
        bambooStalk(19.5, 60.5, 10.4, 27.5, INK_GREEN) +
        bambooStalk(44.5, 60.5, 10.4, 27.5, INK_GREEN)
      );
    case 3:
      return (
        bambooStalk(20, 23, 10.4, 27.5, INK_BLUE) +
        bambooStalk(44, 23, 10.4, 27.5, INK_GREEN) +
        bambooStalk(20, 61, 10.4, 27.5, INK_GREEN) +
        bambooStalk(44, 61, 10.4, 27.5, INK_BLUE)
      );
    case 4:
      return (
        bambooStalk(15, 23, 9, 25.5, INK_GREEN) +
        bambooStalk(49, 23, 9, 25.5, INK_BLUE) +
        bambooStalk(32, 42, 9.4, 26.5, INK_RED) +
        bambooStalk(15, 61, 9, 25.5, INK_BLUE) +
        bambooStalk(49, 61, 9, 25.5, INK_GREEN)
      );
    case 5:
      return (
        bambooStalk(15.5, 23, 8.8, 26.5, INK_GREEN) +
        bambooStalk(32, 23, 8.8, 26.5, INK_GREEN) +
        bambooStalk(48.5, 23, 8.8, 26.5, INK_GREEN) +
        bambooStalk(15.5, 61, 8.8, 26.5, INK_GREEN) +
        bambooStalk(32, 61, 8.8, 26.5, INK_GREEN) +
        bambooStalk(48.5, 61, 8.8, 26.5, INK_GREEN)
      );
    case 6:
      return (
        bambooStalk(32, 15.5, 8.4, 20.5, INK_RED) +
        bambooStalk(15.5, 42.5, 8.4, 20.5, INK_BLUE) +
        bambooStalk(32, 42.5, 8.4, 20.5, INK_BLUE) +
        bambooStalk(48.5, 42.5, 8.4, 20.5, INK_BLUE) +
        bambooStalk(15.5, 69, 8.4, 20.5, INK_GREEN) +
        bambooStalk(32, 69, 8.4, 20.5, INK_GREEN) +
        bambooStalk(48.5, 69, 8.4, 20.5, INK_GREEN)
      );
    case 7:
      // Signature M / W symmetrical slanted bamboo formation for 八条
      return (
        bambooStalk(12.5, 23, 7.8, 26, INK_GREEN) +
        bambooStalk(51.5, 23, 7.8, 26, INK_GREEN) +
        bambooStalk(24.5, 24, 7.6, 24.5, INK_BLUE, 25) +
        bambooStalk(39.5, 24, 7.6, 24.5, INK_BLUE, -25) +
        bambooStalk(12.5, 61, 7.8, 26, INK_GREEN) +
        bambooStalk(51.5, 61, 7.8, 26, INK_GREEN) +
        bambooStalk(24.5, 60, 7.6, 24.5, INK_BLUE, -25) +
        bambooStalk(39.5, 60, 7.6, 24.5, INK_BLUE, 25)
      );
    case 8:
      return [16, 42, 68]
        .map(
          (y) =>
            bambooStalk(15, y, 8.2, 20.5, INK_GREEN) +
            bambooStalk(32, y, 8.2, 20.5, INK_RED) +
            bambooStalk(49, y, 8.2, 20.5, INK_BLUE)
        )
        .join("");
    default:
      return "";
  }
}

const SVG_CACHE = Array.from({ length: 27 }, (_, tid) => {
  return `<svg class="mj3d-svg" viewBox="0 0 64 84" aria-hidden="true">${buildTileInnerSvg(tid)}</svg>`;
});

export function renderTileSvg(tid) {
  const idx = Math.max(0, Math.min(26, Number(tid) || 0));
  return SVG_CACHE[idx];
}

/**
 * Render a 3D Ivory-Jade Porcelain Mahjong Tile.
 * variants: "hand" | "river" | "meld" | "mini" | "bird"
 */
export function renderMahjongTile(
  tid,
  {
    variant = "hand",
    playable = false,
    dimmed = false,
    selected = false,
    drawn = false,
    claimed = false,
    latest = false,
    back = false,
    show258 = true,
    tileIdx = null,
    birdHit = false,
  } = {}
) {
  if (back) {
    return `<span class="mj3d mj3d-${variant} is-back" aria-label="暗牌"><span class="mj3d-back-emblem" aria-hidden="true"></span></span>`;
  }

  const m = getTileMeta(tid);
  const classes = [
    "mj3d",
    `mj3d-${variant}`,
    `suit-${m.suitCls}`,
    playable ? "is-playable" : "",
    dimmed ? "is-dimmed" : "",
    selected ? "is-selected" : "",
    drawn ? "is-drawn" : "",
    claimed ? "is-claimed" : "",
    latest ? "is-latest" : "",
    birdHit ? "is-bird-hit" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const interactive = playable
    ? ` data-tile="${m.id}"${tileIdx !== null ? ` data-tidx="${tileIdx}"` : ""} role="button" tabindex="0" aria-pressed="${selected}" aria-label="${esc(m.label)}"`
    : ` aria-label="${esc(m.label)}"`;

  const badge258 =
    show258 && m.is258 && (variant === "hand" || variant === "bird")
      ? `<span class="mj3d-258" aria-hidden="true">将</span>`
      : "";

  const latestPointer = latest
    ? `<span class="mj3d-latest-arrow" aria-hidden="true">▼</span>`
    : "";

  return `<span class="${classes}"${interactive} title="${esc(m.label)}">
    ${latestPointer}
    <span class="mj3d-face">
      ${badge258}
      ${renderTileSvg(m.id)}
    </span>
  </span>`;
}
