/**
 * AETHERIA - Interactive Animations Engine
 * Handles: Scroll reveals, 3D card tilt, stats counter ticker, mouse spotlight & text animations
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeroTextReveal();
  initScrollReveals();
  initInteractiveTilt();
  initStatCounters();
  initMouseSpotlight();
});

/**
 * 1. Hero Title Staggered Text Reveal
 */
function initHeroTextReveal() {
  const heroTitle = document.querySelector('.hero-title');
  if (!heroTitle) return;

  const words = heroTitle.querySelectorAll('.word');
  words.forEach((word, index) => {
    word.style.animationDelay = `${0.12 * (index + 1)}s`;
  });
}

/**
 * 2. Scroll Intersection Observer for Viewport Animations
 */
function initScrollReveals() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -80px 0px',
    threshold: 0.12
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        // Unobserve once animated so it stays in place
        obs.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(el => observer.observe(el));
}

/**
 * 3. Interactive 3D Tilt Effect & Dynamic Card Highlight
 */
function initInteractiveTilt() {
  const tiltCards = document.querySelectorAll('.tilt-card, .bento-card, .hero-main-card');
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  if (isTouchDevice) return; // Disable tilt on touch for ergonomics

  tiltCards.forEach(card => {
    let bounds;

    function updateBounds() {
      bounds = card.getBoundingClientRect();
    }

    card.addEventListener('mouseenter', updateBounds);

    card.addEventListener('mousemove', (e) => {
      if (!bounds) updateBounds();

      const mouseX = e.clientX - bounds.left;
      const mouseY = e.clientY - bounds.top;

      // Card center coordinates
      const xPct = mouseX / bounds.width;
      const yPct = mouseY / bounds.height;

      // Calculate tilt degrees (subtle, max +/- 8 deg)
      const rotateX = ((0.5 - yPct) * 12).toFixed(2);
      const rotateY = ((xPct - 0.5) * 12).toFixed(2);

      // Set CSS variables for radial specular hover glow
      card.style.setProperty('--mouse-x', `${mouseX}px`);
      card.style.setProperty('--mouse-y', `${mouseY}px`);

      if (card.classList.contains('tilt-card') || card.classList.contains('hero-main-card')) {
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      if (card.classList.contains('tilt-card') || card.classList.contains('hero-main-card')) {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      }
    });
  });
}

/**
 * 4. Animated Stat Counters with Cubic Ease-Out
 */
function initStatCounters() {
  const counters = document.querySelectorAll('.stat-counter');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        startCounting(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));

  function startCounting(el) {
    const target = parseFloat(el.getAttribute('data-target'));
    const duration = 2200; // ms
    const startTime = performance.now();
    const isDecimal = target % 1 !== 0;

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out expo
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = target * easeProgress;

      if (isDecimal) {
        el.textContent = currentVal.toFixed(1);
      } else {
        el.textContent = Math.floor(currentVal).toLocaleString();
      }

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        el.textContent = isDecimal ? target.toFixed(1) : target.toLocaleString();
      }
    }

    requestAnimationFrame(updateCounter);
  }
}

/**
 * 5. Mouse Spotlight Glow Follower
 */
function initMouseSpotlight() {
  const spotlight = document.querySelector('.mouse-spotlight');
  if (!spotlight) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function renderSpotlight() {
    // Linear interpolation for smooth trailing motion
    currentX += (mouseX - currentX) * 0.08;
    currentY += (mouseY - currentY) * 0.08;

    spotlight.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    requestAnimationFrame(renderSpotlight);
  }

  requestAnimationFrame(renderSpotlight);
}
