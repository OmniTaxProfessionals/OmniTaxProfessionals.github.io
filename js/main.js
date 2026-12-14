/* ============================================================
   OmniTax Professionals — main.js
   Handles: scroll animations, hero parallax, trust counters
   ============================================================ */

/* ── Scroll-reveal (Intersection Observer) ──────────────────── */
(function () {
    const elements = document.querySelectorAll('.animate-hidden');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
})();

/* ── Hero gradient parallax ─────────────────────────────────── */
(function () {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    const onScroll = () => {
        const scrolled = window.scrollY;
        if (scrolled < window.innerHeight * 1.5) {
            hero.style.setProperty('--parallax-offset', scrolled * 0.25 + 'px');
        }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
})();

/* Home journey: crossfade ambient layers as each chapter reaches the viewport. */
(function () {
    const main = document.querySelector('.page-home #main-content');
    if (!main) return;

    const sections = Array.from(main.querySelectorAll('[data-journey-scene]'));
    if (!sections.length) return;

    let scheduled = false;
    function updateScene() {
        scheduled = false;
        const focalPoint = window.innerHeight * 0.55;
        const active = sections.find((section) => {
            const bounds = section.getBoundingClientRect();
            return bounds.top <= focalPoint && bounds.bottom > focalPoint;
        });
        if (active && main.dataset.journeyScene !== active.dataset.journeyScene) {
            main.dataset.journeyScene = active.dataset.journeyScene;
        }
    }

    function scheduleUpdate() {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(updateScene);
    }

    updateScene();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
})();

/* ── Trust counter animation ─────────────────────────────────── */
(function () {
    function animateCounter(el) {
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        if (isNaN(target)) return;

        const duration = 1200;
        const startTime = performance.now();

        const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            el.textContent = Math.round(eased * target) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
    }

    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.5 }
    );

    counters.forEach((el) => observer.observe(el));
})();

/* ── Navbar — close mobile menu when returning to desktop width ── */
(function () {
    const NAV_DESKTOP_MIN = 1101;
    const mobileNav = document.getElementById('mobileNav');
    const navToggle = document.getElementById('navToggle');
    if (!mobileNav || !navToggle) return;

    function closeMobileNav() {
        mobileNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
    }

    window.addEventListener('resize', function () {
        if (window.innerWidth >= NAV_DESKTOP_MIN) closeMobileNav();
    }, { passive: true });
})();

/* ── Form character limits (contact & careers) ─────────────── */
(function () {
    const FORMS = ['#contactForm', '#careersForm'];

    function initCharLimits(form) {
        const fields = form.querySelectorAll('textarea[maxlength]');

        fields.forEach((field) => {
            const limit = field.maxLength;

            const counter = document.createElement('span');
            const counterId = `${field.id || field.name}-char-count`;
            counter.id = counterId;
            counter.className = 'contact-form__char-count';
            field.setAttribute('aria-describedby', counterId);

            const update = () => {
                const len = field.value.length;
                counter.textContent = `${len} / ${limit}`;
                counter.classList.toggle('contact-form__char-count--limit', len >= limit);
            };

            field.addEventListener('input', update);
            field.parentElement.appendChild(counter);
            update();
        });
    }

    FORMS.forEach((selector) => {
        const form = document.querySelector(selector);
        if (form) initCharLimits(form);
    });
})();
