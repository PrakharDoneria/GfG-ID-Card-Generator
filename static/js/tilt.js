/**
 * tilt.js — 3D mouse/touch tilt effect for the dev card
 * DevCard Pro v3
 *
 * Creates a holographic card effect:
 * - Mouse: smooth perspective tilt + shine follows cursor
 * - Touch: same on mobile with touchmove
 * - Spring easing via requestAnimationFrame
 */

const Tilt = (() => {

    let enabled  = true;
    let animId   = null;

    // Current and target rotation values (spring interpolation)
    let cur = { rx: 0, ry: 0, shine_x: 50, shine_y: 50 };
    let tgt = { rx: 0, ry: 0, shine_x: 50, shine_y: 50 };

    const STIFFNESS  = 0.12;   // spring tightness (lower = more lag / smooth)
    const MAX_ROTATE = 14;     // max degrees of rotation

    function lerp(a, b, t) { return a + (b - a) * t; }

    function getRelativePos(e, rect) {
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: clientX - rect.left,
            y: clientY - rect.top,
            nx: (clientX - rect.left) / rect.width,   // 0–1
            ny: (clientY - rect.top)  / rect.height,  // 0–1
        };
    }

    function startSpring(card, shine) {
        if (animId) return; // already running
        function step() {
            const dx = tgt.rx - cur.rx;
            const dy = tgt.ry - cur.ry;
            const ds = tgt.shine_x - cur.shine_x;
            const dt = tgt.shine_y - cur.shine_y;

            // If close enough, stop animating
            if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01 && Math.abs(ds) < 0.1 && Math.abs(dt) < 0.1) {
                cur.rx = tgt.rx; cur.ry = tgt.ry;
                animId = null;
                return;
            }

            cur.rx += dx * STIFFNESS;
            cur.ry += dy * STIFFNESS;
            cur.shine_x += ds * STIFFNESS;
            cur.shine_y += dt * STIFFNESS;

            card.style.transform = `perspective(900px) rotateX(${cur.rx}deg) rotateY(${cur.ry}deg)`;
            if (shine) {
                shine.style.background = `radial-gradient(circle at ${cur.shine_x}% ${cur.shine_y}%, rgba(255,255,255,0.1) 0%, transparent 55%)`;
                shine.style.opacity = '1';
            }

            animId = requestAnimationFrame(step);
        }
        animId = requestAnimationFrame(step);
    }

    function onMove(e, card, shine) {
        if (!enabled) return;
        e.preventDefault && e.cancelable && e.preventDefault();

        const rect = card.getBoundingClientRect();
        const pos  = getRelativePos(e, rect);

        // Map 0–1 to -MAX → +MAX degrees
        tgt.rx = -(pos.ny - 0.5) * 2 * MAX_ROTATE;  // invert Y
        tgt.ry =  (pos.nx - 0.5) * 2 * MAX_ROTATE;
        tgt.shine_x = pos.nx * 100;
        tgt.shine_y = pos.ny * 100;

        startSpring(card, shine);
    }

    function onLeave(card, shine) {
        tgt.rx = 0; tgt.ry = 0;
        tgt.shine_x = 50; tgt.shine_y = 50;
        startSpring(card, shine);
        if (shine) {
            setTimeout(() => { shine.style.opacity = '0'; }, 200);
        }
    }

    /**
     * Attach tilt to a card element.
     * @param {HTMLElement} card
     */
    function attach(card) {
        const shine = card.querySelector('.card-shine');
        if (!card) return;

        card.style.transition = 'box-shadow 0.4s ease';

        card.addEventListener('mousemove',  e => onMove(e, card, shine));
        card.addEventListener('mouseleave', () => onLeave(card, shine));

        card.addEventListener('touchmove',  e => onMove(e, card, shine), { passive: false });
        card.addEventListener('touchend',   () => onLeave(card, shine));
        card.addEventListener('touchcancel',() => onLeave(card, shine));
    }

    function setEnabled(val) {
        enabled = val;
        const card = document.getElementById('dev-card');
        if (!enabled && card) {
            tgt.rx = 0; tgt.ry = 0;
            card.style.transform = '';
            const shine = card.querySelector('.card-shine');
            if (shine) shine.style.opacity = '0';
        }
    }

    return { attach, setEnabled };
})();
