'use strict';
(() => { const N = Nova, { $, tr } = N; const count = () => { if ($('favorite-count'))
    $('favorite-count').textContent = N.favorites().length; document.querySelectorAll('[data-favorite]').forEach(b => { const on = N.favorites().includes(b.dataset.favorite); b.textContent = on ? '♥' : '♡'; b.setAttribute('aria-pressed', on); }); }; document.addEventListener('nova:favorites', count); count(); window.addEventListener('storage', () => { count(); document.dispatchEvent(new Event('nova:favorites')); }); const status = document.createElement('div'); status.className = 'toast-note'; status.setAttribute('role', 'status'); document.body.append(status); let timer; document.addEventListener('click', e => { const b = e.target.closest('[data-compare]'); if (!b)
    return; const saved = N.read('nova-compare', []), ids = Array.isArray(saved) ? [...new Set(saved.map(String).filter(id => N.cars.some(car => car.id === id)))] : [], id = b.dataset.compare; let msg; if (ids.includes(id))
    msg = tr('Already selected.', 'Është zgjedhur tashmë.');
else if (ids.length >= 2)
    msg = tr('Maximum two vehicles. Remove one on Compare.', 'Maksimumi dy automjete. Hiq një te Krahasimi.');
else {
    N.write('nova-compare', [...ids, id]);
    document.dispatchEvent(new Event('nova:compare'));
    msg = tr('Added to comparison.', 'U shtua në krahasim.');
} status.textContent = msg; status.classList.add('visible'); clearTimeout(timer); timer = setTimeout(() => status.classList.remove('visible'), 3500); }); for (const id of ['fin-price', 'fin-deposit', 'fin-rate']) {
    const n = $(id);
    if (!n)
        continue;
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = n.min;
    slider.max = id === 'fin-price' ? 100000 : n.max;
    slider.step = id === 'fin-price' ? 100 : n.step || 1;
    slider.value = n.value;
    slider.setAttribute('aria-label', n.parentElement.textContent.trim());
    n.after(slider);
    slider.oninput = () => { n.value = slider.value; n.dispatchEvent(new Event('input', { bubbles: true })); };
    n.addEventListener('input', () => slider.value = n.value);
} if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) {
        e.target.classList.add('revealed');
        observer.unobserve(e.target);
    } }));
    document.querySelectorAll('main>.section').forEach(x => { x.classList.add('reveal'); observer.observe(x); });
} })();
