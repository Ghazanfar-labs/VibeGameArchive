/* VibeGameArchive — game cards and the game detail page */
(function () {
  'use strict';
  var VGA = window.VGA, h = VGA.h;

  /* "by Name" — a link for credited developers, plain text when the creator is not known */
  VGA.byLine = function (g) {
    var d = VGA.dev(g.developerId);
    return h('p', { class: 'by' }, 'by ', VGA.credited(d)
      ? h('a', { href: '#/developer/' + encodeURIComponent(d.id), text: d.name })
      : h('span', { text: d ? d.name : 'Creator not credited' }));
  };
  VGA.badges = function (g) {
    return [g.hot ? h('span', { class: 'tag tag-hot', text: 'Hot' }) : null,
      g.popular ? h('span', { class: 'tag tag-pop', text: 'Popular' }) : null];
  };

  VGA.card = function (g) {
    var detail = '#/game/' + encodeURIComponent(g.id);
    var cats = g.categories.join(' / ');
    return h('article', { class: 'card' },
      h('a', { class: 'card-media', href: detail, tabindex: '-1', 'aria-hidden': 'true' },
        VGA.media(g.coverImage, '', 'r169', 'Cover image not yet added')),
      h('div', { class: 'card-body' },
        h('div', { class: 'meta' }, VGA.badges(g),
          cats ? h('span', { class: 'tag', text: cats }) : null,
          h('span', { class: 'tag tag-outline', text: VGA.statusLabel(g) }),
          g.price === 'free' ? h('span', { class: 'tag tag-outline', text: 'Free' }) : null),
        h('h3', {}, h('a', { href: detail, text: g.title })),
        VGA.byLine(g),
        h('p', { class: 'muted clamp', text: g.shortDescription || g.description }),
        g.aiTools.length ? h('p', { class: 'ai' }, h('span', { class: 'label', text: 'AI' }), ' ' + g.aiTools.map(VGA.aiLabel).join(', ')) : null,
        h('a', { class: 'btn btn-ghost btn-sm', href: detail }, 'View details', VGA.icon('arrow'))));
  };
  VGA.grid = function (list) { return h('div', { class: 'grid' }, list.map(VGA.card)); };

  function row(label, value) {
    if (!value || (Array.isArray(value) && !value.length)) return null;
    return h('div', { class: 'row' }, h('dt', { text: label }), h('dd', {}, value));
  }
  function aiList(g) {
    if (!g.aiTools.length) return null;
    return g.aiTools.map(function (t, i) {
      var src = VGA.safeUrl(t.source);
      return h('span', { class: 'ai-item' }, i ? ', ' : '', VGA.aiLabel(t),
        src ? [' (', h('a', { href: src, target: '_blank', rel: 'noopener noreferrer', text: 'source' }), ')'] : null);
    });
  }

  VGA.pages.game = function (app, r) {
    var g = VGA.data.games.filter(function (x) { return x.id === r.id; })[0];
    if (!g) return VGA.pages.notfound(app);
    VGA.setTitle(g.title);
    var dev = VGA.dev(g.developerId);
    var playUrl = VGA.safeUrl(g.playUrl);
    var play = playUrl ? VGA.ext(playUrl, 'Play Game', 'btn', 'play') : VGA.ext(g.projectUrl, 'View Project', 'btn', 'link');
    if (play && playUrl) play.setAttribute('data-play-id', g.id);   /* recorded in "Recently played" (see recent.js) */
    var src = playUrl && g.projectUrl ? VGA.ext(g.projectUrl, 'Creator project / source', 'btn btn-ghost', 'github') : null;
    var L = VGA.labels;

    app.appendChild(h('article', { class: 'wrap page detail' },
      h('a', { class: 'back', href: '#/discover' }, VGA.icon('back'), 'All games'),
      h('div', { class: 'detail-grid' },
        h('div', { class: 'detail-main' },
          VGA.media(g.coverImage, g.title + ' cover image', 'r169 big', 'Cover image not yet added'),
          h('h2', { class: 'mt', text: 'Screenshots' }), VGA.gallery.render(g)),
        h('aside', { class: 'detail-side' },
          h('div', { class: 'meta' }, VGA.badges(g),
            g.categories.length ? h('span', { class: 'tag', text: g.categories.join(' / ') }) : null,
            h('span', { class: 'tag tag-outline', text: VGA.statusLabel(g) })),
          h('h1', { text: g.title }),
          VGA.byLine(g),
          h('div', { class: 'actions' }, play, src),
          h('p', { class: 'fine', text: 'Opens the creator’s original ' + (playUrl ? 'game' : 'project') + ' in a new tab. VibeGameArchive does not host this game.' }))),
      h('div', { class: 'detail-grid below' },
        h('div', { class: 'detail-main' }, h('h2', { text: 'About this game' }), h('p', { class: 'body', text: g.description })),
        h('dl', { class: 'facts' },
          row('Players', g.players && L.players[g.players]),
          row('Devices', g.devices.map(function (d) { return L.devices[d]; }).join(', ')),
          row('Price', g.price && L.price[g.price]),
          row('Tags', g.tags.join(', ')),
          row('AI model / tools', aiList(g)),
          row('Release date', VGA.fmtDate(g.releaseDate)),
          row('Controls', g.controls),
          row('Added to archive', VGA.fmtDate(g.dateAdded)))),
      VGA.credited(dev) ? h('div', { class: 'dev-box' }, h('h2', { text: 'Developer' }), VGA.devCard(dev), VGA.devLinks(dev)) : null));
  };
})();
