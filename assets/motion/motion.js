/* VERANO DESERT® — scroll scenes (GSAP ScrollTrigger). One function per chapter.
   GSAP only animates; the layout is in motion.css. */
(function () {
  'use strict';

  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;
  var base = document.currentScript.src.replace(/motion\.js.*$/, '');

  load('vendor/gsap.min.js', function () {
    load('vendor/ScrollTrigger.min.js', start);
  });

  function load(file, done) {
    var s = document.createElement('script');
    s.src = base + file;
    s.onload = done;
    s.onerror = function () { root.classList.remove('motion'); }; /* static page */
    document.head.appendChild(s);
  }

  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function start() {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    var mm = gsap.matchMedia();
    mm.add({
      ok: '(prefers-reduced-motion: no-preference)',
      pin: '(min-height: 560px)',
      wide: '(min-width: 901px)',
      upright: '(max-aspect-ratio: 1/1)'
    }, function (ctx) {
      var c = ctx.conditions;
      root.classList.toggle('motion', c.ok);
      if (!c.ok) return;
      if (c.pin) { hero(c); philosophy(c); objects(c); future(); }
      legacy(c);
      partners();
    });
  }

  /* timeline tied to the scroll position */
  function scrub(trigger, from, to) {
    return gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: trigger, start: from, end: to, scrub: 0.5, invalidateOnRefresh: true }
    });
  }

  /* 01: the logo leaves and the video plays alone, closer and closer,
         until the next chapter covers it */
  function hero(c) {
    if (c.upright) { heroUpright(); return; }
    scrub('#home', 'top top', 'bottom bottom')
      .fromTo('.hero-media', { scale: 1 }, { scale: 1.3, duration: 1.7 }, 0)
      .fromTo('.hero-brand', { yPercent: 0, scale: 1 }, { yPercent: -70, scale: 1.15, duration: 0.45 }, 0)
      .fromTo('.hero-brand', { opacity: 1 }, { opacity: 0, duration: 0.25 }, 0.2)
      .fromTo('.hero-shade', { opacity: 1 }, { opacity: 0, duration: 0.3 }, 0.2)
      .fromTo('.hero .veil', { opacity: 0 }, { opacity: 0.75, duration: 0.9 }, 0.8);
  }

  /* 01 on phones: the horizontal video travels to the middle of the screen and
         stays there, playing, until the first scene of chapter 02 opens over it */
  function heroUpright() {
    var film = document.querySelector('.hero-media');
    scrub('#home', 'top top', function () { return '+=' + window.innerHeight * 1.3; })
      .fromTo('.hero-controls', { opacity: 1 }, { opacity: 0, duration: 0.15 }, 0)
      .set('.hero-controls', { pointerEvents: 'none' }, 0.12) /* hidden buttons must not take taps */
      .fromTo('.hero-brand', { y: 0, scale: 1 }, { y: function () { return window.innerHeight * 0.3; }, scale: 1.3, duration: 0.6 }, 0)
      .fromTo('.hero-brand', { opacity: 1 }, { opacity: 0, duration: 0.35 }, 0.15)
      .fromTo(film, { y: 0 }, {
        y: function () { return (window.innerHeight - film.offsetHeight) / 2 - film.offsetTop; }, duration: 0.7, ease: 'power1.inOut'
      }, 0.1)
      .fromTo(film, { scale: 1 }, { scale: 0.86, duration: 0.4 }, 0.1)
      .to(film, { scale: 1, duration: 0.5 }, 0.6)
      .to({}, { duration: 0.2 }, 1.1);
  }

  /* 02: the title parts, then each scene opens from a small frame */
  function philosophy(c) {
    var line = all('.ph-title span');
    var scenes = all('.ph-scene');
    /* the frame is an inset driven by --t (top and bottom), --s (sides) and --r */
    var shut = { '--t': 50, '--s': 50, '--r': 14 };
    var small = { '--t': c.wide ? 30 : 36, '--s': c.wide ? 38 : 24, '--r': 14, duration: 0.35 };
    if (c.upright) {
      /* on phones each scene opens exactly over the horizontal video, then grows */
      shut = { '--t': 50, '--s': 0, '--r': 0 };
      small = { '--t': function () { return 50 - 50 * (window.innerWidth * 0.5625) / window.innerHeight; }, '--s': 0, '--r': 0, duration: 0.35 };
    }

    /* the chapter arrives: the two halves come together */
    scrub('#philosophy', 'top bottom', 'top top')
      .fromTo(line[0], { xPercent: c.upright ? -115 : -45 }, { xPercent: 0 }, 0)
      .fromTo(line[1], { xPercent: 45 }, { xPercent: 0 }, 0);
    if (c.upright) {
      /* the first line slides in at its own height, so it never crosses the video */
      gsap.fromTo(line[0], { y: function () { return -window.innerHeight; } }, {
        y: 0, ease: 'none',
        scrollTrigger: { trigger: '#philosophy', start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true }
      });
    }

    /* 0–5 pinned · the last screen of the section is covered by chapter 03 */
    var tl = scrub('#philosophy', 'top top', 'bottom bottom');
    tl.to(line[0], { yPercent: -140, scale: 1.25, transformOrigin: '0% 50%', duration: 0.9 }, 0.35)
      .to(line[1], { yPercent: 140, scale: 1.25, transformOrigin: '100% 50%', duration: 0.9 }, 0.35)
      .to(line, { opacity: 0, duration: 0.25 }, 1.05);
    scenes.forEach(function (scene, i) {
      var at = 0.25 + i * 1.2; /* a moment for the title first */
      var word = scene.querySelector('h3');
      var copy = scene.querySelector('p');
      tl.fromTo(scene, shut, small, at)
        .to(scene, { '--t': 0, '--s': 0, '--r': 0, duration: 0.5, ease: 'power1.in' }, at + 0.35)
        .fromTo(scene.querySelector('.slot'), { scale: 1.5 }, { scale: 1, duration: 1.15 }, at)
        .fromTo(word, { xPercent: i % 2 ? 60 : -60, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.3, ease: 'power1.out' }, at + 0.65)
        .fromTo(copy, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18 }, at + 0.8);
    });
    tl.to({}, { duration: 1.2 }, 5); /* covered by the next chapter */
    tl.to(scenes[3].querySelector('.slot'), { scale: 1.25, duration: 1.2 }, 5);
  }

  /* 03: phones swipe natively; large screens travel sideways */
  function legacy(c) {
    var line = all('.lg-title span');
    scrub('#legacy', 'top 85%', 'top 15%')
      .fromTo(line[0], { xPercent: -30 }, { xPercent: 0 }, 0)
      .fromTo(line[1], { xPercent: 30 }, { xPercent: 0 }, 0);

    if (c.wide && c.pin) {
      scrub('#legacy', 'top top', 'bottom bottom')
        .fromTo('.lg-track', { x: 0 }, {
          x: function () { return Math.min(0, window.innerWidth - document.querySelector('.lg-track').offsetWidth); },
          duration: 1
        }, 0);
      return;
    }
    scrub('.lg-window', 'top 100%', 'top 35%')
      .fromTo('.lg-track', { x: '45vw' }, { x: 0, duration: 1 }, 0)
      .fromTo('.lg-card .slot', { scale: 0.82 }, { scale: 1, duration: 1 }, 0);
  }

  /* 04: only movement here, so nothing is hidden from a keyboard user */
  function partners() {
    var line = all('.pt-title span');
    scrub('.pt-title', 'top 100%', 'top 35%')
      .fromTo(line[0], { xPercent: 25 }, { xPercent: 0 }, 0)
      .fromTo(line[1], { xPercent: -25 }, { xPercent: 0 }, 0);
    all('.pt-metrics > div').forEach(function (cell, i) {
      scrub(cell, 'top 100%', 'top 72%').fromTo(cell, { y: 40 + (i % 4) * 30 }, { y: 0 });
    });
  }

  /* 05: the camera goes to the finish, the patch and the logo, then back */
  function objects(c) {
    var line = all('.ob-title span');
    var beats = all('.ob-beats li');
    var cap = '.ob-cap';
    var zoom = c.wide ? 2 : 2.4;
    gsap.set(beats.concat('.ob-buy'), { opacity: 0 });

    scrub('#objects', 'top bottom', 'top top')
      /* the drawing arrives, its box is moved below: two scrubs never share an element */
      .fromTo('.ob-cap svg', { scale: 0.55, rotation: -10, yPercent: 40 }, { scale: 1, rotation: 0, yPercent: 0 });

    var tl = scrub('#objects', 'top top', 'bottom bottom');
    tl.to(line[0], { xPercent: -60, opacity: 0, duration: 0.6 }, 0.1)
      .to(line[1], { xPercent: 60, opacity: 0, duration: 0.6 }, 0.1)
      .to(cap, { scale: zoom, xPercent: zoom * (c.wide ? 25 : 17), yPercent: zoom * 18, rotation: 5, duration: 0.8 }, 0.2)
      .to(cap, { xPercent: 0, yPercent: -zoom * 5, rotation: -3, duration: 0.7 }, 1.35)
      .to(cap, { scale: zoom * 1.55, xPercent: 0, yPercent: -zoom * 7, rotation: 0, duration: 0.7 }, 2.35)
      .to(cap, { scale: 1, xPercent: 0, yPercent: -8, duration: 0.6 }, 3.35)
      .fromTo('.ob-buy', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.2 }, 3.7)
      .to({}, { duration: 0.3 }, 3.95);
    beats.forEach(function (beat, i) {
      tl.fromTo(beat, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.22 }, i + 0.75)
        .to(beat, { opacity: 0, y: -50, duration: 0.2 }, i + 1.35);
    });
  }

  /* 06: the sun rises behind the brand's zigzag */
  function future() {
    var line = all('.fu-title span');
    scrub('#future', 'top bottom', 'bottom bottom')
      .fromTo('.fu-sun', { yPercent: 95, scale: 0.7 }, { yPercent: 0, scale: 1, duration: 1 }, 0)
      .fromTo('.fu-dunes', { scale: 1.6, yPercent: 30, transformOrigin: '50% 100%' }, { scale: 1, yPercent: 0, duration: 1 }, 0)
      .fromTo(line[0], { xPercent: -35 }, { xPercent: 0, duration: 0.7 }, 0.1)
      .fromTo(line[1], { xPercent: 35 }, { xPercent: 0, duration: 0.7 }, 0.1);
  }
})();
