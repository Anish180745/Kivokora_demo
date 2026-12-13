/* ============================================================
   KIVOKORA — interactions
   ============================================================ */
document.getElementById('year').textContent = new Date().getFullYear();

const isLite = document.documentElement.classList.contains('lite');
const finePointer = !isLite && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Scroll progress bar ---------- */
const progressBar = document.createElement('div');
progressBar.className = 'scroll-progress';
progressBar.setAttribute('aria-hidden', 'true');
document.body.appendChild(progressBar);

/* ---------- Nav scroll state + hero depth + progress (rAF-throttled) ---------- */
const nav = document.getElementById('nav');
// the hero "tip back" effect is desktop-only; phones keep the hero still
const heroInner = null; // hero tip-back effect removed for performance
let scrollTicking = false;
function onScrollFrame() {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 40);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (heroInner) {
    const h = heroInner.parentElement.offsetHeight || window.innerHeight;
    heroInner.style.setProperty('--hs', Math.min(Math.max(y / h, 0), 1).toFixed(3));
  }
  scrollTicking = false;
}
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScrollFrame);
  }
}, { passive: true });
onScrollFrame();

/* ---------- Pause looping CSS animations in sections that are off-screen ---------- */
if ('IntersectionObserver' in window) {
  const offIO = new IntersectionObserver((entries) => {
    entries.forEach(e => e.target.classList.toggle('is-offscreen', !e.isIntersecting));
  }, { rootMargin: '200px 0px' });
  document.querySelectorAll('section, .footer').forEach(sec => offIO.observe(sec));
}

/* ---------- Mobile nav burger ---------- */
const burger = document.getElementById('navBurger');
burger.addEventListener('click', () => {
  const links = document.querySelector('.nav-links');
  const isOpen = links.style.display === 'flex';
  links.style.cssText = isOpen
    ? ''
    : 'display:flex;position:absolute;top:100%;left:0;right:0;flex-direction:column;background:#0A0806;padding:20px 24px;gap:16px;box-shadow:0 20px 40px -20px rgba(0,0,0,.6);border-radius:0 0 18px 18px;border-top:1px solid rgba(255,255,255,.09);';
});
document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => {
  if (window.innerWidth <= 760) document.querySelector('.nav-links').style.display = '';
}));

/* ---------- Scroll reveal ---------- */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = (el.dataset.groupIndex || 0) * 90;
      setTimeout(() => {
        el.classList.add('is-visible');
        // once the entrance finishes, switch to snappy transitions for tilt/magnet
        setTimeout(() => el.classList.add('reveal-done'), 1200);
      }, delay);
      io.unobserve(el);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('section').forEach(section => {
  const items = section.querySelectorAll('.reveal');
  items.forEach((el, i) => { el.dataset.groupIndex = i % 6; });
});
revealEls.forEach(el => io.observe(el));

/* ============================================================
   3D TILT CARDS — mouse-tracked perspective rotation
   ============================================================ */
if (finePointer) {
  document.querySelectorAll('.tilt-card').forEach(card => {
    const maxTilt = 10; // degrees
    const glare = document.createElement('span');
    glare.className = 'tilt-glare';
    glare.setAttribute('aria-hidden', 'true');
    card.appendChild(glare);
    let raf = 0;

    card.addEventListener('mousemove', (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotateY = ((x - cx) / cx) * maxTilt;
        const rotateX = -((y - cy) / cy) * maxTilt;
        const baseRot = card.style.getPropertyValue('--rot') || '0deg';
        card.style.setProperty('--gx', `${(x / rect.width) * 100}%`);
        card.style.setProperty('--gy', `${(y / rect.height) * 100}%`);
        card.style.transform = `rotate(${baseRot}) perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px) scale(1.02)`;
      });
    });

    card.addEventListener('mouseleave', () => {
      cancelAnimationFrame(raf);
      card.style.transform = '';
    });
  });
}

