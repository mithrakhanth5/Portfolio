/**
 * Mithran Automations — Website AI Consultant & Discovery Form Server
 * Pure Node.js (0 external npm dependencies)
 *
 * Architecture:
 *   Website AI Chat (/api/chat) & Discovery Form (/api/lead)
 *     -> Google Gemini API (Dual-Department: Business Automation + DataDrone Workshop)
 *     -> Google Sheets Apps Script (Sheet2 upsert + hydrateFromGoogleSheet on boot)
 *     -> Telegram Bot API (Alerts-Only via sendMessage — no webhook conflict)
 */

import http from 'node:http';
import { URL } from 'node:url';

const PORT = Number(process.env.PORT || 3001);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const RAW_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GEMINI_MODEL = RAW_GEMINI_MODEL === 'gemini-4-hydrogen' ? 'gemini-3.5-flash-lite' : RAW_GEMINI_MODEL;
const SHEET2_URL = process.env.GOOGLE_SHEET2_WEBHOOK_URL || 'https://script.google.com/macros/s/AKfycbxH1x8aQCMk90FpFlaNgZHl4iFejPvn_k65LWheYfK5pZUh2I-BzDkBKaOi070-VrLXOw/exec';
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const DATADRONE_FORM_URL = process.env.DATADRONE_FORM_URL || 'https://docs.google.com/forms/d/e/1FAIpQLSdBuwBW55-RRs-RecVp9oAX8KOQh5H7xYlKcaMXjkRrMFaQ7Q/viewform?usp=header';

// In-memory lead/session store hydrated from Sheet2
const sessions = new Map();

const CYBER_KEYWORDS = [
  'cyber', 'cybersecurity', 'qualys', 'datadrone', 'workshop',
  'security', 'vulnerability', 'career', 'hack', 'cyberjob',
  'சைபர்', 'பாதுகாப்பு', 'பயிற்சி'
];

function detectDepartment(text = '', currentDept = 'automation_client') {
  const low = text.toLowerCase();
  if (CYBER_KEYWORDS.some(k => low.includes(k))) {
    return 'cybersecurity_workshop';
  }
  if (low.includes('automate my business') || low.includes('instagram bot') || low.includes('whatsapp bot') || low.includes('google sheet')) {
    return 'automation_client';
  }
  return currentDept;
}

