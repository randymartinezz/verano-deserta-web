/* VERANO DESERT® — gate, menu, media slots and the partner form. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (sel) { return document.querySelector(sel); };

  /* keyboard: bring the hero back when one of its buttons gets focus while covered */
  $('.hero-controls').addEventListener('focusin', function (e) {
    if (e.target.matches(':focus-visible') && window.scrollY > window.innerHeight * 0.6) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  });

  /* ── menu ── */
  var menu = $('#menu');
  $('#menu-open').addEventListener('click', function () { menu.showModal(); });
  $('#menu-close').addEventListener('click', function () { menu.close(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.close(); });

  /* ── videos in slots: right crop for the screen; they play only in view ── */
  var upright = matchMedia('(max-aspect-ratio: 1/1)');
  function pickSource(v) {
    var file = (upright.matches ? v.dataset.tall : v.dataset.wide) || v.dataset.tall || v.dataset.wide;
    if (v.getAttribute('src') !== file) v.src = file;
  }
  /* the phone was turned: change the crop and go on from the same moment */
  function turned() {
    document.querySelectorAll('.slot-video[src]').forEach(function (v) {
      var at = v.currentTime, running = !v.paused;
      pickSource(v);
      v.addEventListener('loadedmetadata', function () { v.currentTime = at; }, { once: true });
      if (running) play(v);
    });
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
        var v = entry.target.vdVideo;
        if (!entry.isIntersecting) v.pause();
        else if (v.dataset.stopped ? v.dataset.stopped === 'no' : auto) play(v);
      });
    });
    document.querySelectorAll('.slot-video').forEach(function (v) {
      v.addEventListener('playing', function () { v.classList.add('on'); });
      /* the pinned hero stays in view under the next chapter: watch its marker instead */
      var mark = v.id === 'hero-video' ? $('.hero-sight') : v;
      mark.vdVideo = v;
      seen.observe(mark);
    });
    upright.addEventListener('change', turned);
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
      site.focus({ preventScroll: true });
      startVideos();
    });
  } else {
    startVideos();
  }

  /* ── partner form: not connected yet, and it says so ── */
  $('#apply').addEventListener('submit', function (e) {
    e.preventDefault();
    var note = this.querySelector('.form-note');
    note.textContent = 'No se envió: este formulario todavía no está conectado. Escríbenos a management@veranodesert.com.';
    note.scrollIntoView({ block: 'center' });
  });
})();
