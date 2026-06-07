/**
 * ai.js — Built-in AI card fill module
 * DevCard Pro v3
 * Communicates with /api/ai/suggest (pure Python rule engine — no external service)
 */

const AI = (() => {

    let _state     = null;
    let _lastSeed  = Math.floor(Math.random() * 1000);
    let _lastResult = null;

    /** Init with shared state reference */
    function init(state) {
        _state = state;
        _bindUI();
    }

    function _bindUI() {
        const fillBtn  = document.getElementById('ai-fill-btn');
        const applyBtn = document.getElementById('ai-apply-btn');
        const retryBtn = document.getElementById('ai-retry-btn');

        fillBtn?.addEventListener('click',  () => suggest(false));
        retryBtn?.addEventListener('click', () => suggest(true));
        applyBtn?.addEventListener('click', applyToCard);
    }

    /** Send stats to backend AI engine and display results */
    async function suggest(isRetry = false) {
        if (!_state) return;

        const prompt  = document.getElementById('ai-prompt')?.value.trim() || '';
        const role    = document.getElementById('ai-role')?.value || '';
        const fillBtn = document.getElementById('ai-fill-btn');
        const resultBox = document.getElementById('ai-result');

        // Use a new seed for retries
        if (isRetry) _lastSeed = Math.floor(Math.random() * 1000);
        else _lastSeed = Math.floor(Math.random() * 1000);

        fillBtn && setLoading(fillBtn, true, 'Thinking...');

        try {
            const response = await fetch('/api/ai/suggest', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    handle: _state.handle || '',
                    prompt,
                    role,
                    seed: _lastSeed,
                    stats: {
                        easy:   _state.easy,
                        medium: _state.medium,
                        hard:   _state.hard,
                        streak: _state.streak,
                        total:  _state.totalSubmissions,
                    }
                })
            });

            const data = await response.json();
            if (data.status !== 'success') throw new Error('AI generation failed');

            _lastResult = data.result;
            _displayResult(data.persona, data.result);

            Toast.show('AI suggestions ready — review and apply!', 'info');

        } catch (err) {
            Toast.show('AI suggestion failed. Try again.', 'error');
            console.error('[AI]', err);
        } finally {
            fillBtn && setLoading(fillBtn, false, 'AI Fill Card', 'fa-brain');
        }
    }

    function _displayResult(persona, r) {
        const box = document.getElementById('ai-result');
        if (box) box.classList.add('visible');

        const personaText = (persona || '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        const el = id => document.getElementById(id);

        if (el('ai-persona-text'))     el('ai-persona-text').textContent    = personaText;
        if (el('ai-reasoning'))        el('ai-reasoning').textContent       = r.reasoning || '';
        if (el('ai-headline-preview')) el('ai-headline-preview').textContent = r.headline  || '–';
        if (el('ai-bio-preview'))      el('ai-bio-preview').textContent     = r.bio        || '–';
        if (el('ai-tags-preview'))     el('ai-tags-preview').textContent    = (r.tags || []).join(', ') || '–';
        if (el('ai-theme-preview'))    el('ai-theme-preview').textContent   = r.theme      || '–';
    }

    /** Apply last AI result to the card */
    function applyToCard() {
        if (!_lastResult || !_state) {
            Toast.show('No AI result to apply. Click "AI Fill Card" first.', 'error');
            return;
        }

        const r = _lastResult;

        // Apply to state
        if (r.headline)    _state.customHeadline = r.headline;
        if (r.bio)         _state.customBio      = r.bio;
        if (r.tags?.length) _state.tags          = r.tags;
        if (r.theme)       _state.theme          = r.theme;
        if (r.ribbon)      _state.ribbon         = r.ribbon;
        if (r.accentColor) _state.accentColor    = r.accentColor;

        // Update card DOM
        if (r.headline) Card.setHeadline(r.headline);
        if (r.bio)      Card.setBio(r.bio);
        if (r.tags)     Card.renderTags(r.tags);
        if (r.theme)    Card.setTheme(r.theme);
        if (r.ribbon)   Card.setRibbon(r.ribbon);
        if (r.accentColor) {
            Card.setAccentColor(r.accentColor);
            // Also sync the UI inputs
            const colorInput = document.getElementById('accent-color');
            const hexInput   = document.getElementById('accent-hex');
            if (colorInput) colorInput.value = r.accentColor;
            if (hexInput)   hexInput.value   = r.accentColor;
        }

        // Sync custom-headline + custom-tags inputs
        const headlineInput = document.getElementById('custom-headline');
        const bioInput      = document.getElementById('custom-bio');
        const tagsInput     = document.getElementById('custom-tags');
        if (headlineInput && r.headline) headlineInput.value = r.headline;
        if (bioInput      && r.bio)      bioInput.value      = r.bio;
        if (tagsInput     && r.tags)     tagsInput.value     = r.tags.join(', ');

        // Sync theme buttons UI
        document.querySelectorAll('.theme-btn').forEach(btn => {
            const isActive = btn.dataset.theme === r.theme;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });

        Toast.show('AI suggestions applied to card!', 'success');
    }

    function setLoading(btn, loading, text, icon = 'fa-spinner') {
        btn.disabled = loading;
        btn.innerHTML = loading
            ? `<i class="fa-solid fa-spinner fi-spin"></i> ${text}`
            : `<i class="fa-solid ${icon}"></i> ${text}`;
    }

    return { init, suggest, applyToCard };
})();
