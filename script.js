/* =========================================================
   YOGITA CLINIC — script.js
   Vanilla JS only. No frameworks, no dependencies.
========================================================= */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Preloader ---------------- */
  window.addEventListener('load', function () {
    var preloader = document.getElementById('preloader');
    if (!preloader) return;
    setTimeout(function () {
      preloader.classList.add('is-hidden');
    }, 350);
  });

  /* ---------------- Sticky header ---------------- */
  var header = document.getElementById('siteHeader');
  var lastScrollY = 0;
  function onScrollHeader() {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
    lastScrollY = window.scrollY;
  }
  document.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------------- Mobile nav toggle ---------------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('is-open');
        navToggle.classList.remove('is-active');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- Scroll reveal (IntersectionObserver) ---------------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------- Animated counters ---------------- */
  var counters = document.querySelectorAll('[data-counter]');
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    var duration = 1600;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.floor(eased * target);
      el.textContent = value.toLocaleString('en-IN');
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('en-IN');
      }
    }
    window.requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(function (el) {
      el.textContent = (el.getAttribute('data-target') || '0');
    });
  }

  /* ---------------- CTA banner parallax ---------------- */
  var ctaBg = document.querySelector('.cta-banner__bg');
  if (ctaBg && !reducedMotion) {
    document.addEventListener('scroll', function () {
      var rect = ctaBg.parentElement.getBoundingClientRect();
      var speed = 0.15;
      var offset = rect.top * speed;
      ctaBg.style.transform = 'translateY(' + offset + 'px) scale(1.15)';
    }, { passive: true });
  }

  /* ---------------- Testimonial slider ---------------- */
  var track = document.getElementById('testimonialTrack');
  var prevBtn = document.getElementById('testimonialPrev');
  var nextBtn = document.getElementById('testimonialNext');
  var dotsWrap = document.getElementById('testimonialDots');

  if (track && prevBtn && nextBtn && dotsWrap) {
    var cards = Array.prototype.slice.call(track.children);
    var currentIndex = 0;

    function getVisibleCount() {
      var w = window.innerWidth;
      if (w <= 620) return 1;
      if (w <= 1080) return 2;
      return 3;
    }

    function getMaxIndex() {
      return Math.max(0, cards.length - getVisibleCount());
    }

    function buildDots() {
      dotsWrap.innerHTML = '';
      var maxIndex = getMaxIndex();
      for (var i = 0; i <= maxIndex; i++) {
        var dot = document.createElement('button');
        dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
        if (i === currentIndex) dot.classList.add('is-active');
        (function (idx) {
          dot.addEventListener('click', function () { goTo(idx); });
        })(i);
        dotsWrap.appendChild(dot);
      }
    }

    function updateDots() {
      Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
        dot.classList.toggle('is-active', i === currentIndex);
      });
    }

    function goTo(index) {
      var maxIndex = getMaxIndex();
      currentIndex = Math.min(Math.max(index, 0), maxIndex);
      var cardWidth = cards[0].getBoundingClientRect().width;
      var gap = parseFloat(getComputedStyle(track).gap) || 0;
      track.scrollTo({ left: currentIndex * (cardWidth + gap), behavior: reducedMotion ? 'auto' : 'smooth' });
      updateDots();
    }

    prevBtn.addEventListener('click', function () { goTo(currentIndex - 1); });
    nextBtn.addEventListener('click', function () { goTo(currentIndex + 1); });

    buildDots();

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        buildDots();
        goTo(0);
      }, 200);
    });

    /* Auto-advance, pauses on hover/focus */
    var autoplayId;
    function startAutoplay() {
      stopAutoplay();
      autoplayId = setInterval(function () {
        var maxIndex = getMaxIndex();
        goTo(currentIndex >= maxIndex ? 0 : currentIndex + 1);
      }, 5500);
    }
    function stopAutoplay() { if (autoplayId) clearInterval(autoplayId); }

    if (!reducedMotion) {
      startAutoplay();
      track.addEventListener('mouseenter', stopAutoplay);
      track.addEventListener('mouseleave', startAutoplay);
      track.addEventListener('focusin', stopAutoplay);
      track.addEventListener('focusout', startAutoplay);
    }

    /* Sync dots on manual swipe/scroll */
    var scrollTimer;
    track.addEventListener('scroll', function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        var cardWidth = cards[0].getBoundingClientRect().width;
        var gap = parseFloat(getComputedStyle(track).gap) || 0;
        currentIndex = Math.round(track.scrollLeft / (cardWidth + gap));
        updateDots();
      }, 120);
    }, { passive: true });
  }

  /* ---------------- Gallery lightbox ---------------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery__item'));
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var currentGalleryIndex = 0;
  var lastFocusedElement = null;

  function openLightbox(index) {
    currentGalleryIndex = index;
    var item = galleryItems[index];
    lightboxImg.src = item.getAttribute('data-full');
    lightboxImg.alt = item.querySelector('img').alt;
    lightboxCaption.textContent = item.getAttribute('data-caption') || '';
    lastFocusedElement = document.activeElement;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  function showGalleryStep(delta) {
    currentGalleryIndex = (currentGalleryIndex + delta + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentGalleryIndex];
    lightboxImg.src = item.getAttribute('data-full');
    lightboxImg.alt = item.querySelector('img').alt;
    lightboxCaption.textContent = item.getAttribute('data-caption') || '';
  }

  galleryItems.forEach(function (item, index) {
    item.addEventListener('click', function () { openLightbox(index); });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', function () { showGalleryStep(-1); });
  if (lightboxNext) lightboxNext.addEventListener('click', function () { showGalleryStep(1); });

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showGalleryStep(1);
      if (e.key === 'ArrowLeft') showGalleryStep(-1);
    });
  }

  /* ---------------- Back to top ---------------- */
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    document.addEventListener('scroll', function () {
      backToTop.classList.toggle('is-visible', window.scrollY > 600);
    }, { passive: true });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------------- Appointment form validation ---------------- */
  var form = document.getElementById('appointmentForm');
  var formSuccess = document.getElementById('formSuccess');

  function setFieldError(field, message) {
    var wrapper = field.closest('.form-field');
    var errorEl = form.querySelector('[data-error-for="' + field.id + '"]');
    if (message) {
      wrapper.classList.add('has-error');
      if (errorEl) errorEl.textContent = message;
    } else {
      wrapper.classList.remove('has-error');
      if (errorEl) errorEl.textContent = '';
    }
  }

  function validateField(field) {
    if (field.hasAttribute('required') && !field.value.trim()) {
      setFieldError(field, 'This field is required.');
      return false;
    }
    if (field.id === 'phone' && field.value.trim()) {
      var phonePattern = /^[6-9]\d{9}$/;
      var digitsOnly = field.value.replace(/\D/g, '');
      if (!phonePattern.test(digitsOnly)) {
        setFieldError(field, 'Enter a valid 10-digit mobile number.');
        return false;
      }
    }
    setFieldError(field, '');
    return true;
  }

  if (form) {
    var requiredFields = form.querySelectorAll('[required]');
    requiredFields.forEach(function (field) {
      field.addEventListener('blur', function () { validateField(field); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var isValid = true;
      requiredFields.forEach(function (field) {
        if (!validateField(field)) isValid = false;
      });

      if (isValid) {
        formSuccess.classList.add('is-visible');
        form.reset();
        setTimeout(function () {
          formSuccess.classList.remove('is-visible');
        }, 6000);
      } else {
        var firstError = form.querySelector('.has-error input, .has-error select');
        if (firstError) firstError.focus();
      }
    });

    /* Prevent past dates in date picker */
    var dateField = document.getElementById('preferredDate');
    if (dateField) {
      var today = new Date().toISOString().split('T')[0];
      dateField.setAttribute('min', today);
    }
  }

})();
