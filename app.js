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

    /* ---------- Newsletter (delivered to the shop inbox) ---------- */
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

            var shop = window.WEBFASHION;

            if (!shop || !shop.send) {
                status.innerHTML = 'Email us at <a href="mailto:' + 'awal.sabri2004@gmail.com' +
                    '?subject=Newsletter%20signup">awal.sabri2004@gmail.com</a> to join.';
                button.disabled = false;
                button.textContent = original;
                return;
            }

            shop.send({
                _subject: 'Newsletter signup — WEBFASHION',
                _template: 'table',
                _captcha: 'false',
                _replyto: email.value,
                'Email': email.value,
                'Source': window.location.href
            }).then(function (ok) {
                button.disabled = false;

                if (ok) {
                    button.textContent = 'Subscribed ✓';
                    button.classList.add('is-success');
                    status.innerHTML = 'Thanks! Use code <strong>' + shop.config.promoCode +
                        '</strong> for ' + shop.config.promoPercent + '% off your first order.';
                    form.reset();
                    window.setTimeout(function () {
                        button.textContent = original;
                        button.classList.remove('is-success');
                    }, 4000);
                } else {
                    button.textContent = original;
                    status.innerHTML = 'Couldn’t send automatically. Email <a href="mailto:' + shop.config.email +
                        '?subject=Newsletter%20signup">' + shop.config.email + '</a> to join.';
                }
            });
        });
    }

    /* ---------- Contact page (delivered to the shop inbox) ---------- */
    var contactForm = document.querySelector('.contact-page-form');

    if (contactForm) {
        contactForm.addEventListener('submit', function (event) {
            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }

            var data = new FormData(contactForm);
            var status = contactForm.querySelector('.form-status');
            var button = contactForm.querySelector('button[type="submit"]');
            var original = button.textContent;
            var shop = window.WEBFASHION;
            var address = (shop && shop.config.email) || 'awal.sabri2004@gmail.com';
            var body = 'Name: ' + data.get('name') + '\n' +
                'Email: ' + data.get('email') + '\n\n' +
                data.get('message');
            var mailto = 'mailto:' + address +
                '?subject=' + encodeURIComponent(data.get('subject') || 'Website enquiry') +
                '&body=' + encodeURIComponent(body);

            if (!shop || !shop.send) {
                window.location.href = mailto;
                if (status) status.textContent = 'Opening your email app… If nothing happens, write to ' + address + '.';
                return;
            }

            button.disabled = true;
            button.textContent = 'Sending…';
            if (status) status.textContent = '';

            shop.send({
                _subject: 'Website enquiry — WEBFASHION',
                _template: 'table',
                _captcha: 'false',
                _replyto: String(data.get('email') || ''),
                'Name': String(data.get('name') || ''),
                'Email': String(data.get('email') || ''),
                'Subject': String(data.get('subject') || 'Website enquiry'),
                'Message': String(data.get('message') || ''),
                'Page': window.location.href
            }).then(function (ok) {
                button.disabled = false;
                button.textContent = original;

                if (!status) return;

                if (ok) {
                    status.innerHTML = 'Message sent ✓ We’ll reply within one business day.';
                    contactForm.reset();
                } else {
                    status.innerHTML = 'Couldn’t send automatically. <a href="' + mailto +
                        '">Send it from your email app</a> or write to ' + address + '.';
                }
            });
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
