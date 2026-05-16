const axios = require("axios");

const VLRGGAPI_BASE =
  process.env.VLRGGAPI_BASE?.replace(/\/$/, "") || "http://127.0.0.1:3001";

function extractMatchKeyFromPage(matchPage) {
  if (!matchPage || typeof matchPage !== "string") return null;
  const m = matchPage.match(/vlr\.gg\/(\d+)/i);
  return m ? m[1] : null;
}

function normalizeLiveSegment(m) {
  const id = m.match_id != null ? String(m.match_id) : null;
  const fromUrl = extractMatchKeyFromPage(m.match_page);
  const matchKey = id || fromUrl;
  return {
    matchKey,
    team1: m.team1 || "TBD",
    team2: m.team2 || "TBD",
    team1Score: m.score1 != null ? String(m.score1) : "",
    team2Score: m.score2 != null ? String(m.score2) : "",
    map: m.current_map || "",
    mapNumber: m.map_number || "",
    status: m.time_until_match || "",
    event: m.match_event || "",
    series: m.match_series || "",
    team1Logo: m.team1_logo || "",
    team2Logo: m.team2_logo || "",
    url:
      m.match_page && String(m.match_page).startsWith("http")
        ? m.match_page
        : m.match_page
          ? `https://www.vlr.gg${m.match_page}`
          : "",
  };
}

function normalizeUpcomingSegment(m) {
  const fromUrl = extractMatchKeyFromPage(m.match_page);
  const matchKey = fromUrl;
  return {
    matchKey,
    team1: m.team1 || "TBD",
    team2: m.team2 || "TBD",
    eta: m.time_until_match || "",
    unixTimestamp:
      typeof m.unix_timestamp === "number" ? m.unix_timestamp : null,
    event: m.match_event || "",
    series: m.match_series || "",
    url:
      m.match_page && String(m.match_page).startsWith("http")
        ? m.match_page
        : m.match_page
          ? `https://www.vlr.gg${m.match_page}`
          : "",
  };
}

async function fetchV2Match(q) {
  let data;
  try {
    const res = await axios.get(`${VLRGGAPI_BASE}/v2/match`, {
      params: { q },
      timeout: 45000,
    });
    data = res.data;
  } catch (e) {
    const err = new Error(
      e.response?.data?.detail || e.message || "VLR match request failed"
    );
    err.status = e.response?.status || 502;
    throw err;
  }
  if (data?.status !== "success" || !data.data) {
    const err = new Error(data?.data?.error || "VLR match request failed");
    err.status =
      data?.data?.status && data.data.status >= 400 ? data.data.status : 502;
    throw err;
  }
  const segments = data.data.segments;
  return Array.isArray(segments) ? segments : [];
}

async function fetchLiveMatches() {
  const segments = await fetchV2Match("live_score");
  return segments.map(normalizeLiveSegment).filter((m) => m.matchKey);
}

async function fetchUpcomingMatches() {
  const segments = await fetchV2Match("upcoming");
  return segments.map(normalizeUpcomingSegment).filter((m) => m.matchKey);
}

async function fetchSearch(q) {
  let data;
  try {
    const res = await axios.get(`${VLRGGAPI_BASE}/v2/search`, {
      params: { q },
      timeout: 30000,
    });
    data = res.data;
  } catch (e) {
    const err = new Error(e.response?.data?.detail || e.message || "VLR search failed");
    err.status = e.response?.status || 502;
    throw err;
  }
  if (data?.status !== "success" || !data.data) {
    const err = new Error("VLR search failed");
    err.status = 502;
    throw err;
  }
  const seg = data.data.segments;
  return seg?.results || { players: [], teams: [], events: [] };
}

module.exports = {
  VLRGGAPI_BASE,
  fetchLiveMatches,
  fetchUpcomingMatches,
  fetchSearch,
  extractMatchKeyFromPage,
};
