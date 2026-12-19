(function () {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  var RIPPLE_SEL = '.switch, .btn, .back, .stp button, .tab, .pm, .tab-button, .copy-symbol, #themeToggle, .tb-loc';

  function spawnRipple(el, ev) {
    var rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var size = Math.max(rect.width, rect.height) * 2.1;
    var x = ev.clientX ? ev.clientX - rect.left : rect.width / 2;
    var y = ev.clientY ? ev.clientY - rect.top : rect.height / 2;

    var wave = document.createElement('span');
    wave.className = 'm3-ripple';
    wave.style.width = size + 'px';
    wave.style.height = size + 'px';
    wave.style.left = x + 'px';
    wave.style.top = y + 'px';
    el.appendChild(wave);

    wave.addEventListener('animationend', function () {
      wave.remove();
    }, { once: true });
    setTimeout(function () {
      if (wave.parentNode) wave.remove();
    }, 620);
  }

  function pulseClass(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    el.addEventListener('animationend', function () {
      el.classList.remove(cls);
    }, { once: true });
  }

  document.addEventListener('pointerdown', function (ev) {
    var target = ev.target && ev.target.closest ? ev.target.closest(RIPPLE_SEL) : null;
    if (!target || target.disabled) return;
    spawnRipple(target, ev);
  }, { passive: true });

  document.addEventListener('DOMContentLoaded', function () {
    var swapBtn = document.getElementById('swap');
    var modeLabel = document.getElementById('modeLabel');
    if (swapBtn) {
      swapBtn.addEventListener('click', function () {
        pulseClass(swapBtn, 'm3-swapping');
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
  });
})();
