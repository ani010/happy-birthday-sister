(function () {
  "use strict";

  const cfg = window.BIRTHDAY_CONFIG || {};
  const stages = Array.from(document.querySelectorAll(".stage"));
  const dots = Array.from(document.querySelectorAll(".progress-dots .dot"));

  let currentStage = 0;
  let pinBuffer = "";
  let poppedBalloons = new Set();
  let candlesBlown = false;
  let cakeCut = false;
  let lightsOnTriggered = false;
  let treeStarted = false;

  // =========================================================
  // 1. POPULATE CONTENT FROM config.js
  // =========================================================
  function hydrateConfig() {
    const sister = cfg.sisterName || "Sikum";
    const sender = cfg.senderName || "Your Sister";

    document.title = `Happy Birthday, ${sister}! ✨`;
    document.querySelectorAll(".sister-name-slot").forEach((el) => {
      el.textContent = sister;
    });

    const envNameSvg = document.getElementById("envelope-name-svg");
    if (envNameSvg) envNameSvg.textContent = sister;

    if (cfg.envelopeEyebrow) {
      const eb = document.getElementById("envelope-eyebrow");
      if (eb) {
        eb.textContent = cfg.envelopeEyebrow.includes("✦")
          ? cfg.envelopeEyebrow
          : `${cfg.envelopeEyebrow} ✦`;
      }
    }

    const envTo = document.getElementById("envelope-to");
    if (envTo && cfg.envelopeTo) {
      if (cfg.envelopeTo.trim().toLowerCase() === "there's something for you") {
        envTo.innerHTML = `There's<br />something <em class="accent-rose">for you</em>`;
      } else {
        envTo.textContent = cfg.envelopeTo;
      }
    }

    setText("envelope-subtitle", cfg.envelopeSubtitle);
    setText("birthday-badge", cfg.birthdayBadge);
    setText("passcode-hint", cfg.passcodeHint);
    setText("balloon-subtitle", cfg.balloonSubtitle);
    setText("hero-eyebrow", cfg.heroEyebrow);
    setText("hero-title", cfg.heroTitle);
    setText("hero-subtitle", cfg.heroSubtitle);
    setText("memories-title", cfg.memoriesTitle);
    setText("letter-title", cfg.letterTitle);
    setText("letter-signoff", cfg.letterSignoff);
    setText("sender-name-slot", sender);
    setText("finale-headline", cfg.finaleHeadline);
    setText("finale-subtext", cfg.finaleSubtext);

    if (Array.isArray(cfg.balloonWishes)) {
      cfg.balloonWishes.forEach((wish, i) => {
        const badge = document.querySelector(`[data-wish-badge="${i}"]`);
        if (badge) badge.textContent = wish;
      });
    }

    const letterBody = document.getElementById("letter-body");
    if (letterBody && Array.isArray(cfg.letterParagraphs)) {
      letterBody.innerHTML = "";
      cfg.letterParagraphs.forEach((para) => {
        const p = document.createElement("p");
        p.textContent = para;
        letterBody.appendChild(p);
      });
    }

    buildPolaroids();
    buildStars();
    initYouTubeAPI();
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value) el.textContent = value;
  }

  // =========================================================
  // 2. STAGE NAVIGATION & THEME SWITCHING
  // =========================================================
  function goToStage(index) {
    if (index < 0 || index >= stages.length) return;
    currentStage = index;

    stages.forEach((stage, i) => {
      stage.classList.toggle("active", i === index);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
      dot.classList.toggle("done", i < index);
    });

    const theme = stages[index].dataset.theme || "cream";
    document.body.className = `theme-${theme}`;
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (index === 5 && !treeStarted) {
      treeStarted = true;
      startHeartTree();
    }
    if (index === 6) {
      burstConfetti(70);
    }
  }

  // =========================================================
  // 3. STAGE 0: ENVELOPE, HEART SEAL & PASSCODE UNLOCK
  // =========================================================
  const openEnvelopeBtn = document.getElementById("open-envelope-btn");
  const envelopeCard = document.getElementById("envelope-card");
  const passcodePanel = document.getElementById("passcode-panel");
  const pinDotsWrap = document.getElementById("pin-dots");
  const pinError = document.getElementById("pin-error");

  function openSurpriseAndPlaySong() {
    if (!audioPlaying && !userManuallyPaused) {
      startMusic();
    }
    envelopeCard.classList.add("envelope-open");
    setTimeout(() => {
      passcodePanel.classList.remove("hidden");
      passcodePanel.setAttribute("aria-hidden", "false");
      pinBuffer = "";
      renderPinDots();
      pinError.textContent = "";
    }, 460);
  }

  openEnvelopeBtn.addEventListener("click", openSurpriseAndPlaySong);
  envelopeCard.addEventListener("click", openSurpriseAndPlaySong);
  envelopeCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openSurpriseAndPlaySong();
    }
  });

  function renderPinDots() {
    const pinDots = pinDotsWrap.querySelectorAll(".pin-dot");
    pinDots.forEach((dot, i) => {
      dot.classList.toggle("filled", i < pinBuffer.length);
    });
  }

  function submitPin() {
    const target = String(cfg.passcode || "1999").trim();
    if (pinBuffer === target) {
      pinError.textContent = "Unlocked! ✨";
      setTimeout(() => {
        passcodePanel.classList.add("hidden");
        passcodePanel.setAttribute("aria-hidden", "true");
        goToStage(1);
      }, 360);
    } else {
      pinError.textContent = "Oops! Try again 🤍";
      pinDotsWrap.classList.remove("shake");
      void pinDotsWrap.offsetWidth;
      pinDotsWrap.classList.add("shake");
      pinBuffer = "";
      renderPinDots();
    }
  }

  document.querySelectorAll(".key-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.key;
      if (key === "clear") {
        pinBuffer = pinBuffer.slice(0, -1);
        pinError.textContent = "";
        renderPinDots();
        return;
      }
      if (key === "enter") {
        submitPin();
        return;
      }
      if (pinBuffer.length < 4) {
        pinBuffer += key;
        pinError.textContent = "";
        renderPinDots();
        if (pinBuffer.length === 4) {
          setTimeout(submitPin, 180);
        }
      }
    });
  });

  // =========================================================
  // 4. STAGE 1: POP THE 3 BIRTHDAY BALLOONS + REALISTIC POP SFX
  // =========================================================
  const balloonSlots = Array.from(document.querySelectorAll(".pop-balloon-slot"));
  const balloonCounter = document.getElementById("balloon-counter");
  const popAllBtn = document.getElementById("pop-all-btn");

  let sfxCtx = null;

  function playBalloonPopSound() {
    if (cfg.balloonPopSoundFile) {
      const sfx = new Audio(cfg.balloonPopSoundFile);
      sfx.volume = 0.85;
      sfx.play().catch(() => synthesizeBalloonPop());
      return;
    }
    synthesizeBalloonPop();
  }

  function synthesizeBalloonPop() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!sfxCtx) sfxCtx = new AudioContextClass();
    if (sfxCtx.state === "suspended") sfxCtx.resume();

    const now = sfxCtx.currentTime;

    // Layer 1: Crisp rubber-snap / air-burst noise transient
    const bufferSize = Math.floor(sfxCtx.sampleRate * 0.14);
    const noiseBuffer = sfxCtx.createBuffer(1, bufferSize, sfxCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 3.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = sfxCtx.createBufferSource();
    noise.buffer = noiseBuffer;

    const bandpass = sfxCtx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.setValueAtTime(1650, now);
    bandpass.frequency.exponentialRampToValueAtTime(520, now + 0.11);
    bandpass.Q.setValueAtTime(1.1, now);

    const noiseGain = sfxCtx.createGain();
    noiseGain.gain.setValueAtTime(1.0, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(sfxCtx.destination);
    noise.start(now);
    noise.stop(now + 0.14);

    // Layer 2: Punchy low-mid pressure thump
    const osc = sfxCtx.createOscillator();
    const oscGain = sfxCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.065);

    oscGain.gain.setValueAtTime(0.85, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(oscGain);
    oscGain.connect(sfxCtx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  function popBalloon(idx) {
    if (poppedBalloons.has(idx)) return;
    poppedBalloons.add(idx);

    playBalloonPopSound();

    const slot = document.querySelector(`.pop-balloon-slot[data-balloon="${idx}"]`);
    const badge = document.querySelector(`[data-wish-badge="${idx}"]`);
    if (slot) slot.classList.add("popped");
    if (badge) badge.classList.remove("hidden");

    burstConfetti(40);

    const count = poppedBalloons.size;
    if (count < 3) {
      balloonCounter.textContent = `${count} of 3 balloons popped — keep going!`;
    } else {
      balloonCounter.textContent = "All 3 wishes unlocked! Opening the surprise room ✨";
      popAllBtn.classList.add("hidden");
      burstConfetti(75);
      setTimeout(() => {
        goToStage(2);
      }, 1050);
    }
  }

  function resetBalloons() {
    poppedBalloons.clear();
    balloonSlots.forEach((slot) => slot.classList.remove("popped"));
    document.querySelectorAll("[data-wish-badge]").forEach((b) => b.classList.add("hidden"));
    balloonCounter.textContent = "0 of 3 balloons popped — tap each balloon!";
    popAllBtn.classList.remove("hidden");
  }

  balloonSlots.forEach((slot) => {
    slot.addEventListener("click", () => {
      popBalloon(Number(slot.dataset.balloon));
    });
  });

  popAllBtn.addEventListener("click", () => {
    [0, 1, 2].forEach((idx, order) => {
      setTimeout(() => popBalloon(idx), order * 260);
    });
  });

  // =========================================================
  // 5. STAGE 2: STARRY NIGHT -> SUNBURST LIGHTS -> PARTY ROOM
  // =========================================================
  const lightsOnBtn = document.getElementById("lights-on-btn");
  const lightBeamsOverlay = document.getElementById("light-beams-overlay");
  const roomFlashOverlay = document.getElementById("room-flash-overlay");
  const nightRoomView = document.getElementById("night-room-view");
  const partyRoomView = document.getElementById("party-room-view");
  const toCakeBtn = document.getElementById("to-cake-btn");

  function buildStars() {
    const layer = document.getElementById("stars-layer");
    if (!layer) return;
    layer.innerHTML = "";
    for (let i = 0; i < 65; i++) {
      const star = document.createElement("span");
      star.className = "star";
      const size = Math.random() * 3 + 1.5;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.setProperty("--dur", `${(Math.random() * 2.5 + 1.8).toFixed(2)}s`);
      star.style.setProperty("--delay", `${(Math.random() * 2.5).toFixed(2)}s`);
      layer.appendChild(star);
    }
  }

  lightsOnBtn.addEventListener("click", () => {
    if (lightsOnTriggered) return;
    lightsOnTriggered = true;

    // 1. Light up the button & cast sunburst light rays from top-left
    lightsOnBtn.classList.add("glowing");
    lightBeamsOverlay.classList.add("lit");

    // 2. Flood the room with warm golden-cream light
    setTimeout(() => {
      roomFlashOverlay.classList.add("active");
    }, 680);

    // 3. Reveal the pastel party room smoothly as the light settles
    setTimeout(() => {
      nightRoomView.classList.add("hidden");
      partyRoomView.classList.remove("hidden");
      partyRoomView.setAttribute("aria-hidden", "false");
      document.body.className = "theme-party";
      lightBeamsOverlay.classList.remove("lit");
      roomFlashOverlay.classList.remove("active");
      burstConfetti(95);
    }, 1150);
  });

  toCakeBtn.addEventListener("click", () => {
    goToStage(3);
  });

  // =========================================================
  // 6. STAGE 3: BLOW CANDLES -> SWIPE-TO-CUT 3-TIER CAKE
  // =========================================================
  const cakeZone = document.getElementById("cake-zone");
  const cakeInteractive = document.getElementById("cake-interactive");
  const candlesGroup = document.getElementById("candles-group");
  const cutLineGuide = document.getElementById("cut-line-guide");
  const cakeTitle = document.getElementById("cake-title");
  const cakePrompt = document.getElementById("cake-prompt");
  const wishStatus = document.getElementById("wish-status");
  const cakeActionBtn = document.getElementById("cake-action-btn");
  const toMemoriesBtn = document.getElementById("to-memories-btn");

  function blowCandles() {
    if (candlesBlown) return;
    candlesBlown = true;
    cakeZone.classList.add("candles-out");
    cutLineGuide.setAttribute("opacity", "1");
    cakeTitle.textContent = "Make the first cut ✨";
    cakePrompt.textContent = "Step 2: Swipe down across the cake, top to bottom.";
    wishStatus.textContent = cfg.wishMessage || "Your wish is on its way ✨";
    wishStatus.classList.remove("hidden");
    cakeActionBtn.textContent = "Cut the cake 🔪";
    cakeActionBtn.classList.remove("coral-3d-btn");
    cakeActionBtn.classList.add("outline-btn");
    burstConfetti(50);
  }

  function cutCake() {
    if (!candlesBlown || cakeCut) return;
    cakeCut = true;
    cakeZone.classList.add("cake-cut");
    cutLineGuide.setAttribute("opacity", "0");
    cakeTitle.textContent = "You did it! 🎉";
    cakePrompt.textContent = "The first slice is always the sweetest one.";
    cakeActionBtn.classList.add("hidden");
    toMemoriesBtn.classList.remove("hidden");
    burstConfetti(120);
  }

  candlesGroup.addEventListener("click", blowCandles);

  cakeActionBtn.addEventListener("click", () => {
    if (!candlesBlown) blowCandles();
    else if (!cakeCut) cutCake();
  });

  let swipeStartY = null;
  cakeInteractive.addEventListener("pointerdown", (e) => {
    if (!candlesBlown || cakeCut) return;
    swipeStartY = e.clientY;
  });

  cakeInteractive.addEventListener("pointermove", (e) => {
    if (swipeStartY === null || !candlesBlown || cakeCut) return;
    if (e.clientY - swipeStartY > 36) {
      swipeStartY = null;
      cutCake();
    }
  });

  window.addEventListener("pointerup", () => {
    swipeStartY = null;
  });

  toMemoriesBtn.addEventListener("click", () => goToStage(4));

  // =========================================================
  // 7. STAGE 4: POLAROID MEMORIES GALLERY
  // =========================================================
  function createFallbackArtSVG(theme, index) {
    const palettes = {
      rose: ["#FCE2E8", "#F4A6B8", "#7B1E3B"],
      lavender: ["#EDE7F8", "#C5B4E3", "#5B3E8C"],
      gold: ["#FFF3D6", "#E6B85C", "#8C5A1E"],
      berry: ["#F9DCE4", "#D94B75", "#7B1E3B"]
    };
    const [bg, mid, dark] = palettes[theme] || palettes.rose;
    const icons = ["🎈", "🌟", "☕", "🎂"];
    const icon = icons[index % icons.length];

    return `
      <svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <linearGradient id="g${index}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${bg}"/>
            <stop offset="100%" stop-color="${mid}" stop-opacity="0.45"/>
          </linearGradient>
        </defs>
        <rect width="320" height="240" fill="url(#g${index})"/>
        <circle cx="70" cy="65" r="46" fill="${mid}" fill-opacity="0.25"/>
        <circle cx="255" cy="180" r="56" fill="${mid}" fill-opacity="0.22"/>
        <text x="160" y="132" text-anchor="middle" font-size="56">${icon}</text>
        <text x="160" y="182" text-anchor="middle" font-family="'Dancing Script', cursive" font-size="22" fill="${dark}">Memory #${index + 1}</text>
      </svg>
    `;
  }

  function buildPolaroids() {
    const grid = document.getElementById("polaroid-grid");
    if (!grid) return;
    grid.innerHTML = "";
    const memories = cfg.memories || [];

    memories.forEach((item, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "polaroid-card";

      const artMarkup = item.image
        ? `<img src="${item.image}" alt="${item.caption || "Birthday memory"}" loading="lazy" />`
        : createFallbackArtSVG(item.theme, idx);

      card.innerHTML = `
        <span class="polaroid-pin" aria-hidden="true">❤️</span>
        <div class="polaroid-frame">${artMarkup}</div>
        <p class="polaroid-caption">${item.caption || ""}</p>
        <p class="polaroid-date">${item.date || ""}</p>
      `;

      card.addEventListener("click", () => openMemoryModal(item, artMarkup));
      grid.appendChild(card);
    });
  }

  const memoryModal = document.getElementById("memory-modal");
  function openMemoryModal(item, artMarkup) {
    document.getElementById("modal-art").innerHTML = artMarkup;
    document.getElementById("modal-date").textContent = item.date || "";
    document.getElementById("modal-caption").textContent = item.caption || "";
    document.getElementById("modal-note").textContent = item.note || "";
    memoryModal.classList.remove("hidden");
  }

  document.getElementById("close-memory-modal").addEventListener("click", () => {
    memoryModal.classList.add("hidden");
  });

  memoryModal.addEventListener("click", (e) => {
    if (e.target === memoryModal) memoryModal.classList.add("hidden");
  });

  document.getElementById("to-letter-btn").addEventListener("click", () => goToStage(5));

  // =========================================================
  // 8. STAGE 5: ANIMATED BLOOMING HEART TREE
  // =========================================================
  function startHeartTree() {
    const canvas = document.getElementById("heart-tree-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    const palette = ["#D92654", "#F46A8E", "#F4A6B8", "#E6B85C", "#7B1E3B", "#FF8FAB"];
    const canopyHearts = [];
    const fallingHearts = [];

    for (let i = 0; i < 230; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      canopyHearts.push({
        x: W / 2 + hx * 7.8 * r + (Math.random() - 0.5) * 14,
        y: 168 + hy * 7.4 * r + (Math.random() - 0.5) * 14,
        size: Math.random() * 7 + 5.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        delay: Math.random() * 75,
        scale: 0,
        rot: (Math.random() - 0.5) * 0.7
      });
    }

    let frame = 0;

    function drawHeart(x, y, size, color, rot, alpha = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.5;
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 2, -s * 0.5, -s * 1.1, -s * 2.1, 0, -s * 0.8);
      ctx.bezierCurveTo(s * 1.1, -s * 2.1, s * 2, -s * 0.5, 0, s);
      ctx.fill();
      ctx.restore();
    }

    function drawTrunk(progress) {
      const p = Math.min(1, progress);
      ctx.save();
      ctx.strokeStyle = "#6B3A2C";
      ctx.lineCap = "round";

      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(W / 2, H - 18);
      ctx.quadraticCurveTo(W / 2 - 8, H - 95 * p, W / 2, H - 195 * p);
      ctx.stroke();

      if (p > 0.45) {
        const bp = (p - 0.45) / 0.55;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 2, H - 135);
        ctx.quadraticCurveTo(W / 2 - 42 * bp, H - 165 * bp, W / 2 - 72 * bp, H - 205 * bp);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(W / 2 + 2, H - 145);
        ctx.quadraticCurveTo(W / 2 + 44 * bp, H - 175 * bp, W / 2 + 74 * bp, H - 210 * bp);
        ctx.stroke();
      }
      ctx.restore();
    }

    function loop() {
      frame++;
      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = "rgba(123, 30, 59, 0.08)";
      ctx.beginPath();
      ctx.ellipse(W / 2, H - 16, 75, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      drawTrunk(frame / 45);

      if (frame > 28) {
        canopyHearts.forEach((h) => {
          if (frame - 28 > h.delay) {
            h.scale = Math.min(1, h.scale + 0.06);
            drawHeart(h.x, h.y, h.size * h.scale, h.color, h.rot, 0.92);
          }
        });
      }

      if (frame > 95 && frame % 16 === 0 && fallingHearts.length < 22) {
        const src = canopyHearts[Math.floor(Math.random() * canopyHearts.length)];
        fallingHearts.push({
          x: src.x,
          y: src.y,
          vx: (Math.random() - 0.3) * 0.75,
          vy: Math.random() * 0.9 + 0.65,
          size: src.size * 0.9,
          color: src.color,
          rot: src.rot,
          vrot: (Math.random() - 0.5) * 0.04,
          alpha: 0.95
        });
      }

      for (let i = fallingHearts.length - 1; i >= 0; i--) {
        const f = fallingHearts[i];
        f.x += f.vx + Math.sin(frame * 0.04 + i) * 0.35;
        f.y += f.vy;
        f.rot += f.vrot;
        if (f.y > H - 30) f.alpha -= 0.04;
        drawHeart(f.x, f.y, f.size, f.color, f.rot, Math.max(0, f.alpha));
        if (f.alpha <= 0 || f.y > H + 10) {
          fallingHearts.splice(i, 1);
        }
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  document.getElementById("to-finale-btn").addEventListener("click", () => goToStage(6));

  // =========================================================
  // 9. STAGE 6: FINALE REACTIONS, REPLAY & SHARE
  // =========================================================
  const reactionToast = document.getElementById("reaction-toast");
  const floatingLayer = document.getElementById("floating-reactions");

  const reactionReplies = {
    "💖": "Sending a million hearts right back!",
    "🥹": "Aww, happy birthday tears only!",
    "🎂": "Save me the corner slice with extra frosting!",
    "🎉": "Party mode officially activated!",
    "🫂": "Biggest sister hug ever!"
  };

  document.querySelectorAll(".reaction-tile").forEach((btn) => {
    btn.addEventListener("click", () => {
      const emoji = btn.dataset.emoji;
      reactionToast.textContent = reactionReplies[emoji] || "Birthday love sent!";
      for (let i = 0; i < 8; i++) {
        const span = document.createElement("span");
        span.className = "float-emoji";
        span.textContent = emoji;
        span.style.left = `${15 + Math.random() * 70}%`;
        span.style.animationDelay = `${i * 0.08}s`;
        floatingLayer.appendChild(span);
        setTimeout(() => span.remove(), 2200);
      }
    });
  });

  document.getElementById("replay-btn").addEventListener("click", () => {
    resetBalloons();
    envelopeCard.classList.remove("envelope-open");

    lightsOnTriggered = false;
    lightsOnBtn.classList.remove("glowing");
    lightBeamsOverlay.classList.remove("lit");
    roomFlashOverlay.classList.remove("active");
    nightRoomView.classList.remove("hidden");
    partyRoomView.classList.add("hidden");
    partyRoomView.setAttribute("aria-hidden", "true");

    candlesBlown = false;
    cakeCut = false;
    cakeZone.classList.remove("candles-out", "cake-cut");
    cutLineGuide.setAttribute("opacity", "0");
    cakeTitle.textContent = "Make a wish ✨";
    cakePrompt.textContent = "Step 1: Tap the candles (or button below) to blow them out 🕯️";
    wishStatus.classList.add("hidden");
    cakeActionBtn.textContent = "Blow out the candles 🕯️";
    cakeActionBtn.classList.remove("hidden", "outline-btn");
    cakeActionBtn.classList.add("coral-3d-btn");
    toMemoriesBtn.classList.add("hidden");

    goToStage(0);
  });

  document.getElementById("share-btn").addEventListener("click", async () => {
    const shareBtn = document.getElementById("share-btn");
    try {
      await navigator.clipboard.writeText(window.location.href);
      shareBtn.textContent = "Link Copied! ✨";
      setTimeout(() => (shareBtn.textContent = "Copy Card Link 🔗"), 2200);
    } catch {
      shareBtn.textContent = "Copy URL from address bar 🔗";
    }
  });

  // =========================================================
  // 10. CONFETTI ENGINE
  // =========================================================
  const confettiCanvas = document.getElementById("confetti-canvas");
  const cCtx = confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let confettiRunning = false;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeConfetti);
  resizeConfetti();

  function burstConfetti(count = 80) {
    const colors = ["#F4A6B8", "#E6B85C", "#C5B4E3", "#FFF8F2", "#D92654", "#FFD166"];
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.25 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 9,
        vy: Math.random() * -8 - 2,
        w: Math.random() * 8 + 5,
        h: Math.random() * 5 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        life: 1
      });
    }
    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.rot += p.vrot;
      p.life -= 0.0085;

      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.globalAlpha = Math.max(0, p.life);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cCtx.restore();

      if (p.life <= 0 || p.y > confettiCanvas.height + 20) {
        confettiPieces.splice(i, 1);
      }
    }

    if (confettiPieces.length > 0) {
      requestAnimationFrame(tickConfetti);
    } else {
      confettiRunning = false;
    }
  }

  // =========================================================
  // 11. YOUTUBE BIRTHDAY SONG PLAYER (46TF7qYD5v0) + CUSTOM MP3
  // =========================================================
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");

  let audioPlaying = false;
  let userManuallyPaused = false;
  let ytPlayer = null;
  let ytReady = false;
  let pendingYTPlay = false;
  let fallbackIframeMounted = false;
  let customAudio = null;
  const ytStartSeconds = Math.max(0, Math.floor(Number(cfg.youtubeStartSeconds) || 0));

  function initYouTubeAPI() {
    if (cfg.customAudioFile || !cfg.youtubeVideoId) return;

    window.onYouTubeIframeAPIReady = function () {
      const mount = document.getElementById("yt-player-mount");
      if (!mount || fallbackIframeMounted) return;
      const playerVars = {
        autoplay: 0,
        controls: 0,
        loop: 1,
        playlist: cfg.youtubeVideoId,
        playsinline: 1
      };
      if (ytStartSeconds > 0) {
        playerVars.start = ytStartSeconds;
      }

      ytPlayer = new window.YT.Player("yt-player-mount", {
        height: "200",
        width: "200",
        videoId: cfg.youtubeVideoId,
        playerVars,
        events: {
          onReady: function () {
            ytReady = true;
            if (pendingYTPlay && audioPlaying) {
              pendingYTPlay = false;
              ytPlayer.unMute();
              ytPlayer.setVolume(85);
              ytPlayer.playVideo();
            }
          }
        }
      });
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  }

  function mountFallbackYouTubeIframe() {
    const host = document.getElementById("yt-audio-host");
    if (!host || !cfg.youtubeVideoId) return;
    fallbackIframeMounted = true;
    const startParam = ytStartSeconds > 0 ? `&start=${ytStartSeconds}` : "";
    host.innerHTML = `<iframe id="yt-fallback-iframe" width="200" height="200" src="https://www.youtube.com/embed/${encodeURIComponent(cfg.youtubeVideoId)}?autoplay=1&loop=1&playlist=${encodeURIComponent(cfg.youtubeVideoId)}${startParam}&enablejsapi=1&playsinline=1" allow="autoplay; encrypted-media" frameborder="0"></iframe>`;
  }

  function startMusic() {
    if (audioPlaying) return;
    audioPlaying = true;
    userManuallyPaused = false;
    musicToggle.classList.add("playing");
    musicLabel.textContent = "Playing";

    if (cfg.customAudioFile) {
      if (!customAudio) {
        customAudio = new Audio(cfg.customAudioFile);
        customAudio.loop = true;
      }
      customAudio.play().catch(() => {});
      return;
    }

    if (cfg.youtubeVideoId) {
      if (ytReady && ytPlayer && typeof ytPlayer.playVideo === "function") {
        ytPlayer.unMute();
        ytPlayer.setVolume(85);
        ytPlayer.playVideo();
      } else if (fallbackIframeMounted) {
        const iframe = document.getElementById("yt-fallback-iframe");
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage(
            JSON.stringify({ event: "command", func: "playVideo", args: [] }),
            "*"
          );
        }
      } else {
        // Trigger immediate playback inside user click gesture via embed iframe
        pendingYTPlay = true;
        mountFallbackYouTubeIframe();
      }
    }
  }

  function stopMusic() {
    audioPlaying = false;
    userManuallyPaused = true;
    musicToggle.classList.remove("playing");
    musicLabel.textContent = "Music Off";

    if (customAudio) customAudio.pause();

    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === "function") {
      ytPlayer.pauseVideo();
    } else if (fallbackIframeMounted) {
      const iframe = document.getElementById("yt-fallback-iframe");
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
          "*"
        );
      }
    }
  }

  musicToggle.addEventListener("click", () => {
    if (audioPlaying) stopMusic();
    else startMusic();
  });

  hydrateConfig();
})();
