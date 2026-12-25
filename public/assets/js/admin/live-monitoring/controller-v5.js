(() => {
    'use strict';

    if (location.pathname !== '/admin/live-monitoring') {
        return;
    }

    const modes = new Set([1, 2, 3, 7]);

    let activePanel = null;
    let toggle = null;
    let expanded = false;
    let placeholder = null;
    let sequence = 0;

    const visible = el =>
        el &&
        el.getClientRects().length > 0 &&
        getComputedStyle(el).visibility !== 'hidden';

    function candidates() {
        return [...document.querySelectorAll(
            'main section, main article, main div,' +
            '.page, .panel, .screen, [id]'
        )].filter(el =>
            !el.closest('aside,.sidebar,#sidebar') &&
            !el.matches('html,body,main') &&
            el.getBoundingClientRect().width > 250
        );
    }

    function snapshot() {
        return new Set(candidates().filter(visible));
    }

    function findChangedPanel(before) {
        const changed = candidates().filter(el => {
            const rect = el.getBoundingClientRect();

            return visible(el) &&
                !before.has(el) &&
                rect.height > 180 &&
                el.textContent.trim().length > 40;
        });

        const roots = changed.filter(el =>
            !changed.some(parent =>
                parent !== el && parent.contains(el)
            )
        );

        return roots.sort((a, b) => {
            const area = el => {
                const r = el.getBoundingClientRect();
                return r.width * r.height;
            };

            return area(b) - area(a);
        })[0] || null;
    }

    function setExpanded(value) {
        if (!activePanel || !toggle) return;

        if (value === expanded) return;

        if (value) {
            placeholder = document.createComment(
                'PPWS monitoring original position'
            );

            activePanel.before(placeholder);
            document.body.appendChild(activePanel);
        } else if (placeholder) {
            placeholder.replaceWith(activePanel);
            placeholder = null;
        }

        expanded = value;

        activePanel.classList.toggle(
            'ppws-v5-expanded', value
        );

        document.documentElement.classList.toggle(
            'ppws-v5-lock', value
        );

        document.body.classList.toggle(
            'ppws-v5-lock', value
        );

        toggle.textContent = value
            ? 'Perkecil'
            : 'Perbesar';

        toggle.setAttribute(
            'aria-expanded', String(value)
        );
    }

    function cleanup() {
        setExpanded(false);

        if (toggle) toggle.remove();

        toggle = null;
        activePanel = null;
    }

    function activate(panel) {
        activePanel = panel;

        toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'ppws-v5-toggle';
        toggle.textContent = 'Perbesar';

        toggle.addEventListener('click', () => {
            setExpanded(!expanded);
        });

        document.body.appendChild(toggle);

        setExpanded(true);
    }

    document.addEventListener('click', event => {
        const button = event.target.closest(
            'button[data-ppws-index]'
        );

        if (!button) return;

        const index = Number(button.dataset.ppwsIndex);
        const token = ++sequence;

        cleanup();

        if (!modes.has(index)) return;

        const before = snapshot();

        setTimeout(() => {
            if (token !== sequence) return;

            const panel = findChangedPanel(before);

            if (!panel) {
                console.warn(
                    'PPWS V5: active panel not detected',
                    index
                );
                return;
            }

            activate(panel);
        }, 350);

    }, true);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && expanded) {
            setExpanded(false);
        }
    });

    window.addEventListener('pagehide', cleanup);
})();