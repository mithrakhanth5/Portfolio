/**
 * Mithran Automation — Website AI Consultant Agent
 * Mirrors the Instagram AI Agent architecture:
 * - Multilingual AI Consultant (English, Tamil, Hindi, Malayalam)
 * - Connects to Backend AI Server -> Google Sheets + Telegram Bot
 * - Falls back cleanly to Simulated Demo mode if backend server URL is not yet deployed
 */

window.MITHRAN_CONFIG = window.MITHRAN_CONFIG || {
  RENDER_API_BASE: 'https://portfolio-yncd.onrender.com',
  get AGENT_API_URL() {
    return this.RENDER_API_BASE ? `${this.RENDER_API_BASE.replace(/\/$/, '')}/api/chat` : '';
  },
  get LEAD_API_URL() {
    return this.RENDER_API_BASE ? `${this.RENDER_API_BASE.replace(/\/$/, '')}/api/lead` : '';
  }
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
          Welcome to Mithran Automations! Which language do you prefer to continue in?<br/>
          <strong>English</strong> · <strong>தமிழ்</strong> · <strong>हिंदी</strong> · <strong>മലയാളം</strong>
        </div>
      </div>

      <div class="ai-quick-chips">
        <button type="button" class="ai-chip" data-prompt="Continue in English">English</button>
        <button type="button" class="ai-chip" data-prompt="தமிழில் தொடரவும்">தமிழ்</button>
        <button type="button" class="ai-chip" data-prompt="हिंदी में बात करें">हिंदी</button>
        <button type="button" class="ai-chip" data-prompt="മലയാളത്തിൽ തുടരുക">മലയാളം</button>
        <button type="button" class="ai-chip" data-prompt="Tell me about the DataDrone Cybersecurity Workshop">Cyber Workshop</button>
        <button type="button" class="ai-chip" data-prompt="I want to automate my business workflows">Automate Business</button>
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

  let sessionId = localStorage.getItem('mithran_web_session_id');
  if (!sessionId) {
    sessionId = 'web_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    localStorage.setItem('mithran_web_session_id', sessionId);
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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatBotHtml(text) {
    const escaped = escapeHtml(text);
    const withLinks = escaped
      .replace(/(https?:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+)/g, (rawUrl) => {
        const cleanUrl = rawUrl.replace(/[.,!?;:)]+$/, '');
        const trailing = rawUrl.slice(cleanUrl.length);
        return `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-blue);font-weight:600;text-decoration:underline;word-break:break-all;">${cleanUrl}</a>${trailing}`;
      })
      .replace(/\n/g, '<br/>');

    const formMatch = text.match(/https:\/\/docs\.google\.com\/forms\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+/);
    if (formMatch) {
      const formUrl = formMatch[0].replace(/[.,!?;:)]+$/, '');
      return `${withLinks}<div style="margin-top:0.75rem;"><a href="${escapeHtml(formUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding:0.5rem 1rem;font-size:0.8rem;width:100%;">Open Registration Form &rarr;</a></div>`;
    }
    return withLinks;
  }

  function appendMsg(role, text) {
    const div = document.createElement('div');
    div.className = `ai-msg ${role}`;
    if (role === 'bot') {
      div.innerHTML = formatBotHtml(text);
    } else {
      div.textContent = text;
    }
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  async function sendMessage(text) {
    appendMsg('user', text);
    history.push({ role: 'user', text });

    if (isLiveServer) {
      const typingEl = appendMsg('bot', 'Thinking...');
      typingEl.style.opacity = '0.65';
      try {
        const res = await fetch(window.MITHRAN_CONFIG.AGENT_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, message: text, history })
        });
        if (!res.ok) throw new Error('Agent API error');
        const data = await res.json();
        const reply = data.reply || 'Thank you! Please share your WhatsApp number or email for a 15-min Google Meet.';
        typingEl.remove();
        history.push({ role: 'model', text: reply });
        appendMsg('bot', reply);
        return;
      } catch (err) {
        typingEl.remove();
        console.warn('Live AI Agent unreachable, falling back to Simulated Demo:', err);
      }
    }

    // Simulated Demo fallback (when backend is not yet connected)
    setTimeout(() => {
      const lower = text.toLowerCase();
      let reply = '';
      if (lower.includes('cyber') || lower.includes('workshop') || lower.includes('qualys') || lower.includes('datadrone') || lower.includes('link')) {
        reply = `Welcome to the DataDrone 100-Day Qualys Certified Cybersecurity Expert program! Here is what you get for just $150 all-inclusive:\n- Hands-on sandbox environment to practice real-world skills\n- Preparation for 19 Qualys certifications\n- 1,341 practice questions to test your knowledge\n- A work-experience letter included upon completion\n\nYou can register for the workshop here: https://docs.google.com/forms/d/e/1FAIpQLSdBuwBW55-RRs-RecVp9oAX8KOQh5H7xYlKcaMXjkRrMFaQ7Q/viewform?usp=header\n\nPlease reply with 👍 or type "filled" or "registered" once you complete the form!`;
      } else if (lower.includes('book') || lower.includes('meet') || lower.includes('sync')) {
        reply = 'You can book a 15-Min Google Meet on the Contact page or message +91 9342915874 directly on WhatsApp.';
      } else if (lower.includes('sheet') || lower.includes('telegram')) {
        reply = 'Every enquiry is logged automatically into Google Sheets with a structured summary and dispatched to your Telegram Bot in real time.';
      } else if (lower.includes('insta') || lower.includes('whatsapp') || lower.includes('dm')) {
        reply = 'We build official Instagram & WhatsApp assistants in English, Tamil, Hindi, and Malayalam. Share your industry on the Contact page to map your workflow.';
      } else {
        reply = 'Mithran can automate that workflow with intelligent routing, Google Sheets sync, and Telegram alerts. Visit the Contact page or WhatsApp +91 9342915874 to book a 15-min sync.';
      }
      history.push({ role: 'model', text: reply });
      appendMsg('bot', reply);
    }, 450);
  }
}
