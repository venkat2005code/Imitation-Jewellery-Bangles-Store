/* BangleBox — site behaviour: theme, direction, navigation, tabs, filter, accordion, enquiry form */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* Theme */
  var themeBtn = $('[data-theme-toggle]');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next); store.set('theme', next);
  });

  /* Direction */
  var dirBtn = $('[data-dir-toggle]');
  if (dirBtn) dirBtn.addEventListener('click', function () {
    var next = root.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl';
    root.setAttribute('dir', next); store.set('dir', next);
  });

  /* Mobile menu */
  var menuBtn = $('[data-menu-toggle]'), nav = $('[data-nav-list]');
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  $$('a', nav || document.createElement('div')).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1180) setMenu(false); });

  /* Home dropdown: click to open, closes on outside click or Escape */
  $$('[data-dropdown]').forEach(function (dd) {
    var btn = $('[data-dropdown-toggle]', dd);
    function set(open) { dd.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!dd.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); setMenu(false); } });
  });

  /* Header shadow and back-to-top */
  var header = $('[data-header]'), toTop = $('[data-to-top]');
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('is-stuck', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* Tabs: outfit colour picker and wedding function looks */
  $$('[data-tabs]').forEach(function (wrap) {
    var btns = $$('[data-tab]', wrap), panels = $$('[data-panel]', wrap);
    function show(id) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tab === id)); });
      panels.forEach(function (p) { p.hidden = p.dataset.panel !== id; });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.tab); }); });
    if (btns.length) show(btns[0].dataset.tab);
  });

  /* Accordion */
  $$('[data-accordion] button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('[data-acc-item]'), open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* Category filter on the jewellery page */
  var filterBar = $('[data-filter]');
  if (filterBar) {
    var cards = $$('[data-cat]');
    var apply = function (cat) {
      $$('button', filterBar).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filterValue === cat)); });
      cards.forEach(function (c) { c.hidden = !(cat === 'all' || c.dataset.cat === cat); });
    };
    $$('button', filterBar).forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.filterValue); }); });
    var fromHash = function () {
      var hash = (location.hash || '').replace('#', '');
      if ($('[data-filter-value="' + hash + '"]', filterBar)) apply(hash);
    };
    apply('all'); fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  /* Enquiry form: inline validation and a confirmation message */
  $$('form[data-form]').forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('[required]', form).forEach(function (f) {
        var bad = !f.value.trim() || (f.type === 'tel' && f.value.replace(/\D/g, '').length < 10);
        f.closest('.field').classList.toggle('has-error', bad);
        f.setAttribute('aria-invalid', String(bad));
        if (bad && ok) { f.focus(); ok = false; }
      });
      var done = $('[data-form-done]', form);
      if (!ok) { if (done) done.hidden = true; return; }
      if (done) { done.hidden = false; done.focus(); }
      form.reset();
    });
    $$('[required]', form).forEach(function (f) {
      f.addEventListener('input', function () { if (f.value.trim()) f.closest('.field').classList.remove('has-error'); });
    });
  });

  /* Reveal on scroll */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('is-in'); }); }

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* Home banner fills the first screen, so no strip of the next section shows under it */
(function () {
  if (!/(^|\/)(index|home2)\.html$|\/$/.test(location.pathname)) return;
  var main = document.querySelector('main'); if (!main) return;
  var hero = Array.prototype.filter.call(main.children, function (e) { return e.offsetHeight > 200; })[0];
  if (!hero) return;
  hero.classList.add('hero-fill');
  var kids = Array.prototype.filter.call(hero.children, function (e) {
    var p = getComputedStyle(e).position; return p !== 'absolute' && p !== 'fixed';
  });
  function fit() {
    hero.style.minHeight = hero.style.paddingTop = '';
    if (kids[0]) kids[0].style.minHeight = '';
    if (window.innerWidth < 900) return;
    var box = hero.getBoundingClientRect();
    var want = Math.min(window.innerHeight - (box.top + window.scrollY), 1100);
    if (want <= hero.offsetHeight) return;
    hero.style.minHeight = want + 'px';
    var cs = getComputedStyle(hero);
    if (cs.display !== 'block' || !kids.length) return;
    /* A plain block banner keeps its content at the top, so share the spare room out */
    box = hero.getBoundingClientRect();
    var last = kids[kids.length - 1].getBoundingClientRect();
    var spare = box.bottom - parseFloat(cs.paddingBottom) - parseFloat(cs.borderBottomWidth) - last.bottom;
    if (spare < 2) return;
    var bleed = Array.prototype.some.call(hero.querySelectorAll('img, video'), function (m) {
      var r = m.getBoundingClientRect(); return r.height > 200 && r.top - box.top < 2;
    });
    if (bleed) kids[0].style.minHeight = Math.floor(kids[0].getBoundingClientRect().height + spare) + 'px';   /* picture runs edge to edge: stretch it */
    else hero.style.paddingTop = (parseFloat(cs.paddingTop) + spare / 2) + 'px';  /* otherwise centre the content */
  }
  fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
