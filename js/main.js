/**
 * Mithran Automation — Core Interactive Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initScrollProgress();
  initMobileNav();
  initArchitectureVisualizer();
  initIndustryBlueprints();
  initDiscoveryForm();
});

/* ==========================================================================
   1. White Primary / Soft Dark Slate Theme Toggle
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const sunIcon = document.getElementById('icon-sun');
  const moonIcon = document.getElementById('icon-moon');
  const root = document.documentElement;

  const savedTheme = localStorage.getItem('mithran_theme_v2') || 'light';
  applyTheme(savedTheme);

  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
      if (sunIcon) sunIcon.style.display = 'block';
      if (moonIcon) moonIcon.style.display = 'none';
      if (window.automationScene) window.automationScene.setTheme(true);
    } else {
      root.removeAttribute('data-theme');
      if (sunIcon) sunIcon.style.display = 'none';
      if (moonIcon) moonIcon.style.display = 'block';
      if (window.automationScene) window.automationScene.setTheme(false);
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const isDark = root.getAttribute('data-theme') === 'dark';
      const nextTheme = isDark ? 'light' : 'dark';
      localStorage.setItem('mithran_theme_v2', nextTheme);
      applyTheme(nextTheme);
    });
  }
}

/* ==========================================================================
   2. Top Scroll Reading Progress Bar
   ========================================================================== */
function initScrollProgress() {
  const progressBar = document.getElementById('scroll-progress-bar');
  if (!progressBar) return;

  window.addEventListener('scroll', () => {
    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (height > 0) {
      progressBar.style.width = `${(winScroll / height) * 100}%`;
    }
  }, { passive: true });
}

/* ==========================================================================
   3. Mobile Navigation Drawer
   ========================================================================== */
function initMobileNav() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');
  const overlay = document.getElementById('mobile-nav-overlay');
  const closeBtn = document.getElementById('mobile-nav-close');
  const links = document.querySelectorAll('.mobile-nav-link');

  function open() {
    if (drawer && overlay) {
      drawer.classList.add('active');
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function close() {
    if (drawer && overlay) {
      drawer.classList.remove('active');
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (menuBtn) menuBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (overlay) overlay.addEventListener('click', close);
  links.forEach(l => l.addEventListener('click', close));
}

/* ==========================================================================
   4. Live Interactive Workflow Visualizer (Simulated Demo)
   ========================================================================== */
function initArchitectureVisualizer() {
  const nodes = document.querySelectorAll('.arch-node');
  const outputBox = document.getElementById('arch-sim-output');
  const replayBtn = document.getElementById('arch-replay-btn');

  if (!nodes.length || !outputBox) return;

  const stepOutputs = {
    '1': '[SIMULATED DEMO · STEP 01] Inbound Website / Instagram / WhatsApp message captured via API webhook (EN / TA / HI / ML).',
    '2': '[SIMULATED DEMO · STEP 02] Gemini AI Engine identifies business intent, responds naturally, and captures name + industry + opt-in.',
    '3': '[SIMULATED DEMO · STEP 03] Qualified lead row appended automatically to Google Sheets CRM + Tamil/English owner summary.',
    '4': '[SIMULATED DEMO · STEP 04] Instant Telegram Bot alert sent to owner + policy-compliant WhatsApp follow-up link.'
  };

  let activeStep = 1;
  let timer = null;

  function setStep(stepNum) {
    activeStep = parseInt(stepNum, 10);
    nodes.forEach(n => {
      n.classList.toggle('active', n.dataset.step === String(stepNum));
    });
    outputBox.textContent = stepOutputs[String(stepNum)] || stepOutputs['1'];
  }

  nodes.forEach(node => {
    node.addEventListener('click', () => {
      if (timer) clearInterval(timer);
      setStep(node.dataset.step);
    });
  });

  function startAutoCycle() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      const next = activeStep >= 4 ? 1 : activeStep + 1;
      setStep(next);
    }, 3400);
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      setStep(1);
      startAutoCycle();
    });
  }

  setStep(1);
  startAutoCycle();
}

/* ==========================================================================
   5. Industry Solution Blueprints (Interactive Tabs)
   ========================================================================== */
