const STORAGE_KEY = 'angelo_portfolio_cms_v1';

const DEFAULT_DATA = {
  settings: {
    theme: "editorial-light",
    accentColor: "#ff4d00",
    projectLayout: "editorial-rows",
    availability: "Open for OJT • January 2027"
  },
  profile: {
    name: "Angelo Ian Concepcion",
    role: "BSIT Graduating Student • Game & Systems Builder",
    location: "Tagaytay City, Cavite, PH",
    photo: "idpic.jpg",
    resume: "Resume_Concepcion.pdf",
    email: "concepcionangeloian@gmail.com",
    github: "https://github.com/gelo0739",
    formspree: "https://formspree.io/f/xwlkajww",
    heroHeadline: "Designing intuitive systems & accessible games for every generation.",
    heroBio: "Graduating BS Information Technology student combining software engineering, relational databases, and game mathematics to build practical desktop apps and wholesome, family-friendly games.",
    aboutTitle: "Game Systems, Math & Universal Play",
    aboutBody: "As a dedicated gamer and IT student, I am fascinated by the mathematical architecture behind interactive worlds—from damage scaling and healing formulas to state balancing and queue structures. My goal is to build intuitive, family-centered games that children and elders can effortlessly understand and enjoy together."
  },
  skills: {
    languages: ["C#", "Java", "Kotlin", "JavaScript", "SQL", "HTML5 & CSS3"],
    platforms: ["Android Studio", "Unity 2D", "MS SQL Server / SSMS", "WinForms", "Git & GitHub"],
    focus: ["Game Math & Balancing", "Family-Friendly UX", "Event-Driven Logic", "CRUD & FIFO Systems"]
  },
  projects: [
    {
      id: "01",
      title: "Card Matching Game",
      category: "Android Mobile Game",
      stack: "Android Studio • Java / Kotlin • Grid Arrays",
      year: "2025",
      github: "https://github.com/gelo0739",
      summary: "Native Android mobile memory game built in Android Studio using grid array state tracking, instant pair comparison logic, and move counters.",
      media: ["assets/card-game/ss1.jpg", "assets/card-game/ss2.jpg", "assets/card-game/vid1.mp4"]
    },
    {
      id: "02",
      title: "Student Registration Form",
      category: "Database & Desktop System",
      stack: "C# / Java • MS SQL Server • SSMS",
      year: "2025",
      github: "https://github.com/gelo0739",
      summary: "Event-driven desktop interface integrated with MS SQL Server featuring real-time input validation and parameterized CRUD queries.",
      media: ["assets/registration-form/ss1.jpg", "assets/registration-form/ss2.jpg"]
    },
    {
      id: "03",
      title: "Two Player Card Game",
      category: "Turn-Based Strategy Game",
      stack: "JavaScript / C# • State Machine • Game Math",
      year: "2025",
      github: "https://github.com/gelo0739",
      summary: "Local two-player turn-based card game implementing Fisher-Yates deck shuffling, value comparison rules, and automated round scoring.",
      media: ["assets/two-player-card-game/ss1.jpg", "assets/two-player-card-game/vid1.mp4"]
    },
    {
      id: "04",
      title: "Queueing System (CashierAppie)",
      category: "Operations & Queue Software",
      stack: "C# • WinForms • FIFO Data Structures",
      year: "2025",
      github: "https://github.com/gelo0739/QueueingSystem/tree/main/CashierAppie",
      summary: "First-In, First-Out (FIFO) ticket dispensing and cashier counter management system built with real-time UI event listeners.",
      media: ["assets/queueing-system/Screenshot_2025-08-16_110724.png", "assets/queueing-system/vid1.mp4"]
    },
    {
      id: "05",
      title: "Inventory Form",
      category: "Relational Data Application",
      stack: "C# • MS SQL / MySQL • CRUD",
      year: "2025",
      github: "https://github.com/gelo0739",
      summary: "Desktop stock management software executing full Create, Read, Update, and Delete database operations with input validation.",
      media: ["assets/inventory-form/ss1.png", "assets/inventory-form/ss2.png"]
    },
    {
      id: "06",
      title: "Shape Avoiding Game",
      category: "2D Arcade Game",
      stack: "C# • Unity 2D • Collision Physics",
      year: "2025",
      github: "https://github.com/gelo0739",
      summary: "2D arcade survival game exploring continuous delta-time game loops, bounding-box collision detection, and progressive speed scaling.",
      media: ["assets/shape-avoider-game/ss1.jpg", "assets/shape-avoider-game/ss2.jpg"]
    }
  ]
};

