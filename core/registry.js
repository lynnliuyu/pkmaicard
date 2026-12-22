/**
 * Extensible multi-game registry.
 * Adding a future game only requires adding a module under games/<slug>/ and one entry here.
 */
export const GAMES = [
  {
    slug: "paodekuai",
    title: "跑得快",
    shortTitle: "跑得快",
    subtitle: "2 人 16 张经典规则",
    status: "live",
    statusLabel: "在线可挑战",
    accent: "#164034",
    accentSoft: "#e0f5ec",
    formatTag: "18 局制",
    tags: ["2 人 16 张", "有牌必管", "报单必大", "支持甩尾"],
    summary:
      "面向经典 2 人 16 张跑得快规则打造的在线博弈对手，双档模型自由切换，覆盖热身切磋与残局精算对决。",
    route: "#/play/paodekuai",
    defaultModel: "master",
    models: [
      {
        id: "standard",
        dex: "#005",
        codename: "Charmeleon",
        zhName: "火恐龙",
        tierLabel: "标准档",
        shortLabel: "标准",
        tagline: "节奏明快，适合热身与常规实战切磋",
        badge: "标准档",
        crest: "ember",
        accent: "#b8552a",
        accentSoft: "#fbefe9",
        route: "#/play/paodekuai?tier=standard",
      },
      {
        id: "master",
        dex: "#006",
        codename: "Charizard",
        zhName: "喷火龙",
        tierLabel: "旗舰档",
        shortLabel: "旗舰",
        tagline: "擅长关键压制、报单防单与残局精算",
        badge: "旗舰档",
        crest: "flame",
        accent: "#164034",
        accentSoft: "#e0f5ec",
        route: "#/play/paodekuai?tier=master",
      },
    ],
    loader: () => import("../games/paodekuai/table.js"),
  },
  {
    slug: "doudizhu",
    title: "斗地主",
    shortTitle: "斗地主",
    subtitle: "三人叫抢与协同博弈",
    status: "upcoming",
    statusLabel: "筹备中",
    codename: "Mewtwo",
    cnName: "超梦",
    dexId: "#150",
    accent: "#4f3f7a",
    accentSoft: "#efeaf9",
    crestType: "prism",
    formatTag: "三人局",
    tags: ["三人对抗", "农民协作", "叫抢策略"],
    summary:
      "探索三人不完全信息纸牌中的农民默契配合、控顶传牌与地主全局规划。",
    dexSummary:
      "超能系代号项目，专注三人斗地主中的隐式协作推理与多阶段叫牌博弈。",
    route: "#/hub",
    loader: null,
  },
  {
    slug: "poker",
    title: "德州扑克",
    shortTitle: "德州",
    subtitle: "筹码管理与节奏博弈",
    status: "upcoming",
    statusLabel: "筹备中",
    codename: "Gengar",
    cnName: "耿鬼",
    dexId: "#094",
    accent: "#2d3748",
    accentSoft: "#eceef2",
    crestType: "hex",
    formatTag: "单挑局",
    tags: ["范围平衡", "风格多变", "筹码深度"],
    summary:
      "围绕单挑与浅深筹码场景打造更具个性与节奏变化的不完全信息博弈体验。",
    dexSummary:
      "幽灵系代号项目，探索不同松紧节奏与诈唬频率的风格化对手设计。",
    route: "#/hub",
    loader: null,
  },
  {
    slug: "chess",
    title: "象棋残局",
    shortTitle: "象棋",
    subtitle: "经典棋类与残局演练",
    status: "upcoming",
    statusLabel: "筹备中",
    codename: "Lucario",
    cnName: "路卡利欧",
    dexId: "#448",
    accent: "#224a6e",
    accentSoft: "#e6f0f8",
    crestType: "diamond",
    formatTag: "残局题",
    tags: ["完全信息", "经典定式", "复盘解析"],
    summary:
      "面向经典棋类残局与战术推演，提供轻量在线拆解、着法对照与练习体验。",
    dexSummary:
      "格斗钢系代号项目，聚焦完全信息棋类中的精确杀法与残局求解。",
    route: "#/hub",
    loader: null,
  },
];

