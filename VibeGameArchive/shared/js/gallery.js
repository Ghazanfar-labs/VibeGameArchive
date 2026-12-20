/* VibeGameArchive — screenshot gallery and full-size viewer */
(function () {
  'use strict';
  var VGA = window.VGA, h = VGA.h;

  function open(shots, title, start) {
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

  VGA.gallery = {
    open: open,
    render: function (g) {
      if (!g.screenshots.length) {
        return h('div', { class: 'media r169 ph-box' }, VGA.placeholder('Screenshots have not yet been added', 'image'));
      }
      return h('div', { class: 'shots' }, g.screenshots.map(function (src, n) {
        return h('button', { class: 'shot', type: 'button', 'aria-label': 'Open screenshot ' + (n + 1) + ' of ' + g.screenshots.length, onclick: function () { open(g.screenshots, g.title, n); } },
          VGA.media(src, g.title + ' screenshot ' + (n + 1), 'r169', 'Screenshot unavailable'));
      }));
    }
  };
})();
