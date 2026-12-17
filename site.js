// Shared behaviour for the home page and the ping!pang pages.
(function () {
  var root = document.documentElement;
  var stage = document.querySelector('.stage');
  var small = window.matchMedia('(max-width: 600px)');

  // Zoom the 519 x 369 design stage to fill the window.
  function fit() {
    if (!stage) return;
    if (small.matches) {
      // The home page has its own 393px-wide phone layout; scale it to fit.
      stage.style.zoom = stage.classList.contains('home') ? window.innerWidth / 393 : '';
      return;
    }
    var s = Math.min(window.innerWidth / 519, window.innerHeight / 369);
    stage.style.zoom = s;
  }
  fit();
  window.addEventListener('resize', fit);

  // Colour swatch: flips between the slate and poo themes and remembers it.
  document.querySelectorAll('.swatch').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'poo' ? 'blue' : 'poo';
      root.dataset.theme = next;
      try { localStorage.setItem('emt-theme', next); } catch (e) {}
    });
  });

  // Clicking a ceramic plays one of three clinks, each time at a slightly
  // different pitch and volume so no two clicks sound quite the same.
  // Only pages with ceramics load the sounds.
  var clinkFiles = document.querySelector('.piece') ? ['glass-clink.mp3', 'metal-clink.mp3', 'ring-clink.mp3'] : [];
  var clinks = clinkFiles.map(function (src) {
    var a = new Audio(src);
    a.preload = 'auto';
    return a;
  });
  var lastClink = -1;
  function rand(min, max) { return min + Math.random() * (max - min); }

  // Sound toggle: on by default, remembered between visits.
  var soundOn = true;
  try { soundOn = localStorage.getItem('emt-sound') !== 'off'; } catch (e) {}
  var soundBtn = document.querySelector('.sound');
  if (soundBtn) {
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.title = soundOn ? 'Mute clinks' : 'Unmute clinks';
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      soundBtn.setAttribute('aria-pressed', String(soundOn));
      soundBtn.title = soundOn ? 'Mute clinks' : 'Unmute clinks';
      try { localStorage.setItem('emt-sound', soundOn ? 'on' : 'off'); } catch (e) {}
    });
  }

  function clink() {
    if (!soundOn) return;
    var i;
    do { i = Math.floor(Math.random() * clinks.length); } while (i === lastClink && clinks.length > 1);
    lastClink = i;
    var a = clinks[i].cloneNode();       // a fresh copy so rapid clicks overlap
    a.preservesPitch = false;            // let playbackRate shift the pitch
    a.mozPreservesPitch = false;
    a.webkitPreservesPitch = false;
    a.playbackRate = rand(0.8, 1.3);     // roughly -4 to +4.5 semitones
    a.volume = rand(0.7, 1);
    a.play().catch(function () {});
  }

  document.querySelectorAll('.piece').forEach(function (piece) {
    piece.tabIndex = 0;
    piece.setAttribute('role', 'button');
    piece.addEventListener('click', function () {
      clink();
      piece.classList.remove('clinked');
      void piece.offsetWidth;            // restart the wobble animation
      piece.classList.add('clinked');
    });
    piece.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); piece.click(); }
    });
  });

  // Gallery page: the mouse wheel scrolls the pictures first, and only moves
  // the page once the last picture is reached. Scrolling back up does the
  // reverse: the page returns to the top, then the pictures scroll back.
  var galleryList = document.querySelector('.gallery-page .gallery');
  if (galleryList) {
    window.addEventListener('wheel', function (e) {
      if (small.matches || e.ctrlKey) return;  // stacked layout, or pinch-zoom
      e.preventDefault();
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      var zoom = parseFloat(stage.style.zoom) || 1;
      var page = document.scrollingElement;
      if (dy > 0) {
        var room = (galleryList.scrollHeight - galleryList.clientHeight - galleryList.scrollTop) * zoom;
        var toGallery = Math.min(dy, Math.max(room, 0));
        galleryList.scrollTop += toGallery / zoom;
        page.scrollTop += dy - toGallery;
      } else if (dy < 0) {
        var toPage = Math.max(dy, -page.scrollTop);
        page.scrollTop += toPage;
        galleryList.scrollTop += (dy - toPage) / zoom;
      }
    }, { passive: false });
  }

  // Gallery category filters.
  var gallery = document.querySelector('.gallery');
  var filters = document.querySelectorAll('.filters button');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.filter;
      filters.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var shown = 0;
      gallery.querySelectorAll('.piece').forEach(function (piece) {
        var match = cat === 'all' || piece.dataset.category === cat;
        piece.hidden = !match;
        if (match) shown++;
      });
      gallery.toggleAttribute('data-empty', shown === 0);
      gallery.scrollTop = 0;
    });
  });
})();
