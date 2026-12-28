/* Archi Thrift — theme toggle + confirm dialogs. No inline handlers. */
(function () {
  var KEY = 'archi-theme';

  // Apply the saved (or system) theme as early as possible to avoid a flash.
  function preferred() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    var mql = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    return mql && mql.matches ? 'dark' : 'light';
  }
  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }
  apply(preferred());

  // Wire up the toggle button and confirm-on-submit forms once the DOM is ready.
  document.addEventListener('DOMContentLoaded', function () {
    var menu = document.getElementById('header-menu');
    var menuToggle = document.querySelector('.header-menu-toggle');
    if (menu && menuToggle) {
      var closeMenu = function () {
        menu.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open account menu');
      };
      menuToggle.addEventListener('click', function () {
        var isOpen = menu.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Close account menu' : 'Open account menu');
      });
      menu.addEventListener('click', function (event) {
        if (event.target.closest('a, button:not(.theme-toggle), form')) closeMenu();
      });
      document.addEventListener('click', function (event) {
        if (!menu.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeMenu();
      });
      window.matchMedia('(min-width: 481px)').addEventListener('change', closeMenu);
    }

    var btn = document.getElementById('themeToggle');
    if (btn) {
      var sync = function () {
        var dark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (!btn.querySelector('.theme-icon')) {
          btn.innerHTML = '<svg class="theme-icon theme-icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg><svg class="theme-icon theme-icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.4A8.4 8.4 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z"></path></svg>';
        }
        btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
        btn.setAttribute('title', dark ? 'Switch to light mode' : 'Switch to dark mode');
        btn.setAttribute('aria-pressed', String(dark));
      };
      sync();
      btn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        apply(next);
        try { localStorage.setItem(KEY, next); } catch (e) {}
        sync();
      });
    }

    document.querySelectorAll('form[data-confirm]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        if (!window.confirm(form.getAttribute('data-confirm'))) e.preventDefault();
      });
    });

    var filterForm = document.getElementById('catalogFilter');
    if (filterForm) {
      var search = filterForm.querySelector('input[name="q"]');
      var category = filterForm.querySelector('select[name="category"]');
      var cards = Array.from(document.querySelectorAll('.listing-grid .card, .grid .card'));
      var empty = document.getElementById('noSearchResults');
      var filterListings = function () {
        var term = search.value.trim().toLowerCase();
        var shown = 0;
        cards.forEach(function (card) {
          var matches = (!term || card.dataset.search.toLowerCase().includes(term)) &&
            (category.value === 'all' || card.dataset.category === category.value);
          card.style.display = matches ? '' : 'none';
          if (matches) shown++;
        });
        if (empty) empty.hidden = shown > 0;
      };
      search.addEventListener('input', filterListings);
      category.addEventListener('change', filterListings);
      filterForm.addEventListener('submit', function (event) {
        event.preventDefault();
        filterListings();
      });
    }

  });
})();
