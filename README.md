# Transliquid WhatsApp Bot — Starter (Enhanced)
Bot base con **intents**, **estado de sesión** en memoria y **comandos de control**:
- `MENU` / `AYUDA` → muestra opciones
- `RESET` / `REINICIAR` → borra contexto y vuelve a empezar
- Reconoce: `rescate`, `falla`, `combustible`, `estatus`, `datos`, ubicación y adjuntos
- Slot-filling básico para pedir económico, empleado, descripción y ubicación
- Genera un FOLIO temporal (listo para persistir en DB)

## 1) Requisitos
- Node 18+
- Cuenta Twilio (Account SID/Auth Token)
- Número WhatsApp Business conectado (cuando Twilio libere el WABA)

## 2) Instalar
```bash
npm install
cp .env.example .env
# Edita credenciales y TWILIO_WHATSAPP_FROM
npm run start
```

## 3) Endpoints
- `GET /health` → status
- `POST /webhook/whatsapp` → webhook Twilio (mensajes entrantes)

## 4) Webhook en Twilio
Cuando tu número esté conectado:
- Console → Messaging → WhatsApp Sender → **WHEN A MESSAGE COMES IN** →
  `https://<render-service>.onrender.com/webhook/whatsapp`

## 5) Comandos útiles
- Escribe `RESET` para reiniciar conversación (borra sesión del número)
- Escribe `MENU` o `AYUDA` para ver opciones
- Comparte **ubicación** nativa de WhatsApp: el bot captura lat/lng

## 6) Siguientes pasos
- Conectar PostgreSQL y persistir `incidents`
- Aprobar plantillas HSM (saludo, confirmación, estatus)
- Integrar Geotab para eco/kms al crear folio
