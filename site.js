/* ============================================================
   WEBFASHION — shop, search and checkout
   Loaded before app.js on every shopping page.
   ------------------------------------------------------------
   To go live, change the values in CONFIG below:
     email    = where newsletter, contact and order messages go
     whatsapp = your number in international format, digits only
                (e.g. '60123456789'). Leave empty to use email.
   Forms are delivered by FormSubmit (free). The first message
   sends an activation link to that email — click it once.
   ============================================================ */
window.WEBFASHION_CONFIG = {
    email: 'awal.sabri2004@gmail.com',
    whatsapp: '',
    formEndpoint: 'https://formsubmit.co/ajax/awal.sabri2004@gmail.com',
    freeShippingFrom: 150,
    currency: 'RM',
    promoCode: 'FASHION10',
    promoPercent: 10
};

(function () {
    'use strict';

    var CONFIG = window.WEBFASHION_CONFIG;
    var storageKey = 'webfashion-cart-v1';
    var promoKey = 'webfashion-promo-v1';
    var isSubpage = /\/HTML\//.test(window.location.pathname);
    var base = isSubpage ? '../' : '';

    /* ---------- Catalogue ---------- */
    var products = [
        { id: 'mens-front', name: 'Classic Front Fit', category: 'Men', price: 79, image: 'IMAGE/MAN/MAN FASHION.jpg', page: 'HTML/MENS.html', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
        { id: 'mens-side', name: 'Structured Side Profile', category: 'Men', price: 85, image: 'IMAGE/MAN/MAN FASHION LEFT.jpg', page: 'HTML/MENS.html', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
        { id: 'mens-back', name: 'Refined Back Detail', category: 'Men', price: 89, image: 'IMAGE/MAN/MAN FASHION BACK.jpg', page: 'HTML/MENS.html', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
        { id: 'mens-comfort', name: 'Everyday Comfort Fit', category: 'Men', price: 79, image: 'IMAGE/MAN/MAN FASHION RIGHT.jpg', page: 'HTML/MENS.html', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
        { id: 'women-urban', name: 'Urban Comfort Set', category: 'Women', price: 89, image: 'IMAGE/WOMEN/WOMEN FASHION NEW ARR.jpg', page: 'HTML/WOMEN.html', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
        { id: 'women-timeless', name: 'Timeless Everyday Look', category: 'Women', price: 95, image: 'IMAGE/WOMEN/WOMEN FASHION.jpg', page: 'HTML/WOMEN.html', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
        { id: 'women-evening', name: 'Refined Evening Edit', category: 'Women', price: 119, image: 'IMAGE/WOMEN/WOMEN FASHION NEW ARR.jpg', page: 'HTML/WOMEN.html', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
        { id: 'women-weekend', name: 'Weekend Ease Look', category: 'Women', price: 79, image: 'IMAGE/WOMEN/WOMEN FASHION.jpg', page: 'HTML/WOMEN.html', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
        { id: 'kids-classic', name: 'Classic Play Set', category: 'Kids', price: 59, image: 'IMAGE/KIDS/KIDS FASHION.jpg', page: 'HTML/KIDS.html', sizes: ['2-4Y', '5-6Y', '7-8Y', '9-10Y', '11-12Y'] },
        { id: 'kids-cat', name: 'Cool Cat Tee', category: 'Kids', price: 65, image: 'IMAGE/KIDS/KIDS FASHION CAT.jpg', page: 'HTML/KIDS.html', sizes: ['2-4Y', '5-6Y', '7-8Y', '9-10Y', '11-12Y'] },
        { id: 'kids-nailong', name: 'Nailong Fun Look', category: 'Kids', price: 69, image: 'IMAGE/KIDS/KIDS FASHION NAILONG.jpg', page: 'HTML/KIDS.html', sizes: ['2-4Y', '5-6Y', '7-8Y', '9-10Y', '11-12Y'] },
        { id: 'kids-peanuts', name: 'Peanuts Weekend Tee', category: 'Kids', price: 62, image: 'IMAGE/KIDS/KIDS FASHION PEANUTS.jpg', page: 'HTML/KIDS.html', sizes: ['2-4Y', '5-6Y', '7-8Y', '9-10Y', '11-12Y'] },
        { id: 'na-white', name: 'Classic White Shirt', category: 'New Arrival', price: 89, image: 'IMAGE/MAN/MAN FASHION.jpg', page: 'HTML/NEW ARRIVAL.html', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
        { id: 'na-linen', name: 'Relaxed Linen Shirt', category: 'New Arrival', price: 99, image: 'IMAGE/MAN/MAN FASHION LEFT.jpg', page: 'HTML/NEW ARRIVAL.html', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
        { id: 'na-office', name: 'Structured Office Shirt', category: 'New Arrival', price: 109, image: 'IMAGE/MAN/MAN FASHION BACK.jpg', page: 'HTML/NEW ARRIVAL.html', sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
        { id: 'na-weekend', name: 'Weekend Casual Shirt', category: 'New Arrival', price: 79, image: 'IMAGE/MAN/MAN FASHION RIGHT.jpg', page: 'HTML/NEW ARRIVAL.html', sizes: ['S', 'M', 'L', 'XL', 'XXL'] }
    ];

    var productById = {};
    products.forEach(function (product) {
        productById[product.id] = product;
    });

    function money(value) {
        return CONFIG.currency + ' ' + Number(value).toFixed(2);
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    /* ---------- Sending forms / orders ---------- */
    function send(payload) {
        var url = CONFIG.formEndpoint || ('https://formsubmit.co/ajax/' + CONFIG.email);
        var controller = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = controller
            ? window.setTimeout(function () { controller.abort(); }, 7000)
            : null;
        return fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
            signal: controller ? controller.signal : undefined
        })
            .then(function (response) {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.json();
            })
            .then(function (data) {
                if (timer) window.clearTimeout(timer);
                if (data && (data.success === true || data.success === 'true')) return true;
                throw new Error('Not accepted');
            })
            .catch(function () {
                if (timer) window.clearTimeout(timer);
                return false;
            });
    }

    function whatsappLink(text) {
        var number = String(CONFIG.whatsapp || '').replace(/\D/g, '');
        if (!number) return '';
        return 'https://wa.me/' + number + '?text=' + encodeURIComponent(text);
    }

    function promoValue() {
        var raw = '';
        try {
            raw = window.localStorage.getItem(promoKey) || '';
        } catch (error) {
            raw = '';
        }
        return raw === CONFIG.promoCode ? raw : '';
    }

    function savePromo(code) {
        promo = code;
        try {
            if (code) window.localStorage.setItem(promoKey, code);
            else window.localStorage.removeItem(promoKey);
        } catch (error) {
            /* storage may be blocked — promo still works in memory */
        }
    }

    /* ---------- Cart state ---------- */
    var cart = [];
    var promo = promoValue();

    function loadCart() {
        try {
            var saved = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
            if (!Array.isArray(saved)) return;
            cart = saved
                .filter(function (line) {
                    return line && productById[line.id] && line.qty > 0;
                })
                .map(function (line) {
                    return {
                        id: line.id,
                        size: String(line.size || ''),
                        qty: Math.min(10, Math.max(1, parseInt(line.qty, 10) || 1))
                    };
                });
        } catch (error) {
            cart = [];
        }
    }

    function saveCart() {
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(cart));
        } catch (error) {
            /* storage can be blocked in private modes — cart still works in memory */
        }
    }

    function cartCount() {
        return cart.reduce(function (total, line) {
            return total + line.qty;
        }, 0);
    }

    function cartSubtotal() {
        return cart.reduce(function (total, line) {
            return total + productById[line.id].price * line.qty;
        }, 0);
    }

    function cartDiscount() {
        return promo ? cartSubtotal() * (CONFIG.promoPercent / 100) : 0;
    }

    function cartTotal() {
        return cartSubtotal() - cartDiscount();
    }

    function orderLines() {
        return cart.map(function (line, index) {
            var product = productById[line.id];
            return (index + 1) + '. ' + product.name +
                (line.size ? ' — Size ' + line.size : '') +
                ' × ' + line.qty +
                ' — ' + money(product.price * line.qty);
        }).join('\n');
    }

    function orderText() {
        var text =
            'NEW ORDER — WEBFASHION\n\n' +
            orderLines() + '\n\n' +
            'Subtotal: ' + money(cartSubtotal()) + '\n';
        if (promo) text += 'Discount (' + promo + '): -' + money(cartDiscount()) + '\n';
        text += 'Total: ' + money(cartTotal()) + '\n\n' +
            'Name:\nPhone / WhatsApp:\nEmail:\nDelivery address:\nNotes:';
        return text;
    }

    /* ---------- Build the drawer, search overlay and toast ---------- */
    var drawerHtml = '' +
        '<div class="cart-backdrop" data-cart-close hidden></div>' +
        '<aside class="cart-drawer" id="cartDrawer" role="dialog" aria-modal="true" aria-label="Shopping bag" aria-hidden="true">' +
        '  <div class="cart-head">' +
        '    <h2>Your Bag <span class="cart-head-count" data-cart-head-count></span></h2>' +
        '    <button type="button" class="cart-close" data-cart-close aria-label="Close bag">&times;</button>' +
        '  </div>' +
        '  <div class="cart-ship" data-cart-ship hidden>' +
        '    <p data-ship-message></p>' +
        '    <div class="ship-bar"><i data-ship-bar></i></div>' +
        '  </div>' +
        '  <div class="cart-body">' +
        '    <div class="cart-items" data-cart-items></div>' +
        '    <div class="cart-empty" data-cart-empty>' +
        '      <p>Your bag is empty.</p>' +
        '      <a class="btn btn-outline" href="' + base + 'HTML/NEW ARRIVAL.html">Shop New Arrivals</a>' +
        '    </div>' +
        '  </div>' +
        '  <div class="cart-foot" data-cart-foot hidden>' +
        '    <div class="cart-promo">' +
        '      <label class="visually-hidden" for="cartPromo">Promo code</label>' +
        '      <input id="cartPromo" type="text" data-promo-input placeholder="Promo code (FASHION10)" autocomplete="off">' +
        '      <button type="button" data-promo-apply>Apply</button>' +
        '    </div>' +
        '    <p class="cart-promo-status" data-promo-status role="status"></p>' +
        '    <div class="cart-total"><span>Subtotal</span><strong data-cart-subtotal>RM 0.00</strong></div>' +
        '    <div class="cart-total cart-discount" data-cart-discount hidden><span>Discount</span><strong data-discount-value></strong></div>' +
        '    <div class="cart-total cart-grand"><span>Total</span><strong data-cart-total>RM 0.00</strong></div>' +
        '    <p class="cart-note">Shipping and payment are confirmed when we reply to your order.</p>' +
        '    <button type="button" class="btn btn-dark cart-checkout" data-cart-checkout>Checkout</button>' +
        '    <button type="button" class="cart-clear" data-cart-clear>Clear bag</button>' +
        '  </div>' +
        '  <form class="cart-checkout-form" data-checkout-form hidden>' +
        '    <h3>Delivery details</h3>' +
        '    <p class="cart-checkout-note">Send your order request — we&rsquo;ll reply to confirm stock, delivery and payment.</p>' +
        '    <label>Full name<input name="name" type="text" autocomplete="name" required></label>' +
        '    <label>Phone / WhatsApp<input name="phone" type="tel" autocomplete="tel" required></label>' +
        '    <label>Email<input name="email" type="email" autocomplete="email" required></label>' +
        '    <label>Delivery address<textarea name="address" rows="3" autocomplete="street-address" required></textarea></label>' +
        '    <label>Notes (optional)<textarea name="notes" rows="2"></textarea></label>' +
        '    <p class="cart-checkout-summary" data-checkout-summary></p>' +
        '    <button type="submit" class="btn btn-dark">Send order request</button>' +
        '    <button type="button" class="cart-clear" data-checkout-back>Back to bag</button>' +
        '    <p class="form-status" data-checkout-status role="status"></p>' +
        '  </form>' +
        '  <div class="cart-success" data-cart-success hidden>' +
        '    <p class="cart-success-icon" aria-hidden="true">✓</p>' +
        '    <h3>Order request sent</h3>' +
        '    <p data-success-text></p>' +
        '    <p class="cart-note">If you don&rsquo;t hear from us within one business day, email ' + escapeHtml(CONFIG.email) + '.</p>' +
        '    <button type="button" class="btn btn-dark" data-cart-close>Continue shopping</button>' +
        '  </div>' +
        '</aside>' +
        '<div class="search-overlay" id="searchOverlay" role="dialog" aria-modal="true" aria-label="Search products" aria-hidden="true">' +
        '  <div class="search-panel">' +
        '    <div class="search-head">' +
        '      <input type="search" class="search-input" data-search-input placeholder="Search shirts, outfits, collections…" aria-label="Search products" autocomplete="off">' +
        '      <button type="button" class="search-close" data-search-close aria-label="Close search">&times;</button>' +
        '    </div>' +
        '    <div class="search-results" data-search-results></div>' +
        '    <p class="search-hint" data-search-hint>Try “shirt”, “linen”, “kids” or “women”.</p>' +
        '  </div>' +
        '</div>' +
        '<div class="toast" data-toast role="status" aria-live="polite"></div>';

    var cartElements = {};

    function buildUi() {
        var holder = document.createElement('div');
        holder.innerHTML = drawerHtml;
        while (holder.firstChild) document.body.appendChild(holder.firstChild);

        cartElements = {
            drawer: document.getElementById('cartDrawer'),
            backdrop: document.querySelector('.cart-backdrop'),
            items: document.querySelector('[data-cart-items]'),
            empty: document.querySelector('[data-cart-empty]'),
            foot: document.querySelector('[data-cart-foot]'),
            body: document.querySelector('.cart-body'),
            total: document.querySelector('[data-cart-total]'),
            subtotal: document.querySelector('[data-cart-subtotal]'),
            discountRow: document.querySelector('[data-cart-discount]'),
            discountValue: document.querySelector('[data-discount-value]'),
            headCount: document.querySelector('[data-cart-head-count]'),
            ship: document.querySelector('[data-cart-ship]'),
            shipMessage: document.querySelector('[data-ship-message]'),
            shipBar: document.querySelector('[data-ship-bar]'),
            promoInput: document.querySelector('[data-promo-input]'),
            promoStatus: document.querySelector('[data-promo-status]'),
            toast: document.querySelector('[data-toast]'),
            search: document.getElementById('searchOverlay'),
            searchInput: document.querySelector('[data-search-input]'),
            searchResults: document.querySelector('[data-search-results]'),
            searchHint: document.querySelector('[data-search-hint]'),
            checkoutForm: document.querySelector('[data-checkout-form]'),
            checkoutSummary: document.querySelector('[data-checkout-summary]'),
            checkoutStatus: document.querySelector('[data-checkout-status]'),
            success: document.querySelector('[data-cart-success]'),
            successText: document.querySelector('[data-success-text]')
        };

        /* Header + mobile cart buttons */
        document.querySelectorAll('[data-cart-open]').forEach(function (button) {
            button.addEventListener('click', openCart);
        });

        document.querySelectorAll('[data-search-open]').forEach(function (button) {
            button.addEventListener('click', openSearch);
        });

        cartElements.backdrop.addEventListener('click', closeCart);

        cartElements.drawer.querySelectorAll('[data-cart-close]').forEach(function (button) {
            button.addEventListener('click', closeCart);
        });

        cartElements.items.addEventListener('click', function (event) {
            var action = event.target.closest('[data-cart-action]');
            if (!action) return;
            var row = action.closest('[data-line]');
            if (!row) return;
            removeLine(row.getAttribute('data-line'), row.getAttribute('data-size'));
        });

        cartElements.items.addEventListener('change', function (event) {
            var select = event.target.closest('[data-qty]');
            if (!select) return;
            var row = select.closest('[data-line]');
            if (row) setQty(row.getAttribute('data-line'), row.getAttribute('data-size'), parseInt(select.value, 10));
        });

        document.querySelector('[data-cart-checkout]').addEventListener('click', openCheckout);
        document.querySelector('[data-checkout-back]').addEventListener('click', closeCheckout);
        document.querySelector('[data-cart-clear]').addEventListener('click', function () {
            cart = [];
            savePromo('');
            saveCart();
            renderCart();
            showToast('Bag cleared');
        });

        document.querySelector('[data-promo-apply]').addEventListener('click', applyPromo);
        cartElements.promoInput.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                applyPromo();
            }
        });

        cartElements.checkoutForm.addEventListener('submit', submitOrder);

        document.querySelector('[data-search-close]').addEventListener('click', closeSearch);
        cartElements.search.addEventListener('click', function (event) {
            if (event.target === cartElements.search) closeSearch();
        });
        cartElements.searchInput.addEventListener('input', renderSearch);

        document.addEventListener('keydown', function (event) {
            if (event.key !== 'Escape') return;
            if (cartElements.search.classList.contains('is-open')) closeSearch();
            else if (cartElements.drawer.classList.contains('is-open')) closeCart();
        });
    }

    /* ---------- Cart rendering ---------- */
    function renderCart() {
        var count = cartCount();
        var subtotal = cartSubtotal();
        var discount = cartDiscount();
        var total = cartTotal();

        document.querySelectorAll('[data-cart-count]').forEach(function (badge) {
            badge.textContent = String(count);
            badge.classList.toggle('is-empty', count === 0);
        });

        document.querySelectorAll('[data-cart-open]').forEach(function (button) {
            button.setAttribute('aria-label', 'Shopping bag, ' + count + (count === 1 ? ' item' : ' items'));
        });

        if (cartElements.headCount) cartElements.headCount.textContent = count ? '(' + count + ')' : '';

        if (!cart.length) {
            cartElements.items.innerHTML = '';
            cartElements.empty.hidden = false;
            cartElements.foot.hidden = true;
            cartElements.ship.hidden = true;
            return;
        }

        cartElements.empty.hidden = true;
        cartElements.foot.hidden = false;
        cartElements.ship.hidden = false;

        cartElements.items.innerHTML = cart
            .map(function (line) {
                var product = productById[line.id];
                var qtyOptions = '';
                for (var i = 1; i <= 10; i++) {
                    qtyOptions += '<option value="' + i + '"' + (i === line.qty ? ' selected' : '') + '>' + i + '</option>';
                }
                return '' +
                    '<div class="cart-line" data-line="' + product.id + '" data-size="' + escapeHtml(line.size) + '">' +
                    '  <img src="' + base + product.image + '" alt="' + escapeHtml(product.name) + '" loading="lazy">' +
                    '  <div class="cart-line-info">' +
                    '    <p class="cart-line-name">' + escapeHtml(product.name) + '</p>' +
                    '    <p class="cart-line-meta">' + escapeHtml(product.category) + (line.size ? ' · Size ' + escapeHtml(line.size) : '') + '</p>' +
                    '    <div class="cart-line-controls">' +
                    '      <label class="visually-hidden" for="qty-' + product.id + '-' + escapeHtml(line.size) + '">Quantity</label>' +
                    '      <select class="cart-qty" data-qty id="qty-' + product.id + '-' + escapeHtml(line.size) + '">' + qtyOptions + '</select>' +
                    '      <button type="button" class="cart-remove" data-cart-action="remove">Remove</button>' +
                    '    </div>' +
                    '  </div>' +
                    '  <span class="cart-line-price">' + money(product.price * line.qty) + '</span>' +
                    '</div>';
            })
            .join('');

        cartElements.subtotal.textContent = money(subtotal);
        cartElements.total.textContent = money(total);

        if (discount > 0) {
            cartElements.discountRow.hidden = false;
            cartElements.discountValue.textContent = '-' + money(discount);
        } else {
            cartElements.discountRow.hidden = true;
        }

        if (promo) {
            cartElements.promoStatus.textContent = CONFIG.promoPercent + '% off applied with ' + promo + '.';
            cartElements.promoStatus.classList.add('is-ok');
        }

        var remaining = CONFIG.freeShippingFrom - subtotal;
        if (remaining > 0) {
            cartElements.shipMessage.innerHTML = 'Add <strong>' + money(remaining) + '</strong> more for free shipping.';
            cartElements.shipBar.style.width = Math.min(100, (subtotal / CONFIG.freeShippingFrom) * 100) + '%';
        } else {
            cartElements.shipMessage.innerHTML = '<strong>Free shipping unlocked.</strong>';
            cartElements.shipBar.style.width = '100%';
        }
    }

    function removeLine(id, size) {
        var line = cart.find(function (item) {
            return item.id === id && item.size === size;
        });
        if (!line) return;
        cart = cart.filter(function (item) {
            return item !== line;
        });
        saveCart();
        renderCart();
    }

    function setQty(id, size, qty) {
        var line = cart.find(function (item) {
            return item.id === id && item.size === size;
        });
        if (!line) return;
        line.qty = Math.min(10, Math.max(1, qty || 1));
        saveCart();
        renderCart();
    }

    function addToCart(id, size) {
        var product = productById[id];
        if (!product) return;

        var line = cart.find(function (item) {
            return item.id === id && item.size === size;
        });

        if (line) {
            if (line.qty >= 10) {
                showToast('Maximum 10 per item');
                return;
            }
            line.qty += 1;
        } else {
            cart.push({ id: id, size: size, qty: 1 });
        }

        saveCart();
        renderCart();
        showToast(product.name + (size ? ' · ' + size : '') + ' added to bag');
        openCart();
    }

    /* ---------- Promo ---------- */
    function applyPromo() {
        var code = cartElements.promoInput.value.trim().toUpperCase();
        if (!code) {
            cartElements.promoStatus.textContent = 'Enter a code first.';
            cartElements.promoStatus.classList.remove('is-ok');
            return;
        }
        if (code === CONFIG.promoCode) {
            savePromo(code);
            cartElements.promoStatus.textContent = CONFIG.promoPercent + '% off applied.';
            cartElements.promoStatus.classList.add('is-ok');
            renderCart();
            showToast('Promo applied — ' + CONFIG.promoPercent + '% off');
        } else {
            savePromo('');
            cartElements.promoStatus.textContent = 'That code isn’t valid.';
            cartElements.promoStatus.classList.remove('is-ok');
            renderCart();
        }
    }

    /* ---------- Cart open / close ---------- */
    var lastFocused = null;

    function closeMobileMenu() {
        var menu = document.getElementById('mobileMenu');
        var toggle = document.querySelector('.nav-toggle');
        if (menu) menu.classList.remove('is-open');
        if (toggle) {
            toggle.classList.remove('is-active');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', 'Open menu');
        }
        document.body.classList.remove('menu-open');
    }

    function resetCheckoutView() {
        if (!cartElements.checkoutForm) return;
        cartElements.checkoutForm.hidden = true;
        cartElements.success.hidden = true;
        cartElements.checkoutStatus.textContent = '';
        cartElements.drawer.classList.remove('is-checkout');
        if (cart.length) cartElements.foot.hidden = false;
    }

    function openCart() {
        if (!cartElements.drawer) return;
        closeMobileMenu();
        lastFocused = document.activeElement;
        resetCheckoutView();
        cartElements.drawer.classList.add('is-open');
        cartElements.backdrop.hidden = false;
        document.body.classList.add('cart-open');
        cartElements.drawer.setAttribute('aria-hidden', 'false');
        var close = cartElements.drawer.querySelector('.cart-close');
        if (close) close.focus();
    }

    function closeCart() {
        if (!cartElements.drawer) return;
        cartElements.drawer.classList.remove('is-open');
        cartElements.backdrop.hidden = true;
        document.body.classList.remove('cart-open');
        cartElements.drawer.setAttribute('aria-hidden', 'true');
        resetCheckoutView();
        if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    /* ---------- Checkout ---------- */
    function openCheckout() {
        if (!cart.length) return;
        cartElements.checkoutForm.hidden = false;
        cartElements.success.hidden = true;
        cartElements.foot.hidden = true;
        cartElements.drawer.classList.add('is-checkout');
        cartElements.checkoutSummary.textContent =
            cartCount() + (cartCount() === 1 ? ' item' : ' items') +
            ' · Total ' + money(cartTotal()) +
            (promo ? ' (includes ' + CONFIG.promoPercent + '% off)' : '');
        var first = cartElements.checkoutForm.querySelector('input');
        if (first) first.focus();
    }

    function closeCheckout() {
        cartElements.checkoutForm.hidden = true;
        cartElements.success.hidden = true;
        cartElements.foot.hidden = false;
        cartElements.drawer.classList.remove('is-checkout');
        cartElements.checkoutStatus.textContent = '';
    }

    function submitOrder(event) {
        event.preventDefault();

        if (!cartElements.checkoutForm.checkValidity()) {
            cartElements.checkoutForm.reportValidity();
            return;
        }

        var data = new FormData(cartElements.checkoutForm);
        var button = cartElements.checkoutForm.querySelector('button[type="submit"]');
        var original = button.textContent;
        var ref = 'WF-' + String(Date.now()).slice(-6);
        var total = money(cartTotal());
        var lines = orderLines();

        button.disabled = true;
        button.textContent = 'Sending…';
        cartElements.checkoutStatus.textContent = '';

        var payload = {
            _subject: 'New order ' + ref + ' — WEBFASHION',
            _template: 'table',
            _captcha: 'false',
            _replyto: String(data.get('email') || ''),
            'Order reference': ref,
            'Customer name': String(data.get('name') || ''),
            'Phone / WhatsApp': String(data.get('phone') || ''),
            'Email': String(data.get('email') || ''),
            'Delivery address': String(data.get('address') || ''),
            'Notes': String(data.get('notes') || ''),
            'Items': lines,
            'Subtotal': money(cartSubtotal()),
            'Discount': promo ? promo + ' (-' + money(cartDiscount()) + ')' : 'None',
            'Total': total,
            'Page': window.location.href
        };

        send(payload).then(function (ok) {
            button.disabled = false;
            button.textContent = original;

            if (ok) {
                cart = [];
                savePromo('');
                saveCart();
                renderCart();
                cartElements.checkoutForm.hidden = true;
                cartElements.success.hidden = false;
                cartElements.successText.textContent =
                    'Reference ' + ref + ' · ' + total + '. We’ll email or message you to confirm payment and delivery.';
                cartElements.checkoutForm.reset();
                showToast('Order request sent');
                return;
            }

            var message = 'Your order ' + ref + ' is ready. Automatic sending didn’t work — ';
            var mailBody =
                'NEW ORDER — WEBFASHION\n' +
                'Reference: ' + ref + '\n\n' +
                lines + '\n\n' +
                'Subtotal: ' + money(cartSubtotal()) + '\n' +
                (promo ? 'Discount (' + promo + '): -' + money(cartDiscount()) + '\n' : '') +
                'Total: ' + total + '\n\n' +
                'Name: ' + data.get('name') + '\n' +
                'Phone / WhatsApp: ' + data.get('phone') + '\n' +
                'Email: ' + data.get('email') + '\n' +
                'Delivery address: ' + data.get('address') + '\n' +
                'Notes: ' + (data.get('notes') || '—') + '\n\n' +
                'Page: ' + window.location.href;
            var mail = 'mailto:' + CONFIG.email +
                '?subject=' + encodeURIComponent('New order ' + ref + ' — WEBFASHION') +
                '&body=' + encodeURIComponent(mailBody);
            var wa = whatsappLink(mailBody);
            cartElements.checkoutStatus.innerHTML =
                message +
                '<a class="cart-mailto" href="' + mail + '">Email this order</a>' +
                (wa ? ' <a class="cart-mailto cart-wa" href="' + wa + '" target="_blank" rel="noopener">Send on WhatsApp</a>' : '') +
                ' <span class="cart-mailto-note">Opens your email app. Your bag stays saved.</span>';
        });
    }

    /* ---------- Search ---------- */
    function openSearch() {
        if (!cartElements.search) return;
        closeMobileMenu();
        if (cartElements.drawer.classList.contains('is-open')) closeCart();
        cartElements.search.classList.add('is-open');
        cartElements.search.setAttribute('aria-hidden', 'false');
        document.body.classList.add('search-open');
        renderSearch();
        window.setTimeout(function () {
            cartElements.searchInput.focus();
        }, 40);
    }

    function closeSearch() {
        if (!cartElements.search) return;
        cartElements.search.classList.remove('is-open');
        cartElements.search.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('search-open');
    }

    function renderSearch() {
        var query = cartElements.searchInput.value.trim().toLowerCase();
        var matches = products.filter(function (product) {
            if (!query) return true;
            return (product.name + ' ' + product.category + ' ' + product.sizes.join(' ')).toLowerCase().indexOf(query) !== -1;
        });

        cartElements.searchHint.hidden = matches.length > 0;
        cartElements.searchHint.textContent = query
            ? 'No match for “' + query + '”. Try a different word.'
            : 'Try “shirt”, “linen”, “kids” or “women”.';

        cartElements.searchResults.innerHTML = matches.slice(0, 8).map(function (product) {
            return '' +
                '<a class="search-result" href="' + base + product.page + '#p-' + product.id + '">' +
                '  <img src="' + base + product.image + '" alt="" loading="lazy">' +
                '  <span class="search-result-info">' +
                '    <span class="search-result-name">' + escapeHtml(product.name) + '</span>' +
                '    <span class="search-result-meta">' + escapeHtml(product.category) + '</span>' +
                '  </span>' +
                '  <span class="search-result-price">' + money(product.price) + '</span>' +
                '</a>';
        }).join('');
    }

    /* ---------- Toast ---------- */
    var toastTimer = null;
    function showToast(message) {
        if (!cartElements.toast) return;
        cartElements.toast.textContent = message;
        cartElements.toast.classList.add('is-visible');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
            cartElements.toast.classList.remove('is-visible');
        }, 2800);
    }

    /* ---------- Add-to-bag controls ---------- */
    function enhanceCards() {
        document.querySelectorAll('.shirt-card[data-product], .women-spotlight[data-product]').forEach(function (card) {
            if (card.querySelector('.shop-actions')) return;

            var product = productById[card.getAttribute('data-product')];
            if (!product) return;

            var anchor = card.querySelector('.shirt-card-footer') || card.querySelector('.women-price');
            if (!anchor) return;

            var options = product.sizes.map(function (size) {
                return '<option value="' + escapeHtml(size) + '">' + escapeHtml(size) + '</option>';
            }).join('');

            var actions = document.createElement('div');
            actions.className = 'shop-actions';
            actions.innerHTML =
                '<label class="shop-size">' +
                '  <span class="visually-hidden">Size</span>' +
                '  <select data-size aria-label="Size for ' + escapeHtml(product.name) + '">' + options + '</select>' +
                '</label>' +
                '<button type="button" class="shop-add" data-add>Add to Bag</button>';

            anchor.insertAdjacentElement('afterend', actions);

            actions.querySelector('[data-add]').addEventListener('click', function () {
                var select = actions.querySelector('[data-size]');
                addToCart(product.id, select ? select.value : '');
                var button = actions.querySelector('[data-add]');
                button.textContent = 'Added ✓';
                button.classList.add('is-added');
                window.setTimeout(function () {
                    button.textContent = 'Add to Bag';
                    button.classList.remove('is-added');
                }, 1600);
            });
        });
    }

    /* ---------- Product highlight when arriving from search ---------- */
    function highlightTarget() {
        var hash = window.location.hash;
        if (!/^#p-/.test(hash)) return;
        var card = document.getElementById(hash.slice(1));
        if (!card) return;
        card.classList.add('is-highlighted');
        window.setTimeout(function () {
            card.classList.remove('is-highlighted');
        }, 2600);
    }

    /* ---------- Init ---------- */
    function init() {
        buildUi();
        loadCart();
        promo = promoValue();
        if (promo && cartElements.promoInput) cartElements.promoInput.value = promo;
        renderCart();
        enhanceCards();
        highlightTarget();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    /* Expose a tiny API for app.js (forms + future payment links) */
    window.WEBFASHION = {
        config: CONFIG,
        money: money,
        showToast: showToast,
        addToCart: addToCart,
        send: send
    };
})();
