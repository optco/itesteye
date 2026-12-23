(function () {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  function pulseClass(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    el.addEventListener('animationend', function () {
      el.classList.remove(cls);
    }, { once: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var swapBtn = document.getElementById('swap');
    var modeLabel = document.getElementById('modeLabel');
    if (swapBtn) {
      swapBtn.addEventListener('click', function () {
        pulseClass(modeLabel, 'm3-pop');
        document.querySelectorAll('.res').forEach(function (card) {
          pulseClass(card, 'm3-pop');
        });
      });
    }

    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var icon = themeBtn.querySelector('i');
        pulseClass(icon, 'm3-spin');
      });
    }

    // Spring pop on Rx readout updates (index.html)
    document.querySelectorAll('.eye .out').forEach(function (outEl) {
      var last = outEl.textContent;
      var obs = new MutationObserver(function () {
        var next = outEl.textContent;
        if (next === last) return;
        last = next;
        pulseClass(outEl, 'm3-val-pop');
      });
      obs.observe(outEl, { childList: true, characterData: true, subtree: true });
    });

    // Spring pop on calculated results in tools.html
    document.querySelectorAll('.pane .res').forEach(function (resEl) {
      var lastMain = '';
      var obs = new MutationObserver(function () {
        var mainEl = resEl.querySelector('.main');
        var next = mainEl ? mainEl.textContent : '';
        if (!next || next === lastMain) {
          lastMain = next;
          return;
        }
        lastMain = next;
        pulseClass(mainEl, 'm3-val-pop');
      });
      obs.observe(resEl, { childList: true, subtree: true });
    });

    // Gliding active-tab indicator pill & directional pane glide (tools.html, xtools.html, more.html)
    document.querySelectorAll('.tabs, .tab-buttons').forEach(function (bar) {
      var glider = document.createElement('span');
      glider.className = 'm3-tab-glider';
      glider.setAttribute('aria-hidden', 'true');
      bar.insertBefore(glider, bar.firstChild);

      var lastIdx = -1;
      var lastGeom = '';
      var ready = false;

      function getTabs() {
        return Array.prototype.slice.call(bar.querySelectorAll('.tab, .tab-button'));
      }

      function getActiveInfo() {
        var tabs = getTabs();
        for (var i = 0; i < tabs.length; i++) {
          var t = tabs[i];
          if (t.getAttribute('aria-selected') === 'true' || t.classList.contains('active')) {
            return { el: t, idx: i };
          }
        }
        return { el: null, idx: -1 };
      }

      function sync(instant) {
        var info = getActiveInfo();
        if (!info.el) {
          glider.style.opacity = '0';
          return;
        }
        var el = info.el;
        var x = el.offsetLeft;
        var y = el.offsetTop;
        var w = el.offsetWidth;
        var h = el.offsetHeight;
        if (!w || !h) return;

        var geom = x + ',' + y + ',' + w + ',' + h;
        var prevIdx = lastIdx;
        var idxChanged = info.idx !== prevIdx;
        lastIdx = info.idx;

        if (!bar.classList.contains('m3-has-glider')) {
          bar.classList.add('m3-has-glider');
        }

        if (geom === lastGeom && !idxChanged) {
          return;
        }
        lastGeom = geom;

        if (instant || !ready) {
          glider.classList.add('m3-no-anim');
          glider.style.width = w + 'px';
          glider.style.height = h + 'px';
          glider.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
          glider.style.opacity = '1';
          void glider.offsetWidth;
          glider.classList.remove('m3-no-anim');
          ready = true;
        } else {
          glider.style.width = w + 'px';
          glider.style.height = h + 'px';
          glider.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
          glider.style.opacity = '1';
        }
      }

      sync(true);

      var tabObs = new MutationObserver(function (mutations) {
        var relevant = false;
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.target === glider || m.target === bar) {
            if (m.type === 'childList') {
              relevant = true;
              break;
            }
            continue;
          }
          if (m.type === 'attributes' && m.target.matches && m.target.matches('.tab, .tab-button')) {
            relevant = true;
            break;
          }
        }
        if (!relevant) return;
        var info = getActiveInfo();
        var changed = info.idx !== -1 && info.idx !== lastIdx;
        if (!ready || changed || info.idx === -1) {
          sync(!ready);
        }
      });
      tabObs.observe(bar, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-selected', 'class']
      });

      if (window.ResizeObserver) {
        var ro = new ResizeObserver(function () {
          sync(true);
        });
        ro.observe(bar);
      }
      window.addEventListener('resize', function () {
        sync(true);
      }, { passive: true });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          sync(true);
        });
      }
    });
  });
})();
