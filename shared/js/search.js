/* VibeGameArchive — text search over title, developer name and description */
(function () {
  'use strict';
  var VGA = window.VGA;
  VGA.search = {
    matches: function (g, text) {
      var needle = (text || '').trim().toLowerCase();
      if (!needle) return true;
      var hay = (g.title + ' ' + VGA.devName(g) + ' ' + g.description + ' ' + (g.shortDescription || '') + ' ' + g.tags.join(' ') + ' ' + g.categories.join(' ')).toLowerCase();
      return needle.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
    }
  };
})();
