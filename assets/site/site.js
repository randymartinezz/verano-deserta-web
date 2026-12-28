/* VERANO DESERT® — gate, menu and hero video. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (sel) { return document.querySelector(sel); };

  /* ── menu ── */
  var menu = $('#menu');
  $('#menu-open').addEventListener('click', function () { menu.showModal(); });
  $('#menu-close').addEventListener('click', function () { menu.close(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.close(); });

  /* ── hero video: lighter file for phones; it plays only in view ── */
  var film = $('#hero-video');
  var upright = matchMedia('(max-aspect-ratio: 1/1)');
  function pickSource() {
    var file = upright.matches ? film.dataset.phone : film.dataset.wide;
    if (film.getAttribute('src') !== file) film.src = file;
  }
  function play() {
    pickSource();
    var playing = film.play();
    if (playing) playing.catch(function () {}); /* low-power mode: the still stays */
  }
  /* the phone was turned: change the file and go on from the same moment */
  function turned() {
    if (!film.getAttribute('src')) return;
    var at = film.currentTime, running = !film.paused;
    pickSource();
    film.addEventListener('loadedmetadata', function () { film.currentTime = at; }, { once: true });
    if (running) play();
  }
  function startVideo() {
    /* no autoplay on Save-Data or reduced motion: the still stays, the button plays it */
    var auto = !(navigator.connection && navigator.connection.saveData) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
    film.addEventListener('playing', function () { film.classList.add('on'); });
    new IntersectionObserver(function (entries) {
      if (!entries[entries.length - 1].isIntersecting) film.pause();
      else if (film.dataset.stopped ? film.dataset.stopped === 'no' : auto) play();
    }).observe(film);
    upright.addEventListener('change', turned);
  }

  /* ── hero video controls ── */
  var playBtn = $('#hero-play');
  var soundBtn = $('#hero-sound');
  function label() {
    playBtn.textContent = film.paused ? 'Reproducir' : 'Pausar';
    soundBtn.textContent = film.muted ? 'Activar sonido' : 'Quitar sonido';
  }
  ['play', 'pause', 'volumechange'].forEach(function (name) { film.addEventListener(name, label); });
  playBtn.addEventListener('click', function () {
    film.dataset.stopped = film.paused ? 'no' : 'yes'; /* the visitor's choice wins over autoplay */
    if (film.paused) play(); else film.pause();
  });
  soundBtn.addEventListener('click', function () {
    film.muted = !film.muted;
    if (!film.muted && film.paused) { film.dataset.stopped = 'no'; play(); }
  });

  /* ── age gate: everything behind it is inert until the visitor answers ── */
  var site = $('#site');
  if (!root.classList.contains('entered')) {
    site.inert = true;
    $('#enter-btn').focus({ preventScroll: true });
    $('#enter-btn').addEventListener('click', function () {
      try { sessionStorage.setItem('vd-age', 'ok'); } catch (e) {}
      site.inert = false;
      root.classList.add('entered');
      site.focus({ preventScroll: true });
      startVideo();
    });
  } else {
    startVideo();
  }
})();
