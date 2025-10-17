/**
 * Sesiones en memoria (simple). Para producción, usar Redis o DB.
 */
const store = new Map();

export function getSession(key) {
  if (!store.has(key)) {
    store.set(key, { flow: null, context: {} });
  }
  return store.get(key);
}

export function updateSession(key, data) {
  store.set(key, data);
}

export function resetSession(key) {
  store.delete(key);
}
