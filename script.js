/* ==========================================================================
   EMBER & OAK — Luxury Steakhouse
   Vanilla JavaScript: navigation, search, filters, counters, reveal
   animations, gallery lightbox, testimonial carousel, form validation,
   FAQ accordion, and back-to-top control.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ------------------------------------------------------------------
     PRELOADER
     Hides the preloader once the page has fully loaded, with a small
     minimum delay so the animation always reads as intentional.
  ------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('is-hidden'), 500);
  });

  /* ------------------------------------------------------------------
     STICKY HEADER
     Adds a compact, glassmorphic state to the header after scrolling.
  ------------------------------------------------------------------ */
  const siteHeader = document.getElementById('siteHeader');
  const toggleHeaderState = () => {
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  toggleHeaderState();
  window.addEventListener('scroll', toggleHeaderState, { passive: true });

  /* ------------------------------------------------------------------
     MOBILE NAVIGATION
  ------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('is-open');
    menuToggle.classList.toggle('is-active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  mainNav.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('is-open');
      menuToggle.classList.remove('is-active');
      menuToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* ------------------------------------------------------------------
     ACTIVE NAV LINK ON SCROLL
     Highlights the nav item matching the section currently in view.
  ------------------------------------------------------------------ */
  const sections = document.querySelectorAll('main section[id], .hero[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((section) => navObserver.observe(section));

  /* ------------------------------------------------------------------
     SCROLL REVEAL ANIMATIONS
     Fades and lifts elements marked with .reveal as they enter view.
  ------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealItems.forEach((item) => revealObserver.observe(item));

  /* ------------------------------------------------------------------
     ANIMATED COUNTERS (Stats section)
     Counts up from 0 to the target once the stat enters the viewport.
  ------------------------------------------------------------------ */
  const statNumbers = document.querySelectorAll('.stat-number');

  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const duration = 1800;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease-out for a smoother finish
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString('en-US');
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('en-US');
      }
    };
    requestAnimationFrame(step);
  };

  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  statNumbers.forEach((num) => statsObserver.observe(num));

  /* ------------------------------------------------------------------
     MENU SEARCH + CATEGORY FILTER
  ------------------------------------------------------------------ */
  const menuSearch = document.getElementById('menuSearch');
  const menuFilters = document.getElementById('menuFilters');
  const dishCards = document.querySelectorAll('.dish-card');
  const menuEmptyState = document.getElementById('menuEmptyState');
  let activeCategory = 'all';

  const applyMenuFilters = () => {
    const query = menuSearch.value.trim().toLowerCase();
    let visibleCount = 0;

    dishCards.forEach((card) => {
      const matchesCategory = activeCategory === 'all' || card.dataset.category === activeCategory;
      const matchesQuery = !query || card.dataset.name.includes(query);
      const visible = matchesCategory && matchesQuery;
      card.classList.toggle('is-hidden', !visible);
      if (visible) visibleCount += 1;
    });

    menuEmptyState.hidden = visibleCount !== 0;
  };

  menuSearch.addEventListener('input', applyMenuFilters);

  menuFilters.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;

    menuFilters.querySelectorAll('.filter-chip').forEach((c) => {
      c.classList.remove('active');
      c.setAttribute('aria-selected', 'false');
    });
    chip.classList.add('active');
    chip.setAttribute('aria-selected', 'true');

    activeCategory = chip.dataset.filter;
    applyMenuFilters();
  });

  /* ------------------------------------------------------------------
     GALLERY LIGHTBOX
  ------------------------------------------------------------------ */
  const masonryItems = Array.from(document.querySelectorAll('.masonry-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentImageIndex = 0;

  const openLightbox = (index) => {
    currentImageIndex = index;
    const item = masonryItems[index];
    lightboxImg.src = item.dataset.full;
    lightboxImg.alt = item.querySelector('img').alt;
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  const showRelativeImage = (delta) => {
    currentImageIndex = (currentImageIndex + delta + masonryItems.length) % masonryItems.length;
    const item = masonryItems[currentImageIndex];
    lightboxImg.src = item.dataset.full;
    lightboxImg.alt = item.querySelector('img').alt;
  };

  masonryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  lightboxPrev.addEventListener('click', () => showRelativeImage(-1));
  lightboxNext.addEventListener('click', () => showRelativeImage(1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showRelativeImage(-1);
    if (e.key === 'ArrowRight') showRelativeImage(1);
  });

  /* ------------------------------------------------------------------
     TESTIMONIAL CAROUSEL
  ------------------------------------------------------------------ */
  const testimonialTrack = document.getElementById('testimonialTrack');
  const testimonialCards = document.querySelectorAll('.testimonial-card');
  const testimonialDotsWrap = document.getElementById('testimonialDots');
  const testimonialPrevBtn = document.getElementById('testimonialPrev');
  const testimonialNextBtn = document.getElementById('testimonialNext');
  let testimonialIndex = 0;
  let testimonialTimer = null;

  // Build the dot indicators dynamically
  testimonialCards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Go to testimonial ${index + 1}`);
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToTestimonial(index));
    testimonialDotsWrap.appendChild(dot);
  });
  const testimonialDots = testimonialDotsWrap.querySelectorAll('button');

  function goToTestimonial(index) {
    testimonialIndex = (index + testimonialCards.length) % testimonialCards.length;
    testimonialTrack.style.transform = `translateX(${testimonialIndex * 100}%)`;
    testimonialDots.forEach((dot, i) => dot.classList.toggle('active', i === testimonialIndex));
    resetTestimonialAutoplay();
  }

  function resetTestimonialAutoplay() {
    clearInterval(testimonialTimer);
    testimonialTimer = setInterval(() => goToTestimonial(testimonialIndex + 1), 6000);
  }

  testimonialPrevBtn.addEventListener('click', () => goToTestimonial(testimonialIndex - 1));
  testimonialNextBtn.addEventListener('click', () => goToTestimonial(testimonialIndex + 1));

  // Note: RTL page direction is not used here (site is LTR), so simple
  // translateX percentages work directly with flex row layout.
  resetTestimonialAutoplay();

  /* ------------------------------------------------------------------
     FAQ ACCORDION
  ------------------------------------------------------------------ */
  const accordionHeaders = document.querySelectorAll('.accordion-header');

  accordionHeaders.forEach((header) => {
    header.addEventListener('click', () => {
      const panel = header.nextElementSibling;
      const isOpen = header.getAttribute('aria-expanded') === 'true';

      // Close all other panels for a clean single-open accordion
      accordionHeaders.forEach((h) => {
        h.setAttribute('aria-expanded', 'false');
        h.nextElementSibling.style.maxHeight = null;
      });

      if (!isOpen) {
        header.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  });

  /* ------------------------------------------------------------------
     RESERVATION FORM VALIDATION
  ------------------------------------------------------------------ */
  const reservationForm = document.getElementById('reservationForm');
  const formSuccess = document.getElementById('formSuccess');

  const showFieldError = (fieldId, message) => {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`err-${fieldId}`);
    field.closest('.form-group').classList.add('has-error');
    errorEl.textContent = message;
  };

  const clearFieldError = (fieldId) => {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`err-${fieldId}`);
    field.closest('.form-group').classList.remove('has-error');
    errorEl.textContent = '';
  };

  const validateReservationForm = () => {
    let isValid = true;
    const name = document.getElementById('resName').value.trim();
    const phone = document.getElementById('resPhone').value.trim();
    const guests = document.getElementById('resGuests').value;
    const date = document.getElementById('resDate').value;
    const time = document.getElementById('resTime').value;

    ['resName', 'resPhone', 'resGuests', 'resDate', 'resTime'].forEach(clearFieldError);

    if (name.length < 2) {
      showFieldError('resName', 'Please enter your full name.');
      isValid = false;
    }

    // Accepts digits, spaces, parentheses, dashes and an optional leading +
    const phonePattern = /^\+?[0-9\s()-]{7,}$/;
    if (!phonePattern.test(phone)) {
      showFieldError('resPhone', 'Please enter a valid phone number.');
      isValid = false;
    }

    if (!guests) {
      showFieldError('resGuests', 'Please select a party size.');
      isValid = false;
    }

    if (!date) {
      showFieldError('resDate', 'Please choose a date.');
      isValid = false;
    } else {
      const chosenDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (chosenDate < today) {
        showFieldError('resDate', 'Date cannot be in the past.');
        isValid = false;
      }
    }

    if (!time) {
      showFieldError('resTime', 'Please choose a time.');
      isValid = false;
    }

    return isValid;
  };

  reservationForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateReservationForm()) {
      formSuccess.textContent = '';
      return;
    }

    const guestName = document.getElementById('resName').value.trim();
    formSuccess.textContent = `Thank you, ${guestName}. Your table request has been received — we'll confirm shortly.`;
    reservationForm.reset();

    setTimeout(() => { formSuccess.textContent = ''; }, 6000);
  });

  /* ------------------------------------------------------------------
     NEWSLETTER FORM
  ------------------------------------------------------------------ */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterSuccess = document.getElementById('newsletterSuccess');

  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = newsletterForm.querySelector('input[type="email"]');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(emailInput.value.trim())) {
      newsletterSuccess.style.color = '#e08585';
      newsletterSuccess.textContent = 'Please enter a valid email address.';
      return;
    }

    newsletterSuccess.style.color = '';
    newsletterSuccess.textContent = 'Subscribed — welcome to the table.';
    newsletterForm.reset();
    setTimeout(() => { newsletterSuccess.textContent = ''; }, 5000);
  });

  /* ------------------------------------------------------------------
     BACK TO TOP
  ------------------------------------------------------------------ */
  const backToTop = document.getElementById('backToTop');

  window.addEventListener(
    'scroll',
    () => backToTop.classList.toggle('is-visible', window.scrollY > 600),
    { passive: true }
  );

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ------------------------------------------------------------------
     FOOTER YEAR
  ------------------------------------------------------------------ */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     UX POLISH: prevent picking a reservation date in the past
  ------------------------------------------------------------------ */
  const resDateInput = document.getElementById('resDate');
  const todayISO = new Date().toISOString().split('T')[0];
  resDateInput.setAttribute('min', todayISO);

});
