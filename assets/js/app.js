/* VibeGameArchive — core: helpers, data loading, routing */
(function () {
  'use strict';
  var VGA = window.VGA = { data: { games: [], developers: [], categories: [] }, pages: {} };

  /* ---------- helpers ---------- */
  VGA.h = function (tag, attrs) {
    var e = document.createElement(tag), k, v;
    attrs = attrs || {};
    for (k in attrs) {
      v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    Array.prototype.slice.call(arguments, 2).forEach(function add(kid) {
      if (kid == null || kid === false) return;
      if (Array.isArray(kid)) return kid.forEach(add);
      e.appendChild(kid.nodeType ? kid : document.createTextNode(String(kid)));
    });
    return e;
  };
  var h = VGA.h;

  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    back: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    x: '<path d="M4 4l16 16"/><path d="M20 4 4 20"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.500.5l3-3a5 5 0 0 0-7-7l-1.700 1.700"/><path d="M14 11a5 5 0 0 0-7.500-.5l-3 3a5 5 0 0 0 7 7l1.700-1.700"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.100-3.100a2 2 0 0 0-2.800 0L6 21"/>',
    play: '<path d="M6 3l14 9-14 9z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
  };
  VGA.icon = function (name) {
    var s = h('span', { class: 'ico', 'aria-hidden': 'true' });
    s.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
    return s;
  };

  VGA.safeUrl = function (u) {
    if (!u || typeof u !== 'string') return null;
    try { var x = new URL(u); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : null; }
    catch (e) { return null; }
  };
  VGA.ext = function (url, label, cls, icon) {
    var u = VGA.safeUrl(url);
    if (!u) return null;
    return h('a', { class: cls || 'btn btn-ghost', href: u, target: '_blank', rel: 'noopener noreferrer' },
      icon ? VGA.icon(icon) : null, label, VGA.icon('external'));
  };
  VGA.statusLabel = function (g) {
    return g.status === 'playable' && VGA.safeUrl(g.playUrl) ? 'Playable demo' : 'Project page';
  };
  VGA.dev = function (id) {
    return VGA.data.developers.filter(function (d) { return d.id === id; })[0] || null;
  };
  VGA.devName = function (g) { var d = VGA.dev(g.developerId); return d ? d.name : 'Unknown developer'; };
  VGA.games = function (g) { return VGA.data.games.filter(g); };
  VGA.fmtDate = function (s) {
    if (!s) return null;
    var d = new Date(s + (s.length === 10 ? 'T00:00:00' : ''));
    return isNaN(d) ? s : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };
  VGA.placeholder = function (text, icon) {
    return h('div', { class: 'ph' }, VGA.icon(icon || 'image'), h('span', { text: text }));
  };
  /* image with graceful fallback; ratio set by CSS class on wrapper */
  VGA.media = function (src, alt, ratioClass, phText, icon) {
    var box = h('div', { class: 'media ' + (ratioClass || 'r169') });
    if (!src) { box.appendChild(VGA.placeholder(phText || 'Image not yet added', icon)); return box; }
    var img = h('img', { src: src, alt: alt || '', loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', function () { box.textContent = ''; box.appendChild(VGA.placeholder(phText || 'Image not yet added', icon)); });
    box.appendChild(img);
    return box;
  };
  VGA.newest = function (a, b) {
    return (b.dateAdded || '').localeCompare(a.dateAdded || '') || a.title.localeCompare(b.title);
  };

  /* ---------- data ---------- */
  function load(name) {
    return fetch('data/' + name + '.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(name + '.json: HTTP ' + r.status);
      return r.json();
    });
  }
  function clean() {
    var seen = {}, D = VGA.data;
    D.games = D.games.filter(function (g) {
      var ok = g && g.id && g.title && g.description && !seen[g.id];
      if (!ok) console.warn('VibeGameArchive: skipped invalid or duplicate game record', g && g.id);
      else seen[g.id] = 1;
      return ok;
    }).map(function (g) {
      g.categories = Array.isArray(g.categories) ? g.categories : (g.category ? [g.category] : []);
      g.aiTools = Array.isArray(g.aiTools) ? g.aiTools : (g.aiTools ? [g.aiTools] : []);
      g.screenshots = Array.isArray(g.screenshots) ? g.screenshots.filter(Boolean) : [];
      return g;
    });
    var s2 = {};
    D.developers = D.developers.filter(function (d) {
      var ok = d && d.id && d.name && !s2[d.id];
      if (!ok) console.warn('VibeGameArchive: skipped invalid or duplicate developer record', d && d.id);
      else s2[d.id] = 1;
      return ok;
    });
  }

  /* ---------- routing ---------- */
  function parse() {
    var raw = location.hash.replace(/^#\/?/, ''), q = {}, i = raw.indexOf('?');
    if (i > -1) {
      new URLSearchParams(raw.slice(i + 1)).forEach(function (v, k) { q[k] = v; });
      raw = raw.slice(0, i);
    }
    var p = raw.split('/').filter(Boolean).map(decodeURIComponent);
    return { name: p[0] || 'home', id: p[1] || null, q: q };
  }
  VGA.route = function () {
    var r = parse(), app = document.getElementById('app'), page = VGA.pages[r.name];
    app.textContent = '';
    if (!page) page = VGA.pages.notfound;
    document.title = 'VibeGameArchive — Discover Games Made with AI';
    page(app, r);
    var active = ['home', 'discover', 'developers', 'about'];
    var key = r.name === 'game' ? 'discover' : r.name === 'developer' ? 'developers' : r.name;
    Array.prototype.forEach.call(document.querySelectorAll('[data-route]'), function (a) {
      if (a.getAttribute('data-route') === key && active.indexOf(key) > -1) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    closeNav();
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  };
  VGA.setTitle = function (t) { document.title = t + ' — VibeGameArchive'; };

  function closeNav() {
    var b = document.querySelector('.nav-toggle');
    document.querySelector('.site-header').classList.remove('open');
    if (b) b.setAttribute('aria-expanded', 'false');
  }

  VGA.pages.notfound = function (app) {
    app.appendChild(h('section', { class: 'wrap page' }, h('h1', { text: 'Page not found' }),
      h('p', { class: 'muted', text: 'That page does not exist in the archive.' }),
      h('a', { class: 'btn', href: '#/' }, 'Back to home')));
  };

  /* ---------- sections shared by pages ---------- */
  VGA.section = function (title, sub, content, action) {
    return h('section', { class: 'wrap section' },
      h('div', { class: 'sec-head' },
        h('div', {}, h('h2', { text: title }), sub ? h('p', { class: 'muted', text: sub }) : null),
        action || null),
      content);
  };

  VGA.start = function () {
    document.getElementById('year').textContent = new Date().getFullYear();
    Array.prototype.forEach.call(document.querySelectorAll('[data-logo]'), function (img) {
      img.addEventListener('error', function () { img.remove(); });
      if (img.complete && img.naturalWidth === 0) img.remove();
    });
    var toggle = document.querySelector('.nav-toggle');
    toggle.addEventListener('click', function () {
      var open = document.querySelector('.site-header').classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    Promise.all([load('games'), load('developers'), load('categories')]).then(function (r) {
      VGA.data.games = Array.isArray(r[0]) ? r[0] : [];
      VGA.data.developers = Array.isArray(r[1]) ? r[1] : [];
      VGA.data.categories = Array.isArray(r[2]) ? r[2] : [];
      clean();
      window.addEventListener('hashchange', VGA.route);
      VGA.route();
    }).catch(function (err) {
      console.error('VibeGameArchive: data failed to load', err);
      var app = document.getElementById('app');
      app.textContent = '';
      app.appendChild(h('section', { class: 'wrap page state' },
        h('h1', { text: 'The archive could not be loaded' }),
        h('p', { class: 'muted', text: 'The game data files failed to load. If you opened index.html directly from your computer, use a local web server or the GitHub Pages link instead. Otherwise, please try again shortly.' })));
    });
  };
})();
