'use strict';

(() => {
    const gallery = document.getElementById('vehicle-gallery');
    const dialog = document.getElementById('gallery-dialog');

    if (!gallery || !dialog) {
        return;
    }

    const N = window.Nova;
    const cars = window.VEHICLES || [];
    const tr = (en, sq) => N ? N.tr(en, sq) : sq;
    const grid = document.getElementById('gallery-grid');

    const creditsPanel = document.createElement('details');
    const creditsSummary = document.createElement('summary');
    const creditsList = document.createElement('ul');

    creditsPanel.className = 'panel';
    creditsPanel.append(creditsSummary, creditsList);
    const filter = document.getElementById('gallery-model');
    const status = document.getElementById('gallery-status');
    const image = document.getElementById('gallery-full-image');
    const caption = document.getElementById('gallery-caption');
    const counter = document.getElementById('gallery-counter');
    const close = document.getElementById('gallery-close');
    const previous = document.getElementById('gallery-prev');
    const next = document.getElementById('gallery-next');
    const zoom = document.getElementById('gallery-zoom');
    const viewport = document.getElementById('gallery-viewport');
    const tabs = [...gallery.querySelectorAll('[data-gallery-category]')];

    // Existing catalogue cover images are illustrative model-family photographs.
    // Additional gallery images are not classified without verified content.
    const exterior = cars.filter(car => car.photo).map(car => ({
        photo: car.photo,
        carId: car.id,
        title: `${car.brand} ${car.model}`,
        category: 'exterior',
        source: null,
        illustrative: true
    }));

    // Source descriptions identify these cabins; final approval is pending.
   const interior = [
    {
        path: '../assets/images/interiors/bmw-330i.webp',
        carId: '3',
        title: 'BMW 330i',
        category: 'interior',
        illustrative: true
    },
    {
        path: '../assets/images/interiors/golf-6.webp',
        carId: '63',
        title: 'Volkswagen Golf 6',
        category: 'interior',
        illustrative: true
    },
    {
        path: '../assets/images/interiors/tesla-model-3.webp',
        carId: '13',
        title: 'Tesla Model 3',
        category: 'interior',
        illustrative: true
    },
    {
        path: '../assets/images/interiors/bmw-x6.webp',
        carId: '59',
        title: 'BMW X6',
        category: 'interior',
        illustrative: true
    },
    {
        path: '../assets/images/interiors/chevrolet-camaro.webp',
        carId: '99',
        title: 'Chevrolet Camaro',
        category: 'interior',
        illustrative: true
    },
    {
        path: '../assets/images/interiors/passat-variant.webp',
        carId: '128',
        title: 'Volkswagen Passat Variant',
        category: 'interior',
        illustrative: true
    }
];
    // Match the current homepage showroom gallery.
    const showroom = [
    {
        path: '../assets/images/showroom/showroom-main.png',
        title: 'Salloni kryesor',
        category: 'showroom',
        illustrative: true
    },
    {
        path: '../assets/images/showroom/showroom-interior.png',
        title: 'Ambienti i konsultimit',
        category: 'showroom',
        illustrative: true
    },
    {
        path: '../assets/images/showroom/showroom-reception.png',
        title: 'Recepsioni',
        category: 'showroom',
        illustrative: true
    },
    {
        path: '../assets/images/showroom/showroom-delivery.webp',
        title: 'Zona e dorëzimit',
        category: 'showroom',
        illustrative: true
    }
];

    const entries = [...exterior, ...interior, ...showroom];
    let category = 'all';
    let visible = [];
    let activeIndex = 0;
    let opener = null;
    let enlarged = false;
    let oldOverflow = '';

    function categoryLabel(value) {
    const labels = {
        all: tr('All photographs', 'Të gjitha'),
        exterior: tr('Exterior', 'Eksterieri'),
        interior: tr('Interior', 'Interieri'),
        showroom: tr('Showroom', 'Ambientet e sallonit')
    };

    return labels[value];
}

    function setPhoto(element, entry, width, failed) {
        element.hidden = false;
        element.alt = `${entry.title} — ${categoryLabel(entry.category)}`;
        element.novaPhotoTicket = null;
        element.onerror = null;
        element.onload = null;
        if (entry.path) {
            element.onerror = failed;
            element.src = entry.path;
            return;
        }
        window.NovaPhotos.lazy(element, () => window.NovaPhotos.load(element, entry.photo, credit => {
            element.title = [credit.title, credit.author, credit.license, credit.source].filter(Boolean).join(' | ');
            if (credit.source) {
                entry.source = credit.source;
                const link = entry.creditLink;
                if (link) {
                    link.href = credit.source;
                    link.textContent = [
                        entry.title,
                        credit.author,
                        credit.license
                    ].filter(Boolean).join(' | ');
                }
            }
        }, () => {
            element.hidden = true;
            failed();
        }));
    }

    function makeCard(entry, index) {
        const article = document.createElement('article');
        article.className = 'gallery-card';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'gallery-image-button';
        button.setAttribute('aria-label', `${tr('Enlarge', 'Zmadho')}: ${entry.title}, ${categoryLabel(entry.category)}`);
        button.setAttribute('aria-haspopup', 'dialog');
        const thumb = document.createElement('img');
        thumb.loading = 'lazy';
        const missing = document.createElement('span');
        missing.className = 'gallery-missing';
        missing.hidden = true;
        missing.textContent = tr('Photograph unavailable', 'Fotografia nuk është e disponueshme');
        const action = document.createElement('span');
        action.className = 'gallery-enlarge';
        action.textContent = tr('Enlarge +', 'Zmadho +');
        button.append(thumb, missing, action);
        setPhoto(thumb, entry, 800, () => {
            missing.hidden = false;
            button.disabled = true;
            action.hidden = true;
        });
        button.addEventListener('click', () => open(index, button));
        const content = document.createElement('div');
        content.className = 'gallery-card-content';
        const type = document.createElement('small');
        type.textContent = categoryLabel(entry.category);
        const title = document.createElement('h3');
        title.textContent = entry.title;
        const source = document.createElement(entry.source ? 'a' : 'span');
        if (entry.source) {
            source.href = entry.source;
            source.target = '_blank';
            source.rel = 'noopener noreferrer';
        }
        source.textContent = entry.illustrative ? tr('Illustrative image', 'Imazh ilustrues') : entry.title;
        content.append(type, title);

        const creditItem = document.createElement('li');
        creditItem.append(source);
        creditsList.append(creditItem);
        entry.creditLink = source;
        if (entry.carId) {
            const detail = document.createElement('a');
            detail.href = `vehicle.html?id=${encodeURIComponent(entry.carId)}`;
            detail.textContent = tr('Vehicle details', 'Detajet e automjetit');
            content.append(detail);
        }
        article.append(button, content);
        return article;
    }

    function render() {
        visible = entries.filter(entry => {
            const categoryMatch = category === 'all' || entry.category === category;
            const modelMatch = !filter.value || entry.carId === filter.value;
            return categoryMatch && modelMatch;
        });
        tabs.forEach(button => {
            button.textContent = categoryLabel(button.dataset.galleryCategory);
            button.setAttribute('aria-pressed', String(button.dataset.galleryCategory === category));
        });
        creditsSummary.textContent = tr('Image licenses', 'Licencat e fotografive');
        creditsList.replaceChildren();
        grid.replaceChildren(...visible.map(makeCard));
        status.textContent = visible.length
            ? `${visible.length} ${tr('photographs', 'fotografi')}`
            : tr('No photographs in this selection. Try another filter.', 'Nuk ka fotografi për këtë përzgjedhje. Provo një filtër tjetër.');
    }

    function resetZoom() {
        enlarged = false;
        viewport.classList.remove('is-zoomed');
        viewport.scrollTop = 0;
        viewport.scrollLeft = 0;
        zoom.setAttribute('aria-pressed', 'false');
        zoom.textContent = tr('Zoom in', 'Zmadho');
    }

    function showPhoto() {
        const entry = visible[activeIndex];
        resetZoom();
        caption.textContent = `${entry.title} — ${categoryLabel(entry.category)}`;
        counter.textContent = `${activeIndex + 1} / ${visible.length}`;
        const error = document.getElementById('gallery-image-error');
        error.hidden = true;
        zoom.disabled = false;
        setPhoto(image, entry, 1800, () => {
            error.hidden = false;
            error.textContent = tr('Photograph unavailable.', 'Fotografia nuk është e disponueshme.');
            zoom.disabled = true;
        });
        previous.disabled = visible.length < 2;
        next.disabled = visible.length < 2;
    }

    function open(index, button) {
        if (dialog.open || !visible[index]) {
            return;
        }
        opener = button;
        activeIndex = index;
        showPhoto();
        dialog.showModal();
        oldOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        close.focus();
    }

    function move(offset) {
        activeIndex = (activeIndex + offset + visible.length) % visible.length;
        showPhoto();
    }

    close.addEventListener('click', () => dialog.close());
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    zoom.addEventListener('click', () => {
        enlarged = !enlarged;
        viewport.classList.toggle('is-zoomed', enlarged);
        zoom.setAttribute('aria-pressed', String(enlarged));
        zoom.textContent = enlarged ? tr('Zoom out', 'Zvogëlo') : tr('Zoom in', 'Zmadho');
    });

    // Native dialog makes the rest of the page inert; explicit Tab wrapping
    // and focus restoration provide predictable keyboard navigation.
    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            move(event.key === 'ArrowLeft' ? -1 : 1);
        }
        if (event.key === 'Tab') {
            const controls = [...dialog.querySelectorAll('button:not(:disabled)')];
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
    dialog.addEventListener('cancel', event => {
        event.preventDefault();
        dialog.close();
    });
    dialog.addEventListener('click', event => {
        if (event.target === dialog) {
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
                dialog.close();
            }
        }
    });
    dialog.addEventListener('close', () => {
        document.body.style.overflow = oldOverflow;
        resetZoom();
        if (opener?.isConnected && !opener.disabled) {
            opener.focus();
        } else {
            tabs.find(button => button.dataset.galleryCategory === category)?.focus();
        }
        opener = null;
    });

    tabs.forEach(button => button.addEventListener('click', () => {
        category = button.dataset.galleryCategory;
        if (category === 'showroom') {
            filter.value = '';
        }
        render();
    }));
    filter.addEventListener('change', () => {
        if (filter.value && category === 'showroom') {
            category = 'all';
        }
        render();
    });

    function populateModels() {
        const selected = filter.value;
        filter.replaceChildren(new Option(tr('All models', 'Të gjitha modelet'), ''));
        cars.forEach(car => filter.add(new Option(`${car.brand} ${car.model}`, car.id)));
        filter.value = selected;
    }

    populateModels();
    const id = new URLSearchParams(location.search).get('id');
    if (cars.some(car => car.id === id)) {
        filter.value = id;
    }
    document.addEventListener('nova:language', () => {
        if (dialog.open) {
            dialog.close();
        }
        populateModels();
        render();
    });
    render();
})();
