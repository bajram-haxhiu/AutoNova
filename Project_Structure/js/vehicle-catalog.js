'use strict';
(() => {
    const N = Nova, { $, cars, tr, label, options } = N, grid = $('catalog'), featured = $('featured');
    const brands = [...new Set(cars.map(c => c.brand))].sort(), cats = CATEGORIES.map(c => c.key), fuels = ['Petrol', 'Diesel', 'Hybrid', 'Plug-in hybrid', 'Electric'];
    const ranges = [[0, 5000], [5000, 10000], [10000, 15000], [15000, 25000], [25000, 40000], [40000, 60000], [60000, Infinity]];
    function setup() { if (!grid)
        return; const all = tr('All', 'Të gjitha'); options($('brand-filter'), [['', all], ...brands.map(x => [x, x])]); options($('category-filter'), [['', all], ...cats.map(x => [x, label(x)])]); options($('fuel-filter'), [['', all], ...fuels.map(x => [x, label(x)])]); options($('budget-filter'), [['', all], ['0', '< €5,000'], ['1', '€5,000 – 9,999'], ['2', '€10,000 – 14,999'], ['3', '€15,000 – 24,999'], ['4', '€25,000 – 39,999'], ['5', '€40,000 – 59,999'], ['6', '€60,000+']]); options($('sort-filter'), [['', '' + tr('Recommended', 'Rekomanduar')], ['low', tr('Price: low to high', 'Çmimi: në rritje')], ['high', tr('Price: high to low', 'Çmimi: në zbritje')], ['new', tr('Newest', 'Më të rejat')], ['km', tr('Mileage', 'Kilometrat')]]); }
    function render() { if (featured) {
        featured.innerHTML = [0, 2, 5, 9, 6, 10].map(i => N.card(cars[i])).join('');
        N.hydrate(featured);
    } if (!grid)
        return; let q = $('search').value.trim().toLowerCase(), b = $('brand-filter').value, k = $('category-filter').value, f = $('fuel-filter').value, r = $('budget-filter').value, s = $('sort-filter').value; let result = cars.filter(c => N.name(c).toLowerCase().includes(q) && (!b || c.brand === b) && N.categoryMatch(c, k) && (!f || c.fuel === f) && (!r || c.price >= ranges[+r][0] && c.price < ranges[+r][1]) && (!$('favorites-only').checked || N.favorites().includes(c.id))); if (!s) {
        const groups = [result.filter(c => c.price < 10000), result.filter(c => c.price >= 10000 && c.price < 20000), result.filter(c => c.price >= 20000 && c.price < 40000), result.filter(c => c.price >= 40000)];
        result = [];
        while (groups.some(g => g.length)) {
            for (const g of groups)
                if (g.length)
                    result.push(g.shift());
        }
    } if (s === 'low')
        result.sort((a, b) => a.price - b.price); if (s === 'high')
        result.sort((a, b) => b.price - a.price); if (s === 'km')
        result.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity)); if (s === 'new')
        result.sort((a, b) => b.year - a.year); $('result-count').textContent = `${result.length} ${tr('Matching vehicles', 'Automjete që përputhen')}`; grid.innerHTML = result.length ? result.map(N.card).join('') : `<div class="panel empty">${tr('No vehicles match your filters.', 'Asnjë automjet nuk përputhet me filtrat.')}</div>`; N.hydrate(grid); }
    setup();
    if (grid) {
        const p = new URLSearchParams(location.search);
        if (brands.includes(p.get('brand')))
            $('brand-filter').value = p.get('brand');
        if (p.get('favorites') === '1')
            $('favorites-only').checked = true;
        if (cats.includes(p.get('category')))
            $('category-filter').value = p.get('category');
        $('filters').addEventListener('input', render);
        $('filters').addEventListener('submit', e => e.preventDefault());
        $('filters').addEventListener('reset', () => setTimeout(() => { $('sort-filter').value = ''; render(); }, 0));
        $('sort-filter').addEventListener('change', render);
    }
    document.addEventListener('nova:language', () => { setup(); render(); });
    document.addEventListener('nova:favorites', render);
    render();
})();