/* ---------- Magnetic buttons ---------- */
if (finePointer) {
  document.querySelectorAll('.btn, .usp-strip-arrow, .chat-toggle').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.28 - 3}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
}

/* ---------- Cursor light ---------- */
if (false) {
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glow);
  let gx = window.innerWidth / 2, gy = window.innerHeight / 2, tx = gx, ty = gy, running = false;
  const loop = () => {
    gx += (tx - gx) * 0.12;
    gy += (ty - gy) * 0.12;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    if (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5) requestAnimationFrame(loop);
    else running = false;
  };
  window.addEventListener('mousemove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    glow.classList.add('on');
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.addEventListener('mouseleave', () => glow.classList.remove('on'));
}

/* ---------- Portfolio fan: curve each row in 3D ---------- */
function arrangeFans() {
  document.querySelectorAll('.portfolio-fan').forEach(fan => {
    const rows = new Map();
    fan.querySelectorAll('.fan-card').forEach((card, i) => {
      card.style.setProperty('--fi', i);
      const key = Math.round(card.offsetTop / 50);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push(card);
    });
    rows.forEach(cards => {
      const mid = (cards.length - 1) / 2;
      cards.forEach((card, i) => {
        const o = mid ? (i - mid) / mid : 0;
        card.style.setProperty('--ry', `${(o * -22).toFixed(1)}deg`);
        card.style.setProperty('--tz', `${(-Math.abs(o) * 60).toFixed(0)}px`);
      });
    });
  });
}
arrangeFans();
let fanTimer;
window.addEventListener('resize', () => {
  clearTimeout(fanTimer);
  fanTimer = setTimeout(arrangeFans, 150);
});

/* ---------- Count-up stat ---------- */
document.querySelectorAll('.growth-stat').forEach(el => {
  const m = el.textContent.trim().match(/^(\d+)(.*)$/);
  if (!m || reduceMotion) return;
  const target = +m[1];
  const suffix = m[2];
  el.textContent = '0' + suffix;
  const cio = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    cio.disconnect();
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / 1600, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.5 });
  cio.observe(el);
});

/* ---------- Sub-nav scrollspy ---------- */
const subLinks = document.querySelectorAll('.subnav-inner a[href^="#"]');
if (subLinks.length) {
  const subnav = document.querySelector('.subnav');
  const targets = new Map();
  subLinks.forEach(a => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) targets.set(t, a);
  });
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const link = targets.get(entry.target);
      subLinks.forEach(l => l.classList.toggle('active', l === link));
      subnav.scrollTo({ left: link.offsetLeft - subnav.clientWidth / 2 + link.offsetWidth / 2, behavior: 'smooth' });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach((_, t) => spy.observe(t));
}

/* ---------- Hero bubble parallax ---------- */
const parallaxEls = document.querySelectorAll('[data-parallax]');
if (parallaxEls.length && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let pxRatio = 0, pyRatio = 0, pxTicking = false;
  const applyParallax = () => {
    parallaxEls.forEach(el => {
      const strength = parseFloat(el.dataset.parallax) || 0.3;
      el.style.transform = `translate3d(${pxRatio * 40 * strength}px, ${pyRatio * 40 * strength}px, 0)`;
    });
    pxTicking = false;
  };
  window.addEventListener('mousemove', (e) => {
    pxRatio = (e.clientX / window.innerWidth) - 0.5;
    pyRatio = (e.clientY / window.innerHeight) - 0.5;
    if (!pxTicking) { pxTicking = true; requestAnimationFrame(applyParallax); }
  }, { passive: true });
}

/* ============================================================
   CHATBOT — "Kiva", rule-based assistant
   ============================================================ */
const chatbot = document.getElementById('chatbot');
const chatToggle = document.getElementById('chatToggle');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatQuick = document.getElementById('chatQuick');

