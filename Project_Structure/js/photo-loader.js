'use strict';

// Resolve model-family photographs from Wikimedia Commons only when needed.
// Metadata matching is not visual verification of the specific vehicle.
window.NovaPhotos = (() => {
    const root = document.body.dataset.root || '';
    const queries = window.NOVA_PHOTO_QUERIES || {};
    const local = window.NOVA_LOCAL_PHOTOS || [];
    const credits = window.NOVA_PHOTO_CREDITS || {};
    const studio = new Set(window.NOVA_STUDIO_PHOTOS || []);
    const pending = new Map();
    let queue = Promise.resolve();
    const normalize = value => String(value).normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const contains = (text, term) => (` ${normalize(text)} `).includes(` ${normalize(term)} `);

    function searchLink(id) {
        const q = queries[id];
        return q ? `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(q.model + ' ' + q.year + ' ' + (q.variant[0] || ''))}&title=Special:MediaSearch&type=image` : '';
    }

    function score(page, q) {
        const info = page.imageinfo?.[0];
        const title = page.title || '';
        const license = info?.extmetadata?.LicenseShortName?.value || '';
        if (!info?.thumburl || !/^CC BY(?:-SA)?\s|^CC0|^Public domain/i.test(license) ||
            !([q.model, ...(q.aliases || [])].some(name => contains(title, name))) || /interior|dashboard|engine|logo|badge|wheel|drawing|render|concept|chassis|brochure|rear seat/i.test(title)) {
            return -1;
        }
        if (q.variant.length && !q.variant.some(term => contains(title, term))) {
            return -1;
        }
        const exactYear = contains(title, q.year);
        const generation = q.generation.some(term => term.length > 1 && contains(title, term));
        // A filename must identify the model and either its year or generation.
        if (!exactYear && !generation) return -1;
        const front = /front|3\/4|three.quarter/i.test(title);
        return (exactYear ? 20 : 0) + (generation ? 15 : 0) + (front ? 5 : 0);
    }

    async function lookup(id) {
        const q = queries[id];
        if (!q) return null;
        try {
            const saved = JSON.parse(localStorage.getItem(`nova-commons-v1-${id}`));
            if (saved?.url && saved?.source) return saved;
        } catch { /* Storage can be disabled. */ }
        const terms = [q.model, ...(q.aliases || [])].flatMap(name => [
            `"${name}" ${q.year} ${q.variant[0] || ''} filetype:bitmap`,
            `"${name}" ${q.generation[0]} ${q.variant[0] || ''} filetype:bitmap`
        ]);
        for (const term of [...new Set(terms)]) {
            const params = new URLSearchParams({
                action: 'query', generator: 'search', gsrnamespace: '6',
                gsrsearch: term, gsrlimit: '16', prop: 'imageinfo',
                iiprop: 'url|extmetadata', iiurlwidth: '800',
                iiextmetadatafilter: 'LicenseShortName|Artist|LicenseUrl',
                format: 'json', origin: '*'
            });
            try {
                const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
                    signal: AbortSignal.timeout(12000)
                });
                if (!response.ok) continue;
                const result = await response.json();
                const best = Object.values(result.query?.pages || {})
                    .map(page => ({ page, score: score(page, q) }))
                    .filter(item => item.score >= 0).sort((a, b) => b.score - a.score)[0];
                if (!best) continue;
                const info = best.page.imageinfo[0];
                const entry = {
                    url: info.thumburl, source: info.descriptionurl,
                    title: best.page.title,
                    author: (info.extmetadata?.Artist?.value || '').replace(/<[^>]*>/g, ' '),
                    license: info.extmetadata?.LicenseShortName?.value || '',
                    licenseUrl: info.extmetadata?.LicenseUrl?.value || ''
                };
                try { localStorage.setItem(`nova-commons-v1-${id}`, JSON.stringify(entry)); } catch { /* optional */ }
                return entry;
            } catch { /* Retry with generation query. */ }
        }
        return null;
    }

    function resolve(id) {
        if (!pending.has(id)) {
            // Serial requests respect the Commons API and avoid flooding it.
            const job = queue.then(() => lookup(id));
            pending.set(id, job);
            queue = job.catch(() => null);
        }
        return pending.get(id);
    }

    function originalUrl(id) {
        if (id === -1) return 'https://commons.wikimedia.org/wiki/Special:FilePath/A_Porsche_Taycan.jpg?width=1000';
        return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1000`;
    }

    function originalSource(id) {
        return id === -1 ? 'https://commons.wikimedia.org/wiki/File:A_Porsche_Taycan.jpg' : `https://www.pexels.com/photo/${id}/`;
    }

    function load(img, id, onSuccess, onFailure) {
        const ticket = Symbol();
        img.novaPhotoTicket = ticket;
        const active = () => img.novaPhotoTicket === ticket;
        const attempt = (url, credit, next) => {
            if (!active()) return;
            img.onload = () => { if (active()) { img.onload = null; img.onerror = null; onSuccess(credit); } };
            img.onerror = () => { if (active()) { img.onload = null; img.onerror = null; next(); } };
            img.src = url;
        };
        const commons = async () => {
            if (!active()) return;
            const candidate = await resolve(id);
            if (!active()) return;
            if (candidate) attempt(candidate.url, candidate, onFailure);
            else onFailure();
        };
        const remote = () => {
            if (!queries[id] || queries[id].original) {
                attempt(originalUrl(id), { source: originalSource(id), title: 'Existing illustrative photograph' }, commons);
            } else commons();
        };
        if (studio.has(id)) {
            attempt(
                `${root}assets/images/vehicles/photos/${id}.webp`,
                { title: 'AI-assisted illustrative studio image', illustrative: true },
                onFailure
            );
        } else if (local.includes(id)) {
            attempt(`${root}assets/images/vehicles/photos/${id}.jpg`, credits[id] || {}, remote);
        } else {
            remote();
        }
    }

    // Defer API requests for cards outside the viewport.
    const waiting = new WeakMap();
    const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                observer.unobserve(entry.target);
                const run = waiting.get(entry.target);
                waiting.delete(entry.target);
                run?.();
            }
        });
    }, { rootMargin: '300px' }) : null;

    function lazy(img, callback) {
        if (observer && img.loading === 'lazy') {
            waiting.set(img, callback);
            observer.observe(img);
        } else callback();
    }

    return { load, lazy, searchLink, originalSource, queries, credits };
})();
