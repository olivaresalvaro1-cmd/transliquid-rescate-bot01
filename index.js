import 'dotenv/config';
import express from 'express';
import bodyParser from 'body-parser';
import whatsappRouter from './routes/whatsapp.js';

const app = express();
app.use(bodyParser.urlencoded({ extended: false })); // Twilio sends x-www-form-urlencoded
app.use(bodyParser.json());

app.get('/health', (req, res) => res.status(200).json({ ok: true, service: 'transliquid-whatsapp-bot' }));

app.use('/webhook', whatsappRouter);

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`⚙️  Server listening on :${PORT}`));
