(() => {
    'use strict';

    if (location.pathname !== '/admin/live-monitoring') return;

    let expanded = false;
    let stage = null;
    let shell = null;
    let toggle = null;
    let placeholder = null;
    let originalStyle = null;

    function visible(el) {
        return el.getClientRects().length > 0 &&
            getComputedStyle(el).visibility !== 'hidden';
    }

    function findStage() {
        const buttons = Array.from(
            document.querySelectorAll('button, a')
        );

        const control = buttons.find(el =>
            visible(el) &&
            /fullscreen|layar penuh/i.test(
                el.textContent.trim()
            ) &&
            !el.classList.contains('ppws-monitor-toggle')
        );

        if (!control) return null;

        let candidate = control.parentElement;

        while (candidate && candidate !== document.body) {
            const text = candidate.textContent;

            if (
                /LIVE MONITORING PPWS/i.test(text) &&
                /Total santri/i.test(text) &&
                candidate.getBoundingClientRect().width > 300
            ) {
                return { stage: candidate, control };
            }

            candidate = candidate.parentElement;
        }

        return null;
    }

    function fit() {
        if (!expanded || !stage || !shell) return;

        stage.style.transform = 'none';
        stage.style.width = shell.clientWidth + 'px';

        const naturalHeight = Math.max(
            stage.scrollHeight,
            stage.getBoundingClientRect().height
        );

        const scale = Math.min(
            1,
            shell.clientHeight / Math.max(naturalHeight, 1)
        );

        if (scale < 1) {
            stage.style.transform = `scale(${scale})`;
            stage.style.marginLeft =
                ((shell.clientWidth * (1 - scale)) / 2) + 'px';
        }
    }

    function expand() {
        if (expanded) return;

        const found = findStage();

        if (!found) {
            console.warn('PPWS: panel monitoring tidak ditemukan.');
            return;
        }

        stage = found.stage;
        originalStyle = stage.getAttribute('style');

        placeholder = document.createComment(
            'PPWS monitoring original position'
        );

        stage.parentNode.insertBefore(placeholder, stage);

        shell = document.createElement('div');
        shell.className = 'ppws-monitor-expanded';

        document.body.appendChild(shell);
        shell.appendChild(stage);

        stage.classList.add('ppws-monitor-stage');

        document.documentElement.classList.add(
            'ppws-monitor-lock'
        );

        document.body.classList.add('ppws-monitor-lock');

        expanded = true;

        if (toggle) {
            toggle.textContent = 'Perkecil';
            toggle.classList.add('ppws-monitor-floating');
        }

        requestAnimationFrame(fit);
    }

    function minimize() {
        if (!expanded) return;

        expanded = false;

        if (placeholder && placeholder.parentNode && stage) {
            placeholder.parentNode.insertBefore(
                stage, placeholder
            );

            placeholder.remove();
        }

        if (stage) {
            stage.classList.remove('ppws-monitor-stage');

            if (originalStyle === null) {
                stage.removeAttribute('style');
            } else {
                stage.setAttribute('style', originalStyle);
            }
        }

        if (shell) shell.remove();

        document.documentElement.classList.remove(
            'ppws-monitor-lock'
        );

        document.body.classList.remove('ppws-monitor-lock');

        if (toggle) {
            toggle.textContent = 'Perbesar';
            toggle.classList.remove('ppws-monitor-floating');
        }

        shell = null;
        stage = null;
    }

    function installToggle() {
        const found = findStage();
        if (!found) return false;

        const old = found.control;

        toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'ppws-monitor-toggle';
        toggle.textContent = 'Perbesar';

        old.style.display = 'none';
        old.insertAdjacentElement('afterend', toggle);

        toggle.addEventListener('click', () => {
            if (expanded) {
                minimize();
            } else {
                // Restore original control for stage discovery.
                old.style.display = '';
                expand();
                old.style.display = 'none';
            }
        });

        old.style.display = '';
        expand();
        old.style.display = 'none';

        return true;
    }

    function start() {
        installToggle();

        window.addEventListener('resize', fit);

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && expanded) {
                minimize();
            }
        });

        window.addEventListener('hashchange', () => {
            minimize();

            document.querySelectorAll(
                '.ppws-monitor-toggle'
            ).forEach(el => el.remove());

            document.querySelectorAll('button, a')
                .forEach(el => {
                    if (/fullscreen|layar penuh/i.test(
                        el.textContent.trim()
                    )) {
                        el.style.removeProperty('display');
                    }
                });

            setTimeout(installToggle, 150);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();