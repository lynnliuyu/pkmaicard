import { CONFIG } from "../config.js";
import { getGameBySlug, getGameModels } from "./registry.js";

const API_BASE = String(CONFIG.apiBaseUrl || "").replace(/\/+$/, "");

function getFallbackModels() {
  const game = getGameBySlug(CONFIG.defaultGame);
  return getGameModels(game).map((m) => ({
    id: m.id,
    dex: m.dex,
    codename: m.codename,
    zhName: m.zhName,
    edition: m.edition,
    tierLabel: m.tierLabel,
    displayName: m.displayName,
    shortLabel: m.shortLabel,
    art: m.art,
    tagline: m.tagline,
    badge: m.badge,
    crest: m.crest,
  }));
}

async function request(method, path, body, timeoutMs = 15000) {
  if (!API_BASE) {
    throw new Error("对局服务地址未配置");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.detail || `服务暂不可用（HTTP ${res.status}）`);
      err.status = res.status;
      throw err;
    }
    return data;
  } catch (err) {
    if (err && err.name === "AbortError") {
      throw new Error("网络请求超时，请稍后重试");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  health() {
    return request("GET", "/health", undefined, 8000);
  },
  async getModels() {
    try {
      const data = await request("GET", "/public/models", undefined, 6000);
      if (data && Array.isArray(data.models) && data.models.length > 0) {
        return data;
      }
      return { models: getFallbackModels(), fallback: true };
    } catch {
      return { models: getFallbackModels(), fallback: true };
    }
  },
  newMatch(modelTier = "master") {
    return request("POST", "/public/match/new", { model_tier: modelTier });
  },
  play(sessionId, cards, passTurn = false) {
    return request("POST", `/public/match/${encodeURIComponent(sessionId)}/play`, {
      cards,
      pass_turn: Boolean(passTurn),
    });
  },
  nextRound(sessionId) {
    return request("POST", `/public/match/${encodeURIComponent(sessionId)}/next_round`, {});
  },
  getReplay(sessionId, roundNum) {
    return request(
      "GET",
      `/public/match/${encodeURIComponent(sessionId)}/replay/${encodeURIComponent(roundNum)}`,
      undefined,
      10000
    );
  },
  pdk3pNew() {
    return request("POST", "/public/pdk3p/new", {});
  },
  pdk3pState(sessionId) {
    return request("GET", `/public/pdk3p/state/${encodeURIComponent(sessionId)}`, undefined, 10000);
  },
  pdk3pPlay(sessionId, cardIds, passTurn = false) {
    return request("POST", "/public/pdk3p/play", {
      session_id: sessionId,
      card_ids: Array.isArray(cardIds) ? cardIds : [],
      pass_turn: Boolean(passTurn),
    });
  },
  pdk3pNextRound(sessionId) {
    return request("POST", "/public/pdk3p/next_round", { session_id: sessionId });
  },
  csmjNew(preset = "jj_match_default") {
    return request("POST", "/public/csmj/new", { preset });
  },
  csmjState(sessionId) {
    return request("GET", `/public/csmj/state/${encodeURIComponent(sessionId)}`, undefined, 10000);
  },
  csmjAction(sessionId, action) {
    return request("POST", "/public/csmj/action", {
      session_id: sessionId,
      action: Number(action),
    });
  },
  csmjNextRound(sessionId) {
    return request("POST", "/public/csmj/next_round", { session_id: sessionId });
  },
};
