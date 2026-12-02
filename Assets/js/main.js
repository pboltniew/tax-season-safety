(function () {
  var wrapper = document.querySelector('.stats-carousel-wrapper');
  var track   = document.querySelector('.stats-carousel-track');
  var dotsEl  = document.querySelector('.carousel-dots');
  if (!wrapper || !track || !dotsEl) return;

  var cards   = Array.from(track.children);
  var GAP     = 18;
  var current = 0;
  var perView = 3;
  var pages   = 1;
  var timer;

  function getPerView() {
    return window.innerWidth < 600 ? 1 : window.innerWidth < 900 ? 2 : 3;
  }

  function layout() {
    perView = getPerView();
    var ww = wrapper.offsetWidth;
    var cardW = (ww - GAP * (perView - 1)) / perView;
    cards.forEach(function (c) { c.style.width = cardW + 'px'; });
    pages = Math.ceil(cards.length / perView);

    dotsEl.innerHTML = '';
    for (var i = 0; i < pages; i++) {
      var dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Slide ' + (i + 1));
      (function (idx) {
        dot.addEventListener('click', function () { goTo(idx); resetTimer(); });
      }(i));
      dotsEl.appendChild(dot);
    }

    if (current >= pages) current = 0;
    goTo(current, false);
  }

  function goTo(page, animate) {
    if (animate === false) track.style.transition = 'none';
    current = page;
    var ww = wrapper.offsetWidth;
    var cardW = (ww - GAP * (perView - 1)) / perView;
    var offset = current * perView * (cardW + GAP);
    track.style.transform = 'translateX(-' + offset + 'px)';
    if (animate === false) {
      track.offsetHeight;
      track.style.transition = '';
    }
    dotsEl.querySelectorAll('.carousel-dot').forEach(function (d, i) {
      d.classList.toggle('active', i === current);
    });
  }

  function next() { goTo((current + 1) % pages); }
  function prev() { goTo((current - 1 + pages) % pages); }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resetTimer() {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(next, 4000);
  }

  layout();
  resetTimer();

  wrapper.addEventListener('mouseenter', function () { clearInterval(timer); });
  wrapper.addEventListener('mouseleave', resetTimer);

  // Swipe on touch screens
  var startX = null, startY = null;
  wrapper.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    clearInterval(timer);
  }, { passive: true });
  wrapper.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? next() : prev(); }
    startX = null;
    resetTimer();
  }, { passive: true });

  // Pause autoplay while the carousel is off screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? resetTimer() : clearInterval(timer);
    }).observe(wrapper);
  }

  // Phones fire resize when the address bar hides; only re-layout on width changes
  var resizeTimer, lastW = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 150);
  });
}());

// Threats tabs
(function () {
  var navItems = document.querySelectorAll('.threat-nav-item');
  var panels   = document.querySelectorAll('.threat-content');
  navItems.forEach(function (btn) {
    btn.addEventListener('click', function () {
      navItems.forEach(function (b) { b.classList.remove('active'); });
      panels.forEach(function (p) { p.classList.remove('active'); });
      btn.classList.add('active');
      document.querySelector('.threat-content[data-threat="' + btn.dataset.threat + '"]').classList.add('active');
    });
  });
}());

// Open collapsed sources when a citation is followed
(function () {
  var details = document.querySelector('.sources-details');
  if (!details) return;
  function openFor(hash) {
    if (!hash || hash.indexOf('#src-') !== 0) return;
    var target = document.querySelector(hash);
    if (!target) return;
    details.open = true;
    target.scrollIntoView({ block: 'center' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('sup.cite a');
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, '', a.getAttribute('href'));
    openFor(a.getAttribute('href'));
  });
  openFor(location.hash);
}());