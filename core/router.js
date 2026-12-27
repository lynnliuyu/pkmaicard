import { CONFIG } from "../config.js";

/**
 * Lightweight hash router supporting:
 *   #/play/<slug>  (default: #/play/paodekuai; reserved: paodekuai-3p, changsha-mahjong)
 *   #/download
 *   #/hub
 *   #/dex
 *   #/rules
 */
export function parseRoute(hashStr = window.location.hash) {
  const trimmed = String(hashStr || "").trim().replace(/^#\/?/, "");
  if (!trimmed) {
    return {
      view: "play",
      slug: CONFIG.defaultGame,
      tier: null,
      query: {},
      raw: `#/play/${CONFIG.defaultGame}`,
    };
  }
  const [pathPart, queryPart = ""] = trimmed.split("?");
  const params = new URLSearchParams(queryPart);
  const query = Object.fromEntries(params.entries());
  const tier = params.get("tier") ? params.get("tier").trim().toLowerCase() : null;
  const parts = pathPart.split("/").filter(Boolean);
  const head = (parts[0] || "").toLowerCase();

  if (head === "play") {
    const slug = (parts[1] || CONFIG.defaultGame).toLowerCase();
    const suffix = queryPart ? `?${queryPart}` : "";
    return { view: "play", slug, tier, query, raw: `#/play/${slug}${suffix}` };
  }
  if (head === "download" || head === "client" || head === "desktop") {
    return { view: "download", slug: null, tier: null, query, raw: "#/download" };
  }
  if (head === "hub" || head === "lobby") {
    return { view: "hub", slug: null, tier: null, query, raw: "#/hub" };
  }
  if (head === "dex") {
    return { view: "dex", slug: null, tier: null, query, raw: "#/dex" };
  }
  if (head === "rules") {
    return {
      view: "rules",
      slug: (parts[1] || CONFIG.defaultGame).toLowerCase(),
      tier: null,
      query,
      raw: "#/rules",
    };
  }
  // Legacy anchor compatibility
  if (head === "arena") {
    const suffix = queryPart ? `?${queryPart}` : "";
    return {
      view: "play",
      slug: CONFIG.defaultGame,
      tier,
      query,
      raw: `#/play/${CONFIG.defaultGame}${suffix}`,
    };
  }
  return {
    view: "play",
    slug: CONFIG.defaultGame,
    tier,
    query,
    raw: `#/play/${CONFIG.defaultGame}`,
  };
}

export function navigate(hashPath) {
  const target = hashPath.startsWith("#") ? hashPath : `#${hashPath}`;
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = target;
  }
}

export function startRouter(onRouteChange) {
  const dispatch = () => onRouteChange(parseRoute(window.location.hash));
  window.addEventListener("hashchange", dispatch);
  dispatch();
  return () => window.removeEventListener("hashchange", dispatch);
}
