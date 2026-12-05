# Minimalist Editorial Bento Portfolio + No-Code Content Editor

Inspired by the clean Swiss/editorial Bento grid aesthetic of `michaelpumo.com`, built as a pure static site (`HTML`, `CSS`, `Vanilla JS`) ready for **GitHub Pages** — complete with a visual **No-Code Content Editor (`editor.html`)** so you never have to touch source code to update your details.

## Included Files

- `index.html` — Your main portfolio website (Hero, Bento Overview, Live Local Clock, Testimonials Carousel, Dual-Row Tech Marquee, Projects List with Interactive Preview Card, FAQ Accordion, and Interactive Play Studio).
- `editor.html` — Visual No-Code Customizer with dropdowns, textboxes, live split-screen preview, and 1-click export.
- `site-data.js` — All portfolio content and theme defaults stored cleanly in one place.
- `styles.css` — Dark/Light palette variables, 4 accent color themes, 3 typeface modes, marquee animations, and Aussie Mode 180° flip.
- `app.js` & `editor.js` — Rendering engine, Web Audio ocean waves synthesizer, and live preview sync.

## Deploy to GitHub Pages (60 Seconds)

1. Create a new repository on GitHub (e.g., `portfolio`).
2. Upload all files from this folder (`index.html`, `editor.html`, `styles.css`, `site-data.js`, `app.js`, `editor.js`, `README.md`) to the root of the repository.
3. Go to **Settings → Pages** in your GitHub repository.
4. Under **Build and deployment → Source**, select **Deploy from a branch**, pick `main` and `/ (root)`, and click **Save**.
5. Your portfolio will be live at `https://<your-username>.github.io/portfolio/`.

## How to Edit Your Website Without Touching Code

1. Open `editor.html` (either locally in your browser or at `https://<your-username>.github.io/portfolio/editor.html`).
2. Use the **dropdowns** and **textboxes** to edit your availability status, theme palette, timezone, bio, projects, tech stack, testimonials, and FAQs while watching the **Live Preview** on the right.
3. Click **Download site-data.js** in the top bar.
4. In your GitHub repository, click **Add file → Upload files**, drop the downloaded `site-data.js` file to overwrite the old one, and commit. Your live website updates automatically for every visitor!
