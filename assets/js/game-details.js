/* VibeGameArchive — game detail page and screenshot gallery */
(function () {
  'use strict';
  var VGA = window.VGA, h = VGA.h;

  function lightbox(shots, title, start) {
    var i = start, dlg = h('dialog', { class: 'lb', 'aria-label': title + ' screenshots' });
    var stage = h('div', { class: 'lb-stage' }), cap = h('p', { class: 'lb-cap', 'aria-live': 'polite' });
    function show() {
      stage.textContent = '';
      var img = h('img', { src: shots[i], alt: title + ' screenshot ' + (i + 1) + ' of ' + shots.length });
      img.addEventListener('error', function () { stage.textContent = ''; stage.appendChild(VGA.placeholder('This screenshot could not be loaded')); });
      stage.appendChild(img);
      cap.textContent = (i + 1) + ' / ' + shots.length;
    }
    function step(n) { i = (i + n + shots.length) % shots.length; show(); }
    var many = shots.length > 1;
    dlg.appendChild(h('button', { class: 'lb-x', type: 'button', 'aria-label': 'Close', onclick: function () { dlg.close(); } }, VGA.icon('x')));
    if (many) dlg.appendChild(h('button', { class: 'lb-nav lb-prev', type: 'button', 'aria-label': 'Previous screenshot', onclick: function () { step(-1); } }, VGA.icon('left')));
    dlg.appendChild(stage);
    if (many) dlg.appendChild(h('button', { class: 'lb-nav lb-next', type: 'button', 'aria-label': 'Next screenshot', onclick: function () { step(1); } }, VGA.icon('right')));
    dlg.appendChild(cap);
    dlg.addEventListener('keydown', function (e) {
      if (!many) return;
      if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { dlg.remove(); });
    document.body.appendChild(dlg);
    show();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }

  function gallery(g) {
    if (!g.screenshots.length) {
      return h('div', { class: 'media r169 ph-box' }, VGA.placeholder('Screenshots have not yet been added', 'image'));
    }
    return h('div', { class: 'shots' }, g.screenshots.map(function (src, n) {
      var b = h('button', { class: 'shot', type: 'button', 'aria-label': 'Open screenshot ' + (n + 1) + ' of ' + g.screenshots.length, onclick: function () { lightbox(g.screenshots, g.title, n); } },
        VGA.media(src, g.title + ' screenshot ' + (n + 1), 'r169', 'Screenshot unavailable'));
      return b;
    }));
  }

  function row(label, value) {
    if (!value) return null;
    return h('div', { class: 'row' }, h('dt', { text: label }), h('dd', {}, value));
  }

  VGA.pages.game = function (app, r) {
    var g = VGA.data.games.filter(function (x) { return x.id === r.id; })[0];
    if (!g) return VGA.pages.notfound(app);
    VGA.setTitle(g.title);
    var dev = VGA.dev(g.developerId);
    var playUrl = VGA.safeUrl(g.playUrl);
    var play = playUrl ? VGA.ext(playUrl, 'Play Game', 'btn', 'play') : VGA.ext(g.projectUrl, 'View Project', 'btn', 'link');
    var src = playUrl && g.projectUrl ? VGA.ext(g.projectUrl, 'Creator project / source', 'btn btn-ghost', 'github') : null;

    app.appendChild(h('article', { class: 'wrap page detail' },
      h('a', { class: 'back', href: '#/discover' }, VGA.icon('back'), 'All games'),
      h('div', { class: 'detail-grid' },
        h('div', { class: 'detail-main' },
          VGA.media(g.coverImage, g.title + ' cover image', 'r169 big', 'Cover image not yet added'),
          h('h2', { class: 'mt', text: 'Screenshots' }), gallery(g)),
        h('aside', { class: 'detail-side' },
          h('div', { class: 'meta' },
            g.categories.length ? h('span', { class: 'tag', text: g.categories.join(' / ') }) : null,
            h('span', { class: 'tag tag-outline', text: VGA.statusLabel(g) })),
          h('h1', { text: g.title }),
          h('p', { class: 'by' }, 'by ', dev ? h('a', { href: '#/developer/' + encodeURIComponent(dev.id), text: dev.name }) : 'Unknown developer'),
          h('div', { class: 'actions' }, play, src),
          h('p', { class: 'fine', text: 'Opens the creator’s original ' + (playUrl ? 'game' : 'project') + ' in a new tab. VibeGameArchive does not host this game.' }))),
      h('div', { class: 'detail-grid below' },
        h('div', { class: 'detail-main' }, h('h2', { text: 'About this game' }), h('p', { class: 'body', text: g.description })),
        h('dl', { class: 'facts' },
          row('AI model / tools', g.aiTools.length ? g.aiTools.join(', ') : null),
          row('Release date', VGA.fmtDate(g.releaseDate)),
          row('Controls', g.controls),
          row('Added to archive', VGA.fmtDate(g.dateAdded)))),
      dev ? h('div', { class: 'dev-box' },
        h('h2', { text: 'Developer' }), VGA.devCard(dev), VGA.devLinks(dev)) : null));
  };
})();
