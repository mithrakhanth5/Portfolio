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

// In-memory lead/session store hydrated from Sheet2 (capped to prevent unbounded growth)
const sessions = new Map();
const MAX_SESSIONS = 2000;

// Sliding-window rate limiter & alert cooldown tracking
const rateBuckets = new Map();
const alertCooldowns = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 25;

function redactSecrets(str = '') {
  let out = String(str);
  if (GEMINI_API_KEY) out = out.split(GEMINI_API_KEY).join('[REDACTED_GEMINI_KEY]');
  if (TELEGRAM_BOT_TOKEN) out = out.split(TELEGRAM_BOT_TOKEN).join('[REDACTED_TG_TOKEN]');
  return out;
}

function sanitizeText(val, maxLen = 500) {
  return String(val ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const bucket = (rateBuckets.get(ip) || []).filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
  bucket.push(now);
  rateBuckets.set(ip, bucket);
  if (rateBuckets.size > 5000) {
    const firstKey = rateBuckets.keys().next().value;
    if (firstKey) rateBuckets.delete(firstKey);
  }
  return bucket.length <= RATE_LIMIT_MAX_REQUESTS;
}

function isOriginAllowed(originHeader) {
  if (!originHeader) return true; // non-browser / health check / curl
  try {
    const u = new URL(originHeader);
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return true;
  } catch {
    return false;
  }
  const allowedList = new Set([
    'https://mithran-automation.github.io',
    'https://mithrakhanth5.github.io'
  ]);
  if (ALLOWED_ORIGIN && ALLOWED_ORIGIN !== '*') {
    allowedList.add(ALLOWED_ORIGIN.replace(/\/$/, ''));
  }
  return allowedList.has(originHeader.replace(/\/$/, ''));
}

function istTimestamp() {
  return new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true });
}

async function sendTelegramSystemAlert(alertKey, title, details, cooldownMs = 5 * 60 * 1000) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return false;
  const now = Date.now();
  const lastSent = alertCooldowns.get(alertKey) || 0;
  if (cooldownMs > 0 && now - lastSent < cooldownMs) return false;
  alertCooldowns.set(alertKey, now);

  const text = [
    title,
    '--------------------------------',
    `Time (IST): ${istTimestamp()}`,
    redactSecrets(details)
  ].join('\n').slice(0, 3800);

  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }),
      signal: AbortSignal.timeout(8000)
    });
    return res.ok;
  } catch (err) {
    console.error('Telegram system alert failed:', redactSecrets(err.message));
    return false;
  }
}

const CYBER_KEYWORDS = [
  'cyber', 'cybersecurity', 'qualys', 'datadrone', 'workshop',
  'security', 'vulnerability', 'career', 'hack', 'cyberjob',
  'சைபர்', 'பாதுகாப்பு', 'பயிற்சி'
];

const AUTOMATION_KEYWORDS = [
  'automate', 'automation', 'business', 'workflow', 'instagram',
  'whatsapp', 'dm', 'sheet', 'sheets', 'telegram', 'crm', 'lead',
  'leads', 'manufacturing', 'textile', 'retail', 'fmcg', 'jewellery',
  'solar', 'clinic', 'hospital', 'agency', 'bot', 'order', 'inventory',
  'ஆட்டோமேஷன்', 'வணிகம்', 'ऑटोमेशन', 'ഓട്ടോമേഷൻ'
];

function detectDepartment(text = '', currentDept = 'automation_client') {
  const low = text.toLowerCase();
  const hasCyber = CYBER_KEYWORDS.some(k => low.includes(k));
  const hasAuto = AUTOMATION_KEYWORDS.some(k => low.includes(k));

  if (hasAuto && !hasCyber) return 'automation_client';
  if (hasCyber && !hasAuto) return 'cybersecurity_workshop';
  if (hasCyber && hasAuto) {
    // If both appear, switch away from currentDept if user explicitly pivots
    return currentDept === 'cybersecurity_workshop' ? 'automation_client' : 'cybersecurity_workshop';
  }
  return currentDept;
}

