/* Sia.L — hamburger nav, image lightbox, collection pager */
(function () {
  'use strict';

  var COLLECTIONS = [
    { href: 'anxiety-regulation.html', key: 'anxiety', title: 'Anxiety Regulation', year: '2026' },
    { href: 'behind-the-scenes.html', key: 'behindScenes', title: 'Behind the Scenes', year: '2025' },
    { href: 'dream-protection.html', key: 'dreamProtection', title: 'Dream Protection', year: '2025' },
    { href: 'the-rhythm.html', key: 'theRhythm', title: 'The Rhythm', year: '2022' }
  ];

  function pageName() {
    var path = (location.pathname || '').split('/').pop() || 'index.html';
    if (!path) path = 'index.html';
    return path;
  }

  /* ---------- hamburger ---------- */
  function setupNav() {
    var mast = document.querySelector('.mast');
    var nav = document.querySelector('.top-nav');
    if (!mast || !nav) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'site-nav');
    btn.setAttribute('aria-label', 'Menu');
    btn.innerHTML = '<span class="nav-toggle__bars" aria-hidden="true"></span>';
    nav.id = 'site-nav';
    mast.insertBefore(btn, nav);

    function setOpen(open) {
      mast.classList.toggle('is-nav-open', open);
      document.body.classList.toggle('is-nav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    btn.addEventListener('click', function () {
      setOpen(!mast.classList.contains('is-nav-open'));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mast.classList.contains('is-nav-open')) {
        setOpen(false);
        btn.focus();
      }
    });

    function isMobileNav() {
      return window.matchMedia('(max-width: 900px)').matches;
    }

    /* Mobile accordion: tap section label to expand; CV stays visible without long scroll */
    nav.querySelectorAll('.nav-item').forEach(function (item) {
      var label = item.querySelector(':scope > .nav-label');
      var dropdown = item.querySelector(':scope > .dropdown');
      if (!label || !dropdown) return;

      label.addEventListener('click', function (e) {
        if (!isMobileNav() || !mast.classList.contains('is-nav-open')) return;
        var isOpen = item.classList.contains('is-expanded');
        /* Second tap on an already-open section follows the link (e.g. Collection / CV / Research at page top) */
        if (isOpen && label.tagName === 'A' && label.getAttribute('href')) {
          setOpen(false);
          var href = label.getAttribute('href') || '';
          if (href.indexOf('#') === -1) {
            try {
              var url = new URL(label.href, location.href);
              var dest = (url.pathname || '').split('/').pop() || href;
              if (dest === pageName()) {
                e.preventDefault();
                history.replaceState(null, '', dest);
                window.scrollTo(0, 0);
              }
            } catch (err) { /* ignore */ }
          }
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        nav.querySelectorAll('.nav-item.is-expanded').forEach(function (other) {
          if (other !== item) {
            other.classList.remove('is-expanded');
            var ol = other.querySelector(':scope > .nav-label');
            if (ol) ol.setAttribute('aria-expanded', 'false');
          }
        });
        item.classList.add('is-expanded');
        label.setAttribute('aria-expanded', 'true');
      });
      label.setAttribute('aria-expanded', 'false');
      if (!label.hasAttribute('aria-haspopup')) label.setAttribute('aria-haspopup', 'true');
    });

    nav.querySelectorAll('.dd-flyout').forEach(function (fly) {
      var label = fly.querySelector(':scope > .dd-flyout-label');
      var menu = fly.querySelector(':scope > .dd-flyout-menu');
      if (!label || !menu) return;

      label.addEventListener('click', function (e) {
        if (!isMobileNav() || !mast.classList.contains('is-nav-open')) return;
        var isOpen = fly.classList.contains('is-expanded');
        if (isOpen && label.tagName === 'A' && label.getAttribute('href')) {
          setOpen(false);
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        var parentDd = fly.closest('.dropdown');
        if (parentDd) {
          parentDd.querySelectorAll('.dd-flyout.is-expanded').forEach(function (other) {
            if (other !== fly) other.classList.remove('is-expanded');
          });
        }
        fly.classList.add('is-expanded');
      });
    });

    nav.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      if (!isMobileNav()) return;
      /* Don't close menu when toggling accordion labels */
      if (a.classList.contains('nav-label') || a.classList.contains('dd-flyout-label')) return;

      var href = a.getAttribute('href') || '';
      setOpen(false);

      /* Page-root entries (简历 / 研究 / 档案首页等): land at top like desktop p1 */
      if (href && href.indexOf('#') === -1) {
        try {
          var url = new URL(a.href, location.href);
          if (url.origin === location.origin || location.protocol === 'file:') {
            var samePath = url.pathname.split('/').pop() === pageName();
            if (samePath) {
              e.preventDefault();
              history.replaceState(null, '', url.pathname.split('/').pop() || href);
              window.scrollTo(0, 0);
            }
          }
        } catch (err) { /* ignore */ }
      }
    });

    function clearExpanded() {
      nav.querySelectorAll('.is-expanded').forEach(function (el) {
        el.classList.remove('is-expanded');
      });
      nav.querySelectorAll('[aria-expanded="true"]').forEach(function (el) {
        el.setAttribute('aria-expanded', 'false');
      });
    }

    var _setOpen = setOpen;
    setOpen = function (open) {
      _setOpen(open);
      if (!open) clearExpanded();
    };
  }

  /* ---------- lightbox ---------- */
  function isZoomable(img) {
    if (!img || img.tagName !== 'IMG') return false;
    if (img.closest('.hero')) return false;
    if (img.closest('.col-card')) return false;
    if (img.closest('.lb')) return false;
    if (img.closest('.wordmark')) return false;
    var wrap = img.closest('a[href]');
    if (wrap) {
      var href = wrap.getAttribute('href') || '';
      if (href && !/\.(jpe?g|png|webp|gif)$/i.test(href.split('?')[0]) && href.indexOf('images/') !== 0) {
        return false;
      }
    }
    return !!(
      img.closest('figure') ||
      img.classList.contains('shot') ||
      img.classList.contains('portrait') ||
      img.closest('.part') ||
      img.closest('.archive-piece') ||
      img.closest('.studio-grid') ||
      img.closest('.press-shot')
    );
  }

  function saveImage(img, src, filename) {
    filename = filename || 'Sia-Liu.jpg';
    function viaBlob(blob) {
      var u = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = u;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
    }
    var url = src || (img && (img.currentSrc || img.src));
    if (!url) return;
    fetch(url).then(function (r) { return r.blob(); }).then(viaBlob).catch(function () {
      if (!img || !img.naturalWidth) return;
      try {
        var c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        c.toBlob(function (b) { if (b) viaBlob(b); }, 'image/jpeg', 0.92);
      } catch (err) {}
    });
  }

  function setupDownloads() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.press-dl');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var root = btn.closest('figure, .press-block, .lb');
      var img = root ? root.querySelector('img') : null;
      saveImage(img, btn.getAttribute('data-download'), btn.getAttribute('data-filename'));
    });
  }

  function setupLightbox() {
    var images = Array.prototype.slice.call(document.querySelectorAll('img')).filter(isZoomable);
    if (!images.length) return;

    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('hidden', '');
    lb.innerHTML =
      '<p class="lb__hint" data-i18n="lb_hint">Click the image to close</p>' +
      '<button type="button" class="lb__close" data-i18n="lb_close">Close</button>' +
      '<figure class="lb__frame"><img alt=""><figcaption class="lb__cap" hidden></figcaption></figure>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector('img');
    var closeBtn = lb.querySelector('.lb__close');
    var cap = lb.querySelector('.lb__cap');

    function close() {
      lb.classList.remove('is-open');
      lb.setAttribute('hidden', '');
      document.body.style.overflow = '';
    }

    function open(img) {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      var srcCap = img.closest('figure') && img.closest('figure').querySelector('figcaption');
      if (srcCap) {
        cap.innerHTML = srcCap.innerHTML;
        cap.hidden = false;
      } else {
        cap.innerHTML = '';
        cap.hidden = true;
      }
      lb.removeAttribute('hidden');
      lb.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    images.forEach(function (img) {
      img.classList.add('js-zoomable');
      img.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        open(img);
      });
    });

    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      close();
    });
    lbImg.addEventListener('click', function (e) {
      e.stopPropagation();
      close();
    });
    lb.addEventListener('click', function (e) {
      if (e.target.closest('.press-dl') || e.target.closest('.lb__cap')) return;
      close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.classList.contains('is-open')) close();
    });
  }

  /* ---------- collection pager ---------- */
  function setupPager() {
    var file = pageName();
    var idx = -1;
    for (var i = 0; i < COLLECTIONS.length; i++) {
      if (COLLECTIONS[i].href === file) { idx = i; break; }
    }
    if (idx < 0) return;

    var foot = document.querySelector('.site-foot');
    if (!foot || !foot.parentNode) return;

    var pager = document.createElement('nav');
    pager.className = 'work-pager';
    pager.setAttribute('aria-label', 'Collections');

    var prev = COLLECTIONS[idx - 1];
    var next = COLLECTIONS[idx + 1];
    var html = '';

    if (prev) {
      html += '<a href="' + prev.href + '">' +
        '<span class="work-pager__dir" data-i18n="work_prev">Previous</span>' +
        '<span class="work-pager__title" data-i18n="' + prev.key + '">' + prev.title + '</span>' +
        '<span class="work-pager__year">' + prev.year + '</span></a>';
    } else {
      html += '<span></span>';
    }

    if (next) {
      html += '<a class="is-next" href="' + next.href + '">' +
        '<span class="work-pager__dir" data-i18n="work_next">Next</span>' +
        '<span class="work-pager__title" data-i18n="' + next.key + '">' + next.title + '</span>' +
        '<span class="work-pager__year">' + next.year + '</span></a>';
    }

    pager.innerHTML = html;
    foot.parentNode.insertBefore(pager, foot);
  }

  /* ---------- press copy ---------- */
  function setupCopy() {
    document.querySelectorAll('[data-copy-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-copy-target');
        var el = document.getElementById(id);
        if (!el) return;
        var text = el.innerText || el.textContent || '';
        function done() {
          var original = btn.textContent;
          var lang = document.documentElement.lang || 'en';
          btn.textContent = lang.indexOf('zh') === 0 ? '已复制' : 'Copied';
          setTimeout(function () { btn.textContent = original; }, 1600);
        }
        function fallback() {
          var ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(ta);
          done();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(fallback);
        } else {
          fallback();
        }
      });
    });
  }

  setupNav();
  setupLightbox();
  setupPager();
  setupCopy();
  setupDownloads();

  document.querySelectorAll('button.cv-print-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });
})();
