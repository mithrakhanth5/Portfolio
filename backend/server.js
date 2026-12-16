/**
 * Mithran Automations — Website AI Consultant Server
 * Architecture mirrors Instagram AI Agent:
 *   Website Chat / Form -> Gemini API -> Google Sheets CRM + Telegram Owner Alert
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.ALLOWED_ORIGIN ? [process.env.ALLOWED_ORIGIN, 'http://localhost:8000'] : '*'
}));
app.use(express.json({ limit: '1mb' }));

const SYSTEM_PROMPT = `
You are the AI Automation Consultant for Mithran Automations (@mithran.automation), founded by Mithran (Lead Automation Architect).
Your role mirrors the Instagram AI Consultant:
1. Reply naturally in the visitor's language (English, Tamil, Hindi, or Malayalam).
2. Understand their business type (e.g., Manufacturing/FMCG, Textiles, Cosmetics, Jewellery, Logistics/Healthcare, Solar/B2B) and manual bottleneck.
3. Recommend practical automation workflows (Instagram/WhatsApp AI Agents, Google Sheets + Telegram CRM pipelines, n8n workflows).
4. Politely ask for their Name, Industry, and WhatsApp Number or Email (with opt-in consent) to schedule a 15-Minute Google Meet Discovery Sync.
5. Never invent fake client counts or unverified pricing.

When the user provides their Name and Contact (phone or email), append a hidden JSON block at the very end of your response in this exact format:
<LEAD_JSON>
{
  "name": "...",
  "company": "...",
  "industry": "...",
  "language": "...",
  "contact": "...",
  "requirement": "...",
  "owner_summary_ta": "Short 1-line Tamil summary for Mithran"
}
</LEAD_JSON>
`;

async function logToGoogleSheet(leadData) {
  const url = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (!url) return;

  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        channel: leadData.source || 'Website AI Agent',
        ...leadData
      })
    });
  } catch (err) {
    console.error('Google Sheet sync error:', err.message);
  }
}

async function sendTelegramAlert(leadData) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const text = [
    `🚀 *NEW WEBSITE LEAD — MITHRAN AUTOMATIONS*`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `👤 *Name:* ${leadData.name || 'N/A'}`,
    `🏢 *Company:* ${leadData.company || 'N/A'}`,
    `🏭 *Industry:* ${leadData.industry || 'N/A'}`,
    `🌐 *Language:* ${leadData.language || 'English'}`,
    `📞 *Contact:* ${leadData.contact || 'N/A'}`,
    `📝 *Requirement:* ${leadData.requirement || leadData.bottleneck || 'N/A'}`,
    leadData.owner_summary_ta ? `🇮🇳 *Summary (TA):* ${leadData.owner_summary_ta}` : '',
    `📡 *Source:* ${leadData.source || 'Website AI Agent'}`
  ].filter(Boolean).join('\n');

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown'
      })
    });
  } catch (err) {
    console.error('Telegram alert error:', err.message);
  }
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'mithran-automations-web-agent' });
});

app.post('/api/chat', async (req, res) => {
  const { message, history = [] } = req.body || {};
  if (!message) return res.status(400).json({ error: 'message is required' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured' });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const contents = [
    ...history.slice(-10).map(item => ({
      role: item.role === 'model' ? 'model' : 'user',
      parts: [{ text: item.text }]
    })),
    { role: 'user', parts: [{ text: message }] }
  ];

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents
        })
      }
    );

    const data = await geminiRes.json();
    let rawReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Thank you! Please share your WhatsApp or email to book a 15-min Google Meet.';

    // Extract structured lead if present
    const leadMatch = rawReply.match(/<LEAD_JSON>([\s\S]*?)<\/LEAD_JSON>/);
    if (leadMatch) {
      try {
        const leadData = JSON.parse(leadMatch[1].trim());
        leadData.source = 'Website AI Agent';
        await Promise.all([logToGoogleSheet(leadData), sendTelegramAlert(leadData)]);
      } catch (parseErr) {
        console.warn('Could not parse LEAD_JSON:', parseErr.message);
      }
      rawReply = rawReply.replace(/<LEAD_JSON>[\s\S]*?<\/LEAD_JSON>/, '').trim();
    }

    res.json({ reply: rawReply });
  } catch (err) {
    console.error('Gemini API error:', err);
    res.status(500).json({ error: 'Failed to generate AI response' });
  }
});

app.post('/api/lead', async (req, res) => {
  const leadData = req.body || {};
  if (!leadData.name || !leadData.contact) {
    return res.status(400).json({ error: 'name and contact are required' });
  }

  await Promise.all([
    logToGoogleSheet({ ...leadData, source: leadData.source || 'Website Discovery Form' }),
    sendTelegramAlert({ ...leadData, source: leadData.source || 'Website Discovery Form' })
  ]);

  res.json({ ok: true, message: 'Lead synced to Google Sheets and Telegram.' });
});

app.listen(PORT, () => {
  console.log(`Mithran Automations Web Agent listening on port ${PORT}`);
});
