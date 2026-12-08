document.addEventListener('DOMContentLoaded', () => {
    // Mobile navigation drawer
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    const iconOpen = document.getElementById('menu-icon-open');
    const iconClose = document.getElementById('menu-icon-close');

    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', () => {
            const isHidden = mobileMenu.classList.contains('hidden');
            mobileMenu.classList.toggle('hidden', !isHidden);
            if (iconOpen) iconOpen.classList.toggle('hidden', isHidden);
            if (iconClose) iconClose.classList.toggle('hidden', !isHidden);
            mobileMenuButton.setAttribute('aria-expanded', String(isHidden));
        });
    }

    // Mobile Projects accordion submenu
    const mobileProjectsButton = document.getElementById('mobile-projects-button');
    const mobileProjectsMenu = document.getElementById('mobile-projects-menu');
    const mobileProjectsChevron = document.getElementById('mobile-projects-chevron');

    if (mobileProjectsButton && mobileProjectsMenu) {
        mobileProjectsButton.addEventListener('click', () => {
            const isHidden = mobileProjectsMenu.classList.contains('hidden');
            mobileProjectsMenu.classList.toggle('hidden', !isHidden);
            if (mobileProjectsChevron) {
                mobileProjectsChevron.classList.toggle('rotate-180', isHidden);
            }
            mobileProjectsButton.setAttribute('aria-expanded', String(isHidden));
        });
    }

    // Desktop hover + click dropdown menus
    const dropdowns = document.querySelectorAll('[data-nav-dropdown]');

    dropdowns.forEach((dropdown) => {
        const toggle = dropdown.querySelector('[data-dropdown-toggle]');
        const menu = dropdown.querySelector('[data-dropdown-menu]');
        const chevron = dropdown.querySelector('[data-dropdown-chevron]');
        const isPageActive = dropdown.dataset.active === 'true';

        if (!toggle || !menu) return;

        let closeTimer = null;
        let pinnedOpen = false;
        let openedByHoverAt = 0;

        const openDropdown = () => {
            if (closeTimer) {
                clearTimeout(closeTimer);
                closeTimer = null;
            }
            menu.classList.remove('hidden');
            toggle.setAttribute('aria-expanded', 'true');
            if (chevron) chevron.classList.add('rotate-180');
            if (!isPageActive) {
                toggle.classList.remove('text-gray-500', 'border-transparent');
                toggle.classList.add('text-gray-900', 'border-blue-900');
            }
        };

        const closeDropdown = () => {
            if (closeTimer) {
                clearTimeout(closeTimer);
                closeTimer = null;
            }
            pinnedOpen = false;
            menu.classList.add('hidden');
            toggle.setAttribute('aria-expanded', 'false');
            if (chevron) chevron.classList.remove('rotate-180');
            if (!isPageActive) {
                toggle.classList.remove('text-gray-900', 'border-blue-900');
                toggle.classList.add('text-gray-500', 'border-transparent');
            }
        };

        // Open on hover for pointer devices with hover capability
        dropdown.addEventListener('mouseenter', () => {
            if (!window.matchMedia('(hover: hover)').matches) return;
            const wasClosed = menu.classList.contains('hidden');
            openDropdown();
            if (wasClosed) {
                openedByHoverAt = Date.now();
            }
        });

        dropdown.addEventListener('mouseleave', () => {
            if (!window.matchMedia('(hover: hover)').matches || pinnedOpen) return;
            closeTimer = setTimeout(closeDropdown, 140);
        });

        // Toggle on click (works on touch devices, keyboard, and mouse click)
        toggle.addEventListener('click', (event) => {
            event.stopPropagation();
            const isOpen = !menu.classList.contains('hidden');
            const justOpenedByHover = Date.now() - openedByHoverAt < 300;

            if (isOpen && justOpenedByHover && !pinnedOpen) {
                pinnedOpen = true;
                return;
            }

            if (isOpen) {
                closeDropdown();
            } else {
                pinnedOpen = true;
                openDropdown();
            }
        });

        // Close when clicking outside
        document.addEventListener('click', (event) => {
            if (!dropdown.contains(event.target)) {
                closeDropdown();
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !menu.classList.contains('hidden')) {
                closeDropdown();
                toggle.focus();
            }
        });
    });
});
