/* VERANO DESERT® — gate, menu, media slots and the partner form. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (sel) { return document.querySelector(sel); };

  /* ── menu ── */
  var menu = $('#menu');
  $('#menu-open').addEventListener('click', function () { menu.showModal(); });
  $('#menu-close').addEventListener('click', function () { menu.close(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.close(); });

  /* ── videos in slots: right crop for the screen; they play only in view ── */
  function pickSource(v) {
    if (v.src) return;
    var tall = matchMedia('(max-aspect-ratio: 1/1)').matches;
    v.src = (tall ? v.dataset.tall : v.dataset.wide) || v.dataset.tall || v.dataset.wide;
  }
  function play(v) {
    pickSource(v);
    var playing = v.play();
    if (playing) playing.catch(function () {}); /* low-power mode: the still stays */
  }
  function startVideos() {
    /* no autoplay on Save-Data or reduced motion: the still stays, the button plays it */
    var auto = !(navigator.connection && navigator.connection.saveData) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (!entry.isIntersecting) v.pause();
        else if (v.dataset.stopped ? v.dataset.stopped === 'no' : auto) play(v);
      });
    });
    document.querySelectorAll('.slot-video').forEach(function (v) {
      v.addEventListener('playing', function () { v.classList.add('on'); });
      seen.observe(v);
    });
  }

  /* ── hero video controls ── */
  var film = $('#hero-video');
  var playBtn = $('#hero-play');
  var soundBtn = $('#hero-sound');
  function label() {
    playBtn.textContent = film.paused ? 'Reproducir' : 'Pausar';
    soundBtn.textContent = film.muted ? 'Activar sonido' : 'Quitar sonido';
  }
  ['play', 'pause', 'volumechange'].forEach(function (name) { film.addEventListener(name, label); });
  playBtn.addEventListener('click', function () {
    film.dataset.stopped = film.paused ? 'no' : 'yes'; /* the visitor's choice wins over autoplay */
    if (film.paused) play(film); else film.pause();
  });
  soundBtn.addEventListener('click', function () {
    film.muted = !film.muted;
    if (!film.muted && film.paused) { film.dataset.stopped = 'no'; play(film); }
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
      startVideos();
    });
  } else {
    startVideos();
  }

  /* ── partner form: not connected yet, and it says so ── */
  $('#apply').addEventListener('submit', function (e) {
    e.preventDefault();
    this.querySelector('.form-note').textContent =
      'Vista previa: el formulario todavía no envía nada. Escríbenos a management@veranodesert.com.';
  });
})();
