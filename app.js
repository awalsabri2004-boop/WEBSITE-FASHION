/* ============================================================
   WEBFASHION — shared site behaviour
   Used by index.html and every page inside /HTML.
   ============================================================ */
(function () {
    'use strict';

    var header = document.querySelector('.navbar');
    var toggle = document.querySelector('.nav-toggle');
    var mobileMenu = document.getElementById('mobileMenu');
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Sticky header shadow ---------- */
    function updateHeader() {
        if (!header) return;
        header.classList.toggle('scrolled', window.scrollY > 8);
    }
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    /* ---------- Mobile menu ---------- */
    var menuOpen = false;

    function setMenu(open) {
        if (!mobileMenu || !toggle) return;
        menuOpen = open;
        mobileMenu.classList.toggle('is-open', open);
        toggle.classList.toggle('is-active', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.classList.toggle('menu-open', open);
    }

    if (toggle && mobileMenu) {
        toggle.addEventListener('click', function () {
            setMenu(!menuOpen);
        });

        mobileMenu.addEventListener('click', function (event) {
            if (event.target.closest('a')) setMenu(false);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') setMenu(false);
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 900) setMenu(false);
        });
    }

    /* ---------- Newsletter ---------- */
    var form = document.querySelector('.newsletter-form');

    if (form) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            var button = form.querySelector('button');
            var original = button.textContent;
            var email = form.querySelector('input[type="email"]');
            var status = form.parentElement.querySelector('.form-status');

            if (!status) {
                status = document.createElement('p');
                status.className = 'form-status';
                status.setAttribute('role', 'status');
                form.insertAdjacentElement('afterend', status);
            }

            button.disabled = true;
            button.textContent = 'Subscribing…';
            status.textContent = '';

            window.setTimeout(function () {
                button.textContent = 'Subscribed ✓';
                button.classList.add('is-success');
                status.textContent = 'Thanks! Your 10% code is on its way to ' + email.value + '.';
                form.reset();

                window.setTimeout(function () {
                    button.disabled = false;
                    button.textContent = original;
                    button.classList.remove('is-success');
                }, 3500);
            }, 600);
        });
    }

    /* ---------- Contact page (opens the visitor's email app) ---------- */
    var contactForm = document.querySelector('.contact-page-form');

    if (contactForm) {
        contactForm.addEventListener('submit', function (event) {
            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }

            var data = new FormData(contactForm);
            var address = 'hello@webfashion.my';
            var subject = encodeURIComponent(data.get('subject') || 'Website enquiry');
            var body = encodeURIComponent(
                'Name: ' + data.get('name') + '\n' +
                'Email: ' + data.get('email') + '\n\n' +
                data.get('message')
            );
            var status = contactForm.querySelector('.form-status');

            window.location.href = 'mailto:' + address + '?subject=' + subject + '&body=' + body;

            if (status) {
                status.textContent = 'Opening your email app… If nothing happens, write to ' + address + '.';
            }
        });
    }

    /* ---------- Reveal on scroll ---------- */
    var revealTargets = document.querySelectorAll(
        '.stats-bar, .about-inner, .collection-header, .women-spotlight, ' +
        '.shirt-card, .feature, .newsletter-inner, .footer-top, .info-panel, .detail-card'
    );

    if (revealTargets.length && 'IntersectionObserver' in window && !prefersReduced) {
        revealTargets.forEach(function (element) {
            element.classList.add('reveal');
        });

        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );

        revealTargets.forEach(function (element) {
            observer.observe(element);
        });
    }
})();
