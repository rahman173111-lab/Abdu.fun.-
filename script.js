const dontPressBtn = document.getElementById("dont-press-btn");
const disasterOverlay = document.getElementById("disaster-overlay");
const homeBackBtn = document.getElementById("home-back-btn");
const universeScreen = document.getElementById("universe-screen");

// --- DON'T PRESS RED BUTTON LOGIC ---
dontPressBtn.addEventListener("click", () => {
  if ("vibrate" in navigator) {
    navigator.vibrate([300, 100, 400, 100, 600]);
  }

  document.body.classList.add("shaking");

  const elements = document.querySelectorAll(".cuboid-card, header, footer");
  elements.forEach((el) => {
    const randomX = (Math.random() - 0.5) * 1400;
    const randomY = (Math.random() - 0.5) * 1400;
    const randomRotate = (Math.random() - 0.5) * 720;

    el.classList.add("exploded-piece");
    el.style.transform = `translate(${randomX}px, ${randomY}px) rotate(${randomRotate}deg)`;
    el.style.opacity = "0";
  });

  playNoSound();

  setTimeout(() => {
    document.body.classList.remove("shaking");
    disasterOverlay.style.display = "flex";
  }, 850);
});

homeBackBtn.addEventListener("click", () => {
  window.location.href = "https://github.io";
});

function playNoSound() {
  if ("speechSynthesis" in window) {
    const shout = new SpeechSynthesisUtterance("Nooooooooooo!");
    shout.pitch = 1.4;
    shout.rate = 0.85;
    shout.volume = 1;
    window.speechSynthesis.speak(shout);
  }
}

// --- GAME LAUNCHER ---
function openGame(gameName) {
  if (gameName === "Universe") {
    universeScreen.style.display = "flex";
    initUniverse();
    return;
  }
  alert(`Launching ${gameName}! (Connect your existing game code here)`);
}

function closeUniverse() {
  universeScreen.style.display = "none";
  cancelAnimationFrame(uniAnimId);
}

// --- CONTROL THE UNIVERSE SANDBOX ---
const canvas = document.getElementById("universe-canvas");
const ctx = canvas.getContext("2d");
let planets = [];
let particles = [];
let stars = [];
let blackHole = null;
let uniAnimId;

function initUniverse() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight - 120;

  stars = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 2 + 0.5
  }));

  resetUniverse();
  loopUniverse();
}

function resetUniverse() {
  blackHole = null;
  particles = [];
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  planets = [
    { name: "Sun", x: cx, y: cy, r: 42, color: "#ffbe0b", vx: 0, vy: 0, isEarth: false },
    { name: "Mercury", x: cx + 80, y: cy, r: 10, color: "#a5a58d", vx: 0, vy: 1.5, isEarth: false },
    { name: "Venus", x: cx - 125, y: cy, r: 15, color: "#e09f3e", vx: 0, vy: -1.3, isEarth: false },
    { name: "Earth", x: cx + 175, y: cy, r: 18, color: "#2b9348", ocean: "#0077b6", vx: 0, vy: 1.1, isEarth: true },
    { name: "Mars", x: cx - 225, y: cy, r: 14, color: "#d62828", vx: 0, vy: -1.0, isEarth: false },
    { name: "Jupiter", x: cx + 290, y: cy, r: 30, color: "#f4a261", vx: 0, vy: 0.8, isEarth: false },
    { name: "Saturn", x: cx - 360, y: cy, r: 25, color: "#e9c46a", ring: true, vx: 0, vy: -0.7, isEarth: false }
  ];
}

// Click any planet to blow it up
canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  for (let i = planets.length - 1; i >= 0; i--) {
    const p = planets[i];
    const dist = Math.hypot(mx - p.x, my - p.y);
    if (dist <= p.r + 12) {
      explodePlanet(p);
      planets.splice(i, 1);
      if ("vibrate" in navigator) navigator.vibrate(150);
      break;
    }
  }
});

function explodePlanet(p) {
  for (let i = 0; i < 45; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6 + 1;
    particles.push({
      x: p.x,
      y: p.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: i % 2 === 0 ? p.color : "#ff5400",
      life: 60
    });
  }
}

function earthAction(type) {
  const earth = planets.find((p) => p.isEarth);
  if (!earth) {
    alert("You blew up Earth! Click 'Reset Universe' to bring it back.");
    return;
  }
  if (type === "gold") {
    earth.color = "#ffd700";
    earth.ocean = "#ffaa00";
    earth.name = "Gold Earth";
  } else if (type === "ice") {
    earth.color = "#caf0f8";
    earth.ocean = "#90e0ef";
    earth.name = "Frozen Earth";
  } else if (type === "lava") {
    earth.color = "#d00000";
    earth.ocean = "#ffba08";
    earth.name = "Lava Earth";
  } else if (type === "giant") {
    earth.r += 15;
  }
}

function spawnRandomPlanet() {
  const colors = ["#9b5de5", "#f15bb5", "#00bbf9", "#00f5d4", "#fee440"];
  planets.push({
    name: "New Planet",
    x: Math.random() * (canvas.width - 100) + 50,
    y: Math.random() * (canvas.height - 100) + 50,
    r: Math.random() * 20 + 12,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 3,
    vy: (Math.random() - 0.5) * 3,
    isEarth: false
  });
}

function spawnBlackHole() {
  blackHole = {
    x: canvas.width / 2 + (Math.random() - 0.5) * 200,
    y: canvas.height / 2 + (Math.random() - 0.5) * 200,
    r: 28
  };
}

function bigBang() {
  planets.forEach((p) => explodePlanet(p));
  planets = [];
  if ("vibrate" in navigator) navigator.vibrate([200, 100, 300]);
}

function loopUniverse() {
  ctx.fillStyle = "#06060d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Stars
  ctx.fillStyle = "#ffffff";
  stars.forEach((s) => ctx.fillRect(s.x, s.y, s.size, s.size));

  // Black Hole gravity pull
  if (blackHole) {
    ctx.beginPath();
    ctx.arc(blackHole.x, blackHole.y, blackHole.r, 0, Math.PI * 2);
    ctx.fillStyle = "#000";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#9b5de5";
    ctx.stroke();

    for (let i = planets.length - 1; i >= 0; i--) {
      const p = planets[i];
      const dx = blackHole.x - p.x;
      const dy = blackHole.y - p.y;
      const dist = Math.hypot(dx, dy);
      p.vx += (dx / dist) * 0.25;
      p.vy += (dy / dist) * 0.25;
      if (dist < blackHole.r) {
        explodePlanet(p);
        planets.splice(i, 1);
      }
    }
  }

  // Update & draw planets
  planets.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;

    // Bounce off screen edges
    if (p.x - p.r < 0 || p.x + p.r > canvas.width) p.vx *= -1;
    if (p.y - p.r < 0 || p.y + p.r > canvas.height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.isEarth ? p.ocean : p.color;
    ctx.fill();

    // Earth continents
    if (p.isEarth) {
      ctx.beginPath();
      ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.2, p.r * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    // Saturn ring
    if (p.ring) {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.8, p.r * 0.5, 0.3, 0, Math.PI * 2);
      ctx.strokeStyle = "#f4a261";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Label
    ctx.fillStyle = "#fff";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(p.name, p.x, p.y + p.r + 14);
  });

  // Explosion particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.life--;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, 4, 4);
    if (pt.life <= 0) particles.splice(i, 1);
  }

  uniAnimId = requestAnimationFrame(loopUniverse);
}
