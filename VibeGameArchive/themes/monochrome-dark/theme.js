/* Theme script for monochrome-dark. Runs only when this theme is active.
   Contract: register an object under window.VGA_THEMES[<theme id>].
   init(VGA) runs once after the theme loads; onRoute(route) runs after every page change. */
(function () {
  'use strict';
  window.VGA_THEMES = window.VGA_THEMES || {};
  window.VGA_THEMES['monochrome-dark'] = {
    init: function () { document.documentElement.setAttribute('data-theme', 'monochrome-dark'); },
    onRoute: function () { /* nothing needed for this theme */ }
  };
})();