const QUICK_REPLIES = [
  { label: 'What services do you offer?', key: 'services' },
  { label: 'How does the process work?', key: 'process' },
  { label: 'What does it cost?', key: 'pricing' },
  { label: 'Do you build AI automations?', key: 'ai' },
  { label: 'Book a free audit', key: 'book' }
];

const KB = [
  {
    keys: ['ai automation', ' ai ', 'ai?', 'automation', 'crm', 'attendance', 'menu', 'auto reply', 'auto-reply', 'chatbot', 'whatsapp bot'],
    reply: "Yes — we build AI automations: custom CRMs, attendance management systems, digital menu & ordering systems, WhatsApp/Instagram auto-reply bots, AI chatbots, lead-capture & follow-up workflows and booking systems. Each one is quoted after a short review of your process. Check the AI Automation section on our Packages page, or book a free audit."
  },
  {
    keys: ['service', 'offer', 'what do you do', 'brand', 'website', 'seo', 'ads', 'social', 'marketplace'],
    reply: "Kivokora runs your entire digital business under one roof: Performance Marketing, Social Media, Content Marketing, Brand & Design, Websites, Search & SEO, and AI Automation & CRM. One team handles all of it, so nothing gets lost between vendors."
  },
  {
    keys: ['process', 'how does it work', 'steps', 'work with you', 'onboarding'],
    reply: "We follow a 5-step process: Discover → Plan → Develop → Design → Deliver. You can see the full breakdown in the 'Process' section above — every stage feeds the next, so nothing is built in isolation."
  },
  {
    keys: ['price', 'pricing', 'cost', 'how much', 'budget', 'fee'],
    reply: "Here's a quick look: Social Media from ₹9,999/month, Performance Marketing from ₹8,000/month (ad spend extra), Websites from ₹18,000 one-time, and Combo Growth Bundles from ₹25,000. AI automations are quoted after a quick review. See every plan on our Packages page (packages.html) — or book a free audit for a tailored quote."
  },
  {
    keys: ['book', 'audit', 'call', 'meeting', 'talk to', 'contact', 'strategy session', 'consult', 'schedule'],
    reply: "I'd love to set that up. Tap 'Book Free Audit' at the top of the page — it's a free, no-pressure session where we map out an actionable roadmap for your business."
  },
  {
    keys: ['different', 'why kivokora', 'why you', 'vs agency', 'traditional agency', 'better than'],
    reply: "Most businesses end up hiring 4-5 different vendors — a logo agency, a website team, an ads freelancer, an SEO agency — all with different goals and zero accountability. Kivokora replaces that with one team, one strategy, and one goal: your business growth."
  },
  {
    keys: ['time', 'how long', 'timeline', 'duration'],
    reply: "It varies by scope — we'll give you a concrete timeline during your free audit based on exactly what your business needs."
  },
  {
    keys: ['industries', 'niche', 'type of business', 'who do you work with'],
    reply: "We work with growing businesses across e-commerce, local services, D2C brands, and B2B companies — basically anyone who's tired of managing five different vendors instead of one growth partner."
  },
  {
    keys: ['human', 'real person', 'talk to someone', 'agent'],
    reply: "Happy to connect you with the team — the fastest way is booking a free Growth Audit using the button above. A real strategist will walk through your business with you."
  },
  {
    keys: ['hello', 'hi', 'hey', 'yo'],
    reply: "Hey! I'm Kiva, Kivokora's assistant. Ask me about our services, our process, pricing, or how to book a free growth audit."
  },
  {
    keys: ['thank', 'thanks', 'great', 'awesome', 'cool'],
    reply: "Anytime! If you want a tailored growth plan, booking your free audit is the best next step 🚀"
  }
];

const FALLBACK = "Good question — I don't have a scripted answer for that yet, but the team can help directly. Try booking a free Growth Audit, or ask me about our services, process, pricing, or what makes Kivokora different.";

