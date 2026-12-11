'use strict';
(() => { const N = Nova; for (const s of document.querySelectorAll('.vehicle-select')) {
    N.options(s, N.cars.map(c => [c.id, N.name(c)]));
    const id = new URLSearchParams(location.search).get('id');
    if (N.cars.some(c => c.id === id))
        s.value = id;
} for (const d of document.querySelectorAll('input[type=date]')) {
    const now = new Date();
    d.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
} for (const f of document.querySelectorAll('.demo-form')) {
    f.addEventListener('submit', e => { e.preventDefault(); const date = f.querySelector('input[type=date]'), time = f.querySelector('input[type=time]'); if (date && time && new Date(date.value + 'T' + time.value) < new Date()) {
        f.querySelector('.form-status').textContent = N.tr('Choose a future date and time.', 'Zgjidh datë dhe orë në të ardhmen.');
        return;
    } if (f.reportValidity())
        f.querySelector('.form-status').textContent = N.tr('Validated successfully. Demo only — nothing was sent.', 'U validua me sukses. Vetëm demonstrim — asgjë nuk u dërgua.'); });
    f.addEventListener('input', () => f.querySelector('.form-status').textContent = '');
    document.addEventListener('nova:language', () => f.querySelector('.form-status').textContent = '');
} })();
