/* =========================================================
   РАМА — мебельная мастерская
   Версия 2: чертёжный стол
   Контакты меняются в блоке CONFIG ниже.
   ========================================================= */

(() => {
  "use strict";

  const CONFIG = {
    // Номер для WhatsApp: только цифры, без + и пробелов
    whatsapp: "79000000000",
    // Телефон для сообщений в интерфейсе
    phoneLabel: "+7 900 000-00-00",
    // Telegram (без @ в ссылке)
    telegram: "rama_mebel",
  };

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const headStyle = () => getComputedStyle(root).getPropertyValue("--head-h");

  const toastEl = $(".toast");
  let toastTimer = 0;

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
  }

  /* ---------- шапка, прогресс, сборка ---------- */

  const header = $(".site-head");
  const scrollRuler = $(".scroll-ruler span");

  const build = $("#build");
  const buildTrack = $("#build-track");
  const buildStages = $$(".build-stages li");
  const buildLayers = $$(".build-svg .layer");
  const buildCallouts = $$(".build-svg .callout");
  const buildMeterLabel = $(".build-meter-label");

  let buildStart = 0;
  let buildSpan = 1;

  const buildIsFlat = () =>
    window.matchMedia("(max-width: 980px)").matches || reducedMotion.matches;

  function setBuildStage(stage) {
    if (!build) return;
    build.dataset.stage = String(stage);
    buildLayers.forEach((layer) => {
      layer.classList.toggle("is-built", Number(layer.dataset.layer) <= stage);
    });
    buildCallouts.forEach((callout) => {
      callout.classList.toggle("is-live", Number(callout.dataset.stage) === stage);
    });
    buildStages.forEach((item, index) => {
      item.classList.toggle("is-active", index + 1 === stage);
      item.classList.toggle("is-done", index + 1 < stage);
    });
    if (buildMeterLabel) {
      buildMeterLabel.textContent = `0${stage} / 05`;
    }
  }

  function measureBuild() {
    if (!build || !buildTrack || buildIsFlat()) return;
    const headH = parseFloat(headStyle()) || 78;
    const rect = buildTrack.getBoundingClientRect();
    buildStart = rect.top + window.scrollY - headH;
    buildSpan = Math.max(1, buildTrack.offsetHeight - (window.innerHeight - headH));
  }

  function updateBuild() {
    if (!build) return;
    if (buildIsFlat()) {
      setBuildStage(5);
      build.style.setProperty("--build-progress", "1");
      return;
    }
    const progress = clamp((window.scrollY - buildStart) / buildSpan, 0, 1);
    build.style.setProperty("--build-progress", progress.toFixed(4));
    const stage = clamp(Math.floor(progress * 5) + 1, 1, 5);
    if (stage !== Number(build.dataset.stage)) setBuildStage(stage);
  }

  let scrollQueued = false;

  function onScroll() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    const max = root.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    if (scrollRuler) {
      scrollRuler.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
    updateBuild();
    scrollQueued = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (scrollQueued) return;
      scrollQueued = true;
      window.requestAnimationFrame(onScroll);
    },
    { passive: true }
  );

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measureBuild();
      onScroll();
    }, 120);
  });

  measureBuild();
  onScroll();
  window.addEventListener("load", () => {
    measureBuild();
    onScroll();
  });

  /* ---------- мобильное меню ---------- */

  const navToggle = $(".nav-toggle");
  const mobileNav = $("#mobile-nav");

  if (navToggle && mobileNav) {
    const setMenu = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      mobileNav.hidden = !open;
    };

    navToggle.addEventListener("click", () => {
      setMenu(navToggle.getAttribute("aria-expanded") !== "true");
    });

    mobileNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1180) setMenu(false);
    });
  }

  /* ---------- hero: свет, координаты, размеры ---------- */

  const hero = $(".hero");
  const heroFrame = $(".hero-frame");
  const coordX = $("[data-coord-x]");
  const coordY = $("[data-coord-y]");

  if (hero && finePointer.matches) {
    let lightQueued = false;
    let lastEvent = null;

    hero.addEventListener("pointermove", (event) => {
      lastEvent = event;
      if (lightQueued) return;
      lightQueued = true;

      window.requestAnimationFrame(() => {
        if (!lastEvent) return;
        const rect = hero.getBoundingClientRect();
        const px = clamp((lastEvent.clientX - rect.left) / rect.width, 0, 1);
        const py = clamp((lastEvent.clientY - rect.top) / rect.height, 0, 1);
        hero.style.setProperty("--lx", `${(px * 100).toFixed(2)}%`);
        hero.style.setProperty("--ly", `${(py * 100).toFixed(2)}%`);

        if (coordX) coordX.textContent = String(Math.max(0, Math.round(px * 3200))).padStart(4, "0");
        if (coordY) coordY.textContent = String(Math.max(0, Math.round(py * 2400))).padStart(4, "0");
        lightQueued = false;
      });
    });
  }

  if (heroFrame) {
    heroFrame.addEventListener("click", () => {
      if (!finePointer.matches) {
        heroFrame.classList.toggle("is-measured");
      }
    });
  }

  /* ---------- древесная пыль ---------- */

  function initDust() {
    const canvas = $(".dust");
    if (!canvas || reducedMotion.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let frameId = 0;
    let visible = true;
    let lastFrame = 0;

    const COUNT = window.innerWidth < 720 ? 22 : 46;

    function makeParticles() {
      particles = Array.from({ length: COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.5 + Math.random() * 1.7,
        alpha: 0.12 + Math.random() * 0.3,
        vx: -0.06 + Math.random() * 0.12,
        vy: -0.05 - Math.random() * 0.12,
        phase: Math.random() * Math.PI * 2,
        speed: 0.004 + Math.random() * 0.006,
      }));
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeParticles();
    }

    function draw(time) {
      if (!visible || document.hidden) {
        frameId = 0;
        return;
      }
      if (time - lastFrame < 33) {
        frameId = window.requestAnimationFrame(draw);
        return;
      }
      lastFrame = time;

      ctx.clearRect(0, 0, width, height);

      particles.forEach((particle, index) => {
        particle.x += particle.vx + Math.sin(time * particle.speed + particle.phase) * 0.08;
        particle.y += particle.vy;

        if (particle.y < -10) {
          particle.y = height + 10;
          particle.x = Math.random() * width;
        }
        if (particle.x < -10) particle.x = width + 10;
        if (particle.x > width + 10) particle.x = -10;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(237, 231, 220, ${particle.alpha})`;
        ctx.fill();

        if (index % 11 === 0) {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.radius * 0.55, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(176, 129, 85, 0.4)";
          ctx.fill();
        }
      });

      frameId = window.requestAnimationFrame(draw);
    }

    function start() {
      if (!frameId) frameId = window.requestAnimationFrame(draw);
    }

    resize();
    start();

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0] ? entries[0].isIntersecting : true;
        if (visible) start();
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) start();
    });

    let dustResizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(dustResizeTimer);
      dustResizeTimer = window.setTimeout(resize, 180);
    });
  }

  initDust();

  /* ---------- образцы: наклон под курсором ---------- */

  if (finePointer.matches) {
    $$(".swatch").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--ry", `${(x * 7).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--rx", "0deg");
      });
    });
  }

  /* ---------- проявление чертежей ---------- */

  if ("IntersectionObserver" in window) {
    const drawObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-drawn");
            drawObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );

    $$(".about, .process").forEach((section) => drawObserver.observe(section));
  } else {
    $$(".about, .process").forEach((section) => section.classList.add("is-drawn"));
  }

  /* ---------- проекты: фильтр с FLIP ---------- */

  const filterButtons = $$(".filter");
  const projects = $$(".project");
  const projectGrid = $(".project-grid");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      if (projectGrid) projectGrid.dataset.filter = filter;

      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      const firstRects = new Map();
      projects.forEach((project) => {
        if (!project.classList.contains("is-hidden")) {
          firstRects.set(project, project.getBoundingClientRect());
        }
      });

      projects.forEach((project) => {
        const show = filter === "all" || project.dataset.cat === filter;
        project.classList.toggle("is-hidden", !show);
      });

      if (reducedMotion.matches) return;

      projects.forEach((project) => {
        if (project.classList.contains("is-hidden")) return;
        const lastRect = project.getBoundingClientRect();
        const firstRect = firstRects.get(project);

        if (!firstRect) {
          project.animate(
            [
              { opacity: 0, transform: "translateY(14px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 380, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" }
          );
          return;
        }

        const dx = firstRect.left - lastRect.left;
        const dy = firstRect.top - lastRect.top;

        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

        project.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: "translate(0, 0)" },
          ],
          { duration: 440, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" }
        );
      });
    });
  });

  /* ---------- паспорт проекта ---------- */

  const dialog = $("#project-dialog");
  const pdImg = $("#pd-img");
  const pdTitle = $("#pd-title");
  const pdDesc = $("#pd-desc");
  const pdSpecs = $("#pd-specs");
  const pdCta = $("#pd-cta");
  const pdClose = $(".pd-close");

  let lastProject = null;
  let lastTrigger = null;

  function fillDialog(project) {
    if (!dialog || !project) return;
    const image = $("img", project);
    if (pdImg && image) {
      pdImg.src = image.currentSrc || image.src;
      pdImg.alt = image.alt;
      pdImg.width = image.naturalWidth || image.width;
      pdImg.height = image.naturalHeight || image.height;
    }
    if (pdTitle) pdTitle.textContent = project.dataset.title || "Проект";
    if (pdDesc) pdDesc.textContent = project.dataset.desc || "";

    const specs = [
      ["Габариты", project.dataset.dims],
      ["Материалы", project.dataset.materials],
      ["Фурнитура", project.dataset.hardware],
      ["Срок", project.dataset.term],
    ].filter(([, value]) => value);

    if (pdSpecs) {
      pdSpecs.innerHTML = specs
        .map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`)
        .join("");
    }

    lastProject = project;
  }

  function openProject(project, trigger) {
    if (!dialog || !project) return;
    fillDialog(project);
    lastTrigger = trigger || $(".project-hit", project);
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
      root.classList.add("dialog-open");
    }
  }

  $$(".project-hit").forEach((button) => {
    button.addEventListener("click", () => {
      openProject(button.closest(".project"), button);
    });
  });

  if (dialog) {
    if (pdClose) {
      pdClose.addEventListener("click", () => dialog.close());
    }

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      root.classList.remove("dialog-open");
      if (lastTrigger) lastTrigger.focus();
      lastTrigger = null;
    });
  }

  if (location.hash) {
    const hashTarget = (() => {
      try {
        return document.querySelector(location.hash);
      } catch (error) {
        return null;
      }
    })();

    if (hashTarget && hashTarget.classList.contains("project")) {
      window.setTimeout(() => {
        openProject(hashTarget, $(".project-hit", hashTarget));
      }, 420);
    }
  }

  /* ---------- конструктор ---------- */

  const LENGTHS = {
    s: { count: 3, label: "2 800" },
    m: { count: 4, label: "3 600" },
    l: { count: 5, label: "4 500" },
    xl: { count: 6, label: "5 600" },
  };

  const LAYOUTS = {
    linear: "прямая",
    angular: "угловая",
    u: "П-образная",
    island: "с островом",
  };

  const FACADES = {
    oak: { label: "массив дуба", fill: "url(#cfg-oak)" },
    veneer: { label: "шпон дуба", fill: "url(#cfg-veneer)" },
    olive: { label: "оливковая эмаль", fill: "#5C6852" },
    cream: { label: "молочная эмаль", fill: "#E4D9C7" },
    graphite: { label: "графитовая эмаль", fill: "#33312C" },
  };

  const TOPS = {
    "quartz-light": { label: "светлый кварц", fill: "url(#cfg-quartz)" },
    "quartz-dark": { label: "тёмный кварц", fill: "url(#cfg-quartz-dark)" },
    wood: { label: "массив дуба", fill: "url(#cfg-wood)" },
    ldsp: { label: "ЛДСП", fill: "#C9C1B2" },
  };

  const HANDLES = {
    brass: { label: "латунь", color: "#A87944" },
    black: { label: "чёрные", color: "#2A2823" },
    integrated: { label: "интегрированные", color: "rgba(28,27,24,.6)" },
  };

  const configState = {
    layout: "linear",
    length: "m",
    facade: "oak",
    top: "quartz-light",
    handles: "brass",
    when: "1-2",
  };

  let currentSummary = "";
  const chipGroups = $$(".chips");

  function setChip(groupName, value) {
    const group = document.querySelector(`.chips[data-group="${groupName}"]`);
    if (!group) return;
    $$(".chip", group).forEach((chip) => {
      const active = chip.dataset.value === value;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    configState[groupName] = value;
  }

  function updateSummary() {
    const order = ["layout", "length", "facade", "top", "handles", "when"];
    const parts = order
      .map((group) => {
        const active = document.querySelector(
          `.chips[data-group="${group}"] .chip.is-active`
        );
        return active ? active.dataset.say : "";
      })
      .filter(Boolean);

    const sentence = parts.join(", ");
    currentSummary = sentence
      ? `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}.`
      : "Выберите параметры кухни.";

    const summary = $("#brief-summary-text");
    if (summary) summary.textContent = currentSummary;
  }

  function renderPlan() {
    const svg = $("#config-plan-svg");
    if (!svg) return;

    const room = '<rect class="plan-room" x="8" y="8" width="104" height="94"/>';
    const runTop = '<rect class="plan-run" x="16" y="16" width="88" height="12"/>';
    const runLeft = '<rect class="plan-run" x="16" y="16" width="12" height="78"/>';
    const runRight = '<rect class="plan-run" x="92" y="16" width="12" height="78"/>';
    const island = '<rect class="plan-island" x="40" y="50" width="42" height="20"/>';

    let shapes = "";

    if (configState.layout === "linear") {
      shapes = runTop;
    } else if (configState.layout === "angular") {
      shapes = runTop + runRight;
    } else if (configState.layout === "u") {
      shapes = runTop + runLeft + runRight;
    } else {
      shapes = runTop + island;
    }

    svg.innerHTML = room + shapes;
  }

  function renderConfig() {
    const draw = $("#config-draw");
    if (!draw) return;

    const length = LENGTHS[configState.length] || LENGTHS.m;
    const facade = FACADES[configState.facade] || FACADES.oak;
    const top = TOPS[configState.top] || TOPS["quartz-light"];
    const handle = HANDLES[configState.handles] || HANDLES.brass;

    const count = length.count;
    const upperCount = Math.max(2, count - 1);

    const x0 = 76;
    const x1 = 520;
    const runW = x1 - x0;
    const baseY = 320;
    const baseH = 180;
    const moduleW = runW / count;
    const upperW = runW / upperCount;

    const parts = [];
    const doorStroke =
      configState.facade === "graphite"
        ? "rgba(237,231,220,.28)"
        : "rgba(28,27,24,.58)";

    parts.push(`<line class="cfg-wall" x1="52" y1="516" x2="628" y2="516"/>`);
    parts.push(
      `<rect x="${x0}" y="240" width="${runW}" height="66" fill="url(#cfg-tile)"/>`
    );
    parts.push(
      `<rect class="cfg-stroke" x="520" y="90" width="92" height="410"/>`
    );
    parts.push(
      `<line class="cfg-thin" x1="566" y1="90" x2="566" y2="500"/>`
    );
    parts.push(
      `<rect class="cfg-stroke" x="${x0}" y="${baseY}" width="${runW}" height="${baseH}"/>`
    );

    // верхние шкафы
    for (let i = 0; i < upperCount; i += 1) {
      const x = x0 + i * upperW + 4;
      const w = upperW - 8;
      parts.push(
        `<rect class="cfg-door" x="${x}" y="94" width="${w}" height="142" fill="${facade.fill}" style="stroke:${doorStroke}"/>`
      );
      parts.push(
        `<rect class="cfg-thin" x="${x + 5}" y="99" width="${w - 10}" height="132"/>`
      );
    }

    // нижний ряд
    for (let i = 0; i < count; i += 1) {
      const x = x0 + i * moduleW + 3;
      const w = moduleW - 6;

      if (i === 0) {
        const drawers = [
          { y: baseY + 4, h: 52 },
          { y: baseY + 60, h: 52 },
          { y: baseY + 116, h: 56 },
        ];
        drawers.forEach((drawer) => {
          parts.push(
            `<rect class="cfg-door" x="${x}" y="${drawer.y}" width="${w}" height="${drawer.h}" fill="${facade.fill}" style="stroke:${doorStroke}"/>`
          );
        });
      } else {
        parts.push(
          `<rect class="cfg-door" x="${x}" y="${baseY + 4}" width="${w}" height="172" fill="${facade.fill}" style="stroke:${doorStroke}"/>`
        );
        parts.push(
          `<rect class="cfg-thin" x="${x + 5}" y="${baseY + 9}" width="${w - 10}" height="162"/>`
        );
      }
    }

    // высокий шкаф
    parts.push(
      `<rect class="cfg-door" x="524" y="94" width="40" height="402" fill="${facade.fill}" style="stroke:${doorStroke}"/>`
    );
    parts.push(
      `<rect class="cfg-door" x="568" y="94" width="40" height="402" fill="${facade.fill}" style="stroke:${doorStroke}"/>`
    );

    // столешница и цоколь
    parts.push(
      `<rect x="${x0 - 8}" y="306" width="${runW + 16}" height="14" fill="${top.fill}" class="cfg-top"/>`
    );
    parts.push(`<rect x="${x0}" y="500" width="536" height="16" fill="#2A2823"/>`);

    // ручки и интегрированные профили
    const addBaseHandle = (x, y, w) => {
      if (configState.handles === "integrated") {
        parts.push(
          `<line class="cfg-groove" x1="${x + 12}" y1="${y + 10}" x2="${x + w - 12}" y2="${y + 10}"/>`
        );
      } else {
        parts.push(
          `<line class="cfg-handle" x1="${x + 12}" y1="${y + 22}" x2="${x + 12}" y2="${y + 48}" style="stroke:${handle.color}"/>`
        );
      }
    };

    const drawerStarts = [baseY + 4, baseY + 60, baseY + 116];
    drawerStarts.forEach((drawerY, index) => {
      const drawerX = x0 + 3;
      const drawerW = moduleW - 6;
      if (configState.handles === "integrated") {
        parts.push(
          `<line class="cfg-groove" x1="${drawerX + 12}" y1="${drawerY + 8}" x2="${drawerX + drawerW - 12}" y2="${drawerY + 8}"/>`
        );
      } else {
        parts.push(
          `<line class="cfg-handle" x1="${drawerX + 22}" y1="${drawerY + 26}" x2="${drawerX + drawerW - 22}" y2="${drawerY + 26}" style="stroke:${handle.color}"/>`
        );
      }
      if (index === 2) {
        // нижний ящик — без второй линии
      }
    });

    for (let i = 1; i < count; i += 1) {
      const x = x0 + i * moduleW + 3;
      const w = moduleW - 6;
      addBaseHandle(x, baseY + 4, w);
    }

    // ручки верхнего ряда
    for (let i = 0; i < upperCount; i += 1) {
      const x = x0 + i * upperW + 4;
      const w = upperW - 8;
      if (configState.handles === "integrated") {
        parts.push(
          `<line class="cfg-groove" x1="${x + 12}" y1="224" x2="${x + w - 12}" y2="224"/>`
        );
      } else {
        parts.push(
          `<line class="cfg-handle" x1="${x + 12}" y1="208" x2="${x + 12}" y2="234" style="stroke:${handle.color}"/>`
        );
      }
    }

    // ручки высокого шкафа
    if (configState.handles === "integrated") {
      parts.push(`<line class="cfg-groove" x1="530" y1="110" x2="558" y2="110"/>`);
      parts.push(`<line class="cfg-groove" x1="574" y1="110" x2="602" y2="110"/>`);
    } else {
      parts.push(
        `<line class="cfg-handle" x1="534" y1="130" x2="534" y2="190" style="stroke:${handle.color}"/>`
      );
      parts.push(
        `<line class="cfg-handle" x1="598" y1="130" x2="598" y2="190" style="stroke:${handle.color}"/>`
      );
    }

    // смеситель
    parts.push(
      `<path class="cfg-handle" d="M302 306V268c0-10 8-16 16-16s14 6 14 16v8" style="stroke:#A87944"/>`
    );

    // размеры
    parts.push(`<line class="cfg-dim" x1="${x0}" y1="540" x2="612" y2="540"/>`);
    parts.push(`<line class="cfg-tick" x1="${x0}" y1="534" x2="${x0}" y2="546"/>`);
    parts.push(`<line class="cfg-tick" x1="612" y1="534" x2="612" y2="546"/>`);
    parts.push(
      `<text x="${(x0 + 612) / 2}" y="558" text-anchor="middle">${length.label} мм</text>`
    );
    parts.push(`<line class="cfg-dim" x1="644" y1="90" x2="644" y2="516"/>`);
    parts.push(`<line class="cfg-tick" x1="638" y1="90" x2="650" y2="90"/>`);
    parts.push(`<line class="cfg-tick" x1="638" y1="516" x2="650" y2="516"/>`);
    parts.push(
      `<text x="660" y="303" text-anchor="middle" transform="rotate(90 660 303)">2 400 мм</text>`
    );

    draw.innerHTML = parts.join("");

    const plate = $("#config-plate");
    if (plate) {
      plate.innerHTML = [
        `<span>Кухня · <b>${LAYOUTS[configState.layout]}</b></span>`,
        `<span><b>${length.label} × 2 400 × 600 мм</b></span>`,
        `<span>Фасад: <b>${facade.label}</b></span>`,
        `<span>Столешница: <b>${top.label}</b></span>`,
        `<span>Ручки: <b>${handle.label}</b></span>`,
      ].join("");
    }

    const svgTitle = $("#config-svg-title");
    if (svgTitle) {
      svgTitle.textContent = `Схема кухни: ${LAYOUTS[configState.layout]}, ${length.label} мм, ${facade.label}`;
    }

    renderPlan();

    if (!reducedMotion.matches) {
      draw.animate([{ opacity: 0.4 }, { opacity: 1 }], {
        duration: 260,
        easing: "ease-out",
      });
    }
  }

  chipGroups.forEach((group) => {
    const active = $(".chip.is-active", group);
    if (active) configState[group.dataset.group] = active.dataset.value;

    group.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip");
      if (!chip) return;
      setChip(group.dataset.group, chip.dataset.value);
      renderConfig();
      updateSummary();
    });
  });

  updateSummary();
  renderConfig();

  function applyProjectPreset(project) {
    if (!project) return;
    const keys = ["layout", "length", "facade", "top", "handles", "when"];
    keys.forEach((key) => {
      const dataKey = `p${key.charAt(0).toUpperCase()}${key.slice(1)}`;
      const value = project.dataset[dataKey];
      if (value) setChip(key, value);
    });
    renderConfig();
    updateSummary();
  }

  if (pdCta) {
    pdCta.addEventListener("click", () => {
      if (!lastProject) return;
      applyProjectPreset(lastProject);
      if (dialog) dialog.close();
      const brief = $("#brief");
      if (brief) {
        brief.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth",
          block: "start",
        });
      }
      window.setTimeout(() => toast("Параметры перенесены в конструктор"), 520);
    });
  }

  /* ---------- WhatsApp ---------- */

  function openWhatsApp(message) {
    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    return Boolean(win);
  }

  const briefForm = $("#brief-form");
  const configStage = $(".config-stage");

  if (briefForm) {
    briefForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const message = `Здравствуйте! Пишу с сайта РАМА. Хочу обсудить проект: ${currentSummary} Подскажите, с чего начать?`;
      const opened = openWhatsApp(message);

      if (opened && configStage) {
        configStage.classList.remove("is-stamped");
        void configStage.offsetWidth;
        configStage.classList.add("is-stamped");
      } else if (!opened) {
        toast(`Не удалось открыть WhatsApp. Позвоните: ${CONFIG.phoneLabel}`);
      }
    });
  }

  const copyButton = $("#brief-copy");

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const length = LENGTHS[configState.length] || LENGTHS.m;
      const facade = FACADES[configState.facade] || FACADES.oak;
      const top = TOPS[configState.top] || TOPS["quartz-light"];
      const handle = HANDLES[configState.handles] || HANDLES.brass;
      const text = [
        "РАМА — бриф на кухню",
        currentSummary,
        `Габариты: ${length.label} × 2 400 × 600 мм`,
        `Фасад: ${facade.label}`,
        `Столешница: ${top.label}`,
        `Ручки: ${handle.label}`,
      ].join("\n");

      try {
        await navigator.clipboard.writeText(text);
        toast("Бриф скопирован");
      } catch (error) {
        const field = document.createElement("textarea");
        field.value = text;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        try {
          document.execCommand("copy");
          toast("Бриф скопирован");
        } catch (copyError) {
          toast("Не удалось скопировать — выделите текст вручную");
        }
        document.body.removeChild(field);
      }
    });
  }

  /* ---------- форма заявки ---------- */

  const contactForm = $("#contact-form");

  if (contactForm) {
    const phoneInput = contactForm.elements.phone;

    const validatePhone = () => {
      if (!phoneInput) return true;
      const digits = phoneInput.value.replace(/\D/g, "");
      phoneInput.setCustomValidity(
        digits.length >= 10 && digits.length <= 15
          ? ""
          : "Введите номер телефона — не меньше 10 цифр."
      );
      return phoneInput.checkValidity();
    };

    if (phoneInput) {
      phoneInput.addEventListener("input", () => phoneInput.setCustomValidity(""));
    }

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validatePhone() || !contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const data = new FormData(contactForm);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const city = String(data.get("city") || "").trim();
      const task = String(data.get("message") || "").trim();

      const lines = [
        "Здравствуйте! Заявка с сайта РАМА.",
        `Имя: ${name}`,
        `Телефон: ${phone}`,
      ];

      if (city) lines.push(`Город: ${city}`);
      if (task) lines.push(`Задача: ${task}`);

      const status = $(".form-status", contactForm);
      const opened = openWhatsApp(lines.join("\n"));

      if (status) {
        status.textContent = opened
          ? "Открыли WhatsApp — осталось отправить сообщение."
          : `Не удалось открыть WhatsApp. Позвоните нам: ${CONFIG.phoneLabel}`;
      }

      if (opened) {
        contactForm.classList.remove("is-stamped");
        void contactForm.offsetWidth;
        contactForm.classList.add("is-stamped");
      }
    });
  }

  /* ---------- режим линейки ---------- */

  projects.forEach((project) => {
    const media = $(".frame-media", project);
    if (!media || $(".ruler-overlay", media)) return;
    const overlay = document.createElement("div");
    overlay.className = "ruler-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `<span>${project.dataset.dims || "размеры"}</span>`;
    media.appendChild(overlay);
  });

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target instanceof Element && target.closest("input, textarea, select, [contenteditable]")) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key !== "r" && key !== "к") return;

    document.body.classList.toggle("ruler-mode");
    toast(
      document.body.classList.contains("ruler-mode")
        ? "Режим линейки включён"
        : "Режим линейки выключен"
    );
  });

  /* ---------- год ---------- */

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
