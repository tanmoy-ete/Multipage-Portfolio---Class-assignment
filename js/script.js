

"use strict";

/* ── Navbar scroll behaviour ── */
(function initNavbar() {
  const navbar = document.querySelector(".navbar");
  if (!navbar) return;

  const onScroll = () =>
    navbar.classList.toggle("scrolled", window.scrollY > 60);

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

/* ── Hamburger / mobile menu ── */
(function initMobileMenu() {
  const btn  = document.querySelector(".hamburger");
  const menu = document.querySelector(".mobile-menu");
  if (!btn || !menu) return;

  btn.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    btn.classList.toggle("open", isOpen);
    btn.setAttribute("aria-expanded", isOpen);
  });

  menu.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => {
      menu.classList.remove("open");
      btn.classList.remove("open");
    })
  );
})();

/* ── Highlight active nav link ── */
(function highlightNav() {
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a, .mobile-menu a").forEach(link => {
    const href = link.getAttribute("href");
    if (href === page || (page === "index.html" && href === "index.html")) {
      link.classList.add("active");
    }
  });
})();

/* ── IntersectionObserver: fade-in on scroll ── */
(function initFadeIn() {
  const items = document.querySelectorAll(".fade-in");
  if (!items.length) return;

  const io = new IntersectionObserver(
    entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach(el => io.observe(el));
})();

/* ── Skill bars animate on scroll ── */
(function initSkillBars() {
  const bars = document.querySelectorAll(".skill-bar-fill");
  if (!bars.length) return;

  const io = new IntersectionObserver(
    entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.width = e.target.dataset.pct + "%";
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  bars.forEach(bar => io.observe(bar));
})();

/* ── Particle canvas ── */
(function initParticles() {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function Particle() {
    this.reset();
  }

  Particle.prototype.reset = function () {
    this.x  = Math.random() * W;
    this.y  = Math.random() * H;
    this.r  = Math.random() * 1.5 + .3;
    this.vx = (Math.random() - .5) * .3;
    this.vy = (Math.random() - .5) * .3;
    this.a  = Math.random() * .5 + .1;
  };

  function init() {
    resize();
    const count = Math.min(120, Math.floor((W * H) / 12000));
    particles = Array.from({ length: count }, () => new Particle());
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) p.reset();

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,198,255,${p.a})`;
      ctx.fill();
    });

    // draw lines between near particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,198,255,${0.06 * (1 - dist / 100)})`;
          ctx.lineWidth = .5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", init, { passive: true });
  init();
  draw();
})();

/* ── Counter animation (hero stats) ── */
(function initCounters() {
  const counters = document.querySelectorAll(".count-up");
  if (!counters.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = +el.dataset.target;
      const dur    = 1800;
      const start  = performance.now();

      function step(now) {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(eased * target) + (el.dataset.suffix || "");
        if (t < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { threshold: .5 });

  counters.forEach(c => io.observe(c));
})();

/* ── Contact form validation ── */
(function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const fields = {
    name:    { el: form.querySelector("#name"),    rule: v => v.trim().length >= 2 },
    email:   { el: form.querySelector("#email"),   rule: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
    message: { el: form.querySelector("#message"), rule: v => v.trim().length >= 10 },
  };

  function showError(key, msg) {
    const err = form.querySelector(`#err-${key}`);
    if (err) { err.textContent = msg; err.classList.add("show"); }
    fields[key].el.style.borderColor = "#ff6b6b";
  }

  function clearError(key) {
    const err = form.querySelector(`#err-${key}`);
    if (err) err.classList.remove("show");
    fields[key].el.style.borderColor = "";
  }

  // Live validation
  Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener("input", () => clearError(key));
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    let valid = true;

    if (!fields.name.rule(fields.name.el.value)) {
      showError("name", "Please enter your name (min 2 characters).");
      valid = false;
    } else clearError("name");

    if (!fields.email.rule(fields.email.el.value)) {
      showError("email", "Please enter a valid email address.");
      valid = false;
    } else clearError("email");

    if (!fields.message.rule(fields.message.el.value)) {
      showError("message", "Message must be at least 10 characters.");
      valid = false;
    } else clearError("message");

    if (valid) {
      const success = form.querySelector(".form-success");
      const btn     = form.querySelector(".form-submit");
      btn.textContent = "Sending…";
      btn.disabled    = true;

      setTimeout(() => {
        form.reset();
        btn.textContent = "Send Message";
        btn.disabled    = false;
        if (success) success.classList.add("show");
        setTimeout(() => success && success.classList.remove("show"), 5000);
      }, 1200);
    }
  });
})();

/* ── Typed text effect (hero role) ── */
(function initTyped() {
  const el = document.getElementById("typed-role");
  if (!el) return;

  const words  = el.dataset.words.split("|");
  let wi = 0, ci = 0, deleting = false;

  function type() {
    const word    = words[wi];
    const current = deleting ? word.substring(0, ci--) : word.substring(0, ci++);
    el.textContent = current;

    let delay = deleting ? 60 : 110;
    if (!deleting && ci === word.length + 1) { delay = 1800; deleting = true; }
    else if (deleting && ci === 0)           { deleting = false; wi = (wi + 1) % words.length; delay = 400; }

    setTimeout(type, delay);
  }

  type();
})();


const skills = [
  { name: 'HTML5', img: 'https://img.icons8.com/color/96/html-5.png' },
  { name: 'CSS3', img: 'https://img.icons8.com/color/96/css3.png' },
  { name: 'JAVASCRIPT', img: 'https://img.icons8.com/color/96/javascript--v1.png' },
  { name: 'REACT JS', img: 'https://img.icons8.com/officel/96/react.png' },
  { name: 'GITHUB', img: 'https://img.icons8.com/ios-glyphs/96/github.png' },
  { name: 'NODE JS', img: 'https://img.icons8.com/color/96/nodejs.png' },
  { name: 'MONGODB', img: 'https://img.icons8.com/color/96/mongodb.png' },
  { name: 'PYTHON', img: 'https://img.icons8.com/color/96/python--v1.png' },
  { name: 'C++', img: 'https://img.icons8.com/color/96/c-plus-plus-logo.png' },
  { name: 'SQL', img: 'https://img.icons8.com/color/96/sql.png' },
  { name: 'MACHINE LEARNING', img: 'https://img.icons8.com/color/96/artificial-intelligence.png' },
  { name: 'DEEP LEARNING', img: 'https://img.icons8.com/external-becris-lineal-color-becris/64/external-deep-learning-artificial-intelligence-becris-lineal-color-becris.png' },
  { name: 'DATA SCIENCE', img: 'https://img.icons8.com/color/96/combo-chart.png' },
  { name: 'DSA', img: 'https://img.icons8.com/fluency/48/parallel-tasks--v1.png' },
  {
    name: 'NLP',
    img: 'https://img.icons8.com/color/96/language.png'
  },
  {name: 'DJANGO', img: 'https://img.icons8.com/color/96/django.png'},
];

const container = document.getElementById("techSkillsContainer");

skills.forEach(skill => {
  const card = document.createElement("div");
  card.classList.add("tech-skill-card");

  card.innerHTML = `
    <img src="${skill.img}" alt="${skill.name}">
    <span>${skill.name}</span>
  `;

  container.appendChild(card);
});


