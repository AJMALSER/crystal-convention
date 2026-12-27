/* Crystal Convention Centre — motion, navigation, enquiry */
(function () {
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = !!window.gsap;
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------- hero title split ---------- */
  var TITLE = 'CRYSTAL CONVENTION CENTRE';
  var heroTitle = doc.getElementById('heroTitle');
  var brandLetters = doc.getElementById('brandLetters');
  var letters = [], words = TITLE.split(' ');

  words.forEach(function (w, wi) {
    var word = doc.createElement('span');
    word.className = 'word';
    for (var i = 0; i < w.length; i++) {
      var s = doc.createElement('span');
      s.className = 'ltr';
      s.textContent = w[i];
      word.appendChild(s);
      letters.push(s);
    }
    heroTitle.appendChild(word);
    if (wi < words.length - 1) heroTitle.appendChild(doc.createTextNode(' '));
  });

  /* top-bar lockup: same letters, same order, two rows */
  var brandSpans = [];
  ['CRYSTAL', 'CONVENTION CENTRE'].forEach(function (row, ri) {
    var r = doc.createElement('span');
    r.className = 'brand__row' + (ri ? ' brand__row--sub' : '');
    for (var i = 0; i < row.length; i++) {
      var s = doc.createElement('span');
      s.textContent = row[i];
      if (row[i] === ' ') s.style.width = '0.34em';
      r.appendChild(s);
      brandSpans.push(s);
    }
    brandLetters.appendChild(r);
  });

  /* ---------- intro ---------- */
  var intro = doc.getElementById('intro');
  var seen = false;
  try { seen = sessionStorage.getItem('crystal-intro') === '1'; } catch (e) {}

  function endIntro() {
    if (!intro || intro.classList.contains('done')) return;
    intro.classList.add('done');
    doc.body.classList.remove('is-loading');
    try { sessionStorage.setItem('crystal-intro', '1'); } catch (e) {}
    startHero();
  }

  if (!hasGSAP || reduce || seen) {
    if (intro) { intro.classList.add('done'); intro.style.display = 'none'; }
    doc.body.classList.remove('is-loading');
    startHero(true);
  } else {
    var word = doc.getElementById('introWord');
    var mark = intro.querySelectorAll('.intro__mark polygon, .intro__mark line');
    word.innerHTML = word.textContent.split('').map(function (c) {
      return '<span class="ltr">' + c + '</span>';
    }).join('');
    mark.forEach(function (el) {
      var len = el.getTotalLength ? el.getTotalLength() : 120;
      el.style.strokeDasharray = len;
      el.style.strokeDashoffset = len;
    });
    var tl = gsap.timeline({ onComplete: endIntro });
    tl.to(mark, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out', stagger: 0.06 }, 0)
      .to('#introWord .ltr', { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.035 }, 0.25)
      .to('.intro__line i', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0.7)
      .to('.intro__sub', { opacity: 1, duration: 0.5 }, 0.9)
      .to(intro, { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, 1.85);
    setTimeout(endIntro, 3600); /* safety */
    intro.addEventListener('click', function () { tl.progress(0.95); });
  }

  /* ---------- hero entrance ---------- */
  var heroStarted = false;
  function startHero(instant) {
    if (heroStarted) return;
    heroStarted = true;
    if (!hasGSAP || reduce) return;
    gsap.from(letters, {
      yPercent: 118, opacity: 0, duration: instant ? 0.01 : 1.15,
      ease: 'expo.out', stagger: instant ? 0 : 0.022
    });
    gsap.from('.hero__eyebrow span, .hero__lede, .hero__actions > *', {
      y: 22, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, delay: 0.25
    });
    gsap.from('.hero__media img', { scale: 1.18, duration: 1.8, ease: 'expo.out' });
    gsap.from('.hero__strip div', { y: 14, opacity: 0, duration: 0.7, stagger: 0.08, delay: 0.4 });
  }

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.4 });
    if (hasGSAP) {
      lenis.on('scroll', function () { if (window.ScrollTrigger) ScrollTrigger.update(); });
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
    }
  }
  function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -60, duration: 1.1 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var el = doc.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollToEl(el);
    if (id === '#enquire' && a.dataset.hall) {
      var sel = doc.getElementById('f-hall');
      if (sel) sel.value = a.dataset.hall;
    }
  });

  /* ---------- scroll behaviour ---------- */
  var topbar = doc.getElementById('topbar');
  var brand = doc.getElementById('brand');
  var railProgress = doc.getElementById('railProgress');
  var railNum = doc.getElementById('railNum');

  if (hasGSAP && window.ScrollTrigger) {
    /* letters travel into the top bar */
    var morph = null;
    function buildMorph() {
      if (morph) { morph.scrollTrigger && morph.scrollTrigger.kill(); morph.kill(); }
      gsap.set(letters, { clearProps: 'transform,opacity' });
      brand.classList.remove('show');
      heroTitle.style.opacity = '';
      var targets = letters.map(function (l, i) {
        var b = brandSpans[i];
        var a = l.getBoundingClientRect(), c = b.getBoundingClientRect();
        return {
          x: (c.left + c.width / 2) - (a.left + a.width / 2),
          y: (c.top + c.height / 2) - (a.top + a.height / 2),
          scale: Math.max(0.05, c.height / a.height)
        };
      });
      morph = gsap.timeline({
        scrollTrigger: {
          trigger: '.hero', start: 'top top', end: '+=75%', scrub: 0.6,
          invalidateOnRefresh: false,
          onUpdate: function (self) {
            var p = self.progress;
            brand.classList.toggle('show', p > 0.94);
            heroTitle.style.opacity = p > 0.97 ? 0 : '';
          }
        }
      });
      letters.forEach(function (l, i) {
        morph.to(l, {
          x: targets[i].x, y: targets[i].y, scale: targets[i].scale,
          duration: 1, ease: 'none'
        }, i * 0.02);
      });
    }
    buildMorph();
    ScrollTrigger.addEventListener('refreshInit', function () { if (morph) morph.progress(0); });

    /* parallax */
    gsap.utils.toArray('[data-parallax] img').forEach(function (img) {
      gsap.to(img, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    /* band marquee */
    var track = doc.getElementById('bandTrack');
    if (track) {
      track.innerHTML += track.innerHTML;
      gsap.to(track, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });
    }

    /* horizontal experience */
    var expTrack = doc.getElementById('expTrack');
    if (expTrack) {
      ScrollTrigger.matchMedia({
        '(min-width: 1025px)': function () {
          var dist = function () { return expTrack.scrollWidth - window.innerWidth + 80; };
          gsap.to(expTrack, {
            x: function () { return -dist(); }, ease: 'none',
            scrollTrigger: { trigger: '#day', start: 'top top', end: function () { return '+=' + dist(); }, scrub: 0.4, pin: true, anticipatePin: 1, invalidateOnRefresh: true }
          });
        }
      });
      if (window.innerWidth <= 1024) {
        expTrack.style.overflowX = 'auto';
        expTrack.style.scrollSnapType = 'x mandatory';
        expTrack.style.webkitOverflowScrolling = 'touch';
        Array.prototype.forEach.call(expTrack.children, function (c) { c.style.scrollSnapAlign = 'start'; });
      }
    }

    /* rail progress */
    if (railProgress) {
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: function (self) { railProgress.style.height = (self.progress * 100) + '%'; }
      });
    }

    /* reveals */
    gsap.utils.toArray('.reveal').forEach(function (el) {
      gsap.to(el, {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }

  /* topbar state + section counter (works without gsap) */
  function onScroll() {
    var y = window.scrollY || doc.documentElement.scrollTop;
    if (topbar) topbar.classList.toggle('solid', y > 40);
    var secs = doc.querySelectorAll('main section[id]');
    var cur = '01';
    secs.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.2) {
        cur = ('0' + (i + 1)).slice(-2);
      }
    });
    if (railNum && railNum.textContent !== cur) railNum.textContent = cur;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- gallery lightbox ---------- */
  var lb = doc.getElementById('lightbox');
  var lbImg = doc.getElementById('lbImg');
  var lbCap = doc.getElementById('lbCap');
  doc.getElementById('gal').addEventListener('click', function (e) {
    var fig = e.target.closest('.gitem');
    if (!fig) return;
    var img = fig.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    doc.body.style.overflow = 'hidden';
  });
  function closeLb() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    doc.body.style.overflow = '';
  }
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.id === 'lbClose') closeLb(); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  /* ---------- enquiry form ---------- */
  var VENUE_WA = '919995883391';
  var form = doc.getElementById('enquiryForm');
  var status = doc.getElementById('formStatus');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var name = (d.get('name') || '').toString().trim();
    var phone = (d.get('phone') || '').toString().replace(/[^\d]/g, '');
    if (name.length < 2) { status.textContent = 'Please add your name.'; doc.getElementById('f-name').focus(); return; }
    if (phone.length < 10) { status.textContent = 'Please add a 10-digit phone number.'; doc.getElementById('f-phone').focus(); return; }
    var lines = [
      'Enquiry — Crystal Convention Centre',
      'Name: ' + name,
      'Phone: ' + phone,
      'Hall: ' + d.get('hall'),
      'Occasion: ' + d.get('event')
    ];
    if (d.get('date')) lines.push('Date: ' + d.get('date'));
    if (d.get('guests')) lines.push('Guests: ' + d.get('guests'));
    if ((d.get('message') || '').toString().trim()) lines.push('Note: ' + d.get('message').toString().trim());
    var url = 'https://wa.me/' + VENUE_WA + '?text=' + encodeURIComponent(lines.join('\n'));
    status.textContent = 'Opening WhatsApp with your enquiry…';
    window.open(url, '_blank', 'noopener');
    setTimeout(function () {
      status.innerHTML = 'If WhatsApp did not open, <a href="' + url + '" target="_blank" rel="noopener" style="border-bottom:1px solid rgba(243,239,231,.5)">tap here</a>, or write to the venue by email.';
    }, 1800);
  });

  if (hasGSAP && window.ScrollTrigger) window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
