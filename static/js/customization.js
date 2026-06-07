/**
 * customization.js — All control-panel event handlers
 * DevCard Pro — GeeksforGeeks Developer ID Generator
 */

const Customization = (() => {

    let _state = null; // reference to AppState

    const THEME_ACCENTS = {
        gfg:       '#2F8D46',
        cyberpunk: '#FF00D4',
        midnight:  '#00B4D8',
        obsidian:  '#8E9EAB',
        sunset:    '#FF5000',
        gold:      '#D4AF37',
    };

    /**
     * Bind all customization controls.
     * @param {Object} state  — shared app state reference
     */
    function init(state) {
        _state = state;

        _bindAccordion();
        _bindThemes();
        _bindHeadlineOverride();
        _bindBioOverride();
        _bindRibbonText();
        _bindToggles();
        _bindSliders();
        _bindFontPicker();
        _bindRadiusPicker();
        _bindAccentColorPicker();
        _bindLayoutPicker();
        _bindAvatarShapePicker();
        _bindTagsInput();
        
        // Initial sync of elements from default state
        updateQR();
    }

    function _bindAccordion() {
        document.querySelectorAll('.accordion-trigger').forEach(trigger => {
            trigger.addEventListener('click', () => {
                const targetId = trigger.dataset.target;
                const body = document.getElementById(targetId);
                const isOpen = trigger.classList.contains('open');

                if (isOpen) {
                    trigger.classList.remove('open');
                    trigger.setAttribute('aria-expanded', 'false');
                    body?.classList.remove('open');
                } else {
                    trigger.classList.add('open');
                    trigger.setAttribute('aria-expanded', 'true');
                    body?.classList.add('open');
                }
            });
        });
    }

    function _bindThemes() {
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const theme = btn.dataset.theme;
                _state.theme = theme;
                Card.setTheme(theme);

                // Auto reset accent color input and card style to theme default
                const defaultHex = THEME_ACCENTS[theme] || '#2F8D46';
                _syncAccentColor(defaultHex);

                // Sync background orb 2
                const orb = document.querySelector('.orb-2');
                if (orb) {
                    orb.style.background = `radial-gradient(circle, ${defaultHex} 0%, transparent 65%)`;
                }
            });
        });
    }

    function _bindHeadlineOverride() {
        const input = document.getElementById('custom-headline');
        if (!input) return;
        input.addEventListener('input', () => {
            _state.customHeadline = input.value.trim();
            const el = document.getElementById('card-headline');
            if (el) el.textContent = _state.customHeadline || _state.headline;
        });
    }

    function _bindBioOverride() {
        const textarea = document.getElementById('custom-bio');
        if (!textarea) return;
        textarea.addEventListener('input', () => {
            _state.customBio = textarea.value.trim();
            const el = document.getElementById('card-bio');
            if (el) el.textContent = _state.customBio || _state.bio;
        });
    }

    function _bindRibbonText() {
        const input = document.getElementById('ribbon-text');
        if (!input) return;
        input.addEventListener('input', () => {
            Card.setRibbon(input.value.toUpperCase());
        });
    }

    function _bindToggles() {
        // Toggles map
        const map = [
            { id: 'toggle-bio',     fn: v => Card.toggleBio(v) },
            { id: 'toggle-ring',    fn: v => Card.toggleRing(v) },
            { id: 'toggle-tags',    fn: v => Card.toggleTags(v) },
            { id: 'toggle-ribbon',  fn: v => Card.toggleRibbon(v) },
            { id: 'toggle-qr',      fn: v => { Card.toggleQR(v); updateQR(); } },
            { id: 'toggle-tilt',    fn: v => { if (window.Tilt) Tilt.setEnabled(v); } },
        ];
        map.forEach(({ id, fn }) => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('change', e => fn(e.target.checked));
        });
    }

    function _bindSliders() {
        // Glow
        const glowSlider = document.getElementById('slider-glow');
        const glowVal    = document.getElementById('glow-val');
        if (glowSlider) {
            _updateSliderFill(glowSlider);
            glowSlider.addEventListener('input', e => {
                const v = e.target.value / 100;
                if (glowVal) glowVal.textContent = `${e.target.value}%`;
                Card.setGlow(v);
                _updateSliderFill(e.target);
            });
        }

        // Glass
        const glassSlider = document.getElementById('slider-glass');
        const glassVal    = document.getElementById('glass-val');
        if (glassSlider) {
            _updateSliderFill(glassSlider);
            glassSlider.addEventListener('input', e => {
                const v = e.target.value / 100;
                if (glassVal) glassVal.textContent = `${e.target.value}%`;
                Card.setGlass(v);
                _updateSliderFill(e.target);
            });
        }
    }

    function _updateSliderFill(input) {
        const min = parseFloat(input.min || 0);
        const max = parseFloat(input.max || 100);
        const val = parseFloat(input.value);
        const pct = ((val - min) / (max - min)) * 100;
        input.style.setProperty('--val', `${pct}%`);
    }

    function _bindFontPicker() {
        const sel = document.getElementById('font-picker');
        if (!sel) return;
        sel.addEventListener('change', e => {
            Card.setFont(e.target.value);
        });
    }

    function _bindRadiusPicker() {
        document.querySelectorAll('.seg-group[aria-label="Card corner radius"] .seg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.seg-group[aria-label="Card corner radius"] .seg-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                Card.setRadius(btn.dataset.radius);
            });
        });
    }

    function _bindAccentColorPicker() {
        const colorInput = document.getElementById('accent-color');
        const hexInput   = document.getElementById('accent-hex');
        const resetBtn   = document.getElementById('reset-accent');

        colorInput?.addEventListener('input', e => _syncAccentColor(e.target.value));
        hexInput?.addEventListener('change', e => {
            const v = e.target.value.trim();
            if (/^#[0-9A-Fa-f]{6}$/.test(v)) _syncAccentColor(v);
        });

        resetBtn?.addEventListener('click', () => {
            const defaultHex = THEME_ACCENTS[_state.theme] || '#2F8D46';
            _syncAccentColor(defaultHex);
        });
    }

    function _syncAccentColor(hex) {
        Card.setAccentColor(hex);
        const colorInput = document.getElementById('accent-color');
        const hexInput   = document.getElementById('accent-hex');
        if (colorInput) colorInput.value = hex;
        if (hexInput)   hexInput.value   = hex;
    }

    function _bindLayoutPicker() {
        document.querySelectorAll('.seg-group[aria-label="Card layout"] .seg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.seg-group[aria-label="Card layout"] .seg-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                Card.setLayout(btn.dataset.layout);
            });
        });
    }

    function _bindAvatarShapePicker() {
        document.querySelectorAll('.seg-group[aria-label="Avatar shape"] .seg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.seg-group[aria-label="Avatar shape"] .seg-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                Card.setAvatarShape(btn.dataset.shape);
            });
        });
    }

    function _bindTagsInput() {
        const input = document.getElementById('custom-tags');
        if (!input) return;
        input.addEventListener('input', e => {
            const tags = e.target.value
                .split(',')
                .map(t => t.trim())
                .filter(Boolean);
            Card.renderTags(tags);
        });
    }

    /**
     * Regenerate GfG profile QR code in card.
     */
    function updateQR() {
        const qrWrap = document.getElementById('card-qr');
        if (!qrWrap) return;
        qrWrap.innerHTML = '';
        const visible = document.getElementById('toggle-qr')?.checked;
        if (visible && _state.handle) {
            new QRCode(qrWrap, {
                text: `https://www.geeksforgeeks.org/user/${_state.handle}/`,
                width: 36,
                height: 36,
                correctLevel: QRCode.CorrectLevel.L
            });
        }
    }

    return { init, updateQR };
})();
