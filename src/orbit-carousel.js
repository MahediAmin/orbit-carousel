/**
 * OrbitCarousel v1.1.0
 
 */

(function (global, factory) {
  typeof exports === "object" && typeof module !== "undefined"
    ? (module.exports = factory())
    : typeof define === "function" && define.amd
    ? define(factory)
    : ((global = global || self), (global.OrbitCarousel = factory()));
})(this, function () {
  "use strict";

  // ============================================
  // ANIMATION PRESETS
  // ============================================
  var ANIMATIONS = {
    spring: {
      name: "Spring",
      duration: 0.6,
      easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    },
    smooth: {
      name: "Smooth",
      duration: 0.5,
      easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
    },
    bounce: {
      name: "Bounce",
      duration: 0.7,
      easing: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
    },
    elastic: {
      name: "Elastic",
      duration: 0.8,
      easing: "cubic-bezier(0.68, -0.6, 0.32, 1.6)",
    },
    slide: {
      name: "Slide",
      duration: 0.4,
      easing: "ease-out",
    },
    fade: {
      name: "Fade",
      duration: 0.5,
      easing: "linear",
    },
    none: {
      name: "None",
      duration: 0,
      easing: "linear",
    },
  };

  // ============================================
  // LAYOUT MODES
  // ============================================
  var LAYOUTS = {
    orbit: "orbit", // Thumbnails rotate around center (original behavior)
    static: "static", // Thumbnails stay fixed, active one scales up (tab/clock view)
  };

  // ============================================
  // ORBIT CAROUSEL CLASS
  // ============================================
  function OrbitCarousel(selector, options) {
    options = options || {};

    // Get container element
    this.el =
      typeof selector === "string"
        ? document.querySelector(selector)
        : selector;

    if (!this.el) {
      console.error("OrbitCarousel: Container element not found:", selector);
      return;
    }

    // Default options
    this.params = Object.assign(
      {
        initialSlide: 0,
        radius: 200,
        mobileRadius: 130,
        thumbSize: 80,
        mobileThumbSize: 60,
        activeThumbScale: 1.25, // Scale factor for active thumb in static mode
        inactiveThumbOpacity: 0.7, // Opacity for inactive thumbs in static mode
        animation: "spring",
        layout: "orbit", // 'orbit' or 'static'
        loop: true,
        speed: 300,
        autoplay: false,
        pagination: false,
        navigation: false,
        keyboard: false,
        grabCursor: false,
        wrapperClass: "orbit-wrapper",
        slideClass: "orbit-slide",
        slideActiveClass: "orbit-slide-active",
        thumbSelector: ".orbit-slide-thumb",
        contentSelector: ".orbit-slide-content",
        on: {},
        breakpoints: {},
        observer: false,
        observeParents: false,
      },
      options
    );

    // Validate layout
    if (!LAYOUTS[this.params.layout]) {
      console.warn(
        'OrbitCarousel: Invalid layout "' +
          this.params.layout +
          '", defaulting to "orbit"'
      );
      this.params.layout = "orbit";
    }

    // Internal state
    this.activeIndex = this.params.initialSlide;
    this.previousIndex = 0;
    this.slides = [];
    this.thumbElements = [];
    this.isAnimating = false;
    this.destroyed = false;
    this._autoplay = null;
    this.autoplayTimer = null;

    // Dimensions
    this.dims = {
      radius: this.params.radius,
      thumbSize: this.params.thumbSize,
    };

    // Initialize
    this._init();
  }

  // ============================================
  // INITIALIZATION
  // ============================================
  OrbitCarousel.prototype._init = function () {
    this._emit("beforeInit");

    this._findElements();
    this._discoverSlides();

    if (this.slides.length === 0) {
      console.warn("OrbitCarousel: No slides found");
      return;
    }

    this._createStructure();
    this._updateDimensions();
    this._attachEvents();

    if (this.params.pagination) this._initPagination();
    if (this.params.navigation) this._initNavigation();
    if (this.params.keyboard) this._initKeyboard();
    if (this.params.autoplay) this._initAutoplay();
    if (this.params.observer) this._initObserver();

    // Initial render
    this._update();

    this._emit("init");
    this._emit("afterInit");
  };

  OrbitCarousel.prototype._findElements = function () {
    this.wrapperEl = this.el.querySelector("." + this.params.wrapperClass);

    if (!this.wrapperEl) {
      // Create wrapper if not exists
      this.wrapperEl = document.createElement("div");
      this.wrapperEl.className = this.params.wrapperClass;

      // Move all slides into wrapper
      var slides = this.el.querySelectorAll("." + this.params.slideClass);
      var self = this;
      slides.forEach(function (slide) {
        self.wrapperEl.appendChild(slide);
      });
      this.el.insertBefore(this.wrapperEl, this.el.firstChild);
    }
  };

  OrbitCarousel.prototype._discoverSlides = function () {
    var slideEls = this.wrapperEl.querySelectorAll(
      "." + this.params.slideClass
    );
    this.slides = [];
    var self = this;

    slideEls.forEach(function (el, index) {
      var thumbEl = el.querySelector(self.params.thumbSelector);
      var contentEl = el.querySelector(self.params.contentSelector);

      self.slides.push({
        el: el,
        index: index,
        thumbEl: thumbEl,
        contentEl: contentEl,
        thumbHTML: thumbEl ? thumbEl.innerHTML : "",
        contentHTML: contentEl ? contentEl.innerHTML : el.innerHTML,
      });
    });

    this._emit("slidesFound", this.slides);
  };

  OrbitCarousel.prototype._createStructure = function () {
    // Hide original wrapper
    this.wrapperEl.style.display = "none";

    // Create orbit structure
    this.orbitEl = document.createElement("div");
    this.orbitEl.className = "orbit-carousel-inner";

    // Add layout mode class
    this.orbitEl.classList.add("orbit-layout-" + this.params.layout);

    // Ring
    this.ringEl = document.createElement("div");
    this.ringEl.className = "orbit-ring";
    this.orbitEl.appendChild(this.ringEl);

    // Center content area
    this.centerEl = document.createElement("div");
    this.centerEl.className = "orbit-center";
    this.orbitEl.appendChild(this.centerEl);

    // Thumbs container
    this.thumbsEl = document.createElement("div");
    this.thumbsEl.className = "orbit-thumbs";
    this.orbitEl.appendChild(this.thumbsEl);

    // Create thumb elements
    this._createThumbs();

    // Insert into DOM
    this.el.insertBefore(this.orbitEl, this.wrapperEl);

    // Add initialized class
    this.el.classList.add("orbit-carousel-initialized");

    if (this.params.grabCursor) {
      this.el.style.cursor = "grab";
    }
  };

  OrbitCarousel.prototype._createThumbs = function () {
    this.thumbElements = [];
    this.thumbsEl.innerHTML = "";
    var self = this;

    this.slides.forEach(function (slide, index) {
      var wrapper = document.createElement("div");
      wrapper.className = "orbit-thumb-wrapper";
      wrapper.setAttribute("data-index", index);

      var thumb = document.createElement("div");
      thumb.className = "orbit-thumb";
      thumb.innerHTML = slide.thumbHTML;

      // Click handler
      thumb.addEventListener("click", function () {
        if (!self.isAnimating && index !== self.activeIndex) {
          self.slideTo(index);
        }
      });

      // Hover effects (only for non-active thumbs)
      thumb.addEventListener("mouseenter", function () {
        if (index !== self.activeIndex) {
          if (self.params.layout === "static") {
            // In static mode, slight scale on hover
            thumb.style.transform = "scale(1.1)";
          } else {
            // In orbit mode, add scale to existing transform
            thumb.style.transform = thumb.style.transform + " scale(1.1)";
          }
        }
      });

      thumb.addEventListener("mouseleave", function () {
        self._updateThumbTransform(index);
      });

      wrapper.appendChild(thumb);
      self.thumbsEl.appendChild(wrapper);
      self.thumbElements.push({ wrapper: wrapper, thumb: thumb });
    });
  };

  // ============================================
  // DIMENSIONS
  // ============================================
  OrbitCarousel.prototype._updateDimensions = function () {
    var isMobile = window.innerWidth < 768;

    // Check breakpoints
    var breakpointParams = {};
    if (this.params.breakpoints) {
      var sortedBreakpoints = Object.keys(this.params.breakpoints)
        .map(Number)
        .sort(function (a, b) {
          return a - b;
        });

      for (var i = 0; i < sortedBreakpoints.length; i++) {
        var bp = sortedBreakpoints[i];
        if (window.innerWidth >= bp) {
          breakpointParams = Object.assign(
            {},
            breakpointParams,
            this.params.breakpoints[bp]
          );
        }
      }
    }

    this.dims = {
      radius:
        breakpointParams.radius ||
        (isMobile ? this.params.mobileRadius : this.params.radius),
      thumbSize:
        breakpointParams.thumbSize ||
        (isMobile ? this.params.mobileThumbSize : this.params.thumbSize),
    };

    // Update container size
    var containerSize = this.dims.radius * 2 + 120;
    this.orbitEl.style.width = containerSize + "px";
    this.orbitEl.style.height = containerSize + "px";

    // Update ring
    this.ringEl.style.width = this.dims.radius * 2 + "px";
    this.ringEl.style.height = this.dims.radius * 2 + "px";

    // Update thumb wrappers
    var self = this;
    this.thumbElements.forEach(function (item) {
      item.wrapper.style.width = self.dims.thumbSize + "px";
      item.wrapper.style.height = self.dims.thumbSize + "px";
      item.wrapper.style.top = "calc(50% - " + self.dims.thumbSize / 2 + "px)";
      item.wrapper.style.left = "calc(50% - " + self.dims.thumbSize / 2 + "px)";
    });

    this._emit("resize");
  };

  // ============================================
  // NAVIGATION METHODS
  // ============================================
  OrbitCarousel.prototype.slideTo = function (index, speed, runCallbacks) {
    if (this.destroyed || this.isAnimating) return this;
    if (index < 0 || index >= this.slides.length) return this;
    if (index === this.activeIndex) return this;

    speed = speed !== undefined ? speed : this.params.speed;
    runCallbacks = runCallbacks !== undefined ? runCallbacks : true;

    this.previousIndex = this.activeIndex;
    this.activeIndex = index;
    this.isAnimating = true;

    if (runCallbacks) {
      this._emit("slideChange");
      this._emit("slideChangeTransitionStart");
    }

    this._update();

    var self = this;
    setTimeout(function () {
      self.isAnimating = false;
      if (runCallbacks) {
        self._emit("slideChangeTransitionEnd");
      }
    }, speed);

    return this;
  };

  OrbitCarousel.prototype.slideNext = function (speed, runCallbacks) {
    var nextIndex = this.activeIndex + 1;
    if (nextIndex >= this.slides.length) {
      nextIndex = this.params.loop ? 0 : this.slides.length - 1;
    }
    return this.slideTo(nextIndex, speed, runCallbacks);
  };

  OrbitCarousel.prototype.slidePrev = function (speed, runCallbacks) {
    var prevIndex = this.activeIndex - 1;
    if (prevIndex < 0) {
      prevIndex = this.params.loop ? this.slides.length - 1 : 0;
    }
    return this.slideTo(prevIndex, speed, runCallbacks);
  };

  // ============================================
  // LAYOUT MODE SWITCHING
  // ============================================
  OrbitCarousel.prototype.setLayout = function (layout) {
    if (!LAYOUTS[layout]) {
      console.warn('OrbitCarousel: Invalid layout "' + layout + '"');
      return this;
    }

    if (layout === this.params.layout) return this;

    // Remove old layout class
    this.orbitEl.classList.remove("orbit-layout-" + this.params.layout);

    // Set new layout
    this.params.layout = layout;

    // Add new layout class
    this.orbitEl.classList.add("orbit-layout-" + layout);

    // Update all thumbs
    this._updateThumbs();

    this._emit("layoutChange", layout);

    return this;
  };

  OrbitCarousel.prototype.getLayout = function () {
    return this.params.layout;
  };

  // ============================================
  // UPDATE / RENDER
  // ============================================
  OrbitCarousel.prototype._update = function () {
    this._updateCenter();
    this._updateThumbs();
    this._updatePagination();
    this._updateSlideClasses();
    this._emit("update");
  };

  OrbitCarousel.prototype._updateCenter = function () {
    var slide = this.slides[this.activeIndex];
    if (!slide) return;

    var animation = ANIMATIONS[this.params.animation] || ANIMATIONS.spring;
    var duration = animation.duration;
    var self = this;

    // Fade out
    this.centerEl.style.transition = "opacity 0.15s ease, transform 0.15s ease";
    this.centerEl.style.opacity = "0";
    this.centerEl.style.transform = "scale(0.95)";

    setTimeout(function () {
      // Update content
      self.centerEl.innerHTML = slide.contentHTML;

      // Fade in
      requestAnimationFrame(function () {
        self.centerEl.style.transition =
          "opacity " +
          duration +
          "s " +
          animation.easing +
          ", transform " +
          duration +
          "s " +
          animation.easing;
        self.centerEl.style.opacity = "1";
        self.centerEl.style.transform = "scale(1)";
      });
    }, 150);
  };

  OrbitCarousel.prototype._updateThumbs = function () {
    var self = this;

    this.thumbElements.forEach(function (item, index) {
      self._updateThumbTransform(index);

      // Active state
      var isActive = index === self.activeIndex;
      item.thumb.classList.toggle("orbit-thumb-active", isActive);
      item.wrapper.classList.toggle("active", isActive);
    });
  };

  OrbitCarousel.prototype._updateThumbTransform = function (index) {
    var animation = ANIMATIONS[this.params.animation] || ANIMATIONS.spring;
    var total = this.slides.length;
    var item = this.thumbElements[index];
    var wrapper = item.wrapper;
    var thumb = item.thumb;
    var isActive = index === this.activeIndex;

    // Set transition
    var transitionValue =
      "transform " +
      animation.duration +
      "s " +
      animation.easing +
      ", opacity " +
      animation.duration +
      "s " +
      animation.easing;

    if (this.params.layout === "static") {
      // ============================================
      // STATIC MODE (Tab/Clock View)
      // Thumbs stay in fixed positions, active one scales
      // ============================================
      var baseRotation = (index * 360) / total;

      wrapper.style.transition = transitionValue;
      wrapper.style.transform =
        "rotate(" +
        baseRotation +
        "deg) translateY(-" +
        this.dims.radius +
        "px)";

      // Counter-rotate thumb content and apply scale for active
      thumb.style.transition = transitionValue;

      if (isActive) {
        thumb.style.transform =
          "rotate(" +
          -baseRotation +
          "deg) scale(" +
          this.params.activeThumbScale +
          ")";
        thumb.style.opacity = "1";
        thumb.style.zIndex = "10";
      } else {
        thumb.style.transform = "rotate(" + -baseRotation + "deg) scale(1)";
        thumb.style.opacity = String(this.params.inactiveThumbOpacity);
        thumb.style.zIndex = "1";
      }
    } else {
      // ============================================
      // ORBIT MODE (Original rotating behavior)
      // Active thumb rotates to top position
      // ============================================
      var rotation = ((index - this.activeIndex) * 360) / total;

      wrapper.style.transition = transitionValue;
      wrapper.style.transform =
        "rotate(" + rotation + "deg) translateY(-" + this.dims.radius + "px)";

      // Counter-rotate thumb content
      thumb.style.transition = transitionValue;
      thumb.style.transform = "rotate(" + -rotation + "deg)";
      thumb.style.opacity = "1";
      thumb.style.zIndex = "1";
    }
  };

  OrbitCarousel.prototype._updateSlideClasses = function () {
    var self = this;
    this.slides.forEach(function (slide, index) {
      slide.el.classList.toggle(
        self.params.slideActiveClass,
        index === self.activeIndex
      );
    });
  };

  // ============================================
  // PAGINATION
  // ============================================
  OrbitCarousel.prototype._initPagination = function () {
    var config = this.params.pagination;
    if (!config || !config.el) return;

    this.paginationEl =
      typeof config.el === "string"
        ? document.querySelector(config.el)
        : config.el;

    if (!this.paginationEl) return;

    this.paginationEl.classList.add("orbit-pagination");
    this._renderPagination();
  };

  OrbitCarousel.prototype._renderPagination = function () {
    if (!this.paginationEl) return;

    var config = this.params.pagination;
    var type = config.type || "bullets";
    var self = this;

    if (type === "bullets") {
      var html = "";
      this.slides.forEach(function (_, index) {
        var activeClass =
          index === self.activeIndex ? " orbit-pagination-bullet-active" : "";
        html +=
          '<span class="orbit-pagination-bullet' +
          activeClass +
          '" data-index="' +
          index +
          '"></span>';
      });
      this.paginationEl.innerHTML = html;

      if (config.clickable) {
        var bullets = this.paginationEl.querySelectorAll(
          ".orbit-pagination-bullet"
        );
        bullets.forEach(function (bullet) {
          bullet.addEventListener("click", function () {
            self.slideTo(parseInt(bullet.getAttribute("data-index")));
          });
        });
      }
    } else if (type === "fraction") {
      this.paginationEl.innerHTML =
        '<span class="orbit-pagination-current">' +
        (this.activeIndex + 1) +
        '</span> / <span class="orbit-pagination-total">' +
        this.slides.length +
        "</span>";
    }
  };

  OrbitCarousel.prototype._updatePagination = function () {
    if (!this.paginationEl) return;

    var config = this.params.pagination;
    var type = config && config.type ? config.type : "bullets";
    var self = this;

    if (type === "bullets") {
      var bullets = this.paginationEl.querySelectorAll(
        ".orbit-pagination-bullet"
      );
      bullets.forEach(function (bullet, index) {
        bullet.classList.toggle(
          "orbit-pagination-bullet-active",
          index === self.activeIndex
        );
      });
    } else if (type === "fraction") {
      var current = this.paginationEl.querySelector(
        ".orbit-pagination-current"
      );
      if (current) current.textContent = this.activeIndex + 1;
    }

    this._emit("paginationUpdate");
  };

  // ============================================
  // NAVIGATION
  // ============================================
  OrbitCarousel.prototype._initNavigation = function () {
    var config = this.params.navigation;
    if (!config) return;
    var self = this;

    if (config.nextEl) {
      this.nextEl =
        typeof config.nextEl === "string"
          ? document.querySelector(config.nextEl)
          : config.nextEl;

      if (this.nextEl) {
        this._nextClickHandler = function () {
          self.slideNext();
        };
        this.nextEl.addEventListener("click", this._nextClickHandler);
      }
    }

    if (config.prevEl) {
      this.prevEl =
        typeof config.prevEl === "string"
          ? document.querySelector(config.prevEl)
          : config.prevEl;

      if (this.prevEl) {
        this._prevClickHandler = function () {
          self.slidePrev();
        };
        this.prevEl.addEventListener("click", this._prevClickHandler);
      }
    }
  };

  // ============================================
  // KEYBOARD
  // ============================================
  OrbitCarousel.prototype._initKeyboard = function () {
    var config = this.params.keyboard;
    if (!config) return;

    var enabled = config === true || config.enabled;
    var onlyInViewport = config.onlyInViewport !== false;
    var self = this;

    if (enabled) {
      this._keyboardHandler = function (e) {
        if (onlyInViewport && !self._isInViewport()) return;

        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          self.slidePrev();
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          self.slideNext();
        }
      };
      document.addEventListener("keydown", this._keyboardHandler);
    }
  };

  OrbitCarousel.prototype._isInViewport = function () {
    var rect = this.el.getBoundingClientRect();
    return (
      rect.top < window.innerHeight &&
      rect.bottom > 0 &&
      rect.left < window.innerWidth &&
      rect.right > 0
    );
  };

  // ============================================
  // AUTOPLAY
  // ============================================
  OrbitCarousel.prototype._initAutoplay = function () {
    var config = this.params.autoplay;
    if (!config) return;

    var delay =
      typeof config === "object"
        ? config.delay || 3000
        : typeof config === "number"
        ? config
        : 3000;
    var pauseOnMouseEnter = config.pauseOnMouseEnter === true;
    var stopOnLastSlide = config.stopOnLastSlide === true;
    var self = this;

    this._autoplay = {
      running: false,
      paused: false,
      delay: delay,
      stopOnLastSlide: stopOnLastSlide,
    };

    if (pauseOnMouseEnter) {
      this._mouseEnterHandler = function () {
        if (self._autoplay) self._autoplay.paused = true;
      };
      this._mouseLeaveHandler = function () {
        if (self._autoplay) self._autoplay.paused = false;
      };
      this.el.addEventListener("mouseenter", this._mouseEnterHandler);
      this.el.addEventListener("mouseleave", this._mouseLeaveHandler);
    }

    // Auto-start
    this._startAutoplay();
  };

  OrbitCarousel.prototype._startAutoplay = function () {
    if (this.autoplayTimer) clearInterval(this.autoplayTimer);
    if (!this._autoplay) return;

    this._autoplay.running = true;
    this._autoplay.paused = false;
    var self = this;

    this.autoplayTimer = setInterval(function () {
      if (self._autoplay && self._autoplay.paused) return;

      if (
        self._autoplay &&
        self._autoplay.stopOnLastSlide &&
        self.activeIndex === self.slides.length - 1
      ) {
        self._stopAutoplay();
        return;
      }

      self.slideNext();
    }, this._autoplay.delay);

    this._emit("autoplayStart");
  };

  OrbitCarousel.prototype._stopAutoplay = function () {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
    if (this._autoplay) {
      this._autoplay.running = false;
    }
    this._emit("autoplayStop");
  };

  // Autoplay public API
  Object.defineProperty(OrbitCarousel.prototype, "autoplay", {
    get: function () {
      var self = this;
      return {
        get running() {
          return self._autoplay ? self._autoplay.running : false;
        },
        get paused() {
          return self._autoplay ? self._autoplay.paused : false;
        },
        start: function () {
          self._startAutoplay();
        },
        stop: function () {
          self._stopAutoplay();
        },
        pause: function () {
          if (self._autoplay) self._autoplay.paused = true;
        },
        resume: function () {
          if (self._autoplay) self._autoplay.paused = false;
        },
      };
    },
  });

  // ============================================
  // OBSERVER
  // ============================================
  OrbitCarousel.prototype._initObserver = function () {
    if (!this.params.observer) return;
    var self = this;

    this._observer = new MutationObserver(function (mutations) {
      var needsUpdate = false;
      mutations.forEach(function (mutation) {
        if (mutation.addedNodes.length || mutation.removedNodes.length) {
          needsUpdate = true;
        }
      });

      if (needsUpdate) {
        self._discoverSlides();
        self._createThumbs();
        self._update();
        self._emit("observerUpdate");
      }
    });

    this._observer.observe(this.wrapperEl, {
      childList: true,
      subtree: this.params.observeParents,
    });
  };

  // ============================================
  // EVENTS
  // ============================================
  OrbitCarousel.prototype._attachEvents = function () {
    var self = this;
    this._resizeHandler = function () {
      self._updateDimensions();
      self._updateThumbs();
    };
    window.addEventListener("resize", this._resizeHandler);
  };

  OrbitCarousel.prototype.on = function (event, handler) {
    if (!this.params.on) this.params.on = {};

    var existing = this.params.on[event];
    if (!existing) {
      this.params.on[event] = handler;
    } else if (typeof existing === "function") {
      this.params.on[event] = [existing, handler];
    } else if (Array.isArray(existing)) {
      existing.push(handler);
    }
    return this;
  };

  OrbitCarousel.prototype.off = function (event, handler) {
    if (!this.params.on || !this.params.on[event]) return this;

    var existing = this.params.on[event];
    if (typeof existing === "function") {
      if (existing === handler || !handler) {
        delete this.params.on[event];
      }
    } else if (Array.isArray(existing)) {
      if (handler) {
        var index = existing.indexOf(handler);
        if (index > -1) existing.splice(index, 1);
      } else {
        delete this.params.on[event];
      }
    }
    return this;
  };

  OrbitCarousel.prototype._emit = function (event) {
    var args = Array.prototype.slice.call(arguments, 1);

    if (this.params.on && this.params.on[event]) {
      var handler = this.params.on[event];
      if (typeof handler === "function") {
        handler.apply(this, args);
      } else if (Array.isArray(handler)) {
        var self = this;
        handler.forEach(function (fn) {
          fn.apply(self, args);
        });
      }
    }
  };

  // ============================================
  // DESTROY
  // ============================================
  OrbitCarousel.prototype.destroy = function (deleteInstance) {
    if (this.destroyed) return;

    deleteInstance = deleteInstance !== false;

    this._emit("beforeDestroy");

    // Stop autoplay
    this._stopAutoplay();

    // Remove event listeners
    if (this._resizeHandler) {
      window.removeEventListener("resize", this._resizeHandler);
    }
    if (this._keyboardHandler) {
      document.removeEventListener("keydown", this._keyboardHandler);
    }
    if (this._mouseEnterHandler) {
      this.el.removeEventListener("mouseenter", this._mouseEnterHandler);
    }
    if (this._mouseLeaveHandler) {
      this.el.removeEventListener("mouseleave", this._mouseLeaveHandler);
    }
    if (this._nextClickHandler && this.nextEl) {
      this.nextEl.removeEventListener("click", this._nextClickHandler);
    }
    if (this._prevClickHandler && this.prevEl) {
      this.prevEl.removeEventListener("click", this._prevClickHandler);
    }

    // Disconnect observer
    if (this._observer) {
      this._observer.disconnect();
    }

    // Remove created elements
    if (this.orbitEl && this.orbitEl.parentNode) {
      this.orbitEl.parentNode.removeChild(this.orbitEl);
    }

    // Show original wrapper
    if (this.wrapperEl) {
      this.wrapperEl.style.display = "";
    }

    // Remove initialized class
    this.el.classList.remove("orbit-carousel-initialized");

    this.destroyed = true;
    this._emit("destroy");

    if (deleteInstance) {
      this.el.orbitCarousel = null;
    }
  };

  // ============================================
  // UPDATE PUBLIC
  // ============================================
  OrbitCarousel.prototype.update = function () {
    this._discoverSlides();
    this._createThumbs();
    this._updateDimensions();
    this._update();
    if (this.params.pagination) this._renderPagination();
    return this;
  };

  // ============================================
  // STATIC PROPERTIES
  // ============================================
  Object.defineProperty(OrbitCarousel, "animations", {
    get: function () {
      return ANIMATIONS;
    },
  });

  Object.defineProperty(OrbitCarousel, "layouts", {
    get: function () {
      return LAYOUTS;
    },
  });

  OrbitCarousel.registerAnimation = function (name, config) {
    ANIMATIONS[name] = config;
  };

  // ============================================
  // AUTO INIT
  // ============================================
  OrbitCarousel.autoInit = function (selector) {
    selector = selector || "[data-orbit-carousel]";

    document.querySelectorAll(selector).forEach(function (el) {
      if (el.orbitCarousel) return;

      var options = {};

      // ============================================
      // BASIC OPTIONS
      // ============================================
      if (el.dataset.initialSlide !== undefined)
        options.initialSlide = parseInt(el.dataset.initialSlide);

      if (el.dataset.radius !== undefined)
        options.radius = parseInt(el.dataset.radius);

      if (el.dataset.mobileRadius !== undefined)
        options.mobileRadius = parseInt(el.dataset.mobileRadius);

      if (el.dataset.thumbSize !== undefined)
        options.thumbSize = parseInt(el.dataset.thumbSize);

      if (el.dataset.mobileThumbSize !== undefined)
        options.mobileThumbSize = parseInt(el.dataset.mobileThumbSize);

      if (el.dataset.activeThumbScale !== undefined)
        options.activeThumbScale = parseFloat(el.dataset.activeThumbScale);

      if (el.dataset.inactiveThumbOpacity !== undefined)
        options.inactiveThumbOpacity = parseFloat(
          el.dataset.inactiveThumbOpacity
        );

      if (el.dataset.animation !== undefined)
        options.animation = el.dataset.animation;

      if (el.dataset.layout !== undefined) options.layout = el.dataset.layout;

      if (el.dataset.loop !== undefined)
        options.loop = el.dataset.loop !== "false";

      if (el.dataset.speed !== undefined)
        options.speed = parseInt(el.dataset.speed);

      // ============================================
      // AUTOPLAY OPTIONS
      // ============================================
      if (el.dataset.autoplay !== undefined) {
        options.autoplay = {
          delay: parseInt(el.dataset.autoplay),
          pauseOnMouseEnter: el.dataset.pauseOnHover !== undefined,
          stopOnLastSlide: el.dataset.stopOnLastSlide !== undefined,
        };
      }

      // ============================================
      // KEYBOARD & CURSOR
      // ============================================
      if (el.dataset.keyboard !== undefined) {
        options.keyboard = {
          enabled: el.dataset.keyboard !== "false",
          onlyInViewport: el.dataset.keyboardOnlyInViewport !== "false",
        };
      }

      if (el.dataset.grabCursor !== undefined)
        options.grabCursor = el.dataset.grabCursor !== "false";

      // ============================================
      // CLASS CUSTOMIZATION
      // ============================================
      if (el.dataset.wrapperClass !== undefined)
        options.wrapperClass = el.dataset.wrapperClass;

      if (el.dataset.slideClass !== undefined)
        options.slideClass = el.dataset.slideClass;

      if (el.dataset.slideActiveClass !== undefined)
        options.slideActiveClass = el.dataset.slideActiveClass;

      if (el.dataset.thumbSelector !== undefined)
        options.thumbSelector = el.dataset.thumbSelector;

      if (el.dataset.contentSelector !== undefined)
        options.contentSelector = el.dataset.contentSelector;

      // ============================================
      // OBSERVER
      // ============================================
      if (el.dataset.observer !== undefined)
        options.observer = el.dataset.observer !== "false";

      if (el.dataset.observeParents !== undefined)
        options.observeParents = el.dataset.observeParents !== "false";

      // ============================================
      // PAGINATION (Auto-detect or data attribute)
      // ============================================
      var paginationEl = el.querySelector(".orbit-pagination");
      if (paginationEl || el.dataset.pagination !== undefined) {
        options.pagination = {
          el: paginationEl || el.dataset.pagination,
          clickable: el.dataset.paginationClickable !== "false",
          type: el.dataset.paginationType || "bullets",
        };
      }

      // ============================================
      // NAVIGATION (Auto-detect or data attribute)
      // ============================================
      var nextEl = el.querySelector(".orbit-button-next");
      var prevEl = el.querySelector(".orbit-button-prev");
      if (nextEl || prevEl || el.dataset.navigation !== undefined) {
        options.navigation = {
          nextEl: nextEl || el.dataset.navigationNext,
          prevEl: prevEl || el.dataset.navigationPrev,
        };
      }

      el.orbitCarousel = new OrbitCarousel(el, options);
    });
  };

  // Auto-init on DOMContentLoaded
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        OrbitCarousel.autoInit();
      });
    } else {
      // DOM already loaded
      setTimeout(function () {
        OrbitCarousel.autoInit();
      }, 0);
    }
  }

  return OrbitCarousel;
});