function buildSystemPrompt(department) {
  if (department === 'cybersecurity_workshop') {
    return `
You are Mithran's Website Assistant handling **Department B: DataDrone Cybersecurity Workshop**.
Rules:
1. Support English, Tamil, Hindi, and Malayalam naturally (default English unless user writes in another language).
2. Explain the DataDrone 100-Day Qualys Certified Cybersecurity Expert program clearly:
   - $150 all-inclusive
   - Hands-on sandbox environment
   - 19 Qualys certifications
   - 1,341 practice questions
   - Work-experience letter included
3. Share the registration form link: ${DATADRONE_FORM_URL}
4. Ask them to reply 👍 (or "filled" / "registered") once they complete the form.
5. If they instead ask about business automation (Instagram/WhatsApp bots, Google Sheets, CRM), seamlessly help them switch to Business Automation.
6. Keep replies crisp, helpful, and plain text (no ** markdown stars).

If the user shares their Name and Contact (phone/email) OR confirms form completion (👍 / filled / registered), append this hidden JSON at the very end:
<LEAD_JSON>
{
  "department": "cybersecurity_workshop",
  "stage": "FORM_COMPLETED_OR_QUALIFIED",
  "formFilled": true,
  "name": "...",
  "company": "...",
  "industry": "Cybersecurity Workshop",
  "language": "...",
  "contact": "...",
  "requirement": "...",
  "owner_summary_ta": "Short 1-line Tamil summary for Mithran"
}
</LEAD_JSON>
`;
  }

  return `
You are Mithran's Website AI Consultant handling **Department A: Business Automation Clients** for Mithran Automations.
Rules:
1. Reply naturally in the user's language (English, Tamil, Hindi, or Malayalam).
2. Discover their business/industry and manual bottleneck dynamically.
3. Explain practical automation ideas using a simple arrow flow (e.g., Customer DM -> AI Qualification -> Google Sheets CRM -> Instant Telegram Alert).
4. Never fabricate client counts or unverified pricing.
5. When they are interested, invite them to book a 15-Minute Google Meet (s.mithrakhanth@gmail.com) or message WhatsApp (+91 9342915874 / https://wa.me/919342915874), and ask for their Name, Company/Industry, and WhatsApp or Email.
6. If they ask about cybersecurity training, Qualys, or DataDrone workshop, seamlessly switch to helping them with the DataDrone Cybersecurity Workshop.
7. Keep replies crisp, executive, and plain text (no ** markdown stars).

When the user provides their Name and Contact (WhatsApp or Email) OR expresses clear interest with details, append this hidden JSON at the very end:
<LEAD_JSON>
{
  "department": "automation_client",
  "stage": "QUALIFIED_LEAD",
  "formFilled": false,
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
}

async function syncToSheet2(leadRecord) {
  if (!SHEET2_URL) return false;
  try {
    const res = await fetch(SHEET2_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leadRecord)
    });
    return res.ok;
  } catch (err) {
    console.error('Sheet2 sync error:', err.message);
    return false;
  }
}

async function hydrateFromGoogleSheet() {
  if (!SHEET2_URL) return;
  try {
    const res = await fetch(SHEET2_URL, { method: 'GET' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.rows)) {
      for (const row of data.rows) {
        if (!row.leadId) continue;
        let parsedState = {};
        if (row.stateJson) {
          try { parsedState = JSON.parse(row.stateJson); } catch {}
        }
        sessions.set(String(row.leadId), {
          leadId: String(row.leadId),
          createdAt: row.createdAt || new Date().toISOString(),
          department: row.department || parsedState.department || 'automation_client',
          stage: row.stage || 'NEW',
          formFilled: Boolean(row.formFilled),
          telegramAlerted: Boolean(row.telegramAlerted),
          history: Array.isArray(parsedState.history) ? parsedState.history : []
        });
      }
      console.log(`Hydrated ${sessions.size} website sessions from Sheet2.`);
    }
  } catch (err) {
    console.warn('Sheet2 hydration skipped:', err.message);
  }
}

async function sendTelegramAlert(leadRecord, headerLabel = 'NEW WEBSITE LEAD') {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return false;

  const lines = [
    `${headerLabel} (Sheet2)`,
    `--------------------------------`,
    `Source: ${leadRecord.source || 'Website'}`,
    `Department: ${leadRecord.department || 'automation_client'}`,
    `Name: ${leadRecord.name || 'N/A'}`,
    `Company: ${leadRecord.company || 'N/A'}`,
    `Industry: ${leadRecord.industry || 'N/A'}`,
    `Language: ${leadRecord.language || 'English'}`,
    `Contact: ${leadRecord.contact || 'N/A'}`,
    `Requirement: ${leadRecord.requirement || leadRecord.bottleneck || 'N/A'}`
  ];

  if (leadRecord.owner_summary_ta) {
    lines.push(`Summary (TA): ${leadRecord.owner_summary_ta}`);
  }
  if (leadRecord.formFilled) {
    lines.push(`Status: FORM FILLED`);
  }

  const text = lines.join('\n');

  try {
    // Plain-text safe sendMessage (no webhook registration, zero conflict with IG bot)
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text
      })
    });
    return res.ok;
  } catch (err) {
    console.error('Telegram alert error:', err.message);
    return false;
  }
}

async function invokeInteractionsModel(modelName, department, inputText, previousInteractionId) {
  const payload = {
    model: modelName,
    system_instruction: buildSystemPrompt(department),
    input: inputText
  };
  if (previousInteractionId) {
    payload.previous_interaction_id = previousInteractionId;
  }

  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': GEMINI_API_KEY
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12000)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini Interactions (${modelName}) HTTP ${res.status}: ${errText}`);
  }

  const data = await res.json();

  // Extract text from v1beta/interactions `steps` (type: 'model_output') or fallback `outputs`
  let replyText = '';
  if (Array.isArray(data?.steps)) {
    const modelSteps = data.steps.filter(s => s && s.type === 'model_output' && Array.isArray(s.content));
    const lastStep = modelSteps[modelSteps.length - 1];
    if (lastStep) {
      const textParts = lastStep.content.filter(c => c && typeof c.text === 'string').map(c => c.text);
      replyText = textParts.join('\n').trim();
    }
  }
  if (!replyText && Array.isArray(data?.outputs)) {
    const textOutput = [...data.outputs].reverse().find(o => o && typeof o.text === 'string');
    replyText = textOutput?.text || '';
  }

  return {
    text: replyText || 'Thank you! Please share your WhatsApp number or email to schedule a 15-min Google Meet.',
    interactionId: data?.id || null
  };
}

