/**
 * Eid Al-Adha Greeting — Interactive Logic
 */

(function () {
  "use strict";

  const welcomePage = document.getElementById("welcome-page");
  const envelopePage = document.getElementById("envelope-page");
  const openGiftBtn = document.getElementById("open-gift-btn");
  const backBtn = document.getElementById("back-btn");
  const envelope = document.getElementById("envelope");
  const envelopeContainer = document.getElementById("envelope-container");
  const messageCard = document.getElementById("message-card");
  const soundToggle = document.getElementById("sound-toggle");
  const eidiyaSound = document.getElementById("eidiya-sound");

  let soundEnabled = true;
  let envelopeOpened = false;

  // Web Audio API — simple optional sounds (no external files)
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  function playTone(frequency, duration, type = "sine", volume = 0.15) {
    if (!soundEnabled) return;

    try {
      const ctx = getAudioContext();
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = type;
      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch {
      // Audio not supported — silent fail
    }
  }

  function playTransitionSound() {
    playTone(523, 0.12);
    setTimeout(() => playTone(659, 0.12), 80);
    setTimeout(() => playTone(784, 0.15), 160);
  }

  function playOpenEnvelopeSound() {
    playTone(440, 0.08, "triangle", 0.12);
    setTimeout(() => playTone(554, 0.1, "triangle", 0.12), 60);
    setTimeout(() => playTone(698, 0.2, "triangle", 0.1), 120);
  }

  function stopEidiyaSound() {
    if (!eidiyaSound) return;
    eidiyaSound.pause();
    eidiyaSound.currentTime = 0;
  }

  function playEidiyaSound() {
    if (!soundEnabled || !eidiyaSound) return;

    stopEidiyaSound();

    const playPromise = eidiyaSound.play();
    if (playPromise) {
      playPromise.catch(() => {
        // المتصفح قد يمنع التشغيل التلقائي قبل تفاعل المستخدم
      });
    }
  }

  function goToEnvelopePage() {
    playTransitionSound();

    welcomePage.classList.add("leaving");
    welcomePage.classList.remove("active");

    setTimeout(() => {
      welcomePage.classList.remove("leaving");
      envelopePage.classList.add("active");
    }, 450);
  }

  function goToWelcomePage() {
    envelopePage.classList.remove("active");

    setTimeout(() => {
      welcomePage.classList.add("active");
      resetEnvelope();
    }, 300);
  }

  function resetEnvelope() {
    envelopeOpened = false;
    envelope.classList.remove("opened", "opening");
    messageCard.classList.remove("show");
    stopEidiyaSound();
  }

  function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;

    playOpenEnvelopeSound();

    envelope.classList.add("opening");
    envelope.setAttribute("aria-label", "تم فتح العيدية");

    setTimeout(() => {
      envelope.classList.remove("opening");
      envelope.classList.add("opened");
    }, 500);

    setTimeout(() => {
      messageCard.classList.add("show");
      playEidiyaSound();
    }, 700);
  }

  // Event listeners
  openGiftBtn.addEventListener("click", goToEnvelopePage);
  backBtn.addEventListener("click", goToWelcomePage);

  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    soundToggle.textContent = soundEnabled ? "🔊 الصوت مفعّل" : "🔇 الصوت معطّل";

    if (!soundEnabled) {
      stopEidiyaSound();
    } else {
      playTone(600, 0.1);
    }
  });

  // Resume audio context on first user interaction (browser policy)
  document.body.addEventListener(
    "click",
    () => {
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume();
      }
    },
    { once: true }
  );

  initFireworks();
})();

/**
 * Canvas fireworks on first load
 */
function initFireworks() {
  const canvas = document.getElementById("fireworks-canvas");
  if (!canvas) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.remove();
    return;
  }

  const ctx = canvas.getContext("2d");
  const colors = [
    "#d4a853",
    "#f5e6c8",
    "#ff6b6b",
    "#ff9f43",
    "#ffe66d",
    "#4ecdc4",
    "#a29bfe",
    "#2d8a5e",
    "#ffffff",
  ];

  let width = 0;
  let height = 0;
  const rockets = [];
  const particles = [];
  const startTime = Date.now();
  const showDuration = 14000;
  let launchTimer = null;
  let animating = true;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function randomColor() {
    return colors[Math.floor(Math.random() * colors.length)];
  }

  function createRocket() {
    rockets.push({
      x: width * (0.15 + Math.random() * 0.7),
      y: height + 10,
      targetY: height * (0.12 + Math.random() * 0.35),
      speed: 7 + Math.random() * 5,
      color: randomColor(),
      trail: [],
    });
  }

  function explode(x, y, baseColor) {
    const count = 55 + Math.floor(Math.random() * 35);

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.5 + Math.random() * 6;

      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: Math.random() > 0.25 ? baseColor : randomColor(),
        alpha: 1,
        decay: 0.007 + Math.random() * 0.01,
        size: 1.5 + Math.random() * 2.5,
        sparkle: Math.random() > 0.6,
      });
    }

    // Secondary inner burst
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 2;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: "#ffffff",
        alpha: 1,
        decay: 0.015 + Math.random() * 0.01,
        size: 1 + Math.random(),
        sparkle: true,
      });
    }
  }

  function updateRockets() {
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 12) r.trail.shift();

      r.y -= r.speed;
      r.speed *= 0.98;

      if (r.y <= r.targetY) {
        explode(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }
  }

  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.vx *= 0.985;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
      }
    }
  }

  function drawRockets() {
    rockets.forEach((r) => {
      r.trail.forEach((point, index) => {
        const alpha = (index + 1) / r.trail.length;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 2 * alpha, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.globalAlpha = alpha * 0.6;
        ctx.fill();
      });

      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.shadowBlur = 12;
      ctx.shadowColor = r.color;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }

  function drawParticles() {
    particles.forEach((p) => {
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;

      if (p.sparkle) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
      }

      ctx.fill();
      ctx.shadowBlur = 0;
    });
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    drawRockets();
    drawParticles();
  }

  function loop() {
    if (!animating) return;

    updateRockets();
    updateParticles();
    draw();

    const elapsed = Date.now() - startTime;
    const stillActive =
      elapsed < showDuration ||
      rockets.length > 0 ||
      particles.length > 0;

    if (stillActive) {
      requestAnimationFrame(loop);
    } else {
      canvas.classList.add("fade-out");
      setTimeout(() => canvas.remove(), 1200);
    }
  }

  resize();
  window.addEventListener("resize", resize);

  // Opening burst
  createRocket();
  setTimeout(createRocket, 120);
  setTimeout(createRocket, 280);
  setTimeout(() => {
    createRocket();
    createRocket();
  }, 450);

  launchTimer = setInterval(() => {
    if (Date.now() - startTime < showDuration) {
      createRocket();
      if (Math.random() > 0.45) createRocket();
    } else {
      clearInterval(launchTimer);
    }
  }, 380);

  requestAnimationFrame(loop);
}