function addMessage(text, sender) {
  const el = document.createElement('div');
  el.className = 'msg ' + (sender === 'user' ? 'msg-user' : 'msg-bot');
  el.textContent = text;
  chatMessages.appendChild(el);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return el;
}

function showTyping() {
  const el = document.createElement('div');
  el.className = 'msg-typing';
  el.id = 'typingIndicator';
  el.innerHTML = '<span></span><span></span><span></span>';
  chatMessages.appendChild(el);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
function hideTyping() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

function botReply(userText) {
  const t = userText.toLowerCase();
  let match = KB.find(entry => entry.keys.some(k => t.includes(k)));
  const reply = match ? match.reply : FALLBACK;
  showTyping();
  setTimeout(() => {
    hideTyping();
    addMessage(reply, 'bot');
  }, 550 + Math.random() * 400);
}

function renderQuickReplies() {
  chatQuick.innerHTML = '';
  QUICK_REPLIES.forEach(q => {
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.type = 'button';
    chip.textContent = q.label;
    chip.addEventListener('click', () => handleUserMessage(q.label));
    chatQuick.appendChild(chip);
  });
}

function handleUserMessage(text) {
  if (!text.trim()) return;
  addMessage(text, 'user');
  chatInput.value = '';
  botReply(text);
}

let chatInitialized = false;
function initChat() {
  if (chatInitialized) return;
  chatInitialized = true;
  addMessage("Hi, I'm Kiva 👋 — Kivokora's assistant. Ask me about our services, process, pricing, or how to book your free growth audit.", 'bot');
  renderQuickReplies();
}

chatToggle.addEventListener('click', () => {
  chatbot.classList.toggle('open');
  if (chatbot.classList.contains('open')) {
    initChat();
    setTimeout(() => chatInput.focus(), 300);
  }
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  handleUserMessage(chatInput.value);
});

/* ============================================================
   AUDIT CONTACT FORM MODAL
   ============================================================ */
const auditModalOverlay = document.getElementById('auditModalOverlay');
const auditModalClose = document.getElementById('auditModalClose');
const auditForm = document.getElementById('auditForm');
const auditFormStatus = document.getElementById('auditFormStatus');
const auditFormSubmit = document.getElementById('auditFormSubmit');

const AUDIT_FORM_ENDPOINT = 'https://formspree.io/f/xzdneqeg';

function openAuditModal() {
  auditModalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAuditModal() {
  auditModalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.open-audit-form').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    openAuditModal();
  });
});

auditModalClose.addEventListener('click', closeAuditModal);

auditModalOverlay.addEventListener('click', (e) => {
  if (e.target === auditModalOverlay) closeAuditModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && auditModalOverlay.classList.contains('open')) closeAuditModal();
});

auditForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const services = Array.from(auditForm.querySelectorAll('input[name="services"]:checked')).map(cb => cb.value);
  const formData = new FormData(auditForm);
  formData.delete('services');
  formData.append('services', services.length ? services.join(', ') : 'None selected');
  formData.append('_subject', 'New Free Growth Audit Request — Kivokora');

  auditFormSubmit.disabled = true;
  auditFormSubmit.textContent = 'Sending…';
  auditFormStatus.textContent = '';
  auditFormStatus.className = 'audit-form-status';

  try {
    const response = await fetch(AUDIT_FORM_ENDPOINT, {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      auditFormStatus.textContent = "Thanks! We've received your request and will reach out shortly.";
      auditFormStatus.classList.add('success');
      auditForm.reset();
      setTimeout(closeAuditModal, 2500);
    } else {
      throw new Error('Submission failed');
    }
  } catch (err) {
    auditFormStatus.textContent = 'Something went wrong. Please try again or email us directly at contact@kivokora.com.';
    auditFormStatus.classList.add('error');
  } finally {
    auditFormSubmit.disabled = false;
    auditFormSubmit.textContent = 'Submit Request';
  }
});

