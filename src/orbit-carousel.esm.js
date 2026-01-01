/**
 * OrbitCarousel v1.1.0
 
 */

// ============================================
// ANIMATION PRESETS
// ============================================
const ANIMATIONS = {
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
const LAYOUTS = {
  orbit: "orbit", // Thumbnails rotate around center (original behavior)
  static: "static", // Thumbnails stay fixed, active one scales up (tab/clock view)
};

// ============================================
// ORBIT CAROUSEL CLASS
// ============================================
class OrbitCarousel {
  constructor(element, options = {}) {
    // Accept both selector string and DOM element (for React refs)
    this.el =
      typeof element === "string" ? document.querySelector(element) : element;

    if (!this.el) {
      console.error("OrbitCarousel: Container element not found");
      return;
    }

    // Default options
    this.params = {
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
      ...options,
    };

    // Validate layout
    if (!LAYOUTS[this.params.layout]) {
      console.warn(
        `OrbitCarousel: Invalid layout "${this.params.layout}", defaulting to "orbit"`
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
  _init() {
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
  }

  _findElements() {
    this.wrapperEl = this.el.querySelector("." + this.params.wrapperClass);

    if (!this.wrapperEl) {
      // Create wrapper if not exists
      this.wrapperEl = document.createElement("div");
      this.wrapperEl.className = this.params.wrapperClass;

      // Move all slides into wrapper
      const slides = this.el.querySelectorAll("." + this.params.slideClass);
      slides.forEach((slide) => this.wrapperEl.appendChild(slide));
      this.el.insertBefore(this.wrapperEl, this.el.firstChild);
    }
  }

  _discoverSlides() {
    const slideEls = this.wrapperEl.querySelectorAll(
      "." + this.params.slideClass
    );
    this.slides = [];

    slideEls.forEach((el, index) => {
      const thumbEl = el.querySelector(this.params.thumbSelector);
      const contentEl = el.querySelector(this.params.contentSelector);

      this.slides.push({
        el: el,
        index: index,
        thumbEl: thumbEl,
        contentEl: contentEl,
        thumbHTML: thumbEl ? thumbEl.innerHTML : "",
        contentHTML: contentEl ? contentEl.innerHTML : el.innerHTML,
      });
    });

    this._emit("slidesFound", this.slides);
  }

  _createStructure() {
    // Hide original wrapper
    this.wrapperEl.style.display = "none";

    // Create orbit structure
    this.orbitEl = document.createElement("div");
    this.orbitEl.className = "orbit-carousel-inner";

    // Add layout mode class
    this.orbitEl.classList.add(`orbit-layout-${this.params.layout}`);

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
  }

  _createThumbs() {
    this.thumbElements = [];
    this.thumbsEl.innerHTML = "";

    this.slides.forEach((slide, index) => {
      const wrapper = document.createElement("div");
      wrapper.className = "orbit-thumb-wrapper";
      wrapper.setAttribute("data-index", String(index));

      const thumb = document.createElement("div");
      thumb.className = "orbit-thumb";
      thumb.innerHTML = slide.thumbHTML;

      // Click handler
      thumb.addEventListener("click", () => {
        if (!this.isAnimating && index !== this.activeIndex) {
          this.slideTo(index);
        }
      });

      // Hover effects (only for non-active thumbs)
      thumb.addEventListener("mouseenter", () => {
        if (index !== this.activeIndex) {
          if (this.params.layout === "static") {
            // In static mode, slight scale on hover
            thumb.style.transform = "scale(1.1)";
          } else {
            // In orbit mode, add scale to existing transform
            thumb.style.transform = thumb.style.transform + " scale(1.1)";
          }
        }
      });

      thumb.addEventListener("mouseleave", () => {
        this._updateThumbTransform(index);
      });

      wrapper.appendChild(thumb);
      this.thumbsEl.appendChild(wrapper);
      this.thumbElements.push({ wrapper, thumb });
    });
  }

  // ============================================
  // DIMENSIONS
  // ============================================
  _updateDimensions() {
    const isMobile = window.innerWidth < 768;

    // Check breakpoints
    let breakpointParams = {};
    if (this.params.breakpoints) {
      const sortedBreakpoints = Object.keys(this.params.breakpoints)
        .map(Number)
        .sort((a, b) => a - b);

      for (const bp of sortedBreakpoints) {
        if (window.innerWidth >= bp) {
          breakpointParams = {
            ...breakpointParams,
            ...this.params.breakpoints[bp],
          };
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
    const containerSize = this.dims.radius * 2 + 120;
    this.orbitEl.style.width = `${containerSize}px`;
    this.orbitEl.style.height = `${containerSize}px`;

    // Update ring
    this.ringEl.style.width = `${this.dims.radius * 2}px`;
    this.ringEl.style.height = `${this.dims.radius * 2}px`;

    // Update thumb wrappers
    this.thumbElements.forEach(({ wrapper }) => {
      wrapper.style.width = `${this.dims.thumbSize}px`;
      wrapper.style.height = `${this.dims.thumbSize}px`;
      wrapper.style.top = `calc(50% - ${this.dims.thumbSize / 2}px)`;
      wrapper.style.left = `calc(50% - ${this.dims.thumbSize / 2}px)`;
    });

    this._emit("resize");
  }

  // ============================================
  // NAVIGATION METHODS
  // ============================================
  slideTo(index, speed, runCallbacks = true) {
    if (this.destroyed || this.isAnimating) return this;
    if (index < 0 || index >= this.slides.length) return this;
    if (index === this.activeIndex) return this;

    speed = speed !== undefined ? speed : this.params.speed;

    this.previousIndex = this.activeIndex;
    this.activeIndex = index;
    this.isAnimating = true;

    if (runCallbacks) {
      this._emit("slideChange");
      this._emit("slideChangeTransitionStart");
    }

    this._update();

    setTimeout(() => {
      this.isAnimating = false;
      if (runCallbacks) {
        this._emit("slideChangeTransitionEnd");
      }
    }, speed);

    return this;
  }

  slideNext(speed, runCallbacks = true) {
    let nextIndex = this.activeIndex + 1;
    if (nextIndex >= this.slides.length) {
      nextIndex = this.params.loop ? 0 : this.slides.length - 1;
    }
    return this.slideTo(nextIndex, speed, runCallbacks);
  }

  slidePrev(speed, runCallbacks = true) {
    let prevIndex = this.activeIndex - 1;
    if (prevIndex < 0) {
      prevIndex = this.params.loop ? this.slides.length - 1 : 0;
    }
    return this.slideTo(prevIndex, speed, runCallbacks);
  }

  // ============================================
  // LAYOUT MODE SWITCHING
  // ============================================
  setLayout(layout) {
    if (!LAYOUTS[layout]) {
      console.warn(`OrbitCarousel: Invalid layout "${layout}"`);
      return this;
    }

    if (layout === this.params.layout) return this;

    // Remove old layout class
    this.orbitEl.classList.remove(`orbit-layout-${this.params.layout}`);

    // Set new layout
    this.params.layout = layout;

    // Add new layout class
    this.orbitEl.classList.add(`orbit-layout-${layout}`);

    // Update all thumbs
    this._updateThumbs();

    this._emit("layoutChange", layout);

    return this;
  }

  getLayout() {
    return this.params.layout;
  }

  // ============================================
  // UPDATE / RENDER
  // ============================================
  _update() {
    this._updateCenter();
    this._updateThumbs();
    this._updatePagination();
    this._updateSlideClasses();
    this._emit("update");
  }

  _updateCenter() {
    const slide = this.slides[this.activeIndex];
    if (!slide) return;

    const animation = ANIMATIONS[this.params.animation] || ANIMATIONS.spring;
    const duration = animation.duration;

    // Fade out
    this.centerEl.style.transition = "opacity 0.15s ease, transform 0.15s ease";
    this.centerEl.style.opacity = "0";
    this.centerEl.style.transform = "scale(0.95)";

    setTimeout(() => {
      // Update content
      this.centerEl.innerHTML = slide.contentHTML;

      // Fade in
      requestAnimationFrame(() => {
        this.centerEl.style.transition = `opacity ${duration}s ${animation.easing}, transform ${duration}s ${animation.easing}`;
        this.centerEl.style.opacity = "1";
        this.centerEl.style.transform = "scale(1)";
      });
    }, 150);
  }

  _updateThumbs() {
    this.thumbElements.forEach((_, index) => {
      this._updateThumbTransform(index);

      // Active state
      const { thumb, wrapper } = this.thumbElements[index];
      const isActive = index === this.activeIndex;
      thumb.classList.toggle("orbit-thumb-active", isActive);
      wrapper.classList.toggle("active", isActive);
    });
  }

  _updateThumbTransform(index) {
    const animation = ANIMATIONS[this.params.animation] || ANIMATIONS.spring;
    const total = this.slides.length;
    const { wrapper, thumb } = this.thumbElements[index];
    const isActive = index === this.activeIndex;

    // Set transition
    const transitionValue = `transform ${animation.duration}s ${animation.easing}, opacity ${animation.duration}s ${animation.easing}`;

    if (this.params.layout === "static") {
      // ============================================
      // STATIC MODE (Tab/Clock View)
      // Thumbs stay in fixed positions, active one scales
      // ============================================
      const baseRotation = (index * 360) / total;

      wrapper.style.transition = transitionValue;
      wrapper.style.transform = `rotate(${baseRotation}deg) translateY(-${this.dims.radius}px)`;

      // Counter-rotate thumb content and apply scale for active
      thumb.style.transition = transitionValue;

      if (isActive) {
        thumb.style.transform = `rotate(${-baseRotation}deg) scale(${
          this.params.activeThumbScale
        })`;
        thumb.style.opacity = "1";
        thumb.style.zIndex = "10";
      } else {
        thumb.style.transform = `rotate(${-baseRotation}deg) scale(1)`;
        thumb.style.opacity = String(this.params.inactiveThumbOpacity);
        thumb.style.zIndex = "1";
      }
    } else {
      // ============================================
      // ORBIT MODE (Original rotating behavior)
      // Active thumb rotates to top position
      // ============================================
      const rotation = ((index - this.activeIndex) * 360) / total;

      wrapper.style.transition = transitionValue;
      wrapper.style.transform = `rotate(${rotation}deg) translateY(-${this.dims.radius}px)`;

      // Counter-rotate thumb content
      thumb.style.transition = transitionValue;
      thumb.style.transform = `rotate(${-rotation}deg)`;
      thumb.style.opacity = "1";
      thumb.style.zIndex = "1";
    }
  }

  _updateSlideClasses() {
    this.slides.forEach((slide, index) => {
      slide.el.classList.toggle(
        this.params.slideActiveClass,
        index === this.activeIndex
      );
    });
  }

  // ============================================
  // PAGINATION
  // ============================================
  _initPagination() {
    const config = this.params.pagination;
    if (!config || !config.el) return;

    this.paginationEl =
      typeof config.el === "string"
        ? document.querySelector(config.el)
        : config.el;

    if (!this.paginationEl) return;

    this.paginationEl.classList.add("orbit-pagination");
    this._renderPagination();
  }

  _renderPagination() {
    if (!this.paginationEl) return;

    const config = this.params.pagination;
    const type = config.type || "bullets";

    if (type === "bullets") {
      this.paginationEl.innerHTML = this.slides
        .map((_, index) => {
          const activeClass =
            index === this.activeIndex ? " orbit-pagination-bullet-active" : "";
          return `<span class="orbit-pagination-bullet${activeClass}" data-index="${index}"></span>`;
        })
        .join("");

      if (config.clickable) {
        this.paginationEl
          .querySelectorAll(".orbit-pagination-bullet")
          .forEach((bullet) => {
            bullet.addEventListener("click", () => {
              this.slideTo(parseInt(bullet.getAttribute("data-index") || "0"));
            });
          });
      }
    } else if (type === "fraction") {
      this.paginationEl.innerHTML = `
                <span class="orbit-pagination-current">${
                  this.activeIndex + 1
                }</span>
                /
                <span class="orbit-pagination-total">${
                  this.slides.length
                }</span>
            `;
    }
  }

  _updatePagination() {
    if (!this.paginationEl) return;

    const config = this.params.pagination;
    const type = config?.type || "bullets";

    if (type === "bullets") {
      this.paginationEl
        .querySelectorAll(".orbit-pagination-bullet")
        .forEach((bullet, index) => {
          bullet.classList.toggle(
            "orbit-pagination-bullet-active",
            index === this.activeIndex
          );
        });
    } else if (type === "fraction") {
      const current = this.paginationEl.querySelector(
        ".orbit-pagination-current"
      );
      if (current) current.textContent = String(this.activeIndex + 1);
    }

    this._emit("paginationUpdate");
  }

  // ============================================
  // NAVIGATION
  // ============================================
  _initNavigation() {
    const config = this.params.navigation;
    if (!config) return;

    if (config.nextEl) {
      this.nextEl =
        typeof config.nextEl === "string"
          ? document.querySelector(config.nextEl)
          : config.nextEl;

      if (this.nextEl) {
        this._nextClickHandler = () => this.slideNext();
        this.nextEl.addEventListener("click", this._nextClickHandler);
      }
    }

    if (config.prevEl) {
      this.prevEl =
        typeof config.prevEl === "string"
          ? document.querySelector(config.prevEl)
          : config.prevEl;

      if (this.prevEl) {
        this._prevClickHandler = () => this.slidePrev();
        this.prevEl.addEventListener("click", this._prevClickHandler);
      }
    }
  }

  // ============================================
  // KEYBOARD
  // ============================================
  _initKeyboard() {
    const config = this.params.keyboard;
    if (!config) return;

    const enabled = config === true || config.enabled;
    const onlyInViewport = config.onlyInViewport !== false;

    if (enabled) {
      this._keyboardHandler = (e) => {
        if (onlyInViewport && !this._isInViewport()) return;

        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          this.slidePrev();
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          this.slideNext();
        }
      };
      document.addEventListener("keydown", this._keyboardHandler);
    }
  }

  _isInViewport() {
    const rect = this.el.getBoundingClientRect();
    return (
      rect.top < window.innerHeight &&
      rect.bottom > 0 &&
      rect.left < window.innerWidth &&
      rect.right > 0
    );
  }

  // ============================================
  // AUTOPLAY
  // ============================================
  _initAutoplay() {
    const config = this.params.autoplay;
    if (!config) return;

    const delay =
      typeof config === "object"
        ? config.delay || 3000
        : typeof config === "number"
        ? config
        : 3000;
    const pauseOnMouseEnter = config.pauseOnMouseEnter === true;
    const stopOnLastSlide = config.stopOnLastSlide === true;

    this._autoplay = {
      running: false,
      paused: false,
      delay: delay,
      stopOnLastSlide: stopOnLastSlide,
    };

    if (pauseOnMouseEnter) {
      this._mouseEnterHandler = () => {
        if (this._autoplay) this._autoplay.paused = true;
      };
      this._mouseLeaveHandler = () => {
        if (this._autoplay) this._autoplay.paused = false;
      };
      this.el.addEventListener("mouseenter", this._mouseEnterHandler);
      this.el.addEventListener("mouseleave", this._mouseLeaveHandler);
    }

    // Auto-start
    this._startAutoplay();
  }

  _startAutoplay() {
    if (this.autoplayTimer) clearInterval(this.autoplayTimer);
    if (!this._autoplay) return;

    this._autoplay.running = true;
    this._autoplay.paused = false;

    this.autoplayTimer = window.setInterval(() => {
      if (this._autoplay?.paused) return;

      if (
        this._autoplay?.stopOnLastSlide &&
        this.activeIndex === this.slides.length - 1
      ) {
        this._stopAutoplay();
        return;
      }

      this.slideNext();
    }, this._autoplay.delay);

    this._emit("autoplayStart");
  }

  _stopAutoplay() {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
    if (this._autoplay) {
      this._autoplay.running = false;
    }
    this._emit("autoplayStop");
  }

  // Autoplay public API
  get autoplay() {
    return {
      running: this._autoplay?.running || false,
      paused: this._autoplay?.paused || false,
      start: () => this._startAutoplay(),
      stop: () => this._stopAutoplay(),
      pause: () => {
        if (this._autoplay) this._autoplay.paused = true;
      },
      resume: () => {
        if (this._autoplay) this._autoplay.paused = false;
      },
    };
  }

  // ============================================
  // OBSERVER
  // ============================================
  _initObserver() {
    if (!this.params.observer) return;

    this._observer = new MutationObserver((mutations) => {
      let needsUpdate = false;
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length || mutation.removedNodes.length) {
          needsUpdate = true;
        }
      });

      if (needsUpdate) {
        this._discoverSlides();
        this._createThumbs();
        this._update();
        this._emit("observerUpdate");
      }
    });

    this._observer.observe(this.wrapperEl, {
      childList: true,
      subtree: this.params.observeParents,
    });
  }

  // ============================================
  // EVENTS
  // ============================================
  _attachEvents() {
    this._resizeHandler = () => {
      this._updateDimensions();
      this._updateThumbs();
    };
    window.addEventListener("resize", this._resizeHandler);
  }

  on(event, handler) {
    if (!this.params.on) this.params.on = {};

    const existing = this.params.on[event];
    if (!existing) {
      this.params.on[event] = handler;
    } else if (typeof existing === "function") {
      this.params.on[event] = [existing, handler];
    } else if (Array.isArray(existing)) {
      existing.push(handler);
    }
    return this;
  }

  off(event, handler) {
    if (!this.params.on?.[event]) return this;

    const existing = this.params.on[event];
    if (typeof existing === "function") {
      if (existing === handler || !handler) {
        delete this.params.on[event];
      }
    } else if (Array.isArray(existing)) {
      if (handler) {
        const index = existing.indexOf(handler);
        if (index > -1) existing.splice(index, 1);
      } else {
        delete this.params.on[event];
      }
    }
    return this;
  }

  _emit(event, ...args) {
    if (this.params.on?.[event]) {
      const handler = this.params.on[event];
      if (typeof handler === "function") {
        handler.apply(this, args);
      } else if (Array.isArray(handler)) {
        handler.forEach((fn) => fn.apply(this, args));
      }
    }
  }

  // ============================================
  // DESTROY
  // ============================================
  destroy(deleteInstance = true) {
    if (this.destroyed) return;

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
    if (this.orbitEl?.parentNode) {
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
  }

  // ============================================
  // UPDATE PUBLIC
  // ============================================
  update() {
    this._discoverSlides();
    this._createThumbs();
    this._updateDimensions();
    this._update();
    if (this.params.pagination) this._renderPagination();
    return this;
  }

  // ============================================
  // STATIC
  // ============================================
  static get animations() {
    return ANIMATIONS;
  }

  static get layouts() {
    return LAYOUTS;
  }

  static registerAnimation(name, config) {
    ANIMATIONS[name] = config;
  }
}

// ES Module export
export default OrbitCarousel;
export { OrbitCarousel, ANIMATIONS, LAYOUTS };
