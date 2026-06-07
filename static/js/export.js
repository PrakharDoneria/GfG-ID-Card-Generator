/**
 * export.js — PNG, SVG, HTML card export handlers
 * DevCard Pro — GeeksforGeeks Developer ID Generator
 */

const Exporter = (() => {

    /**
     * Inline computed styles for an element and all of its descendants
     * to resolve CSS variables and calc() for html2canvas.
     * @param {HTMLElement} root
     */
    function inlineComputedStyles(root) {
        const elements = [root, ...root.querySelectorAll('*')];
        const savedStyles = [];

        elements.forEach(el => {
            const computed = window.getComputedStyle(el);
            
            // Save original inline styles to restore them later
            savedStyles.push({
                el: el,
                color: el.style.color,
                background: el.style.background,
                borderColor: el.style.borderColor,
                border: el.style.border,
                boxShadow: el.style.boxShadow,
                fontFamily: el.style.fontFamily,
                transform: el.style.transform,
            });

            // Set resolved inline styles
            if (el === root) {
                // Force a solid background for the main card container to prevent transparent dimming
                el.style.background = '#0A0E0A';
            } else {
                el.style.background = computed.background;
            }
            el.style.color = computed.color;
            el.style.borderColor = computed.borderColor;
            el.style.border = computed.border;
            el.style.boxShadow = computed.boxShadow;
            el.style.fontFamily = computed.fontFamily;
            el.style.transform = computed.transform;
        });

        return {
            restore: () => {
                savedStyles.forEach(item => {
                    item.el.style.color = item.color;
                    item.el.style.background = item.background;
                    item.el.style.borderColor = item.borderColor;
                    item.el.style.border = item.border;
                    item.el.style.boxShadow = item.boxShadow;
                    item.el.style.fontFamily = item.fontFamily;
                    item.el.style.transform = item.transform;
                });
            }
        };
    }

    /**
     * Download the card as a high-resolution PNG via html2canvas.
     * @param {string} handle — used in the filename
     */
    async function downloadPNG(handle) {
        const card = document.getElementById('dev-card');
        if (!card) return;

        Toast.show('Rendering card...', 'info');

        // Disable tilt effects and reset transform
        if (typeof Tilt !== 'undefined') {
            Tilt.setEnabled(false);
        }
        card.style.transform = 'none';

        // Apply exporting class
        card.classList.add('is-exporting');
        
        // Inline all computed styles to resolve CSS variables for html2canvas
        const styleResolver = inlineComputedStyles(card);

        // Brief timeout to let rendering pipeline sync
        await new Promise(r => setTimeout(r, 60));

        try {
            const canvas = await html2canvas(card, {
                useCORS:         true,
                allowTaint:      false,
                backgroundColor: null,
                scale:           3,
                logging:         false,
            });

            const link       = document.createElement('a');
            link.download    = `GfG-DevCard-${handle || 'card'}.png`;
            link.href        = canvas.toDataURL('image/png');
            link.click();
            Toast.show('PNG downloaded!', 'success');
        } catch (err) {
            console.error('[Exporter.PNG]', err);
            Toast.show('PNG export failed. Check avatar CORS.', 'error');
        } finally {
            // Restore styles and re-enable tilt
            styleResolver.restore();
            card.classList.remove('is-exporting');
            if (typeof Tilt !== 'undefined') {
                Tilt.setEnabled(true);
            }
        }
    }

    /**
     * Download card as a self-contained HTML file.
     * Captures current card HTML + inline styles + embedded fonts.
     * @param {Object} userData
     */
    function downloadHTML(userData) {
        const card = document.getElementById('dev-card');
        if (!card) return;

        // Inline all computed styles into variables
        const computedStyle = window.getComputedStyle(card);
        const cssVars = [
            '--card-glow-rgb', '--theme-grad-1', '--theme-grad-2', '--theme-glow',
            '--glow-int', '--glass-op', '--card-font', '--card-radius'
        ].map(v => `${v}: ${computedStyle.getPropertyValue(v)};`).join('\n  ');

        // Get class names of dev-card to match current theme / radius / layout state
        const cardClasses = card.className;
        const cardHTML = card.outerHTML;

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GfG DevCard — ${userData?.name || 'Developer'}</title>
  
  <!-- Fonts & Icons -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    body {
      background: #0F0F0F;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Nunito', sans-serif;
      padding: 2rem;
      background-image: radial-gradient(circle, rgba(47,141,70,0.1) 1px, transparent 1px);
      background-size: 28px 28px;
    }
    
    :root {
      --f-ui:    'Nunito', sans-serif;
      --f-head:  'Space Grotesk', sans-serif;
      --f-mono:  'JetBrains Mono', monospace;
      --f-code:  'Space Grotesk', sans-serif;
      
      --t-primary:   #F0F0F0;
      --t-secondary: #A0A0A0;
      --t-muted:     #5A5A5A;
      --t-green:     #3CB95A;
      --t-orange:    #F97316;
      --sh-card:     0 20px 50px rgba(0,0,0,0.55);
      
      ${cssVars}
    }

    /* ---- Card CSS Rules ---- */
    .dev-card {
      width: 340px;
      background: #0A0E0A;
      border: 1px solid rgba(var(--card-glow-rgb), 0.18);
      border-radius: var(--card-radius, 20px);
      padding: 20px;
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 14px;
      box-shadow: 0 0 calc(var(--glow-int, 0.55) * 60px) rgba(var(--card-glow-rgb), 0.25), var(--sh-card);
      overflow: hidden;
      font-family: var(--card-font, 'Nunito', sans-serif);
    }
    .dev-card::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--theme-grad-1), var(--theme-grad-2));
      z-index: 5;
    }
    .card-shine { display: none; }
    
    /* Themes */
    .theme-gfg { --card-glow-rgb: 47,141,70; --theme-grad-1: #2F8D46; --theme-grad-2: #5AD67E; --theme-glow: #3CB95A; }
    .theme-cyberpunk { --card-glow-rgb: 200,0,200; --theme-grad-1: #FF00D4; --theme-grad-2: #7B00FF; --theme-glow: #FF00D4; border-color: rgba(200,0,200,0.22); }
    .theme-midnight { --card-glow-rgb: 0,180,216; --theme-grad-1: #0077B6; --theme-grad-2: #48CAE4; --theme-glow: #00B4D8; border-color: rgba(0,180,216,0.22); }
    .theme-obsidian { --card-glow-rgb: 180,190,200; --theme-grad-1: #8E9EAB; --theme-grad-2: #EEF2F3; --theme-glow: #CBD5DC; border-color: rgba(180,190,200,0.2); }
    .theme-sunset { --card-glow-rgb: 255,80,0; --theme-grad-1: #FF9100; --theme-grad-2: #FF2D00; --theme-glow: #FF5000; border-color: rgba(255,80,0,0.22); }
    .theme-gold { --card-glow-rgb: 212,175,55; --theme-grad-1: #D4AF37; --theme-grad-2: #FFF0A0; --theme-glow: #F5C842; border-color: rgba(212,175,55,0.22); }

    /* Ribbon */
    .card-ribbon {
      position: absolute;
      top: -2px; right: -2px;
      width: 70px; height: 70px;
      overflow: hidden;
      z-index: 10;
    }
    .card-ribbon span {
      position: absolute;
      display: block;
      width: 96px;
      padding: 5px 0;
      background: linear-gradient(135deg, var(--theme-grad-1), var(--theme-grad-2));
      color: #fff;
      font-size: 7.5px;
      font-weight: 900;
      letter-spacing: 1.5px;
      text-align: center;
      text-transform: uppercase;
      top: 16px; right: -26px;
      transform: rotate(45deg);
      font-family: var(--f-mono, monospace);
    }
    
    /* Header Row */
    .card-badge-row { display: flex; justify-content: space-between; align-items: center; }
    .card-gfg-mark { font-family: var(--f-code); font-size: 9px; font-weight: 700; letter-spacing: 2px; color: var(--theme-glow); display: flex; align-items: center; gap: 5px; text-transform: uppercase; }
    .card-uid { font-family: var(--f-mono); font-size: 9px; color: var(--t-muted); letter-spacing: 0.8px; }

    /* Profile details */
    .card-profile { display: flex; align-items: center; gap: 14px; }
    .card-avatar-wrap { position: relative; width: 68px; height: 68px; flex-shrink: 0; }
    .card-avatar-border { position: absolute; inset: -3px; border-radius: 50%; background: conic-gradient(var(--theme-grad-1), var(--theme-grad-2), var(--theme-grad-1)); z-index: 0; }
    .card-avatar-bg { position: absolute; inset: 2px; border-radius: 50%; background: #0a0e0a; z-index: 1; }
    .card-avatar { position: absolute; inset: 4px; width: calc(100% - 8px); height: calc(100% - 8px); border-radius: 50%; object-fit: cover; z-index: 2; background: #1a221a; }
    .dev-card.av-round .card-avatar-border, .dev-card.av-round .card-avatar-bg, .dev-card.av-round .card-avatar { border-radius: 28%; }
    .dev-card.av-sq .card-avatar-border, .dev-card.av-sq .card-avatar-bg, .dev-card.av-sq .card-avatar { border-radius: 10px; }
    .card-info { flex: 1; min-width: 0; }
    .card-name { font-family: var(--f-head); font-size: 16px; font-weight: 700; color: var(--t-primary); margin-bottom: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .card-title { font-size: 11px; color: var(--t-secondary); line-height: 1.35; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; line-clamp: 2; }
    .card-handle { display: flex; align-items: center; gap: 4px; margin-top: 4px; font-family: var(--f-mono); font-size: 9.5px; color: var(--theme-glow); font-weight: 500; }

    /* Stats concentric rings */
    .card-stats { display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.05); border-radius: 14px; padding: 12px; }
    .ring-wrap { position: relative; width: 100px; height: 100px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
    .progress-ring { transform: rotate(-90deg); overflow: visible; }
    .progress-ring__circle { transition: stroke-dashoffset 0.7s; transform-origin: 50% 50%; }
    .ring-label { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; }
    .ring-num { font-family: var(--f-code); font-size: 18px; font-weight: 900; color: var(--t-primary); line-height: 1; }
    .ring-sub { font-size: 8px; color: var(--t-muted); text-transform: uppercase; letter-spacing: 1.5px; }
    .diff-grid { flex: 1; display: flex; flex-direction: column; gap: 7px; }
    .diff-row { display: flex; align-items: center; gap: 6px; font-size: 11.5px; }
    .diff-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
    .diff-row.easy .diff-dot { background:#00E676; box-shadow:0 0 5px #00E676; }
    .diff-row.medium .diff-dot { background:#00B4D8; box-shadow:0 0 5px #00B4D8; }
    .diff-row.hard .diff-dot { background:#FF5722; box-shadow:0 0 5px #FF5722; }
    .diff-lbl { color: var(--t-secondary); flex: 1; font-size: 11px; }
    .diff-val { font-family: var(--f-mono); font-weight: 700; font-size: 11.5px; color: var(--t-primary); }

    /* Metric boxes */
    .card-metrics { display: flex; gap: 8px; }
    .metric-box { flex: 1; background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; padding: 8px 6px; text-align: center; }
    .metric-val { display: block; font-family: var(--f-code); font-size: 15px; font-weight: 700; color: var(--t-primary); margin-bottom: 2px; line-height: 1; }
    .fi-fire { color: #FF7043; filter: drop-shadow(0 0 4px rgba(255,112,67,0.5)); }
    .metric-lbl { font-size: 8px; color: var(--t-muted); text-transform: uppercase; letter-spacing: 0.7px; }

    /* Bio, tags & footer */
    .card-bio { font-size: 10.5px; color: var(--t-secondary); line-height: 1.5; border-top: 1px dashed rgba(47,141,70,0.12); padding-top: 10px; }
    .card-tags { display: flex; flex-wrap: wrap; gap: 4px; }
    .tag-chip { font-size: 9px; font-family: var(--f-mono); background: rgba(var(--card-glow-rgb), 0.1); border: 1px solid rgba(var(--card-glow-rgb), 0.2); color: var(--theme-glow); padding: 2px 7px; border-radius: 99px; }
    .card-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 8px; margin-top: auto; }
    .card-footer-brand { font-size: 8px; color: var(--t-muted); font-family: var(--f-code); letter-spacing: 1.2px; text-transform: uppercase; display: flex; align-items: center; gap: 4px; }
    .card-footer-brand i { color: var(--theme-glow); }
    .card-footer-date { font-family: var(--f-mono); font-size: 8.5px; color: var(--t-muted); }
    
    .card-qr { display: none; }
    .dev-card.show-qr .card-qr { display: block; }
    .card-qr canvas, .card-qr img { width: 36px !important; height: 36px !important; border-radius: 3px; filter: invert(1) hue-rotate(100deg) saturate(0.5) brightness(0.7); }
    
    /* Layouts */
    .dev-card.layout-compact .card-stats { flex-direction: column; gap: 8px; }
    .dev-card.layout-compact .ring-wrap { width: 80px; height: 80px; }
    .dev-card.layout-center .card-profile { flex-direction: column; text-align: center; }
    .dev-card.layout-center .card-handle { justify-content: center; }
    
    .hidden { display: none !important; }
  </style>
</head>
<body>
  ${cardHTML}
</body>
</html>`;

        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `GfG-DevCard-${userData?.handle || 'card'}.html`;
        a.click();
        URL.revokeObjectURL(url);
        Toast.show('HTML file downloaded!', 'success');
    }

    /**
     * Copy inline SVG badge representation to clipboard.
     * @param {Object} userData
     */
    function copySVG(userData) {
        const u = userData || {};
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#2F8D46"/>
      <stop offset="100%" style="stop-color:#3CB95A"/>
    </linearGradient>
  </defs>
  <rect width="400" height="200" rx="16" fill="#0D1117"/>
  <rect width="400" height="3" rx="2" fill="url(#g)"/>
  <text x="20" y="38" fill="#3CB95A" font-family="monospace" font-size="10" letter-spacing="2">⬡ GFG DEVELOPER</text>
  <text x="20" y="68" fill="#EDF2EE" font-family="sans-serif" font-size="18" font-weight="700">${u.name || 'Developer'}</text>
  <text x="20" y="88" fill="#8BA898" font-family="sans-serif" font-size="11">${(u.customHeadline || u.headline || '').substring(0,48)}</text>
  <text x="20" y="108" fill="#3CB95A" font-family="monospace" font-size="10">@ ${u.handle || ''}</text>
  <line x1="20" y1="120" x2="380" y2="120" stroke="rgba(47,141,70,0.2)" stroke-width="1"/>
  <text x="20"  y="140" fill="#00E676" font-family="monospace" font-size="11" font-weight="700">${u.easy || 0}</text>
  <text x="20"  y="152" fill="#8BA898" font-family="sans-serif" font-size="9">Easy</text>
  <text x="90"  y="140" fill="#00B4D8" font-family="monospace" font-size="11" font-weight="700">${u.medium || 0}</text>
  <text x="90"  y="152" fill="#8BA898" font-family="sans-serif" font-size="9">Medium</text>
  <text x="175" y="140" fill="#FF5722" font-family="monospace" font-size="11" font-weight="700">${u.hard || 0}</text>
  <text x="175" y="152" fill="#8BA898" font-family="sans-serif" font-size="9">Hard</text>
  <text x="260" y="140" fill="#F5A623" font-family="monospace" font-size="11" font-weight="700">🔥 ${u.streak || 0}</text>
  <text x="260" y="152" fill="#8BA898" font-family="sans-serif" font-size="9">Streak</text>
  <text x="330" y="140" fill="#EDF2EE" font-family="monospace" font-size="11" font-weight="700">${u.totalSubmissions || 0}</text>
  <text x="330" y="152" fill="#8BA898" font-family="sans-serif" font-size="9">Subs</text>
  <text x="20" y="185" fill="#4A6456" font-family="monospace" font-size="8" letter-spacing="1">🛡 VERIFIED • DevCard Pro</text>
</svg>`;

        navigator.clipboard.writeText(svg)
            .then(() => Toast.show('SVG badge copied to clipboard!', 'success'))
            .catch(() => Toast.show('Copy failed — check browser permissions.', 'error'));
    }

    return { downloadPNG, downloadHTML, copySVG };
})();


/* ─── Toast Utility (used by Exporter and app.js) ─── */
const Toast = (() => {
    let _timer = null;

    function show(message, type = 'success') {
        // Remove existing
        document.querySelectorAll('.toast').forEach(t => t.remove());
        if (_timer) clearTimeout(_timer);

        const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fa-solid ${icons[type] || 'fa-circle-info'}"></i> ${message}`;
        document.body.appendChild(toast);

        _timer = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    return { show };
})();
