'use strict';

(() => {
    const N = window.Nova;
    const output = document.getElementById('comparison');
    const status = document.getElementById('compare-status');
    const selects = ['compare-a', 'compare-b'].map(id => document.getElementById(id));
    const clearButton = document.getElementById('clear-compare');

    if (!N || !output || !status || !clearButton || selects.some(select => !select)) {
        return;
    }

    const { cars, tr } = N;
    const storageKey = 'nova-compare';
    const byId = new Map(cars.map(car => [String(car.id), car]));
    const unknown = () => tr('Not confirmed', 'Pa konfirmim');
    const notApplicable = () => tr('Not applicable', 'Nuk zbatohet');
    const number = value => new Intl.NumberFormat(tr('en-IE', 'sq-AL'), {
        maximumFractionDigits: 2
    }).format(value);

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]);
    }

    function normalize(values) {
        return [...new Set((Array.isArray(values) ? values : [])
            .map(String).filter(id => byId.has(id)))];
    }

    const params = new URLSearchParams(location.search);
    const stored = normalize(N.read(storageKey, []));
    const requested = normalize([params.get('a'), params.get('b')]);
    let ids = normalize([...requested, ...stored]).slice(0, 2);
    let overflow = stored.length > 2;

    function textValue(value) {
        return value == null || value === '' ? unknown() : N.label(value);
    }

    // Numeric fields are accepted only in their explicitly named canonical units.
    function measure(value, unit = '') {
        return typeof value === 'number' && Number.isFinite(value) && value >= 0
            ? `${number(value)}${unit ? ` ${unit}` : ''}`
            : unknown();
    }

    function dimension(car, key) {
        return measure(car.dimensions?.[key] ?? car[key], 'mm');
    }

    function electricRange(car) {
        return ['Electric', 'Plug-in hybrid'].includes(car.fuel)
            ? measure(car.rangeKm, 'km') : notApplicable();
    }

    function battery(car) {
        return ['Electric', 'Hybrid', 'Plug-in hybrid'].includes(car.fuel)
            ? measure(car.batteryKwh ?? car.batteryKWh, 'kWh') : notApplicable();
    }

    function consumption(car) {
        return car.fuel === 'Electric' ? notApplicable()
            : measure(car.consumptionL100km, 'L/100 km');
    }

    function equipment(car) {
        return Array.isArray(car.equipment) && car.equipment.length
            ? car.equipment.map(item => N.label(item)).join('; ')
            : unknown();
    }

    function price(car) {
        return typeof car.price === 'number' && Number.isFinite(car.price) && car.price >= 0
            ? `${number(car.price)} EUR` : unknown();
    }

    function render() {
        const chosen = ids.map(id => byId.get(id));

        selects.forEach((select, index) => {
            N.options(select, [
                ['', tr('Select vehicle', 'Zgjidh automjetin')],
                ...cars.filter(car => String(car.id) !== ids[1 - index])
                    .map(car => [String(car.id), `${N.name(car)} (${car.year})`])
            ]);
            select.value = ids[index] || '';
        });

        status.textContent = overflow
            ? tr('Only two saved vehicles are shown. Select another model to replace one.', 'Shfaqen vetëm dy automjete të ruajtura. Zgjidh një model tjetër për të zëvendësuar njërin.')
            : tr(`${chosen.length} of 2 vehicles selected.`, `${chosen.length} nga 2 automjete të zgjedhura.`);

        if (chosen.length !== 2) {
            output.textContent = tr('Select two different vehicles to compare.', 'Zgjidh dy automjete të ndryshme për krahasim.');
            return;
        }

        const rows = [
            ['Price (EUR)', 'Çmimi (EUR)', price],
            ['Year', 'Viti', car => measure(car.year)],
            ['Body type', 'Karroceria', car => textValue(car.category)],
            ['Length (mm)', 'Gjatësia (mm)', car => dimension(car, 'lengthMm')],
            ['Width (mm)', 'Gjerësia (mm)', car => dimension(car, 'widthMm')],
            ['Height (mm)', 'Lartësia (mm)', car => dimension(car, 'heightMm')],
            ['Wheelbase (mm)', 'Baza e rrotave (mm)', car => dimension(car, 'wheelbaseMm')],
            ['Seats', 'Vendet', car => measure(car.seats)],
            ['Mileage (km)', 'Kilometrazhi (km)', car => measure(car.km, 'km')],
            ['Powertrain', 'Sistemi i lëvizjes', car => textValue(car.fuel)],
            ['Engine', 'Motori', car => textValue(car.engine)],
            ['Power (hp)', 'Fuqia (hp)', car => measure(car.hp, 'hp')],
            ['Transmission', 'Transmisioni', car => textValue(car.transmission)],
            ['Electric driving range (km)', 'Autonomia elektrike (km)', electricRange],
            ['Battery capacity (kWh)', 'Kapaciteti i baterisë (kWh)', battery],
            ['Fuel consumption (L/100 km)', 'Konsumi (L/100 km)', consumption],
            ['Equipment (illustrative)', 'Pajisjet (demonstrative)', equipment],
            ['Availability', 'Disponueshmëria', car => N.availability(car)]
        ];

        // Build a semantic comparison table with one column per vehicle.
        const headings = chosen.map(car => `
            <th scope="col">
                ${car.photo ? `<div class="photo-wrap">${N.image(car)}<span class="photo-label">${tr('Illustrative photo', 'Foto ilustruese')}</span></div>` : `<p>${tr('Photo pending', 'Fotografia në pritje')}</p>`}
                <h3>${escapeHtml(N.name(car))} (${escapeHtml(car.year)})</h3>
                <a href="vehicle.html?id=${encodeURIComponent(car.id)}" class="btn-secondary">
                    ${tr('View details', 'Shiko detajet')}
                </a>
            </th>
        `).join('');

        const body = rows.map(([en, sq, getter]) => {
            const values = chosen.map(getter);
            const different = values.every(value => value !== unknown() && value !== notApplicable())
                && values[0] !== values[1];

            return `
                <tr${different ? ' class="different"' : ''}>
                    <th scope="row">${tr(en, sq)}</th>
                    ${values.map(value => `<td>${escapeHtml(value)}</td>`).join('')}
                </tr>
            `;
        }).join('');

        output.innerHTML = `
            <table>
                <caption>${tr('Side-by-side vehicle specifications', 'Specifikimet e automjeteve krah për krah')}</caption>
                <thead>
                    <tr>
                        <th scope="col">${tr('Specification', 'Specifikimi')}</th>
                        ${headings}
                    </tr>
                </thead>
                <tbody>${body}</tbody>
            </table>
        `;
        N.hydrate(output);
    }

    function save() {
        N.write(storageKey, ids);
        render();
    }

    selects.forEach((select, index) => {
        select.addEventListener('change', () => {
            const slots = [ids[0] || '', ids[1] || ''];
            slots[index] = select.value;
            ids = normalize(slots).slice(0, 2);
            overflow = false;
            save();
        });
    });

    clearButton.addEventListener('click', () => {
        ids = [];
        overflow = false;
        save();
    });

    document.addEventListener('nova:language', render);
    document.addEventListener('nova:compare', () => {
        const next = normalize(N.read(storageKey, []));
        overflow = next.length > 2;
        ids = next.slice(0, 2);
        save();
    });

    save();
})();
