/* VibeGameArchive — "Recently played". Stored ONLY in this visitor's own browser (localStorage).
   Nothing is sent anywhere. Standalone: also used by the static game pages (games/<id>/index.html).
   Any element with a data-play-id attribute records that game when it is clicked. */
(function () {
  'use strict';
  var KEY = 'vga.recent.v1', MAX = 12;
  function read() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(a) ? a.filter(function (x) { return x && typeof x.id === 'string'; }) : [];
    } catch (e) { return []; }
  }
  function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { /* storage blocked: feature simply stays empty */ } }
  var R = window.VGA_RECENT = {
    ids: function () { return read().map(function (x) { return x.id; }); },
    add: function (id) {
      if (!id) return;
      var a = read().filter(function (x) { return x.id !== id; });
      a.unshift({ id: id, t: Date.now() });
      write(a.slice(0, MAX));
    },
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
  };
  function hit(e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-play-id]') : null;
    if (el) R.add(el.getAttribute('data-play-id'));
  }
  document.addEventListener('click', hit);
  document.addEventListener('auxclick', function (e) { if (e.button === 1) hit(e); });
})();