/* ============================================================
   INSTANT WHATSAPP FORM
   3 quick steps → opens WhatsApp with a ready-made message to
   Kivokora, and also emails a copy via Formspree as a backup.
   ============================================================ */
(function () {
  /* ---------- build the popup (same on every page) ---------- */
  const popup = document.createElement('div');
  popup.className = 'if-pop';
  popup.id = 'instantPopup';
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-modal', 'true');
  popup.setAttribute('aria-label', 'Quick enquiry on WhatsApp');
  popup.innerHTML = `
  <div class="if-pop-box">
    <button type="button" class="if-pop-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
    <div class="if-pop-intro">
      <span class="if-pop-tag"><i class="fa-solid fa-bolt"></i> Instant enquiry · 30 sec</span>
      <h3>Get your growth plan <span class="text-flame">on WhatsApp</span></h3>
    </div>
    <div class="if-card">
          <div class="if-head">
            <div class="if-avatar"><img src="favicon-32x32.png" alt="" width="22" height="22"></div>
            <div class="if-head-text"><strong>Kivokora Team</strong><span><i class="if-online"></i>Online · replies on WhatsApp</span></div>
            <span class="if-count"><b class="if-step-num">1</b>/3</span>
          </div>
          <div class="if-progress"><span class="if-bar"></span></div>
    
          <form class="if-form" novalidate>
            <div class="if-step is-active" data-step="1">
              <h3>What do you need help with?</h3>
              <p class="if-hint">Pick one or more</p>
              <div class="if-chips"><label class="if-chip"><input type="checkbox" name="need" value="Social Media"><span><i class="fa-solid fa-hashtag"></i>Social Media</span></label><label class="if-chip"><input type="checkbox" name="need" value="Performance Ads"><span><i class="fa-solid fa-bullseye"></i>Performance Ads</span></label><label class="if-chip"><input type="checkbox" name="need" value="Website"><span><i class="fa-solid fa-laptop-code"></i>Website</span></label><label class="if-chip"><input type="checkbox" name="need" value="Combo Bundle"><span><i class="fa-solid fa-layer-group"></i>Combo Bundle</span></label><label class="if-chip"><input type="checkbox" name="need" value="AI Automation"><span><i class="fa-solid fa-robot"></i>AI Automation</span></label><label class="if-chip"><input type="checkbox" name="need" value="Branding & Design"><span><i class="fa-solid fa-palette"></i>Branding & Design</span></label><label class="if-chip"><input type="checkbox" name="need" value="SEO"><span><i class="fa-solid fa-magnifying-glass"></i>SEO</span></label><label class="if-chip"><input type="checkbox" name="need" value="Not sure yet"><span><i class="fa-solid fa-circle-question"></i>Not sure yet</span></label></div>
              <p class="if-error" data-for="1">Please pick at least one option.</p>
            </div>
    
            <div class="if-step" data-step="2">
              <h3>What's your monthly budget?</h3>
              <div class="if-chips if-chips-col"><label class="if-chip"><input type="radio" name="budget" value="Under ₹10,000"><span><i class="fa-solid fa-seedling"></i>Under ₹10,000</span></label><label class="if-chip"><input type="radio" name="budget" value="₹10,000 – ₹25,000"><span><i class="fa-solid fa-chart-line"></i>₹10,000 – ₹25,000</span></label><label class="if-chip"><input type="radio" name="budget" value="₹25,000 – ₹50,000"><span><i class="fa-solid fa-rocket"></i>₹25,000 – ₹50,000</span></label><label class="if-chip"><input type="radio" name="budget" value="₹50,000+"><span><i class="fa-solid fa-crown"></i>₹50,000+</span></label><label class="if-chip"><input type="radio" name="budget" value="Not decided"><span><i class="fa-solid fa-circle-question"></i>Not decided</span></label></div>
              <h3 class="if-sub">When do you want to start?</h3>
              <div class="if-chips"><label class="if-chip"><input type="radio" name="start" value="This week"><span><i class="fa-solid fa-bolt"></i>This week</span></label><label class="if-chip"><input type="radio" name="start" value="This month"><span><i class="fa-solid fa-calendar-days"></i>This month</span></label><label class="if-chip"><input type="radio" name="start" value="Just exploring"><span><i class="fa-solid fa-compass"></i>Just exploring</span></label></div>
              <p class="if-error" data-for="2">Please choose a budget and a start time.</p>
            </div>
    
            <div class="if-step" data-step="3">
              <h3>Where should we reply?</h3>
              <div class="if-field"><input type="text" name="name" placeholder=" " autocomplete="name" required><label>Your name *</label></div>
              <div class="if-field if-phone"><span class="if-cc">+91</span><input type="tel" name="phone" placeholder=" " inputmode="numeric" maxlength="10" autocomplete="tel-national" required><label>WhatsApp number *</label></div>
              <div class="if-row">
                <div class="if-field"><input type="text" name="business" placeholder=" " autocomplete="organization"><label>Business name</label></div>
                <div class="if-field"><input type="text" name="city" placeholder=" " autocomplete="address-level2"><label>City</label></div>
              </div>
              <div class="if-field"><textarea name="message" rows="2" placeholder=" "></textarea><label>Anything else? (optional)</label></div>
              <p class="if-error" data-for="3">Please enter your name and a valid 10-digit WhatsApp number.</p>
            </div>
    
            <div class="if-step if-done" data-step="4">
              <div class="if-done-icon"><i class="fa-solid fa-check"></i></div>
              <h3>You're all set, <span class="if-done-name">there</span>!</h3>
              <p>WhatsApp has opened with your enquiry ready — just tap <strong>Send</strong>. We've also received your details and will reply shortly.</p>
              <a class="btn btn-primary if-wa-again" href="#" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> Open WhatsApp again</a>
              <button type="button" class="if-restart">Send another enquiry</button>
            </div>
    
            <div class="if-nav">
              <button type="button" class="if-back" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button>
              <button type="button" class="btn btn-primary if-next">Continue <i class="fa-solid fa-arrow-right"></i></button>
              <button type="submit" class="btn if-submit"><i class="fa-brands fa-whatsapp"></i> Send on WhatsApp</button>
            </div>
          </form>
  </div>`;
  document.body.appendChild(popup);

  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'if-launcher';
  launcher.innerHTML = '<i class="fa-brands fa-whatsapp"></i><span>Quick Enquiry</span>';
  document.body.appendChild(launcher);

  const store = {
    get(k) { try { return sessionStorage.getItem(k) || localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v, persist) { try { (persist ? localStorage : sessionStorage).setItem(k, v); } catch (e) {} }
  };
  let lastFocus = null;
  function openPop() {
    if (popup.classList.contains('open')) return;
    lastFocus = document.activeElement;
    popup.classList.add('open');
    launcher.classList.remove('show');
    document.body.style.overflow = 'hidden';
    setTimeout(() => popup.querySelector('.if-pop-close').focus({ preventScroll: true }), 50);
  }
  function closePop() {
    popup.classList.remove('open');
    document.body.style.overflow = '';
    store.set('kv_if_seen', '1');
    launcher.classList.add('show');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  popup.querySelector('.if-pop-close').addEventListener('click', closePop);
  popup.addEventListener('click', (e) => { if (e.target === popup) closePop(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && popup.classList.contains('open')) closePop(); });
  launcher.addEventListener('click', openPop);
  document.querySelectorAll('.open-instant-form').forEach(b => b.addEventListener('click', (e) => { e.preventDefault(); openPop(); }));

  // auto-open a few seconds after the page loads — once per visit, never after a lead was sent
  if (store.get('kv_if_done') || store.get('kv_if_seen')) {
    launcher.classList.add('show');
  } else {
    setTimeout(() => {
      const busy = document.querySelector('.audit-modal-overlay.open, .chatbot.open');
      if (busy) { launcher.classList.add('show'); return; }
      openPop();
    }, 4000);
  }
  window.__kvInstantDone = () => store.set('kv_if_done', '1', true);

  const WA_NUMBER = '917439731993';
  const FORM_ENDPOINT = 'https://formspree.io/f/xzdneqeg';

  document.querySelectorAll('.if-card').forEach(card => {
    const form = card.querySelector('.if-form');
    const steps = [...form.querySelectorAll('.if-step')];
    const bar = card.querySelector('.if-bar');
    const num = card.querySelector('.if-step-num');
    const back = form.querySelector('.if-back');
    const next = form.querySelector('.if-next');
    const waAgain = form.querySelector('.if-wa-again');
    let current = 1;

    const values = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);
    const field = (name) => form.querySelector(`[name="${name}"]`);

    function show(n) {
      current = n;
      steps.forEach(s => s.classList.toggle('is-active', +s.dataset.step === n));
      form.querySelectorAll('.if-error').forEach(e => e.classList.remove('show'));
      bar.style.width = (n >= 4 ? 100 : n * 33.33) + '%';
      num.textContent = Math.min(n, 3);
      back.hidden = n === 1 || n === 4;
      form.classList.toggle('on-last', n === 3);
      form.classList.toggle('on-done', n === 4);
      if (n === 3) setTimeout(() => field('name').focus({ preventScroll: true }), 250);
    }

    function valid(n) {
      let ok = true;
      if (n === 1) ok = values('need').length > 0;
      if (n === 2) ok = values('budget').length > 0 && values('start').length > 0;
      if (n === 3) {
        const phone = field('phone').value.replace(/\D/g, '');
        const nameOk = field('name').value.trim().length >= 2;
        const phoneOk = /^[6-9]\d{9}$/.test(phone);
        field('name').parentElement.classList.toggle('is-bad', !nameOk);
        field('phone').parentElement.classList.toggle('is-bad', !phoneOk);
        ok = nameOk && phoneOk;
      }
      form.querySelector(`.if-error[data-for="${n}"]`).classList.toggle('show', !ok);
      return ok;
    }

    // single-choice questions move on by themselves once both are answered
    form.addEventListener('change', (e) => {
      if (current === 2 && e.target.type === 'radio' && values('budget').length && values('start').length) {
        setTimeout(() => show(3), 220);
      }
    });
    field('phone').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); });

    next.addEventListener('click', () => { if (valid(current)) show(current + 1); });
    back.addEventListener('click', () => show(Math.max(1, current - 1)));
    form.querySelector('.if-restart').addEventListener('click', () => { form.reset(); show(1); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!valid(3)) return;
      const name = field('name').value.trim();
      const phone = field('phone').value.replace(/\D/g, '');
      const business = field('business').value.trim();
      const city = field('city').value.trim();
      const note = field('message').value.trim();

      const lines = [
        'Hi Kivokora! 👋 I filled the instant form on your website.',
        '',
        `*Name:* ${name}`,
        `*WhatsApp:* +91 ${phone}`,
        business && `*Business:* ${business}`,
        city && `*City:* ${city}`,
        `*Looking for:* ${values('need').join(', ')}`,
        `*Monthly budget:* ${values('budget')[0]}`,
        `*Want to start:* ${values('start')[0]}`,
        note && `*Note:* ${note}`
      ].filter(l => l !== '' && l !== false && l !== undefined);
      lines.splice(1, 0, '');
      const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

      // open WhatsApp right away (inside the click, so pop-up blockers allow it)
      const win = window.open(waUrl, '_blank');
      if (win) win.opener = null;
      else window.location.href = waUrl;
      waAgain.href = waUrl;

      // backup copy to email — fire and forget
      const data = new FormData();
      data.append('_subject', `New Instant Form lead — ${name}`);
      data.append('name', name);
      data.append('phone', '+91 ' + phone);
      data.append('business', business || '-');
      data.append('city', city || '-');
      data.append('services', values('need').join(', '));
      data.append('budget', values('budget')[0]);
      data.append('start', values('start')[0]);
      data.append('message', note || '-');
      data.append('source', 'Instant WhatsApp form — ' + location.pathname);
      fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' }, keepalive: true }).catch(() => {});

      if (typeof gtag === 'function') gtag('event', 'generate_lead', { method: 'instant_whatsapp_form' });

      card.querySelector('.if-done-name').textContent = name.split(' ')[0];
      if (window.__kvInstantDone) window.__kvInstantDone();
      show(4);
    });

    show(1);
  });
})();

