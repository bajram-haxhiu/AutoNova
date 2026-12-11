'use strict';
(() => {
    const N = Nova;
    function render() {
        for (const id of ['category-grid', 'home-categories']) {
            const el = N.$(id);
            if (!el)
                continue;
            el.innerHTML = CATEGORIES.map(category => {
                const { key, en, sq, coverId, description } = category;
                const members = N.cars.filter(car => N.categoryMatch(car, key));
                const cover = members.find(car => car.id === coverId) || members[0];
                return `<div class="col-12 col-md-6 col-lg-4"><a class="category-card-new" href="${N.url('vehicles', '?category=' + encodeURIComponent(key))}">${cover ? N.image(cover) : ''}<div class="category-copy"><h3>${N.tr(en, sq)}</h3><p>${N.tr(...description)}</p><p>${members.length} ${N.tr('vehicles • Explore →', 'automjete • Eksploro →')}</p></div></a></div>`;
            }).join('');
            N.hydrate(el);
        }
    }
    document.addEventListener('nova:language', render);
    render();
})();
