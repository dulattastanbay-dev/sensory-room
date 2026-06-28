// ─── BURGER MENU ─────────────────────────────────
const burger = document.getElementById("burger");
const nav    = document.getElementById("nav");

function setMenu(open) {
  if (!nav || !burger) return;
  nav.classList.toggle("show", open);
  burger.classList.toggle("open", open);
  document.body.classList.toggle("nav-open", open);
  burger.setAttribute("aria-expanded", open ? "true" : "false");
}

if (burger && nav) {
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("show")));
  // close when a link is tapped or Escape pressed
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
}

// ─── SCROLL PROGRESS + STICKY HEADER STATE ───────
const scrollProgress = document.getElementById("scrollProgress");
const siteHeader = document.querySelector("header");
function onScrollUI() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  if (scrollProgress) scrollProgress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  if (siteHeader) siteHeader.classList.toggle("scrolled", window.scrollY > 24);
}
window.addEventListener("scroll", onScrollUI, { passive: true });
onScrollUI();

// ─── SCROLL REVEAL ───────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

// ─── ANIMATED IMPACT COUNTERS ────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10) || 0;
  const suffix = el.dataset.suffix || "";
  const duration = 1400;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    el.textContent = value.toLocaleString("ru-RU") + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll(".impact-number, .awareness-stat-number").forEach(el => counterObserver.observe(el));

// ─── GOAL PROGRESS BAR ANIMATION ─────────────────
const progressFill = document.querySelector(".goal-progress-fill");
if (progressFill) {
  const targetWidth = progressFill.style.width;
  progressFill.style.width = "0%";
  const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        requestAnimationFrame(() => { progressFill.style.width = targetWidth; });
        progressObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  progressObserver.observe(progressFill);
}

// ─── BACK TO TOP ──────────────────────────────────
const backToTop = document.getElementById("backToTop");
if (backToTop) {
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("show", window.scrollY > 480);
  });
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ─── ACTIVE NAV LINK ─────────────────────────────
const currentPath = window.location.pathname.replace(/\/$/, "");
document.querySelectorAll("nav a").forEach(link => {
  const href = link.getAttribute("href").replace(/\/$/, "");
  if (href === currentPath || (href === "" && currentPath === "")) {
    link.classList.add("active");
  }
});

// ─── LIGHTBOX GALLERY (multi-photo per school) ───
(function () {
  const items = Array.from(document.querySelectorAll(".room-item"));
  const lb = document.getElementById("lightbox");
  if (!items.length || !lb) return;

  const lbImage = document.getElementById("lbImage");
  const lbCaption = document.getElementById("lbCaption");
  const lbCounter = document.getElementById("lbCounter");
  const btnClose = document.getElementById("lbClose");
  const btnPrev = document.getElementById("lbPrev");
  const btnNext = document.getElementById("lbNext");

  // Build a photo set per school from data-images (comma-separated)
  const sets = items.map((item) => {
    const raw = item.getAttribute("data-images") || (item.querySelector("img") ? item.querySelector("img").getAttribute("src") : "");
    const photos = raw.split(",").map((s) => s.trim()).filter(Boolean);
    const school = item.getAttribute("data-school") || "";
    // update count badge
    const badge = item.querySelector(".room-count-n");
    if (badge) badge.textContent = String(photos.length);
    const countWrap = item.querySelector(".room-count");
    if (countWrap && photos.length <= 1) countWrap.style.display = "none";
    return { school, photos };
  });

  let setIndex = 0;
  let photoIndex = 0;

  function render() {
    const set = sets[setIndex];
    const total = set.photos.length;
    photoIndex = (photoIndex + total) % total;
    lbImage.setAttribute("src", set.photos[photoIndex]);
    lbImage.setAttribute("alt", set.school);
    lbCaption.textContent = set.school;
    if (lbCounter) {
      lbCounter.textContent = total > 1 ? (photoIndex + 1) + " / " + total : "";
    }
    // hide nav arrows when single photo
    const single = total <= 1;
    btnPrev.style.display = single ? "none" : "";
    btnNext.style.display = single ? "none" : "";
  }

  function open(i) {
    setIndex = i;
    photoIndex = 0;
    render();
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function close() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function step(dir) { photoIndex += dir; render(); }

  items.forEach((item, i) => item.addEventListener("click", () => open(i)));
  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", () => step(-1));
  btnNext.addEventListener("click", () => step(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
  });
})();

// ─── EVENT CARDS EXPAND (Awareness) ──────────────
document.querySelectorAll(".event-expand").forEach((card) => {
  card.addEventListener("click", () => card.classList.toggle("open"));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); card.classList.toggle("open"); }
  });
});

// ─── AMBIENT BACKGROUND INJECTION ────────────────
(function () {
  if (document.querySelector(".ambient")) return;
  const amb = document.createElement("div");
  amb.className = "ambient";
  amb.setAttribute("aria-hidden", "true");
  amb.innerHTML = '<span class="ambient-blob b1"></span><span class="ambient-blob b2"></span><span class="ambient-blob b3"></span>';
  document.body.insertBefore(amb, document.body.firstChild);

  // subtle parallax following the cursor
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const blobs = amb.querySelectorAll(".ambient-blob");
  let tx = 0, ty = 0, cx = 0, cy = 0;
  window.addEventListener("mousemove", (e) => {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  (function loop() {
    cx += (tx - cx) * 0.05;
    cy += (ty - cy) * 0.05;
    blobs.forEach((b, i) => {
      const depth = (i + 1) * 12;
      b.style.marginLeft = (cx * depth) + "px";
      b.style.marginTop = (cy * depth) + "px";
    });
    requestAnimationFrame(loop);
  })();
})();

// ─── GRACEFUL BROKEN-IMAGE FALLBACK ──────────────
// img/ assets may be missing; show a tasteful placeholder instead of a broken icon.
(function () {
  function handle(img) {
    if (img.dataset.fbDone) return;
    img.dataset.fbDone = "1";
    // Room thumbnails have their own icon layer — just hide the failed photo.
    if (img.closest(".room-item")) { img.style.display = "none"; return; }
    img.classList.add("img-fallback");
    img.removeAttribute("alt");
  }
  document.querySelectorAll("img").forEach((img) => {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) handle(img);
    img.addEventListener("error", () => handle(img));
  });
})();

// ─── MAGNETIC BUTTONS ────────────────────────────
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia("(hover: none)").matches) return;
  document.querySelectorAll(".btn-magnetic").forEach((btn) => {
    const strength = 0.3;
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * strength;
      const y = (e.clientY - r.top - r.height / 2) * strength;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
  });
})();

// ─── 3D TILT CARDS ───────────────────────────────
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia("(hover: none)").matches) return;
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${px * 7}deg) rotateX(${-py * 7}deg) translateY(-6px)`;
    });
    card.addEventListener("mouseleave", () => { card.style.transform = ""; });
  });
})();

// ─── HERO PARALLAX ───────────────────────────────
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const mesh = document.querySelector(".hero-mesh");
  const content = document.querySelector(".hero-left .hero-container");
  if (!mesh && !content) return;
  let tx = 0, ty = 0, cx = 0, cy = 0;
  window.addEventListener("mousemove", (e) => {
    tx = (e.clientX / window.innerWidth - 0.5);
    ty = (e.clientY / window.innerHeight - 0.5);
  });
  (function loop() {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    if (mesh) mesh.style.transform = `translate(${cx * 26}px, ${cy * 26}px) scale(1.06)`;
    if (content) content.style.transform = `translate(${cx * -10}px, ${cy * -10}px)`;
    requestAnimationFrame(loop);
  })();
})();
