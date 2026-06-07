/**
 * card.js — Card rendering, stat binding, progress rings
 * DevCard Pro — GeeksforGeeks Developer ID Generator
 */

const Card = (() => {

    // Ring circumferences (r=44, r=36, r=28)
    const EASY_CIRC   = 276.46;
    const MEDIUM_CIRC = 226.19;
    const HARD_CIRC   = 175.93;

    // Milestone targets for ring fill percentages
    const TARGETS = { easy: 100, medium: 75, hard: 30 };

    // Refs (lazy-bound so DOM can be ready)
    const el = id => document.getElementById(id);
    const qs = s  => document.querySelector(s);

    /**
     * Update all card text/image fields from a userData object.
     * @param {Object} u  — the user data state object
     */
    function bindProfile(u) {
        if (el('card-name')) el('card-name').textContent = u.name;
        if (el('card-headline')) el('card-headline').textContent = u.customHeadline || u.headline;
        
        const handleSpan = el('card-handle')?.querySelector('span');
        if (handleSpan) handleSpan.textContent = u.handle;
        
        if (el('card-bio')) el('card-bio').textContent = u.bio;
        if (el('card-avatar')) el('card-avatar').src = u.avatarUrl;
        if (el('card-subs')) el('card-subs').textContent = u.totalSubmissions;
        if (el('card-streak')) {
            el('card-streak').innerHTML = `<i class="fa-solid fa-fire fi-fire" aria-hidden="true"></i> ${u.streak}`;
        }

        // Unique card ID from handle hash
        if (u.handle) {
            const hash = Math.abs([...u.handle].reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0));
            if (el('card-uid')) el('card-uid').textContent = `#DEV-${(hash % 9000 + 1000)}`;
        }

        // Footer date
        const now    = new Date();
        const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
        if (el('card-date')) el('card-date').textContent = `${months[now.getMonth()]} ${now.getFullYear()}`;
    }

    /**
     * Update SVG concentric rings and stat text.
     * @param {number} easy
     * @param {number} medium
     * @param {number} hard
     */
    function updateRings(easy, medium, hard) {
        const easyRing   = qs('.easy-ring');
        const medRing    = qs('.med-ring');
        const hardRing   = qs('.hard-ring');

        const easyPct   = Math.min(easy   / TARGETS.easy,   1);
        const medPct    = Math.min(medium / TARGETS.medium,  1);
        const hardPct   = Math.min(hard   / TARGETS.hard,    1);

        if (easyRing)  easyRing.style.strokeDashoffset   = EASY_CIRC   * (1 - easyPct);
        if (medRing)   medRing.style.strokeDashoffset    = MEDIUM_CIRC * (1 - medPct);
        if (hardRing)  hardRing.style.strokeDashoffset   = HARD_CIRC   * (1 - hardPct);

        const total = easy + medium + hard;
        const ringTotal = el('card-total');

        if (ringTotal) {
            ringTotal.textContent = total;
            // Flash animation
            ringTotal.classList.remove('updated');
            void ringTotal.offsetWidth; // reflow
            ringTotal.classList.add('updated');
        }

        if (el('card-easy'))   el('card-easy').textContent   = easy;
        if (el('card-medium')) el('card-medium').textContent = medium;
        if (el('card-hard'))   el('card-hard').textContent   = hard;
    }

    /**
     * Full update of stats (rings + texts).
     * @param {Object} u
     */
    function updateStats(u) {
        updateRings(u.easy, u.medium, u.hard);
    }

    /**
     * Set the card's theme class.
     * @param {string} theme
     */
    function setTheme(theme) {
        const card = el('dev-card');
        if (!card) return;
        card.className = card.className.replace(/\btheme-\S+/g, '').trim();
        card.classList.add(`theme-${theme}`);
    }

    /**
     * Set card corner radius.
     * @param {string} radius  e.g. '24px'
     */
    function setRadius(radius) {
        el('dev-card')?.style.setProperty('--card-radius', radius);
    }

    /**
     * Set card font family.
     * @param {string} font  CSS font-family value
     */
    function setFont(font) {
        el('dev-card')?.style.setProperty('--card-font', font);
    }

    /**
     * Set the glow intensity CSS variable.
     * @param {number} value  0–1
     */
    function setGlow(value) {
        el('dev-card')?.style.setProperty('--glow-int', value);
    }

    /**
     * Set glass opacity CSS variable.
     * @param {number} value  0–1
     */
    function setGlass(value) {
        el('dev-card')?.style.setProperty('--glass-op', value);
    }

    /**
     * Override accent color (glow, themes, etc).
     * @param {string} hex  e.g. '#FF4500'
     */
    function setAccentColor(hex) {
        const r = parseInt(hex.slice(1,3), 16);
        const g = parseInt(hex.slice(3,5), 16);
        const b = parseInt(hex.slice(5,7), 16);
        const card = el('dev-card');
        if (!card) return;
        card.style.setProperty('--card-glow-rgb',  `${r}, ${g}, ${b}`);
        card.style.setProperty('--theme-grad-1',   hex);
        card.style.setProperty('--theme-glow',     hex);
    }

    /**
     * Set card layout variant.
     * @param {string} layout  'default' | 'compact' | 'center'
     */
    function setLayout(layout) {
        const card = el('dev-card');
        if (!card) return;
        card.classList.remove('layout-compact', 'layout-center');
        if (layout !== 'default') card.classList.add(`layout-${layout}`);
    }

    /**
     * Set avatar shape.
     * @param {string} shape  'circle' | 'round' | 'sq'
     */
    function setAvatarShape(shape) {
        const card = el('dev-card');
        if (!card) return;
        card.classList.remove('av-round', 'av-sq');
        if (shape === 'round') card.classList.add('av-round');
        if (shape === 'sq')  card.classList.add('av-sq');
    }

    /**
     * Toggle bio visibility.
     * @param {boolean} visible
     */
    function toggleBio(visible) {
        el('card-bio')?.classList.toggle('hidden', !visible);
    }

    /**
     * Toggle competency ring visibility.
     * @param {boolean} visible
     */
    function toggleRing(visible) {
        el('ring-wrap')?.classList.toggle('hidden', !visible);
    }

    /**
     * Toggle skill tags section.
     * @param {boolean} visible
     */
    function toggleTags(visible) {
        el('card-tags-wrap')?.classList.toggle('hidden', !visible);
    }

    /**
     * Toggle QR code display.
     * @param {boolean} visible
     */
    function toggleQR(visible) {
        el('dev-card')?.classList.toggle('show-qr', visible);
    }

    /**
     * Set ribbon text label.
     * @param {string} text
     */
    function setRibbon(text) {
        const lbl = el('ribbon-label');
        if (lbl) lbl.textContent = text;
    }

    /**
     * Toggle ribbon visibility.
     * @param {boolean} visible
     */
    function toggleRibbon(visible) {
        el('card-ribbon')?.classList.toggle('hidden', !visible);
    }

    /**
     * Render skill/language chips from user data.
     * @param {string[]} tags
     */
    function renderTags(tags) {
        const container = el('card-tags-wrap');
        if (!container) return;
        container.innerHTML = tags.slice(0, 6)
            .map(t => `<span class="tag-chip">${t}</span>`)
            .join('');
        container.classList.toggle('hidden', tags.length === 0);
    }

    /**
     * Set headline text.
     * @param {string} text
     */
    function setHeadline(text) {
        const elHeadline = el('card-headline');
        if (elHeadline) elHeadline.textContent = text;
    }

    /**
     * Set bio text.
     * @param {string} text
     */
    function setBio(text) {
        const elBio = el('card-bio');
        if (elBio) elBio.textContent = text;
    }

    return {
        bindProfile, updateStats, setTheme, setRadius, setFont,
        setGlow, setGlass, setAccentColor, setLayout, setAvatarShape,
        toggleBio, toggleRing, toggleTags, toggleQR, setRibbon, toggleRibbon, renderTags,
        setHeadline, setBio
    };
})();
