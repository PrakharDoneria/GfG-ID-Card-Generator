/**
 * app.js — Main entry point and orchestration
 * DevCard Pro — GeeksforGeeks Developer ID Generator
 * Depends on: api.js, card.js, customization.js, export.js, fonts.js, ai.js
 */

document.addEventListener('DOMContentLoaded', () => {

    // ─── Shared application state ───────────────────────────
    const state = {
        handle:           '',
        name:             'Your Name',
        headline:         'GfG Developer',
        customHeadline:   '',
        customBio:        '',
        bio:              'Enter your GfG handle above to load your developer profile.',
        easy:             0,
        medium:           0,
        hard:             0,
        totalSubmissions: 0,
        streak:           0,
        avatarUrl:        '/static/images/default-avatar.svg',
        theme:            'gfg',
        tags:             [],
        ribbon:           'VERIFIED'
    };

    // ─── Initial card render with placeholder state ─────────
    Card.bindProfile(state);
    Card.updateStats(state);

    // ─── Initialise customization, AI & Font modules ────────
    Customization.init(state);
    AI.init(state);
    Fonts.init();

    // Attach 3D Tilt
    const devCard = document.getElementById('dev-card');
    if (devCard && window.Tilt) {
        Tilt.attach(devCard);
    }

    // ─── Footer date ─────────────────────────────────────────
    const setFooterDate = () => {
        const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
        const now = new Date();
        const el = document.getElementById('card-date');
        if (el) el.textContent = `${months[now.getMonth()]} ${now.getFullYear()}`;
    };
    setFooterDate();

    // ─── Handle form submit ──────────────────────────────────
    const form          = document.getElementById('handle-form');
    const handleInput   = document.getElementById('gfg-handle');
    const generateBtn   = document.getElementById('generate-btn');
    const errorBox      = document.getElementById('error-message');
    const errorText     = document.getElementById('error-text');

    form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const handle = handleInput?.value.trim();
        if (!handle) return;

        errorBox?.classList.add('hidden');
        setLoading(true);

        try {
            // 1. Profile
            const profileData = await API.fetchProfile(handle);
            let name     = handle;
            let headline = 'GfG Developer';
            let bio      = 'No bio available.';
            let rawAvatar = '';

            if (profileData?.results?.length) {
                const d  = profileData.results[0].user_details;
                name     = d.name          || handle;
                headline = d.user_headline || 'GfG Developer';
                bio      = d.bio_snippet   || 'No bio available.';
                rawAvatar = d.profile_img  || '';
            }

            // 2. Difficulty submissions
            const diffData = await API.fetchSubmissions(handle);
            let easy = 0, medium = 0, hard = 0;
            if (diffData?.status === 'success' && diffData.result) {
                easy   = Object.keys(diffData.result.Easy   || {}).length;
                medium = Object.keys(diffData.result.Medium || {}).length;
                hard   = Object.keys(diffData.result.Hard   || {}).length;
            }

            // 3. Yearly activity (streak + totals)
            const yearData = await API.fetchYearlyActivity(handle);
            let total  = 0;
            let streak = 0;
            if (yearData?.status === 'success') {
                total  = yearData.count || 0;
                streak = API.calculateStreak(yearData.result || {});
            }

            // Reset custom overrides for new user
            state.customHeadline = '';
            state.customBio = '';
            const headlineInput = document.getElementById('custom-headline');
            const bioInput      = document.getElementById('custom-bio');
            if (headlineInput) headlineInput.value = '';
            if (bioInput) bioInput.value = '';

            // Update shared state
            Object.assign(state, {
                handle,
                name,
                headline,
                bio,
                easy,
                medium,
                hard,
                totalSubmissions: total,
                streak,
                avatarUrl: API.avatarProxy(rawAvatar) || '/static/images/default-avatar.svg',
            });

            // Bind to card
            Card.bindProfile(state);
            Card.updateStats(state);

            // Re-render skill tags (clear since new handle loaded)
            Card.renderTags([]);
            const tagsInput = document.getElementById('custom-tags');
            if (tagsInput) tagsInput.value = '';

            // Regenerate QR
            Customization.updateQR();

            Toast.show(`Loaded profile for @${handle}`, 'success');

        } catch (err) {
            console.error('[app] fetch error:', err);
            if (errorText) errorText.textContent = err.message || 'Failed to fetch GfG profile.';
            errorBox?.classList.remove('hidden');
        } finally {
            setLoading(false);
        }
    });

    function setLoading(loading) {
        if (!generateBtn) return;
        generateBtn.disabled = loading;
        const btnText = generateBtn.querySelector('.btn-text');
        const btnIcon = generateBtn.querySelector('.btn-icon');
        if (btnText) btnText.textContent = loading ? 'Syncing...' : 'Generate';
        if (btnIcon) btnIcon.innerHTML   = loading
            ? '<i class="fa-solid fa-spinner fi-spin"></i>'
            : '<i class="fa-solid fa-wand-magic-sparkles"></i>';
    }

    // ─── Zoom Controls ───────────────────────────────────────
    let zoomScale = 1.0;
    const cardScene = document.getElementById('card-scene');

    const updateZoom = () => {
        if (cardScene) {
            cardScene.style.transform = `scale(${zoomScale})`;
            cardScene.style.transformOrigin = 'center center';
        }
    };

    document.getElementById('zoom-in')?.addEventListener('click', () => {
        zoomScale = Math.min(zoomScale + 0.1, 1.4);
        updateZoom();
    });

    document.getElementById('zoom-out')?.addEventListener('click', () => {
        zoomScale = Math.max(zoomScale - 0.1, 0.6);
        updateZoom();
    });

    document.getElementById('zoom-reset')?.addEventListener('click', () => {
        zoomScale = 1.0;
        updateZoom();
    });

    // ─── Mobile Sidebar Toggle ──────────────────────────────
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar       = document.getElementById('app-sidebar');

    sidebarToggle?.addEventListener('click', () => {
        sidebar?.classList.toggle('collapsed');
        const isCollapsed = sidebar?.classList.contains('collapsed');
        sidebarToggle.querySelector('i').className = isCollapsed
            ? 'fa-solid fa-bars'
            : 'fa-solid fa-xmark';
    });

    // ─── Export Buttons (both sidebar & bottom bar) ──────────
    const triggerPNG = () => {
        if (!state.handle) {
            Toast.show('Load a GfG profile before exporting.', 'error');
            return;
        }
        Exporter.downloadPNG(state.handle);
    };

    const triggerHTML = () => {
        if (!state.handle) {
            Toast.show('Load a GfG profile before exporting.', 'error');
            return;
        }
        Exporter.downloadHTML(state);
    };

    const triggerSVG = () => {
        if (!state.handle) {
            Toast.show('Load a GfG profile before exporting.', 'error');
            return;
        }
        Exporter.copySVG(state);
    };

    const triggerCopyLink = () => {
        if (!state.handle) {
            Toast.show('Load a GfG profile first.', 'error');
            return;
        }
        const url = `https://www.geeksforgeeks.org/user/${state.handle}/`;
        navigator.clipboard.writeText(url)
            .then(() => Toast.show('Profile link copied to clipboard!', 'success'))
            .catch(err => {
                console.error('[app] link copy error:', err);
                Toast.show('Failed to copy link.', 'error');
            });
    };

    // PNG
    document.getElementById('dl-png')?.addEventListener('click', triggerPNG);
    document.getElementById('dl-png-bar')?.addEventListener('click', triggerPNG);

    // HTML
    document.getElementById('dl-html')?.addEventListener('click', triggerHTML);
    document.getElementById('dl-html-bar')?.addEventListener('click', triggerHTML);

    // SVG
    document.getElementById('copy-svg')?.addEventListener('click', triggerSVG);
    document.getElementById('copy-svg-bar')?.addEventListener('click', triggerSVG);
    document.getElementById('download-svg')?.addEventListener('click', triggerSVG);

    // Link
    document.getElementById('copy-link')?.addEventListener('click', triggerCopyLink);
    document.getElementById('copy-link-bar')?.addEventListener('click', triggerCopyLink);
});