function initIndustryBlueprints() {
  const tabBtns = document.querySelectorAll('.industry-tab-btn');
  if (!tabBtns.length) return;

  const blueprints = {
    fmcg: {
      sector: 'Food & FMCG Manufacturing',
      tag: 'MANUFACTURING PIPELINE',
      challenge: 'Excel production logs, delayed dealer order confirmations, and raw material stock blind spots across daily shifts.',
      architecture: 'Daily batch & production tracking dashboard connected to automated low-stock threshold alerts, plus structured dealer order & dispatch updates via WhatsApp.',
      outcome: 'Centralized production visibility, faster dealer order turnaround, and zero manual spreadsheet copy-pasting between factory floor and dispatch.'
    },
    textiles: {
      sector: 'Textiles & Garments',
      tag: 'APPAREL & WHOLESALE',
      challenge: 'Tracking cutting, stitching, and packing stages manually while wholesale buyers wait hours for catalog and MOQ responses.',
      architecture: 'Stage-wise order status tracker synced with fabric/accessory inventory alerts, paired with an instant Instagram & WhatsApp wholesale catalog assistant.',
      outcome: 'Real-time visibility across production stages and 24/7 multilingual responses to wholesale enquiries.'
    },
    cosmetics: {
      sector: 'Cosmetics & Skincare Brands',
      tag: 'D2C & BRAND GROWTH',
      challenge: 'Missed Instagram DMs asking about product shades, ingredients, MOQ, and sample orders during peak campaigns.',
      architecture: 'Instant DM auto-reply powered by multilingual AI, capturing buyer interest and explicit opt-in consent before delivering the WhatsApp catalog and shade guide.',
      outcome: 'Every campaign DM receives an immediate, helpful response while capturing structured buyer leads into your CRM.'
    },
    jewellery: {
      sector: 'Jewellery & Retail',
      tag: 'HIGH-TOUCH RETAIL',
      challenge: 'High-volume festive and collection enquiries overwhelming staff, leading to slow replies and missed showroom appointments.',
      architecture: 'Instant price and collection enquiry assistant on Instagram/WhatsApp with automated showroom appointment booking and CRM lead tagging.',
      outcome: 'Consistent, attentive customer experience around the clock with qualified showroom visits booked directly.'
    },
    healthcare: {
      sector: 'Logistics & Healthcare / Clinics',
      tag: 'OPERATIONS & SCHEDULING',
      challenge: 'High volume of repetitive shipment status calls, patient appointment reminders, and manual intake questionnaires.',
      architecture: 'Automated booking and status-lookup workflows, structured digital intake forms, and instant team notifications via Telegram or WhatsApp.',
      outcome: 'Reduced front-desk call load and timely, automated updates for patients and logistics partners.'
    },
    solar: {
      sector: 'Solar & B2B Services',
      tag: 'B2B LEAD QUALIFICATION',
      challenge: 'Unqualified enquiries without roof size, monthly load, or location details, causing slow manual quote follow-ups.',
      architecture: 'Automated requirement qualification flow (roof type, kW load, district), instant Google Sheets CRM sync, and 15-minute discovery call scheduling.',
      outcome: 'Sales teams spend time only on pre-qualified B2B prospects with complete technical requirements ready.'
    }
  };

  const titleEl = document.getElementById('bp-sector-title');
  const tagEl = document.getElementById('bp-sector-tag');
  const challengeEl = document.getElementById('bp-challenge');
  const archEl = document.getElementById('bp-architecture');
  const outcomeEl = document.getElementById('bp-outcome');

  function renderBlueprint(key) {
    const bp = blueprints[key];
    if (!bp) return;
    if (titleEl) titleEl.textContent = bp.sector;
    if (tagEl) tagEl.textContent = bp.tag;
    if (challengeEl) challengeEl.textContent = bp.challenge;
    if (archEl) archEl.textContent = bp.architecture;
    if (outcomeEl) outcomeEl.textContent = bp.outcome;
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderBlueprint(btn.dataset.industry);
    });
  });

  renderBlueprint('fmcg');
}

/* ==========================================================================
   6. Smart 15-Min Discovery Sync Form (Server API + Google Sheets + Telegram + WhatsApp)
   ========================================================================== */
function initDiscoveryForm() {
  const form = document.getElementById('discovery-sync-form');
  const feedback = document.getElementById('form-feedback');
  const emailFallbackLink = document.getElementById('email-fallback-link');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const payload = {
      name: document.getElementById('lead-name').value.trim(),
      company: document.getElementById('lead-company').value.trim(),
      industry: document.getElementById('lead-industry').value,
      language: document.getElementById('lead-language').value,
      contact: document.getElementById('lead-contact').value.trim(),
      bottleneck: document.getElementById('lead-bottleneck').value.trim(),
      source: 'Website Discovery Form'
    };

    // If backend LEAD_API_URL is configured, send to Node.js Server -> Google Sheets + Telegram Bot
    if (window.MITHRAN_CONFIG && window.MITHRAN_CONFIG.LEAD_API_URL) {
      try {
        await fetch(window.MITHRAN_CONFIG.LEAD_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn('Backend lead sync skipped/unavailable:', err);
      }
    }

    const summaryText =
`MITHRAN AUTOMATIONS — 15-Min Discovery Sync Request
--------------------------------------------------
Name: ${payload.name}
Company / Brand: ${payload.company}
Industry: ${payload.industry}
Preferred Language: ${payload.language}
Contact (WhatsApp/Email): ${payload.contact}

Manual Process / Bottleneck:
${payload.bottleneck}`;

    const waUrl = `https://wa.me/919342915874?text=${encodeURIComponent(summaryText)}`;
    const mailtoUrl = `mailto:s.mithrakhanth@gmail.com?subject=${encodeURIComponent(`15-Min Discovery Sync: ${payload.company} (${payload.name})`)}&body=${encodeURIComponent(summaryText)}`;

    if (emailFallbackLink) emailFallbackLink.href = mailtoUrl;
    if (feedback) feedback.classList.add('active');

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });
}
