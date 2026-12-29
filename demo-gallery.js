(() => {
    'use strict';
    const API = 'https://addguru.xyz/albumstudio/demo-api.php';
    const modal = document.getElementById('demoGalleryModal');
    const grid = document.getElementById('demoGalleryGrid');
    const status = document.getElementById('demoGalleryStatus');
    const total = document.getElementById('demoGalleryTotal');
    const countLabel = document.getElementById('demoGalleryCount');
    const lightbox = document.getElementById('demoLightbox');
    const lightboxImage = document.getElementById('demoLightboxImage');
    const lightboxCaption = document.getElementById('demoLightboxCaption');
    let pages = [];
    let filtered = [];
    let activeCategory = 'all';
    let currentIndex = 0;
    let loaded = false;
    let previousOverflow = '';
    const labels = {
        wedding: 'Wedding', birthday: 'Birthday',
        'rice-ceremony': 'Rice Ceremony', upanoyon: 'Upanoyon', other: 'Other'
    };

    async function fetchPages() {
        status.textContent = 'Loading demo pages...';
        try {
            const response = await fetch(`${API}?action=list`, { headers: { 'Accept': 'application/json' }, cache: 'no-store' });
            if (!response.ok) throw new Error('Could not load demo gallery.');
            const result = await response.json();
            if (!result.success || !Array.isArray(result.pages)) throw new Error(result.message || 'Invalid gallery response.');
            pages = result.pages;
            loaded = true;
            const countText = `${pages.length} ${pages.length === 1 ? 'preview' : 'previews'} · Opens as a Gallery`;
            if (countLabel) countLabel.textContent = countText;
            render();
        } catch (error) {
            status.textContent = error.message || 'Unable to load demo pages.';
            grid.innerHTML = '<div class="col-span-full text-center py-16 px-4"><p class="text-gray-300 font-semibold">Demo gallery is not available right now.</p><p class="text-gray-500 text-xs mt-2">Please try again in a moment.</p></div>';
        }
    }

    function render() {
        filtered = activeCategory === 'all' ? pages.slice() : pages.filter(page => page.category === activeCategory);
        total.textContent = `${filtered.length} pages`;
        status.textContent = filtered.length ? 'Watermarked demo previews' : 'No pages uploaded in this category yet.';
        grid.replaceChildren();
        if (!filtered.length) {
            const empty = document.createElement('div');
            empty.className = 'col-span-full text-center py-16 text-gray-500 text-sm';
            empty.textContent = 'No demo pages available in this category yet.';
            grid.append(empty);
            return;
        }
        filtered.forEach((page, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'demo-page-card';
            button.setAttribute('aria-label', `View ${page.title || 'Demo page'} ${index + 1}`);
            const image = document.createElement('img');
            image.loading = 'lazy';
            image.decoding = 'async';
            image.alt = 'Watermarked album demo preview';
            image.src = page.url;
            const meta = document.createElement('div');
            meta.className = 'demo-page-meta';
            const name = document.createElement('div');
            name.className = 'demo-page-name';
            name.textContent = `Demo ${String(index + 1).padStart(2, '0')}`;
            const category = document.createElement('div');
            category.className = 'demo-page-category';
            category.textContent = `${labels[page.category] || 'Album Design'} · ${page.title || 'Album Demo'}`;
            meta.append(name, category);
            button.append(image, meta);
            button.addEventListener('click', () => openLightbox(index));
            grid.append(button);
        });
    }

    function lockScroll() {
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
    }
    function unlockScroll() { document.body.style.overflow = previousOverflow; }

    window.openDemoGallery = function () {
        if (!modal) return;
        lockScroll();
        modal.classList.remove('hidden');
        if (!loaded) fetchPages(); else render();
    };
    window.closeDemoGallery = function () {
        modal.classList.add('hidden');
        if (lightbox && !lightbox.classList.contains('hidden')) closeDemoLightbox();
        unlockScroll();
    };
    window.openDemoLightbox = function () { /* reserved for accessible integrations */ };
    function openLightbox(index) {
        currentIndex = index;
        const page = filtered[currentIndex];
        if (!page) return;
        lightboxImage.src = page.url;
        lightboxCaption.textContent = `${page.title || 'Album Demo'} · ${labels[page.category] || 'Album Design'} · ${currentIndex + 1} / ${filtered.length}`;
        lightbox.classList.remove('hidden');
        lightbox.classList.add('flex');
    }
    window.closeDemoLightbox = function () {
        lightbox.classList.add('hidden');
        lightbox.classList.remove('flex');
        lightboxImage.removeAttribute('src');
    };
    window.stepDemoLightbox = function (direction) {
        if (!filtered.length) return;
        currentIndex = (currentIndex + direction + filtered.length) % filtered.length;
        openLightbox(currentIndex);
    };

    document.getElementById('demoCategoryFilters')?.addEventListener('click', event => {
        const button = event.target.closest('[data-demo-category]');
        if (!button) return;
        activeCategory = button.dataset.demoCategory;
        document.querySelectorAll('.demo-filter').forEach(item => item.classList.toggle('active', item === button));
        render();
    });
    document.addEventListener('keydown', event => {
        if (!modal || modal.classList.contains('hidden')) return;
        if (event.key === 'Escape') {
            if (lightbox && !lightbox.classList.contains('hidden')) closeDemoLightbox();
            else window.closeDemoGallery();
        } else if (lightbox && !lightbox.classList.contains('hidden')) {
            if (event.key === 'ArrowRight') window.stepDemoLightbox(1);
            if (event.key === 'ArrowLeft') window.stepDemoLightbox(-1);
        }
    });
})();
