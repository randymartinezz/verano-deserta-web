/* VERANO DESERT® — cinematic scroll sequences (GSAP ScrollTrigger).
   Each scene is one function. GSAP only animates; pinning is CSS sticky
   (motion.css), so scrolling always stays native. */
(function () {
  'use strict';

  var root = document.documentElement;
  var REDUCED = '(prefers-reduced-motion: reduce)';
  var base = document.currentScript.src.replace(/motion\.js.*$/, '');

  if (window.matchMedia(REDUCED).matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  if (!window.CSS || !CSS.supports('overflow', 'clip') || !CSS.supports('translate', '0 1px')) return;

  load('vendor/gsap.min.js', function () {
    load('vendor/ScrollTrigger.min.js', start);
  });

  function load(file, done) {
    var s = document.createElement('script');
    s.src = base + file;
    s.onload = done;
    document.head.appendChild(s);
  }

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function start() {
    /* too late to change the layout without a jump */
    if (window.scrollY > 0 && $('#main').classList.contains('visible')) return;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    buildFrames();
    splitWords($('.concept-text'));
    [$('.arc-header-title'), $('.sound-title'), $('.final-cta-heading')].forEach(splitWords);
    $$('#home-hero > :not(.hero-bg):not(.hero-veil), .gr-card, .arc-card').forEach(function (el) {
      el.classList.add('m-v');
    });
    $$('.arc-card').forEach(function (card, i) { card.style.setProperty('--i', i); });
    keepFocusVisible();

    var mm = gsap.matchMedia();
    mm.add({
      ok: '(prefers-reduced-motion: no-preference)',
      pin: '(min-height: 560px)',
      phone: '(max-width: 600px)',
      wide: '(min-width: 901px)'
    }, function (ctx) {
      var c = ctx.conditions;
      if (!c.ok) return;
      root.classList.add('motion');

      if (c.pin) {
        measureHero();
        window.addEventListener('resize', measureHero);
        hero();
        if ($('.cx-copy').offsetHeight > window.innerHeight * 0.96) root.classList.add('flow');
        else experience(c);
      }
      gallery();
      editions(c);
      sound();
      nextChapter(c);

      return function () {
        window.removeEventListener('resize', measureHero);
        root.classList.remove('motion', 'flow');
        $('#events').classList.remove('stack');
      };
    });

    keepPlace();
  }

  /* timeline tied to the scroll position */
  function scrub(trigger, from, to) {
    return gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: trigger, start: from, end: to, scrub: 0.5 }
    });
  }

  /* 1 — HERO: the camera moves in while each layer leaves at its own speed */
  function hero() {
    var h = function (n) { return function () { return n * window.innerHeight + 'px'; }; };
    gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: {
        trigger: '#gallery-recap', start: 'top bottom', end: 'top top',
        scrub: 0.5, invalidateOnRefresh: true
      }
    })
      .fromTo('.hero-bg', { scale: 1 }, { scale: 1.28 }, 0)
      .fromTo('.hero-quien-logo-wrap', { '--my': '0px', '--ms': 1 }, { '--my': h(-0.08), '--ms': 1.2 }, 0)
      .fromTo('.hero-dresscode', { '--my': '0px' }, { '--my': h(-0.13) }, 0)
      .fromTo('#home-hero .hero-divider', { '--my': '0px' }, { '--my': h(-0.18) }, 0)
      .fromTo('.hero-event-block', { '--my': '0px' }, { '--my': h(-0.24) }, 0)
      .fromTo('#home-hero .btn', { '--my': '0px' }, { '--my': h(-0.3) }, 0)
      .fromTo('.hero-urgency', { '--my': '0px' }, { '--my': h(-0.36) }, 0)
      .fromTo('.hero-veil', { opacity: 0 }, { opacity: 0.8 }, 0);
  }

  /* 2 — LAST EXPERIENCE: the photo card tilts up from the floor */
  function gallery() {
    scrub('.gr-header', 'top 95%', 'top 45%')
      .fromTo('.gr-venue-logo', { scale: 1.5, y: 10 }, { scale: 1, y: 0 }, 0)
      .fromTo('.gr-label', { opacity: 0.1 }, { opacity: 1 }, 0)
      .fromTo('.gr-sub', { opacity: 0.1, y: 50 }, { opacity: 1, y: 0 }, 0);

    scrub('.gr-card', 'top 100%', 'top 30%')
      .fromTo('.gr-card',
        { '--mr': '38deg', '--ms': 0.8, '--my': '80px' },
        { '--mr': '0deg', '--ms': 1, '--my': '0px' });
  }

  /* 3 — THE EXPERIENCE: floating photos part, one fills the screen,
         then the text lights up word by word */
  function experience(c) {
    var words = $$('.concept-text .m-w');
    gsap.set(words, { opacity: 0 });
    gsap.set('.concept-label, .concept-trust, .concept-detail', { opacity: 0 });
    var tl = scrub('#concept', 'top bottom', 'bottom bottom');

    /* 0–1: the stage scrolls into place · 1–3.4: pinned */
    tl.fromTo('.cx-main', { scale: c.wide ? 0.3 : 0.42, rotationX: 24, yPercent: 14 },
        { scale: c.wide ? 0.36 : 0.5, rotationX: 0, yPercent: 0, duration: 1 }, 0)
      .fromTo('.cx-main img', { scale: 1.35 }, { scale: 1, duration: 2 }, 0)
      .to('.cx-main', { scale: 1, borderRadius: 0, duration: 0.95, ease: 'power1.inOut' }, 1.05)

      .fromTo('.cx-a', { yPercent: 70, rotation: -7 }, { yPercent: 0, rotation: -3, duration: 1 }, 0)
      .fromTo('.cx-b', { yPercent: 190, rotation: 8 }, { yPercent: 0, rotation: 3, duration: 1 }, 0)
      .fromTo('.cx-c', { yPercent: 130, rotation: 6 }, { yPercent: 0, rotation: 2, duration: 1 }, 0)
      .fromTo('.cx-d', { yPercent: 40, rotation: -5 }, { yPercent: 0, rotation: -2, duration: 1 }, 0)

      .to('.cx-a', { xPercent: -170, yPercent: -40, rotation: -14, duration: 0.8, ease: 'power1.in' }, 1.05)
      .to('.cx-b', { xPercent: 190, yPercent: -70, rotation: 16, duration: 0.7, ease: 'power1.in' }, 1.05)
      .to('.cx-c', { xPercent: -190, yPercent: 60, rotation: 12, duration: 0.7, ease: 'power1.in' }, 1.05)
      .to('.cx-d', { xPercent: 170, yPercent: 50, rotation: -10, duration: 0.8, ease: 'power1.in' }, 1.05)

      .to('.cx-shade', { opacity: 1, duration: 0.35 }, 1.85)
      .fromTo('.concept-label', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.2 }, 1.95)
      .to(words, { opacity: 0.16, duration: 0.15 }, 1.95)
      .to(words, { opacity: 1, duration: 0.12, stagger: 0.8 / words.length }, 2.12)
      .fromTo('.concept-trust, .concept-detail', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.2, stagger: 0.08 }, 2.9)
      .to({}, { duration: 0.22 }, 3.18);
  }

  /* 4 — PAST EXPERIENCES: cards stack on phones, columns drift on larger screens */
  function editions(c) {
    var section = $('#events');
    var cards = $$('.arc-card');

    scrub(section, 'top 90%', 'top 30%')
      .fromTo(section, { backgroundColor: '#000000' }, { backgroundColor: '#1b120b' }, 0)
      .fromTo('.arc-header-title .m-w',
        { yPercent: 70, opacity: 0 },
        { yPercent: 0, opacity: 1, stagger: 0.25 }, 0);
    gsap.fromTo(section, { backgroundColor: '#1b120b' }, {
      backgroundColor: '#000000', ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '#sound', start: 'top 100%', end: 'top 40%', scrub: 0.5 }
    });

    if (c.phone && c.pin) {
      section.classList.add('stack');
      var fits = cards.every(function (card) {
        return parseFloat(getComputedStyle(card).top) + card.offsetHeight <= window.innerHeight;
      });
      if (!fits) section.classList.remove('stack');
    }

    if (section.classList.contains('stack')) {
      cards.forEach(function (card, i) {
        scrub(card, 'top 100%', 'top 25%')
          .fromTo(card.querySelector('.arc-card-img'), { scale: 0.72 }, { scale: 1 });
        if (i === cards.length - 1) return;
        var top = parseFloat(getComputedStyle(card).top);
        /* the next card's slot drives how far this one recedes */
        gsap.fromTo(card, { '--ms': 1, '--dim': 0 }, {
          '--ms': 0.9, '--dim': 0.62, ease: 'none',
          scrollTrigger: {
            trigger: section.querySelector('.arc-track'),
            start: function (self) { return naturalTop(cards[i + 1]) - window.innerHeight * 0.75; },
            end: function () { return naturalTop(cards[i + 1]) - top; },
            scrub: 0.4
          }
        });
      });
      return;
    }

    cards.forEach(function (card, i) {
      var right = i % 2 === 1;
      gsap.fromTo(card,
        { '--my': right ? '150px' : '60px', '--ms': 0.88, '--mr': '14deg' },
        {
          '--my': '0px', '--ms': 1, '--mr': '0deg', ease: 'none',
          scrollTrigger: {
            trigger: card.parentNode,
            start: function () { return naturalTop(card) - window.innerHeight; },
            end: function () { return naturalTop(card) - window.innerHeight * (right ? 0.22 : 0.4); },
            scrub: 0.5
          }
        });
    });
  }

  /* 5 — SOUND */
  function sound() {
    scrub('#sound', 'top 85%', 'top 25%')
      .fromTo('.sound-title .m-w',
        { yPercent: 70, opacity: 0 },
        { yPercent: 0, opacity: 1, stagger: 0.2 }, 0)
      .fromTo('.sound-label, .sound-sub', { opacity: 0.1 }, { opacity: 1 }, 0.2)
      .fromTo('.sound-embed-wrap', { scale: 0.86, y: 90 }, { scale: 1, y: 0, duration: 0.8 }, 0);
  }

  /* 6 — THE NEXT CHAPTER: the portrait opens from a small frame to the full screen */
  function nextChapter(c) {
    scrub('#final-cta', 'top 90%', 'top 5%')
      .fromTo('.fc-bg',
        { clipPath: c.wide ? 'inset(24% 36% 24% 36% round 28px)' : 'inset(22% 24% 22% 24% round 24px)', scale: 1.25 },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, duration: 1 }, 0)
      .fromTo('.final-cta-heading .m-w',
        { yPercent: 80, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.4, stagger: 0.12 }, 0.35)
      .fromTo('.final-cta-label, .final-cta-sub', { opacity: 0.1 }, { opacity: 1, duration: 0.4 }, 0.4)
      /* the button only moves: it is never hidden */
      .fromTo('#final-cta .btn', { y: 50 }, { y: 0, duration: 0.5 }, 0.4);
  }

  /* ── helpers ── */

  /* document position of a card's grid slot, whatever sticky is doing */
  function naturalTop(card) {
    var cards = $$('.arc-card');
    var track = card.parentNode;
    var style = getComputedStyle(track);
    var cols = style.gridTemplateColumns.split(' ').length;
    var gap = parseFloat(style.rowGap) || 0;
    var y = track.getBoundingClientRect().top + window.scrollY + parseFloat(style.paddingTop);
    for (var i = 0; i + cols <= cards.indexOf(card); i += cols) {
      y += Math.max.apply(null, cards.slice(i, i + cols).map(function (el) { return el.offsetHeight; })) + gap;
    }
    return y;
  }

  /* a hero taller than the screen scrolls to its end before it stays in place */
  function measureHero() {
    var el = $('#home-hero');
    el.style.setProperty('--hero-top', Math.min(0, window.innerHeight - el.offsetHeight) + 'px');
  }

  /* The page gets longer after it loads, so the browser would restore the wrong
     position on back, reload and #links. Save and restore it here instead. */
  function keepPlace() {
    /* one saved position per history entry; #links create new entries */
    function key() {
      var state = history.state || {};
      if (!state.vdEntry) {
        state = Object.assign({}, state, { vdEntry: Date.now().toString(36) });
        history.replaceState(state, '');
      }
      return 'vd-scroll-' + state.vdEntry;
    }
    window.addEventListener('hashchange', key);

    var nav = performance.getEntriesByType('navigation')[0];
    var returning = nav && (nav.type === 'reload' || nav.type === 'back_forward');
    var saved = null;
    try { saved = sessionStorage.getItem(key()); } catch (e) {}

    function restore() {
      ScrollTrigger.refresh();
      if ($('#main').classList.contains('visible')) return; /* the visitor is already browsing */
      var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (returning && saved !== null) window.scrollTo({ top: +saved, behavior: 'instant' });
      else if (target) target.scrollIntoView({ behavior: 'instant' });
    }

    function finish() {
      restore();
      history.scrollRestoration = 'auto';
    }

    restore();
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', function () { setTimeout(finish, 0); });

    window.addEventListener('pagehide', function () {
      if (!root.classList.contains('motion')) return;
      history.scrollRestoration = 'manual';
      try { sessionStorage.setItem(key(), Math.round(window.scrollY)); } catch (e) {}
    });
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) history.scrollRestoration = 'auto';
    });
  }

  /* the frames reuse the event photos the gallery has already loaded */
  function buildFrames() {
    var box = $('.cx-frames');
    var photos = $$('#gr-strip img').map(function (img) { return img.src; });
    ['main', 'a', 'b', 'c', 'd'].forEach(function (name, i) {
      var frame = document.createElement('div');
      frame.className = 'cx-frame cx-' + name;
      if (photos[i + 1]) {
        var img = document.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        img.onerror = function () { img.remove(); };
        img.src = photos[i + 1];
        frame.appendChild(img);
      }
      box.appendChild(frame);
    });
    var shade = document.createElement('div');
    shade.className = 'cx-shade';
    box.appendChild(shade);
  }

  /* wrap words in spans; spaces and <br> stay as they are, so the text reads the same */
  function splitWords(el) {
    if (!el) return;
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) return;
      var out = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { out.appendChild(document.createTextNode(' ')); return; }
        var span = document.createElement('span');
        span.className = 'm-w';
        span.textContent = part;
        out.appendChild(span);
      });
      el.replaceChild(out, node);
    });
  }

  /* keyboard users: bring a covered panel back when something inside it gets focus */
  function keepFocusVisible() {
    var hero = $('#home-hero');
    hero.addEventListener('focusin', function (e) {
      /* a hero that is not pinned scrolls into view by itself */
      if (!e.target.matches(':focus-visible') || getComputedStyle(hero).position !== 'sticky') return;
      var bottom = e.target.offsetTop + e.target.offsetHeight + 24;
      window.scrollTo({ top: Math.max(0, bottom - window.innerHeight), behavior: 'instant' });
    });
    $$('.arc-card').forEach(function (card) {
      card.addEventListener('focusin', function (e) {
        if (!$('#events').classList.contains('stack')) return;
        if (!e.target.matches(':focus-visible')) return;
        window.scrollTo({ top: naturalTop(card) - parseFloat(getComputedStyle(card).top), behavior: 'instant' });
      });
    });
  }
})();
