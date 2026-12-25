(() => {
    'use strict';

    if (location.pathname !== '/admin/live-monitoring') return;

    let shell = null;
    let source = null;
    let observer = null;
    let timer = null;
    let expanded = true;
    let currentMode = null;

    const normalize = value =>
        String(value || '').replace(/\s+/g, ' ').trim();

    function getMode() {
        const sidebar = document.querySelector(
            'aside, .sidebar, #sidebar'
        );

        if (!sidebar) return null;

        const links = [...sidebar.querySelectorAll('a[href]')];

        for (const link of links) {
            const label = normalize(link.textContent);
            const target = new URL(link.href, location.href);

            if (
                target.pathname !== location.pathname ||
                target.hash !== location.hash
            ) continue;

            if (/^Monitoring Putra[•·]?$/.test(label)) {
                return 'putra';
            }

            if (/^Monitoring Putri[•·]?$/.test(label)) {
                return 'putri';
            }
        }

        return null;
    }

    function findPanel(gender) {
        const headingPattern = gender === 'putra'
            ? /^SANTRI PUTRA\s*[·•\-]\s*(AKTIVITAS\s+)?TERAKHIR$/i
            : /^SANTRI PUTRI\s*[·•\-]\s*(AKTIVITAS\s+)?TERAKHIR$/i;

        const headings = [
            ...document.querySelectorAll(
                'h1,h2,h3,h4,h5,div,span'
            )
        ].filter(el =>
            !el.closest('.ppws-unified-monitor') &&
            headingPattern.test(normalize(el.textContent))
        );

        const visible = headings.find(el =>
            el.getClientRects().length > 0
        );

        if (!visible) return null;

        let panel = visible.parentElement;

        while (panel && panel !== document.body) {
            const text = normalize(panel.textContent);

            if (
                /Total santri/i.test(text) &&
                /Sudah pulang/i.test(text) &&
                /Sudah kembali/i.test(text) &&
                /NIS/i.test(text)
            ) {
                return panel;
            }

            panel = panel.parentElement;
        }

        return null;
    }

    function setExpanded(value) {
        expanded = value;

        if (!shell) return;

        shell.classList.toggle('ppws-large', value);

        document.documentElement.classList.toggle(
            'ppws-unified-lock', value
        );

        document.body.classList.toggle(
            'ppws-unified-lock', value
        );

        const button = shell.querySelector(
            '.ppws-unified-button'
        );

        if (button) {
            button.textContent = value
                ? 'Perkecil'
                : 'Perbesar';
        }
    }

    function updateClock() {
        if (!shell) return;

        const clock = shell.querySelector(
            '.ppws-unified-clock'
        );

        if (clock) {
            clock.textContent =
                new Date().toLocaleTimeString('id-ID', {
                    timeZone: 'Asia/Jakarta',
                    hour12: false
                }) + ' WIB';
        }
    }

    function renderPanel() {
        if (!source || !shell) return;

        const container = shell.querySelector(
            '.ppws-unified-content'
        );

        const clone = source.cloneNode(true);

        clone.classList.remove('ppws-unified-source');
        clone.classList.add('ppws-unified-panel');
        clone.removeAttribute('id');

        clone.querySelectorAll('[id]').forEach(el => {
            el.removeAttribute('id');
        });

        clone.querySelectorAll('img').forEach(img => {
            if (!/logo/i.test(img.alt + ' ' + img.src)) {
                img.classList.add('ppws-photo');
            }
        });

        const labels = [
            'Total santri',
            'Sudah pulang',
            'Sudah kembali',
            'Sedang pulang',
            'Belum pulang',
            'Terlambat belum kembali',
            'Kembali terlambat',
            'Tanpa catatan pulang'
        ];

        clone.querySelectorAll('div, article').forEach(el => {
            const text = normalize(el.textContent);

            if (
                text.length < 85 &&
                labels.some(label =>
                    text.toLowerCase().startsWith(
                        label.toLowerCase()
                    )
                ) &&
                /\d/.test(text)
            ) {
                el.classList.add('ppws-stat');
            }
        });

        container.replaceChildren(clone);
    }

    function cleanup() {
        if (observer) observer.disconnect();
        if (timer) clearInterval(timer);

        if (source) {
            source.classList.remove('ppws-unified-source');
        }

        if (shell) shell.remove();

        document.documentElement.classList.remove(
            'ppws-unified-lock'
        );

        document.body.classList.remove(
            'ppws-unified-lock'
        );

        shell = null;
        source = null;
        observer = null;
        timer = null;
        currentMode = null;
    }

    function start() {
        const mode = getMode();

        if (mode === currentMode && shell) return;

        cleanup();

        if (!mode) return;

        source = findPanel(mode);

        if (!source) {
            console.warn(
                'PPWS: panel monitoring belum ditemukan.',
                mode
            );
            return;
        }

        currentMode = mode;

        shell = document.createElement('section');
        shell.className = 'ppws-unified-monitor';

        shell.innerHTML = `
            <header class="ppws-unified-header">
                <div class="ppws-unified-title">
                    <img src="/assets/images/branding/logo-ppws.webp"
                         alt="Logo PPWS">
                    <div>
                        <h2>LIVE MONITORING PPWS 2027</h2>
                        <small>
                            MONITORING ${mode.toUpperCase()}
                            · SIMULASI
                        </small>
                    </div>
                </div>

                <div class="ppws-unified-actions">
                    <span class="ppws-unified-clock"></span>
                    <button type="button"
                            class="ppws-unified-button">
                        Perkecil
                    </button>
                </div>
            </header>

            <div class="ppws-unified-content"></div>
        `;

        source.insertAdjacentElement('beforebegin', shell);

        renderPanel();

        source.classList.add('ppws-unified-source');

        shell.querySelector('.ppws-unified-button')
            .addEventListener('click', () => {
                setExpanded(!expanded);
            });

        observer = new MutationObserver(renderPanel);

        observer.observe(source, {
            subtree: true,
            childList: true,
            characterData: true
        });

        updateClock();
        timer = setInterval(updateClock, 1000);

        setExpanded(true);
    }

    function init() {
        setTimeout(start, 200);

        window.addEventListener('hashchange', () => {
            cleanup();
            setTimeout(start, 200);
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && shell) {
                setExpanded(false);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();