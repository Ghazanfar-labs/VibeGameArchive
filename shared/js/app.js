/* VibeGameArchive — core: helpers, config + theme loading, routing, start-up */
(function () {
  'use strict';
  var VGA = window.VGA = { data: { games: [], developers: [], categories: [] }, pages: {}, theme: null };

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
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    play: '<path d="M6 3l14 9-14 9z"/>'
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
  VGA.placeholder = function (text, icon) {
    return h('div', { class: 'ph' }, VGA.icon(icon || 'image'), h('span', { text: text }));
  };
  /* image with graceful fallback; the wrapper's ratio class comes from shared/css/base.css */
  VGA.media = function (src, alt, ratioClass, phText, icon) {
    var box = h('div', { class: 'media ' + (ratioClass || 'r169') });
    if (!src) { box.appendChild(VGA.placeholder(phText || 'Image not yet added', icon)); return box; }
    var img = h('img', { src: src, alt: alt || '', loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', function () { box.textContent = ''; box.appendChild(VGA.placeholder(phText || 'Image not yet added', icon)); });
    box.appendChild(img);
    return box;
  };
  VGA.section = function (title, sub, content, action) {
    return h('section', { class: 'wrap section' },
      h('div', { class: 'sec-head' },
        h('div', {}, h('h2', { text: title }), sub ? h('p', { class: 'muted', text: sub }) : null),
        action || null),
      content);
  };
  VGA.setTitle = function (t) { document.title = t + ' — VibeGameArchive'; };
  VGA.fetchJson = function (path) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' (HTTP ' + r.status + ')');
      return r.json();
    });
  };

  /* ---------- theme loading: only the active theme's files are ever loaded ---------- */
  var SAFE = /^[A-Za-z0-9._-]+$/;
  function addCss(href) {
    return new Promise(function (res, rej) {
      var l = h('link', { rel: 'stylesheet', href: href, 'data-theme-file': '' });
      l.onload = res; l.onerror = function () { rej(new Error('Could not load ' + href)); };
      document.head.appendChild(l);
    });
  }
  function addJs(src) {
    return new Promise(function (res, rej) {
      var s = h('script', { src: src, 'data-theme-file': '' });
      s.onload = res; s.onerror = function () { rej(new Error('Could not load ' + src)); };
      document.head.appendChild(s);
    });
  }
  VGA.loadTheme = function (id) {
    if (!SAFE.test(id || '')) return Promise.reject(new Error('config/site.json: "activeTheme" is not a valid theme id.'));
    var base = 'themes/' + id + '/';
    return VGA.fetchJson(base + 'theme.json').then(function (t) {
      if (t.id !== id) throw new Error('themes/' + id + '/theme.json has id "' + t.id + '" but the folder is "' + id + '". They must match.');
      var files = (t.css || []).concat(t.js ? [t.js] : []);
      files.forEach(function (f) { if (!SAFE.test(f)) throw new Error('theme.json lists an unsafe file name: ' + f); });
      var loads = (t.css || []).map(function (f) { return addCss(base + f); });
      var js = t.js ? addJs(base + t.js) : Promise.resolve();
      if (t.themeColor) { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t.themeColor); }
      return Promise.all(loads.concat([js])).then(function () {
        var hooks = (window.VGA_THEMES || {})[id] || null;
        VGA.theme = { id: id, meta: t, hooks: hooks };
        if (hooks && hooks.init) hooks.init(VGA);
        return t;
      });
    });
  };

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
    var r = parse(), app = document.getElementById('app'), page = VGA.pages[r.name] || VGA.pages.notfound;
    app.textContent = '';
    document.title = 'VibeGameArchive — Discover Games Made with AI';
    page(app, r);
    VGA.nav.setActive(r.name === 'game' ? 'discover' : r.name === 'developer' ? 'developers' : r.name);
    VGA.nav.close();
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
    if (VGA.theme && VGA.theme.hooks && VGA.theme.hooks.onRoute) VGA.theme.hooks.onRoute(r);
  };

  function fail(title, text) {
    var app = document.getElementById('app');
    app.textContent = '';
    app.appendChild(h('section', { class: 'wrap page state' }, h('h1', { text: title }), h('p', { class: 'muted', text: text })));
    document.documentElement.classList.add('theme-ready');
  }

  VGA.start = function () {
    document.getElementById('year').textContent = new Date().getFullYear();
    VGA.nav.init();
    var safety = setTimeout(function () { document.documentElement.classList.add('theme-ready'); }, 4000);
    VGA.fetchJson('config/site.json').then(function (cfg) {
      return VGA.loadTheme(cfg.activeTheme);
    }).then(function () {
      document.documentElement.classList.add('theme-ready');
      return VGA.loader.load();
    }).then(function () {
      window.addEventListener('hashchange', VGA.route);
      VGA.route();
    }).catch(function (err) {
      console.error('VibeGameArchive:', err);
      fail('The archive could not be loaded', 'A required file failed to load (' + err.message + '). If you opened index.html straight from your computer, use the GitHub Pages link instead. Otherwise please try again shortly.');
    }).then(function () { clearTimeout(safety); });
  };
})();
