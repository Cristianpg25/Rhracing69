/* ============================================================
   RH RACING 69 — Scripts principales
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

    /* ── 1. Smooth scroll para todos los enlaces de anclaje ── */
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            const headerOffset = 95;
            const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    /* ── 2. Preloader ── */
    const preloader    = document.getElementById('preloader');
    const logoContainer = document.getElementById('logo-container');
    const startTime    = Date.now();
    const MIN_DISPLAY  = 1200;

    if (logoContainer) {
        requestAnimationFrame(() => logoContainer.classList.add('show'));
    }
    window.addEventListener('load', function () {
        const remaining = Math.max(0, MIN_DISPLAY - (Date.now() - startTime));
        setTimeout(() => { if (preloader) preloader.classList.add('hidden'); }, remaining);
    });

    /* ── 3. Copyright año dinámico ── */
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ── 4. Logos Reprogramación: animación colisión ── */
    const logoEls = document.querySelectorAll('.rp-logo-left, .rp-logo-right, .rp-x');
    if (logoEls.length) {
        const logoObserver = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('rp-visible');
                    logoObserver.unobserve(e.target);
                }
            });
        }, { threshold: 0.4 });
        logoEls.forEach(el => logoObserver.observe(el));
    }

    /* ── 5. Slide-In tarjetas de servicio ── */
    const slideCards = document.querySelectorAll('.slide-card');
    if (slideCards.length) {
        const slideObserver = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    const idx = Array.from(slideCards).indexOf(e.target);
                    setTimeout(() => e.target.classList.add('slide-visible'), idx * 80);
                    slideObserver.unobserve(e.target);
                }
            });
        }, { threshold: 0.15 });
        slideCards.forEach(card => slideObserver.observe(card));
    }

    /* ── 6. Validación del formulario de reserva ── */
    const form      = document.getElementById('reserva-form');
    const successMsg = document.getElementById('form-success');
    const submitBtn  = document.getElementById('submit-btn');
    const fechaInput = document.getElementById('fecha');

    if (fechaInput) {
        fechaInput.min = new Date().toISOString().split('T')[0];
    }

    function showError(fieldId, errId, show) {
        const field = document.getElementById(fieldId);
        const err   = document.getElementById(errId);
        if (!field || !err) return;
        field.classList.toggle('invalid', show);
        err.style.display = show ? 'block' : 'none';
    }

    function validateForm() {
        let valid = true;
        const nombre = (document.getElementById('nombre')?.value || '').trim();
        if (nombre.length < 2) { showError('nombre', 'err-nombre', true);  valid = false; }
        else                   { showError('nombre', 'err-nombre', false); }

        const email = (document.getElementById('email')?.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('email', 'err-email', true);  valid = false; }
        else                                             { showError('email', 'err-email', false); }

        const tel = (document.getElementById('telefono')?.value || '').trim();
        if (!/^[0-9\s+\-]{7,15}$/.test(tel)) { showError('telefono', 'err-telefono', true);  valid = false; }
        else                                  { showError('telefono', 'err-telefono', false); }

        const servicio = document.getElementById('servicio')?.value || '';
        if (!servicio) { showError('servicio', 'err-servicio', true);  valid = false; }
        else           { showError('servicio', 'err-servicio', false); }

        const fecha = document.getElementById('fecha')?.value || '';
        const today = new Date().toISOString().split('T')[0];
        if (!fecha || fecha < today) { showError('fecha', 'err-fecha', true);  valid = false; }
        else                         { showError('fecha', 'err-fecha', false); }

        return valid;
    }

    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (!validateForm()) return;
            if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Enviando...'; }
            setTimeout(() => {
                if (form)       form.style.display = 'none';
                if (successMsg) successMsg.style.display = 'block';
            }, 800);
        });

        ['nombre', 'email', 'telefono', 'servicio', 'fecha'].forEach(id => {
            document.getElementById(id)?.addEventListener('input', () => {
                document.getElementById(id)?.classList.remove('invalid');
                const err = document.getElementById('err-' + id);
                if (err) err.style.display = 'none';
            });
        });
    }

    /* ── 7. Filtro de motos ── */
    let activeMarca = 'all';
    let activeCc    = 'all';

    function applyFilters() {
        const cards      = document.querySelectorAll('.bike-card');
        const verMasWrap = document.getElementById('ver-mas-wrap');
        const noResults  = document.getElementById('no-results');
        const selMarca   = document.getElementById('select-marca');
        const selCc      = document.getElementById('select-cc');
        let filtered = 0;

        cards.forEach(card => {
            const marcaOk = activeMarca === 'all' || card.dataset.marca === activeMarca;
            const ccOk    = activeCc    === 'all' || card.dataset.cc    === activeCc;
            if (marcaOk && ccOk) {
                card.classList.remove('bike-hidden');
                filtered++;
            } else {
                card.classList.add('bike-hidden');
            }
        });

        /* FIX 2: borde naranja en select SOLO cuando su valor no es "all" */
        if (selMarca) selMarca.classList.toggle('is-active', activeMarca !== 'all');
        if (selCc)    selCc.classList.toggle('is-active',    activeCc    !== 'all');

        /* FIX 1: "Ver más" solo visible si no hay filtros activos */
        const isFiltered = activeMarca !== 'all' || activeCc !== 'all';
        if (verMasWrap) verMasWrap.style.display = isFiltered ? 'none' : 'block';

        if (noResults) noResults.classList.toggle('hidden', filtered > 0);
    }

    window.filterBikes = function (type, value) {
        if (type === 'marca') activeMarca = value;
        else                  activeCc    = value;
        applyFilters();
    };

    window.resetFilters = function () {
        activeMarca = 'all';
        activeCc    = 'all';
        const selMarca = document.getElementById('select-marca');
        const selCc    = document.getElementById('select-cc');
        /* FIX 2: resetear visualmente los selects a "Todas" */
        if (selMarca) { selMarca.value = 'all'; selMarca.classList.remove('is-active'); }
        if (selCc)    { selCc.value    = 'all'; selCc.classList.remove('is-active');    }
        applyFilters();
    };

    window.showAllBikes = function () {
        document.querySelectorAll('.bike-card.bike-hidden').forEach((card, i) => {
            setTimeout(() => card.classList.remove('bike-hidden'), i * 60);
        });
        const wrap = document.getElementById('ver-mas-wrap');
        if (wrap) wrap.style.display = 'none';
    };

});
