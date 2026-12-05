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

  let state = (() => {
    const base = window.DEFAULT_SITE_DATA || {};
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return deepMerge(base, JSON.parse(saved));
    } catch {}
    return structuredClone(base);
  })();

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $("editor-toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function syncPreview() {
    const frame = $("live-preview-frame");
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage(
        { type: "PORTFOLIO_PREVIEW_UPDATE", payload: state },
        "*"
      );
    }
  }

  function bindScalarInput(elId, getVal, setVal) {
    const el = $(elId);
    if (!el) return;
    el.value = getVal() ?? "";
    const handler = () => {
      setVal(el.value);
      syncPreview();
    };
    el.addEventListener("input", handler);
    el.addEventListener("change", handler);
  }

  function populateStaticFields() {
    // Theme & Dropdowns
    bindScalarInput("set-availabilityState", () => state.settings.availabilityState, (v) => (state.settings.availabilityState = v));
    bindScalarInput("set-availabilityStatus", () => state.settings.availabilityStatus, (v) => (state.settings.availabilityStatus = v));
    bindScalarInput("set-defaultPalette", () => state.settings.defaultPalette, (v) => (state.settings.defaultPalette = v));
    bindScalarInput("set-defaultAccent", () => state.settings.defaultAccent, (v) => (state.settings.defaultAccent = v));
    bindScalarInput("set-defaultTypeface", () => state.settings.defaultTypeface, (v) => (state.settings.defaultTypeface = v));
    bindScalarInput("set-timezone", () => state.settings.timezone, (v) => (state.settings.timezone = v));
    bindScalarInput("set-showFloatingEditorBtn", () => state.settings.showFloatingEditorBtn, (v) => (state.settings.showFloatingEditorBtn = v));

    // Profile & Hero
    bindScalarInput("prof-brandName", () => state.profile.brandName, (v) => (state.profile.brandName = v));
    bindScalarInput("prof-fullName", () => state.profile.fullName, (v) => (state.profile.fullName = v));
    bindScalarInput("prof-roleTitle", () => state.profile.roleTitle, (v) => (state.profile.roleTitle = v));
    bindScalarInput("prof-location", () => state.profile.location, (v) => (state.profile.location = v));
    bindScalarInput("prof-email", () => state.profile.email, (v) => (state.profile.email = v));
    bindScalarInput("prof-avatarText", () => state.profile.avatarText, (v) => (state.profile.avatarText = v));
    bindScalarInput("prof-avatarImageUrl", () => state.profile.avatarImageUrl, (v) => (state.profile.avatarImageUrl = v));
    bindScalarInput("prof-heroHeadline", () => state.profile.heroHeadline, (v) => (state.profile.heroHeadline = v));
    bindScalarInput("prof-heroSubheadline", () => state.profile.heroSubheadline, (v) => (state.profile.heroSubheadline = v));
    bindScalarInput("prof-primaryCtaText", () => state.profile.primaryCtaText, (v) => (state.profile.primaryCtaText = v));
    bindScalarInput("prof-resumeText", () => state.profile.resumeText, (v) => (state.profile.resumeText = v));
    bindScalarInput("prof-githubUrl", () => state.profile.githubUrl, (v) => (state.profile.githubUrl = v));
    bindScalarInput("prof-linkedinUrl", () => state.profile.linkedinUrl, (v) => (state.profile.linkedinUrl = v));
    bindScalarInput("prof-resumeUrl", () => state.profile.resumeUrl, (v) => (state.profile.resumeUrl = v));

    // Overview
    bindScalarInput("ov-subheadline", () => state.overview.subheadline, (v) => (state.overview.subheadline = v));
    bindScalarInput("ov-ctaPrompt", () => state.overview.ctaPrompt, (v) => (state.overview.ctaPrompt = v));
    bindScalarInput("ov-webDevDescription", () => state.overview.webDevDescription, (v) => (state.overview.webDevDescription = v));
    bindScalarInput("ov-webDesignDescription", () => state.overview.webDesignDescription, (v) => (state.overview.webDesignDescription = v));
    bindScalarInput(
      "ov-collaborators",
      () => (state.overview.collaborators || []).join(", "),
      (v) => {
        state.overview.collaborators = v
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    );
    bindScalarInput("ov-strategyParagraph1", () => state.overview.strategyParagraph1, (v) => (state.overview.strategyParagraph1 = v));
    bindScalarInput("ov-strategyParagraph2", () => state.overview.strategyParagraph2, (v) => (state.overview.strategyParagraph2 = v));

    // Footer
    bindScalarInput("foot-headline", () => state.footer.headline, (v) => (state.footer.headline = v));
    bindScalarInput("foot-copyright", () => state.footer.copyright, (v) => (state.footer.copyright = v));
    bindScalarInput("foot-subNote", () => state.footer.subNote, (v) => (state.footer.subNote = v));
  }

  function renderTechRepeater() {
    const container = $("tech-repeater");
    container.innerHTML = "";
    state.techStack.forEach((item, idx) => {
      const div = document.createElement("div");
      div.className = "repeater-item";
      div.innerHTML = `
        <div class="repeater-head">
          <span>Skill #${idx + 1}</span>
          <button type="button" class="mini-btn remove">Remove</button>
        </div>
        <div class="field-grid-2">
          <label class="field">Technology Name
            <input type="text" data-k="name" value="${item.name || ""}" />
          </label>
          <label class="field">Marquee Row
            <select data-k="row">
              <option value="1" ${String(item.row) !== "2" ? "selected" : ""}>Row 1 (Top)</option>
              <option value="2" ${String(item.row) === "2" ? "selected" : ""}>Row 2 (Bottom)</option>
            </select>
          </label>
        </div>
        <label class="field">Short Badge Code (2–3 chars)
          <input type="text" data-k="tag" maxlength="4" value="${item.tag || ""}" />
        </label>
      `;
      div.querySelector(".remove").addEventListener("click", () => {
        state.techStack.splice(idx, 1);
        renderTechRepeater();
        syncPreview();
      });
      div.querySelectorAll("[data-k]").forEach((inp) => {
        inp.addEventListener("input", () => {
          state.techStack[idx][inp.dataset.k] = inp.value;
          syncPreview();
        });
      });
      container.appendChild(div);
    });
  }

  function renderProjectsRepeater() {
    const container = $("projects-repeater");
    container.innerHTML = "";
    state.projects.forEach((proj, idx) => {
      const div = document.createElement("div");
      div.className = "repeater-item";
      div.innerHTML = `
        <div class="repeater-head">
          <span>Project #${idx + 1}</span>
          <button type="button" class="mini-btn remove">Remove</button>
        </div>
        <div class="field-grid-2">
          <label class="field">Project Title
            <input type="text" data-k="title" value="${proj.title || ""}" />
          </label>
          <label class="field">Preview Card Theme
            <select data-k="theme">
              <option value="emerald" ${proj.theme === "emerald" ? "selected" : ""}>Emerald Glow</option>
              <option value="indigo" ${proj.theme === "indigo" ? "selected" : ""}>Indigo Glow</option>
              <option value="amber" ${proj.theme === "amber" ? "selected" : ""}>Amber Glow</option>
              <option value="rose" ${proj.theme === "rose" ? "selected" : ""}>Rose Glow</option>
              <option value="cyan" ${proj.theme === "cyan" ? "selected" : ""}>Cyan Glow</option>
            </select>
          </label>
        </div>
        <label class="field">Description
          <textarea data-k="description">${proj.description || ""}</textarea>
        </label>
        <div class="field-grid-2">
          <label class="field">Tech Stack Tags
            <input type="text" data-k="stack" value="${proj.stack || ""}" />
          </label>
          <label class="field">Live Project / GitHub URL
            <input type="url" data-k="url" value="${proj.url || ""}" />
          </label>
        </div>
        <label class="field">Screenshot Image URL (Optional)
          <input type="url" data-k="imageUrl" placeholder="https://..." value="${proj.imageUrl || ""}" />
        </label>
      `;
      div.querySelector(".remove").addEventListener("click", () => {
        state.projects.splice(idx, 1);
        renderProjectsRepeater();
        syncPreview();
      });
      div.querySelectorAll("[data-k]").forEach((inp) => {
        const update = () => {
          state.projects[idx][inp.dataset.k] = inp.value;
          syncPreview();
        };
        inp.addEventListener("input", update);
        inp.addEventListener("change", update);
      });
      container.appendChild(div);
    });
  }

  function renderTestimonialsRepeater() {
    const container = $("testimonials-repeater");
    container.innerHTML = "";
    state.testimonials.forEach((item, idx) => {
      const div = document.createElement("div");
      div.className = "repeater-item";
      div.innerHTML = `
        <div class="repeater-head">
          <span>Quote #${idx + 1}</span>
          <button type="button" class="mini-btn remove">Remove</button>
        </div>
        <label class="field">Testimonial Quote
          <textarea data-k="quote">${item.quote || ""}</textarea>
        </label>
        <div class="field-grid-2">
          <label class="field">Person Name
            <input type="text" data-k="author" value="${item.author || ""}" />
          </label>
          <label class="field">Role & Organization
            <input type="text" data-k="role" value="${item.role || ""}" />
          </label>
        </div>
      `;
      div.querySelector(".remove").addEventListener("click", () => {
        state.testimonials.splice(idx, 1);
        renderTestimonialsRepeater();
        syncPreview();
      });
      div.querySelectorAll("[data-k]").forEach((inp) => {
        inp.addEventListener("input", () => {
          state.testimonials[idx][inp.dataset.k] = inp.value;
          syncPreview();
        });
      });
      container.appendChild(div);
    });
  }

  function renderFaqsRepeater() {
    const container = $("faqs-repeater");
    container.innerHTML = "";
    state.faqs.forEach((faq, idx) => {
      const div = document.createElement("div");
      div.className = "repeater-item";
      div.innerHTML = `
        <div class="repeater-head">
          <span>FAQ #${idx + 1}</span>
          <button type="button" class="mini-btn remove">Remove</button>
        </div>
        <label class="field">Question
          <input type="text" data-k="question" value="${faq.question || ""}" />
        </label>
        <label class="field">Answer
          <textarea data-k="answer">${faq.answer || ""}</textarea>
        </label>
      `;
      div.querySelector(".remove").addEventListener("click", () => {
        state.faqs.splice(idx, 1);
        state.faqs.forEach((f, i) => (f.number = String(i + 1).padStart(2, "0")));
        renderFaqsRepeater();
        syncPreview();
      });
      div.querySelectorAll("[data-k]").forEach((inp) => {
        inp.addEventListener("input", () => {
          state.faqs[idx][inp.dataset.k] = inp.value;
          syncPreview();
        });
      });
      container.appendChild(div);
    });
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function initTabs() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        $(btn.dataset.tab).classList.add("active");
      });
    });
  }

  function bindToolbarAndRepeaters() {
    $("add-tech-btn").addEventListener("click", () => {
      state.techStack.push({ name: "New Tool", row: "1", tag: "NEW" });
      renderTechRepeater();
      syncPreview();
    });

    $("add-project-btn").addEventListener("click", () => {
      state.projects.push({
        title: "New Project",
        description: "Describe what you built and the impact it created.",
        stack: "TypeScript, Tailwind, React",
        url: "https://github.com/gelo0739",
        imageUrl: "",
        theme: "emerald"
      });
      renderProjectsRepeater();
      syncPreview();
    });

    $("add-testimonial-btn").addEventListener("click", () => {
      state.testimonials.push({
        quote: "Great attention to detail and smooth communication from start to finish.",
        author: "Client Name",
        role: "Role at Company"
      });
      renderTestimonialsRepeater();
      syncPreview();
    });

    $("add-faq-btn").addEventListener("click", () => {
      const nextNum = String(state.faqs.length + 1).padStart(2, "0");
      state.faqs.push({
        number: nextNum,
        question: "New question?",
        answer: "Write a clear, helpful answer here."
      });
      renderFaqsRepeater();
      syncPreview();
    });

    $("save-local-btn").addEventListener("click", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      syncPreview();
      showToast("Saved in browser! Refreshing index.html will show your changes.");
    });

    $("download-js-btn").addEventListener("click", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const jsContent =
        "// Generated via editor.html — replace site-data.js in your GitHub repository\n" +
        "window.DEFAULT_SITE_DATA = " +
        JSON.stringify(state, null, 2) +
        ";\n";
      downloadFile("site-data.js", jsContent, "application/javascript");
      showToast("Downloaded site-data.js! Upload it to your GitHub repo.");
    });

    $("export-json-btn").addEventListener("click", () => {
      downloadFile("portfolio-backup.json", JSON.stringify(state, null, 2), "application/json");
      showToast("Exported portfolio-backup.json");
    });

    $("import-json-input").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = deepMerge(window.DEFAULT_SITE_DATA || {}, parsed);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          initAllFields();
          syncPreview();
          showToast("Imported backup successfully!");
        } catch {
          showToast("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    });

    $("reset-defaults-btn").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = structuredClone(window.DEFAULT_SITE_DATA || {});
      initAllFields();
      syncPreview();
      showToast("Reset to default template values");
    });

    $("live-preview-frame").addEventListener("load", syncPreview);
  }

  function initAllFields() {
    populateStaticFields();
    renderTechRepeater();
    renderProjectsRepeater();
    renderTestimonialsRepeater();
    renderFaqsRepeater();
  }

  initTabs();
  initAllFields();
  bindToolbarAndRepeaters();
})();
