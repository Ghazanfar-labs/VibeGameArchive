/* VibeGameArchive — Discover page: search + filters (category, players, device, price, AI tool,
   availability) + quick chips (Hot, Popular, Featured, Recently played) + sorting */
(function () {
  'use strict';
  var VGA = window.VGA, h = VGA.h;

  VGA.pages.discover = function (app, r) {
    var D = VGA.data, L = VGA.labels, Q = r.q;
    var chips = { hot: Q.hot === '1', popular: Q.popular === '1', featured: Q.featured === '1', recent: Q.recent === '1' };
    var start = {
      q: Q.q || '', category: Q.category || '', players: Q.players || '', device: Q.device || '', price: Q.price || '',
      ai: Q.ai || '', status: Q.status || '', sort: Q.sort || (chips.recent ? 'recent' : 'newest')
    };
    var tools = {};
    D.games.forEach(function (g) { g.aiTools.forEach(function (t) { tools[t.name] = 1; }); });

    function sel(id, label, opts, val) {
      var s = h('select', { id: id }, opts.map(function (o) { return h('option', { value: o[0], text: o[1] }); }));
      s.value = val;
      if (s.value !== val) s.value = opts[0][0];
      return { wrap: h('label', { class: 'field', for: id }, h('span', { text: label }), s), el: s };
    }
    function count(fn) { return D.games.filter(fn).length; }
    var q = h('input', { type: 'search', id: 'q', placeholder: 'Title, developer, category, tag or description', autocomplete: 'off' });
    q.value = start.q;
    var fCat = sel('f-cat', 'Category', [['', 'All categories']].concat(D.categories.map(function (c) {
      return [c.name, c.name + ' (' + count(function (g) { return g.categories.indexOf(c.name) > -1; }) + ')'];
    })), start.category);
    var fPl = sel('f-pl', 'Players', [['', 'Any'], ['single', 'Single-player'], ['multiplayer', 'Multiplayer']], start.players);
    var fDev = sel('f-dev', 'Device', [['', 'Any'], ['desktop', 'Desktop'], ['mobile', 'Mobile'], ['tablet', 'Tablet']], start.device);
    var fPr = sel('f-pr', 'Price', [['', 'Any'], ['free', 'Free'], ['paid', 'Paid'], ['freemium', 'Free with paid extras']], start.price);
    var fAi = sel('f-ai', 'AI tool used', [['', 'Any']].concat(Object.keys(tools).sort().map(function (t) { return [t, t]; })), start.ai);
    var fSt = sel('f-st', 'Availability', [['', 'Any'], ['playable', 'Playable demo'], ['project', 'Project page']], start.status);
    var fSo = sel('f-so', 'Sort by', [['newest', 'Newest additions'], ['hot', 'Hot & popular first'], ['recent', 'Recently played'],
      ['oldest', 'Oldest additions'], ['title', 'Title (A–Z)']], start.sort);
    var all = [fCat, fPl, fDev, fPr, fAi, fSt, fSo];

    var clear = h('button', { class: 'btn btn-ghost', type: 'button' }, 'Clear filters');
    var count_ = h('p', { class: 'muted', 'aria-live': 'polite' });
    var note = h('p', { class: 'fine filter-note' });
    var out = h('div', {});

    function chip(key, label) {
      var b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(chips[key]) }, label);
      b.addEventListener('click', function () {
        chips[key] = !chips[key];
        b.setAttribute('aria-pressed', String(chips[key]));
        if (key === 'recent') fSo.el.value = chips.recent ? 'recent' : (fSo.el.value === 'recent' ? 'newest' : fSo.el.value);
        apply();
      });
      return b;
    }
    var chipBar = h('div', { class: 'chips', role: 'group', 'aria-label': 'Quick filters' },
      chip('hot', 'Hot'), chip('popular', 'Popular'), chip('featured', 'Featured'), chip('recent', 'Recently played'));

    function apply() {
      var v = { cat: fCat.el.value, pl: fPl.el.value, dev: fDev.el.value, pr: fPr.el.value, ai: fAi.el.value, st: fSt.el.value, so: fSo.el.value };
      var hist = window.VGA_RECENT ? VGA_RECENT.ids() : [];
      var list = D.games.filter(function (g) {
        if (!VGA.search.matches(g, q.value)) return false;
        if (v.cat && g.categories.indexOf(v.cat) < 0) return false;
        if (v.pl && !(g.players === v.pl || g.players === 'both')) return false;
        if (v.dev && g.devices.indexOf(v.dev) < 0) return false;
        if (v.pr && g.price !== v.pr) return false;
        if (v.ai && !g.aiTools.some(function (t) { return t.name === v.ai; })) return false;
        var isPlay = VGA.statusLabel(g) === 'Playable demo';
        if (v.st === 'playable' && !isPlay) return false;
        if (v.st === 'project' && isPlay) return false;
        if (chips.hot && !g.hot) return false;
        if (chips.popular && !g.popular) return false;
        if (chips.featured && !g.featured) return false;
        if (chips.recent && hist.indexOf(g.id) < 0) return false;
        return true;
      });
      function score(g) { return (g.hot ? 2 : 0) + (g.popular ? 1 : 0); }
      list.sort(v.so === 'title' ? function (a, b) { return a.title.localeCompare(b.title); } :
        v.so === 'oldest' ? function (a, b) { return VGA.newest(b, a); } :
        v.so === 'hot' ? function (a, b) { return score(b) - score(a) || VGA.newest(a, b); } :
        v.so === 'recent' ? function (a, b) {
          var ia = hist.indexOf(a.id), ib = hist.indexOf(b.id);
          if (ia < 0 && ib < 0) return VGA.newest(a, b);
          return ia < 0 ? 1 : ib < 0 ? -1 : ia - ib;
        } : VGA.newest);
      count_.textContent = list.length + (list.length === 1 ? ' game found' : ' games found');
      note.textContent = (v.pl || v.dev || v.pr) ? 'Games whose Players, Device or Price details have not been filled in are not matched by those filters.' : '';
      out.textContent = '';
      var empty = chips.recent && !hist.length
        ? ['No recently played games yet', 'Games you open with the Play Game button appear here. This list stays on this device only.']
        : ['No games match your search', 'Try a different word or clear the filters.'];
      out.appendChild(list.length ? VGA.grid(list) : h('div', { class: 'empty' }, h('h3', { text: empty[0] }), h('p', { class: 'muted', text: empty[1] })));
      clear.hidden = !(q.value.trim() || v.cat || v.pl || v.dev || v.pr || v.ai || v.st || chips.hot || chips.popular || chips.featured || chips.recent || v.so !== 'newest');
    }
    q.addEventListener('input', apply);
    all.forEach(function (f) { f.el.addEventListener('change', apply); });
    clear.addEventListener('click', function () {
      q.value = '';
      all.forEach(function (f) { f.el.value = f === fSo ? 'newest' : ''; });
      Object.keys(chips).forEach(function (k) { chips[k] = false; });
      Array.prototype.forEach.call(chipBar.children, function (b) { b.setAttribute('aria-pressed', 'false'); });
      apply(); q.focus();
    });

    VGA.setTitle('Discover Games');
    app.appendChild(h('section', { class: 'wrap page' },
      h('h1', { text: 'Discover Games' }),
      h('p', { class: 'muted', text: 'Search the archive and narrow it down by category, players, device, price and more.' }),
      h('div', { class: 'filters', role: 'search' },
        h('label', { class: 'field field-wide', for: 'q' }, h('span', { text: 'Search' }), q),
        chipBar, fCat.wrap, fPl.wrap, fDev.wrap, fPr.wrap, fAi.wrap, fSt.wrap, fSo.wrap),
      h('div', { class: 'result-bar' }, count_, clear), note, out));
    apply();
  };
})();
