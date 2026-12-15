/* VibeGameArchive — Discover page: search box + category / AI model / availability filters + sorting */
(function () {
  'use strict';
  var VGA = window.VGA, h = VGA.h;

  VGA.pages.discover = function (app, r) {
    var D = VGA.data;
    var state = { q: r.q.q || '', category: r.q.category || '', ai: r.q.ai || '', status: r.q.status || '', sort: r.q.sort || 'newest' };
    var tools = {};
    D.games.forEach(function (g) { g.aiTools.forEach(function (t) { tools[t.name] = 1; }); });
    var toolList = Object.keys(tools).sort();

    function sel(id, label, opts, val) {
      var s = h('select', { id: id }, opts.map(function (o) { return h('option', { value: o[0], text: o[1] }); }));
      s.value = val;
      if (s.value !== val) s.value = opts[0][0];
      return h('label', { class: 'field', for: id }, h('span', { text: label }), s);
    }
    var q = h('input', { type: 'search', id: 'q', placeholder: 'Title, developer, or description', autocomplete: 'off' });
    q.value = state.q;
    var fCat = sel('f-cat', 'Category', [['', 'All categories']].concat(D.categories.map(function (c) { return [c.name, c.name]; })), state.category);
    var fAi = sel('f-ai', 'AI model', [['', 'All AI models']].concat(toolList.map(function (t) { return [t, t]; })), state.ai);
    var fSt = sel('f-st', 'Availability', [['', 'Any availability'], ['playable', 'Playable demo'], ['project', 'Project page']], state.status);
    var fSo = sel('f-so', 'Sort by', [['newest', 'Newest additions'], ['oldest', 'Oldest additions'], ['title', 'Title (A–Z)']], state.sort);
    var clear = h('button', { class: 'btn btn-ghost', type: 'button' }, 'Clear filters');
    var count = h('p', { class: 'muted', 'aria-live': 'polite' });
    var out = h('div', {});
    function val(f) { return f.querySelector('select').value; }

    function apply() {
      var cat = val(fCat), ai = val(fAi), st = val(fSt), so = val(fSo);
      var list = D.games.filter(function (g) {
        if (!VGA.search.matches(g, q.value)) return false;
        if (cat && g.categories.indexOf(cat) < 0) return false;
        if (ai && !g.aiTools.some(function (t) { return t.name === ai; })) return false;
        var isPlay = VGA.statusLabel(g) === 'Playable demo';
        if (st === 'playable' && !isPlay) return false;
        if (st === 'project' && isPlay) return false;
        return true;
      });
      list.sort(so === 'title' ? function (a, b) { return a.title.localeCompare(b.title); } :
        so === 'oldest' ? function (a, b) { return VGA.newest(b, a); } : VGA.newest);
      count.textContent = list.length + (list.length === 1 ? ' game found' : ' games found');
      out.textContent = '';
      out.appendChild(list.length ? VGA.grid(list) :
        h('div', { class: 'empty' }, h('h3', { text: 'No games match your search' }),
          h('p', { class: 'muted', text: 'Try a different word or clear the filters.' })));
      clear.hidden = !(q.value.trim() || cat || ai || st || so !== 'newest');
    }
    q.addEventListener('input', apply);
    [fCat, fAi, fSt, fSo].forEach(function (f) { f.querySelector('select').addEventListener('change', apply); });
    clear.addEventListener('click', function () {
      q.value = ''; [fCat, fAi, fSt].forEach(function (f) { f.querySelector('select').value = ''; });
      fSo.querySelector('select').value = 'newest'; apply(); q.focus();
    });

    VGA.setTitle('Discover Games');
    app.appendChild(h('section', { class: 'wrap page' },
      h('h1', { text: 'Discover Games' }),
      h('p', { class: 'muted', text: 'Search the archive and filter by category, AI model, or availability.' }),
      h('div', { class: 'filters', role: 'search' },
        h('label', { class: 'field field-wide', for: 'q' }, h('span', { text: 'Search' }), q),
        fCat, fAi, fSt, fSo),
      h('div', { class: 'result-bar' }, count, clear), out));
    apply();
  };
})();
