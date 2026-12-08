document.addEventListener('DOMContentLoaded', () => {
    // 1. Актуальный год в футере
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // 2. Плавная анимация появления элементов при загрузке и скролле
    const initScrollAnimations = () => {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const sections = document.querySelectorAll('section');

        if (prefersReducedMotion) return;

        // Первый экран (Hero) — каскадное появление сразу при загрузке
        const heroSection = sections[0];
        if (heroSection) {
            const heroElements = [
                heroSection.querySelector('.inline-flex'),
                heroSection.querySelector('h1'),
                heroSection.querySelector('p'),
                ...heroSection.querySelectorAll('.grid.grid-cols-1.sm\\:grid-cols-3 > div'),
                heroSection.querySelector('.flex.flex-col.sm\\:flex-row'),
                heroSection.querySelector('.lg\\:col-span-5')
            ].filter(Boolean);

            heroElements.forEach((el, idx) => {
                el.classList.add('reveal-item');
                if (idx === heroElements.length - 1) {
                    el.classList.add('reveal-scale');
                }
                el.style.transitionDelay = `${idx * 90}ms`;
            });

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    heroElements.forEach((el) => el.classList.add('is-visible'));
                    setTimeout(() => {
                        heroElements.forEach((el) => {
                            el.style.transitionDelay = '';
                        });
                    }, 1200);
                });
            });
        }

        // Остальные секции при прокрутке — строгая последовательная очередь
        const animatedTargets = [];
        sections.forEach((section, index) => {
            if (index === 0) return;

            // Сначала заголовок и вводный текст секции
            const introElements = section.querySelectorAll(
                ':scope > div > div:first-child span, :scope > div > div:first-child h2, :scope > div > div:first-child p, :scope > div > div:first-child a, :scope > div > div:first-child button'
            );
            introElements.forEach((el) => {
                if (!el.classList.contains('reveal-item')) {
                    el.classList.add('reveal-item');
                    animatedTargets.push(el);
                }
            });

            // Затем подзаголовки (например, «Также решаю»)
            const subHeadings = section.querySelectorAll('h3');
            subHeadings.forEach((h3) => {
                if (
                    !h3.closest('.banner-tile') &&
                    !h3.closest('.rounded-xl') &&
                    !h3.closest('.rounded-2xl') &&
                    !h3.classList.contains('reveal-item')
                ) {
                    h3.classList.add('reveal-item');
                    animatedTargets.push(h3);
                }
            });

            // Затем все карточки в сетках строго по порядку слева направо и сверху вниз
            const grids = section.querySelectorAll('.grid');
            grids.forEach((grid) => {
                const cards = Array.from(grid.children).filter(
                    (child) => !child.classList.contains('reveal-item')
                );
                cards.forEach((card) => {
                    card.classList.add('reveal-item');
                    animatedTargets.push(card);
                });
            });
        });

        if ('IntersectionObserver' in window) {
            const revealQueue = [];
            let isQueueRunning = false;
            const STEP_DELAY = 110; // Пауза (мс) между появлением каждого следующего блока

            const processQueue = () => {
                if (revealQueue.length === 0) {
                    isQueueRunning = false;
                    return;
                }

                isQueueRunning = true;
                const nextElement = revealQueue.shift();
                nextElement.classList.add('is-visible');

                setTimeout(processQueue, STEP_DELAY);
            };

            const observer = new IntersectionObserver(
                (entries, obs) => {
                    // Сортируем элементы, попавшие в экран одновременно, строго сверху вниз и слева направо
                    const visibleEntries = entries
                        .filter((entry) => entry.isIntersecting)
                        .sort((a, b) => {
                            const rectA = a.boundingClientRect;
                            const rectB = b.boundingClientRect;
                            if (Math.abs(rectA.top - rectB.top) > 15) {
                                return rectA.top - rectB.top;
                            }
                            return rectA.left - rectB.left;
                        });

                    visibleEntries.forEach((entry) => {
                        obs.unobserve(entry.target);
                        if (!revealQueue.includes(entry.target)) {
                            revealQueue.push(entry.target);
                        }
                    });

                    if (!isQueueRunning && revealQueue.length > 0) {
                        processQueue();
                    }
                },
                {
                    threshold: 0.08,
                    rootMargin: '0px 0px -20px 0px'
                }
            );

            animatedTargets.forEach((el) => observer.observe(el));
        } else {
            animatedTargets.forEach((el) => el.classList.add('is-visible'));
        }
    };

    initScrollAnimations();

    // 3. Мобильное меню
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });

        mobileLinks.forEach((link) => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }

    // 4. Модальное окно записи на консультацию
    const consultationModal = document.getElementById('consultation-modal');
    const closeConsultationBtn = document.getElementById('close-consultation-x');
    const openConsultationTriggers = document.querySelectorAll('[data-open-consultation]');
    const serviceCards = document.querySelectorAll('[data-service]');
    const nameInput = document.getElementById('client-name');
    const phoneInput = document.getElementById('client-phone');
    const issueInput = document.getElementById('client-issue');
    const formFeedback = document.getElementById('form-feedback');

    const updateBodyScroll = () => {
        const privacyModal = document.getElementById('privacy-modal');
        const isConsultationOpen = consultationModal && !consultationModal.classList.contains('hidden');
        const isPrivacyOpen = privacyModal && !privacyModal.classList.contains('hidden');
        document.body.style.overflow = (isConsultationOpen || isPrivacyOpen) ? 'hidden' : '';
    };

    const openConsultationModal = (serviceTitle = '') => {
        if (!consultationModal) return;

        if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
            mobileMenu.classList.add('hidden');
        }

        if (formFeedback) {
            formFeedback.classList.add('hidden');
            formFeedback.textContent = '';
        }

        if (serviceTitle && issueInput) {
            issueInput.value = `Направление: ${serviceTitle}. `;
        }

        consultationModal.classList.remove('hidden');
        updateBodyScroll();

        setTimeout(() => {
            if (nameInput) nameInput.focus();
        }, 80);
    };

    const closeConsultationModal = () => {
        if (!consultationModal) return;
        consultationModal.classList.add('hidden');
        updateBodyScroll();
    };

    openConsultationTriggers.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openConsultationModal();
        });
    });

    serviceCards.forEach((card) => {
        card.addEventListener('click', () => {
            const serviceTitle = card.getAttribute('data-service') || '';
            openConsultationModal(serviceTitle);
        });
    });

    if (closeConsultationBtn) {
        closeConsultationBtn.addEventListener('click', closeConsultationModal);
    }

    if (consultationModal) {
        consultationModal.addEventListener('click', (e) => {
            if (e.target === consultationModal || e.target === consultationModal.firstElementChild) {
                closeConsultationModal();
            }
        });
    }

    // 5. Модальное окно Политики конфиденциальности
    const privacyModal = document.getElementById('privacy-modal');
    const openPrivacyFooter = document.getElementById('open-privacy-footer');
    const openPrivacyForm = document.getElementById('open-privacy-form');
    const closePrivacyX = document.getElementById('close-privacy-x');
    const closePrivacyBtn = document.getElementById('close-privacy-btn');

    const openPrivacyModal = (e) => {
        if (e) e.preventDefault();
        if (!privacyModal) return;
        privacyModal.classList.remove('hidden');
        updateBodyScroll();
    };

    const closePrivacyModal = () => {
        if (!privacyModal) return;
        privacyModal.classList.add('hidden');
        updateBodyScroll();
    };

    if (openPrivacyFooter) openPrivacyFooter.addEventListener('click', openPrivacyModal);
    if (openPrivacyForm) openPrivacyForm.addEventListener('click', openPrivacyModal);
    if (closePrivacyX) closePrivacyX.addEventListener('click', closePrivacyModal);
    if (closePrivacyBtn) closePrivacyBtn.addEventListener('click', closePrivacyModal);

    if (privacyModal) {
        privacyModal.addEventListener('click', (e) => {
            if (e.target === privacyModal) {
                closePrivacyModal();
            }
        });
    }

    // Закрытие активных модальных окон по клавише Esc
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (privacyModal && !privacyModal.classList.contains('hidden')) {
                closePrivacyModal();
            } else if (consultationModal && !consultationModal.classList.contains('hidden')) {
                closeConsultationModal();
            }
        }
    });

    // 6. Маска российского номера телефона (+7)
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            let digits = e.target.value.replace(/\D/g, '');
            if (!digits) {
                e.target.value = '';
                return;
            }
            if (digits[0] === '8' || digits[0] === '7') {
                digits = '7' + digits.slice(1);
            } else {
                digits = '7' + digits;
            }
            digits = digits.slice(0, 11);

            let formatted = '+7';
            if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
            if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
            if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
            if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);

            e.target.value = formatted;
        });
    }

    // 7. Валидация и отправка формы заявки
    const leadForm = document.getElementById('lead-form');
    const consentCheckbox = document.getElementById('privacy-consent');

    const showFeedback = (message, isError = false) => {
        if (!formFeedback) return;
        formFeedback.textContent = message;
        formFeedback.classList.remove(
            'hidden',
            'bg-red-500/15',
            'border',
            'border-red-500/30',
            'text-red-300',
            'bg-emerald-500/15',
            'border-emerald-500/30',
            'text-emerald-300'
        );

        if (isError) {
            formFeedback.classList.add('bg-red-500/15', 'border', 'border-red-500/30', 'text-red-300');
        } else {
            formFeedback.classList.add('bg-emerald-500/15', 'border', 'border-emerald-500/30', 'text-emerald-300');
        }
    };

    if (leadForm) {
        leadForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const nameVal = nameInput ? nameInput.value.trim() : '';
            const phoneDigits = phoneInput ? phoneInput.value.replace(/\D/g, '') : '';
            const isConsented = consentCheckbox ? consentCheckbox.checked : true;

            if (nameVal.length < 2) {
                showFeedback('Пожалуйста, укажите ваше имя.', true);
                if (nameInput) nameInput.focus();
                return;
            }

            if (phoneDigits.length < 11) {
                showFeedback('Пожалуйста, введите корректный номер телефона (11 цифр).', true);
                if (phoneInput) phoneInput.focus();
                return;
            }

            if (!isConsented) {
                showFeedback('Необходимо согласие на обработку персональных данных.', true);
                return;
            }

            const submitBtn = leadForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'ОТПРАВКА ЗАЯВКИ...';

            setTimeout(() => {
                showFeedback(`Спасибо, ${nameVal}! Ваша заявка принята — свяжусь с вами в ближайшее время.`);
                leadForm.reset();
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;

                setTimeout(() => {
                    closeConsultationModal();
                }, 2200);
            }, 600);
        });
    }
});
