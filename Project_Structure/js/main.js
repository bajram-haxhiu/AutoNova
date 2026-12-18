'use strict';

window.Nova = (() => {
    const root = document.body.dataset.root || '';
    const cars = window.VEHICLES || [];
    const $ = id => document.getElementById(id);

    function read(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    }

    function write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Storage may be disabled by the browser.
        }
    }

    let lang = read('nova-lang', 'en');
    if (!['en', 'sq'].includes(lang)) {
        lang = 'en';
    }

    const tr = (en, sq) => lang === 'sq' ? sq : en;
    const words = {
        Petrol: 'Benzinë',
        Diesel: 'Naftë',
        Hybrid: 'Hibrid',
        'Plug-in hybrid': 'Hibrid me karikim',
        Electric: 'Elektrik',
        Automatic: 'Automatik',
        Manual: 'Manual',
        Sports: 'Sportive',
        Hatchback: 'Makina qyteti',
        Premium: 'Premium',
        Available: 'I disponueshëm',
        Reserved: 'Rezervuar',
        Silver: 'Argjend',
        Black: 'E zezë',
        White: 'E bardhë',
        Blue: 'Blu',
        Grey: 'Gri',
        'Climate control': 'Klimatizim',
        'Parking assistance': 'Asistencë parkimi',
        Bluetooth: 'Bluetooth',
        'Cruise control': 'Kontroll shpejtësie',
        Eco: 'Elektrike dhe hibride',
        Wagon: 'Karavan',
        Sedan: 'Sedan',
        SUV: 'SUV'
    };

    function label(value) {
        if (value === null || value === undefined || value === '') {
            return tr('Not verified', 'Pa konfirmim');
        }
        return tr(value, words[value] || value);
    }

    function money(value) {
        return new Intl.NumberFormat(lang === 'sq' ? 'sq-AL' : 'en-IE', {
            style: 'currency',
            currency: 'EUR',
            maximumFractionDigits: 0
        }).format(value);
    }

    function exact(value) {
        return new Intl.NumberFormat(lang === 'sq' ? 'sq-AL' : 'en-IE', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    }

    const url = (page, query = '') => root + 'pages/' + page + '.html' + query;
    const name = car => car.brand + ' ' + car.model;
    const fallback = root + 'assets/images/vehicles/concept-fallback.svg';

    function setImage(img, id) {
        const wrap = img.closest('.photo-wrap');
        const badge = wrap?.querySelector('.photo-label');
        wrap?.classList.remove('offline-photo');
        img.classList.remove('image-unavailable');
        img.hidden = false;
        img.onload = null;
        img.onerror = null;
        img.novaPhotoTicket = null;
        img.src = fallback;
        if (badge) badge.textContent = tr('Loading photograph…', 'Duke ngarkuar fotografinë…');
        const fail = () => {
            img.onload = null;
            img.onerror = null;
            img.src = fallback;
            img.classList.add('image-unavailable');
            wrap?.classList.add('offline-photo');
            if (badge) badge.textContent = tr('Photo unavailable', 'Foto e padisponueshme');
        };
        if (!id) { fail(); return; }
        window.NovaPhotos.lazy(img, () => window.NovaPhotos.load(img, id, credit => {
            img.title = [credit.title, credit.author, credit.license, credit.source].filter(Boolean).join(' | ');
            if (badge) {
                badge.replaceChildren();
                if (credit.illustrative) {
                    badge.textContent = tr('Illustrative image', 'Imazh ilustrues');
                    return;
                }
                const link = document.createElement('a');
                link.textContent = tr('Illustrative model photo', 'Foto ilustruese e modelit');
                link.href = credit.source || window.NovaPhotos.searchLink(id);
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.style.color = 'inherit';
                link.title = img.title;
                badge.append(link);
            }
        }, fail));
    }

    function hydrate(scope = document) {
        scope.querySelectorAll('img[data-photo]').forEach(img => {
            setImage(img, Number(img.dataset.photo));
        });
    }

    function image(car) {
        return `<img data-photo="${car.photo}" alt="${name(car)} — ${tr('illustrative photo', 'foto ilustruese')}" loading="lazy">`;
    }

    function favorites() {
        const saved = read('nova-favorites', []);
        return Array.isArray(saved) ? [...new Set(saved.map(String).filter(id => cars.some(car => car.id === id)))] : [];
    }

    function toggleFavorite(id) {
        let saved = favorites();
        saved = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id];
        write('nova-favorites', saved);
        document.dispatchEvent(new Event('nova:favorites'));
    }

    function availability(car) {
        return car.availabilityConfirmed === true && car.availability
            ? label(car.availability)
            : tr('Availability to be confirmed', 'Disponueshmëria për t’u konfirmuar');
    }

    function card(car) {
        const liked = favorites().includes(car.id);
        return `
            <div class="col-12 col-md-6 col-lg-4">
                <article class="nova-card">
                    <div class="photo-wrap">
                        ${image(car)}
                        <span class="photo-label">${car.photo ? tr('Illustrative photo', 'Foto ilustruese') : tr('Photo pending', 'Fotografia në pritje')}</span>
                        <button type="button" class="fav" data-favorite="${car.id}"
                            aria-label="${tr('Toggle favorite', 'Ndrysho preferencën')}" aria-pressed="${liked}">${liked ? '♥' : '♡'}</button>
                    </div>
                    <div class="card-content">
                        <div class="eyebrow">${label(car.category)} · ${car.year}</div>
                        <h3>${name(car)}</h3>
                        <div class="meta">
                            <span>${label(car.fuel)}</span>
                            <span>${label(car.engine)}</span>
                            <span>${label(car.transmission)}</span>
                            <span>${Number.isFinite(car.km) ? car.km.toLocaleString() + ' km' : tr('Mileage not verified', 'Kilometrazhi i pakonfirmuar')}</span>
                        </div>
                        <div class="price">${money(car.price)}</div>
                        <small>${availability(car)} · ${tr('Demo price', 'Çmim demonstrativ')}</small>
                        <div class="card-actions">
                            <a class="btn-primary" href="${url('vehicle', '?id=' + car.id)}">${tr('View details', 'Shiko detajet')}</a>
                            <button class="btn-secondary" data-compare="${car.id}">${tr('Add to compare', 'Shto në krahasim')}</button>
                        </div>
                    </div>
                </article>
            </div>`;
    }

    function categoryMatch(car, key) {
        return window.NovaCategories.matches(car, key);
    }

    function options(element, items) {
        const old = element.value;
        element.replaceChildren(...items.map(([value, text]) => new Option(text, value)));
        if (items.some(item => item[0] === old)) {
            element.value = old;
        }
    }

    function translate() {
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-en][data-sq]').forEach(element => {
            element.textContent = element.dataset[lang];
        });
        document.querySelectorAll('[data-placeholder-en]').forEach(element => {
            element.placeholder = element.dataset[lang === 'sq' ? 'placeholderSq' : 'placeholderEn'];
        });
        document.querySelectorAll('[data-lang]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
        });
        document.dispatchEvent(new Event('nova:language'));
    }

    document.querySelectorAll('[data-lang]').forEach(button => {
        button.addEventListener('click', () => {
            lang = button.dataset.lang;
            write('nova-lang', lang);
            translate();
        });
    });

    // Task 14: responsive disclosure navigation and accessible focus management.
    function setupNavigation() {
        const menu = document.querySelector('.menu-toggle');
        const nav = document.querySelector('.nova-nav');
        if (!menu || !nav) {
            return;
        }

        if (!nav.id) {
            nav.id = 'nova-main-navigation';
        }
        menu.type = 'button';
        menu.setAttribute('aria-controls', nav.id);
        const mobile = window.matchMedia('(max-width: 900px)');
        let open = false;

        function updateLabels() {
            menu.setAttribute('aria-label', open
                ? tr('Close navigation', 'Mbyll menunë')
                : tr('Open navigation', 'Hap menunë'));
            nav.setAttribute('aria-label', tr('Main navigation', 'Navigimi kryesor'));
        }

        function setOpen(value, restoreFocus = false) {
            open = Boolean(value && mobile.matches);
            nav.classList.toggle('open', open);
            menu.setAttribute('aria-expanded', String(open));
            updateLabels();
            if (restoreFocus && mobile.matches) {
                menu.focus();
            }
        }

        function markActivePage() {
            const current = new URL(window.location.href);
            const normalize = path => path.replace(/\/$/, '/index.html');
            const links = Array.from(nav.querySelectorAll('a[href]'));
            let best = null;
            let score = -1;
            links.forEach(link => {
                link.removeAttribute('aria-current');
                const target = new URL(link.href, current);
                if (target.origin !== current.origin || normalize(target.pathname) !== normalize(current.pathname)) {
                    return;
                }
                // Distinguish the favorites view from the ordinary catalog.
                if (target.search && target.search !== current.search) {
                    return;
                }
                const rank = target.search ? 2 : 1;
                if (rank > score) {
                    best = link;
                    score = rank;
                }
            });
            if (best) {
                best.setAttribute('aria-current', 'page');
            }
            document.querySelectorAll('.footer-project-links a').forEach(link => {
                const target = new URL(link.href, current);
                if (target.pathname === current.pathname) {
                    link.setAttribute('aria-current', 'page');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        }

        menu.addEventListener('click', () => {
            setOpen(!open, open);
            if (open) {
                nav.querySelector('a[href]')?.focus();
            }
        });

        // Native buttons support Enter and Space without custom key handlers.
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && open && !event.defaultPrevented) {
                event.preventDefault();
                setOpen(false, true);
            }
        });

        nav.addEventListener('click', event => {
            if (open && event.target.closest('a[href]')) {
                setOpen(false, true);
            }
        });

        document.addEventListener('click', event => {
            if (open && !nav.contains(event.target) && !menu.contains(event.target)) {
                // Keep focus on a clicked control; restore it if it would remain hidden.
                setOpen(false, nav.contains(document.activeElement));
            }
        });

        document.addEventListener('focusin', event => {
            if (open && !nav.contains(event.target) && !menu.contains(event.target)) {
                // Disclosure navigation is not a modal: Tab can leave it.
                setOpen(false);
            }
        });

        mobile.addEventListener('change', () => {
            const focused = document.activeElement;
            const restore = mobile.matches && nav.contains(focused);
            setOpen(false, restore);
            if (!mobile.matches && focused === menu) {
                (nav.querySelector('[aria-current="page"]') || nav.querySelector('a[href]'))?.focus();
            }
        });

        document.addEventListener('nova:language', updateLabels);
        window.addEventListener('popstate', markActivePage);
        window.addEventListener('pageshow', () => {
            setOpen(false);
            markActivePage();
        });
        markActivePage();
        setOpen(false);
    }

    setupNavigation();

    document.addEventListener('click', event => {
        const button = event.target.closest('[data-favorite]');
        if (button) {
            toggleFavorite(button.dataset.favorite);
        }
    });

    hydrate();
    translate();

    return {
        root, cars, $, tr, label, availability, money, exact, url, name,
        image, hydrate, card, options, categoryMatch, favorites, read, write, translate
    };
})();
