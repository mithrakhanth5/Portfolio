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
  initCookieConsent();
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
    '1': 'Inbound Website, Instagram, or WhatsApp message captured via API webhook (EN / TA / HI / ML).',
    '2': 'AI Engine identifies business intent, replies naturally, and collects name, industry, and opt-in.',
    '3': 'Qualified lead row appended automatically to Google Sheets CRM with a concise owner summary.',
    '4': 'Instant Telegram Bot alert dispatched to the owner alongside a policy-compliant WhatsApp follow-up link.'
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
    textiles: {
      sector: 'Textiles, Spinning & Garments (Tiruppur · Coimbatore · Karur)',
      tag: 'SOUTH INDIA APPAREL HUB',
      challenge: 'Tracking spinning, dyeing, cutting, stitching, and packing stages manually while wholesale buyers wait hours for catalog and MOQ responses.',
      architecture: 'Stage-wise order status tracker synced with yarn/fabric inventory alerts, paired with an instant multilingual Instagram & WhatsApp wholesale catalog bot.',
      outcome: 'Real-time visibility across factory stages and 24/7 Tamil/English/Hindi responses to domestic & export enquiries.'
    },
    fmcg: {
      sector: 'Food Processing, Spices & FMCG (Erode · Madurai · Kochi)',
      tag: 'MANUFACTURING & DISTRIBUTION',
      challenge: 'Excel production logs, delayed dealer order confirmations, and raw material stock blind spots across daily shifts.',
      architecture: 'Daily batch & production tracking dashboard connected to automated low-stock threshold alerts, plus structured dealer order & dispatch updates via WhatsApp.',
      outcome: 'Centralized production visibility, faster dealer order turnaround, and zero manual spreadsheet copy-pasting.'
    },
    auto: {
      sector: 'Automotive, EV, Pumps & Precision Engineering (Chennai · Hosur · Coimbatore)',
      tag: 'INDUSTRIAL & OEM SUPPLY',
      challenge: 'Manual vendor RFQ follow-ups, machine downtime reporting delays, and scattered service/warranty ticket tracking.',
      architecture: 'Automated vendor RFQ & dispatch notifications, Google Sheets + Telegram floor-alert pipelines, and structured warranty/service intake bots.',
      outcome: 'Faster supplier coordination and structured service intake without chasing spreadsheets or phone calls.'
    },
    jewellery: {
      sector: 'Jewellery & Gold Retail (Thrissur · Coimbatore · Chennai)',
      tag: 'HIGH-TOUCH RETAIL',
      challenge: 'High-volume festive, bridal, and daily-rate enquiries overwhelming staff, leading to slow DM replies and missed showroom visits.',
      architecture: 'Instant collection & custom-order enquiry assistant on Instagram/WhatsApp with automated showroom appointment booking and CRM lead tagging.',
      outcome: 'Attentive 24/7 customer engagement in Tamil, Malayalam, and English with qualified showroom visits booked directly.'
    },
    healthcare: {
      sector: 'Healthcare, Multi-Specialty Clinics & Ayurveda (Kochi · Chennai · Bengaluru)',
      tag: 'CLINICS & WELLNESS',
      challenge: 'High volume of repetitive appointment booking calls, lab report status checks, and manual patient intake forms.',
      architecture: 'Automated appointment scheduling and status-lookup workflows, structured digital intake forms, and instant doctor/front-desk Telegram/WhatsApp alerts.',
      outcome: 'Reduced front-desk call load and timely, automated appointment reminders for patients.'
    },
    cosmetics: {
      sector: 'Cosmetics, Personal Care & Herbal D2C Brands (South India)',
      tag: 'D2C & BRAND GROWTH',
      challenge: 'Missed Instagram DMs asking about skin types, product shades, ingredients, MOQ, and sample orders during campaigns.',
      architecture: 'Instant DM auto-reply powered by multilingual AI, capturing buyer interest and explicit opt-in consent before delivering the WhatsApp catalog.',
      outcome: 'Every campaign DM receives an immediate, helpful response while capturing structured buyer leads into Google Sheets.'
    },
    solar: {
      sector: 'Solar, Pumps & Renewable Energy (Coimbatore · Tamil Nadu · Kerala)',
      tag: 'CLEAN TECH & B2B',
      challenge: 'Unqualified enquiries without roof size, kW load, or district details, causing slow manual site-visit scheduling.',
      architecture: 'Automated requirement qualification flow (roof type, kW load, district), instant Google Sheets CRM sync, and 15-minute discovery call scheduling.',
      outcome: 'Engineering and sales teams spend time only on pre-qualified prospects with complete technical requirements ready.'
    },
    it: {
      sector: 'IT, SaaS & Digital Agencies (Bengaluru · Chennai · Hyderabad)',
      tag: 'TECH & B2B SERVICES',
      challenge: 'Slow inbound lead qualification, manual onboarding checklists, and disconnected CRM/Slack/Telegram client notifications.',
      architecture: 'AI-powered website & social lead qualifier integrated with automated workflows, REST APIs, automated onboarding forms, and instant Telegram/CRM sync.',
      outcome: 'Zero missed inbound leads and streamlined client onboarding pipelines.'
    },
    logistics: {
      sector: 'Logistics, Cold Chain & Export-Import (Chennai · Kochi · Tuticorin)',
      tag: 'PORT & SUPPLY CHAIN',
      challenge: 'Constant shipment status phone calls, manual LR/AWB updates, and delayed customs/warehouse exception alerts.',
      architecture: 'Automated shipment status lookup on WhatsApp, structured dispatch alerts, and real-time exception notifications to operations teams via Telegram.',
      outcome: 'Reduced status-inquiry calls and instant visibility on dispatch milestones.'
    },
    education: {
      sector: 'Education, Coaching & EdTech Institutes (Coimbatore · Chennai · Kerala)',
      tag: 'ADMISSIONS & TRAINING',
      challenge: 'Hundreds of seasonal admission DMs, course fee questions, and manual counselling follow-ups.',
      architecture: 'Multilingual AI admissions counselor on Instagram & WhatsApp capturing student stream, city, and opt-in consent directly into Google Sheets.',
      outcome: 'Instant 24/7 parent & student responses with organized counsellor follow-up lists.'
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

  renderBlueprint('textiles');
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

    // If backend LEAD_API_URL is configured, send to Backend Server -> Google Sheets + Telegram Bot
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

/* ==========================================================================
   7. Cookie Consent Banner (Shown on First Visit Across All Pages)
   ========================================================================== */
function reportAcceptedVisit() {
  const consent = localStorage.getItem('mithran_cookie_consent_v2');
  if (consent !== 'accepted') return;
  if (sessionStorage.getItem('mithran_visit_logged') === '1') return;

  const base = window.MITHRAN_CONFIG && window.MITHRAN_CONFIG.RENDER_API_BASE;
  if (!base) return;
  sessionStorage.setItem('mithran_visit_logged', '1');

  let refHost = 'Direct';
  if (document.referrer) {
    try { refHost = new URL(document.referrer).hostname || 'Direct'; } catch {}
  }

  try {
    fetch(`${base.replace(/\/$/, '')}/api/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        page: window.location.pathname || '/',
        referrer: refHost,
        language: localStorage.getItem('mithran_lang') || 'en',
        screen: `${window.innerWidth}x${window.innerHeight}`
      }),
      keepalive: true
    }).catch(() => {});
  } catch {}
}

function initCookieConsent() {
  const storageKey = 'mithran_cookie_consent_v2';
  const existing = localStorage.getItem(storageKey);
  if (existing === 'accepted') {
    reportAcceptedVisit();
    return;
  }
  if (existing) return;

  const bannerHtml = `
    <aside id="cookie-banner" class="cookie-banner" role="dialog" aria-label="Cookie Preferences">
      <div class="cookie-inner">
        <div class="cookie-text">
          <div class="cookie-title" data-i18n="cookie_title">Cookie Preferences</div>
          <p class="cookie-desc" data-i18n="cookie_desc">
            We use essential cookies to remember your display and language preferences and ensure smooth site navigation.
          </p>
        </div>
        <div class="cookie-actions">
          <button id="cookie-accept-btn" type="button" class="btn btn-primary" data-i18n="cookie_accept">Accept Cookies</button>
          <button id="cookie-essential-btn" type="button" class="btn btn-secondary" data-i18n="cookie_essential">Essential Only</button>
        </div>
      </div>
    </aside>
  `;

  document.body.insertAdjacentHTML('beforeend', bannerHtml);
  if (typeof window.applySiteLanguage === 'function') {
    window.applySiteLanguage(localStorage.getItem('mithran_lang') || 'en');
  }

  const banner = document.getElementById('cookie-banner');
  const acceptBtn = document.getElementById('cookie-accept-btn');
  const essentialBtn = document.getElementById('cookie-essential-btn');

  function saveConsent(value) {
    localStorage.setItem(storageKey, value);
    document.cookie = `${storageKey}=${value}; path=/; max-age=31536000; SameSite=Lax`;
    if (value === 'accepted') {
      reportAcceptedVisit();
    }
    if (banner) {
      banner.style.opacity = '0';
      banner.style.transform = 'translateY(12px)';
      banner.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => banner.remove(), 220);
    }
  }

  if (acceptBtn) acceptBtn.addEventListener('click', () => saveConsent('accepted'));
  if (essentialBtn) essentialBtn.addEventListener('click', () => saveConsent('essential'));
}
