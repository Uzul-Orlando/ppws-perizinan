(() => {
    'use strict';

    if (!location.pathname.startsWith('/admin/')) return;

    const sidebarSelector =
        'aside, .sidebar, #sidebar, [data-sidebar]';

    const arrow = `
        <svg viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">
            <path d="m6 9 6 6 6-6"/>
        </svg>`;

    function initSidebar() {
        const sidebar = document.querySelector(sidebarSelector);
        if (!sidebar) return;

        sidebar.querySelectorAll('details > summary')
            .forEach(summary => {
                if (summary.querySelector('.ppws-chevron')) return;

                summary.classList.add('ppws-dropdown');

                const oldArrow = Array.from(summary.children)
                    .find(el =>
                        /^(v|V|⌄|∨|▾|▼|˅)$/.test(
                            el.textContent.trim()
                        )
                    );

                if (oldArrow) oldArrow.remove();

                for (const node of [...summary.childNodes]) {
                    if (node.nodeType === Node.TEXT_NODE) {
                        node.textContent = node.textContent.replace(
                            /\s+[vV⌄∨▾▼˅]\s*$/,
                            ''
                        );
                    }
                }

                const icon = document.createElement('span');
                icon.className = 'ppws-chevron';
                icon.setAttribute('aria-hidden', 'true');
                icon.innerHTML = arrow;

                summary.appendChild(icon);
            });

        const logout = Array.from(
            document.querySelectorAll('button, a')
        ).find(el =>
            !sidebar.contains(el) &&
            /^(keluar|logout|log out)$/i.test(
                el.textContent.trim()
            )
        );

        if (logout &&
            !sidebar.querySelector('.ppws-sidebar-logout')) {

            const footer = sidebar.querySelector(
                '.side-footer, .sidebar-footer, footer, .foot'
            );

            const wrapper = document.createElement('div');
            wrapper.className = 'ppws-sidebar-footer';

            logout.className = 'ppws-sidebar-logout';

            logout.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" stroke-width="2"
                     stroke-linecap="round"
                     stroke-linejoin="round"
                     aria-hidden="true">
                    <path d="M10 17l5-5-5-5"/>
                    <path d="M15 12H3"/>
                    <path d="M12 3h7a2 2 0 0 1 2 2v14
                             a2 2 0 0 1-2 2h-7"/>
                </svg>
                <span>Keluar</span>`;

            if (logout.tagName === 'BUTTON') {
                logout.type = 'button';
            }

            wrapper.appendChild(logout);

            if (footer && footer.parentElement) {
                footer.parentElement.insertBefore(
                    wrapper, footer
                );
            } else {
                sidebar.appendChild(wrapper);
            }
        }

        updateActive();
    }

    function updateActive() {
        const sidebar = document.querySelector(sidebarSelector);
        if (!sidebar) return;

        const current = location.pathname +
            (location.hash || '#ppws-page-0');

        sidebar.querySelectorAll('a[href]').forEach(link => {
            const target = new URL(link.href, location.href);

            const destination = target.pathname +
                (target.hash || '#ppws-page-0');

            const active =
                target.origin === location.origin &&
                destination === current;

            link.classList.toggle(
                'ppws-current-submenu', active
            );

            if (active) {
                link.setAttribute('aria-current', 'page');

                const parent = link.closest('details');
                if (parent) parent.open = true;
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function start() {
        initSidebar();
        window.addEventListener('hashchange', updateActive);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();