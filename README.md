# CHETANA.exe — Digital Identity / AI Explorer

> **THINK. EXPLORE. EVOLVE.**

A futuristic, dark-editorial personal AI-tech portfolio website crafted for **Chetana Tisage** using semantic HTML5, modern CSS3, and pure Vanilla JavaScript — with zero frameworks, zero external API keys, and zero backend dependencies.

---

## Project Structure

```text
chetana-exe/
├── index.html             # Semantic HTML5 page architecture
├── style.css              # Design tokens, dark editorial layout, 3D orb & responsive styles
├── script.js              # Neural particle field, 3D orb physics, interactions & accessibility
├── assets/
│   ├── favicon.svg        # Geometric orbital emblem favicon
│   └── neural-crest.svg   # Constellation diagram featured in the About dossier
└── README.md              # Documentation, local preview & GitHub Pages guide
```

---

## Key Features

- **Interactive 3D-Inspired Neural Orb**: Rotating orbital rings, luminous core, 3D Fibonacci-lattice particle sphere (`<canvas>`), and pointer-driven tilt physics.
- **Editorial Dark Interface**: Deep void (`#090711`) and elevated obsidian (`#100D1B`) surfaces paired with electric purple (`#A66BFF`), neon violet (`#8D4DE8`), and lavender (`#D5B5FF`) accents.
- **AI Universe Division Inspector**: Interactive 10-division research laboratory showcasing domains from Artificial Intelligence and Generative AI to AI Agents and Intelligent Systems.
- **Technology & Exploration Dashboard**: Category-filtered matrix (`Programming`, `AI & Intelligent Tools`, `Development Tools`, `Design`) without artificial skill bars.
- **The Intelligence Toolbox**: Curated six-category overview of AI assistants, development tools, automation, design, learning platforms, and app builders.
- **Cinematic Philosophy & Static Contact Composer**: Oversized kinetic manifesto, copy-to-clipboard channels, and a client-side Signal Composer that prepares `mailto:` transmissions or copies formatted messages.
- **Accessible & Motion-Respectful**: Semantic landmarks, keyboard navigation, mobile drawer focus management, and full `prefers-reduced-motion` support.

---

## Personalizing Your Contact Links

Before publishing, update the placeholder contact details in `index.html`:

1. Replace `chetana.tisage@example.com` (in the Direct Channel display, `data-copy` attribute, and `mailto:` link) with your preferred email address.
2. Update the `href` URLs on the **GitHub** and **LinkedIn** pills in the `#contact` section to point to your profiles.

---

## Running Locally

Because the site uses pure HTML, CSS, and JavaScript, you can preview it immediately using any static file server:

### Option 1 — Python (built-in on most systems)

```bash
cd chetana-exe
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

### Option 2 — VS Code Live Server

1. Open the `chetana-exe` folder in **VS Code**.
2. Install or enable the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

---

## Publishing on GitHub Pages

1. Create a new repository on GitHub (for example, `chetana-portfolio` or `<username>.github.io`).
2. Initialize Git inside `chetana-exe`, commit the files, and push to GitHub:

   ```bash
   cd chetana-exe
   git init
   git add .
   git commit -m "Initial launch of CHETANA.exe"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. On GitHub, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait 1–2 minutes for GitHub Actions to publish the site. Your live URL will appear at the top of the **Pages** settings page.
