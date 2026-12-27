/**
 * Extensible multi-game registry.
 * 1 project = 1 evolution family, named `中文名（英文名 · 版本）`.
 * Adding a future web-playable game only requires adding a module under games/<slug>/ and flipping status to "live".
 */
export const GAMES = [
  {
    slug: "paodekuai",
    projectCode: "PDK",
    title: "跑得快（2人）",
    shortTitle: "跑得快",
    subtitle: "2 人 16 张经典规则",
    status: "live",
    clientStatus: "live",
    statusLabel: "在线可挑战",
    shortStatusLabel: "在线",
    engineName: "PDK2P-Zero v3-Cal",
    evolutionLine: "妙蛙进化系",
    icon: "assets/art/pkm-ai-pdk-icon.png",
    accent: "#164034",
    accentSoft: "#e0f5ec",
    formatTag: "18 局制",
    tags: ["PDK2P-Zero v3-Cal", "2 人 16 张", "有牌必管", "报单必大", "支持甩尾"],
    summary:
      "面向经典 2 人 16 张跑得快规则打造的妙蛙进化系博弈对手。旗舰版已全面升级为 PDK2P-Zero v3-Cal 校准引擎，网页端即开即战 18 局，桌面端同步提供完整记牌与复盘分析。",
    route: "#/play/paodekuai",
    defaultModel: "master",
    models: [
      {
        id: "standard",
        dex: "#001",
        codename: "Bulbasaur",
        zhName: "妙蛙种子",
        edition: "标准版",
        tierLabel: "标准版",
        displayName: "妙蛙种子（Bulbasaur · 标准版）",
        shortLabel: "妙蛙种子 · 标准版",
        art: "assets/art/bulbasaur-pdk.webp",
        artKind: "artwork",
        tagline: "节奏明快、风格稳健，适合热身切磋与常规 18 局实战练习。",
        badge: "标准版",
        crest: "leaf",
        accent: "#287654",
        accentSoft: "#e4f4ec",
        route: "#/play/paodekuai?tier=standard",
      },
      {
        id: "master",
        dex: "#003",
        codename: "Venusaur",
        zhName: "妙蛙花",
        edition: "旗舰版 · v3-Cal",
        tierLabel: "旗舰版",
        displayName: "妙蛙花（Venusaur · 旗舰版）",
        shortLabel: "妙蛙花 · 旗舰版",
        art: "assets/art/venusaur-pdk.webp",
        artKind: "artwork",
        tagline:
          "已升级为 PDK2P-Zero v3-Cal 旗舰校准引擎，擅长关键牌权压制、报单防单与残局精算。",
        badge: "PDK2P-Zero v3-Cal",
        crest: "bloom",
        accent: "#164034",
        accentSoft: "#e0f5ec",
        route: "#/play/paodekuai?tier=master",
      },
    ],
    loader: () => import("../games/paodekuai/table.js"),
  },
  {
    slug: "paodekuai-3p",
    projectCode: "PDK-3P",
    title: "3人跑得快",
    shortTitle: "3人跑得快",
    subtitle: "3 人 48 张零盲规则",
    status: "live",
    clientStatus: "live",
    statusLabel: "在线可挑战",
    shortStatusLabel: "在线",
    webStatusLabel: "在线可挑战",
    engineName: "PDK3P-Zero v2",
    dexId: "#002",
    codename: "Ivysaur",
    cnName: "妙蛙草",
    zhName: "妙蛙草",
    edition: "3人在线版",
    displayName: "妙蛙草（Ivysaur · 3人在线版）",
    evolutionLine: "妙蛙进化系",
    icon: "assets/art/pkm-ai-pdk-icon.png",
    art: "assets/showcase/pdk-3p-ui.png",
    artKind: "screenshot",
    accent: "#0e6b4e",
    accentSoft: "#e0f5ec",
    crestType: "leaf",
    formatTag: "3 人 48 张",
    tags: ["PDK3P-Zero v2", "48 张零盲记牌", "报单防单", "潜炸预警"],
    summary:
      "搭载 PDK3P-Zero v2 三人零先验强化学习引擎，48 张无底牌精确记牌与上/下家博弈推演，现已开放网页在线挑战与 PKM-AI-PDK v1.1.13 桌面端实装。",
    dexSummary:
      "妙蛙进化系三人专精模型，聚焦三方牌权流转、上家顶牌防单与多候选策略置信度分析。",
    route: "#/play/paodekuai-3p",
    downloadRoute: "#/download",
    loader: () => import("../games/paodekuai3p/table.js"),
  },
  {
    slug: "changsha-mahjong",
    projectCode: "CSMJ",
    title: "长沙麻将",
    shortTitle: "长沙麻将",
    subtitle: "258 将 · 起手胡 · 扎鸟",
    status: "live",
    clientStatus: "beta",
    statusLabel: "在线可挑战",
    shortStatusLabel: "在线",
    webStatusLabel: "在线可挑战",
    engineName: "CSMJ-Zero v2",
    dexId: "#009",
    codename: "Blastoise",
    cnName: "水箭龟",
    zhName: "水箭龟",
    edition: "4人在线版",
    displayName: "水箭龟（Blastoise · 4人在线版）",
    evolutionLine: "杰尼龟进化系",
    art: "assets/showcase/csmj-ui.png",
    artKind: "screenshot",
    accent: "#1d4f6e",
    accentSoft: "#e6f2fa",
    crestType: "water",
    formatTag: "4 人 108 张",
    tags: ["CSMJ-Zero v2", "起手胡 / 海底捞", "扎鸟算番", "碰杠决策"],
    summary:
      "基于 CSMJ-Zero v2 纯零先验强化学习引擎，完整支持 258 将、起手胡、海底捞月、扎鸟算番与毫秒级听牌向听提示。现已开放网页在线挑战与桌面端内测。",
    dexSummary:
      "杰尼龟进化系麻将博弈引擎，专注长沙麻将四家牌河推理、攻守平衡与番型期望最大化。",
    route: "#/play/changsha-mahjong",
    downloadRoute: "#/download",
    loader: () => import("../games/csmj/table.js"),
  },
  {
    slug: "doudizhu",
    projectCode: "DDZ",
    title: "斗地主",
    shortTitle: "斗地主",
    subtitle: "三人叫抢与协同博弈",
    status: "upcoming",
    clientStatus: "planned",
    statusLabel: "规划中",
    shortStatusLabel: "规划中",
    dexId: "#006",
    codename: "Charizard",
    cnName: "喷火龙",
    zhName: "喷火龙",
    edition: "规划中",
    displayName: "喷火龙（Charizard · 规划中）",
    evolutionLine: "小火龙进化系",
    art: "assets/art/charizard-ddz.webp",
    artKind: "artwork",
    accent: "#b8552a",
    accentSoft: "#fbefe9",
    crestType: "prism",
    formatTag: "三人局",
    tags: ["三人对抗", "农民协作", "叫抢策略"],
    summary:
      "探索三人不完全信息纸牌中的农民默契配合、控顶传牌与地主全局规划。",
    dexSummary:
      "小火龙进化系代号项目，专注三人斗地主中的隐式协作推理与多阶段叫牌博弈。",
    route: "#/hub",
    loader: null,
  },
  {
    slug: "poker",
    projectCode: "DZPK",
    title: "德州扑克",
    shortTitle: "德州",
    subtitle: "筹码管理与节奏博弈",
    status: "upcoming",
    clientStatus: "planned",
    statusLabel: "规划中",
    shortStatusLabel: "规划中",
    dexId: "#094",
    codename: "Gengar",
    cnName: "耿鬼",
    zhName: "耿鬼",
    edition: "规划中",
    displayName: "耿鬼（Gengar · 规划中）",
    evolutionLine: "鬼斯 → 鬼斯通 → 耿鬼",
    art: "assets/art/gengar-dzpk.webp",
    artKind: "artwork",
    accent: "#4c3575",
    accentSoft: "#f1edf8",
    crestType: "hex",
    formatTag: "单挑局",
    tags: ["范围平衡", "风格多变", "筹码深度"],
    summary:
      "围绕单挑与浅深筹码场景打造更具个性与节奏变化的不完全信息博弈体验。",
    dexSummary:
      "耿鬼进化系代号项目，探索不同松紧节奏与范围平衡的风格化对手设计。",
    route: "#/hub",
    loader: null,
  },
  {
    slug: "chess",
    projectCode: "XQ",
    title: "象棋残局",
    shortTitle: "象棋",
    subtitle: "经典棋类与残局演练",
    status: "upcoming",
    clientStatus: "planned",
    statusLabel: "规划中",
    shortStatusLabel: "规划中",
    dexId: "#448",
    codename: "Lucario",
    cnName: "路卡利欧",
    zhName: "路卡利欧",
    edition: "规划中",
    displayName: "路卡利欧（Lucario · 规划中）",
    evolutionLine: "利欧路 → 路卡利欧",
    art: "assets/art/lucario-xq.webp",
    artKind: "artwork",
    accent: "#224a6e",
    accentSoft: "#e6f0f8",
    crestType: "diamond",
    formatTag: "残局题",
    tags: ["完全信息", "经典定式", "复盘解析"],
    summary:
      "面向经典棋类残局与战术推演，提供轻量在线拆解、着法对照与练习体验。",
    dexSummary:
      "路卡利欧进化系代号项目，聚焦完全信息棋类中的精确杀法与残局求解。",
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
  const zhName = game.zhName || game.cnName || game.title;
  const codename = game.codename || game.title;
  const edition = game.edition || game.shortStatusLabel || game.statusLabel || "";
  return [
    {
      id: "default",
      dex: game.dexId || "",
      codename,
      zhName,
      edition,
      tierLabel: edition,
      displayName:
        game.displayName || `${zhName}（${codename}${edition ? ` · ${edition}` : ""}）`,
      shortLabel: edition ? `${zhName} · ${edition}` : zhName,
      art: game.art || "",
      artKind: game.artKind || "artwork",
      tagline: game.dexSummary || game.summary || "",
      badge: game.engineName || "",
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
 * Crisp geometric SVG crests — original minimal emblems.
 */
export function renderCrestSvg(crestType, color = "#164034", size = 30) {
  const s = Number(size) || 30;
  if (crestType === "leaf") {
    return `<svg viewBox="0 0 36 36" width="${s}" height="${s}" fill="none" aria-hidden="true">
      <path d="M9 27C9 15.5 16 8 27 8C27 19.5 19.5 27 9 27Z" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M9 27L21.5 14.5" stroke="${color}" stroke-width="1.9" stroke-linecap="round"/>
    </svg>`;
  }
  if (crestType === "bloom") {
    return `<svg viewBox="0 0 36 36" width="${s}" height="${s}" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="5" fill="${color}" fill-opacity="0.24" stroke="${color}" stroke-width="2"/>
      <path d="M18 5.5C21 9 21 12 18 13C15 12 15 9 18 5.5ZM30.5 18C27 21 24 21 23 18C24 15 27 15 30.5 18ZM18 30.5C15 27 15 24 18 23C21 24 21 27 18 30.5ZM5.5 18C9 15 12 15 13 18C12 21 9 21 5.5 18Z" stroke="${color}" stroke-width="1.9" stroke-linejoin="round"/>
    </svg>`;
  }
  if (crestType === "water") {
    return `<svg viewBox="0 0 36 36" width="${s}" height="${s}" fill="none" aria-hidden="true">
      <path d="M18 6C18 6 27 15.8 27 21.5C27 26.5 23 30 18 30C13 30 9 26.5 9 21.5C9 15.8 18 6 18 6Z" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M14 22.5C15 24.4 16.7 25.5 19 25.5" stroke="${color}" stroke-width="1.9" stroke-linecap="round"/>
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
