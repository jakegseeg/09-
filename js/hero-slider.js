/**
 * HeroSlider — accessible carousel with autoplay, arrows, dots, hover pause, and touch swipe.
 * Initializes on #heroSlider when present.
 */
(function () {
  'use strict';

  var INTERVAL_MS = 4500;
  var SWIPE_THRESHOLD = 50;

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function canHoverPause() {
    return window.matchMedia('(hover: hover)').matches;
  }

  function HeroSlider(root) {
    this.root = root;
    this.viewport = root.querySelector('.hero-slider__viewport');
    this.slides = Array.from(root.querySelectorAll('.hero-slider__slide'));
    this.dots = Array.from(root.querySelectorAll('.hero-slider__dot'));
    this.prevBtn = root.querySelector('.hero-slider__arrow--prev');
    this.nextBtn = root.querySelector('.hero-slider__arrow--next');
    this.live = root.querySelector('.hero-slider__live');
    this.len = this.slides.length;
    this.index = 0;
    this._timer = null;
    this._hoverPaused = false;
    this._touchStartX = 0;
    this._touchEndX = 0;
    this.reducedMotion = prefersReducedMotion();

    if (this.len < 1 || !this.viewport) return;

    this._bind();
    this.goTo(0, true);
    this._startAutoplay();
  }


  HeroSlider.prototype._bind = function () {
    var self = this;

    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', function () {
        self.prev();
      });
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', function () {
        self.next();
      });
    }

    this.dots.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        self.goTo(i);
      });
    });

    this.root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        self.prev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        self.next();
      } else if (e.key === 'Home') {
        e.preventDefault();
        self.goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        self.goTo(self.len - 1);
      }
    });

    if (canHoverPause()) {
      this.viewport.addEventListener('mouseenter', function () {
        self._hoverPaused = true;
        self._clearAutoplay();
      });
      this.viewport.addEventListener('mouseleave', function () {
        self._hoverPaused = false;
        self._startAutoplay();
      });
    }

    this.viewport.addEventListener(
      'touchstart',
      function (e) {
        self._touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    this.viewport.addEventListener(
      'touchend',
      function (e) {
        self._touchEndX = e.changedTouches[0].screenX;
        self._handleSwipe();
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) self._clearAutoplay();
      else self._startAutoplay();
    });
  };

  HeroSlider.prototype._handleSwipe = function () {
    var dx = this._touchEndX - this._touchStartX;
    if (Math.abs(dx) < SWIPE_THRESHOLD) return;
    if (dx < 0) this.next();
    else this.prev();
  };

  HeroSlider.prototype._clearAutoplay = function () {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  };

  HeroSlider.prototype._startAutoplay = function () {
    this._clearAutoplay();
    if (this.len <= 1 || this.reducedMotion || this._hoverPaused) return;
    var self = this;
    this._timer = setInterval(function () {
      self.next();
    }, INTERVAL_MS);
  };

  HeroSlider.prototype.next = function () {
    this.goTo((this.index + 1) % this.len);
  };

  HeroSlider.prototype.prev = function () {
    this.goTo((this.index - 1 + this.len) % this.len);
  };

  HeroSlider.prototype.goTo = function (i, silentAutoplayReset) {
    if (i < 0 || i >= this.len) return;
    this.index = i;

    var caption = '';
    this.slides.forEach(function (slide, idx) {
      var active = idx === i;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active) {
        var cap = slide.querySelector('figcaption');
        if (cap) caption = cap.textContent.trim();
      }
    });

    this.dots.forEach(function (dot, idx) {
      var on = idx === i;
      if (on) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });

    if (this.live && caption) {
      this.live.textContent = 'Slide ' + (i + 1) + ' of ' + this.len + ': ' + caption;
    }

    if (!silentAutoplayReset) this._startAutoplay();
  };

  document.addEventListener('DOMContentLoaded', function () {
    var el = document.getElementById('heroSlider');
    if (el) new HeroSlider(el);
  });

  window.HeroSlider = HeroSlider;
})();
