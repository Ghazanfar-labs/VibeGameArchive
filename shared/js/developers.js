/* VibeGameArchive — developer directory and profiles (built automatically from every game.json) */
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
  VGA.devLinks = function (d) {
    var items = [VGA.ext(d.website, 'Website', 'btn btn-ghost btn-sm', 'globe'),
      VGA.ext(d.github, 'GitHub', 'btn btn-ghost btn-sm', 'github'),
      VGA.ext(d.x, 'X', 'btn btn-ghost btn-sm', 'x')];
    (Array.isArray(d.otherLinks) ? d.otherLinks : []).forEach(function (l) {
      if (l && l.label) items.push(VGA.ext(l.url, l.label, 'btn btn-ghost btn-sm', 'link'));
    });
    items = items.filter(Boolean);
    return items.length ? h('div', { class: 'links' }, items) : null;
  };
  VGA.devCard = function (d) {
    var n = VGA.games(function (g) { return g.developerId === d.id; }).length;
    return h('a', { class: 'dev-card', href: '#/developer/' + encodeURIComponent(d.id) },
      avatar(d), h('div', {}, h('h3', { text: d.name }), h('p', { class: 'muted', text: n + (n === 1 ? ' game' : ' games') })));
  };

  VGA.pages.developers = function (app) {
    VGA.setTitle('Developers');
    var list = VGA.data.developers.filter(VGA.credited).sort(function (a, b) { return a.name.localeCompare(b.name); });
    app.appendChild(h('section', { class: 'wrap page' },
      h('h1', { text: 'Developers' }),
      h('p', { class: 'muted', text: 'The independent creators behind the games in the archive.' }),
      list.length ? h('div', { class: 'devs' }, list.map(VGA.devCard)) : h('p', { class: 'state', text: 'No developers have been added yet.' })));
  };

  VGA.pages.developer = function (app, r) {
    var d = VGA.dev(r.id);
    if (!VGA.credited(d)) return VGA.pages.notfound(app);
    VGA.setTitle(d.name);
    var games = VGA.games(function (g) { return g.developerId === d.id; }).sort(VGA.newest);
    app.appendChild(h('section', { class: 'wrap page' },
      h('a', { class: 'back', href: '#/developers' }, VGA.icon('back'), 'All developers'),
      h('div', { class: 'profile' }, avatar(d, true),
        h('div', {}, h('h1', { text: d.name }), d.bio ? h('p', { class: 'lead-sm', text: d.bio }) : null, VGA.devLinks(d))),
      h('h2', { class: 'mt', text: 'Games by ' + d.name }),
      games.length ? VGA.grid(games) : h('p', { class: 'state', text: 'No games from this developer have been added yet.' })));
  };
})();
