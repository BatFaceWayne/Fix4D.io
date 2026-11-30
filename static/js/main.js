(function () {
  'use strict';

  // Menu on small screens
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Tabs; videos in hidden tabs pause
  document.querySelectorAll('.tabs').forEach(function (group) {
    var btns = group.querySelectorAll(':scope > .tab-btns .tab-btn');
    var panels = group.querySelectorAll(':scope > .tab-panel');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-tab');
        btns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        panels.forEach(function (p) {
          var on = p.id === 'tab-' + id;
          p.classList.toggle('active', on);
          if (!on) { p.querySelectorAll('video').forEach(function (v) { v.pause(); }); }
        });
      });
    });
  });

  // Videos load and play when they scroll into view
  var videos = document.querySelectorAll('video.lazy-video');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) {
          if (!v.getAttribute('src') && v.dataset.src) {
            v.setAttribute('src', v.dataset.src);
            v.load();
          }
          var p = v.play();
          if (p && p.catch) { p.catch(function () {}); }
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    videos.forEach(function (v) { io.observe(v); });
  } else {
    videos.forEach(function (v) {
      if (v.dataset.src) { v.src = v.dataset.src; }
      v.setAttribute('autoplay', '');
    });
  }

  // Show the sideways-scroll hint only when a table overflows
  function updateHints() {
    document.querySelectorAll('.table-wrap').forEach(function (w) {
      var hint = w.nextElementSibling;
      if (hint && hint.classList.contains('scroll-hint')) {
        hint.classList.toggle('show', w.scrollWidth > w.clientWidth + 2);
      }
    });
  }
  window.addEventListener('load', updateHints);
  window.addEventListener('resize', updateHints);
  document.querySelectorAll('.tab-btn').forEach(function (b) { b.addEventListener('click', updateHints); });

  // Copy BibTeX
  var copyBtn = document.querySelector('.copy-btn');
  var code = document.getElementById('bibtex-code');
  if (copyBtn && code) {
    copyBtn.addEventListener('click', function () {
      function done() {
        copyBtn.classList.add('copied');
        copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
        setTimeout(function () {
          copyBtn.classList.remove('copied');
          copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
        }, 1800);
      }
      function fallback() {
        var range = document.createRange();
        range.selectNodeContents(code);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { if (document.execCommand('copy')) { done(); } } catch (e) {}
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code.innerText).then(done, fallback);
      } else {
        fallback();
      }
    });
  }

  // Highlight the menu entry of the section in view
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = navAnchors
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navAnchors.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }
})();