/* ============================================================
   ANALYTICS EVENTS (Google Analytics 4)
   Every WhatsApp / call / email click and form send shows up in
   GA4 → Reports → Engagement → Events.
   ============================================================ */
(function () {
  const track = (name, params) => { if (typeof gtag === 'function') gtag('event', name, params || {}); };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a, button');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    const label = (a.textContent || '').trim().slice(0, 60);
    if (href.includes('wa.me')) track('whatsapp_click', { link_text: label, page: location.pathname });
    else if (href.startsWith('tel:')) track('phone_click', { page: location.pathname });
    else if (href.startsWith('mailto:')) track('email_click', { page: location.pathname });
    else if (a.classList.contains('open-audit-form')) track('audit_form_open', { link_text: label, page: location.pathname });
    else if (a.classList.contains('if-launcher')) track('instant_form_open', { method: 'launcher' });
    else if (a.id === 'chatToggle') track('chatbot_open', { page: location.pathname });
  }, { capture: true });

  const pop = document.getElementById('instantPopup');
  if (pop) new MutationObserver(() => { if (pop.classList.contains('open')) track('instant_form_view', { page: location.pathname }); })
    .observe(pop, { attributes: true, attributeFilter: ['class'] });

  const audit = document.getElementById('auditForm');
  if (audit) audit.addEventListener('submit', () => track('generate_lead', { method: 'audit_form' }));
})();

