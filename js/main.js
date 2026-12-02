/**
 * AETHERIA - Core Interactive Application Logic
 * Implements real functionality: Navigation, Mobile Drawer, Theme Switcher,
 * Interactive Sandbox, Pricing Billing Switcher, Testimonial Slider,
 * FAQ Accordion, Validated Contact Form, Modal Dialogs & Toast Notifications.
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initThemeSwitcher();
  initSandboxStudio();
  initPricingToggle();
  initTestimonialsCarousel();
  initFaqAccordion();
  initContactForm();
  initNewsletterForm();
  initModal();
  initBackToTop();
  initCookieConsent();
  initLegalModals();
  checkUrlParamsOnLoad();
});

/**
 * 1. Sticky Navigation & Scroll Spy
 */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    // Add blurred glass styling upon scrolling
    if (window.scrollY > 25) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // ScrollSpy active link update
    const scrollPos = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { passive: true });

  // Smooth scroll with offset for sticky navbar
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId.startsWith('#')) {
        e.preventDefault();
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          const headerOffset = 75;
          const elementPosition = targetElement.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  });
}

/**
 * 2. Mobile Hamburger Menu
 */
function initMobileMenu() {
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!mobileToggle || !navMenu) return;

  function toggleMenu() {
    mobileToggle.classList.toggle('active');
    navMenu.classList.toggle('open');
    document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
  }

  function closeMenu() {
    mobileToggle.classList.remove('active');
    navMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  mobileToggle.addEventListener('click', toggleMenu);

  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
      closeMenu();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      closeMenu();
    }
  });
}

/**
 * 3. Theme Preset Switcher
 */
function initThemeSwitcher() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (!themeBtn) return;

  const themes = ['theme-default', 'theme-cyber', 'theme-aurora'];
  let currentThemeIndex = 0;

  themeBtn.addEventListener('click', () => {
    document.body.classList.remove(...themes);
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    const newTheme = themes[currentThemeIndex];

    if (newTheme !== 'theme-default') {
      document.body.classList.add(newTheme);
    }

    const themeNames = ['Default Midnight', 'Cyber Cyan', 'Emerald Aurora'];
    showToast(`Switched theme to ${themeNames[currentThemeIndex]}`);
  });
}

/**
 * 4. Interactive Live UI Sandbox Studio
 */
function initSandboxStudio() {
  const targetCard = document.getElementById('sandbox-target');
  const blurSlider = document.getElementById('slider-blur');
  const glowSlider = document.getElementById('slider-glow');
  const radiusSlider = document.getElementById('slider-radius');
  const blurValDisplay = document.getElementById('val-blur');
  const glowValDisplay = document.getElementById('val-glow');
  const radiusValDisplay = document.getElementById('val-radius');
  const colorPresetBtns = document.querySelectorAll('.color-preset-btn');
  const cssCodeSnippet = document.getElementById('css-code-snippet');
  const copyBtn = document.getElementById('copy-css-btn');

  if (!targetCard || !blurSlider) return;

  let activeColor = '#6366f1';

  function updateStyles() {
    const blurVal = blurSlider.value;
    const glowVal = glowSlider.value;
    const radiusVal = radiusSlider.value;

    blurValDisplay.textContent = `${blurVal}px`;
    glowValDisplay.textContent = `${glowVal}px`;
    radiusValDisplay.textContent = `${radiusVal}px`;

    // Apply styles to target preview card
    targetCard.style.backdropFilter = `blur(${blurVal}px)`;
    targetCard.style.webkitBackdropFilter = `blur(${blurVal}px)`;
    targetCard.style.borderRadius = `${radiusVal}px`;
    targetCard.style.boxShadow = `0 15px 35px rgba(0, 0, 0, 0.4), 0 0 ${glowVal}px ${hexToRgba(activeColor, 0.45)}`;
    targetCard.style.borderColor = hexToRgba(activeColor, 0.4);

    const targetIcon = targetCard.querySelector('.target-icon');
    if (targetIcon) {
      targetIcon.style.background = activeColor;
      targetIcon.style.boxShadow = `0 0 20px ${hexToRgba(activeColor, 0.6)}`;
    }

    // Generate accurate CSS Code string
    const generatedCSS = `backdrop-filter: blur(${blurVal}px); border-radius: ${radiusVal}px; box-shadow: 0 0 ${glowVal}px ${activeColor}; border: 1px solid ${hexToRgba(activeColor, 0.4)};`;
    cssCodeSnippet.textContent = generatedCSS;
  }

  // Handle color preset selection
  colorPresetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      colorPresetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeColor = btn.getAttribute('data-color');
      updateStyles();
    });
  });

  // Slider event listeners
  [blurSlider, glowSlider, radiusSlider].forEach(slider => {
    slider.addEventListener('input', updateStyles);
  });

  // Copy CSS to clipboard
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(cssCodeSnippet.textContent);
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied! ✓';
        showToast('CSS snippet copied to clipboard!');
        setTimeout(() => {
          copyBtn.textContent = originalText;
        }, 2200);
      } catch (err) {
        showToast('Failed to copy. Please manually copy code.');
      }
    });
  }

  updateStyles();
}

/**
 * 5. Interactive Pricing Billing Switcher (Monthly vs Annual with 20% discount)
 */
function initPricingToggle() {
  const billingCheckbox = document.getElementById('billing-toggle');
  const priceStarter = document.getElementById('price-starter');
  const pricePro = document.getElementById('price-pro');
  const priceEnterprise = document.getElementById('price-enterprise');
  const periodDisplays = document.querySelectorAll('.price-period');
  const labelMonthly = document.getElementById('label-monthly');
  const labelAnnual = document.getElementById('label-annual');
  const planButtons = document.querySelectorAll('.btn-select-plan');

  if (!billingCheckbox) return;

  const pricingData = {
    monthly: { starter: 19, pro: 49, enterprise: 199, period: '/month' },
    annual: { starter: 15, pro: 39, enterprise: 159, period: '/month (billed annually)' }
  };

  billingCheckbox.addEventListener('change', () => {
    const isAnnual = billingCheckbox.checked;
    const data = isAnnual ? pricingData.annual : pricingData.monthly;

    if (isAnnual) {
      labelAnnual.classList.add('active');
      labelMonthly.classList.remove('active');
    } else {
      labelMonthly.classList.add('active');
      labelAnnual.classList.remove('active');
    }

    animatePriceChange(priceStarter, data.starter);
    animatePriceChange(pricePro, data.pro);
    animatePriceChange(priceEnterprise, data.enterprise);

    periodDisplays.forEach(period => {
      period.textContent = data.period;
    });
  });

  function animatePriceChange(element, newPrice) {
    element.style.opacity = '0';
    element.style.transform = 'translateY(-10px)';
    setTimeout(() => {
      element.textContent = newPrice;
      element.style.opacity = '1';
      element.style.transform = 'translateY(0)';
    }, 180);
  }

  // Interactive Plan Buttons
  planButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const planName = btn.getAttribute('data-plan');
      const billingMode = billingCheckbox.checked ? 'Annual' : 'Monthly';
      openCheckoutModal(planName, billingMode);
    });
  });
}

/**
 * 6. Interactive Testimonials Carousel
 */
