'use strict';

(() => {
    const N = window.Nova;
    const out = document.getElementById('detail');

    if (!out || !N) {
        return;
    }

    const params = new URLSearchParams(location.search);
    const car = N.cars.find(item => item.id === (params.get('id') || '1'));
    const tr = N.tr;

    // Illustrative range values for the educational catalog, not verified WLTP ratings.
    // Exact ranges depend on the battery, trim, condition and driving conditions.
    const demoRanges = {
        '11': 400,
        '13': 450,
        '14': 450,
        '30': 350,
        '33': 200,
        '40': 320,
        '47': 250,
        '60': 400
    };

    // Date of this demonstration detail-page revision, not a verified inventory date.
    const detailRevision = '2026-12-17';

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]);
    }

    function unknown() {
        return tr('Not confirmed', 'Pa konfirmim');
    }

    function valueOrUnknown(value, unit = '') {
        return value === null || value === undefined || value === ''
            ? unknown()
            : `${value}${unit}`;
    }

    function formatDate(value) {
        if (!value) {
            return unknown();
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return unknown();
        }

        return new Intl.DateTimeFormat(tr('en-GB', 'sq-AL'), {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC'
        }).format(date);
    }

    function specifications(c) {
        const rows = [
            [tr('Brand', 'Marka'), c.brand],
            [tr('Model', 'Modeli'), c.model],
            [tr('Listed variant', 'Varianti në katalog'), c.variant || c.model],
            [tr('Trim level', 'Niveli i pajisjeve'), c.trim || unknown()],
            [tr('Year', 'Viti'), valueOrUnknown(c.year)],
            [tr('Body type', 'Karroceria'), N.label(c.category)],
            [tr('Mileage', 'Kilometrazhi'), valueOrUnknown(c.km?.toLocaleString(tr('en-GB', 'sq-AL')), ' km')],
            [tr('Fuel / powertrain', 'Karburanti / sistemi i lëvizjes'), N.label(c.fuel)],
            [tr('Transmission', 'Transmisioni'), N.label(c.transmission)],
            [tr('Power', 'Fuqia'), valueOrUnknown(c.hp, ' hp')],
            [tr('Engine', 'Motori'), valueOrUnknown(c.engine)],
            [tr('Seats', 'Vendet'), valueOrUnknown(c.seats)],
            [tr('Color', 'Ngjyra'), c.color ? N.label(c.color) : unknown()],
            [tr('Availability', 'Disponueshmëria'), N.availability(c)]
        ];

        if (c.fuel === 'Electric' || c.fuel === 'Plug-in hybrid') {
            const range = c.rangeKm ?? c.range;
            const estimate = c.fuel === 'Electric' ? demoRanges[c.id] : undefined;
            const rangeValue = range != null
                ? `${range} km`
                : estimate != null
                    ? `${estimate} km (${tr('demo estimate', 'vlerë demonstrative')})`
                    : unknown();

            rows.push(
                [tr('Electric range', 'Autonomia elektrike'), rangeValue],
                [tr('Battery capacity', 'Kapaciteti i baterisë'), valueOrUnknown(c.batteryKwh ?? c.batteryKWh, ' kWh')],
                [tr('Charging power', 'Fuqia e karikimit'), valueOrUnknown(c.chargingKw, ' kW')]
            );
        }

        if (c.fuel !== 'Electric') {
            rows.push([
                tr('Fuel consumption', 'Konsumi i karburantit'),
                valueOrUnknown(c.consumptionL100km, ' L/100 km')
            ]);
        }

        if (c.fuel === 'Hybrid' || c.fuel === 'Plug-in hybrid') {
            rows.push([
                tr('Hybrid system', 'Sistemi hibrid'),
                N.label(c.fuel)
            ]);
        }

        return rows.map(([label, value]) => `
            <dt>${escapeHtml(label)}</dt>
            <dd>${escapeHtml(value)}</dd>
        `).join('');
    }

    function renderEquipment(c) {
        if (!Array.isArray(c.equipment) || !c.equipment.length) {
            return `<p class="notice">${tr('Equipment has not been confirmed.', 'Pajisjet nuk janë konfirmuar.')}</p>`;
        }

        return `<ul>${c.equipment.map(item => `<li>${escapeHtml(N.label(item))}</li>`).join('')}</ul>`;
    }

    function renderGallery(c) {
        const photos = [...new Set([c.photo, ...(c.gallery || [])].filter(Boolean))];

        if (photos.length < 2) {
            return '';
        }

        return `<div class="detail-gallery">
            ${photos.map((id, index) => `
                <button type="button" data-gallery="${escapeHtml(id)}" aria-pressed="${index === 0}" aria-label="${tr('View photo', 'Shiko fotografinë')} ${index + 1}">
                    <img data-photo="${escapeHtml(id)}" alt="${tr('Model family photo', 'Foto e familjes së modelit')} ${index + 1}" loading="lazy">
                </button>
            `).join('')}
        </div>`;
    }

    function bindGallery() {
        const mainImage = out.querySelector('.photo-wrap img');
        const buttons = out.querySelectorAll('[data-gallery]');

        if (!mainImage || !car.photo) {
            return;
        }

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                mainImage.dataset.photo = button.dataset.gallery;
                buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
                N.hydrate(mainImage.parentElement);
            });
        });

        function preview() {
            const dialog = document.createElement('dialog');
            const close = document.createElement('button');
            const image = document.createElement('img');
            close.type = 'button';
            close.className = 'btn-secondary';
            close.textContent = tr('Close', 'Mbyll');
            image.src = mainImage.src;
            image.alt = N.name(car);
            image.style.maxWidth = '100%';
            dialog.append(close, image);
            close.addEventListener('click', () => dialog.close());
            dialog.addEventListener('close', () => dialog.remove());
            document.body.append(dialog);
            dialog.showModal();
        }

        mainImage.tabIndex = 0;
        mainImage.setAttribute('role', 'button');
        mainImage.setAttribute('aria-label', tr('Open full image', 'Hap fotografinë'));
        mainImage.addEventListener('click', preview);
        mainImage.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                preview();
            }
        });
    }

    function render() {
        if (!car) {
            out.innerHTML = `<div class="panel">
                <h2>${tr('Vehicle not found', 'Automjeti nuk u gjet')}</h2>
                <a class="btn-primary" href="vehicles.html">${tr('Back to catalog', 'Kthehu në katalog')}</a>
            </div>`;
            return;
        }

        const c = car;
        const id = encodeURIComponent(c.id);
        const liked = N.favorites().includes(c.id);
        const description = c.description ? tr(c.description.en, c.description.sq) : unknown();
        const related = N.cars.filter(item => item.id !== c.id && item.collection === c.collection).slice(0, 3);
        const price = Number.isFinite(c.price) ? `${N.money(c.price)} (EUR)` : unknown();
        document.title = `${N.name(c)} | AutoNova`;

        out.innerHTML = `
            <div class="split">
                <div class="panel">
                    <div class="photo-wrap">
                        ${N.image(c)}
                        <span class="photo-label">${tr('Illustrative photo', 'Foto ilustruese')}</span>
                    </div>
                    ${renderGallery(c)}
                    <p class="notice">${c.photo ? tr('AI-assisted illustrative image; model details and color may differ from the listing.', 'Imazh ilustrues i përpunuar me AI; detajet e modelit dhe ngjyra mund të ndryshojnë nga listimi.') : tr('Vehicle photograph pending.', 'Fotografia e automjetit në pritje.')}</p>
                </div>
                <div class="panel">
                    <div class="eyebrow">${escapeHtml(N.label(c.category))}</div>
                    <h2>${escapeHtml(N.name(c))}</h2>
                    <div class="price">${escapeHtml(price)}</div>
                    <p>${tr('Illustrative price', 'Çmim orientues')}</p>
                    <p>${tr('Detail update', 'Përditësimi i detajeve')}: <time datetime="${detailRevision}">${formatDate(detailRevision)}</time></p>
                    <p>${tr('Verified inventory update', 'Përditësimi i verifikuar i inventarit')}: ${escapeHtml(formatDate(c.updatedAt))}</p>
                    <h3>${tr('Specifications', 'Specifikimet')}</h3>
                    <dl class="specs">${specifications(c)}</dl>
                    <p>${escapeHtml(description)}</p>
                    <h3>${tr('Equipment (illustrative)', 'Pajisjet (orientuese)')}</h3>
                    ${renderEquipment(c)}
                    <p class="notice">${tr('Specifications, range, price and equipment must be confirmed before purchase.', 'Specifikimet, autonomia, çmimi dhe pajisjet duhet të konfirmohen para blerjes.')}</p>
                    <div class="card-actions">
                        <button type="button" class="btn-secondary" data-favorite="${id}" aria-label="${tr('Toggle favorite', 'Ndrysho preferencën')}" aria-pressed="${liked}">${liked ? '♥' : '♡'}</button>
                        <button type="button" class="btn-secondary" data-compare="${id}">${tr('Add to compare', 'Shto në krahasim')}</button>
                        <a class="btn-secondary" href="compare.html?a=${id}">${tr('Compare vehicles', 'Krahaso automjetet')}</a>
                        <a class="btn-secondary" href="Vehicle_Gallery_UI.html?id=${id}">${tr('View gallery', 'Shiko galerinë')}</a>
                        <a class="btn-secondary" href="Certification_UI.html?id=${id}">${tr('Documentation', 'Dokumentacioni')}</a>
                        <a class="btn-primary" href="test-drive.html?id=${id}">${tr('Book a test drive', 'Rezervo një provë')}</a>
                        <a class="btn-secondary" href="consultation.html?id=${id}">${tr('Request information', 'Kërko informacion')}</a>
                        <a class="btn-secondary" href="financing.html?price=${encodeURIComponent(c.price)}">${tr('Finance', 'Financo')}</a>
                    </div>
                </div>
            </div>
            ${related.length ? `<section class="section">
                <h2>${tr('Related vehicles', 'Automjete të ngjashme')}</h2>
                <div class="row g-4 nova-grid">${related.map(N.card).join('')}</div>
            </section>` : ''}
        `;

        N.hydrate(out);
        bindGallery();
    }

    document.addEventListener('nova:language', render);
    render();
})();
