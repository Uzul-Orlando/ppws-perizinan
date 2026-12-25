(() => {
    'use strict';

    if (location.pathname !== '/admin/dashboard') {
        return;
    }

    function init() {
        document.querySelectorAll('table').forEach(table => {
            if (table.closest('.ppws-responsive-table')) {
                return;
            }

            const wrapper = document.createElement('div');
            wrapper.className = 'ppws-responsive-table';

            table.before(wrapper);
            wrapper.appendChild(table);

            let parent = wrapper.parentElement;

            while (parent && parent !== document.body) {
                parent.classList.add('ppws-table-parent');
                parent = parent.parentElement;
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();