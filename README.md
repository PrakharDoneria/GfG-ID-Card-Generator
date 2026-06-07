# ⬡ DevCard Pro — GfG Developer ID Card Generator

**DevCard Pro** is a modern, responsive, full-stack Flask application that allows developers to display their GeeksforGeeks accomplishments in a stunning, interactive, and exportable digital ID Card.

The platform queries the GeeksforGeeks (GfG) API to aggregate coding stats (such as problem counts by difficulty, current active streaks, and profile details) and renders them in a premium, hardware-style 3D developer credential card.

---

## 🚀 Key Features

- **Live Profile Sync**: Instant retrieval of user profile picture, title, submissions count, streak, and difficulty stats directly from GeeksforGeeks handles.
- **Rule-Engine AI Filler**: Pure Python NLP rule-engine that analyzes user statistics, bios, and prompt keywords to suggest personalized headlines, bios, custom tags, colors, and layout recommendations.
- **Interactive 3D Tilt**: Hardware-accelerated perspective styling on hover or touch with spring-dampened mouse alignment and a dynamic holographic shine effect.
- **Drag-and-Drop Font Uploads**: Supports custom font uploads (`.ttf`, `.otf`, `.woff`, `.woff2`) which are saved, registered in the DOM head via `@font-face` styles, and added to the typography selector list.
- **Multi-Format Exports**:
  - **High-Res PNG**: Renders the card via `html2canvas` at `3x` resolution with solid dark background stabilization.
  - **Standalone HTML**: Downloads a fully self-contained page containing the card markup and inline CSS stylesheets.
  - **SVG Badge**: Copies a lightweight, vectorized copy of the profile details directly to the clipboard.
- **Fully Responsive**: Highly-optimized breakpoint styles supporting desktop monitors down to small mobile screens (260px).

---

## 🛠 Tech Stack

- **Backend**: Python 3.14, Flask, Requests
- **Frontend**: HTML5, Vanilla JavaScript, CSS3
- **External CDN dependencies**: FontAwesome 6.5.1, html2canvas 1.4.1, qrcode.js 1.0.0

---

## 📁 Repository Structure

```text
├── app.py                     # Main Flask web server & GfG proxy/AI endpoints
├── requirements.txt           # Python package dependencies
├── .gitignore                 # Version control exclusions
├── templates/
│   ├── base.html              # Core HTML structure, imports libraries
│   ├── index.html             # Shell structure linking navbar, sidebar & preview
│   └── partials/
│       ├── navbar.html        # App header & mobile toggle button
│       ├── sidebar.html       # Sidebar accordion wrapper
│       ├── preview.html       # Interactive 3D scene & zoom/toolbar actions
│       ├── card.html          # HTML structure of the GfG Developer credential
│       ├── footer.html        # App footer
│       └── controls/
│           ├── handle.html    # Step 1: User query form
│           ├── theme.html     # Step 2: Theme selection, accent pickers, & ribbon text
│           ├── appearance.html# Step 3: Radius, glass, glow sliders, & font upload zone
│           ├── content.html   # Step 4: Text overrides & section toggles
│           ├── ai.html        # Step 5: Persona customization prompt & role settings
│           └── export.html    # Step 6: PNG/HTML download triggers & SVG copy actions
└── static/
    ├── css/
    │   ├── base.css           # Design tokens, reset rules, global constants
    │   ├── layout.css         # Flex grid, navbar, and sidebar scroll heights
    │   ├── components.css     # Form styling, accordions, buttons, range sliders
    │   ├── card.css           # DevCard, holographic shine, themes, and layouts
    │   ├── animations.css     # Conic borders, count-up numbers, shimmer animations
    │   ├── fonts.css          # Injected user @font-face templates
    │   └── responsive.css     # Media queries down to small mobile viewports
    ├── js/
    │   ├── api.js             # GfG endpoint interfaces & helper functions
    │   ├── card.js            # DOM bindings, progress rings, and tag creation
    │   ├── tilt.js            # Perspective calculations & holographic shine tracker
    │   ├── customization.js   # Range listeners, QR code renderer, and shape toggles
    │   ├── fonts.js           # Drag-and-drop zone upload, list fetch, and CSS injector
    │   ├── ai.js              # Prompt generator & AI auto-filler panel
    │   ├── export.js          # PNG, HTML, SVG, and clipboard export utilities
    │   └── app.js             # Core page load handler & mobile menu bindings
    └── images/
        ├── gfg-logo.svg       # Brand wordmark asset
        └── default-avatar.svg # Placeholder profile picture
```

---

## 💻 Local Setup & Run

### Prerequisites

Ensure you have Python 3.x installed.

### 1. Install Dependencies

Clone this repository, navigate to the folder, and run:

```bash
pip install -r requirements.txt
```

### 2. Start the Application

Start the Flask local development server:

```bash
python app.py
```

### 3. Open in Browser

Visit [http://127.0.0.1:5000/](http://127.0.0.1:5000/) in your web browser.
