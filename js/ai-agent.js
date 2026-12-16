/**
 * Mithran Automation — Website AI Consultant Agent
 * Mirrors the Instagram AI Agent architecture:
 * - Multilingual AI Consultant (English, Tamil, Hindi, Malayalam)
 * - Connects to Node.js + Gemini API Server -> Google Sheets + Telegram Bot
 * - Falls back cleanly to Simulated Demo mode if backend server URL is not yet deployed
 */

window.MITHRAN_CONFIG = window.MITHRAN_CONFIG || {
  // Replace with your deployed Node.js backend URL (e.g. Render / Railway / VPS)
  AGENT_API_URL: '', // e.g. 'https://mithran-agent-api.onrender.com/api/chat'
  LEAD_API_URL: ''   // e.g. 'https://mithran-agent-api.onrender.com/api/lead'
};

document.addEventListener('DOMContentLoaded', () => {
  initWebsiteAIAgent();
});

function initWebsiteAIAgent() {
  // Inject floating AI widget DOM so it works across all separate pages
  const widgetHtml = `
    <button id="ai-widget-launcher" class="ai-widget-launcher" type="button" aria-label="Open Mithran AI Consultant">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      <span>AI Consultant</span>
    </button>

    <div id="ai-widget-panel" class="ai-widget-panel" role="dialog" aria-label="Mithran AI Automation Consultant">
      <div class="ai-widget-header">
        <div>
          <div class="ai-widget-title">Mithran AI Consultant</div>
          <div id="ai-widget-mode" class="ai-widget-sub">EN · தமிழ் · हिंदी · മലയാളം</div>
        </div>
        <button id="ai-widget-close" class="ai-widget-close" type="button" aria-label="Close AI Chat">&times;</button>
      </div>

      <div id="ai-widget-messages" class="ai-widget-messages">
        <div class="ai-msg bot">
          Vanakkam! I'm Mithran's AI Automation Assistant. Tell me what manual process you want to automate (Instagram/WhatsApp DMs, Excel/Sheets, or order tracking) in English, Tamil, Hindi, or Malayalam.
        </div>
      </div>

      <div class="ai-quick-chips">
        <button type="button" class="ai-chip" data-prompt="Automate Instagram & WhatsApp DMs">IG / WhatsApp Bot</button>
        <button type="button" class="ai-chip" data-prompt="Sync leads to Google Sheets & Telegram">Sheets + Telegram</button>
        <button type="button" class="ai-chip" data-prompt="Book a 15-min Google Meet">Book 15-Min Sync</button>
      </div>

      <form id="ai-widget-form" class="ai-widget-input-row">
        <input id="ai-widget-input" class="ai-widget-input" type="text" placeholder="Ask about automating your workflow..." autocomplete="off" required />
        <button type="submit" class="btn btn-primary" style="padding:0.5rem 0.9rem; font-size:0.8rem;">Send</button>
      </form>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', widgetHtml);

  const launcher = document.getElementById('ai-widget-launcher');
  const panel = document.getElementById('ai-widget-panel');
  const closeBtn = document.getElementById('ai-widget-close');
  const messagesEl = document.getElementById('ai-widget-messages');
  const form = document.getElementById('ai-widget-form');
  const input = document.getElementById('ai-widget-input');
  const modeLabel = document.getElementById('ai-widget-mode');
  const chips = document.querySelectorAll('.ai-chip');

  const isLiveServer = Boolean(window.MITHRAN_CONFIG.AGENT_API_URL);
  if (modeLabel) {
    modeLabel.textContent = isLiveServer
      ? 'LIVE AGENT · SHEETS + TELEGRAM'
      : 'SIMULATED DEMO · EN / TA / HI / ML';
  }

  const history = [];

  launcher.addEventListener('click', () => {
    panel.classList.toggle('active');
    if (panel.classList.contains('active')) {
      setTimeout(() => input.focus(), 100);
    }
  });

  closeBtn.addEventListener('click', () => {
    panel.classList.remove('active');
  });

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      sendMessage(chip.dataset.prompt);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    sendMessage(text);
  });

  function appendMsg(role, text) {
    const div = document.createElement('div');
    div.className = `ai-msg ${role}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function sendMessage(text) {
    appendMsg('user', text);
    history.push({ role: 'user', text });

    if (isLiveServer) {
      try {
        const res = await fetch(window.MITHRAN_CONFIG.AGENT_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, history })
        });
        if (!res.ok) throw new Error('Agent API error');
        const data = await res.json();
        const reply = data.reply || 'Thank you! Please share your WhatsApp number or email for a 15-min Google Meet.';
        history.push({ role: 'model', text: reply });
        appendMsg('bot', reply);
        return;
      } catch (err) {
        console.warn('Live AI Agent unreachable, falling back to Simulated Demo:', err);
      }
    }

    // Simulated Demo fallback (when backend is not yet connected)
    setTimeout(() => {
      const lower = text.toLowerCase();
      let reply = '';
      if (lower.includes('book') || lower.includes('meet') || lower.includes('sync')) {
        reply = '[Simulated Demo] Great! You can book a 15-Min Google Meet on the Contact page or message +91 9342915874 directly on WhatsApp.';
      } else if (lower.includes('sheet') || lower.includes('telegram')) {
        reply = '[Simulated Demo] Our pipeline captures every lead automatically into Google Sheets with a structured summary and sends an instant alert to your Telegram Bot.';
      } else if (lower.includes('insta') || lower.includes('whatsapp') || lower.includes('dm')) {
        reply = '[Simulated Demo] We build official Meta Graph API & WhatsApp AI consultants in English, Tamil, Hindi, and Malayalam. Share your industry on the Contact page to get a custom blueprint!';
      } else {
        reply = '[Simulated Demo] Got it! Mithran can automate that workflow using Gemini AI, n8n, Google Sheets, and Telegram alerts. Visit the Contact page or WhatsApp +91 9342915874 to schedule a 15-min discovery sync.';
      }
      history.push({ role: 'model', text: reply });
      appendMsg('bot', reply);
    }, 450);
  }
}
