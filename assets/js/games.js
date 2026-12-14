/* VibeGameArchive — game cards, home page, discover page */
(function () {
  'use strict';
  var VGA = window.VGA, h = VGA.h;

  VGA.card = function (g) {
    var detail = '#/game/' + encodeURIComponent(g.id);
    var cats = g.categories.join(' / ');
    var short = g.shortDescription || g.description;
    return h('article', { class: 'card' },
      h('a', { class: 'card-media', href: detail, tabindex: '-1', 'aria-hidden': 'true' },
        VGA.media(g.coverImage, '', 'r169', 'Cover image not yet added')),
      h('div', { class: 'card-body' },
        h('div', { class: 'meta' },
          cats ? h('span', { class: 'tag', text: cats }) : null,
          h('span', { class: 'tag tag-outline', text: VGA.statusLabel(g) })),
        h('h3', {}, h('a', { href: detail, text: g.title })),
        h('p', { class: 'by' }, 'by ', h('a', { href: '#/developer/' + encodeURIComponent(g.developerId), text: VGA.devName(g) })),
        h('p', { class: 'muted clamp', text: short }),
        g.aiTools.length ? h('p', { class: 'ai' }, h('span', { class: 'label', text: 'AI' }), ' ' + g.aiTools.join(', ')) : null,
        h('a', { class: 'btn btn-ghost btn-sm', href: detail }, 'View details', VGA.icon('arrow'))));
  };
  VGA.grid = function (list) {
    return h('div', { class: 'grid' }, list.map(VGA.card));
  };

  /* ---------- home ---------- */
  VGA.pages.home = function (app) {
    var input = h('input', { type: 'search', id: 'hero-q', placeholder: 'Search by game, developer, or description', 'aria-label': 'Search games', autocomplete: 'off' });
    var form = h('form', {
      class: 'search', role: 'search', onsubmit: function (e) {
        e.preventDefault();
        var q = input.value.trim();
        location.hash = '#/discover' + (q ? '?q=' + encodeURIComponent(q) : '');
      }
    }, VGA.icon('search'), input, h('button', { class: 'btn', type: 'submit' }, 'Search'));

    app.appendChild(h('section', { class: 'hero' }, h('div', { class: 'wrap hero-in' },
      h('p', { class: 'eyebrow', text: 'An independent archive' }),
      h('h1', { text: 'Discover Games Made with AI.' }),
      h('p', { class: 'lead', text: 'Explore independent games, discover their creators, and play original AI-powered game experiences.' }),
      form,
      h('div', { class: 'hero-actions' }, h('a', { class: 'btn', href: '#/discover' }, 'Discover Games', VGA.icon('arrow'))))));

    var D = VGA.data, featured = VGA.games(function (g) { return g.featured; }).sort(VGA.newest);
    if (featured.length) app.appendChild(VGA.section('Featured games', 'Hand-picked from the archive.', VGA.grid(featured.slice(0, 3))));

    var latest = D.games.slice().sort(VGA.newest).slice(0, 6);
    app.appendChild(VGA.section('Latest additions', 'The most recently added games.', latest.length ? VGA.grid(latest) : h('p', { class: 'state', text: 'No games have been added yet.' }),
      h('a', { class: 'link-more', href: '#/discover' }, 'View all games', VGA.icon('arrow'))));

    var cats = D.categories.map(function (c) {
      var n = D.games.filter(function (g) { return g.categories.indexOf(c.name) > -1; }).length;
      return h('a', { class: 'cat', href: '#/discover?category=' + encodeURIComponent(c.name) },
        h('span', { class: 'cat-name', text: c.name }), h('span', { class: 'cat-n', text: n + (n === 1 ? ' game' : ' games') }));
    });
    app.appendChild(VGA.section('Browse by category', null, h('div', { class: 'cats' }, cats)));

    if (D.developers.length) app.appendChild(VGA.section('Developers', 'The creators behind the games.',
      h('div', { class: 'devs' }, D.developers.slice(0, 6).map(VGA.devCard)),
      h('a', { class: 'link-more', href: '#/developers' }, 'All developers', VGA.icon('arrow'))));

    app.appendChild(h('section', { class: 'wrap section' }, h('div', { class: 'about-strip' },
      h('div', {}, h('h2', { text: 'About VibeGameArchive' }),
        h('p', { class: 'muted', text: 'A manually curated archive that documents games made with AI tools and points visitors to the original creators. Creators keep ownership of their games.' })),
      h('a', { class: 'btn btn-ghost', href: '#/about' }, 'Read more', VGA.icon('arrow')))));
  };

  /* ---------- discover ---------- */
  VGA.pages.discover = function (app, r) {
    var D = VGA.data;
    var state = { q: r.q.q || '', category: r.q.category || '', ai: r.q.ai || '', status: r.q.status || '', sort: r.q.sort || 'newest' };
    var tools = {};
    D.games.forEach(function (g) { g.aiTools.forEach(function (t) { tools[t] = 1; }); });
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

    function apply() {
      var needle = q.value.trim().toLowerCase(), cat = fCat.querySelector('select').value,
        ai = fAi.querySelector('select').value, st = fSt.querySelector('select').value, so = fSo.querySelector('select').value;
      var list = D.games.filter(function (g) {
        if (needle) {
          var hay = (g.title + ' ' + VGA.devName(g) + ' ' + g.description + ' ' + (g.shortDescription || '')).toLowerCase();
          if (hay.indexOf(needle) < 0) return false;
        }
        if (cat && g.categories.indexOf(cat) < 0) return false;
        if (ai && g.aiTools.indexOf(ai) < 0) return false;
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
      clear.hidden = !(needle || cat || ai || st || so !== 'newest');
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
