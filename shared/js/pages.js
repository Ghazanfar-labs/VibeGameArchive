/* VibeGameArchive — home, about and "not found" pages */
(function () {
  'use strict';
  var VGA = window.VGA, h = VGA.h;

  VGA.pages.notfound = function (app) {
    app.appendChild(h('section', { class: 'wrap page' }, h('h1', { text: 'Page not found' }),
      h('p', { class: 'muted', text: 'That page does not exist in the archive.' }),
      h('a', { class: 'btn', href: '#/' }, 'Back to home')));
  };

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
      h('h1', { text: 'Discover Games You Can Play on the Web.' }),
      h('p', { class: 'lead', text: 'Explore independent browser games, discover their creators, and play the originals.' }),
      form,
      h('div', { class: 'hero-actions' }, h('a', { class: 'btn', href: '#/discover' }, 'Discover Games', VGA.icon('arrow'))))));

    var D = VGA.data;
    function more(href, label) { return h('a', { class: 'link-more', href: href }, label, VGA.icon('arrow')); }

    /* Recently played: this visitor's own list, kept in their browser only */
    var hist = window.VGA_RECENT ? VGA_RECENT.ids() : [];
    var recent = hist.map(function (id) { return D.games.filter(function (g) { return g.id === id; })[0]; }).filter(Boolean);
    if (recent.length) {
      var clearBtn = h('button', { class: 'link-btn', type: 'button', onclick: function () { VGA_RECENT.clear(); VGA.route(); } }, 'Clear history');
      app.appendChild(VGA.section('Recently played', 'Games you opened from this device. Only you can see this list.', VGA.grid(recent.slice(0, 3)),
        h('div', { class: 'sec-actions' }, clearBtn, more('#/discover?recent=1', 'See all'))));
    }
    /* Hot and Popular are picked by the curator (hot / popular in game.json). They are not automatic statistics. */
    var hot = VGA.games(function (g) { return g.hot; }).sort(VGA.newest);
    if (hot.length) app.appendChild(VGA.section('Hot games', 'Picked by the curator as worth playing right now.', VGA.grid(hot.slice(0, 3)),
      hot.length > 3 ? more('#/discover?hot=1', 'See all hot games') : null));
    var pop = VGA.games(function (g) { return g.popular; }).sort(VGA.newest);
    if (pop.length) app.appendChild(VGA.section('Popular games', 'Well-known favourites in the archive.', VGA.grid(pop.slice(0, 3)),
      pop.length > 3 ? more('#/discover?popular=1', 'See all popular games') : null));

    var featured = VGA.games(function (g) { return g.featured; }).sort(VGA.newest);
    if (featured.length) app.appendChild(VGA.section('Featured games', 'Hand-picked from the archive.', VGA.grid(featured.slice(0, 3))));

    var latest = D.games.slice().sort(VGA.newest).slice(0, 6);
    app.appendChild(VGA.section('Latest additions', 'The most recently added games.',
      latest.length ? VGA.grid(latest) : h('p', { class: 'state', text: 'No games have been added yet.' }),
      more('#/discover', 'View all games')));

    var cats = D.categories.map(function (c, i) {
      return { c: c, i: i, n: D.games.filter(function (g) { return g.categories.indexOf(c.name) > -1; }).length };
    }).sort(function (a, b) { return b.n - a.n || a.i - b.i; }).map(function (x) {
      var c = x.c, n = x.n;
      return h('a', { class: 'cat' + (n ? '' : ' is-empty'), href: '#/discover?category=' + encodeURIComponent(c.name) },
        h('span', { class: 'cat-name', text: c.name }), h('span', { class: 'cat-n', text: n + (n === 1 ? ' game' : ' games') }));
    });
    app.appendChild(VGA.section('Browse by category', null, h('div', { class: 'cats' }, cats)));

    var devs = D.developers.filter(VGA.credited);
    if (devs.length) app.appendChild(VGA.section('Developers', 'The creators behind the games.',
      h('div', { class: 'devs' }, devs.slice(0, 6).map(VGA.devCard)),
      h('a', { class: 'link-more', href: '#/developers' }, 'All developers', VGA.icon('arrow'))));

    app.appendChild(h('section', { class: 'wrap section' }, h('div', { class: 'about-strip' },
      h('div', {}, h('h2', { text: 'About VibeGameArchive' }),
        h('p', { class: 'muted', text: 'A manually curated archive of games you can play on the web. Every entry points visitors to the original creator. Creators keep ownership of their games.' })),
      h('a', { class: 'btn btn-ghost', href: '#/about' }, 'Read more', VGA.icon('arrow')))));
  };

  VGA.pages.about = function (app) {
    VGA.setTitle('About');
    var pts = [
      ['Discovering web games', 'The archive collects publicly available browser games and playable demos from independent creators.'],
      ['Supporting independent creators', 'Every entry credits its creator when known and sends visitors to the original project.'],
      ['Documenting how games are made', 'Some games are made with AI tools. When a creator or a reliable source says so, it is listed on the game page. It is never guessed.'],
      ['Manually curated', 'Each game is reviewed and added by hand, so the archive stays accurate and honest.']
    ];
    app.appendChild(h('section', { class: 'wrap page prose' },
      h('h1', { text: 'About VibeGameArchive' }),
      h('p', { class: 'lead-sm', text: 'VibeGameArchive is an independent, manually curated archive of games you can play in your web browser.' }),
      h('div', { class: 'pts' }, pts.map(function (p) { return h('div', { class: 'pt' }, h('h3', { text: p[0] }), h('p', { class: 'muted', text: p[1] })); })),
      h('div', { class: 'notice' }, h('h3', { text: 'Hot, Popular and Recently played' }),
        h('p', { text: 'Hot and Popular are picks made by the curator. They are not automatic statistics, and the archive has no visitor counters. Recently played is a private list saved in your own browser on this device. It is never sent to anyone, and you can clear it any time.' })),
      h('div', { class: 'notice' }, h('h3', { text: 'Ownership' }),
        h('p', { text: 'VibeGameArchive does not create, host, copy, or claim ownership of any game listed here. Creators retain all rights to their games. Every Play button opens the original game or project page in a new tab.' })),
      h('a', { class: 'btn', href: '#/discover' }, 'Discover Games', VGA.icon('arrow'))));
  };
})();
