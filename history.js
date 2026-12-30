// Remembers a fingerprint of each tested network in this browser, to show later changes.
const KEY = "peerguard:fingerprints";

export async function fingerprint(network) {
  const sort = (v) => Array.isArray(v) ? v.map(sort)
    : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])])) : v;
  const bytes = new TextEncoder().encode(JSON.stringify(sort(network)));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function compareAndSave(url, hash, store = globalThis.localStorage) {
  let all = {};
  try { all = JSON.parse(store.getItem(KEY)) || {}; } catch { /* storage empty or blocked */ }
  const before = all[url];
  all[url] = { hash, at: new Date().toISOString() };
  try { store.setItem(KEY, JSON.stringify(all)); } catch { return { status: "not saved" }; }
  if (!before) return { status: "first test" };
  return { status: before.hash === hash ? "unchanged" : "changed", since: before.at };
}
