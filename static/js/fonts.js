/**
 * fonts.js — Font upload and dynamically injected font-faces
 * DevCard Pro — GeeksforGeeks Developer ID Generator
 */

const Fonts = (() => {

    const dropZone    = document.getElementById('font-drop-zone');
    const fileInput   = document.getElementById('font-file-input');
    const optgroup    = document.getElementById('font-picker-uploaded');
    const listContainer = document.getElementById('uploaded-fonts-list');

    /**
     * Initialize font drop zone & load current fonts list from server.
     */
    async function init() {
        if (!dropZone || !fileInput) return;

        // Setup drop zone click
        dropZone.addEventListener('click', () => fileInput.click());

        // Drag events
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('dragover');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                _uploadFile(e.dataTransfer.files[0]);
            }
        });

        // Input change event
        fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files.length > 0) {
                _uploadFile(e.target.files[0]);
            }
        });

        // Load existing fonts
        await _loadFonts();
    }

    /**
     * Fetch list of existing fonts from server and register them.
     */
    async function _loadFonts() {
        try {
            const res = await fetch('/api/fonts/list');
            const data = await res.json();
            if (data.status === 'success' && data.fonts) {
                data.fonts.forEach(font => {
                    _registerFont(font.fontName, font.fontUrl, font.cssDeclaration);
                });
            }
        } catch (err) {
            console.error('[Fonts] Error loading existing fonts:', err);
        }
    }

    /**
     * Upload a single font file.
     * @param {File} file 
     */
    async function _uploadFile(file) {
        const formData = new FormData();
        formData.append('font', file);

        dropZone.classList.add('uploading');
        const textNode = dropZone.querySelector('span') || dropZone;
        const origText = textNode.innerHTML;
        textNode.textContent = 'Uploading...';

        try {
            const res = await fetch('/api/fonts/upload', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to upload font');
            }

            _registerFont(data.fontName, data.fontUrl, data.cssDeclaration);
            Toast.show(`Font "${data.fontName}" uploaded successfully!`, 'success');
        } catch (err) {
            console.error('[Fonts] Upload error:', err);
            Toast.show(err.message || 'Error uploading font', 'error');
        } finally {
            dropZone.classList.remove('uploading');
            textNode.innerHTML = origText;
            fileInput.value = '';
        }
    }

    /**
     * Add font style tag to document, append option to select, and update tag list.
     */
    function _registerFont(name, url, cssDecl) {
        // 1. Inject @font-face style
        const styleId = `font-style-${name.replace(/\s+/g, '-').toLowerCase()}`;
        if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.textContent = cssDecl;
            document.head.appendChild(style);
        }

        // 2. Add to option group in font-picker
        if (optgroup) {
            // Check if option already exists
            const val = `'${name}', sans-serif`;
            let opt = optgroup.querySelector(`option[value="${val}"]`);
            if (!opt) {
                opt = document.createElement('option');
                opt.value = val;
                opt.textContent = name;
                opt.setAttribute('data-custom', 'true');
                optgroup.appendChild(opt);
            }
        }

        // 3. Show badge in uploaded font list
        if (listContainer) {
            const tagId = `font-tag-${name.replace(/\s+/g, '-').toLowerCase()}`;
            if (!document.getElementById(tagId)) {
                const badge = document.createElement('div');
                badge.id = tagId;
                badge.className = 'font-badge';
                badge.style.display = 'inline-flex';
                badge.style.alignItems = 'center';
                badge.style.gap = '6px';
                badge.style.padding = '4px 8px';
                badge.style.borderRadius = '4px';
                badge.style.fontSize = '12px';
                badge.style.background = 'rgba(255, 255, 255, 0.07)';
                badge.style.border = '1px solid rgba(255, 255, 255, 0.1)';
                badge.style.color = '#E0E0E0';
                badge.style.fontFamily = `'${name}', sans-serif`;

                badge.innerHTML = `
                    <span>${name}</span>
                `;
                listContainer.appendChild(badge);
            }
        }
    }

    return { init };
})();