async function loadPortfolioData() {
  const localDraft = localStorage.getItem(STORAGE_KEY);
  if (localDraft) {
    try {
      return JSON.parse(localDraft);
    } catch (e) {
      console.warn('Invalid local storage data, falling back.');
    }
  }
  try {
    const res = await fetch('data.json?v=' + Date.now());
    if (res.ok) return await res.json();
  } catch (e) {
    // Fallback for local file:// protocol
  }
  return structuredClone(DEFAULT_DATA);
}

function isVideoFile(src) {
  return /\.(mp4|webm|ogg)$/i.test(src.trim());
}

/* =========================================================
   PORTFOLIO RENDERER (index.html)
========================================================= */
async function initPortfolioPage() {
  if (!document.getElementById('projects-container')) return;

  const data = await loadPortfolioData();
  const { settings, profile, skills, projects } = data;

  // Apply Theme & Accent
  document.body.className = `theme-${settings.theme || 'editorial-light'}`;
  document.documentElement.style.setProperty('--accent', settings.accentColor || '#ff4d00');

  // Populate Text & Links
  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  const setAttr = (id, attr, val) => { const el = document.getElementById(id); if (el) el.setAttribute(attr, val); };

  setText('nav-name', profile.name.toUpperCase());
  setText('nav-role', profile.role);
  setText('nav-availability', settings.availability);
  setText('hero-location', profile.location.toUpperCase());
  setText('hero-headline', profile.heroHeadline);
  setText('hero-subrole', profile.role);
  setText('hero-bio', profile.heroBio);
  setAttr('hero-photo', 'src', profile.photo);
  setAttr('hero-resume', 'href', profile.resume);
  setAttr('hero-github', 'href', profile.github);

  setText('about-title', profile.aboutTitle);
  setText('about-body', profile.aboutBody);

  setText('contact-email-link', profile.email);
  setAttr('contact-email-link', 'href', `mailto:${profile.email}`);
  setText('contact-github-link', profile.github.replace(/^https?:\/\//, '') + ' ↗');
  setAttr('contact-github-link', 'href', profile.github);

  // Live Manila Clock
  const clockEl = document.getElementById('live-clock');
  if (clockEl) {
    const updateClock = () => {
      clockEl.textContent = new Date().toLocaleTimeString('en-US', {
        timeZone: 'Asia/Manila', hour12: false
      });
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // Render Skills
  const renderPills = (id, list) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = (list || []).map(item => `<span class="skill-pill">${item}</span>`).join('');
  };
  renderPills('skills-languages', skills.languages);
  renderPills('skills-platforms', skills.platforms);
  renderPills('skills-focus', skills.focus);

  // Render Projects
  const container = document.getElementById('projects-container');
  container.className = `editorial-list ${settings.projectLayout === 'two-col-grid' ? 'two-col-grid' : ''}`;
  setText('project-count', `${String(projects.length).padStart(2, '0')} PROJECTS`);

  container.innerHTML = projects.map((proj, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const mediaList = proj.media || [];
    const slidesHtml = mediaList.map((src, i) => {
      const active = i === 0 ? 'active' : '';
      if (isVideoFile(src)) {
        return `<video src="${src}" muted loop playsinline autoplay class="media-slide ${active}"></video>`;
      }
      return `<img src="${src}" alt="${proj.title}" class="media-slide ${active}">`;
    }).join('');

    const dotsHtml = mediaList.length > 1
      ? `<div class="media-dots">${mediaList.map((_, i) => `<span class="media-dot ${i === 0 ? 'active' : ''}"></span>`).join('')}</div>`
      : '';

    return `
      <article class="project-row" data-index="${idx}" role="button" tabindex="0">
        <span class="mono-label">${num}</span>
        <h3 class="project-row-title">${proj.title}</h3>
        <div class="project-row-meta">
          <strong>${proj.category}</strong>
          <span class="mono-label">${proj.stack}</span>
        </div>
        <div class="media-preview-box">
          ${slidesHtml}
          ${dotsHtml}
        </div>
      </article>
    `;
  }).join('');

  // Automated Slideshow Interval per Project Row
  document.querySelectorAll('.project-row').forEach((row) => {
    const slides = row.querySelectorAll('.media-slide');
    const dots = row.querySelectorAll('.media-dot');
    if (slides.length > 1) {
      let current = 0;
      setInterval(() => {
        slides[current].classList.remove('active');
        if (dots[current]) dots[current].classList.remove('active');
        current = (current + 1) % slides.length;
        slides[current].classList.add('active');
        if (dots[current]) dots[current].classList.add('active');
      }, 2400);
    }

    row.addEventListener('click', () => openProjectModal(projects[Number(row.dataset.index)]));
  });

  // Lightbox Modal
  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');

  function openProjectModal(proj) {
    if (!proj || !modal) return;
    setText('modal-meta', `${proj.category} // ${proj.stack}`);
    setText('modal-title', proj.title);
    setText('modal-summary', proj.summary);
    setAttr('modal-github', 'href', proj.github);

    const gallery = document.getElementById('modal-media-gallery');
    gallery.innerHTML = (proj.media || []).map(src => {
      if (isVideoFile(src)) {
        return `<video src="${src}" controls autoplay muted playsinline></video>`;
      }
      return `<img src="${src}" alt="${proj.title}">`;
    }).join('');

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    document.getElementById('modal-media-gallery').innerHTML = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeProjectModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeProjectModal(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeProjectModal(); });

  // Formspree Contact Form
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('submit-btn');
      const feedback = document.getElementById('form-feedback');
      btn.disabled = true;
      btn.textContent = 'Sending...';

      try {
        const response = await fetch(profile.formspree, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });
        feedback.classList.remove('hidden');
        if (response.ok) {
          form.reset();
          feedback.textContent = 'Message sent! Thank you for reaching out.';
        } else {
          feedback.textContent = 'Submission failed. Please email directly.';
        }
      } catch {
        feedback.classList.remove('hidden');
        feedback.textContent = 'Network error. Please try again.';
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send Message →';
      }
    });
  }
}

