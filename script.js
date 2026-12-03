(() => {
  "use strict";

  const FULL_ADDRESS = "یزد، صفاییه، ابتدای بلوار دانشگاه، ساختمان سپیدار، طبقه ۵، واحد ۵۰۱";
  const SHARE_TITLE = "دعوتید به افتتاحیه دندانپزشکی رایان";
  const SHARE_TEXT =
    "دعوتید به افتتاحیه دندانپزشکی رایان\nجمعه، ۱۳ آذر — ساعت ۷ الی ۹ شب\nیزد، صفاییه، ابتدای بلوار دانشگاه، ساختمان سپیدار، طبقه ۵، واحد ۵۰۱";

  const INTRO_HOLD_MS = 2850;
  const CURTAIN_TRANSITION_MS = 980;

  const body = document.body;
  const introOverlay = document.getElementById("introOverlay");
  const skipIntroBtn = document.getElementById("skipIntroBtn");
  const replayIntroBtn = document.getElementById("replayIntroBtn");
  const copyAddressBtn = document.getElementById("copyAddressBtn");
  const shareInviteBtn = document.getElementById("shareInviteBtn");
  const toastEl = document.getElementById("toast");
  const pointerLight = document.getElementById("pointerLight");
  const canvas = document.getElementById("goldDustCanvas");
  const bgMusic = document.getElementById("bgMusic");
  const soundToggleBtn = document.getElementById("soundToggleBtn");

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let holdTimer = null;
  let hideTimer = null;
  let toastTimer = null;
  let introCompleted = false;

  function clearIntroTimers() {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  }

  function revealInvitationImmediately() {
    clearIntroTimers();
    introCompleted = true;
    body.classList.remove("is-intro-active");
    body.classList.add("is-revealed");
    if (introOverlay) {
      introOverlay.classList.add("is-hidden");
      introOverlay.setAttribute("aria-hidden", "true");
    }
  }

  function beginCurtainReveal() {
    if (introCompleted) return;
    introCompleted = true;
    clearIntroTimers();

    if (introOverlay) {
      introOverlay.classList.add("is-curtain-opening");
    }

    body.classList.remove("is-intro-active");
    body.classList.add("is-revealed");

    hideTimer = setTimeout(() => {
      if (introOverlay) {
        introOverlay.classList.add("is-hidden");
        introOverlay.setAttribute("aria-hidden", "true");
      }
    }, CURTAIN_TRANSITION_MS);
  }

  function startIntroSequence() {
    if (reducedMotionQuery.matches) {
      revealInvitationImmediately();
      return;
    }

    clearIntroTimers();
    introCompleted = false;

    body.classList.remove("is-revealed");
    body.classList.add("is-intro-active");

    if (introOverlay) {
      introOverlay.classList.remove("is-hidden", "is-curtain-opening");
      introOverlay.removeAttribute("aria-hidden");
      // Restart CSS animations cleanly for replay
      const animatedNodes = introOverlay.querySelectorAll(
        ".intro-gold-line, .intro-brand, .intro-logo-shimmer, .skip-intro-btn"
      );
      animatedNodes.forEach((node) => {
        node.style.animation = "none";
        void node.offsetWidth;
        node.style.animation = "";
      });
    }

    holdTimer = setTimeout(beginCurtainReveal, INTRO_HOLD_MS);
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    toastEl.setAttribute("aria-hidden", "false");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastEl.setAttribute("aria-hidden", "true");
    }, 2600);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    document.body.removeChild(helper);
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener("click", beginCurtainReveal);
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      startIntroSequence();
    });
  }

  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", async () => {
      try {
        await copyText(FULL_ADDRESS);
        showToast("نشانی با موفقیت کپی شد");
      } catch {
        showToast("امکان کپی خودکار وجود نداشت");
      }
    });
  }

  if (shareInviteBtn) {
    shareInviteBtn.addEventListener("click", async () => {
      const shareUrl = window.location.href;
      if (navigator.share) {
        try {
          await navigator.share({
            title: SHARE_TITLE,
            text: SHARE_TEXT,
            url: shareUrl,
          });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }

      try {
        await copyText(shareUrl);
        showToast("لینک دعوت‌نامه کپی شد");
      } catch {
        showToast("لینک آماده اشتراک‌گذاری است");
      }
    });
  }

  // Allow Escape or Enter on focused skip button, or Escape anytime during intro
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !introCompleted) {
      beginCurtainReveal();
    }
  });

  // =========================================================
  // SUBTLE POINTER AMBIENT LIGHT (Desktop fine pointer only)
  // =========================================================
  function initPointerLight() {
    if (!pointerLight) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer || reducedMotionQuery.matches) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.4;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    function tick() {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      pointerLight.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

      if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    window.addEventListener(
      "pointermove",
      (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
        pointerLight.classList.add("is-visible");
        if (!rafId) {
          rafId = requestAnimationFrame(tick);
        }
      },
      { passive: true }
    );
  }

  // =========================================================
  // DELICATE FLOATING CHAMPAGNE GOLD DUST PARTICLES
  // =========================================================
  function initGoldParticles() {
    if (!canvas || reducedMotionQuery.matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let animId = null;

    function createParticle(randomY = false) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + Math.random() * 40,
        radius: 0.9 + Math.random() * 1.9,
        speedY: 0.14 + Math.random() * 0.28,
        swayAmp: 0.2 + Math.random() * 0.45,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.16 + Math.random() * 0.34,
        twinkleSpeed: 0.012 + Math.random() * 0.02,
        hueShift: Math.random() > 0.5 ? "235, 198, 120" : "204, 144, 44",
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 520 ? 18 : 28;
      if (particles.length !== targetCount) {
        particles = Array.from({ length: targetCount }, () => createParticle(true));
      }
    }

    function render() {
      if (document.hidden || reducedMotionQuery.matches) {
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.y -= p.speedY;
        p.phase += p.swayFreq;
        p.x += Math.sin(p.phase) * p.swayAmp;

        const twinkle = 0.65 + 0.35 * Math.sin(p.phase * (p.twinkleSpeed / p.swayFreq));
        const alpha = p.baseAlpha * twinkle;

        if (p.y < -20) {
          particles[i] = createParticle(false);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hueShift}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    }

    resize();
    animId = requestAnimationFrame(render);

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !animId && !reducedMotionQuery.matches) {
        animId = requestAnimationFrame(render);
      }
    });
  }

  reducedMotionQuery.addEventListener("change", (event) => {
    if (event.matches) {
      revealInvitationImmediately();
    }
  });

  // =========================================================
  // CALM AMBIENT BACKGROUND MUSIC (Autoplay + Gesture Fallback)
  // =========================================================
  function initBackgroundMusic() {
    if (!bgMusic) return;

    const TARGET_VOLUME = 0.72;
    const FADE_MS = 700;
    let userMuted = false;
    let pausedByVisibility = false;
    let fadeRaf = null;
    let unlockBound = false;

    function updateSoundButton(playing, waiting = false) {
      if (!soundToggleBtn) return;
      soundToggleBtn.classList.toggle("is-playing", playing);
      soundToggleBtn.classList.toggle("is-waiting", waiting && !playing);
      soundToggleBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      soundToggleBtn.setAttribute("aria-label", playing ? "قطع موسیقی" : "پخش موسیقی");
      const label = soundToggleBtn.querySelector(".sound-label");
      if (label) {
        label.textContent = playing ? "در حال پخش" : "موسیقی";
      }
    }

    function fadeVolumeIn() {
      if (fadeRaf) cancelAnimationFrame(fadeRaf);
      const startTime = performance.now();
      bgMusic.volume = 0.1;

      function step(now) {
        const progress = Math.min(1, (now - startTime) / FADE_MS);
        const eased = 1 - Math.pow(1 - progress, 2);
        bgMusic.volume = 0.1 + (TARGET_VOLUME - 0.1) * eased;
        if (progress < 1 && !bgMusic.paused) {
          fadeRaf = requestAnimationFrame(step);
        } else {
          fadeRaf = null;
        }
      }

      fadeRaf = requestAnimationFrame(step);
    }

    function removeUnlockListeners() {
      if (!unlockBound) return;
      unlockBound = false;
      document.removeEventListener("pointerdown", handleFirstGesture, true);
      document.removeEventListener("touchstart", handleFirstGesture, true);
      document.removeEventListener("touchend", handleFirstGesture, true);
      document.removeEventListener("click", handleFirstGesture, true);
      document.removeEventListener("keydown", handleFirstGesture, true);
    }

    function startPlayback() {
      const playPromise = bgMusic.play();
      if (playPromise && typeof playPromise.then === "function") {
        return playPromise
          .then(() => {
            removeUnlockListeners();
            fadeVolumeIn();
            updateSoundButton(true, false);
            return true;
          })
          .catch(() => {
            updateSoundButton(false, true);
            bindUnlockListeners();
            return false;
          });
      }
      removeUnlockListeners();
      fadeVolumeIn();
      updateSoundButton(true, false);
      return Promise.resolve(true);
    }

    function handleFirstGesture(event) {
      if (soundToggleBtn && soundToggleBtn.contains(event.target)) return;
      if (userMuted || !bgMusic.paused) {
        removeUnlockListeners();
        return;
      }
      startPlayback();
    }

    function bindUnlockListeners() {
      if (unlockBound || userMuted) return;
      unlockBound = true;
      document.addEventListener("pointerdown", handleFirstGesture, { capture: true, passive: true });
      document.addEventListener("touchstart", handleFirstGesture, { capture: true, passive: true });
      document.addEventListener("touchend", handleFirstGesture, { capture: true, passive: true });
      document.addEventListener("click", handleFirstGesture, { capture: true, passive: true });
      document.addEventListener("keydown", handleFirstGesture, { capture: true });
    }

    bgMusic.addEventListener("playing", () => {
      removeUnlockListeners();
      updateSoundButton(true, false);
    });

    if (soundToggleBtn) {
      soundToggleBtn.addEventListener("click", () => {
        removeUnlockListeners();
        if (bgMusic.paused) {
          userMuted = false;
          pausedByVisibility = false;
          startPlayback();
        } else {
          if (fadeRaf) {
            cancelAnimationFrame(fadeRaf);
            fadeRaf = null;
          }
          userMuted = true;
          pausedByVisibility = false;
          bgMusic.pause();
          updateSoundButton(false, false);
        }
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (!bgMusic.paused) {
          pausedByVisibility = true;
          bgMusic.pause();
          updateSoundButton(false, false);
        }
      } else if (pausedByVisibility && !userMuted) {
        pausedByVisibility = false;
        startPlayback();
      }
    });

    bgMusic.volume = TARGET_VOLUME;
    if (bgMusic.paused) {
      startPlayback();
    } else {
      updateSoundButton(true, false);
    }
  }

  // Boot
  startIntroSequence();
  initPointerLight();
  initGoldParticles();
  initBackgroundMusic();
})();