/* ============================================================
   CLIENT WORK GALLERY — filters + lightbox (work.html)
   ============================================================ */
(function () {
  const grid = document.querySelector('.pf-grid');
  if (!grid) return;
  const items = [...grid.querySelectorAll('.pf-item')];
  const filters = document.querySelectorAll('.pf-filter');
  filters.forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filters.forEach(b => b.classList.toggle('active', b === btn));
    items.forEach(it => it.classList.toggle('is-hidden', f !== 'all' && it.dataset.cat !== f));
  }));

  const lb = document.getElementById('pfLightbox');
  const img = lb.querySelector('img');
  const title = lb.querySelector('figcaption strong');
  const desc = lb.querySelector('figcaption span');
  let index = 0, lastFocus = null;
  const visible = () => items.filter(it => !it.classList.contains('is-hidden'));

  function show(i) {
    const list = visible();
    index = (i + list.length) % list.length;
    const it = list[index];
    img.src = it.dataset.full;
    img.alt = it.querySelector('img').alt;
    title.innerHTML = it.dataset.title;
    desc.innerHTML = it.dataset.desc;
  }
  function open(it) {
    lastFocus = it;
    show(visible().indexOf(it));
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    lb.querySelector('.pf-lb-close').focus({ preventScroll: true });
    if (typeof gtag === 'function') gtag('event', 'portfolio_view', { item: it.dataset.title });
  }
  function close() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  items.forEach(it => it.addEventListener('click', () => open(it)));
  lb.querySelector('.pf-lb-close').addEventListener('click', close);
  lb.querySelector('.pf-lb-prev').addEventListener('click', () => show(index - 1));
  lb.querySelector('.pf-lb-next').addEventListener('click', () => show(index + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  // swipe on phones
  let sx = 0;
  lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  });
})();
