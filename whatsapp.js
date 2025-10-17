import express from 'express';
import { MessagingResponse } from 'twilio/lib/twiml/MessagingResponse.js';
import { getSession, resetSession, updateSession } from '../lib/session.js';
import { detectIntent, MENU_TEXT, nextMissingSlot, formatFolio } from '../lib/intents.js';

const router = express.Router();

router.post('/whatsapp', async (req, res) => {
  const twiml = new MessagingResponse();
  const from = (req.body.From || '').toLowerCase(); // e.g., whatsapp:+52123...
  const bodyRaw = req.body.Body || '';
  const body = bodyRaw.trim();
  const lat = req.body.Latitude, lng = req.body.Longitude;
  const hasMedia = Number(req.body.NumMedia || 0) > 0;

  // Load/Create session
  let S = getSession(from);

  // Hard commands
  if (/^reset$|^reiniciar$/i.test(body)) {
    resetSession(from);
    twiml.message('♻️ Conversación reiniciada. ' + MENU_TEXT);
    res.type('text/xml'); return res.send(twiml.toString());
  }
  if (/^menu$|^ayuda$/i.test(body)) {
    twiml.message(MENU_TEXT);
    res.type('text/xml'); return res.send(twiml.toString());
  }

  // Store location/media as context if present
  if (lat && lng) {
    S.context.location = { lat, lng };
    updateSession(from, S);
  }
  if (hasMedia) {
    S.context.attachments = S.context.attachments || [];
    for (let i = 0; i < Number(req.body.NumMedia); i++) {
      S.context.attachments.push({
        url: req.body[`MediaUrl${i}`],
        contentType: req.body[`MediaContentType${i}`]
      });
    }
    updateSession(from, S);
  }

  // If we are in a flow already, try slot filling first
  const stepNeed = nextMissingSlot(S);
  if (S.flow && stepNeed && body) {
    // capture by heuristics
    if (stepNeed === 'eco' && /\b(eco|econ[oó]mico)\b/i.test(body)) {
      S.context.eco = body.replace(/.*?(eco(n[oó]mico)?[:\s-]*)/i, '').trim();
    } else if (stepNeed === 'empleado' && /(empleado|#|id)/i.test(body)) {
      S.context.empleado = body.replace(/.*?(empleado|#|id)[:\s-]*/i, '').trim();
    } else if (stepNeed === 'descripcion') {
      S.context.descripcion = body;
    }
    updateSession(from, S);
  }

  // Detect intent from message (unless in flow already)
  const intent = S.flow || detectIntent(body);

  switch (intent) {
    case 'rescate':
      S.flow = 'rescate';
      updateSession(from, S);
      if (!S.context.folio) S.context.folio = formatFolio();
      {
        const missing = nextMissingSlot(S);
        if (missing) {
          const prompts = {
            eco: '🚛 Indica *ECONÓMICO* (ej. ECO 5252)',
            empleado: '🆔 Indica tu *#EMPLEADO*',
            ubicacion: '📍 Envía tu *ubicación* usando la opción “Compartir ubicación” de WhatsApp',
            descripcion: '✍️ Breve *descripción* (puedes adjuntar foto/audio)'
          };
          twiml.message(`🆘 Folio: *${S.context.folio}*\n${prompts[missing]}`);
        } else {
          twiml.message(`✅ Folio *${S.context.folio}* registrado. En breve te compartimos ETA.`);
          // TODO: persist to DB / notify team
          resetSession(from); // close flow
        }
      }
      break;

    case 'falla':
      S.flow = 'falla';
      updateSession(from, S);
      if (!S.context.folio) S.context.folio = formatFolio();
      {
        const missing = nextMissingSlot(S);
        if (missing) {
          const prompts = {
            eco: '🚛 Indica *ECONÓMICO* (ej. ECO 5252)',
            empleado: '🆔 Indica tu *#EMPLEADO*',
            descripcion: '✍️ Describe la *falla* (sensor, llanta, frenos, etc.)',
            ubicacion: '📍 Si estás varado, comparte *ubicación*'
          };
          twiml.message(`🧰 Falla — Folio: *${S.context.folio}*\n${prompts[missing]}`);
        } else {
          twiml.message(`✅ Falla registrada bajo folio *${S.context.folio}*.`);
          resetSession(from);
        }
      }
      break;

    case 'combustible':
      S.flow = 'combustible';
      updateSession(from, S);
      if (!S.context.folio) S.context.folio = formatFolio();
      {
        const need = nextMissingSlot(S, ['eco','empleado','descripcion']); // ubicación opcional
        if (need) {
          const prompts = {
            eco: '🚛 Indica *ECONÓMICO*',
            empleado: '🆔 Indica tu *#EMPLEADO*',
            descripcion: '⛽ Envía *diferencia reportada* y foto del ticket si puedes.'
          };
          twiml.message(`⛽ Combustible — Folio: *${S.context.folio}*\n${prompts[need]}`);
        } else {
          twiml.message(`✅ Reporte de combustible creado — folio *${S.context.folio}*.`);
          resetSession(from);
        }
      }
      break;

    case 'estatus':
      twiml.message('🔎 Indica el *FOLIO* (ej. TL-2025-000123).');
      break;

    case 'datos':
      S.flow = 'datos';
      updateSession(from, S);
      {
        const need = nextMissingSlot(S, ['eco','empleado']);
        if (need) {
          twiml.message(need === 'eco' ? '🚛 Envía *ECONÓMICO*' : '🆔 Envía tu *#EMPLEADO*');
        } else {
          twiml.message(`✅ Datos asociados. ECO: *${S.context.eco}*, EMPLEADO: *${S.context.empleado}*`);
          resetSession(from);
        }
      }
      break;

    default:
      twiml.message(MENU_TEXT);
  }

  res.type('text/xml');
  res.send(twiml.toString());
});

export default router;
