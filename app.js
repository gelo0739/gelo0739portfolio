(function () {
  const STORAGE_KEY = "portfolio_cms_data_v1";

  function deepMerge(base, override) {
    if (!override || typeof override !== "object") return structuredClone(base);
    const out = Array.isArray(base) ? [...base] : { ...base };
    for (const key of Object.keys(override)) {
      if (
        override[key] &&
        typeof override[key] === "object" &&
        !Array.isArray(override[key]) &&
        base[key] &&
        typeof base[key] === "object" &&
        !Array.isArray(base[key])
      ) {
        out[key] = deepMerge(base[key], override[key]);
      } else {
        out[key] = override[key];
      }
    }
    return out;
  }

  function loadSiteData() {
    const base = window.DEFAULT_SITE_DATA || {};
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return deepMerge(base, JSON.parse(saved));
      }
    } catch (e) {
      console.warn("Could not read saved local data:", e);
    }
    return structuredClone(base);
  }

  let data = loadSiteData();
  let testimonialIdx = 0;
  let audioCtx = null;
  let oceanNode = null;
  let isOceanPlaying = false;

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $("toast-banner");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function applyThemeSettings(settings) {
    const html = document.documentElement;
    html.setAttribute("data-palette", settings.defaultPalette || "dark");
    html.setAttribute("data-accent", settings.defaultAccent || "accent");
    html.setAttribute("data-typeface", settings.defaultTypeface || "sans");

    const paletteBtn = $("toggle-palette-btn");
    if (paletteBtn) {
      paletteBtn.textContent =
        settings.defaultPalette === "light" ? "Switch to Dark Mode" : "Switch to Light Mode";
    }

    document.querySelectorAll("[data-typeface-btn]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.typefaceBtn === settings.defaultTypeface);
    });
    const tfDesc = $("typeface-desc");
    if (tfDesc) {
      const map = {
        sans: "Currently viewing Neo-Grotesque typeface. Maybe switch things up?",
        serif: "Currently viewing Instrument Serif typeface. Classic editorial feel.",
        mono: "Currently viewing JetBrains Mono typeface. Precision code aesthetic."
      };
      tfDesc.textContent = map[settings.defaultTypeface] || map.sans;
    }

    document.querySelectorAll("[data-accent-btn]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.accentBtn === settings.defaultAccent);
    });

    const floatPill = $("floating-editor-pill");
    if (floatPill) {
      floatPill.classList.toggle("hidden", settings.showFloatingEditorBtn === "no");
    }
  }

  function renderProfileAndOverview() {
    const { profile, overview, settings, footer } = data;
    document.title = `${profile.brandName} — ${profile.roleTitle}`;

    $("nav-brand-name").textContent = profile.brandName;
    $("hero-status-text").textContent = settings.availabilityStatus;
    $("status-badge").setAttribute("data-state", settings.availabilityState || "open");
    $("hero-headline").textContent = profile.heroHeadline;
    $("hero-subheadline").textContent = profile.heroSubheadline;
    $("hero-primary-cta-text").textContent = profile.primaryCtaText;
    $("hero-primary-cta").setAttribute("href", profile.primaryCtaLink || "#overview");

    $("hero-github-link").setAttribute("href", profile.githubUrl || "#");
    $("hero-linkedin-link").setAttribute("href", profile.linkedinUrl || "#");
    $("hero-resume-text").textContent = profile.resumeText || "Download my resume (PDF)";
    $("hero-resume-link").setAttribute("href", profile.resumeUrl || "#contact");

    $("overview-heading").textContent = overview.heading;
    $("overview-subheadline").textContent = overview.subheadline;
    $("overview-cta-prompt").textContent = overview.ctaPrompt;
    $("overview-cta-btn").textContent = overview.ctaButtonText;

    $("webdev-title").textContent = overview.webDevTitle;
    $("webdev-description").textContent = overview.webDevDescription;
    $("webdesign-title").textContent = overview.webDesignTitle;
    $("webdesign-description").textContent = overview.webDesignDescription;
    $("strategy-title").textContent = overview.strategyTitle;
    $("strategy-p1").textContent = overview.strategyParagraph1;
    $("strategy-p2").textContent = overview.strategyParagraph2;

    $("identity-full-name").textContent = profile.fullName;
    $("identity-location").textContent = profile.location;
    const avatarEl = $("identity-avatar");
    if (profile.avatarImageUrl && profile.avatarImageUrl.trim()) {
      avatarEl.innerHTML = `<img src="${profile.avatarImageUrl}" alt="${profile.fullName}" />`;
    } else {
      avatarEl.textContent = profile.avatarText || profile.brandName.slice(0, 2).toUpperCase();
    }

    $("footer-headline").textContent = footer.headline;
    const emailEl = $("footer-email-link");
    emailEl.textContent = profile.email;
    emailEl.setAttribute("href", `mailto:${profile.email}`);
    $("footer-copyright").textContent = footer.copyright;
    $("footer-subnote").textContent = footer.subNote;
  }

  function startLiveClock() {
    const tz = data.settings.timezone || "Asia/Manila";
    $("clock-timezone-label").textContent = tz;

    function tick() {
      const now = new Date();
      try {
        const dateStr = new Intl.DateTimeFormat("en-GB", {
          timeZone: tz,
          weekday: "long",
          day: "numeric",
          month: "long"
        }).format(now);
        const timeStr = new Intl.DateTimeFormat("en-GB", {
          timeZone: tz,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        }).format(now);
        $("live-date").textContent = dateStr;
        $("live-time").textContent = timeStr;
      } catch {
        $("live-date").textContent = now.toDateString();
        $("live-time").textContent = now.toTimeString().slice(0, 8);
      }
    }
    tick();
    clearInterval(window._portfolioClockInterval);
    window._portfolioClockInterval = setInterval(tick, 1000);
  }

  function renderMarquees() {
    const row1Items = data.techStack.filter((t) => String(t.row) !== "2");
    const row2Items = data.techStack.filter((t) => String(t.row) === "2");

    function buildTechHTML(list) {
      const items = list.length ? list : [{ name: "TypeScript", tag: "TS" }];
      const doubled = [...items, ...items];
      return doubled
        .map(
          (item) =>
            `<span class="tech-pill"><span class="tech-badge-icon">${item.tag || "✦"}</span>${item.name}</span>`
        )
        .join("");
    }

    $("tech-marquee-row-1").innerHTML = buildTechHTML(row1Items);
    $("tech-marquee-row-2").innerHTML = buildTechHTML(row2Items.length ? row2Items : row1Items);

    const collabs = data.overview.collaborators || [];
    const doubledCollabs = [...collabs, ...collabs];
    $("collaborator-marquee").innerHTML = doubledCollabs
      .map((name) => `<span class="collab-pill">${name}</span>`)
      .join("");
  }

  function renderTestimonials() {
    const list = data.testimonials || [];
    if (!list.length) return;
    if (testimonialIdx >= list.length) testimonialIdx = 0;
    const item = list[testimonialIdx];

    $("testimonial-quote").textContent = `"${item.quote}"`;
    $("testimonial-author").textContent = item.author;
    $("testimonial-role").textContent = item.role;

    const dotsContainer = $("testimonial-dots");
    dotsContainer.innerHTML = list
      .map(
        (_, i) =>
          `<button type="button" class="t-dot ${i === testimonialIdx ? "active" : ""}" data-slide="${i}" aria-label="Go to testimonial ${i + 1}"></button>`
      )
      .join("");

    dotsContainer.querySelectorAll(".t-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        testimonialIdx = Number(dot.dataset.slide);
        renderTestimonials();
      });
    });
  }

  function updateProjectPreview(project) {
    if (!project) return;
    const mockup = $("preview-mockup");
    mockup.setAttribute("data-theme", project.theme || "emerald");
    $("preview-url").textContent = (project.url || "https://portfolio.dev").replace(/^https?:\/\//, "");
    $("preview-stack-pill").textContent = project.stack || "Web Engineering";
    $("preview-art-title").textContent = project.title;
    $("preview-art-desc").textContent = project.description;

    const img = $("preview-image");
    if (project.imageUrl && project.imageUrl.trim()) {
      img.src = project.imageUrl;
      img.alt = project.title;
      img.hidden = false;
    } else {
      img.hidden = true;
    }
  }

  function renderProjects() {
    const list = data.projects || [];
    const container = $("projects-list");
    container.innerHTML = list
      .map((proj, idx) => {
        const num = String(idx + 1).padStart(2, "0");
        return `
          <article class="project-item ${idx === 0 ? "active" : ""}" data-proj-idx="${idx}">
            <div class="project-item-top">
              <div class="project-title-group">
                <span class="project-index">${num}</span>
                <h3 class="project-title">${proj.title}</h3>
              </div>
              <a href="${proj.url || "#"}" target="_blank" rel="noopener noreferrer" class="project-open-link">
                Open project ↗
              </a>
            </div>
            <p class="project-desc">${proj.description}</p>
            <div class="project-stack-line">${proj.stack || ""}</div>
          </article>
        `;
      })
      .join("");

    if (list[0]) updateProjectPreview(list[0]);

    container.querySelectorAll(".project-item").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        container.querySelectorAll(".project-item").forEach((node) => node.classList.remove("active"));
        el.classList.add("active");
        const proj = list[Number(el.dataset.projIdx)];
        updateProjectPreview(proj);
      });
    });
  }

  function renderFaqs() {
    const list = data.faqs || [];
    const container = $("faq-list");
    container.innerHTML = list
      .map(
        (faq, idx) => `
        <div class="faq-item ${idx === 0 ? "open" : ""}">
          <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? "true" : "false"}">
            <span class="faq-q-left">
              <span class="faq-num">${faq.number || String(idx + 1).padStart(2, "0")}</span>
              <span class="faq-q-text">${faq.question}</span>
            </span>
            <span class="faq-plus">+</span>
          </button>
          <div class="faq-answer">${faq.answer}</div>
        </div>
      `
      )
      .join("");

    container.querySelectorAll(".faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const parent = btn.closest(".faq-item");
        const isOpen = parent.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }

  function toggleOceanVibes() {
    const btn = $("toggle-vibes-btn");
    const label = $("vibes-btn-label");

    if (isOceanPlaying) {
      if (audioCtx) {
        audioCtx.close();
        audioCtx = null;
      }
      isOceanPlaying = false;
      btn.setAttribute("aria-pressed", "false");
      label.textContent = "Play Ocean Vibes";
      showToast("Ocean vibes paused");
      return;
    }

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
      const bufferSize = 2 * audioCtx.sampleRate;
      const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.04;
        b6 = white * 0.115926;
      }

      const whiteNoise = audioCtx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;

      const lfo = audioCtx.createOscillator();
      lfo.frequency.value = 0.12;
      const lfoGain = audioCtx.createGain();
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.35;

      whiteNoise.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      whiteNoise.start(0);
      lfo.start(0);
      oceanNode = whiteNoise;
      isOceanPlaying = true;
      btn.setAttribute("aria-pressed", "true");
      label.textContent = "Pause Ocean Vibes";
      showToast("Playing ocean waves 🏝️");
    } catch {
      showToast("Audio blocked by browser until clicked");
    }
  }

  function bindInteractiveEvents() {
    $("prev-testimonial").addEventListener("click", () => {
      const len = data.testimonials.length;
      if (!len) return;
      testimonialIdx = (testimonialIdx - 1 + len) % len;
      renderTestimonials();
    });

    $("next-testimonial").addEventListener("click", () => {
      const len = data.testimonials.length;
      if (!len) return;
      testimonialIdx = (testimonialIdx + 1) % len;
      renderTestimonials();
    });

    document.querySelectorAll("[data-typeface-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        data.settings.defaultTypeface = btn.dataset.typefaceBtn;
        applyThemeSettings(data.settings);
      });
    });

    document.querySelectorAll("[data-accent-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        data.settings.defaultAccent = btn.dataset.accentBtn;
        applyThemeSettings(data.settings);
      });
    });

    $("toggle-palette-btn").addEventListener("click", () => {
      data.settings.defaultPalette =
        data.settings.defaultPalette === "dark" ? "light" : "dark";
      applyThemeSettings(data.settings);
    });

    $("toggle-vibes-btn").addEventListener("click", toggleOceanVibes);

    $("toggle-aussie-btn").addEventListener("click", () => {
      const flipped = document.body.classList.toggle("aussie-mode");
      $("toggle-aussie-btn").setAttribute("aria-pressed", String(flipped));
      $("aussie-btn-label").textContent = flipped ? "Back to Normal" : "Flip Upside Down";
    });

    $("copy-email-btn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(data.profile.email);
        showToast(`Copied ${data.profile.email}`);
      } catch {
        showToast(data.profile.email);
      }
    });

    // Listen for live updates from editor.html in another tab or parent iframe
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) {
        data = loadSiteData();
        renderAll();
      }
    });

    window.addEventListener("message", (event) => {
      if (event.data && event.data.type === "PORTFOLIO_PREVIEW_UPDATE") {
        data = deepMerge(window.DEFAULT_SITE_DATA || {}, event.data.payload);
        renderAll();
      }
    });
  }

  function renderAll() {
    applyThemeSettings(data.settings);
    renderProfileAndOverview();
    startLiveClock();
    renderMarquees();
    renderTestimonials();
    renderProjects();
    renderFaqs();
  }

  renderAll();
  bindInteractiveEvents();
})();