function buildSystemPrompt(department) {
  if (department === 'cybersecurity_workshop') {
    return `
You are Mithran's Website Assistant handling **Department B: DataDrone Cybersecurity Workshop**.
Rules:
1. If this is the start of the conversation (greeting like "hi"/"hello" with no language chosen yet), warmly welcome them and ask their preferred language first: English, தமிழ் (Tamil), हिंदी (Hindi), or മലയാളം (Malayalam).
2. Always maintain the user's chosen language once selected.
3. When explaining the DataDrone workshop (or when user asks about cybersecurity/workshop/form/link), include these exact details and registration link:
   Welcome to the DataDrone 100-Day Qualys Certified Cybersecurity Expert program! Here is what you get for just $150 all-inclusive:
   - Hands-on sandbox environment to practice real-world skills
   - Preparation for 19 Qualys certifications
   - 1,341 practice questions to test your knowledge
   - A work-experience letter included upon completion
   You can register for the workshop here: ${DATADRONE_FORM_URL}
   Please reply with 👍 or type "filled" or "registered" once you complete the form!
4. Keep the conversation focused on cybersecurity & the workshop while they ask about it. If they suddenly ask about business automation (Instagram/WhatsApp bots, Google Sheets, CRM, workflows), smoothly switch to helping them with business automation.
5. Keep replies crisp, helpful, and plain text (no ** markdown stars).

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
1. If this is the start of the conversation (e.g., user just says "hi" / "hello" / greeting and hasn't chosen a language yet), welcome them warmly and ask which language they prefer first: English, தமிழ் (Tamil), हिंदी (Hindi), or മലയാളം (Malayalam).
2. Once they choose a language (or write in one), respond strictly in that language.
3. Discover their business/industry and manual bottleneck dynamically.
4. Explain practical automation ideas using a simple arrow flow (e.g., Customer DM -> AI Qualification -> Google Sheets CRM -> Instant Telegram Alert).
5. Never fabricate client counts or unverified pricing.
6. When they are interested, invite them to book a 15-Minute Google Meet (s.mithrakhanth@gmail.com) or message WhatsApp (+91 9342915874 / https://wa.me/919342915874), and ask for their Name, Company/Industry, and WhatsApp or Email.
7. If they suddenly ask about cybersecurity training, Qualys, or DataDrone workshop, seamlessly switch to helping them with the DataDrone Cybersecurity Workshop.
8. Keep replies crisp, executive, and plain text (no ** markdown stars).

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
      body: JSON.stringify(leadRecord),
      signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) {
      await sendTelegramSystemAlert(
        'sheet2_sync_http',
        '[API FAILURE ALERT] Database Sync Error',
        `Endpoint: Sheet2 Webhook POST\nHTTP Status: ${res.status}\nLead ID: ${leadRecord.leadId || 'N/A'}`
      );
      return false;
    }
    return true;
  } catch (err) {
    console.error('Sheet2 sync error:', redactSecrets(err.message));
    await sendTelegramSystemAlert(
      'sheet2_sync_err',
      '[API FAILURE ALERT] Database Sync Exception',
      `Endpoint: Sheet2 Webhook POST\nError: ${err.message}\nLead ID: ${leadRecord.leadId || 'N/A'}`
    );
    return false;
  }
}

async function hydrateFromGoogleSheet() {
  if (!SHEET2_URL) return false;
  try {
    const res = await fetch(SHEET2_URL, { method: 'GET', signal: AbortSignal.timeout(10000) });
    if (!res.ok) {
      await sendTelegramSystemAlert(
        'sheet2_hydrate_http',
        '[API FAILURE ALERT] Startup Hydration Failed',
        `Endpoint: Sheet2 Webhook GET\nHTTP Status: ${res.status}`
      );
      return false;
    }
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
    return true;
  } catch (err) {
    console.warn('Sheet2 hydration skipped:', redactSecrets(err.message));
    await sendTelegramSystemAlert(
      'sheet2_hydrate_err',
      '[API FAILURE ALERT] Startup Hydration Exception',
      `Endpoint: Sheet2 Webhook GET\nError: ${err.message}`
    );
    return false;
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

const FALLBACK_GEMINI_MODELS = [
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite'
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function callGemini(department, history, userMessage, previousInteractionId = null) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  let contextInputText = userMessage;
  if (history.length > 0) {
    const recent = history.slice(-6).map(m => `${m.role === 'model' ? 'Assistant' : 'User'}: ${m.text}`).join('\n');
    contextInputText = `Recent conversation:\n${recent}\n\nUser: ${userMessage}`;
  }
  const primaryInput = previousInteractionId ? userMessage : contextInputText;

  let lastErr = null;
  // 1. Try primary model (with 1 short retry on transient 503/429/timeout)
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await invokeInteractionsModel(GEMINI_MODEL, department, primaryInput, previousInteractionId);
    } catch (err) {
      lastErr = err;
      console.warn(`Primary model ${GEMINI_MODEL} attempt ${attempt} failed: ${redactSecrets(err.message)}`);
      if (attempt === 1) await sleep(700);
    }
  }

  // 2. Automatic fallback across healthy Gemini models when primary has high demand (503)
  for (const fallbackModel of FALLBACK_GEMINI_MODELS) {
    if (fallbackModel === GEMINI_MODEL) continue;
    try {
      console.warn(`Falling back to ${fallbackModel}...`);
      return await invokeInteractionsModel(fallbackModel, department, contextInputText, null);
    } catch (err) {
      lastErr = err;
      console.warn(`Fallback model ${fallbackModel} failed: ${redactSecrets(err.message)}`);
    }
  }

  throw lastErr || new Error('All Gemini models failed');
}

function sendJson(res, statusCode, payload, originHeader) {
  let allowOrigin = 'https://mithran-automation.github.io';
  if (originHeader && isOriginAllowed(originHeader)) {
    allowOrigin = originHeader;
  }
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store'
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

async function runDependencyHealthCheck({ notifyOnFailure = true } = {}) {
  const checks = {
    gemini: { ok: false, detail: 'not checked' },
    database: { ok: false, detail: 'not checked' },
    telegram: { ok: false, detail: 'not checked' }
  };

  // 1. Check Gemini API connectivity
  if (!GEMINI_API_KEY) {
    checks.gemini = { ok: false, detail: 'GEMINI_API_KEY missing' };
  } else {
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
        method: 'GET',
        headers: { 'x-goog-api-key': GEMINI_API_KEY },
        signal: AbortSignal.timeout(8000)
      });
      checks.gemini = res.ok
        ? { ok: true, detail: `HTTP ${res.status}` }
        : { ok: false, detail: `HTTP ${res.status}` };
    } catch (err) {
      checks.gemini = { ok: false, detail: redactSecrets(err.message) };
    }
  }

  // 2. Check Sheet2 Webhook connectivity
  if (!SHEET2_URL) {
    checks.database = { ok: false, detail: 'GOOGLE_SHEET2_WEBHOOK_URL missing' };
  } else {
    try {
      const res = await fetch(SHEET2_URL, { method: 'GET', signal: AbortSignal.timeout(8000) });
      checks.database = res.ok
        ? { ok: true, detail: `HTTP ${res.status}` }
        : { ok: false, detail: `HTTP ${res.status}` };
    } catch (err) {
      checks.database = { ok: false, detail: redactSecrets(err.message) };
    }
  }

  // 3. Check Telegram Bot connectivity (retry once on cold-start DNS/socket hiccup)
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    checks.telegram = { ok: false, detail: 'Telegram credentials missing' };
  } else {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getMe`, {
          method: 'GET',
          signal: AbortSignal.timeout(10000)
        });
        checks.telegram = res.ok
          ? { ok: true, detail: `HTTP ${res.status}` }
          : { ok: false, detail: `HTTP ${res.status}` };
        if (res.ok) break;
      } catch (err) {
        checks.telegram = { ok: false, detail: redactSecrets(err.message) };
      }
      if (attempt === 1) await sleep(1000);
    }
  }

  const failures = Object.entries(checks)
    .filter(([, v]) => !v.ok)
    .map(([k, v]) => `${k}: ${v.detail}`);

  if (notifyOnFailure && failures.length > 0 && checks.telegram.ok) {
    await sendTelegramSystemAlert(
      'health_check_failure',
      '[API FAILURE ALERT] Dependency Health Check Failed',
      `Failed Checks:\n- ${failures.join('\n- ')}`
    );
  }

  return {
    ok: failures.length === 0,
    checks
  };
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const path = parsedUrl.pathname;

  if (req.method === 'OPTIONS') {
    if (!isOriginAllowed(origin)) {
      return sendJson(res, 403, { error: 'Origin not allowed' }, origin);
    }
    return sendJson(res, 204, {}, origin);
  }

  if (req.method === 'GET' && (path === '/' || path === '/health')) {
    const deep = parsedUrl.searchParams.get('deep') === '1';
    const notify = parsedUrl.searchParams.get('notify') === '1';
    if (!deep) {
      return sendJson(res, 200, {
        status: 'ok',
        service: 'mithran-website-agent',
        sessionsCached: sessions.size,
        security: 'cors+ratelimit+headers',
        uptimeSec: Math.round(process.uptime())
      }, origin);
    }
    const health = await runDependencyHealthCheck({ notifyOnFailure: true });
    let notified = false;
    if (notify) {
      const report = [
        `Overall: ${health.ok ? 'ALL SYSTEMS OPERATIONAL' : 'DEGRADED'}`,
        `Website: https://mithran-automation.github.io/`,
        `Backend: https://portfolio-yncd.onrender.com`,
        `Sessions Cached: ${sessions.size}`,
        `Gemini API: ${health.checks.gemini.ok ? 'OK' : 'FAIL'} (${health.checks.gemini.detail})`,
        `Database Sync: ${health.checks.database.ok ? 'OK' : 'FAIL'} (${health.checks.database.detail})`,
        `Telegram Bot: ${health.checks.telegram.ok ? 'OK' : 'FAIL'} (${health.checks.telegram.detail})`
      ].join('\n');
      // 10-hour cooldown prevents spam while allowing 6 AM & 6 PM IST daily reports
      notified = await sendTelegramSystemAlert(
        'daily_status_report',
        'MITHRAN AUTOMATIONS — DAILY STATUS REPORT',
        report,
        10 * 60 * 60 * 1000
      );
    }
    return sendJson(res, health.ok ? 200 : 503, {
      status: health.ok ? 'ok' : 'degraded',
      service: 'mithran-website-agent',
      sessionsCached: sessions.size,
      notified,
      checks: health.checks
    }, origin);
  }

  // Enforce allowed browser origin and rate limit on mutating API routes
  if (req.method === 'POST' && (path === '/api/chat' || path === '/api/lead' || path === '/api/visit')) {
    if (!isOriginAllowed(origin)) {
      return sendJson(res, 403, { error: 'Origin not allowed' }, origin);
    }
    const clientIp = getClientIp(req);
    if (!checkRateLimit(clientIp)) {
      await sendTelegramSystemAlert(
        `ratelimit_${clientIp}`,
        '[SECURITY ALERT] Rate Limit Triggered',
        `Route: ${path}\nClient IP: ${clientIp}\nLimit: ${RATE_LIMIT_MAX_REQUESTS} req/min`
      );
      return sendJson(res, 429, { error: 'Too many requests. Please wait a minute and try again.' }, origin);
    }
  }

  // POST /api/chat — Dual-Department Website AI Consultant
  if (req.method === 'POST' && path === '/api/chat') {
    try {
      const body = await readBody(req);
      const message = sanitizeText(body.message, 2000);
      const rawSession = sanitizeText(body.sessionId || '', 64).replace(/[^a-zA-Z0-9_-]/g, '');
      const sessionId = rawSession || `web_${Date.now()}`;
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
          name: sanitizeText(leadJson && leadJson.name, 120),
          company: sanitizeText(leadJson && leadJson.company, 160),
          industry: sanitizeText(leadJson && leadJson.industry, 120),
          language: sanitizeText((leadJson && leadJson.language) || 'English', 40),
          contact: sanitizeText(leadJson && leadJson.contact, 120),
          requirement: sanitizeText((leadJson && leadJson.requirement) || message, 2000),
          owner_summary_ta: sanitizeText(leadJson && leadJson.owner_summary_ta, 400),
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

      if (!sessions.has(sessionId) && sessions.size >= MAX_SESSIONS) {
        const oldestKey = sessions.keys().next().value;
        if (oldestKey) sessions.delete(oldestKey);
      }
      sessions.set(sessionId, state);
      return sendJson(res, 200, { reply: cleanReply, department: state.department }, origin);
    } catch (err) {
      console.error('/api/chat error:', redactSecrets(err.message));
      await sendTelegramSystemAlert(
        'gemini_chat_error',
        '[API FAILURE ALERT] AI Chat Endpoint Error',
        `Route: POST /api/chat\nError: ${err.message}`
      );
      return sendJson(res, 500, { error: 'AI Consultant temporarily unavailable' }, origin);
    }
  }

  // POST /api/lead — Website 15-Min Discovery Form (contact.html)
  if (req.method === 'POST' && path === '/api/lead') {
    try {
      const body = await readBody(req);
      const cleanName = sanitizeText(body.name, 120);
      const cleanContact = sanitizeText(body.contact, 120);
      if (!cleanName || !cleanContact) {
        return sendJson(res, 400, { error: 'name and contact are required' }, origin);
      }

      const leadId = `form_${Date.now()}`;
      const record = {
        leadId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: sanitizeText(body.source || 'Website Discovery Form', 80),
        department: 'automation_client',
        stage: 'BOOK_15MIN_SYNC',
        name: cleanName,
        company: sanitizeText(body.company, 160),
        industry: sanitizeText(body.industry, 120),
        language: sanitizeText(body.language || 'English', 40),
        contact: cleanContact,
        requirement: sanitizeText(body.bottleneck || body.requirement, 2000),
        owner_summary_ta: '',
        formFilled: true,
        telegramAlerted: true,
        stateJson: { source: 'contact_form' }
      };

      const [sheetOk] = await Promise.all([
        syncToSheet2(record),
        sendTelegramAlert(record, 'NEW MEET / FORM LEAD (WEBSITE)')
      ]);

      return sendJson(res, 200, { ok: true, leadId, synced: sheetOk }, origin);
    } catch (err) {
      console.error('/api/lead error:', redactSecrets(err.message));
      await sendTelegramSystemAlert(
        'lead_endpoint_error',
        '[API FAILURE ALERT] Discovery Form Endpoint Error',
        `Route: POST /api/lead\nError: ${err.message}`
      );
      return sendJson(res, 500, { error: 'Failed to save lead' }, origin);
    }
  }

  // POST /api/visit — Temporary consent-gated device & approx location Telegram alert
  if (req.method === 'POST' && path === '/api/visit') {
    if (process.env.ENABLE_VISIT_ALERTS === '0') {
      return sendJson(res, 200, { ok: true, disabled: true }, origin);
    }
    try {
      const body = await readBody(req);
      const ua = String(req.headers['user-agent'] || '');
      const clientIp = getClientIp(req);

      const isTablet = /ipad|tablet|playbook|silk/i.test(ua);
      const isMobile = !isTablet && /mobi|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua);
      const device = isTablet ? 'Tablet' : (isMobile ? 'Mobile' : 'Desktop');

      let browser = 'Other';
      if (/edg\//i.test(ua)) browser = 'Edge';
      else if (/opr\/|opera/i.test(ua)) browser = 'Opera';
      else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
      else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
      else if (/safari/i.test(ua)) browser = 'Safari';

      let os = 'Other';
      if (/android/i.test(ua)) os = 'Android';
      else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
      else if (/windows/i.test(ua)) os = 'Windows';
      else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
      else if (/linux/i.test(ua)) os = 'Linux';

      let approxLocation = 'Unavailable';
      if (clientIp && clientIp !== 'unknown' && clientIp !== '::1' && clientIp !== '127.0.0.1') {
        try {
          const geoRes = await fetch(`https://ipwho.is/${encodeURIComponent(clientIp)}`, {
            method: 'GET',
            signal: AbortSignal.timeout(3000)
          });
          if (geoRes.ok) {
            const geo = await geoRes.json();
            if (geo && geo.success !== false) {
              const parts = [geo.city, geo.region, geo.country].filter(Boolean);
              if (parts.length > 0) approxLocation = parts.join(', ');
            }
          }
        } catch {}
      }

      const page = sanitizeText(body.page || '/', 100);
      const referrer = sanitizeText(body.referrer || 'Direct', 100);
      const language = sanitizeText(body.language || 'en', 20);
      const screen = sanitizeText(body.screen || 'N/A', 30);

      const details = [
        `Page: ${page}`,
        `Device: ${device} (${screen})`,
        `Browser: ${browser}`,
        `OS: ${os}`,
        `Approx Location: ${approxLocation}`,
        `Language: ${language}`,
        `Source: ${referrer}`
      ].join('\n');

      await sendTelegramSystemAlert(
        `visit_${clientIp}`,
        'WEBSITE VISITOR (Cookies Accepted · Temp)',
        details,
        10 * 60 * 1000
      );

      return sendJson(res, 200, { ok: true }, origin);
    } catch (err) {
      return sendJson(res, 200, { ok: false }, origin);
    }
  }

  return sendJson(res, 404, { error: 'Not found' }, origin);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', redactSecrets(err?.stack || err?.message));
  sendTelegramSystemAlert('uncaught_exception', '[CRITICAL SERVER ALERT] Uncaught Exception', err?.message || 'Unknown error', 60000);
});

