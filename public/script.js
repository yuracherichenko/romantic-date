(() => {
  const birthKey = [27, 11, 2003];

  const birthForm = document.getElementById("birthForm");
  const birthInput = document.getElementById("birth");
  const birthError = document.getElementById("birthError");
  const panel = document.querySelector(".panel");
  const curtains = document.getElementById("curtains");
  const envelope = document.getElementById("envelope");
  const ask = document.getElementById("ask");
  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const pleaseModal = document.getElementById("pleaseModal");
  const pleaseLater = document.getElementById("pleaseLater");
  const pleaseYes = document.getElementById("pleaseYes");
  let noAttempts = 0;
  const letterWrap = document.getElementById("letterWrap");
  const letterForm = document.getElementById("letterForm");
  const dayInput = document.getElementById("day");
  const hourInput = document.getElementById("hour");
  const dateTypeInputs = Array.from(document.querySelectorAll('input[name="dateType"]'));
  const finaleEyebrow = document.getElementById("finaleEyebrow");
  const finaleMessage = document.getElementById("finaleMessage");
  const planError = document.getElementById("planError");
  const sendBtn = document.getElementById("sendBtn");
  const finale = document.getElementById("finale");
  const sky = document.getElementById("sky");

  const today = new Date();
  const iso = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
  dayInput.min = iso;

  birthInput.addEventListener("input", () => {
    const digits = birthInput.value.replace(/\D/g, "").slice(0, 8);
    const parts = [];
    if (digits.length) parts.push(digits.slice(0, 2));
    if (digits.length > 2) parts.push(digits.slice(2, 4));
    if (digits.length > 4) parts.push(digits.slice(4, 8));
    birthInput.value = parts.join(".");
    birthError.hidden = true;
  });

  birthForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const match = birthInput.value.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    const ok = match
      && Number(match[1]) === birthKey[0]
      && Number(match[2]) === birthKey[1]
      && Number(match[3]) === birthKey[2];

    if (!ok) {
      birthError.hidden = false;
      panel.classList.remove("shake");
      void panel.offsetWidth;
      panel.classList.add("shake");
      return;
    }

    document.body.classList.add("passed");
    curtains.classList.add("open");
  });

  function insets() {
    const probe = getComputedStyle(document.getElementById("safeProbe"));
    return {
      top: parseFloat(probe.paddingTop) || 0,
      right: parseFloat(probe.paddingRight) || 0,
      bottom: parseFloat(probe.paddingBottom) || 0,
      left: parseFloat(probe.paddingLeft) || 0
    };
  }

  function showPleaseModal() {
    if (!pleaseModal || !pleaseModal.hidden) return;
    pleaseModal.hidden = false;
    pleaseLater.focus();
  }

  function hidePleaseModal() {
    pleaseModal.hidden = true;
    noBtn.focus();
  }

  pleaseLater.addEventListener("click", hidePleaseModal);
  pleaseYes.addEventListener("click", () => {
    pleaseModal.hidden = true;
    yesBtn.click();
  });

  // Let the visitor dismiss the gentle reminder with the keyboard or backdrop.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && pleaseModal && !pleaseModal.hidden) {
      hidePleaseModal();
    }
  });

  pleaseModal.addEventListener("click", (event) => {
    if (event.target === pleaseModal) hidePleaseModal();
  });

  function flee(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    noAttempts += 1;
    if (noAttempts >= 3) {
      showPleaseModal();
      return;
    }

    const yes = yesBtn.getBoundingClientRect();
    const current = noBtn.getBoundingClientRect();
    const safe = insets();
    const width = 112;
    const height = noBtn.offsetHeight || 54;
    const view = window.visualViewport;
    const vw = view ? view.width : window.innerWidth;
    const vh = view ? view.height : window.innerHeight;
    const pad = 14;
    const minX = pad + safe.left;
    const minY = pad + safe.top;
    const maxX = vw - width - pad - safe.right;
    const maxY = vh - height - pad - safe.bottom;
    const gap = 36;

    let x = minX;
    let y = minY;
    let placed = false;

    for (let i = 0; i < 50; i += 1) {
      x = minX + Math.random() * Math.max(maxX - minX, 0);
      y = minY + Math.random() * Math.max(maxY - minY, 0);
      const hitsYes = !(
        x + width < yes.left - gap
        || x > yes.right + gap
        || y + height < yes.top - gap
        || y > yes.bottom + gap
      );
      const dist = Math.hypot(x - current.left, y - current.top);
      if (!hitsYes && dist > 120) {
        placed = true;
        break;
      }
    }

    if (!placed) {
      x = yes.left > vw / 2 ? minX : Math.max(minX, maxX);
      y = minY;
    }

    if (!noBtn.classList.contains("fleeing")) {
      noBtn.classList.add("fleeing");
      noBtn.style.left = `${current.left}px`;
      noBtn.style.top = `${current.top}px`;
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        noBtn.style.left = `${x}px`;
        noBtn.style.top = `${y}px`;
      });
    });
  }

  noBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });

  noBtn.addEventListener("pointerdown", flee);
  noBtn.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") flee(event);
  });
  noBtn.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") flee(event);
  });

  yesBtn.addEventListener("click", () => {
    noBtn.hidden = true;
    envelope.classList.add("is-open");
    ask.classList.add("away");
    letterWrap.inert = false;
    letterWrap.classList.add("show");
  });

  [dayInput, hourInput].forEach((field) => {
    field.addEventListener("focus", () => {
      setTimeout(() => field.scrollIntoView({ block: "center", behavior: "smooth" }), 280);
    });
  });

  function showPlanError(text) {
    planError.textContent = text;
    planError.hidden = !text;
  }

  function chosenMoment() {
    const [year, month, day] = dayInput.value.split("-").map(Number);
    const [hours, minutes] = hourInput.value.split(":").map(Number);
    return new Date(year, month - 1, day, hours, minutes, 0, 0);
  }

  function formatDay(isoDate) {
    const [year, month, day] = isoDate.split("-");
    return `${day}.${month}.${year}`;
  }

  async function sendChoice(day, hour, dateType) {
    try {
      const response = await fetch("/.netlify/functions/send-date", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({ day, displayDay: formatDay(day), hour, dateType })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success !== true) throw new Error("mail");
      return true;
    } catch {
      return false;
    }
  }

  letterForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showPlanError("");

    if (!dayInput.value || !hourInput.value) {
      showPlanError("Выбери день и время.");
      return;
    }

    if (chosenMoment() <= new Date()) {
      showPlanError("Это время уже прошло. Выбери другое.");
      return;
    }

    const selectedType = dateTypeInputs.find((input) => input.checked);
    if (!selectedType) {
      showPlanError("Выбери формат нашего свидания.");
      return;
    }

    const day = dayInput.value;
    const hour = hourInput.value;
    const dateType = selectedType.value;
    sendBtn.disabled = true;
    sendBtn.textContent = "Секунду…";

    const sent = await sendChoice(day, hour, dateType);
    if (!sent) {
      sendBtn.disabled = false;
      sendBtn.textContent = "Это наше время";
      showPlanError("Не получилось сохранить вечер. Нажми ещё раз.");
      return;
    }

    finaleEyebrow.textContent = `Наш вечер · ${dateType.toLowerCase()}`;
    finaleMessage.textContent = `Договорились: ${dateType.toLowerCase()}! В выбранное время нас ждёт особенный вечер.`;
    finale.hidden = false;
    requestAnimationFrame(() => startFireworks(sky));
  });

  function startFireworks(canvas) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    const particles = [];
    const colors = ["#f2d38a", "#fff6e4", "#e7a3b5", "#d4b483", "#ffffff", "#e8b4c0"];
    let width = 0;
    let height = 0;
    let frame = 0;
    let running = true;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function burst(x, y) {
      const count = 28 + Math.floor(Math.random() * 16);
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = 1.2 + Math.random() * 2.8;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.008 + Math.random() * 0.01,
          size: 1.3 + Math.random() * 1.5,
          color
        });
      }
    }

    function tick() {
      if (!running) return;
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      if (!reduce && frame % 34 === 0 && particles.length < 220) {
        burst(width * (0.18 + Math.random() * 0.64), height * (0.12 + Math.random() * 0.32));
      }

      frame += 1;
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const spark = particles[i];
        spark.vy += 0.028;
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.life -= spark.decay;
        if (spark.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(spark.life, 0);
        ctx.fillStyle = spark.color;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    burst(width * 0.32, height * 0.26);
    burst(width * 0.7, height * 0.2);
    if (!reduce) tick();
    else {
      ctx.globalCompositeOperation = "lighter";
      particles.forEach((spark) => {
        ctx.fillStyle = spark.color;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }
})();
