import { CONFIG } from "../config.js";

/**
 * Lightweight hash router supporting:
 *   #/play/<slug>  (default: #/play/paodekuai)
 *   #/hub
 *   #/dex
 *   #/rules
 */
export function parseRoute(hashStr = window.location.hash) {
  const raw = String(hashStr || "").trim().replace(/^#\/?/, "");
  if (!raw) {
    return { view: "play", slug: CONFIG.defaultGame, raw: `#/play/${CONFIG.defaultGame}` };
  }
  const parts = raw.split("/").filter(Boolean);
  const head = parts[0].toLowerCase();

  if (head === "play") {
    const slug = (parts[1] || CONFIG.defaultGame).toLowerCase();
    return { view: "play", slug, raw: `#/play/${slug}` };
  }
  if (head === "hub" || head === "lobby") {
    return { view: "hub", slug: null, raw: "#/hub" };
  }
  if (head === "dex") {
    return { view: "dex", slug: null, raw: "#/dex" };
  }
  if (head === "rules") {
    return { view: "rules", slug: (parts[1] || CONFIG.defaultGame).toLowerCase(), raw: "#/rules" };
  }
  // Legacy anchor compatibility
  if (head === "arena") {
    return { view: "play", slug: CONFIG.defaultGame, raw: `#/play/${CONFIG.defaultGame}` };
  }
  return { view: "play", slug: CONFIG.defaultGame, raw: `#/play/${CONFIG.defaultGame}` };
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
