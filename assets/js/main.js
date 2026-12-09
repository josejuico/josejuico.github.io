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

    // Featured Projects carousel
    const carousels = document.querySelectorAll('[data-featured-carousel]');

    carousels.forEach((carousel) => {
        const track = carousel.querySelector('[data-carousel-track]');
        const slides = carousel.querySelectorAll('[data-carousel-slide]');
        const prevBtn = carousel.querySelector('[data-carousel-prev]');
        const nextBtn = carousel.querySelector('[data-carousel-next]');
        const dots = carousel.querySelectorAll('[data-carousel-dot]');

        if (!track || slides.length <= 1) return;

        let currentIndex = 0;
        let autoTimer = null;
        let touchStartX = 0;
        let touchEndX = 0;

        const updateCarousel = (index) => {
            currentIndex = (index + slides.length) % slides.length;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;

            dots.forEach((dot, i) => {
                const isActive = i === currentIndex;
                dot.setAttribute('aria-current', String(isActive));
                dot.classList.toggle('w-6', isActive);
                dot.classList.toggle('bg-blue-900', isActive);
                dot.classList.toggle('w-2', !isActive);
                dot.classList.toggle('bg-slate-300', !isActive);
            });
        };

        const startAutoPlay = () => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            stopAutoPlay();
            autoTimer = setInterval(() => updateCarousel(currentIndex + 1), 6000);
        };

        const stopAutoPlay = () => {
            if (autoTimer) {
                clearInterval(autoTimer);
                autoTimer = null;
            }
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                updateCarousel(currentIndex - 1);
                startAutoPlay();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                updateCarousel(currentIndex + 1);
                startAutoPlay();
            });
        }

        dots.forEach((dot) => {
            dot.addEventListener('click', () => {
                const target = Number(dot.dataset.carouselDot);
                if (!Number.isNaN(target)) {
                    updateCarousel(target);
                    startAutoPlay();
                }
            });
        });

        // Keyboard navigation when focus is inside carousel
        carousel.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft') {
                updateCarousel(currentIndex - 1);
                startAutoPlay();
            } else if (event.key === 'ArrowRight') {
                updateCarousel(currentIndex + 1);
                startAutoPlay();
            }
        });

        // Touch swipe support
        track.addEventListener('touchstart', (event) => {
            touchStartX = event.changedTouches[0].screenX;
            stopAutoPlay();
        }, { passive: true });

        track.addEventListener('touchend', (event) => {
            touchEndX = event.changedTouches[0].screenX;
            const delta = touchStartX - touchEndX;
            if (Math.abs(delta) > 40) {
                updateCarousel(delta > 0 ? currentIndex + 1 : currentIndex - 1);
            }
            startAutoPlay();
        }, { passive: true });

        carousel.addEventListener('mouseenter', stopAutoPlay);
        carousel.addEventListener('mouseleave', startAutoPlay);
        carousel.addEventListener('focusin', stopAutoPlay);
        carousel.addEventListener('focusout', startAutoPlay);

        startAutoPlay();
    });

    // Key Technologies interactive floating pill cloud
    const techClouds = document.querySelectorAll('[data-tech-cloud]');

    techClouds.forEach((cloud) => {
        const stage = cloud.querySelector('[data-tech-stage]');
        const listView = cloud.querySelector('[data-tech-list]');
        const categoriesGroup = cloud.querySelector('[data-tech-categories]');
        const viewSwitch = cloud.querySelector('[data-tech-view-switch]');
        const viewKnob = cloud.querySelector('[data-tech-view-knob]');
        const listOptionBtn = cloud.querySelector('[data-tech-view-option="list"]');
        const cloudOptionBtn = cloud.querySelector('[data-tech-view-option="cloud"]');
        const pillEls = Array.from(cloud.querySelectorAll('[data-tech-pill]'));
        const categoryBtns = Array.from(cloud.querySelectorAll('[data-tech-category]'));

        if (!stage || pillEls.length === 0) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const canHover = () => window.matchMedia('(hover: hover)').matches;

        let currentView = reducedMotion && listView ? 'list' : 'cloud';
        let onViewChange = null;

        let hoveredPill = null;
        let focusedPill = null;
        let draggedPill = null;
        let selectedPill = null;
        let hoveredCategory = null;
        let selectedCategory = null;

        const setPillHighlighted = (pillEl, active) => {
            const face = pillEl.querySelector('[data-pill-face]');
            pillEl.classList.toggle('z-20', active);
            pillEl.classList.toggle('z-10', !active);
            if (!face) return;

            face.classList.toggle('bg-blue-900', active);
            face.classList.toggle('text-white', active);
            face.classList.toggle('border-blue-900', active);
            face.classList.toggle('shadow-md', active);
            face.classList.toggle('scale-105', active);

            face.classList.toggle('bg-white', !active);
            face.classList.toggle('text-slate-700', !active);
            face.classList.toggle('border-slate-200', !active);
            face.classList.toggle('shadow-sm', !active);
        };

        const setCategoryHighlighted = (btn, active) => {
            btn.setAttribute('aria-pressed', String(active));
            btn.classList.toggle('bg-blue-900', active);
            btn.classList.toggle('text-white', active);
            btn.classList.toggle('border-blue-900', active);
            btn.classList.toggle('shadow-sm', active);

            btn.classList.toggle('bg-slate-50', !active);
            btn.classList.toggle('text-slate-500', !active);
            btn.classList.toggle('border-slate-200/80', !active);
            btn.classList.toggle('lg:bg-transparent', !active);
            btn.classList.toggle('lg:text-gray-400', !active);
            btn.classList.toggle('lg:border-transparent', !active);
        };

        const syncHighlights = () => {
            let activeCategory = null;
            let highlightSinglePill = null;
            let highlightCategoryPills = false;

            if (draggedPill) {
                highlightSinglePill = draggedPill;
                activeCategory = draggedPill.dataset.category;
            } else if (hoveredPill) {
                highlightSinglePill = hoveredPill;
                activeCategory = hoveredPill.dataset.category;
            } else if (hoveredCategory) {
                activeCategory = hoveredCategory;
                highlightCategoryPills = true;
            } else if (selectedPill) {
                highlightSinglePill = selectedPill;
                activeCategory = selectedPill.dataset.category;
            } else if (selectedCategory) {
                activeCategory = selectedCategory;
                highlightCategoryPills = true;
            } else if (focusedPill) {
                highlightSinglePill = focusedPill;
                activeCategory = focusedPill.dataset.category;
            }

            categoryBtns.forEach((btn) => {
                setCategoryHighlighted(btn, btn.dataset.techCategory === activeCategory);
            });

            pillEls.forEach((pillEl) => {
                const isActive = highlightSinglePill
                    ? pillEl === highlightSinglePill
                    : highlightCategoryPills && pillEl.dataset.category === activeCategory;
                setPillHighlighted(pillEl, isActive);
            });
        };

        // View toggle between List and Cloud
        const setLabelState = (btn, active) => {
            if (!btn) return;
            btn.classList.toggle('text-blue-900', active);
            btn.classList.toggle('font-semibold', active);
            btn.classList.toggle('text-slate-400', !active);
            btn.classList.toggle('font-medium', !active);
            btn.classList.toggle('hover:text-slate-600', !active);
        };

        const setView = (nextView) => {
            if (!listView) return;
            currentView = nextView === 'list' ? 'list' : 'cloud';
            const isCloud = currentView === 'cloud';

            stage.classList.toggle('hidden', !isCloud);
            if (categoriesGroup) categoriesGroup.classList.toggle('hidden', !isCloud);
            listView.classList.toggle('hidden', isCloud);

            if (viewSwitch) {
                viewSwitch.setAttribute('aria-checked', String(isCloud));
                viewSwitch.classList.toggle('bg-blue-900', isCloud);
                viewSwitch.classList.toggle('bg-slate-200', !isCloud);
            }

            if (viewKnob) {
                viewKnob.classList.toggle('translate-x-[19px]', isCloud);
                viewKnob.classList.toggle('sm:translate-x-6', isCloud);
                viewKnob.classList.toggle('translate-x-[3px]', !isCloud);
                viewKnob.classList.toggle('sm:translate-x-1', !isCloud);
            }

            setLabelState(cloudOptionBtn, isCloud);
            setLabelState(listOptionBtn, !isCloud);

            if (!isCloud) {
                hoveredPill = null;
                focusedPill = null;
                draggedPill = null;
                selectedPill = null;
                hoveredCategory = null;
                selectedCategory = null;
                syncHighlights();
            }

            if (onViewChange) onViewChange(currentView);
        };

        if (viewSwitch) {
            viewSwitch.addEventListener('click', () => {
                setView(currentView === 'cloud' ? 'list' : 'cloud');
            });
        }

        if (listOptionBtn) {
            listOptionBtn.addEventListener('click', () => setView('list'));
        }

        if (cloudOptionBtn) {
            cloudOptionBtn.addEventListener('click', () => setView('cloud'));
        }

        // Category header interactions
        categoryBtns.forEach((btn) => {
            const cat = btn.dataset.techCategory;

            btn.addEventListener('mouseenter', () => {
                if (!canHover()) return;
                hoveredCategory = cat;
                syncHighlights();
            });

            btn.addEventListener('mouseleave', () => {
                if (!canHover()) return;
                if (hoveredCategory === cat) hoveredCategory = null;
                syncHighlights();
            });

            btn.addEventListener('click', (event) => {
                event.stopPropagation();
                selectedPill = null;
                selectedCategory = selectedCategory === cat ? null : cat;
                syncHighlights();
            });
        });

        // Clear pinned selection when clicking outside or pressing Escape
        document.addEventListener('click', (event) => {
            if (!cloud.contains(event.target)) {
                if (selectedPill || selectedCategory) {
                    selectedPill = null;
                    selectedCategory = null;
                    syncHighlights();
                }
            }
        });

        stage.addEventListener('click', (event) => {
            if (event.target === stage && (selectedPill || selectedCategory)) {
                selectedPill = null;
                selectedCategory = null;
                syncHighlights();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && (selectedPill || selectedCategory)) {
                selectedPill = null;
                selectedCategory = null;
                syncHighlights();
            }
        });

        // Reduced motion: keep static wrapped flex layout with full highlight interactivity
        if (reducedMotion) {
            pillEls.forEach((pillEl) => {
                pillEl.classList.remove('cursor-grab', 'active:cursor-grabbing');
                pillEl.classList.add('cursor-pointer');

                pillEl.addEventListener('mouseenter', () => {
                    if (!canHover()) return;
                    hoveredPill = pillEl;
                    syncHighlights();
                });

                pillEl.addEventListener('mouseleave', () => {
                    if (!canHover()) return;
                    if (hoveredPill === pillEl) hoveredPill = null;
                    syncHighlights();
                });

                pillEl.addEventListener('focus', () => {
                    focusedPill = pillEl;
                    syncHighlights();
                });

                pillEl.addEventListener('blur', () => {
                    if (focusedPill === pillEl) focusedPill = null;
                    syncHighlights();
                });

                pillEl.addEventListener('click', (event) => {
                    event.stopPropagation();
                    selectedCategory = null;
                    selectedPill = selectedPill === pillEl ? null : pillEl;
                    syncHighlights();
                });
            });
            setView(currentView);
            return;
        }

        // Physics-driven floating & bouncing pills
        const MIN_SPEED = 24;
        const MAX_AMBIENT_SPEED = 46;
        const MAX_THROW_SPEED = 320;
        const RESTITUTION = 0.92;

        stage.classList.remove('flex', 'flex-wrap', 'content-start', 'gap-2', 'p-4');
        stage.classList.add('h-96', 'sm:h-80');

        let stageW = stage.clientWidth;
        let stageH = stage.clientHeight;
        const getPadding = () => (stageW < 520 ? 8 : 12);
        const getGap = () => (stageW < 520 ? 4 : 8);

        const bodies = pillEls.map((el) => {
            el.classList.add('absolute', 'top-0', 'left-0', 'will-change-transform', 'z-10');
            const w = el.offsetWidth;
            const h = el.offsetHeight;
            const pad = getPadding();
            return {
                el,
                hw: w / 2,
                hh: h / 2,
                cx: w / 2 + pad,
                cy: h / 2 + pad,
                vx: 0,
                vy: 0,
                dragVx: 0,
                dragVy: 0,
            };
        });

        const clampBody = (b) => {
            const pad = getPadding();
            const minX = pad + b.hw;
            const maxX = Math.max(minX, stageW - pad - b.hw);
            const minY = pad + b.hh;
            const maxY = Math.max(minY, stageH - pad - b.hh);
            b.cx = Math.min(maxX, Math.max(minX, b.cx));
            b.cy = Math.min(maxY, Math.max(minY, b.cy));
        };

        const placeBodiesInitially = () => {
            // Shuffle order so categories are organically mixed across the stage
            const order = bodies.slice();
            for (let i = order.length - 1; i > 0; i -= 1) {
                const j = Math.floor(Math.random() * (i + 1));
                [order[i], order[j]] = [order[j], order[i]];
            }

            const pad = getPadding();
            const usableW = Math.max(120, stageW - pad * 2);
            const usableH = Math.max(120, stageH - pad * 2);
            const cols = Math.max(2, Math.ceil(Math.sqrt(order.length * (usableW / usableH))));
            const rows = Math.ceil(order.length / cols);
            const cellW = usableW / cols;
            const cellH = usableH / rows;

            order.forEach((b, idx) => {
                const col = idx % cols;
                const row = Math.floor(idx / cols);
                const jitterX = (Math.random() - 0.5) * cellW * 0.45;
                const jitterY = (Math.random() - 0.5) * cellH * 0.45;
                b.cx = pad + (col + 0.5) * cellW + jitterX;
                b.cy = pad + (row + 0.5) * cellH + jitterY;
                clampBody(b);

                const angle = Math.random() * Math.PI * 2;
                const speed = MIN_SPEED + Math.random() * (MAX_AMBIENT_SPEED - MIN_SPEED);
                b.vx = Math.cos(angle) * speed;
                b.vy = Math.sin(angle) * speed;
            });

            // Relax initial positions to eliminate overlaps
            const gap = getGap();
            for (let iter = 0; iter < 35; iter += 1) {
                for (let i = 0; i < bodies.length; i += 1) {
                    const a = bodies[i];
                    for (let j = i + 1; j < bodies.length; j += 1) {
                        const b = bodies[j];
                        const dx = b.cx - a.cx;
                        const dy = b.cy - a.cy;
                        const ox = a.hw + b.hw + gap - Math.abs(dx);
                        const oy = a.hh + b.hh + gap - Math.abs(dy);
                        if (ox > 0 && oy > 0) {
                            if (ox < oy) {
                                const dir = dx === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(dx);
                                a.cx -= dir * ox * 0.5;
                                b.cx += dir * ox * 0.5;
                            } else {
                                const dir = dy === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(dy);
                                a.cy -= dir * oy * 0.5;
                                b.cy += dir * oy * 0.5;
                            }
                            clampBody(a);
                            clampBody(b);
                        }
                    }
                }
            }
        };

        const renderBodies = () => {
            for (let i = 0; i < bodies.length; i += 1) {
                const b = bodies[i];
                const x = b.cx - b.hw;
                const y = b.cy - b.hh;
                b.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
            }
        };

        const isBodyHeld = (b) => b.el === draggedPill || b.el === hoveredPill || b.el === focusedPill;

        // Wire up hover, focus, tap/click, and drag/toss per pill
        bodies.forEach((body) => {
            const { el } = body;
            let activePointerId = null;
            let startClientX = 0;
            let startClientY = 0;
            let offsetX = 0;
            let offsetY = 0;
            let moved = false;
            let lastMoveTime = 0;
            let lastCx = 0;
            let lastCy = 0;

            el.addEventListener('mouseenter', () => {
                if (!canHover()) return;
                hoveredPill = el;
                syncHighlights();
            });

            el.addEventListener('mouseleave', () => {
                if (!canHover()) return;
                if (hoveredPill === el) hoveredPill = null;
                syncHighlights();
            });

            el.addEventListener('focus', () => {
                focusedPill = el;
                syncHighlights();
            });

            el.addEventListener('blur', () => {
                if (focusedPill === el) focusedPill = null;
                syncHighlights();
            });

            el.addEventListener('pointerdown', (event) => {
                if (event.button !== 0 && event.pointerType === 'mouse') return;
                event.stopPropagation();

                activePointerId = event.pointerId;
                el.setPointerCapture(event.pointerId);

                const rect = stage.getBoundingClientRect();
                const pointerX = event.clientX - rect.left;
                const pointerY = event.clientY - rect.top;

                startClientX = event.clientX;
                startClientY = event.clientY;
                offsetX = body.cx - pointerX;
                offsetY = body.cy - pointerY;
                moved = false;
                lastMoveTime = performance.now();
                lastCx = body.cx;
                lastCy = body.cy;
                body.dragVx = 0;
                body.dragVy = 0;

                draggedPill = el;
                syncHighlights();
            });

            el.addEventListener('pointermove', (event) => {
                if (activePointerId !== event.pointerId) return;

                const dist = Math.hypot(event.clientX - startClientX, event.clientY - startClientY);
                if (dist > 5) moved = true;
                if (!moved) return;

                const rect = stage.getBoundingClientRect();
                const nextCx = event.clientX - rect.left + offsetX;
                const nextCy = event.clientY - rect.top + offsetY;

                const now = performance.now();
                const dt = Math.max(0.008, (now - lastMoveTime) / 1000);

                body.cx = nextCx;
                body.cy = nextCy;
                clampBody(body);

                const instVx = (body.cx - lastCx) / dt;
                const instVy = (body.cy - lastCy) / dt;
                body.dragVx = body.dragVx * 0.4 + instVx * 0.6;
                body.dragVy = body.dragVy * 0.4 + instVy * 0.6;

                lastCx = body.cx;
                lastCy = body.cy;
                lastMoveTime = now;
            });

            const releasePointer = (event) => {
                if (activePointerId !== event.pointerId) return;
                activePointerId = null;

                if (el.hasPointerCapture(event.pointerId)) {
                    el.releasePointerCapture(event.pointerId);
                }

                if (draggedPill === el) draggedPill = null;

                if (moved) {
                    const speed = Math.hypot(body.dragVx, body.dragVy);
                    if (speed > 20) {
                        const clamped = Math.min(speed, MAX_THROW_SPEED);
                        body.vx = (body.dragVx / speed) * clamped;
                        body.vy = (body.dragVy / speed) * clamped;
                    }
                } else {
                    selectedCategory = null;
                    selectedPill = selectedPill === el ? null : el;
                }

                body.dragVx = 0;
                body.dragVy = 0;
                syncHighlights();
            };

            el.addEventListener('pointerup', releasePointer);
            el.addEventListener('pointercancel', releasePointer);

            // Keyboard activation (Enter / Space)
            el.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    selectedCategory = null;
                    selectedPill = selectedPill === el ? null : el;
                    syncHighlights();
                }
            });
        });

        placeBodiesInitially();
        renderBodies();

        // Re-measure pill sizes once webfonts finish loading
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                bodies.forEach((b) => {
                    b.hw = b.el.offsetWidth / 2;
                    b.hh = b.el.offsetHeight / 2;
                    clampBody(b);
                });
                renderBodies();
            });
        }

        // Keep pills proportionally distributed and inside bounds on stage resize
        if (typeof ResizeObserver !== 'undefined') {
            const resizeObserver = new ResizeObserver(() => {
                const newW = stage.clientWidth;
                const newH = stage.clientHeight;
                if (newW === 0 || newH === 0) return;
                const scaleX = stageW > 0 ? newW / stageW : 1;
                const scaleY = stageH > 0 ? newH / stageH : 1;
                stageW = newW;
                stageH = newH;
                bodies.forEach((b) => {
                    b.hw = b.el.offsetWidth / 2;
                    b.hh = b.el.offsetHeight / 2;
                    b.cx *= scaleX;
                    b.cy *= scaleY;
                    clampBody(b);
                });
                renderBodies();
            });
            resizeObserver.observe(stage);
        }

        // Animation loop (paused automatically when out of viewport or tab hidden)
        let rafId = null;
        let lastTime = 0;
        let isVisible = true;

        const step = (now) => {
            rafId = null;
            if (currentView !== 'cloud' || !isVisible || document.hidden) return;

            const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
            lastTime = now;

            const gap = getGap();

            // 1. Integrate positions & wall bounces
            for (let i = 0; i < bodies.length; i += 1) {
                const b = bodies[i];
                if (isBodyHeld(b)) continue;

                b.cx += b.vx * dt;
                b.cy += b.vy * dt;

                // Keep motion smooth: decay fast throws back to ambient speed, nudge slow pills
                const speed = Math.hypot(b.vx, b.vy);
                if (speed > MAX_AMBIENT_SPEED) {
                    const factor = Math.pow(0.22, dt);
                    const nextSpeed = Math.max(MAX_AMBIENT_SPEED, speed * factor);
                    b.vx = (b.vx / speed) * nextSpeed;
                    b.vy = (b.vy / speed) * nextSpeed;
                } else if (speed < MIN_SPEED) {
                    if (speed < 0.01) {
                        const angle = Math.random() * Math.PI * 2;
                        b.vx = Math.cos(angle) * MIN_SPEED;
                        b.vy = Math.sin(angle) * MIN_SPEED;
                    } else {
                        const nextSpeed = speed + (MIN_SPEED - speed) * Math.min(1, dt * 3);
                        b.vx = (b.vx / speed) * nextSpeed;
                        b.vy = (b.vy / speed) * nextSpeed;
                    }
                }

                // Wall bounces
                const pad = getPadding();
                const minX = pad + b.hw;
                const maxX = Math.max(minX, stageW - pad - b.hw);
                const minY = pad + b.hh;
                const maxY = Math.max(minY, stageH - pad - b.hh);

                if (b.cx < minX) {
                    b.cx = minX;
                    b.vx = Math.abs(b.vx) * RESTITUTION;
                } else if (b.cx > maxX) {
                    b.cx = maxX;
                    b.vx = -Math.abs(b.vx) * RESTITUTION;
                }

                if (b.cy < minY) {
                    b.cy = minY;
                    b.vy = Math.abs(b.vy) * RESTITUTION;
                } else if (b.cy > maxY) {
                    b.cy = maxY;
                    b.vy = -Math.abs(b.vy) * RESTITUTION;
                }
            }

            // 2. Pill-to-pill AABB collision resolution & elastic bounce
            for (let pass = 0; pass < 2; pass += 1) {
                for (let i = 0; i < bodies.length; i += 1) {
                    const a = bodies[i];
                    const aHeld = isBodyHeld(a);

                    for (let j = i + 1; j < bodies.length; j += 1) {
                        const b = bodies[j];
                        const bHeld = isBodyHeld(b);
                        if (aHeld && bHeld) continue;

                        const dx = b.cx - a.cx;
                        const dy = b.cy - a.cy;
                        const ox = a.hw + b.hw + gap - Math.abs(dx);
                        const oy = a.hh + b.hh + gap - Math.abs(dy);

                        if (ox <= 0 || oy <= 0) continue;

                        let nx = 0;
                        let ny = 0;
                        let overlap = 0;

                        if (ox < oy) {
                            nx = dx === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dx);
                            overlap = ox;
                        } else {
                            ny = dy === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dy);
                            overlap = oy;
                        }

                        if (aHeld) {
                            b.cx += nx * overlap;
                            b.cy += ny * overlap;
                            clampBody(b);

                            const avx = a.el === draggedPill ? a.dragVx * 0.35 : 0;
                            const avy = a.el === draggedPill ? a.dragVy * 0.35 : 0;
                            const rvn = (b.vx - avx) * nx + (b.vy - avy) * ny;
                            if (rvn < 0) {
                                b.vx -= (1 + RESTITUTION) * rvn * nx;
                                b.vy -= (1 + RESTITUTION) * rvn * ny;
                            }
                        } else if (bHeld) {
                            a.cx -= nx * overlap;
                            a.cy -= ny * overlap;
                            clampBody(a);

                            const bvx = b.el === draggedPill ? b.dragVx * 0.35 : 0;
                            const bvy = b.el === draggedPill ? b.dragVy * 0.35 : 0;
                            const rvn = (bvx - a.vx) * nx + (bvy - a.vy) * ny;
                            if (rvn < 0) {
                                a.vx += (1 + RESTITUTION) * rvn * nx;
                                a.vy += (1 + RESTITUTION) * rvn * ny;
                            }
                        } else {
                            a.cx -= nx * overlap * 0.5;
                            a.cy -= ny * overlap * 0.5;
                            b.cx += nx * overlap * 0.5;
                            b.cy += ny * overlap * 0.5;

                            const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                            if (rvn < 0) {
                                const impulse = ((1 + RESTITUTION) * rvn) / 2;
                                a.vx += impulse * nx;
                                a.vy += impulse * ny;
                                b.vx -= impulse * nx;
                                b.vy -= impulse * ny;
                            }
                        }
                    }
                }
            }

            renderBodies();
            rafId = requestAnimationFrame(step);
        };

        const startLoop = () => {
            if (currentView !== 'cloud' || rafId !== null || !isVisible || document.hidden) return;
            lastTime = 0;
            rafId = requestAnimationFrame(step);
        };

        const stopLoop = () => {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        };

        onViewChange = (view) => {
            if (view === 'cloud') {
                const newW = stage.clientWidth;
                const newH = stage.clientHeight;
                if (newW > 0 && newH > 0) {
                    const scaleX = stageW > 0 ? newW / stageW : 1;
                    const scaleY = stageH > 0 ? newH / stageH : 1;
                    stageW = newW;
                    stageH = newH;
                    bodies.forEach((b) => {
                        b.hw = b.el.offsetWidth / 2;
                        b.hh = b.el.offsetHeight / 2;
                        b.cx *= scaleX;
                        b.cy *= scaleY;
                        clampBody(b);
                    });
                    renderBodies();
                }
                startLoop();
            } else {
                stopLoop();
            }
        };

        if (typeof IntersectionObserver !== 'undefined') {
            const io = new IntersectionObserver((entries) => {
                isVisible = entries[0]?.isIntersecting ?? true;
                if (isVisible) startLoop();
                else stopLoop();
            }, { threshold: 0.05 });
            io.observe(stage);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopLoop();
            else startLoop();
        });

        setView(currentView);
    });
});
