/* ════════════════════════════════════════════════
   ANSHUMAN ACHARYA — PORTFOLIO SCRIPT
   Circuit canvas · Scroll reveal · Nav · Utils
════════════════════════════════════════════════ */

'use strict';

/* ── 1. Custom Cursor ──────────────────────────── */
const cursor      = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursorTrail');

if (cursor && cursorTrail) {
  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left      = mx + 'px';
    cursor.style.top       = my + 'px';
    cursorTrail.style.left = mx + 'px';
    cursorTrail.style.top  = my + 'px';
  });
}

/* ── 2. Circuit Board Canvas ───────────────────── */
(function initCircuitCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, nodes, animFrame;
  const NODE_COUNT = 60;
  const MAX_DIST   = 160;
  const SPEED      = 0.35;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createNode() {
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * SPEED,
      vy: (Math.random() - 0.5) * SPEED,
      r:  Math.random() * 2 + 1,
    };
  }

  function init() {
    resize();
    nodes = Array.from({ length: NODE_COUNT }, createNode);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw connections
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.45;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);

          // L-shaped circuit trace (random horizontal or vertical break)
          const midX = (Math.random() > 0.5) ? a.x : b.x;
          const midY = (Math.random() > 0.5) ? a.y : b.y;
          if (Math.random() > 0.7) {
            ctx.lineTo(midX, a.y);
            ctx.lineTo(midX, b.y);
            ctx.lineTo(b.x, b.y);
          } else {
            ctx.lineTo(b.x, a.y);
          }

          ctx.strokeStyle = `rgba(0, 168, 255, ${alpha})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 200, 255, 0.7)';
      ctx.shadowColor = '#00a8ff';
      ctx.shadowBlur  = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }

  function update() {
    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });
  }

  function loop() {
    update();
    draw();
    animFrame = requestAnimationFrame(loop);
  }

  // Only animate when hero is visible (IntersectionObserver perf trick)
  const hero = document.getElementById('hero');
  const heroObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { if (!animFrame) { init(); loop(); } }
      else { cancelAnimationFrame(animFrame); animFrame = null; }
    });
  }, { threshold: 0 });
  if (hero) heroObserver.observe(hero);

  window.addEventListener('resize', () => { resize(); });
})();

/* ── 3. Scroll Reveal (AOS-style, vanilla) ─────── */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseFloat(entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
})();

/* ── 4. Sticky Nav + Active Link ───────────────── */
(function initNav() {
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id], div[id="hero"]');

  // Navbar scroll glass effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
    updateActiveLink();
    toggleBackTop();
  }, { passive: true });

  function updateActiveLink() {
    let current = '';
    sections.forEach(sec => {
      const top = sec.getBoundingClientRect().top;
      if (top <= 120) current = sec.id;
    });
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
  }

  // Mobile burger
  const burger  = document.getElementById('navBurger');
  const navList = document.getElementById('navList');
  burger.addEventListener('click', () => {
    const isOpen = navList.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', isOpen);
  });
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navList.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });
})();

/* ── 5. Smooth Scroll ──────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement)
                              .getPropertyValue('--nav-h') || '72', 10);
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ── 6. Back To Top ────────────────────────────── */
const backTopBtn = document.getElementById('backTop');
function toggleBackTop() {
  backTopBtn.classList.toggle('visible', window.scrollY > 500);
}
backTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ── 7. Skill-card tilt micro-interaction ──────── */
document.querySelectorAll('.skill-group, .project-card, .edu-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform    = `perspective(600px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-6px)`;
    card.style.transition   = 'transform 0.1s ease';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform  = '';
    card.style.transition = 'transform 0.45s cubic-bezier(0.25,0.46,0.45,0.94)';
  });
});

/* ── 8. Nav link hover glow trail ──────────────── */
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('mouseenter', () => {
    if (cursor) cursor.style.transform = 'translate(-50%,-50%) scale(2)';
  });
  link.addEventListener('mouseleave', () => {
    if (cursor) cursor.style.transform = 'translate(-50%,-50%) scale(1)';
  });
});

/* ── 9. Stagger reveal delays on badges ─────────── */
document.querySelectorAll('.badge-grid').forEach(grid => {
  [...grid.children].forEach((badge, i) => {
    badge.style.transitionDelay = `${i * 60}ms`;
    badge.style.transition      = 'transform 0.2s ease, box-shadow 0.2s ease';
  });
});
