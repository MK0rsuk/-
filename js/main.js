/* ==========================================================================
   Интерактивная логика сайта-визитки частного юриста
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Установка актуального года в футере
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // 2. Управление мобильным меню
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileMenu) {
                mobileMenu.classList.add('hidden');
            }
        });
    });

    // 3. Управление всплывающим окном записи на консультацию
    const consultationModal = document.getElementById('consultation-modal');
    const openConsultationBtns = document.querySelectorAll('[data-open-consultation]');
    const closeConsultationBtn = document.getElementById('close-consultation-x');
    const formFeedback = document.getElementById('form-feedback');

    function openConsultationModal(prefillText = '') {
        const issueField = document.getElementById('client-issue');
        if (issueField && prefillText) {
            issueField.value = prefillText;
        }
        if (formFeedback) {
            formFeedback.classList.add('hidden');
        }
        consultationModal?.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
            document.getElementById('client-name')?.focus();
        }, 100);
    }

    function closeConsultationModal() {
        consultationModal?.classList.add('hidden');
        document.body.style.overflow = '';
    }

    openConsultationBtns.forEach(btn => {
        btn.addEventListener('click', () => openConsultationModal());
    });

    closeConsultationBtn?.addEventListener('click', closeConsultationModal);

    consultationModal?.addEventListener('click', (e) => {
        if (e.target === consultationModal || e.target.parentElement === consultationModal) {
            closeConsultationModal();
        }
    });

    // Быстрый выбор услуги из карточки и открытие модального окна
    const serviceCards = document.querySelectorAll('[data-service]');
    serviceCards.forEach(card => {
        card.addEventListener('click', () => {
            const serviceName = card.getAttribute('data-service');
            const text = serviceName ? `Интересует консультация по направлению: ${serviceName}. ` : '';
            openConsultationModal(text);
        });
    });

    // 4. Обработка отправки формы заявки с валидацией
    const leadForm = document.getElementById('lead-form');

    if (leadForm && formFeedback) {
        leadForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const name = document.getElementById('client-name').value.trim();
            const phone = document.getElementById('client-phone').value.trim();
            const consent = document.getElementById('privacy-consent').checked;

            // Сброс предыдущих классов состояния
            formFeedback.classList.remove(
                'hidden',
                'bg-red-500/15', 'text-red-300', 'border-red-500/30',
                'bg-emerald-500/15', 'text-emerald-300', 'border-emerald-500/30'
            );

            if (!name || !phone) {
                formFeedback.classList.add('bg-red-500/15', 'text-red-300', 'border', 'border-red-500/30');
                formFeedback.textContent = 'Пожалуйста, укажите ваше имя и номер телефона для связи.';
                return;
            }

            if (!consent) {
                formFeedback.classList.add('bg-red-500/15', 'text-red-300', 'border', 'border-red-500/30');
                formFeedback.textContent = 'Необходимо подтвердить согласие на обработку персональных данных.';
                return;
            }

            // Успешная отправка заявки
            formFeedback.classList.add('bg-emerald-500/15', 'text-emerald-300', 'border', 'border-emerald-500/30');
            formFeedback.textContent = `Спасибо, ${name}! Ваша заявка принята. Я свяжусь с вами по номеру ${phone} в ближайшее время.`;
            leadForm.reset();
        });
    }

    // 5. Управление модальным окном политики конфиденциальности
    const privacyModal = document.getElementById('privacy-modal');
    const openTriggers = [
        document.getElementById('open-privacy-form'),
        document.getElementById('open-privacy-footer')
    ];
    const closeTriggers = [
        document.getElementById('close-privacy-x'),
        document.getElementById('close-privacy-btn')
    ];

    function openPrivacyModal() {
        privacyModal?.classList.remove('hidden');
    }

    function closePrivacyModal() {
        privacyModal?.classList.add('hidden');
    }

    openTriggers.forEach(btn => btn?.addEventListener('click', openPrivacyModal));
    closeTriggers.forEach(btn => btn?.addEventListener('click', closePrivacyModal));

    privacyModal?.addEventListener('click', (e) => {
        if (e.target === privacyModal) {
            closePrivacyModal();
        }
    });

    // Закрытие активных модальных окон по клавише Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (privacyModal && !privacyModal.classList.contains('hidden')) {
                closePrivacyModal();
            } else if (consultationModal && !consultationModal.classList.contains('hidden')) {
                closeConsultationModal();
            }
        }
    });
});