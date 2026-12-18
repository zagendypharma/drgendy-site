// store.js — مفضلة وأخيرًا شوهد في localStorage فقط (لا خادم، لا تتبّع)
const FAV_KEY = "sdg.favorites.v1";
const RECENT_KEY = "sdg.recent.v1";
const RECENT_MAX = 24;

function read(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* وضع خاص/ممتلئ: نتجاهل بهدوء */ }
}

export const favorites = {
  list: () => read(FAV_KEY),
  has: (id) => read(FAV_KEY).includes(id),
  toggle(id) {
    const list = read(FAV_KEY);
    const next = list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
    write(FAV_KEY, next);
    return next.includes(id);
  },
  clear: () => write(FAV_KEY, []),
};

export const recent = {
  list: () => read(RECENT_KEY),
  push(id) {
    const next = [id, ...read(RECENT_KEY).filter((x) => x !== id)].slice(0, RECENT_MAX);
    write(RECENT_KEY, next);
  },
  clear: () => write(RECENT_KEY, []),
};