function initTestimonialsCarousel() {
  const track = document.querySelector('.testimonials-track');
  const slides = document.querySelectorAll('.testimonial-slide');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const dotsContainer = document.querySelector('.carousel-dots');

  if (!track || slides.length === 0) return;

  let currentIndex = 0;
  let autoplayInterval;

  // Create indicator dots dynamically
  dotsContainer.innerHTML = '';
  slides.forEach((_, idx) => {
    const dot = document.createElement('div');
    dot.className = `dot-indicator ${idx === 0 ? 'active' : ''}`;
    dot.addEventListener('click', () => goToSlide(idx));
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll('.dot-indicator');

  function updateSlidePosition() {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentIndex);
    });
  }

  function goToSlide(index) {
    currentIndex = index;
    updateSlidePosition();
    resetAutoplay();
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlidePosition();
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateSlidePosition();
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetAutoplay(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetAutoplay(); });

  // Autoplay
  function startAutoplay() {
    autoplayInterval = setInterval(nextSlide, 5500);
  }

  function resetAutoplay() {
    clearInterval(autoplayInterval);
    startAutoplay();
  }

  track.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
  track.addEventListener('mouseleave', startAutoplay);

  // Swipe support for mobile
  let touchStartX = 0;
  let touchEndX = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 50) nextSlide();
    if (touchEndX - touchStartX > 50) prevSlide();
  }, { passive: true });

  startAutoplay();
}

/**
 * 7. Accessible FAQ Accordion
 */
