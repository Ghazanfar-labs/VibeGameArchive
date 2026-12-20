/* VibeGameArchive — loads and checks the generated catalog (data/generated/games-index.json) */
(function () {
  'use strict';
  var VGA = window.VGA;
  VGA.loader = {
    load: function () {
      return Promise.all([VGA.fetchJson('data/generated/games-index.json'), VGA.fetchJson('data/categories.json')]).then(function (r) {
        var cat = r[0] || {}, seen = {}, D = VGA.data;
        D.categories = Array.isArray(r[1]) ? r[1] : [];
        D.games = (Array.isArray(cat.games) ? cat.games : []).filter(function (g) {
          var ok = g && g.id && g.title && g.description && !seen[g.id];
          if (!ok) console.warn('VibeGameArchive: skipped invalid or duplicate game record', g && g.id); else seen[g.id] = 1;
          return ok;
        }).map(function (g) {
          g.categories = Array.isArray(g.categories) ? g.categories : [];
          g.aiTools = Array.isArray(g.aiTools) ? g.aiTools : [];
          g.screenshots = Array.isArray(g.screenshots) ? g.screenshots.filter(Boolean) : [];
          g.tags = Array.isArray(g.tags) ? g.tags : [];
          g.devices = Array.isArray(g.devices) ? g.devices : [];
          g.players = g.players || null; g.price = g.price || null;
          g.hot = g.hot === true; g.popular = g.popular === true;
          return g;
        });
        var s2 = {};
        D.developers = (Array.isArray(cat.developers) ? cat.developers : []).filter(function (d) {
          var ok = d && d.id && d.name && !s2[d.id];
          if (ok) s2[d.id] = 1; else console.warn('VibeGameArchive: skipped invalid or duplicate developer record', d && d.id);
          return ok;
        });
      });
    }
  };
  VGA.labels = {
    players: { single: 'Single-player', multiplayer: 'Multiplayer', both: 'Single-player & multiplayer' },
    devices: { desktop: 'Desktop', mobile: 'Mobile', tablet: 'Tablet' },
    price: { free: 'Free', paid: 'Paid', freemium: 'Free with paid extras' }
  };
  /* a developer is "credited" unless game.json says "credited": false (creator unknown) */
  VGA.credited = function (d) { return !!d && d.credited !== false; };
  VGA.dev = function (id) { return VGA.data.developers.filter(function (d) { return d.id === id; })[0] || null; };
  VGA.devName = function (g) { var d = VGA.dev(g.developerId); return d ? d.name : 'Unknown developer'; };
  VGA.games = function (fn) { return VGA.data.games.filter(fn); };
  VGA.newest = function (a, b) { return (b.dateAdded || '').localeCompare(a.dateAdded || '') || a.title.localeCompare(b.title); };
  VGA.statusLabel = function (g) { return g.status === 'playable' && VGA.safeUrl(g.playUrl) ? 'Playable demo' : 'Project page'; };
  VGA.aiLabel = function (t) { return t.name + (t.note ? ' (' + t.note + ')' : ''); };
  VGA.fmtDate = function (s) {
    if (!s) return null;
    var d = new Date(s + (s.length === 10 ? 'T00:00:00' : ''));
    return isNaN(d) ? s : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };
})();