/* =========================================================
   NO-CODE EDITOR LOGIC (admin.html)
========================================================= */
async function initAdminPage() {
  const editorList = document.getElementById('projects-editor-list');
  if (!editorList) return;

  let data = await loadPortfolioData();

  const showToast = (msg) => {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.style.display = 'block';
    setTimeout(() => { t.style.display = 'none'; }, 3200);
  };

  function populateFormFields() {
    document.getElementById('set-theme').value = data.settings.theme;
    document.getElementById('set-accent').value = data.settings.accentColor;
    document.getElementById('set-layout').value = data.settings.projectLayout;
    document.getElementById('set-availability').value = data.settings.availability;

    document.getElementById('prof-name').value = data.profile.name;
    document.getElementById('prof-role').value = data.profile.role;
    document.getElementById('prof-location').value = data.profile.location;
    document.getElementById('prof-photo').value = data.profile.photo;
    document.getElementById('prof-resume').value = data.profile.resume;
    document.getElementById('prof-email').value = data.profile.email;
    document.getElementById('prof-github').value = data.profile.github;
    document.getElementById('prof-formspree').value = data.profile.formspree;
    document.getElementById('prof-headline').value = data.profile.heroHeadline;
    document.getElementById('prof-bio').value = data.profile.heroBio;

    document.getElementById('about-title').value = data.profile.aboutTitle;
    document.getElementById('about-body').value = data.profile.aboutBody;

    document.getElementById('skill-languages').value = data.skills.languages.join(', ');
    document.getElementById('skill-platforms').value = data.skills.platforms.join(', ');
    document.getElementById('skill-focus').value = data.skills.focus.join(', ');

    renderProjectsEditor();
  }

  function renderProjectsEditor() {
    const categories = [
      "Android Mobile Game",
      "2D Arcade Game",
      "Turn-Based Strategy Game",
      "Database & Desktop System",
      "Operations & Queue Software",
      "Relational Data Application",
      "Web Application"
    ];

    editorList.innerHTML = data.projects.map((proj, index) => {
      const optionsHtml = categories.map(cat =>
        `<option value="${cat}" ${proj.category === cat ? 'selected' : ''}>${cat}</option>`
      ).join('');

      return `
        <div class="project-editor-box" data-idx="${index}">
          <div class="project-editor-header">
            <strong>Project #${index + 1}: ${proj.title || 'Untitled'}</strong>
            <button type="button" class="btn-danger" onclick="removeProject(${index})">Delete Project</button>
          </div>
          <div class="grid-2">
            <div class="field">
              <label>Project Title</label>
              <input type="text" class="p-title" value="${proj.title}">
            </div>
            <div class="field">
              <label>Category Dropdown</label>
              <select class="p-category">${optionsHtml}</select>
            </div>
            <div class="field">
              <label>Tech Stack</label>
              <input type="text" class="p-stack" value="${proj.stack}">
            </div>
            <div class="field">
              <label>GitHub / Demo URL</label>
              <input type="url" class="p-github" value="${proj.github}">
            </div>
          </div>
          <div class="field">
            <label>Screenshots &amp; Videos (comma-separated paths from your assets folder)</label>
            <input type="text" class="p-media" value="${(proj.media || []).join(', ')}" placeholder="assets/card-game/ss1.jpg, assets/card-game/vid1.mp4">
          </div>
          <div class="field" style="margin-bottom: 0;">
            <label>Short Summary (shown in popup)</label>
            <textarea class="p-summary" rows="2">${proj.summary}</textarea>
          </div>
        </div>
      `;
    }).join('');
  }

  window.removeProject = (index) => {
    collectFormData();
    data.projects.splice(index, 1);
    renderProjectsEditor();
    showToast('Project removed.');
  };

  function collectFormData() {
    const splitCSV = (val) => val.split(',').map(s => s.trim()).filter(Boolean);

    data.settings = {
      theme: document.getElementById('set-theme').value,
      accentColor: document.getElementById('set-accent').value,
      projectLayout: document.getElementById('set-layout').value,
      availability: document.getElementById('set-availability').value
    };

    data.profile = {
      name: document.getElementById('prof-name').value.trim(),
      role: document.getElementById('prof-role').value.trim(),
      location: document.getElementById('prof-location').value.trim(),
      photo: document.getElementById('prof-photo').value.trim(),
      resume: document.getElementById('prof-resume').value.trim(),
      email: document.getElementById('prof-email').value.trim(),
      github: document.getElementById('prof-github').value.trim(),
      formspree: document.getElementById('prof-formspree').value.trim(),
      heroHeadline: document.getElementById('prof-headline').value.trim(),
      heroBio: document.getElementById('prof-bio').value.trim(),
      aboutTitle: document.getElementById('about-title').value.trim(),
      aboutBody: document.getElementById('about-body').value.trim()
    };

    data.skills = {
      languages: splitCSV(document.getElementById('skill-languages').value),
      platforms: splitCSV(document.getElementById('skill-platforms').value),
      focus: splitCSV(document.getElementById('skill-focus').value)
    };

    const boxes = document.querySelectorAll('.project-editor-box');
    data.projects = Array.from(boxes).map((box, i) => ({
      id: String(i + 1).padStart(2, '0'),
      title: box.querySelector('.p-title').value.trim(),
      category: box.querySelector('.p-category').value,
      stack: box.querySelector('.p-stack').value.trim(),
      year: "2025",
      github: box.querySelector('.p-github').value.trim(),
      media: splitCSV(box.querySelector('.p-media').value),
      summary: box.querySelector('.p-summary').value.trim()
    }));

    return data;
  }

  document.getElementById('btn-add-project').addEventListener('click', () => {
    collectFormData();
    data.projects.push({
      id: String(data.projects.length + 1).padStart(2, '0'),
      title: "New Game / System Project",
      category: "Android Mobile Game",
      stack: "Unity / C#",
      year: "2026",
      github: data.profile.github,
      media: ["assets/card-game/ss1.jpg"],
      summary: "Describe your new project here."
    });
    renderProjectsEditor();
    showToast('New project card added at the bottom.');
  });

  document.getElementById('btn-save-preview').addEventListener('click', () => {
    const updated = collectFormData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    showToast('Saved locally! Open or refresh index.html to see your updates.');
  });

  document.getElementById('btn-download-json').addEventListener('click', () => {
    const updated = collectFormData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    const blob = new Blob([JSON.stringify(updated, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded data.json! Replace data.json in your GitHub folder to publish.');
  });

  document.getElementById('btn-reset-default').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    data = structuredClone(DEFAULT_DATA);
    populateFormFields();
    showToast('Reset to original defaults.');
  });

  // Optional Direct GitHub API Publisher
  const savedToken = localStorage.getItem('gh_cms_token');
  if (savedToken) document.getElementById('gh-token').value = savedToken;

  document.getElementById('btn-push-github').addEventListener('click', async () => {
    const owner = document.getElementById('gh-owner').value.trim();
    const repo = document.getElementById('gh-repo').value.trim();
    const token = document.getElementById('gh-token').value.trim();

    if (!token) {
      showToast('Please paste your GitHub Personal Access Token first.');
      return;
    }

    localStorage.setItem('gh_cms_token', token);
    const updated = collectFormData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/data.json`;
    showToast('Publishing directly to GitHub...');

    try {
      let sha = undefined;
      const getRes = await fetch(apiUrl, {
        headers: { 'Authorization': `token ${token}`, 'Accept': 'application/vnd.github.v3+json' }
      });
      if (getRes.ok) {
        const existing = await getRes.json();
        sha = existing.sha;
      }

      const contentEncoded = btoa(unescape(encodeURIComponent(JSON.stringify(updated, null, 2))));
      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: 'Update portfolio content via visual editor',
          content: contentEncoded,
          sha: sha
        })
      });

      if (putRes.ok) {
        showToast('Published live to GitHub! Changes will appear on your site in ~60 seconds.');
      } else {
        showToast('GitHub rejected the token or repo path. Use Download data.json instead.');
      }
    } catch {
      showToast('Network error connecting to GitHub API.');
    }
  });

  populateFormFields();
}

document.addEventListener('DOMContentLoaded', () => {
  initPortfolioPage();
  initAdminPage();
});