export function getGameBySlug(slug) {
  return GAMES.find((g) => g.slug === slug) || null;
}

export function getLiveGames() {
  return GAMES.filter((g) => g.status === "live");
}

export function getGameModels(game) {
  if (!game) return [];
  if (Array.isArray(game.models) && game.models.length > 0) {
    return game.models;
  }
  return [
    {
      id: "default",
      dex: game.dexId || "",
      codename: game.codename || game.title,
      zhName: game.cnName || game.title,
      tierLabel: "",
      shortLabel: "",
      tagline: game.dexSummary || game.summary || "",
      badge: "",
      crest: game.crestType || "diamond",
      accent: game.accent || "#164034",
      accentSoft: game.accentSoft || "#e0f5ec",
      route: game.route || "#/hub",
    },
  ];
}

export function getDefaultModel(game) {
  const models = getGameModels(game);
  if (models.length === 0) return null;
  if (game?.defaultModel) {
    const found = models.find((m) => m.id === game.defaultModel);
    if (found) return found;
  }
  return models[models.length - 1];
}

export function getModelByTier(game, tierId) {
  const models = getGameModels(game);
  if (models.length === 0) return null;
  if (tierId) {
    const normalized = String(tierId).trim().toLowerCase();
    const match = models.find((m) => m.id.toLowerCase() === normalized);
    if (match) return match;
  }
  return getDefaultModel(game);
}

/**
 * Crisp geometric SVG crests — original minimal emblems, zero copyrighted art.
 */
export function renderCrestSvg(crestType, color = "#164034", size = 30) {
  const s = Number(size) || 30;
  if (crestType === "ember") {
    return `<svg viewBox="0 0 36 36" width="${s}" height="${s}" fill="none" aria-hidden="true">
      <path d="M18 4.5L27.5 19.2C27.5 25.4 23.3 30.5 18 30.5C12.7 30.5 8.5 25.4 8.5 19.2L18 4.5Z" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="18,14.5 22.8,21.5 18,26.8 13.2,21.5" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>
      <line x1="18" y1="8.5" x2="18" y2="12" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }
  if (crestType === "flame") {
    return `<svg viewBox="0 0 36 36" width="${s}" height="${s}" fill="none" aria-hidden="true">
      <path d="M18 4C22.5 10.2 28 14.2 28 21.2C28 27 23.5 31.5 18 31.5C12.5 31.5 8 27 8 21.2C8 16.5 10.7 13 13 10.8C13.2 13.7 14.8 15.2 15.8 15.8C15.4 11.4 16.5 7.4 18 4Z" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M18 19C20.2 21.4 21.6 23.1 21.6 25.5C21.6 27.6 20 29.2 18 29.2C16 29.2 14.4 27.6 14.4 25.5C14.4 23.1 15.8 21.4 18 19Z" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="1.6"/>
    </svg>`;
  }
  if (crestType === "prism") {
    return `<svg viewBox="0 0 36 36" width="${s}" height="${s}" fill="none" aria-hidden="true">
      <polygon points="18,4 31,18 18,32 5,18" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="18" cy="18" r="5" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="1.8"/>
      <line x1="18" y1="4" x2="18" y2="13" stroke="${color}" stroke-width="1.6"/>
      <line x1="18" y1="23" x2="18" y2="32" stroke="${color}" stroke-width="1.6"/>
    </svg>`;
  }
  if (crestType === "hex") {
    return `<svg viewBox="0 0 36 36" width="${s}" height="${s}" fill="none" aria-hidden="true">
      <polygon points="18,4 30,11 30,25 18,32 6,25 6,11" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M12 18L18 12L24 18L18 24Z" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="1.7" stroke-linejoin="round"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 36 36" width="${s}" height="${s}" fill="none" aria-hidden="true">
    <rect x="7" y="7" width="22" height="22" rx="4" stroke="${color}" stroke-width="2.2"/>
    <path d="M18 11V25M11 18H25" stroke="${color}" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="18" cy="18" r="4" fill="${color}" fill-opacity="0.2"/>
  </svg>`;
}
