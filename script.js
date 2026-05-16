/* ─── script.js ─── */

// ═══════════════════════════════════════════════
// AOS INIT
// ═══════════════════════════════════════════════
AOS.init({
  duration: 800,
  once: true,
  offset: 60,
  easing: 'ease-out-cubic',
});

// ═══════════════════════════════════════════════
// CUSTOM CURSOR
// ═══════════════════════════════════════════════
const cursorDot  = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');

let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

document.querySelectorAll('a, button, .project-card, .cert-card, .skill-card, .contact-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursorRing.style.width  = '56px';
    cursorRing.style.height = '56px';
    cursorRing.style.borderColor = 'rgba(124,58,237,1)';
  });
  el.addEventListener('mouseleave', () => {
    cursorRing.style.width  = '36px';
    cursorRing.style.height = '36px';
    cursorRing.style.borderColor = 'rgba(124,58,237,0.7)';
  });
});

// ═══════════════════════════════════════════════
// SCROLL PROGRESS BAR
// ═══════════════════════════════════════════════
const progressBar = document.getElementById('scroll-progress-bar');

window.addEventListener('scroll', () => {
  const scrollTop    = window.scrollY;
  const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = (scrollTop / docHeight) * 100;
  progressBar.style.width = scrollPercent + '%';
}, { passive: true });

// ═══════════════════════════════════════════════
// NAVBAR – SCROLL EFFECT + ACTIVE LINKS
// ═══════════════════════════════════════════════
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
  highlightNav();
}, { passive: true });

const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

function highlightNav() {
  let current = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 120;
    if (window.scrollY >= top) current = sec.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + current) {
      link.classList.add('active');
    }
  });
}

// ═══════════════════════════════════════════════
// HAMBURGER MENU
// ═══════════════════════════════════════════════
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinksEl.classList.toggle('open');
});

navLinksEl.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinksEl.classList.remove('open');
  });
});

// ═══════════════════════════════════════════════
// HERO PARTICLE CANVAS
// ═══════════════════════════════════════════════
const canvas = document.getElementById('hero-canvas');
const ctx    = canvas.getContext('2d');

let particles = [];
const PARTICLE_COUNT = 90;
const CONNECT_DIST   = 140;

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x     = Math.random() * canvas.width;
    this.y     = Math.random() * canvas.height;
    this.vx    = (Math.random() - 0.5) * 0.4;
    this.vy    = (Math.random() - 0.5) * 0.4;
    this.size  = Math.random() * 2 + 0.5;
    this.alpha = Math.random() * 0.6 + 0.2;
    // Color: purple, blue, or cyan
    const colors = ['rgba(124,58,237,', 'rgba(37,99,235,', 'rgba(6,182,212,'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > canvas.width)  this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color + this.alpha + ')';
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
}
initParticles();

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx   = particles[i].x - particles[j].x;
      const dy   = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONNECT_DIST) {
        const alpha = (1 - dist / CONNECT_DIST) * 0.3;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(124,58,237,${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  }
}

let animId;
function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawConnections();
  particles.forEach(p => { p.update(); p.draw(); });
  animId = requestAnimationFrame(animateParticles);
}
animateParticles();

// Pause canvas when hero is not visible (performance)
const heroObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { if (!animId) animateParticles(); }
    else { cancelAnimationFrame(animId); animId = null; }
  });
});
heroObs.observe(document.getElementById('hero'));

// ═══════════════════════════════════════════════
// TYPED TEXT EFFECT
// ═══════════════════════════════════════════════
const phrases = [
  'ML Models 🤖',
  'Smart Solutions 💡',
  'Web Applications 🌐',
  'Data Pipelines 📊',
];

const typedOutput = document.getElementById('typed-output');
let phraseIdx  = 0;
let charIdx    = 0;
let isDeleting = false;
let typingSpeed = 90;

function typeEffect() {
  const current = phrases[phraseIdx];

  if (!isDeleting) {
    typedOutput.textContent = current.slice(0, charIdx + 1);
    charIdx++;
    if (charIdx === current.length) {
      isDeleting = true;
      typingSpeed = 2000; // pause before deleting
    } else {
      typingSpeed = 90;
    }
  } else {
    typedOutput.textContent = current.slice(0, charIdx - 1);
    charIdx--;
    if (charIdx === 0) {
      isDeleting = false;
      phraseIdx  = (phraseIdx + 1) % phrases.length;
      typingSpeed = 400;
    } else {
      typingSpeed = 45;
    }
  }
  setTimeout(typeEffect, typingSpeed);
}

setTimeout(typeEffect, 1000);

// ═══════════════════════════════════════════════
// SMOOTH SCROLL FOR ALL ANCHOR LINKS
// ═══════════════════════════════════════════════
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ═══════════════════════════════════════════════
// STAT COUNTER ANIMATION
// ═══════════════════════════════════════════════
function animateCounter(el, target, decimals = 0, suffix = '') {
  const duration = 1800;
  const start    = performance.now();
  function update(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const val      = (eased * parseFloat(target)).toFixed(decimals);
    el.textContent = val + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const statsObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const statEls = document.querySelectorAll('.stat-value');
      statEls.forEach(el => {
        const raw = el.textContent.trim();
        if (raw.includes('.')) animateCounter(el, raw, 1);
        else {
          const num = parseInt(raw);
          const hasSuffix = raw.includes('+');
          animateCounter(el, num, 0, hasSuffix ? '+' : '');
        }
      });
      statsObs.disconnect();
    }
  });
}, { threshold: 0.5 });

const aboutSection = document.getElementById('about');
if (aboutSection) statsObs.observe(aboutSection);

// ═══════════════════════════════════════════════
// HERO MOUSE PARALLAX
// ═══════════════════════════════════════════════
const heroContent = document.querySelector('.hero-content');
document.addEventListener('mousemove', (e) => {
  if (!heroContent) return;
  const cx = window.innerWidth  / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx * 8;
  const dy = (e.clientY - cy) / cy * 8;
  heroContent.style.transform = `translate(${dx * 0.3}px, ${dy * 0.3}px)`;
});
// ═══════════════════════════════════════════════
// CERTIFICATE MODAL LOGIC
// ═══════════════════════════════════════════════
const certModal = document.getElementById('cert-modal');
const certImg   = document.getElementById('cert-img');
const closeModal = document.querySelector('.close-modal');

const certMap = {
  'coursera-genai': 'cert-genai.jpg',
  'coursera-python-ess': 'cert-python-ess.jpg',
  'lnt-python': 'cert-lnt.jpg',
  'kaggle-ml': 'cert-kaggle-ml.jpg',
  'nptel-python': 'cert-nptel.jpg',
  'kaggle-pandas': 'cert-kaggle-pandas.jpg',
  'hackerrank-python': 'cert-hackerrank.jpg'
};

document.querySelectorAll('.cert-view-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const certId = btn.getAttribute('data-cert');
    if (certMap[certId]) {
      certImg.src = certMap[certId];
      certModal.style.display = 'flex';
      setTimeout(() => certModal.classList.add('active'), 10);
      document.body.style.overflow = 'hidden'; // Lock scroll
    }
  });
});

function closeCertModal() {
  certModal.classList.remove('active');
  setTimeout(() => {
    certModal.style.display = 'none';
    certImg.src = '';
  }, 300);
  document.body.style.overflow = 'auto'; // Unlock scroll
}

if (closeModal) {
  closeModal.addEventListener('click', closeCertModal);
}

window.addEventListener('click', (e) => {
  if (e.target === certModal) closeCertModal();
});

// ESC key to close modal
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCertModal();
});
