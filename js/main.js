/* ==========================================================================
   MERAKI HEALTH SOLUTION: MAIN JS
   --------------------------------------------------------------------------
   Vanilla JS only. No dependencies. All behaviour is progressive enhancement:
   the site is fully readable and navigable with JavaScript disabled.

   Modules
   01. Mobile navigation drawer
   02. Desktop dropdown (keyboard support)
   03. Accordion / FAQ
   04. Sticky header shadow
   05. Scroll reveal
   06. Animated counters
   07. Form validation (mock submit)
   08. Active nav state
   09. Footer year
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     01. MOBILE NAVIGATION DRAWER
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var drawer = document.querySelector('[data-mobile-nav]');
    var backdrop = document.querySelector('[data-nav-backdrop]');
    var closeBtn = document.querySelector('[data-nav-close]');
    if (!toggle || !drawer) return;

    var lastFocused = null;

    function focusables() {
      return Array.prototype.slice.call(
        drawer.querySelectorAll('a[href], button:not([disabled]), input, select, textarea')
      ).filter(function (el) { return el.offsetParent !== null; });
    }

    function open() {
      lastFocused = document.activeElement;
      drawer.classList.add('is-open');
      if (backdrop) backdrop.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('body-locked');
      var f = focusables();
      if (f.length) f[0].focus();
    }

    function close() {
      drawer.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('body-locked');
      if (lastFocused) lastFocused.focus();
    }

    toggle.addEventListener('click', function () {
      drawer.classList.contains('is-open') ? close() : open();
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (backdrop) backdrop.addEventListener('click', close);

    // Close after tapping a real link (not a submenu toggle button)
    drawer.addEventListener('click', function (e) {
      var link = e.target.closest('a[href]');
      if (link) close();
    });

    // Esc closes; Tab is trapped inside the drawer while it is open
    document.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('is-open')) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }

      if (e.key === 'Tab') {
        var f = focusables();
        if (!f.length) return;
        var first = f[0];
        var last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Submenu toggles inside the drawer
    var subToggles = drawer.querySelectorAll('[data-subnav-toggle]');
    Array.prototype.forEach.call(subToggles, function (btn) {
      btn.addEventListener('click', function () {
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        if (!panel) return;
        var isOpen = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!isOpen));
        panel.classList.toggle('is-open', !isOpen);
      });
    });

    // Reset the drawer if the viewport grows into desktop range
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 992 && drawer.classList.contains('is-open')) close();
    });
  }

  /* ------------------------------------------------------------------------
     02. DESKTOP DROPDOWN (hover is CSS; this adds keyboard/click support)
     ------------------------------------------------------------------------ */
  function initDesktopDropdown() {
    var items = document.querySelectorAll('[data-dropdown]');

    Array.prototype.forEach.call(items, function (item) {
      var trigger = item.querySelector('[data-dropdown-trigger]');
      var panel = item.querySelector('.subnav');
      if (!trigger || !panel) return;

      trigger.addEventListener('click', function (e) {
        // On desktop the trigger is also a real link to the services index.
        // Only intercept when the user is navigating by keyboard.
        if (e.detail === 0) {
          e.preventDefault();
          var isOpen = trigger.getAttribute('aria-expanded') === 'true';
          trigger.setAttribute('aria-expanded', String(!isOpen));
          panel.classList.toggle('is-open', !isOpen);
          if (!isOpen) {
            var first = panel.querySelector('a');
            if (first) first.focus();
          }
        }
      });

      item.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          trigger.setAttribute('aria-expanded', 'false');
          panel.classList.remove('is-open');
          trigger.focus();
        }
      });

      item.addEventListener('focusout', function () {
        window.setTimeout(function () {
          if (!item.contains(document.activeElement)) {
            trigger.setAttribute('aria-expanded', 'false');
            panel.classList.remove('is-open');
          }
        }, 0);
      });
    });
  }

  /* ------------------------------------------------------------------------
     03. ACCORDION / FAQ
     ------------------------------------------------------------------------ */
  function initAccordions() {
    var triggers = document.querySelectorAll('[data-accordion-trigger]');

    Array.prototype.forEach.call(triggers, function (trigger) {
      trigger.addEventListener('click', function () {
        var panel = document.getElementById(trigger.getAttribute('aria-controls'));
        if (!panel) return;

        var item = trigger.closest('.accordion__item');
        var group = trigger.closest('[data-accordion]');
        var isOpen = trigger.getAttribute('aria-expanded') === 'true';

        // Single-open behaviour when the group opts in
        if (group && group.hasAttribute('data-accordion-single') && !isOpen) {
          Array.prototype.forEach.call(group.querySelectorAll('[data-accordion-trigger]'), function (other) {
            if (other === trigger) return;
            var otherPanel = document.getElementById(other.getAttribute('aria-controls'));
            other.setAttribute('aria-expanded', 'false');
            if (otherPanel) otherPanel.classList.remove('is-open');
            var otherItem = other.closest('.accordion__item');
            if (otherItem) otherItem.classList.remove('is-open');
          });
        }

        trigger.setAttribute('aria-expanded', String(!isOpen));
        panel.classList.toggle('is-open', !isOpen);
        if (item) item.classList.toggle('is-open', !isOpen);
      });
    });
  }

  /* ------------------------------------------------------------------------
     04. STICKY HEADER SHADOW
     ------------------------------------------------------------------------ */
  function initStickyHeader() {
    var header = document.querySelector('[data-header]');
    if (!header) return;

    var ticking = false;
    function update() {
      header.classList.toggle('is-stuck', window.scrollY > 8);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     05. SCROLL REVEAL
     ------------------------------------------------------------------------ */
  function initReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var delay = parseInt(entry.target.getAttribute('data-reveal-delay') || '0', 10);
        window.setTimeout(function () {
          entry.target.classList.add('is-visible');
        }, delay);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    Array.prototype.forEach.call(els, function (el) { observer.observe(el); });

    // Safety net: if anything prevents the observer from firing, never leave
    // content permanently invisible.
    window.setTimeout(function () {
      Array.prototype.forEach.call(els, function (el) {
        var box = el.getBoundingClientRect();
        if (box.top < window.innerHeight) el.classList.add('is-visible');
      });
    }, 1200);
  }

  /* ------------------------------------------------------------------------
     06. ANIMATED COUNTERS
     ------------------------------------------------------------------------ */
  function initCounters() {
    var counters = document.querySelectorAll('[data-count-to]');
    if (!counters.length) return;

    function render(el, value) {
      el.textContent = (el.getAttribute('data-count-prefix') || '') +
                       value.toLocaleString('en-US') +
                       (el.getAttribute('data-count-suffix') || '');
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(counters, function (el) {
        render(el, parseInt(el.getAttribute('data-count-to'), 10) || 0);
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        observer.unobserve(el);

        var target = parseInt(el.getAttribute('data-count-to'), 10) || 0;
        var duration = 1500;
        var start = null;

        function tick(now) {
          if (start === null) start = now;
          var progress = Math.min((now - start) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          render(el, Math.round(target * eased));
          if (progress < 1) window.requestAnimationFrame(tick);
        }
        window.requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });

    Array.prototype.forEach.call(counters, function (el) {
      render(el, 0);
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     07. FORM VALIDATION (mock submit)
     ------------------------------------------------------------------------
     NOTE FOR WORDPRESS: these forms do not post anywhere. On the live site
     they will be rebuilt with Elementor Forms / WPForms, which supply their
     own validation, spam protection and email routing. This handler exists
     only so the static preview demonstrates the success and error states.
     ------------------------------------------------------------------------ */
  function initForms() {
    var forms = document.querySelectorAll('[data-mock-form]');

    Array.prototype.forEach.call(forms, function (form) {
      var note = form.querySelector('[data-form-note]');

      function fieldWrap(input) { return input.closest('.field'); }

      function setError(input, message) {
        var wrap = fieldWrap(input);
        if (!wrap) return;
        wrap.classList.add('has-error');
        input.setAttribute('aria-invalid', 'true');
        var msg = wrap.querySelector('[data-error-text]');
        if (msg && message) msg.textContent = message;
      }

      function clearError(input) {
        var wrap = fieldWrap(input);
        if (!wrap) return;
        wrap.classList.remove('has-error');
        input.removeAttribute('aria-invalid');
      }

      function validate(input) {
        var value = (input.value || '').trim();

        if (input.hasAttribute('required') && input.type !== 'checkbox' && !value) {
          setError(input, 'This field is required.');
          return false;
        }
        if (input.type === 'checkbox' && input.hasAttribute('required') && !input.checked) {
          setError(input, 'Please tick this box to continue.');
          return false;
        }
        if (input.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
          setError(input, 'Please enter a valid email address.');
          return false;
        }
        if (input.type === 'tel' && value && !/^[+()\-\s\d]{7,20}$/.test(value)) {
          setError(input, 'Please enter a valid phone number.');
          return false;
        }
        clearError(input);
        return true;
      }

      // Validate on blur; re-validate as the user corrects an errored field
      var inputs = form.querySelectorAll('input, select, textarea');
      Array.prototype.forEach.call(inputs, function (input) {
        input.addEventListener('blur', function () { validate(input); });
        input.addEventListener('input', function () {
          var wrap = fieldWrap(input);
          if (wrap && wrap.classList.contains('has-error')) validate(input);
        });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        var valid = true;
        var firstInvalid = null;

        Array.prototype.forEach.call(inputs, function (input) {
          if (!validate(input)) {
            valid = false;
            if (!firstInvalid) firstInvalid = input;
          }
        });

        if (!valid) {
          if (note) {
            note.className = 'form-note form-note--error is-visible';
            note.querySelector('[data-note-text]').textContent =
              'Please correct the highlighted fields and try again.';
          }
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        if (note) {
          note.className = 'form-note form-note--success is-visible';
          note.querySelector('[data-note-text]').textContent =
            form.getAttribute('data-success-message') ||
            'Thank you. Your request has been received. Our team will contact you within one business day.';
          note.setAttribute('tabindex', '-1');
          note.focus();
        }

        form.reset();
      });
    });
  }

  /* ------------------------------------------------------------------------
     08. ACTIVE NAV STATE
     Marks the current page in both desktop and mobile navigation.
     ------------------------------------------------------------------------ */
  function initActiveNav() {
    var path = window.location.pathname.split('/').pop() || 'index.html';
    var links = document.querySelectorAll('.nav__link[href], .subnav a[href], .mobile-nav a[href]');

    Array.prototype.forEach.call(links, function (link) {
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) === '#' || href.indexOf('http') === 0 || href.indexOf('tel:') === 0 || href.indexOf('mailto:') === 0) return;
      if (href.split('#')[0] === path) {
        link.setAttribute('aria-current', 'page');

        // Also light up the parent "Services" trigger
        var parent = link.closest('[data-dropdown]');
        if (parent) {
          var trigger = parent.querySelector('[data-dropdown-trigger]');
          if (trigger) trigger.setAttribute('aria-current', 'page');
        }
        var mobileParent = link.closest('[data-mobile-group]');
        if (mobileParent) {
          var mTrigger = mobileParent.querySelector('[data-subnav-toggle]');
          var mPanel = mobileParent.querySelector('.mobile-nav__sub');
          if (mTrigger && mPanel) {
            mTrigger.setAttribute('aria-expanded', 'true');
            mPanel.classList.add('is-open');
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     09. FOOTER YEAR
     ------------------------------------------------------------------------ */
  function initYear() {
    var els = document.querySelectorAll('[data-year]');
    Array.prototype.forEach.call(els, function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  function init() {
    initMobileNav();
    initDesktopDropdown();
    initAccordions();
    initStickyHeader();
    initReveal();
    initCounters();
    initForms();
    initActiveNav();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
