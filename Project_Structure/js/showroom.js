'use strict';
(() => {
    const viewer = document.getElementById('showroom-viewer');
    if (!viewer) return;

    const modelConfigs = [
        { name: 'Mercedes-Benz C220', file: 'mercedes-benz-w206-c220.glb', orbit: '35deg 76deg auto', fov: 28, target: '0m 0.65m 0m', offsetY: 44 },
        { name: 'Volkswagen Golf 7', file: 'volkswagen-golf-7-mk7.glb', orbit: '35deg 76deg auto', fov: 29, target: '0m 0.86m 0m', offsetY: 56 },
        { name: 'Audi A8', file: 'audi-a8.glb', orbit: '35deg 76deg auto', fov: 27, target: '0m -0.08m 0m', offsetY: 52 },
        { name: 'BMW X6', file: 'bmw-x6-2020.glb', orbit: '35deg 76deg auto', fov: 28, target: '0m 0.74m 0m', offsetY: 52 },
        { name: 'Hyundai Tucson', file: 'hyundai-tucson-plug-in-hybrid-2025.glb', orbit: '35deg 76deg auto', fov: 26, target: '0m 0.009m 0m', offsetY: 52 }
    ];

    const status = document.getElementById('model-status');
    const name = document.getElementById('studio-name');
    const pause = document.getElementById('pause-car');
    const frontPlate = document.getElementById('plate-front');
    const rearPlate = document.getElementById('plate-rear');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    let index = 0;
    let paused = reduced.matches;
    let ready = false;
    let last = Date.now();
    let dragging = false;
    let zoom = 28;
    let switchToken = 0;
    const cache = new Map();

    const tr = (en, sq) => (window.Nova ? Nova.tr(en, sq) : en);

    function updatePause() {
        pause.textContent = paused ? '▶' : 'Ⅱ';
        pause.setAttribute('aria-label', paused ? tr('Play', 'Nis') : tr('Pause', 'Ndalo'));
        viewer.toggleAttribute('auto-rotate', !paused);
    }

    function setHotspot(el, x, y, z, nx, ny, nz) {
        el.setAttribute('data-position', `${x}m ${y}m ${z}m`);
        el.setAttribute('data-normal', `${nx}m ${ny}m ${nz}m`);
    }

    function updatePlateHotspots() {
        if (typeof viewer.getDimensions !== 'function' || typeof viewer.getBoundingBoxCenter !== 'function') return;

        const size = viewer.getDimensions();
        const center = viewer.getBoundingBoxCenter();
        if (!size || !center) return;

        const halfX = Number(size.x || 0) / 2;
        const halfY = Number(size.y || 0) / 2;
        const halfZ = Number(size.z || 0) / 2;
        const minX = Number(center.x || 0) - halfX;
        const maxX = Number(center.x || 0) + halfX;
        const minY = Number(center.y || 0) - halfY;
        const maxZ = Number(center.z || 0) + halfZ;
        const minZ = Number(center.z || 0) - halfZ;
        const safeX = 0;
        const frontY = minY + size.y * 0.23;
        const rearY = minY + size.y * 0.25;
        const frontZ = maxZ - size.z * 0.075;
        const rearZ = minZ + size.z * 0.075;

        setHotspot(frontPlate, safeX * 0, frontY, frontZ, 0, 0, 1);
        setHotspot(rearPlate, safeX * 0, rearY, rearZ, 0, 0, -1);
    }

    function applyModelConfig(cfg) {
        viewer.alt = cfg.name;
        viewer.setAttribute('camera-orbit', cfg.orbit);
        viewer.setAttribute('camera-target', cfg.target);
        viewer.setAttribute('field-of-view', cfg.fov + 'deg');
        viewer.style.setProperty('--car-offset-y', `${cfg.offsetY}px`);
        zoom = cfg.fov;
    }

    async function preloadModel(i) {
        if (cache.has(i)) return cache.get(i);
        const cfg = modelConfigs[i];
        const promise = fetch('assets/models/' + cfg.file)
            .then(response => {
                if (!response.ok) throw new Error('Failed to load model: ' + cfg.file);
                return response.blob();
            })
            .then(blob => URL.createObjectURL(blob));
        cache.set(i, promise);
        return promise;
    }

    function warmCache() {
        modelConfigs.forEach((_, i) => preloadModel(i).catch(() => {}));
    }

    async function move(step) {
        const nextIndex = (index + step + modelConfigs.length) % modelConfigs.length;
        const cfg = modelConfigs[nextIndex];
        const token = ++switchToken;
        ready = false;
        last = Date.now();
        status.hidden = true;

        try {
            const url = await preloadModel(nextIndex);
            if (token !== switchToken) return;
            index = nextIndex;
            applyModelConfig(cfg);
            name.textContent = cfg.name;
            viewer.src = url;
        } catch (error) {
            if (token !== switchToken) return;
            status.textContent = tr('Vehicle unavailable. Try the next model.', 'Automjeti nuk u ngarkua. Provo modelin tjetër.');
            status.hidden = false;
        }
    }

    viewer.addEventListener('load', () => {
        ready = true;
        last = Date.now();
        status.hidden = true;
        applyModelConfig(modelConfigs[index]);
        updatePlateHotspots();
        preloadModel((index + 1) % modelConfigs.length).catch(() => {});
        preloadModel((index - 1 + modelConfigs.length) % modelConfigs.length).catch(() => {});
    });

    viewer.addEventListener('error', () => {
        ready = false;
        status.textContent = tr('Vehicle unavailable. Try the next model.', 'Automjeti nuk u ngarkua. Provo modelin tjetër.');
        status.hidden = false;
    });

    document.getElementById('prev-car').onclick = () => move(-1);
    document.getElementById('next-car').onclick = () => move(1);
    pause.onclick = () => {
        paused = !paused;
        last = Date.now();
        updatePause();
    };

    for (const [id, delta] of [['zoom-in', -4], ['zoom-out', 4]]) {
        document.getElementById(id).onclick = () => {
            zoom = Math.max(16, Math.min(42, zoom + delta));
            viewer.setAttribute('field-of-view', zoom + 'deg');
            last = Date.now();
        };
    }

    viewer.addEventListener('pointerdown', () => {
        dragging = true;
        last = Date.now();
    });
    window.addEventListener('pointerup', () => {
        if (dragging) {
            dragging = false;
            last = Date.now();
        }
    });
    window.addEventListener('pointercancel', () => {
        dragging = false;
        last = Date.now();
    });
    viewer.addEventListener('wheel', () => { last = Date.now(); }, { passive: true });
    document.addEventListener('nova:language', updatePause);
    reduced.addEventListener('change', event => {
        if (event.matches) {
            paused = true;
            updatePause();
        }
    });

    setInterval(() => {
        if (ready && !paused && !dragging && !document.hidden && !document.querySelector('dialog[open]') && Date.now() - last >= 10000) {
            move(1);
        }
    }, 500);

    applyModelConfig(modelConfigs[0]);
    name.textContent = modelConfigs[0].name;
    updatePause();
    status.hidden = true;
    warmCache();

    customElements.whenDefined('model-viewer').then(() => {
        if (viewer.loaded) {
            ready = true;
            status.hidden = true;
            last = Date.now();
            applyModelConfig(modelConfigs[index]);
            updatePlateHotspots();
        }
    });

    setTimeout(() => {
        if (!customElements.get('model-viewer')) {
            status.textContent = tr('Connect to the internet to view the vehicles.', 'Lidhu me internetin për të parë automjetet.');
            status.hidden = false;
        }
    }, 12000);
})();
