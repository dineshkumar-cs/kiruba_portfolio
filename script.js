const root = document.documentElement;
const toggle = document.querySelector("[data-theme-toggle]");
const savedTheme = localStorage.getItem("portfolio-theme");

if (savedTheme) {
  root.dataset.theme = savedTheme;
}

toggle?.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = nextTheme;
  localStorage.setItem("portfolio-theme", nextTheme);
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const filterButtons = document.querySelectorAll("[data-filter]");
const skillCards = document.querySelectorAll(".skill-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    skillCards.forEach((card) => {
      const shouldShow = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !shouldShow);
    });
  });
});

const canvas = document.getElementById("ambientCanvas");
const context = canvas.getContext("2d");
let width = 0;
let height = 0;
let points = [];
let pointer = { x: 0, y: 0, active: false };

function resizeCanvas() {
  const scale = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  points = Array.from({ length: Math.min(78, Math.floor(width / 16)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    radius: Math.random() * 1.8 + 0.8
  }));
}

function drawAmbient() {
  context.clearRect(0, 0, width, height);
  const themeIsLight = root.dataset.theme === "light";
  const dotColor = themeIsLight ? "rgba(16,24,32,0.36)" : "rgba(245,247,251,0.34)";
  const lineColor = themeIsLight ? "rgba(16,24,32,0.12)" : "rgba(245,247,251,0.12)";

  points.forEach((point) => {
    if (pointer.active) {
      const dx = pointer.x - point.x;
      const dy = pointer.y - point.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 140) {
        point.vx -= dx * 0.000018;
        point.vy -= dy * 0.000018;
      }
    }

    point.x += point.vx;
    point.y += point.vy;

    if (point.x < 0 || point.x > width) point.vx *= -1;
    if (point.y < 0 || point.y > height) point.vy *= -1;

    context.beginPath();
    context.fillStyle = dotColor;
    context.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
    context.fill();
  });

  for (let index = 0; index < points.length; index += 1) {
    for (let next = index + 1; next < points.length; next += 1) {
      const first = points[index];
      const second = points[next];
      const distance = Math.hypot(first.x - second.x, first.y - second.y);

      if (distance < 125) {
        context.strokeStyle = lineColor;
        context.globalAlpha = 1 - distance / 125;
        context.beginPath();
        context.moveTo(first.x, first.y);
        context.lineTo(second.x, second.y);
        context.stroke();
      }
    }
  }

  context.globalAlpha = 1;
  requestAnimationFrame(drawAmbient);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer = { x: event.clientX, y: event.clientY, active: true };
});
window.addEventListener("pointerleave", () => {
  pointer.active = false;
});

resizeCanvas();
drawAmbient();
