/* Dream Forest — Play */
(function () {
  'use strict';

  var stage = document.getElementById('stage');
  if (!stage) return;

  var scenes = {
    intro: document.getElementById('scene-intro'),
    vines: document.getElementById('scene-vines'),
    end: document.getElementById('scene-end'),
    journey: [
      document.getElementById('scene-j0'),
      document.getElementById('scene-j1'),
      document.getElementById('scene-j2')
    ]
  };

  var caption = document.getElementById('forest-caption');
  var btnStart = document.getElementById('btn-start');
  var vineCurtain = document.getElementById('vine-curtain');
  var btnWalk = document.getElementById('btn-walk');
  var btnAgain = document.getElementById('btn-again');

  var PATH_POOL = ['path-a', 'path-b', 'path-c', 'glow', 'fish'];
  var SPIRIT_KINDS = ['fox', 'bird', 'deer', 'moth', 'koi'];

  var LINES = {
    en: {
      afterVines: 'The path opens.',
      j0: 'Something watches from the leaves.',
      j1: 'They play where light gathers.',
      j2: 'A spirit startles — then vanishes.',
      end: 'The garden remembers you.',
      spiritPeek: 'It peeks.',
      spiritPlay: 'They tumble in the light.',
      spiritFlee: 'Gone.'
    },
    zh: {
      afterVines: '路开了。',
      j0: '叶间有谁在看。',
      j1: '它们在光里嬉戏。',
      j2: '灵忽然惊走。',
      end: '花园记得你。',
      spiritPeek: '它偷看你。',
      spiritPlay: '它们滚进光里。',
      spiritFlee: '不见了。'
    }
  };

  var journeyBgs = [];
  var journeyIndex = 0;
  var captionTimer = null;

  function t(key) {
    var code = 'en';
    try { code = localStorage.getItem('sial-lang') || 'en'; } catch (e) {}
    var pack = LINES[code] || LINES.en;
    return pack[key] || LINES.en[key] || '';
  }

  function i18n(key, fallback) {
    var code = 'en';
    try { code = localStorage.getItem('sial-lang') || 'en'; } catch (e) {}
    var all = window.SialI18n && window.SialI18n.dict;
    if (all) {
      var dict = all[code] || all.en;
      if (dict && dict[key]) return dict[key];
      if (all.en && all.en[key]) return all.en[key];
    }
    return fallback || '';
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function showCaption(text, ms) {
    if (!caption) return;
    caption.textContent = text;
    caption.classList.add('is-show');
    clearTimeout(captionTimer);
    captionTimer = setTimeout(function () {
      caption.classList.remove('is-show');
    }, ms || 2800);
  }

  function fillMotes(container, count) {
    if (!container || container.dataset.filled) return;
    container.dataset.filled = '1';
    var n = count || 14;
    for (var i = 0; i < n; i++) {
      var m = document.createElement('span');
      m.className = 'mote';
      m.style.left = Math.random() * 100 + '%';
      m.style.bottom = Math.random() * 30 + '%';
      m.style.animationDuration = 6 + Math.random() * 8 + 's';
      m.style.animationDelay = Math.random() * 6 + 's';
      m.style.width = m.style.height = 2 + Math.random() * 3 + 'px';
      if (Math.random() > 0.55) {
        m.style.background = 'rgba(126, 200, 192, 0.9)';
        m.style.boxShadow = '0 0 10px rgba(126, 200, 192, 0.7)';
      }
      container.appendChild(m);
    }
  }

  function spawnSpirits(host, count) {
    if (!host) return;
    host.innerHTML = '';
    var n = count || 3 + Math.floor(Math.random() * 3);
    var kinds = shuffle(SPIRIT_KINDS);
    for (var i = 0; i < n; i++) {
      var kind = kinds[i % kinds.length];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spirit spirit--' + kind;
      btn.setAttribute('aria-label', kind);
      btn.style.left = 10 + Math.random() * 75 + '%';
      btn.style.top = 18 + Math.random() * 55 + '%';
      btn.style.animationDelay = -Math.random() * 4 + 's';
      btn.style.setProperty('--flee-x', (Math.random() > 0.5 ? 1 : -1) * (60 + Math.random() * 100) + 'px');
      btn.style.setProperty('--flee-y', (-40 - Math.random() * 80) + 'px');

      // initial behaviour mix
      var roll = Math.random();
      if (roll < 0.35) btn.classList.add('is-peek');

      btn.addEventListener('click', onSpiritClick);
      host.appendChild(btn);
    }
  }

  function onSpiritClick(e) {
    e.stopPropagation();
    var el = e.currentTarget;
    if (el.classList.contains('is-flee')) return;
    var roll = Math.random();
    el.classList.remove('is-peek', 'is-play');
    void el.offsetWidth;
    if (roll < 0.4) {
      el.classList.add('is-play');
      showCaption(t('spiritPlay'), 1800);
    } else if (roll < 0.7) {
      el.classList.add('is-peek');
      showCaption(t('spiritPeek'), 1600);
    } else {
      el.classList.add('is-flee');
      showCaption(t('spiritFlee'), 1400);
    }
  }

  function setActive(el) {
    document.querySelectorAll('.scene').forEach(function (s) {
      s.classList.remove('is-active', 'is-forward');
    });
    if (!el) return;
    el.classList.add('is-active');
    var motes = el.querySelector('[data-motes], .motes');
    if (motes) fillMotes(motes, el.id === 'scene-end' ? 22 : 14);
  }

  function prepareJourney() {
    // random order of 3 scenes drawn from pool (always include at least 2 path paintings)
    var pool = shuffle(PATH_POOL);
    journeyBgs = pool.slice(0, 3);
    // ensure first after vines is a path painting when possible
    if (journeyBgs.indexOf('path-a') === -1 && journeyBgs.indexOf('path-b') === -1 && journeyBgs.indexOf('path-c') === -1) {
      journeyBgs[0] = shuffle(['path-a', 'path-b', 'path-c'])[0];
    }
    journeyIndex = 0;

    scenes.journey.forEach(function (sc, i) {
      if (!sc) return;
      sc.setAttribute('data-bg', journeyBgs[i]);
      var spirits = sc.querySelector('[data-spirits]');
      spawnSpirits(spirits, 3 + Math.floor(Math.random() * 3));
      var cont = sc.querySelector('[data-continue]');
      if (cont) cont.hidden = true;
    });
  }

  function showJourney(i) {
    journeyIndex = i;
    var sc = scenes.journey[i];
    if (!sc) {
      goEnd();
      return;
    }
    setActive(sc);
    sc.classList.add('is-forward');
    if (btnWalk) btnWalk.hidden = false;
    if (btnAgain) btnAgain.hidden = true;

    var keys = ['j0', 'j1', 'j2'];
    showCaption(t(keys[i] || 'j0'), 2600);

    // allow click empty area to continue after a beat
    var cont = sc.querySelector('[data-continue]');
    if (cont) {
      cont.hidden = false;
      cont.onclick = function (e) {
        // don't steal spirit clicks — spirits stopPropagation
        walkOn();
      };
    }

    // idle spirit behaviours
    var spirits = sc.querySelectorAll('.spirit');
    spirits.forEach(function (sp, idx) {
      setTimeout(function () {
        if (!sc.classList.contains('is-active')) return;
        if (sp.classList.contains('is-flee')) return;
        var r = Math.random();
        if (r < 0.45) {
          sp.classList.remove('is-peek', 'is-play');
          void sp.offsetWidth;
          sp.classList.add('is-peek');
        } else if (r < 0.7) {
          sp.classList.remove('is-peek', 'is-play');
          void sp.offsetWidth;
          sp.classList.add('is-play');
        }
      }, 1200 + idx * 900 + Math.random() * 800);
    });
  }

  function walkOn() {
    if (journeyIndex >= scenes.journey.length - 1) {
      goEnd();
    } else {
      showJourney(journeyIndex + 1);
    }
  }

  function goEnd() {
    setActive(scenes.end);
    scenes.end.classList.add('is-forward');
    if (btnWalk) btnWalk.hidden = true;
    if (btnAgain) btnAgain.hidden = false;
    showCaption(t('end'), 4000);

    var host = scenes.end.querySelector('[data-spirits-end]');
    spawnSpirits(host, 5);
    // mostly koi at end
    if (host) {
      host.querySelectorAll('.spirit').forEach(function (sp, i) {
        sp.className = 'spirit spirit--koi';
        sp.style.left = 12 + i * 16 + Math.random() * 6 + '%';
        sp.style.top = 35 + Math.random() * 35 + '%';
        sp.style.animationDuration = 5 + Math.random() * 4 + 's';
      });
    }
  }

  function resetAll() {
    if (vineCurtain) vineCurtain.classList.remove('is-parted');
    if (btnWalk) btnWalk.hidden = true;
    if (btnAgain) btnAgain.hidden = true;
    caption.classList.remove('is-show');
    prepareJourney();
    setActive(scenes.intro);
  }

  function startFromIntro() {
    prepareJourney();
    setActive(scenes.vines);
    showCaption(i18n('play_part', 'Part the vines'), 2200);
  }

  function partVines() {
    if (!vineCurtain || vineCurtain.classList.contains('is-parted')) return;
    vineCurtain.classList.add('is-parted');
    showCaption(t('afterVines'), 2000);
    setTimeout(function () {
      showJourney(0);
    }, 1300);
  }

  // Motes on intro
  fillMotes(document.getElementById('motes-intro'), 18);

  if (btnStart) {
    btnStart.addEventListener('click', startFromIntro);
  }

  if (vineCurtain) {
    vineCurtain.addEventListener('click', partVines);
    vineCurtain.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        partVines();
      }
    });
  }

  if (btnWalk) btnWalk.addEventListener('click', function (e) {
    e.stopPropagation();
    walkOn();
  });

  if (btnAgain) btnAgain.addEventListener('click', function (e) {
    e.stopPropagation();
    resetAll();
  });

  prepareJourney();
})();
