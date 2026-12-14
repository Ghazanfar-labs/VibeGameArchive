/* VibeGameArchive — developer directory and profiles */
(function () {
  'use strict';
  var VGA = window.VGA, h = VGA.h;

  function avatar(d, big) {
    var box = h('div', { class: 'avatar' + (big ? ' avatar-lg' : '') });
    function initials() { box.textContent = ''; box.appendChild(h('span', { text: d.name.split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() })); }
    if (d.profileImage) {
      var img = h('img', { src: d.profileImage, alt: d.name, loading: 'lazy', decoding: 'async' });
      img.addEventListener('error', initials);
      box.appendChild(img);
    } else initials();
    return box;
  }
  function links(d) {
    var items = [VGA.ext(d.website, 'Website', 'btn btn-ghost btn-sm', 'globe'),
      VGA.ext(d.github, 'GitHub', 'btn btn-ghost btn-sm', 'github'),
      VGA.ext(d.x, 'X', 'btn btn-ghost btn-sm', 'x')];
    (Array.isArray(d.otherLinks) ? d.otherLinks : []).forEach(function (l) {
      if (l && l.label) items.push(VGA.ext(l.url, l.label, 'btn btn-ghost btn-sm', 'link'));
    });
    items = items.filter(Boolean);
    return items.length ? h('div', { class: 'links' }, items) : null;
  }
  VGA.devLinks = links;

  VGA.devCard = function (d) {
    var n = VGA.games(function (g) { return g.developerId === d.id; }).length;
    return h('a', { class: 'dev-card', href: '#/developer/' + encodeURIComponent(d.id) },
      avatar(d), h('div', {}, h('h3', { text: d.name }), h('p', { class: 'muted', text: n + (n === 1 ? ' game' : ' games') })));
  };

  VGA.pages.developers = function (app) {
    VGA.setTitle('Developers');
    var list = VGA.data.developers.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    app.appendChild(h('section', { class: 'wrap page' },
      h('h1', { text: 'Developers' }),
      h('p', { class: 'muted', text: 'The independent creators behind the games in the archive.' }),
      list.length ? h('div', { class: 'devs' }, list.map(VGA.devCard)) : h('p', { class: 'state', text: 'No developers have been added yet.' })));
  };

  VGA.pages.developer = function (app, r) {
    var d = VGA.dev(r.id);
    if (!d) return VGA.pages.notfound(app);
    VGA.setTitle(d.name);
    var games = VGA.games(function (g) { return g.developerId === d.id; }).sort(VGA.newest);
    app.appendChild(h('section', { class: 'wrap page' },
      h('a', { class: 'back', href: '#/developers' }, VGA.icon('back'), 'All developers'),
      h('div', { class: 'profile' }, avatar(d, true),
        h('div', {}, h('h1', { text: d.name }), d.bio ? h('p', { class: 'lead-sm', text: d.bio }) : null, links(d))),
      h('h2', { class: 'mt', text: 'Games by ' + d.name }),
      games.length ? VGA.grid(games) : h('p', { class: 'state', text: 'No games from this developer have been added yet.' })));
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
