(function () {
  var L = window.CLS_LINKS || {};
  var any = false;
  document.querySelectorAll('[data-link]').forEach(function (a) {
    var url = L[a.getAttribute('data-link')];
    if (url && /^https:\/\//.test(url)) { a.href = url; a.hidden = false; any = true; }
  });
  document.querySelectorAll('[data-links-row]').forEach(function (row) { row.hidden = !any; });

  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vids = document.querySelectorAll('video[data-src]');
  function load(v) {
    if (v.dataset.loaded) return; v.dataset.loaded = '1';
    var wide = v.dataset.srcWide && window.innerWidth >= 1000;
    v.src = wide ? v.dataset.srcWide : v.dataset.src; if (!still) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }
  if (still) return;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { load(v); if (v.paused && v.dataset.loaded) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
        else if (v.dataset.loaded) v.pause();
      });
    }, { rootMargin: '200px' });
    vids.forEach(function (v) { io.observe(v); });
  } else { vids.forEach(load); }
})();
