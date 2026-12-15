// Small-screen controls for the storefront. Existing catalog actions remain shared.
function handleStoreSearchKey(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    showStoreSearchResults();
  } else if (event.key === 'Escape') {
    setMobileSearchOpen(false);
  }
}

function setMobileSearchOpen(open) {
  const header = document.querySelector('.store-header');
  const toggle = document.getElementById('mobileSearchToggle');
  const input = document.getElementById('searchInput');
  if (!header || !toggle || !input) return;
  header.classList.toggle('is-search-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Tutup pencarian' : 'Buka pencarian');
  if (open) input.focus();
  else if (document.activeElement === input) input.blur();
}

function showStoreSearchResults() {
  if (window.matchMedia('(max-width: 767px)').matches) setMobileSearchOpen(false);
  scrollToSection('katalogSection');
}

function initMobileCompact() {
  const toggle = document.getElementById('mobileSearchToggle');
  const input = document.getElementById('searchInput');
  const filterToggle = document.getElementById('mobileFiltersToggle');
  const filters = document.getElementById('advancedFilters');
  if (!toggle || !input || !filterToggle || !filters) return;

  const syncSearch = () => toggle.classList.toggle('has-query', Boolean(input.value.trim()));
  toggle.addEventListener('click', () => setMobileSearchOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.getElementById('mobileSearchSubmit')?.addEventListener('click', showStoreSearchResults);
  input.addEventListener('input', syncSearch);
  document.getElementById('clearSearchBtn')?.addEventListener('click', () => queueMicrotask(syncSearch));
  syncSearch();

  const setFiltersOpen = (open) => {
    filters.classList.toggle('is-open', open);
    filterToggle.setAttribute('aria-expanded', String(open));
  };
  const syncFilters = () => {
    const count = ['filterMinPrice', 'filterMaxPrice', 'filterSpec']
      .filter((id) => document.getElementById(id)?.value !== '').length;
    const badge = filterToggle.querySelector('.mobile-filter-count');
    if (badge) {
      badge.textContent = `${count} aktif`;
      badge.hidden = count === 0;
    }
  };
  filterToggle.addEventListener('click', () => setFiltersOpen(!filters.classList.contains('is-open')));
  filters.addEventListener('submit', () => {
    // The existing submit handler validates and applies the filter values first.
    if (document.getElementById('filterMaxPrice')?.validity.valid) {
      syncFilters();
      setFiltersOpen(false);
    }
  });
  filters.addEventListener('reset', () => queueMicrotask(() => { syncFilters(); setFiltersOpen(false); }));
  syncFilters();

  const navItems = [...document.querySelectorAll('[data-mobile-nav]')];
  const updateNav = () => {
    const isOpen = (id) => {
      const element = document.getElementById(id);
      return element && !element.classList.contains('hidden');
    };
    const reached = (id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 90;
    const active = isOpen('orderHistoryModal') ? 'orders' : isOpen('wishlistDrawer') ? 'wishlist'
      : reached('caraOrderSection') ? 'how' : reached('katalogSection') ? 'catalog' : 'home';
    navItems.forEach((item) => {
      const selected = item.dataset.mobileNav === active;
      item.classList.toggle('is-active', selected);
      if (['home', 'catalog', 'how'].includes(item.dataset.mobileNav) && selected) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    });
  };
  let framePending = false;
  window.addEventListener('scroll', () => {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => { framePending = false; updateNav(); });
  }, { passive: true });
  window.addEventListener('resize', updateNav);
  const observer = new MutationObserver(updateNav);
  ['wishlistDrawer', 'orderHistoryModal'].forEach((id) => {
    const element = document.getElementById(id);
    if (element) observer.observe(element, { attributes: true, attributeFilter: ['class'] });
  });
  updateNav();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMobileCompact);
else initMobileCompact();
