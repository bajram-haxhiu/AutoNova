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
        source: window.NovaPhotos.credits[car.photo]?.source || (window.NovaPhotos.queries[car.photo]?.original ? window.NovaPhotos.originalSource(car.photo) : window.NovaPhotos.searchLink(car.photo))
    }));

    // Source descriptions identify these cabins; final approval is pending.
    const interior = [
        {
            photo: 17197777,
            carId: '1',
            title: 'Mercedes-Benz C-Class',
            category: 'interior',
            source: 'https://www.pexels.com/photo/interior-of-a-mercedes-benz-c-class-17197777/'
        },
        {
            photo: 35736785,
            carId: '13',
            title: 'Tesla Model 3',
            category: 'interior',
            source: 'https://www.pexels.com/photo/tesla-model-3-interior-with-navigation-screen-35736785/'
        },
        {
            photo: 9031691,
            carId: null,
            title: 'Toyota',
            category: 'interior',
            source: 'https://www.pexels.com/photo/interior-of-a-modern-toyota-vehicle-9031691/'
        }
    ];

    // Existing showroom photographs from MEDIA_CREDITS.md.
    const showroom = [
        {
            photo: 25857424,
            title: 'Omar Ramadan / Pexels',
            category: 'showroom',
            source: 'https://www.pexels.com/photo/cars-at-a-car-dealership-25857424/'
        },
        {
            photo: 9702396,
            title: 'Matheus Bertelli / Pexels',
            category: 'showroom',
            source: 'https://www.pexels.com/photo/expensive-cars-on-auto-show-9702396/'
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
            all: tr('All photographs', 'Të gjitha fotografitë'),
            exterior: tr('Exterior', 'Pjesa e jashtme'),
            interior: tr('Interior', 'Kabina'),
            showroom: tr('Showroom', 'Salloni')
        };
        return labels[value];
    }

    function setPhoto(element, entry, width, failed) {
        element.hidden = false;
        element.alt = `${entry.title} — ${categoryLabel(entry.category)}`;
        element.novaPhotoTicket = null;
        element.onerror = null;
        element.onload = null;
        window.NovaPhotos.lazy(element, () => window.NovaPhotos.load(element, entry.photo, credit => {
            element.title = [credit.title, credit.author, credit.license, credit.source].filter(Boolean).join(' | ');
            if (credit.source) {
                entry.source = credit.source;
                const link = element.closest('.gallery-card')?.querySelector('.gallery-card-content a');
                if (link) link.href = credit.source;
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
        const source = document.createElement('a');
        source.href = entry.source;
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
        source.textContent = tr('Photo source', 'Burimi i fotos');
        content.append(type, title, source);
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