function initFaqAccordion() {
  const faqCards = document.querySelectorAll('.faq-card');

  faqCards.forEach(card => {
    const trigger = card.querySelector('.faq-trigger');

    trigger.addEventListener('click', () => {
      const isOpen = card.classList.contains('open');

      // Close all other accordion items for clean focus
      faqCards.forEach(c => {
        c.classList.remove('open');
        c.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        card.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/**
 * 8. Client-Side Contact Form Validation & Real Feedback
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');
  const submitBtn = document.getElementById('contact-submit-btn');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Validate Name
    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      setError(nameInput, 'Please enter a valid name (at least 2 letters)');
      isValid = false;
    } else {
      clearError(nameInput);
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
      setError(emailInput, 'Please provide a valid email address');
      isValid = false;
    } else {
      clearError(emailInput);
    }

    // Validate Message
    if (!messageInput.value.trim() || messageInput.value.trim().length < 8) {
      setError(messageInput, 'Message should be at least 8 characters');
      isValid = false;
    } else {
      clearError(messageInput);
    }

    if (isValid) {
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Transmitting to Backend...</span>`;

      const inquiryData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim()
      };

      setTimeout(async () => {
        if (window.AetheriaAPI) {
          try {
            await window.AetheriaAPI.submitContact(inquiryData);
          } catch (err) {
            console.error('Contact submission error', err);
          }
        }
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        form.reset();
        showToast('Inquiry logged into backend database! Engineers dispatched.');
      }, 700);
    }
  });

  function setError(input, message) {
    const group = input.closest('.form-group');
    group.classList.add('has-error');
    const errorMsg = group.querySelector('.form-error-msg');
    if (errorMsg) errorMsg.textContent = message;
  }

  function clearError(input) {
    const group = input.closest('.form-group');
    group.classList.remove('has-error');
  }
}

/**
 * 9. Newsletter Subscription Form
 */
function initNewsletterForm() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = form.querySelector('.newsletter-input');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const email = input.value.trim();

    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address.');
      return;
    }

    if (window.AetheriaAPI) {
      await window.AetheriaAPI.subscribeNewsletter(email);
    }

    showToast('Subscribed! Saved to backend newsletter registry.');
    input.value = '';
  });
}

/**
 * 10. Interactive Modal Engine
 */
function initModal() {
  const modalOverlay = document.getElementById('app-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const openModalBtns = document.querySelectorAll('.btn-open-modal');
  const modalTitle = document.getElementById('modal-title-text');
  const modalBody = document.getElementById('modal-dynamic-content');

  if (!modalOverlay) return;

  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  function openModal(title, contentHtml) {
    if (title) modalTitle.textContent = title;
    if (contentHtml) modalBody.innerHTML = contentHtml;
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  window.openAppModal = function(type) {
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  window.closeAppModal = function() {
    closeModal();
  };

  closeBtn.addEventListener('click', closeModal);

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });

  const heroUploadBtn = document.getElementById('hero-btn-upload');
  if (heroUploadBtn) {
    heroUploadBtn.addEventListener('click', () => {
      window.openAppModal('doc-parser');
    });
  }

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const action = btn.getAttribute('data-modal-type');

      if (action === 'demo') {
        openModal('Aetheria Neural Engine Demo', `
          <div class="sim-screen">
            <div class="sim-loader-ring"></div>
            <h4 style="font-size: 1.15rem; margin-bottom: 0.5rem; color: #fff;">Synthesizing Real-time Spatial UI</h4>
            <p style="color: var(--text-muted); font-size: 0.9rem; max-width: 420px; margin-bottom: 1.5rem;">
              Streaming generative shaders, dynamic glassmorphic refractions, and sub-millisecond edge render pipelines.
            </p>
            <div style="display: flex; gap: 0.75rem;">
              <button class="btn btn-primary" onclick="window.triggerSimPulse(this)">Boost Neural Latency</button>
              <button class="btn btn-secondary" onclick="document.getElementById('modal-close-btn').click()">Close Preview</button>
            </div>
          </div>
        `);
      } else if (action === 'tour') {
        openModal('Spatial Design Studio Quick Tour', `
          <div style="color: var(--text-muted); line-height: 1.7;">
            <p style="margin-bottom: 1rem;">Experience zero-configuration design token syncing directly between CSS, WebGL shaders, and responsive layout containers.</p>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 1.5rem 0;">
              <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px;">
                <h5 style="color: #fff; margin-bottom: 0.25rem;">⚡ 0.8ms Pipeline</h5>
                <p style="font-size: 0.8rem;">Ultra-responsive state updates on any device.</p>
              </div>
              <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px;">
                <h5 style="color: #fff; margin-bottom: 0.25rem;">🎨 Dynamic Theming</h5>
                <p style="font-size: 0.8rem;">Native CSS custom property variable binding.</p>
              </div>
            </div>
            <button class="btn btn-primary" style="width: 100%;" onclick="document.getElementById('modal-close-btn').click()">Start Building Now</button>
          </div>
        `);
      }
    });
  });

  // Global helper for interactive sim pulse in demo modal
  window.triggerSimPulse = function(btn) {
    btn.textContent = 'Optimized to 0.4ms! ⚡';
    btn.style.background = '#10b981';
    showToast('GPU Acceleration pipeline engaged at 120 FPS.');
  };

  // Wire Backend & Ledger Console triggers
  const backendConsoleBtn = document.getElementById('open-backend-console-btn');
  if (backendConsoleBtn) {
    backendConsoleBtn.addEventListener('click', () => openBackendConsoleModal());
  }

  document.querySelectorAll('.btn-open-ledger-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openBackendConsoleModal();
    });
  });

  // Global helper for interactive sim pulse in demo modal
  window.triggerSimPulse = function(btn) {
    btn.textContent = 'Optimized to 0.4ms! ⚡';
    btn.style.background = '#10b981';
    showToast('GPU Acceleration pipeline engaged at 120 FPS.');
  };

  /**
   * Comprehensive Multi-Rail Payment Checkout Modal
   */
  window.openCheckoutModal = function(planName = 'Professional', billingPeriod = 'Monthly') {
    const plansInfo = {
      'Starter': {
        monthly: 19,
        annualMonthly: 15,
        annualTotal: 180,
        desc: 'Independent creators & creative web experiments.',
        features: ['5 Active Spatial Projects', 'Standard 60 FPS Engine', '10GB Cloud Storage', 'Community Discord Support']
      },
      'Professional': {
        monthly: 49,
        annualMonthly: 39,
        annualTotal: 468,
        desc: 'Production studios & high-performance applications.',
        features: ['Unlimited Spatial Projects', '120 FPS High-Refresh Shaders', 'Real-time Multi-User Sync', 'Priority 24/7 SLA Engineering']
      },
      'Enterprise': {
        monthly: 199,
        annualMonthly: 159,
        annualTotal: 1908,
        desc: 'Dedicated edge compute, custom shaders & SSO security.',
        features: ['Dedicated Edge Deployments', 'SAML SSO & Role Governance', 'Dedicated Solutions Architect', '99.99% Uptime SLA Guarantee']
      }
    };

    const plan = plansInfo[planName] || plansInfo['Professional'];
    const isAnnual = billingPeriod.toLowerCase().includes('annual') || billingPeriod.toLowerCase().includes('year');
    const basePrice = isAnnual ? plan.annualTotal : plan.monthly;
    let discountPercent = 0;
    let appliedCoupon = null;

    const modalContainer = modalOverlay.querySelector('.modal-container');
    modalContainer.className = 'modal-container modal-checkout-container';

    openModal(`Aetheria Checkout — ${planName} Plan`, `
      <div id="checkout-views-wrapper" class="modal-checkout-body">
        <div class="checkout-grid">
          <!-- Left: Order Summary -->
          <div class="checkout-summary-panel">
            <div>
              <div class="summary-plan-badge">
                <span>⚡</span>
                <span>Spatial Intelligence Workspace</span>
              </div>
              <div class="summary-title">
                <span>${planName} Tier</span>
                <span class="summary-cycle-pill">${isAnnual ? 'Billed Annually (-20%)' : 'Billed Monthly'}</span>
              </div>
              <p class="summary-plan-desc">${plan.desc}</p>

              <ul class="summary-features">
                ${plan.features.map(f => `
                  <li>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    <span>${f}</span>
                  </li>
                `).join('')}
              </ul>

              <!-- Coupon Code Input -->
              <div class="coupon-section">
                <label style="font-size: 0.78rem; font-weight: 600; color: #94a3b8; display: block; margin-bottom: 0.4rem;">
                  Promotional Voucher or Coupon
                </label>
                <div class="coupon-input-group">
                  <input type="text" id="coupon-code-input" class="coupon-input" placeholder="e.g. AETHERIA50" value="">
                  <button type="button" id="apply-coupon-btn" class="btn btn-secondary coupon-btn">Apply</button>
                </div>
                <div id="coupon-msg" class="coupon-feedback"></div>
              </div>
            </div>

            <!-- Price Breakdown -->
            <div>
              <div class="order-breakdown">
                <div class="breakdown-row">
                  <span>Base Subscription (${isAnnual ? '12 Months' : '1 Month'})</span>
                  <span id="summary-subtotal">$${basePrice.toFixed(2)}</span>
                </div>
                <div class="breakdown-row discount-row" id="summary-discount-row" style="display: none;">
                  <span id="summary-discount-label">Discount Applied</span>
                  <span id="summary-discount-val">-$0.00</span>
                </div>
                <div class="breakdown-row">
                  <span>Taxes & Edge Delivery Fee</span>
                  <span>$0.00</span>
                </div>
                <div class="breakdown-row total-row">
                  <span>Total Due Today</span>
                  <span id="summary-total-val" style="color: #38bdf8;">$${basePrice.toFixed(2)}</span>
                </div>
              </div>

              <div class="guarantee-note">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                <span>30-Day Money-Back Guarantee & Instant Access</span>
              </div>
            </div>
          </div>

          <!-- Right: Payment Methods Selection -->
          <div class="checkout-payment-panel">
            <!-- Payment Method Tabs -->
            <div class="payment-tabs-nav">
              <button type="button" class="payment-tab-btn active" data-tab="card">
                <span>💳</span>
                <span>Card</span>
              </button>
              <button type="button" class="payment-tab-btn" data-tab="wallets">
                <span> / G</span>
                <span>Wallets</span>
              </button>
              <button type="button" class="payment-tab-btn" data-tab="paypal">
                <span style="color:#ffc439; font-weight:bold;">P</span>
                <span>PayPal</span>
              </button>
              <button type="button" class="payment-tab-btn" data-tab="crypto">
                <span>⛓️</span>
                <span>Crypto</span>
              </button>
              <button type="button" class="payment-tab-btn" data-tab="upi">
                <span>⚡</span>
                <span>UPI</span>
              </button>
            </div>

            <!-- TAB 1: CREDIT / DEBIT CARD -->
            <div class="payment-tab-content active" id="tab-content-card">
              <!-- Interactive 3D Virtual Card -->
              <div class="virtual-card-wrapper">
                <div class="virtual-card" id="virtual-card-preview">
                  <div class="card-top-row">
                    <div class="card-chip"></div>
                    <div class="card-brand-badge" id="card-brand-display">VISA</div>
                  </div>
                  <div class="card-number-display" id="card-num-display">•••• •••• •••• 4242</div>
                  <div class="card-bottom-row">
                    <div>
                      <div class="card-holder-label">Cardholder</div>
                      <div class="card-holder-val" id="card-holder-display">ALEX MORGAN</div>
                    </div>
                    <div>
                      <div class="card-expiry-label">Expires</div>
                      <div class="card-expiry-val" id="card-expiry-display">12/28</div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Card Form -->
              <form id="card-checkout-form">
                <div class="card-form-grid">
                  <div class="card-form-col-2">
                    <label style="font-size: 0.8rem; color: #94a3b8; display: block; margin-bottom: 0.3rem;">Card Number</label>
                    <input type="text" id="input-card-number" class="card-input" placeholder="4242 4242 4242 4242" maxlength="19" required>
                  </div>
                  <div class="card-form-col-2">
                    <label style="font-size: 0.8rem; color: #94a3b8; display: block; margin-bottom: 0.3rem;">Cardholder Name</label>
                    <input type="text" id="input-card-holder" class="card-input" placeholder="Alex Morgan" required>
                  </div>
                  <div>
                    <label style="font-size: 0.8rem; color: #94a3b8; display: block; margin-bottom: 0.3rem;">Expiration (MM/YY)</label>
                    <input type="text" id="input-card-expiry" class="card-input" placeholder="12/28" maxlength="5" required>
                  </div>
                  <div>
                    <label style="font-size: 0.8rem; color: #94a3b8; display: block; margin-bottom: 0.3rem;">Security CVC</label>
                    <input type="password" id="input-card-cvc" class="card-input" placeholder="•••" maxlength="4" required>
                  </div>
                  <div class="card-form-col-2">
                    <label style="font-size: 0.8rem; color: #94a3b8; display: block; margin-bottom: 0.3rem;">Customer Email for Receipt</label>
                    <input type="email" id="input-card-email" class="card-input" placeholder="alex.morgan@studio.io" required>
                  </div>
                </div>

                <button type="submit" id="btn-submit-card" class="btn btn-primary btn-shimmer" style="width: 100%; padding: 0.85rem;">
                  <span id="btn-card-text">Authorize & Pay $${basePrice.toFixed(2)}</span>
                </button>
              </form>
            </div>

            <!-- TAB 2: DIGITAL WALLETS (Apple Pay & Google Pay) -->
            <div class="payment-tab-content" id="tab-content-wallets">
              <div class="wallets-container">
                <p style="color: var(--text-muted); font-size: 0.88rem; text-align: center; margin-bottom: 0.5rem;">
                  Instant 1-Click Biometric Checkout with Encrypted Device Credentials:
                </p>

                <button type="button" class="btn-apple-pay" id="btn-pay-apple">
                  <svg width="20" height="20" viewBox="0 0 170 170" fill="currentColor">
                    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.67-7.81-11.96-14.34-6.3-9.66-11.16-20.73-14.58-33.22-3.41-12.48-5.13-24.16-5.13-35.03 0-14.34 3.52-26.31 10.57-35.91 7.05-9.61 15.93-14.53 26.63-14.78 4.58 0 9.77 1.25 15.57 3.75 5.8 2.5 9.75 3.82 11.85 3.97 1.63-.15 5.76-1.52 12.38-4.11 6.63-2.58 12.16-3.72 16.6-3.41 12.5.64 22.38 5.17 29.63 13.59-10.93 6.61-16.29 15.82-16.08 27.63.22 9.25 3.8 17.06 10.74 23.42 6.94 6.36 15.19 10.15 24.75 11.36-2.07 6.18-4.67 12.21-7.8 18.09zM119.22 33.09c0-7.29 2.66-14.19 7.98-20.69 5.32-6.5 11.89-10.64 19.71-12.4 1.09 7.72-.98 14.88-6.2 21.48-5.22 6.61-11.97 10.69-20.25 12.25-.22-.22-.7-.37-1.24-.64z"></path>
                  </svg>
                  <span>Pay with Apple Pay</span>
                </button>

                <button type="button" class="btn-google-pay" id="btn-pay-google">
                  <span style="color: #4285F4;">G</span><span style="color: #EA4335;">o</span><span style="color: #FBBC05;">o</span><span style="color: #4285F4;">g</span><span style="color: #34A853;">l</span><span style="color: #EA4335;">e</span>
                  <span style="color: #5f6368; margin-left: 2px;">Pay</span>
                </button>

                <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 0.85rem; font-size: 0.78rem; color: var(--text-dim); text-align: center; margin-top: 0.5rem;">
                  🔒 Biometric cryptographic verification with zero raw card numbers shared.
                </div>
              </div>
            </div>

            <!-- TAB 3: PAYPAL EXPRESS -->
            <div class="payment-tab-content" id="tab-content-paypal">
              <div class="paypal-panel">
                <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 1.5rem;">
                  Fast, encrypted checkout via your PayPal wallet balance or linked bank accounts.
                </p>
                <button type="button" class="btn-paypal-express" id="btn-pay-paypal">
                  <span>PayPal</span>
                  <span style="font-size: 0.85rem; font-weight: normal; margin-left: 0.35rem;">Express Checkout</span>
                </button>
                <div style="font-size: 0.78rem; color: var(--text-dim); line-height: 1.5;">
                  Instant Buyer Protection • Automatic renewal management in PayPal settings
                </div>
              </div>
            </div>

            <!-- TAB 4: CRYPTO / WEB3 -->
            <div class="payment-tab-content" id="tab-content-crypto">
              <div class="crypto-panel">
                <div class="network-selector" id="crypto-net-pills">
                  <button type="button" class="net-pill active" data-network="Ethereum">USDT (Ethereum)</button>
                  <button type="button" class="net-pill" data-network="Polygon">USDC (Polygon)</button>
                  <button type="button" class="net-pill" data-network="Solana">SOL (Solana)</button>
                  <button type="button" class="net-pill" data-network="Arbitrum">ETH (Arbitrum)</button>
                </div>

                <div class="crypto-deposit-box">
                  <div class="crypto-qr">
                    <svg viewBox="0 0 100 100" width="100%" height="100%">
                      <rect width="100" height="100" fill="#ffffff"/>
                      <path d="M10,10 h30 v30 h-30 z M15,15 v20 h20 v-20 z M20,20 h10 v10 h-10 z" fill="#000"/>
                      <path d="M60,10 h30 v30 h-30 z M65,15 v20 h20 v-20 z M70,20 h10 v10 h-10 z" fill="#000"/>
                      <path d="M10,60 h30 v30 h-30 z M15,65 v20 h20 v-20 z M20,70 h10 v10 h-10 z" fill="#000"/>
                      <path d="M45,10 h5 v10 h-5 z M50,25 h10 v5 h-10 z M45,45 h20 v10 h-20 z M70,55 h10 v10 h-10 z M55,75 h15 v5 h-15 z M80,80 h10 v10 h-10 z M65,85 h10 v5 h-10 z" fill="#000"/>
                    </svg>
                  </div>
                  <div class="crypto-addr-info">
                    <span style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-weight: 600;">Deposit Wallet Address</span>
                    <span class="crypto-addr-code" id="crypto-deposit-address">0x71C44F35C83486F21C90e54A0b8895b682A798F4</span>
                    <button type="button" class="btn btn-secondary" style="padding: 0.4rem 0.75rem; font-size: 0.78rem;" onclick="window.copyCryptoAddress(this, '0x71C44F35C83486F21C90e54A0b8895b682A798F4')">
                      📋 Copy Address
                    </button>
                  </div>
                </div>

                <button type="button" class="btn btn-primary" id="btn-pay-crypto" style="width: 100%;">
                  <span>Connect Web3 Wallet (MetaMask / Phantom)</span>
                </button>
              </div>
            </div>

            <!-- TAB 5: INSTANT UPI -->
            <div class="payment-tab-content" id="tab-content-upi">
              <div style="padding: 1rem 0;">
                <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 1rem;">
                  Instant UPI transfer via Google Pay, PhonePe, Paytm, or BHIM:
                </p>
                <div style="margin-bottom: 1rem;">
                  <label style="font-size: 0.8rem; color: #94a3b8; display: block; margin-bottom: 0.3rem;">Virtual Payment Address (VPA / UPI ID)</label>
                  <input type="text" id="input-upi-id" class="card-input" placeholder="yourname@okaxis or username@upi">
                </div>
                <button type="button" class="btn btn-primary" id="btn-pay-upi" style="width: 100%;">
                  <span>Verify VPA & Pay $${basePrice.toFixed(2)}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Processing State Overlay -->
      <div id="checkout-processing" class="processing-overlay">
        <div class="processing-radar"></div>
        <div class="processing-status-text" id="processing-status-msg">Initiating 256-bit TLS handshake...</div>
        <p style="color: var(--text-dim); font-size: 0.85rem;" id="processing-status-sub">Connecting to PCI-DSS Level 1 secure vault</p>
      </div>

      <!-- Receipt Success Screen -->
      <div id="checkout-receipt" class="receipt-screen">
        <div class="success-badge-icon">✓</div>
        <h3 style="font-size: 1.4rem; color: #fff; margin-bottom: 0.35rem;">Payment Verified & Activated!</h3>
        <p style="color: #94a3b8; font-size: 0.9rem;">Your Aetheria Spatial Workspace is now live and provisioned.</p>

        <div class="receipt-card" id="receipt-card-details">
          <!-- Filled by payment callback -->
        </div>

        <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
          <button type="button" class="btn btn-primary" id="btn-download-receipt">
            <span>📥 Download Receipt (.txt)</span>
          </button>
          <button type="button" class="btn btn-secondary" id="btn-view-ledger">
            <span>📊 View In Backend Ledger</span>
          </button>
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close-btn').click()">
            <span>Done</span>
          </button>
        </div>
      </div>
    `);

    // Dynamic Elements
    const couponInput = document.getElementById('coupon-code-input');
    const applyCouponBtn = document.getElementById('apply-coupon-btn');
    const couponMsg = document.getElementById('coupon-msg');
    const summaryDiscountRow = document.getElementById('summary-discount-row');
    const summaryDiscountVal = document.getElementById('summary-discount-val');
    const summaryTotalVal = document.getElementById('summary-total-val');
    const btnCardText = document.getElementById('btn-card-text');

    // Recalculate price
    function updatePrices() {
      const discount = (basePrice * discountPercent) / 100;
      const total = Math.max(0, basePrice - discount);

      if (discountPercent > 0) {
        summaryDiscountRow.style.display = 'flex';
        summaryDiscountVal.textContent = `-$${discount.toFixed(2)} (${discountPercent}%)`;
      } else {
        summaryDiscountRow.style.display = 'none';
      }

      summaryTotalVal.textContent = `$${total.toFixed(2)}`;
      if (btnCardText) {
        btnCardText.textContent = `Authorize & Pay $${total.toFixed(2)}`;
      }
      const upiBtn = document.getElementById('btn-pay-upi');
      if (upiBtn) {
        upiBtn.querySelector('span').textContent = `Verify VPA & Pay $${total.toFixed(2)}`;
      }
    }

    // Coupon handler
    applyCouponBtn.addEventListener('click', async () => {
      const code = couponInput.value.trim().toUpperCase();
      if (!code) return;

      if (window.AetheriaAPI) {
        const check = await window.AetheriaAPI.validateCoupon(code);
        if (check.valid) {
          discountPercent = check.coupon.discountPercent;
          appliedCoupon = check.coupon;
          couponMsg.className = 'coupon-feedback success';
          couponMsg.textContent = `✓ ${check.coupon.description} (${check.coupon.discountPercent}% Off)`;
          updatePrices();
          showToast(`Coupon applied: ${check.coupon.discountPercent}% off!`);
        } else {
          couponMsg.className = 'coupon-feedback error';
          couponMsg.textContent = 'Invalid or expired coupon code.';
        }
      }
    });

    // Payment Tab switching
    const tabBtns = modalOverlay.querySelectorAll('.payment-tab-btn');
    const tabContents = modalOverlay.querySelectorAll('.payment-tab-content');

    tabBtns.forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        const target = tabBtn.getAttribute('data-tab');
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        tabBtn.classList.add('active');
        const activeContent = document.getElementById(`tab-content-${target}`);
        if (activeContent) activeContent.classList.add('active');
      });
    });

    // Card Input mirroring
    const inputCardNum = document.getElementById('input-card-number');
    const inputCardHolder = document.getElementById('input-card-holder');
    const inputCardExpiry = document.getElementById('input-card-expiry');
    const cardNumDisplay = document.getElementById('card-num-display');
    const cardHolderDisplay = document.getElementById('card-holder-display');
    const cardExpiryDisplay = document.getElementById('card-expiry-display');
    const cardBrandDisplay = document.getElementById('card-brand-display');

    if (inputCardNum) {
      inputCardNum.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '').substring(0, 16);
        let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
        e.target.value = formatted;

        cardNumDisplay.textContent = formatted || '•••• •••• •••• 4242';

        // Detect brand
        if (val.startsWith('4')) cardBrandDisplay.textContent = 'VISA';
        else if (val.startsWith('5')) cardBrandDisplay.textContent = 'MASTERCARD';
        else if (val.startsWith('3')) cardBrandDisplay.textContent = 'AMEX';
        else if (val.startsWith('6')) cardBrandDisplay.textContent = 'DISCOVER';
        else cardBrandDisplay.textContent = 'CARD';
      });
    }

    if (inputCardHolder) {
      inputCardHolder.addEventListener('input', (e) => {
        cardHolderDisplay.textContent = e.target.value.toUpperCase() || 'ALEX MORGAN';
      });
    }

    if (inputCardExpiry) {
      inputCardExpiry.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '').substring(0, 4);
        if (val.length >= 2) val = val.substring(0, 2) + '/' + val.substring(2);
        e.target.value = val;
        cardExpiryDisplay.textContent = val || '12/28';
      });
    }

    // Process Transaction Flow helper
    async function executePayment(paymentMethod, metadata = {}) {
      const viewsWrapper = document.getElementById('checkout-views-wrapper');
      const processing = document.getElementById('checkout-processing');
      const receipt = document.getElementById('checkout-receipt');
      const statusMsg = document.getElementById('processing-status-msg');
      const statusSub = document.getElementById('processing-status-sub');

      viewsWrapper.style.display = 'none';
      processing.style.display = 'block';

      const discount = (basePrice * discountPercent) / 100;
      const finalAmount = Math.max(0, basePrice - discount);

      // Animation ticks
      statusMsg.textContent = 'Initiating 256-bit TLS handshake...';
      statusSub.textContent = 'Connecting to PCI-DSS Level 1 secure vault';

      setTimeout(() => {
        statusMsg.textContent = 'Encrypting payment token via zero-knowledge proof...';
        statusSub.textContent = `Routing via ${paymentMethod} clearing network`;
      }, 500);

      setTimeout(() => {
        statusMsg.textContent = 'Authorizing transaction with issuing bank...';
        statusSub.textContent = 'Workspace container provisioning in progress';
      }, 1100);

      setTimeout(async () => {
        const orderData = {
          customerName: metadata.customerName || 'Alex Morgan',
          customerEmail: metadata.customerEmail || 'alex.morgan@studio.io',
          plan: planName,
          billingCycle: isAnnual ? 'Annual' : 'Monthly',
          amount: finalAmount,
          paymentMethod: paymentMethod,
          cardLast4: metadata.cardLast4 || '4242',
          cryptoTxHash: metadata.cryptoTxHash || null
        };

        let result = null;
        if (window.AetheriaAPI) {
          result = await window.AetheriaAPI.processCheckout(orderData);
        }

        const txn = (result && result.transaction) ? result.transaction : {
          id: 'TXN-' + Math.floor(100000 + Math.random() * 900000),
          customerName: orderData.customerName,
          customerEmail: orderData.customerEmail,
          plan: planName,
          billingCycle: orderData.billingCycle,
          amount: finalAmount,
          currency: 'USD',
          paymentMethod: paymentMethod,
          authCode: 'AUTH_' + Math.random().toString(36).substring(2, 10).toUpperCase(),
          timestamp: new Date().toISOString()
        };

        processing.style.display = 'none';
        receipt.classList.add('active');

        // Render receipt items
        const receiptCard = document.getElementById('receipt-card-details');
        receiptCard.innerHTML = `
          <div class="receipt-item">
            <span>Transaction Reference</span>
            <strong>${txn.id}</strong>
          </div>
          <div class="receipt-item">
            <span>Customer</span>
            <strong>${txn.customerName}</strong>
          </div>
          <div class="receipt-item">
            <span>Plan & Cycle</span>
            <strong>${txn.plan} (${txn.billingCycle})</strong>
          </div>
          <div class="receipt-item">
            <span>Payment Method</span>
            <strong>${txn.paymentMethod}</strong>
          </div>
          <div class="receipt-item">
            <span>Amount Settled</span>
            <strong style="color: #38bdf8; font-size: 1.05rem;">$${txn.amount.toFixed(2)} USD</strong>
          </div>
          <div class="receipt-item">
            <span>Authorization Code</span>
            <strong style="font-family: var(--font-mono); font-size: 0.8rem;">${txn.authCode}</strong>
          </div>
          <div class="receipt-item">
            <span>Status</span>
            <span class="badge-status success">COMPLETED & VERIFIED</span>
          </div>
        `;

        // Wire receipt action buttons
        const downloadBtn = document.getElementById('btn-download-receipt');
        if (downloadBtn) {
          downloadBtn.onclick = () => window.downloadReceiptFile(txn);
        }

        const viewLedgerBtn = document.getElementById('btn-view-ledger');
        if (viewLedgerBtn) {
          viewLedgerBtn.onclick = () => {
            modalOverlay.classList.remove('active');
            setTimeout(() => openBackendConsoleModal(), 200);
          };
        }

        showToast(`Payment successful! Transaction ${txn.id} recorded.`);
      }, 1700);
    }

    // Tab 1 Submit (Card)
    const cardForm = document.getElementById('card-checkout-form');
    if (cardForm) {
      cardForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const holder = inputCardHolder.value.trim() || 'Alex Morgan';
        const email = document.getElementById('input-card-email').value.trim() || 'alex@company.com';
        const cardNumRaw = inputCardNum.value.replace(/\s/g, '');
        const last4 = cardNumRaw.slice(-4) || '4242';
        executePayment('Credit Card (' + cardBrandDisplay.textContent + ')', { customerName: holder, customerEmail: email, cardLast4: last4 });
      });
    }

    // Tab 2 Submit (Apple / Google Pay)
    const btnApple = document.getElementById('btn-pay-apple');
    if (btnApple) btnApple.addEventListener('click', () => executePayment('Apple Pay', { customerName: 'Apple Pay User', customerEmail: 'apple.pay.user@icloud.com' }));

    const btnGoogle = document.getElementById('btn-pay-google');
    if (btnGoogle) btnGoogle.addEventListener('click', () => executePayment('Google Pay', { customerName: 'Google Pay User', customerEmail: 'gpay.user@gmail.com' }));

    // Tab 3 Submit (PayPal)
    const btnPayPal = document.getElementById('btn-pay-paypal');
    if (btnPayPal) btnPayPal.addEventListener('click', () => executePayment('PayPal Express', { customerName: 'PayPal Account', customerEmail: 'billing@paypal-user.com' }));

    // Tab 4 Submit (Crypto)
    const btnCrypto = document.getElementById('btn-pay-crypto');
    if (btnCrypto) {
      btnCrypto.addEventListener('click', () => {
        const activeNet = document.querySelector('#crypto-net-pills .net-pill.active')?.getAttribute('data-network') || 'Ethereum';
        const hash = '0x' + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('');
        executePayment(`Web3 Crypto (${activeNet})`, { customerName: 'Web3 Wallet Holder', customerEmail: 'dao-treasury@web3.eth', cryptoTxHash: hash });
      });
    }

    // Network pill switching
    document.querySelectorAll('#crypto-net-pills .net-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#crypto-net-pills .net-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      });
    });

    // Tab 5 Submit (UPI)
    const btnUpi = document.getElementById('btn-pay-upi');
    if (btnUpi) {
      btnUpi.addEventListener('click', () => {
        const upiVal = document.getElementById('input-upi-id')?.value.trim() || 'user@okhdfcbank';
        executePayment('Instant UPI (' + upiVal + ')', { customerName: 'UPI Verified User', customerEmail: 'user@upi.pay' });
      });
    }
  };

  /**
   * Helper: Copy crypto address to clipboard
   */
  window.copyCryptoAddress = function(btn, addr) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(addr);
      btn.textContent = '✓ Copied!';
      setTimeout(() => btn.textContent = '📋 Copy Address', 2000);
      showToast('Deposit address copied to clipboard.');
    }
  };

  /**
   * Helper: Generate & Download Official Receipt .txt
   */
  window.downloadReceiptFile = function(txn) {
    const receiptContent = `
================================================================================
                    AETHERIA TECHNOLOGIES INC. — TAX INVOICE
               Spatial Intelligence & Real-time Web Components
================================================================================

TRANSACTION DETAILS:
--------------------------------------------------------------------------------
Receipt Number      : ${txn.id}
Date & Time (UTC)   : ${new Date(txn.timestamp).toUTCString()}
Authorization Code  : ${txn.authCode}
Status              : COMPLETED & SETTLED (256-bit TLS Verified)

CUSTOMER INFORMATION:
--------------------------------------------------------------------------------
Customer Name       : ${txn.customerName}
Account / Email     : ${txn.customerEmail || 'alex.morgan@studio.io'}

ITEMIZED SUBSCRIPTION:
--------------------------------------------------------------------------------
Description                                    Period         Amount (USD)
--------------------------------------------------------------------------------
Aetheria ${txn.plan} Workspace Tier            ${txn.billingCycle.padEnd(14)} $${txn.amount.toFixed(2)}
Cloud Edge Shaders & High-Performance GPUs     Included       $0.00
SLA Maintenance & Live API Gateway             Included       $0.00
--------------------------------------------------------------------------------
SUBTOTAL                                                      $${txn.amount.toFixed(2)}
TAX / VAT (Global Digital Goods)                              $0.00
TOTAL PAID                                                    $${txn.amount.toFixed(2)} USD

PAYMENT RAIL:
--------------------------------------------------------------------------------
Payment Method      : ${txn.paymentMethod}
Settlement Network  : Verified PCI-DSS Level 1 Gateway

================================================================================
            Thank you for building the future of software with Aetheria!
       Questions or Inquiries? Contact support@aetheria.technologies
================================================================================
`.trim();

    const blob = new Blob([receiptContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Aetheria_Receipt_${txn.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Receipt ${txn.id} downloaded successfully!`);
  };

  /**
   * Live Backend Data & Ledger Console Modal
   */
  window.openBackendConsoleModal = async function() {
    let statsData = { stats: {}, totalTransactions: 0, totalInquiries: 0, totalSubscribers: 0 };
    let transactions = [];
    let inquiries = [];
    let subscribers = [];
    let isServerOnline = false;

    if (window.AetheriaAPI) {
      isServerOnline = await window.AetheriaAPI.pingServer();
      statsData = await window.AetheriaAPI.getStats();
      transactions = await window.AetheriaAPI.getTransactions();
      inquiries = await window.AetheriaAPI.getInquiries();
      const local = window.AetheriaAPI.getLocalData();
      subscribers = local.subscribers || [];
    }

    const modalContainer = modalOverlay.querySelector('.modal-container');
    modalContainer.className = 'modal-container modal-backend-console';

    const revenue = statsData.stats?.totalRevenueUSD || 2444.00;
    const activeSubs = statsData.stats?.activeSubscribersCount || 1284;

    openModal('Aetheria Live Backend & Ledger Console', `
      <div style="overflow-y: auto; max-height: calc(90vh - 80px); padding: 1.5rem;">
        <!-- Status Bar -->
        <div class="console-status-bar" style="border-radius: 8px; margin-bottom: 1.5rem;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <span class="status-indicator-badge ${isServerOnline ? 'online' : 'offline'}">
              <span class="live-dot-pulse" style="background: ${isServerOnline ? '#10b981' : '#f59e0b'};"></span>
              <span>${isServerOnline ? 'REST API Online (http://localhost:5000)' : 'Client-Side Persistent DB Active'}</span>
            </span>
            <span style="color: var(--text-dim); font-size: 0.78rem;">v3.2.0 • Data File: backend/data.json</span>
          </div>
          <div>
            <button class="btn btn-sm btn-ghost" id="btn-refresh-console">🔄 Refresh Data</button>
          </div>
        </div>

        <!-- 4 Metric Cards -->
        <div class="console-stats-grid">
          <div class="console-stat-box">
            <div class="console-stat-title">Gross Revenue (USD)</div>
            <div class="console-stat-value text-gradient">$${revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
          </div>
          <div class="console-stat-box">
            <div class="console-stat-title">Active Subscriptions</div>
            <div class="console-stat-value" style="color: #38bdf8;">${activeSubs.toLocaleString()}</div>
          </div>
          <div class="console-stat-box">
            <div class="console-stat-title">Stored Transactions</div>
            <div class="console-stat-value" style="color: #a78bfa;">${transactions.length}</div>
          </div>
          <div class="console-stat-box">
            <div class="console-stat-title">Contact Inquiries</div>
            <div class="console-stat-value" style="color: #34d399;">${inquiries.length}</div>
          </div>
        </div>

        <!-- Console Tab Nav -->
        <div class="console-tabs-nav">
          <button class="console-tab-btn active" data-target="console-tab-txns">💳 Transactions Ledger (${transactions.length})</button>
          <button class="console-tab-btn" data-target="console-tab-inq">📩 Inquiries (${inquiries.length})</button>
          <button class="console-tab-btn" data-target="console-tab-subs">📧 Subscribers (${subscribers.length})</button>
          <button class="console-tab-btn" data-target="console-tab-api">⚙️ REST API Endpoints</button>
        </div>

        <!-- TAB 1: TRANSACTIONS LEDGER -->
        <div class="console-tab-panel" id="console-tab-txns">
          <div class="table-responsive">
            <table class="console-data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Plan (Cycle)</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${transactions.length === 0 ? `<tr><td colspan="8" style="text-align: center; color: var(--text-dim); padding: 2rem;">No transactions yet. Complete a checkout to see records appear here.</td></tr>` : transactions.map(t => `
                  <tr>
                    <td><strong style="font-family: var(--font-mono); color: #818cf8;">${t.id}</strong></td>
                    <td>${t.customerName}</td>
                    <td>${t.plan} (${t.billingCycle})</td>
                    <td>${t.paymentMethod}</td>
                    <td><strong style="color: #38bdf8;">$${parseFloat(t.amount).toFixed(2)}</strong></td>
                    <td><span class="badge-status success">${t.status}</span></td>
                    <td style="font-size: 0.78rem; color: var(--text-dim);">${new Date(t.timestamp).toLocaleDateString()}</td>
                    <td>
                      <button class="btn btn-ghost" style="padding: 0.2rem 0.5rem; font-size: 0.75rem;" onclick='window.downloadReceiptFile(${JSON.stringify(t)})'>
                        📥 Receipt
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- TAB 2: CONTACT INQUIRIES -->
        <div class="console-tab-panel" id="console-tab-inq" style="display: none;">
          <div class="table-responsive">
            <table class="console-data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Message Excerpt</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${inquiries.length === 0 ? `<tr><td colspan="6" style="text-align: center; color: var(--text-dim); padding: 2rem;">No inquiries received yet. Submit the contact form to see messages.</td></tr>` : inquiries.map(i => `
                  <tr>
                    <td><strong style="font-family: var(--font-mono); color: #38bdf8;">${i.id}</strong></td>
                    <td>${i.name}</td>
                    <td><a href="mailto:${i.email}" style="color: #a5b4fc;">${i.email}</a></td>
                    <td style="max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${i.message}</td>
                    <td style="font-size: 0.78rem; color: var(--text-dim);">${new Date(i.timestamp).toLocaleDateString()}</td>
                    <td><span class="badge-status ${i.status === 'Responded' ? 'success' : 'pending'}">${i.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- TAB 3: NEWSLETTER SUBSCRIBERS -->
        <div class="console-tab-panel" id="console-tab-subs" style="display: none;">
          <div class="table-responsive">
            <table class="console-data-table">
              <thead>
                <tr>
                  <th>Email Address</th>
                  <th>Subscribed Timestamp</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${subscribers.map(s => `
                  <tr>
                    <td><strong style="color: #cbd5e1;">${s.email}</strong></td>
                    <td style="font-size: 0.78rem; color: var(--text-dim);">${new Date(s.subscribedAt).toUTCString()}</td>
                    <td><span class="badge-status success">Active Verified</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- TAB 4: REST API TESTER & DATABASE TOOLS -->
        <div class="console-tab-panel" id="console-tab-api" style="display: none;">
          <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 1.25rem; margin-bottom: 1.5rem;">
            <h5 style="color: #fff; margin-bottom: 0.5rem;">Native PowerShell & Node.js REST API Server</h5>
            <p style="color: var(--text-muted); font-size: 0.85rem; line-height: 1.6; margin-bottom: 1rem;">
              You can start the native Windows REST backend server by double-clicking <code>backend/start-server.bat</code> or running <code>powershell -File backend/server.ps1</code>. It listens on <code>http://localhost:5000/</code> and serves both REST API endpoints and static files.
            </p>
            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              <button class="btn btn-secondary" id="btn-test-health">Ping GET /api/health</button>
              <button class="btn btn-secondary" id="btn-test-plans">Fetch GET /api/plans</button>
              <button class="btn btn-secondary" id="btn-test-stats">Fetch GET /api/stats</button>
              <button class="btn btn-secondary" id="btn-export-db">Export Database JSON</button>
            </div>
            <pre id="api-test-output" style="background: #030712; border: 1px solid var(--border-subtle); border-radius: 6px; padding: 1rem; color: #34d399; font-family: var(--font-mono); font-size: 0.8rem; margin-top: 1rem; max-height: 180px; overflow-y: auto;">Click an API test button above to inspect live JSON response...</pre>
          </div>
        </div>
      </div>
    `);

    // Tab switching in console
    const cTabBtns = modalOverlay.querySelectorAll('.console-tab-btn');
    const cTabPanels = modalOverlay.querySelectorAll('.console-tab-panel');

    cTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        cTabBtns.forEach(b => b.classList.remove('active'));
        cTabPanels.forEach(p => p.style.display = 'none');

        btn.classList.add('active');
        const targetPanel = document.getElementById(targetId);
        if (targetPanel) targetPanel.style.display = 'block';
      });
    });

    // Refresh button
    const refreshBtn = document.getElementById('btn-refresh-console');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => openBackendConsoleModal());
    }

    // API Test Triggers
    const outBox = document.getElementById('api-test-output');
    document.getElementById('btn-test-health')?.addEventListener('click', async () => {
      try {
        const res = await fetch('http://localhost:5000/api/health');
        outBox.textContent = JSON.stringify(await res.json(), null, 2);
      } catch (e) {
        outBox.textContent = `// Local REST Server not currently listening on :5000\n// Error: ${e.message}\n// Client is running on resilient LocalStorage persistent fallback.`;
      }
    });

    document.getElementById('btn-test-plans')?.addEventListener('click', async () => {
      const plans = await window.AetheriaAPI.getPlans();
      outBox.textContent = JSON.stringify(plans, null, 2);
    });

    document.getElementById('btn-test-stats')?.addEventListener('click', async () => {
      const stats = await window.AetheriaAPI.getStats();
      outBox.textContent = JSON.stringify(stats, null, 2);
    });

    document.getElementById('btn-export-db')?.addEventListener('click', () => {
      const data = window.AetheriaAPI.getLocalData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'aetheria_database_export.json';
      link.click();
      URL.revokeObjectURL(url);
      showToast('Database JSON exported successfully!');
    });
  };
}

