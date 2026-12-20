/* VibeGameArchive — header navigation, mobile menu, logo fallback */
(function () {
  'use strict';
  var VGA = window.VGA;
  VGA.nav = {
    init: function () {
      var toggle = document.querySelector('.nav-toggle');
      toggle.addEventListener('click', function () {
        var open = document.querySelector('.site-header').classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-logo]'), function (img) {
        img.addEventListener('error', function () { img.remove(); });
        if (img.complete && img.naturalWidth === 0) img.remove();
      });
    },
    close: function () {
      var b = document.querySelector('.nav-toggle');
      document.querySelector('.site-header').classList.remove('open');
      if (b) b.setAttribute('aria-expanded', 'false');
    },
    setActive: function (key) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-route]'), function (a) {
        if (a.getAttribute('data-route') === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    }
  };
})();
