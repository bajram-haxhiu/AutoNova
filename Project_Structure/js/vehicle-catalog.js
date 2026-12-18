'use strict';

(() => {
    const N = Nova;
    const { $, cars, tr, label, options } = N;
    const grid = $('catalog');
    const featured = $('featured');
    const brands = [...new Set(cars.map(car => car.brand))].sort();
    const cats = CATEGORIES.map(category => category.key);
    const fuels = ['Petrol', 'Diesel', 'Hybrid', 'Plug-in hybrid', 'Electric'];
    const ranges = [[0, 5000], [5000, 10000], [10000, 15000], [15000, 25000], [25000, 40000], [40000, 60000], [60000, Infinity]];

    function setup() {
        if (!grid) {
            return;
        }
        const all = tr('All', 'Të gjitha');
        options($('brand-filter'), [['', all], ...brands.map(brand => [brand, brand])]);
        options($('category-filter'), [['', all], ...CATEGORIES.map(category => [category.key, tr(category.en, category.sq)])]);
        options($('fuel-filter'), [['', all], ...fuels.map(fuel => [fuel, label(fuel)])]);
        options($('budget-filter'), [['', all], ['0', '< €5,000'], ['1', '€5,000 – 9,999'], ['2', '€10,000 – 14,999'], ['3', '€15,000 – 24,999'], ['4', '€25,000 – 39,999'], ['5', '€40,000 – 59,999'], ['6', '€60,000+']]);
        options($('sort-filter'), [
            ['', tr('Recommended', 'Rekomanduar')],
            ['low', tr('Price: low to high', 'Çmimi: në rritje')],
            ['high', tr('Price: high to low', 'Çmimi: në zbritje')],
            ['new', tr('Newest', 'Më të rejat')],
            ['km', tr('Mileage', 'Kilometrat')]
        ]);
    }

    function render() {
        if (featured) {
            const featuredIds = ['3', '63', '13', '59', '99', '128'];
            featured.innerHTML = featuredIds.map(id => cars.find(car => car.id === id)).filter(Boolean).map(N.card).join('');
            N.hydrate(featured);
        }
        if (!grid) {
            return;
        }
        const query = $('search').value.trim().toLowerCase();
        const brand = $('brand-filter').value;
        const category = $('category-filter').value;
        const fuel = $('fuel-filter').value;
        const budget = $('budget-filter').value;
        const sort = $('sort-filter').value;
        const onlyFavorites = $('favorites-only').checked;
        const favorites = N.favorites();
        let result = cars.filter(car =>
            N.name(car).toLowerCase().includes(query) &&
            (!brand || car.brand === brand) &&
            N.categoryMatch(car, category) &&
            (!fuel || car.fuel === fuel) &&
            (!budget || (car.price >= ranges[+budget][0] && car.price < ranges[+budget][1])) &&
            (!onlyFavorites || favorites.includes(car.id))
        );
        if (!sort) {
            const groups = CATEGORIES.map(group => result.filter(car => car.collection === group.key));
            result = [];
            while (groups.some(group => group.length)) {
                for (const group of groups) {
                    if (group.length) {
                        result.push(group.shift());
                    }
                }
            }
        } else if (sort === 'low') {
            result.sort((a, b) => a.price - b.price);
        } else if (sort === 'high') {
            result.sort((a, b) => b.price - a.price);
        } else if (sort === 'km') {
            result.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
        } else if (sort === 'new') {
            result.sort((a, b) => b.year - a.year);
        }
        $('result-count').textContent = `${result.length} ${tr('Matching vehicles', 'Automjete që përputhen')}`;
        grid.innerHTML = result.length
            ? result.map(N.card).join('')
            : `<div class="panel empty">${tr('No vehicles match your filters.', 'Asnjë automjet nuk përputhet me filtrat.')}</div>`;
        N.hydrate(grid);
    }

    setup();
    if (grid) {
        const params = new URLSearchParams(location.search);
        if (brands.includes(params.get('brand'))) {
            $('brand-filter').value = params.get('brand');
        }
        if (params.get('favorites') === '1') {
            $('favorites-only').checked = true;
        }
        if (cats.includes(params.get('category'))) {
            $('category-filter').value = params.get('category');
        }
        $('filters').addEventListener('input', render);
        $('filters').addEventListener('submit', event => event.preventDefault());
        $('filters').addEventListener('reset', () => setTimeout(() => {
            $('sort-filter').value = '';
            render();
        }, 0));
        $('sort-filter').addEventListener('change', render);
    }
    document.addEventListener('nova:language', () => {
        setup();
        render();
    });
    document.addEventListener('nova:favorites', render);
    render();
})();