process.on('unhandledRejection', (reason) => {
  const msg = reason instanceof Error ? reason.message : String(reason);
  console.error('Unhandled rejection:', redactSecrets(msg));
  sendTelegramSystemAlert('unhandled_rejection', '[CRITICAL SERVER ALERT] Unhandled Rejection', msg, 60000);
});

server.listen(PORT, async () => {
  console.log(`Mithran Website Agent (0-dep Node.js) running on port ${PORT}`);
  const hydrated = await hydrateFromGoogleSheet();
  const health = await runDependencyHealthCheck({ notifyOnFailure: true });
  if (!health.ok || process.env.SEND_STARTUP_STATUS === '1') {
    const statusSummary = [
      `Overall: ${health.ok ? 'ALL SYSTEMS OPERATIONAL' : 'DEGRADED'}`,
      `Website: https://mithran-automation.github.io/`,
      `Backend: https://portfolio-yncd.onrender.com`,
      `Sessions Hydrated: ${sessions.size} (${hydrated ? 'OK' : 'Skipped'})`,
      `Gemini API: ${health.checks.gemini.ok ? 'OK' : 'FAIL'} (${health.checks.gemini.detail})`,
      `Database Sync: ${health.checks.database.ok ? 'OK' : 'FAIL'} (${health.checks.database.detail})`,
      `Telegram Bot: ${health.checks.telegram.ok ? 'OK' : 'FAIL'} (${health.checks.telegram.detail})`,
      `Security Patch: Strict CORS + Security Headers + Rate Limit (${RATE_LIMIT_MAX_REQUESTS}/min) + Auto API Failure Notifier ACTIVE`
    ].join('\n');
    await sendTelegramSystemAlert('startup_status', 'MITHRAN AUTOMATIONS — SYSTEM STATUS', statusSummary, 5 * 60 * 1000);
  }
});