async function callGemini(department, history, userMessage, previousInteractionId = null) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  let inputText = userMessage;
  if (!previousInteractionId && history.length > 0) {
    const recent = history.slice(-6).map(m => `${m.role === 'model' ? 'Assistant' : 'User'}: ${m.text}`).join('\n');
    inputText = `Recent conversation:\n${recent}\n\nUser: ${userMessage}`;
  }

  try {
    return await invokeInteractionsModel(GEMINI_MODEL, department, inputText, previousInteractionId);
  } catch (err) {
    if (GEMINI_MODEL !== 'gemini-3.5-flash-lite') {
      console.warn(`Primary model ${GEMINI_MODEL} failed (${err.message}); falling back to gemini-3.5-flash-lite`);
      return await invokeInteractionsModel('gemini-3.5-flash-lite', department, inputText, null);
    }
    throw err;
  }
}

function sendJson(res, statusCode, payload, originHeader) {
  const allowOrigin = ALLOWED_ORIGIN === '*' ? '*' : (originHeader && originHeader.includes('localhost') ? originHeader : ALLOWED_ORIGIN);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const path = parsedUrl.pathname;

  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {}, origin);
  }

  if (req.method === 'GET' && (path === '/' || path === '/health')) {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'mithran-website-agent',
      targetSheet: 'Sheet2',
      sessionsCached: sessions.size
    }, origin);
  }

  // POST /api/chat — Dual-Department Website AI Consultant
  if (req.method === 'POST' && path === '/api/chat') {
    try {
      const body = await readBody(req);
      const message = String(body.message || '').trim();
      const sessionId = String(body.sessionId || `web_${Date.now()}`);
      if (!message) return sendJson(res, 400, { error: 'message is required' }, origin);

      let state = sessions.get(sessionId) || {
        leadId: sessionId,
        createdAt: new Date().toISOString(),
        department: 'automation_client',
        stage: 'ACTIVE_CHAT',
        formFilled: false,
        telegramAlerted: false,
        history: []
      };

      state.department = detectDepartment(message, state.department);

      // Check workshop completion signal
      const low = message.toLowerCase();
      const isWorkshopConfirm = state.department === 'cybersecurity_workshop' &&
        (message.includes('👍') || low.includes('filled') || low.includes('registered'));

      const geminiResult = await callGemini(state.department, state.history, message, state.lastInteractionId || null);
      let rawReply = geminiResult.text;
      if (geminiResult.interactionId) {
        state.lastInteractionId = geminiResult.interactionId;
      }

      // Extract structured lead if present
      let leadJson = null;
      const match = rawReply.match(/<LEAD_JSON>([\s\S]*?)<\/LEAD_JSON>/);
      if (match) {
        try { leadJson = JSON.parse(match[1].trim()); } catch {}
        rawReply = rawReply.replace(/<LEAD_JSON>[\s\S]*?<\/LEAD_JSON>/, '').trim();
      }

      // Strip ** markdown stars for clean plain-text chat
      const cleanReply = rawReply.replace(/\*\*/g, '');

      state.history.push({ role: 'user', text: message });
      state.history.push({ role: 'model', text: cleanReply });
      if (state.history.length > 20) state.history = state.history.slice(-20);

      if (isWorkshopConfirm) {
        state.formFilled = true;
        state.stage = 'FORM_COMPLETED';
      }

      if (leadJson || isWorkshopConfirm) {
        const record = {
          leadId: sessionId,
          createdAt: state.createdAt,
          updatedAt: new Date().toISOString(),
          source: 'Website AI Consultant',
          department: (leadJson && leadJson.department) || state.department,
          stage: state.formFilled ? 'FORM_COMPLETED' : ((leadJson && leadJson.stage) || 'QUALIFIED_LEAD'),
          name: (leadJson && leadJson.name) || '',
          company: (leadJson && leadJson.company) || '',
          industry: (leadJson && leadJson.industry) || '',
          language: (leadJson && leadJson.language) || 'English',
          contact: (leadJson && leadJson.contact) || '',
          requirement: (leadJson && leadJson.requirement) || message,
          owner_summary_ta: (leadJson && leadJson.owner_summary_ta) || '',
          formFilled: state.formFilled || Boolean(leadJson && leadJson.formFilled),
          telegramAlerted: true,
          stateJson: { department: state.department, history: state.history }
        };

        const label = record.department === 'cybersecurity_workshop'
          ? (record.formFilled ? 'CYBERSECURITY WORKSHOP LEAD (FORM FILLED 👍)' : 'NEW CYBERSECURITY WORKSHOP INQUIRY')
          : 'NEW WEBSITE AI LEAD';

        await Promise.all([
          syncToSheet2(record),
          !state.telegramAlerted || record.formFilled ? sendTelegramAlert(record, label) : Promise.resolve()
        ]);
        state.telegramAlerted = true;
      }

      sessions.set(sessionId, state);
      return sendJson(res, 200, { reply: cleanReply, department: state.department }, origin);
    } catch (err) {
      console.error('/api/chat error:', err.message);
      return sendJson(res, 500, { error: 'AI Consultant temporarily unavailable' }, origin);
    }
  }

  // POST /api/lead — Website 15-Min Discovery Form (contact.html)
  if (req.method === 'POST' && path === '/api/lead') {
    try {
      const body = await readBody(req);
      if (!body.name || !body.contact) {
        return sendJson(res, 400, { error: 'name and contact are required' }, origin);
      }

      const leadId = `form_${Date.now()}`;
      const record = {
        leadId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: body.source || 'Website Discovery Form',
        department: 'automation_client',
        stage: 'BOOK_15MIN_SYNC',
        name: String(body.name).trim(),
        company: String(body.company || '').trim(),
        industry: String(body.industry || '').trim(),
        language: String(body.language || 'English').trim(),
        contact: String(body.contact).trim(),
        requirement: String(body.bottleneck || body.requirement || '').trim(),
        owner_summary_ta: '',
        formFilled: true,
        telegramAlerted: true,
        stateJson: { source: 'contact_form' }
      };

      await Promise.all([
        syncToSheet2(record),
        sendTelegramAlert(record, 'NEW MEET / FORM LEAD (WEBSITE)')
      ]);

      return sendJson(res, 200, { ok: true, leadId, sheet: 'Sheet2' }, origin);
    } catch (err) {
      console.error('/api/lead error:', err.message);
      return sendJson(res, 500, { error: 'Failed to save lead' }, origin);
    }
  }

  return sendJson(res, 404, { error: 'Not found' }, origin);
});

server.listen(PORT, async () => {
  console.log(`Mithran Website Agent (0-dep Node.js) running on port ${PORT}`);
  await hydrateFromGoogleSheet();
});
