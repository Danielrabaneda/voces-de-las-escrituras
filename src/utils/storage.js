// Storage helpers for 'Voces de las Escrituras'

const storageKey = (name) => `character:${name.toLowerCase().trim().replace(/\s+/g, "_")}`;

export async function loadCharacterFromCache(name) {
  try {
    const result = await window.storage.get(storageKey(name));
    if (!result) return null;
    const rawVal = (typeof result === 'object' && result !== null && 'value' in result) ? result.value : result;
    if (!rawVal) return null;
    return typeof rawVal === 'string' ? JSON.parse(rawVal) : rawVal;
  } catch { /* not found */ }
  return null;
}

export async function saveCharacterToCache(name, data) {
  try {
    const val = typeof data === 'string' ? data : JSON.stringify(data);
    await window.storage.set(storageKey(name), val);
  } catch (e) {
    console.error("Storage error:", e);
  }
}

export async function removeCharacterFromCache(name) {
  try {
    await window.storage.delete(storageKey(name));
  } catch (e) {
    console.error("Storage delete error:", e);
  }
}

export async function listCachedCharacters() {
  try {
    const result = await window.storage.list("character:");
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.keys)) return result.keys;
    if (typeof result === 'object' && result !== null) return Object.keys(result);
    return [];
  } catch {
    return [];
  }
}