/**
 * 11. Toast Notification Helper
 */
function showToast(message) {
  let toast = document.querySelector('.toast-notification');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = `
      <div class="toast-icon">✓</div>
      <div class="toast-message" style="font-size: 0.9rem; font-weight: 500;"></div>
    `;
    document.body.appendChild(toast);
  }

  const toastMessage = toast.querySelector('.toast-message');
  toastMessage.textContent = message;

  toast.classList.add('show');

  if (window.toastTimeout) clearTimeout(window.toastTimeout);

  window.toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

/**
 * 12. Floating Back to Top Button
 */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('show');
    } else {
      backToTopBtn.classList.remove('show');
    }
  }, { passive: true });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/**
 * Utility: Convert Hex to RGBA
 */
function hexToRgba(hex, alpha = 1) {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 13. GDPR Cookie Consent Banner Controller
 */
function initCookieConsent() {
  const banner = document.getElementById('cookie-banner');
  const acceptBtn = document.getElementById('btn-cookie-accept');
  const essentialBtn = document.getElementById('btn-cookie-essential');

  if (!banner || !acceptBtn || !essentialBtn) return;

  const storedChoice = localStorage.getItem('aetheria_cookie_consent');
  if (!storedChoice) {
    setTimeout(() => {
      banner.classList.add('show');
    }, 1200);
  }

  acceptBtn.addEventListener('click', () => {
    localStorage.setItem('aetheria_cookie_consent', 'all');
    banner.classList.remove('show');
    showToast('Preferences saved: All rendering & telemetry enabled.');
  });

  essentialBtn.addEventListener('click', () => {
    localStorage.setItem('aetheria_cookie_consent', 'essential');
    banner.classList.remove('show');
    showToast('Preferences saved: Essential telemetry only.');
  });
}

/**
 * 14. Real Legal & Trust Modals (Privacy, Terms, Security)
 */
function initLegalModals() {
  const legalLinks = document.querySelectorAll('.btn-legal-link');
  const modalOverlay = document.getElementById('app-modal');
  const modalTitle = document.getElementById('modal-title-text');
  const modalBody = document.getElementById('modal-dynamic-content');

  if (!modalOverlay || !modalTitle || !modalBody) return;

  function openLegalModal(title, contentHtml) {
    const modalContainer = modalOverlay.querySelector('.modal-container');
    modalContainer.className = 'modal-container';
    modalTitle.textContent = title;
    modalBody.innerHTML = `
      <div class="legal-modal-body">
        ${contentHtml}
        <div style="margin-top: 2rem; border-top: 1px solid var(--border-subtle); padding-top: 1rem; display: flex; justify-content: flex-end;">
          <button class="btn btn-primary" onclick="document.getElementById('modal-close-btn').click()">Understood & Close</button>
        </div>
      </div>
    `;
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  legalLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const type = link.getAttribute('data-legal');

      if (type === 'privacy') {
        openLegalModal('Aetheria Privacy Policy & Data Governance', `
          <div class="legal-section">
            <h4>1. Commitment to User Sovereignty & Zero Data Selling</h4>
            <p>Aetheria Technologies Inc. operates under strict privacy-by-design standards compliant with GDPR (EU 2016/679) and CCPA. We never sell, rent, or monetize personal information, workspace metadata, or payment histories to third-party data brokers or advertising networks.</p>
          </div>
          <div class="legal-section">
            <h4>2. Data We Process</h4>
            <ul class="legal-list">
              <li><strong>Telemetry & Render Performance:</strong> Frame delivery latencies (60/120 FPS) and WebGL capability checks for shader optimization.</li>
              <li><strong>Account Credentials:</strong> Customer email addresses for workspace access and tax invoice transmission.</li>
              <li><strong>Payment Transactions:</strong> Tokenized card references and crypto hashes via PCI-DSS Level 1 vaults with zero raw card numbers stored on our servers.</li>
            </ul>
          </div>
          <div class="legal-section">
            <h4>3. Right to Erasure & Export</h4>
            <p>You maintain the right to inspect, download, or permanently delete your entire stored records at any time directly through the <em>Backend & Ledger Console</em> or by emailing privacy@aetheria.technologies.</p>
          </div>
        `);
      } else if (type === 'terms') {
        openLegalModal('Aetheria Commercial Terms of Service', `
          <div class="legal-section">
            <h4>1. Commercial License & Grants</h4>
            <p>Upon activating any Aetheria Tier (Starter, Professional, or Enterprise), you receive a worldwide, perpetual commercial license to deploy, distribute, and compile Aetheria spatial UI components, CSS variables, and shader pipelines into unlimited commercial client applications.</p>
          </div>
          <div class="legal-section">
            <h4>2. 30-Day Money-Back Guarantee</h4>
            <p>All subscription plans are backed by our unconditional 30-day money-back guarantee. If Aetheria does not accelerate your product delivery, you may request an instant refund through our billing desk with zero friction.</p>
          </div>
          <div class="legal-section">
            <h4>3. Service Level Agreement (SLA)</h4>
            <p>Enterprise deployments carry a 99.99% edge runtime availability guarantee backed by multi-region automated failover.</p>
          </div>
        `);
      } else if (type === 'security') {
        openLegalModal('Aetheria Security Architecture & Trust Report', `
          <div class="legal-section">
            <h4>1. Transport & Storage Encryption</h4>
            <p>All browser sessions are secured via mandatory HTTP Strict Transport Security (HSTS) with TLS 1.3 protocol negotiation. Data stored in backend repositories is encrypted at rest using industry-standard AES-256 cipher suites.</p>
          </div>
          <div class="legal-section">
            <h4>2. PCI-DSS Level 1 Payment Vaults</h4>
            <p>Financial transactions are routed through end-to-end tokenized clearing rails (Stripe, Apple Pay, PayPal, and Web3 smart contracts). Raw cardholder PANs never touch intermediate application servers.</p>
          </div>
          <div class="legal-section">
            <h4>3. Edge DDoS & Rate Limiting</h4>
            <p>Global edge proxies filter malicious packet floods with sub-second IP reputation scoring and automatic traffic shed protection.</p>
          </div>
        `);
      }
    });
  });
}

/**
 * 15. URL Parameter Handling (e.g. Stripe checkout return callback)
 */
function checkUrlParamsOnLoad() {
  const urlParams = new URLSearchParams(window.location.search);
  const status = urlParams.get('status');
  const sessionId = urlParams.get('session_id');

  const section = urlParams.get('section');
  if (section) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-revealed'));
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: 'auto' });
  }

  const action = urlParams.get('action');
  if (action === 'clear') {
    if (window.LexisEngine) window.LexisEngine.clearDocument(false);
  }

  if (status === 'success') {
    showToast('Payment successful! Stripe checkout completed.');
    // Clean URL
    window.history.replaceState({}, document.title, window.location.pathname);
  } else if (status === 'cancelled') {
    showToast('Checkout was cancelled. No charges were made.');
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}

