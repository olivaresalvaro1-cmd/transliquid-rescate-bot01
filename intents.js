import { v4 as uuidv4 } from 'uuid';

export const MENU_TEXT = [
  '👋 Soy el asistente de *Transliquid*. ¿En qué te ayudo hoy?',
  '1) 🆘 Rescate',
  '2) 🧰 Reportar falla',
  '3) ⛽ Combustible',
  '4) 📍 Enviar ubicación (usa la función nativa)',
  '5) 🔎 Estatus de folio',
  '6) 👤 Mis datos (económico / #empleado)',
  '',
  'Comandos: *MENU*, *AYUDA*, *RESET*'
].join('\n');

export function detectIntent(text='') {
  const t = text.trim().toLowerCase();
  if (!t) return 'menu';
  if (/^(1|rescate|grua|auxilio|resc)/.test(t)) return 'rescate';
  if (/^(2|falla|fallo|sensor|llanta|frenos|check)/.test(t)) return 'falla';
  if (/^(3|diesel|combustible|ticket|diferencia)/.test(t)) return 'combustible';
  if (/^(4|ubicacion|ubicación|location|gps)/.test(t)) return 'ubicacion';
  if (/^(5|estatus|status|folio)/.test(t)) return 'estatus';
  if (/^(6|datos|operador|economico|econ[oó]mico|empleado)/.test(t)) return 'datos';
  return 'menu';
}

export function formatFolio() {
  const y = new Date().getFullYear();
  const n = String(Math.floor(Math.random()*999999)).padStart(6,'0');
  return `TL-${y}-${n}`;
}

/**
 * Devuelve el siguiente slot faltante según el flow y contexto.
 * Puedes pasar un orden específico para forzar prioridad de slots.
 */
export function nextMissingSlot(S, order=null) {
  const ctx = S.context || {};
  const requiredByFlow = {
    rescate: ['eco','empleado','ubicacion','descripcion'],
    falla: ['eco','empleado','descripcion','ubicacion'],
    combustible: ['eco','empleado','descripcion'],
    datos: ['eco','empleado']
  };
  const req = order || requiredByFlow[S.flow] || [];
  for (const k of req) {
    if (k === 'ubicacion') {
      if (!(ctx.location && ctx.location.lat && ctx.location.lng)) return 'ubicacion';
    } else if (!ctx[k]) {
      return k;
    }
  }
  return null;
}
