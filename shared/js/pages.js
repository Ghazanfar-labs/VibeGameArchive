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
      h('h1', { text: 'Discover Games Made with AI.' }),
      h('p', { class: 'lead', text: 'Explore independent games, discover their creators, and play original AI-powered game experiences.' }),
      form,
      h('div', { class: 'hero-actions' }, h('a', { class: 'btn', href: '#/discover' }, 'Discover Games', VGA.icon('arrow'))))));

    var D = VGA.data, featured = VGA.games(function (g) { return g.featured; }).sort(VGA.newest);
    if (featured.length) app.appendChild(VGA.section('Featured games', 'Hand-picked from the archive.', VGA.grid(featured.slice(0, 3))));

    var latest = D.games.slice().sort(VGA.newest).slice(0, 6);
    app.appendChild(VGA.section('Latest additions', 'The most recently added games.',
      latest.length ? VGA.grid(latest) : h('p', { class: 'state', text: 'No games have been added yet.' }),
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

  VGA.pages.about = function (app) {
    VGA.setTitle('About');
    var pts = [
      ['Discovering AI-created games', 'The archive collects publicly available games and playable demos made with the help of AI tools.'],
      ['Supporting independent creators', 'Every entry credits its creator and sends visitors to the original project.'],
      ['Documenting AI-assisted development', 'AI models and tools are listed only when the creator states them or another reliable source confirms them.'],
      ['Manually curated', 'Each game is reviewed and added by hand, so the archive stays small, accurate, and honest.']
    ];
    app.appendChild(h('section', { class: 'wrap page prose' },
      h('h1', { text: 'About VibeGameArchive' }),
      h('p', { class: 'lead-sm', text: 'VibeGameArchive is an independent, manually curated archive of games made with AI tools.' }),
      h('div', { class: 'pts' }, pts.map(function (p) { return h('div', { class: 'pt' }, h('h3', { text: p[0] }), h('p', { class: 'muted', text: p[1] })); })),
      h('div', { class: 'notice' }, h('h3', { text: 'Ownership' }),
        h('p', { text: 'VibeGameArchive does not create, host, copy, or claim ownership of any game listed here. Creators retain all rights to their games. Every Play button opens the original game or project page in a new tab.' })),
      h('a', { class: 'btn', href: '#/discover' }, 'Discover Games', VGA.icon('arrow'))));
  };
})();
