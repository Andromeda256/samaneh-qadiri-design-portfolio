/* Shared behaviour: page fade, mobile menu, packed galleries, image viewer */
(function () {
  var wrapper = document.querySelector('.page-wrapper');

  // Fade out before moving to another page of this site
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // open in new tab still works
    if (link.target || link.hasAttribute('download')) return;
    if (link.origin !== location.origin || link.pathname === location.pathname) return;
    e.preventDefault();
    wrapper.classList.add('page-exit');
    setTimeout(function () { location.href = link.href; }, 300);
  });
  // Coming back with the Back button must not leave the page faded out
  window.addEventListener('pageshow', function () { wrapper.classList.remove('page-exit'); });

  // Scroll reveal
  var reveal = document.querySelectorAll('.work h2, .project-card, .roles > h2, .roles > .section-intro, .role, .skills h2, .skill, .courses h2, .course-list, .project-nav a');
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      seen.unobserve(entry.target);
      // hand the element back to its own hover styles
      setTimeout(function () { entry.target.classList.remove('reveal', 'visible'); }, 800);
    });
  }, { threshold: 0.12 });
  reveal.forEach(function (el) { el.classList.add('reveal'); seen.observe(el); });

  // The scroll hint goes away once you scroll
  var hint = document.querySelector('.hero-scroll');
  if (hint) addEventListener('scroll', function () { hint.classList.toggle('hidden', scrollY > 60); }, { passive: true });

  // Mobile menu
  var button = document.querySelector('.menu-button');
  var links = document.querySelector('.nav-links');
  function setMenu(open) {
    links.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  button.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
  links.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); button.focus(); }
  });

  // Gallery
  var gallery = document.querySelector('.gallery');
  if (!gallery) return;
  var images = Array.prototype.slice.call(gallery.querySelectorAll('img'));

  // Pack images of different heights without holes, keeping their order.
  // Boomineh keeps plain rows, because its posts are series read side by side.
  function pack() {
    gallery.classList.remove('packed');
    var gap = parseFloat(getComputedStyle(gallery).columnGap);
    gallery.classList.add('packed');
    images.forEach(function (img) {
      var h = img.clientWidth * img.getAttribute('height') / img.getAttribute('width');
      img.style.gridRowEnd = 'span ' + Math.round(h + gap);
    });
  }
  if (!gallery.classList.contains('rows')) {
    pack();
    window.addEventListener('resize', pack);
  }

  // Viewer
  function icon(d) {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  var viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Image viewer');
  viewer.innerHTML =
    '<img alt="">' +
    '<button class="close" aria-label="Close">' + icon('M5 5l14 14M19 5L5 19') + '</button>' +
    '<button class="prev" aria-label="Previous image">' + icon('M15 4l-8 8 8 8') + '</button>' +
    '<button class="next" aria-label="Next image">' + icon('M9 4l8 8-8 8') + '</button>' +
    '<span class="count" aria-live="polite"></span>';
  document.body.appendChild(viewer);
  var big = viewer.querySelector('img');
  var current = 0;

  function show(i) {
    current = (i + images.length) % images.length;
    big.src = images[current].src;
    big.alt = images[current].alt;
    viewer.querySelector('.count').textContent = (current + 1) + ' of ' + images.length;
    if (!viewer.open) viewer.showModal();
  }
  images.forEach(function (img, i) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Open image ' + (i + 1) + ' of ' + images.length + ', ' + img.alt);
    img.addEventListener('click', function () { show(i); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); }
    });
  });
  viewer.addEventListener('click', function (e) {
    if (e.target.closest('.prev')) show(current - 1);
    else if (e.target.closest('.next')) show(current + 1);
    else if (e.target !== big) viewer.close();
  });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  viewer.addEventListener('close', function () { images[current].focus({ preventScroll: false }); });
})();
