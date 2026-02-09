(() => {
  const storageKey = "introSeen";
  const hasLocalStorage =
    typeof window !== "undefined" &&
    (() => {
      try {
        const testKey = `${storageKey}-test`;
        window.localStorage.setItem(testKey, testKey);
        window.localStorage.removeItem(testKey);
        return true;
      } catch (error) {
        return false;
      }
    })();
  const markIntroSeen = () => {
    if (!hasLocalStorage) {
      return;
    }
    try {
      window.localStorage.setItem(storageKey, "true");
    } catch (error) {
      // ignore
    }
  };

  class CoupleCarousel {
    constructor(root) {
      this.root = root;
      this.container = root.querySelector('.couple-carousel-container');
      this.track = root.querySelector('[data-carousel-track]');
      this.slides = root.querySelectorAll('.couple-carousel-slide');
      this.dots = root.querySelectorAll('.couple-carousel-dot');
      this.currentSlide = 0;
      this.totalSlides = this.slides.length;
      this.isUserInteracting = false;
      this.interactionTimeout = null;

      this.init();
    }

    init() {
      this.setupEventListeners();
      this.setupScrollDetection();
      this.setupIntersectionObserver();
    }

    setupEventListeners() {
      // Dot navigation
      this.dots.forEach(dot => {
        dot.addEventListener('click', (e) => {
          const slideIndex = parseInt(e.target.dataset.slide);
          this.startInteraction();
          this.goToSlide(slideIndex);
        });
      });

      // Keyboard navigation
      this.root.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          this.startInteraction();
          this.prevSlide();
        } else if (e.key === 'ArrowRight') {
          this.startInteraction();
          this.nextSlide();
        }
      });

      // Sync dots with horizontal scroll
      let isScrolling;
      this.container.addEventListener('scroll', () => {
        window.clearTimeout(isScrolling);
        isScrolling = setTimeout(() => {
          const slideWidth = this.container.offsetWidth;
          const newSlide = Math.round(this.container.scrollLeft / slideWidth);
          if (newSlide !== this.currentSlide && newSlide >= 0 && newSlide < this.totalSlides) {
            this.currentSlide = newSlide;
            this.updateActiveStates();
          }
        }, 66);
      }, { passive: true });

      // Detect user interaction to pause auto-scroll-sync
      const interactionEvents = ['touchstart', 'mousedown', 'wheel'];
      interactionEvents.forEach(event => {
        this.container.addEventListener(event, () => this.startInteraction(), { passive: true });
      });
    }

    startInteraction() {
      this.isUserInteracting = true;
      window.clearTimeout(this.interactionTimeout);
      this.interactionTimeout = setTimeout(() => {
        this.isUserInteracting = false;
      }, 3000); // Resume auto-sync after 3 seconds of no interaction
    }

    setupScrollDetection() {
      let ticking = false;

      const updateSlide = () => {
        // Only update from page scroll if the carousel is in view and not being manually interacted with
        if (!this.isUserInteracting) {
          const scrollProgress = this.getScrollProgress();
          const newSlide = Math.min(this.totalSlides - 1, Math.floor(scrollProgress * this.totalSlides));

          if (newSlide !== this.currentSlide && newSlide >= 0 && newSlide < this.totalSlides) {
            this.goToSlide(newSlide, false); // false = no smooth transition for scroll sync
          }
        }

        ticking = false;
      };

      const requestScrollUpdate = () => {
        if (!ticking) {
          requestAnimationFrame(updateSlide);
          ticking = true;
        }
      };

      // Throttle scroll events
      window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    }

    setupIntersectionObserver() {
      const options = {
        root: this.container,
        threshold: 0.5
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const slideIndex = parseInt(entry.target.dataset.slide);
            if (this.isUserInteracting) {
              this.currentSlide = slideIndex;
              this.updateActiveStates();
            }
          }
        });
      }, options);

      this.slides.forEach(slide => observer.observe(slide));
    }

    getScrollProgress() {
      const carouselRect = this.root.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const elementTop = carouselRect.top;
      const elementHeight = carouselRect.height;

      // Calculate how far through the carousel we are (0 to 1)
      // 0 = carousel top is at bottom of viewport
      // 1 = carousel bottom is at top of viewport
      const progress = (windowHeight - elementTop) / (windowHeight + elementHeight);
      return Math.max(0, Math.min(1, progress));
    }

    goToSlide(slideIndex, smooth = true) {
      if (slideIndex < 0 || slideIndex >= this.totalSlides) return;

      this.currentSlide = slideIndex;
      const slideWidth = this.container.offsetWidth;

      this.container.scrollTo({
        left: slideIndex * slideWidth,
        behavior: smooth ? 'smooth' : 'auto'
      });

      // Update active states
      this.updateActiveStates();
    }

    updateActiveStates() {
      // Update slides
      this.slides.forEach((slide, index) => {
        slide.classList.toggle('is-active', index === this.currentSlide);
      });

      // Update dots
      this.dots.forEach((dot, index) => {
        dot.classList.toggle('is-active', index === this.currentSlide);
      });
    }

    nextSlide() {
      const nextIndex = (this.currentSlide + 1) % this.totalSlides;
      this.goToSlide(nextIndex);
    }

    prevSlide() {
      const prevIndex = (this.currentSlide - 1 + this.totalSlides) % this.totalSlides;
      this.goToSlide(prevIndex);
    }
  }

  const rootStyle = document.documentElement.style;
  const siteHeader = document.querySelector(".site-header");
  const syncViewportLayoutVars = () => {
    const headerHeight = siteHeader ? siteHeader.getBoundingClientRect().height : 0;
    rootStyle.setProperty("--site-header-height", `${Math.max(0, headerHeight)}px`);
  };

  syncViewportLayoutVars();
  window.addEventListener(
    "resize",
    () => {
      window.requestAnimationFrame(syncViewportLayoutVars);
    },
    { passive: true }
  );
  window.addEventListener("load", syncViewportLayoutVars);
  if (siteHeader && "ResizeObserver" in window) {
    const headerObserver = new ResizeObserver(syncViewportLayoutVars);
    headerObserver.observe(siteHeader);
  }

  const initializeHighlightSeries = (highlightRoot) => {
    if (!highlightRoot) {
      return;
    }
    const homeSection = highlightRoot.closest('[data-section="home"]');
    const displayImage = highlightRoot.querySelector("[data-highlight-image-display]");
    const imageFrame = highlightRoot.querySelector("[data-highlight-image-frame]");
    const mapFrame = highlightRoot.querySelector("[data-highlight-map-frame]");
    const headingDisplay = highlightRoot.querySelector("[data-highlight-heading-display]");
    const descriptionDisplay = highlightRoot.querySelector("[data-highlight-description-display]");
    const locationDisplay = highlightRoot.querySelector("[data-highlight-location-display]");
    const venueContainer = highlightRoot.querySelector("[data-highlight-venue-container]");
    const ctaButton = highlightRoot.querySelector("[data-highlight-cta-display]");
    const navContainer = highlightRoot.querySelector("[data-highlight-nav]");
    const navItems = navContainer ? Array.from(navContainer.querySelectorAll("[data-highlight-item]")) : [];

    if (!displayImage || !headingDisplay || !descriptionDisplay || !navContainer || !navItems.length) {
      return;
    }

    let currentIndex = -1;
    let interactionProgress = 0;
    const SCROLL_THRESHOLD = 130; // 30% slower than the original 100px threshold
    const ZOOM_STAGE_SIZE = 1;
    const CONTENT_STAGE_SIZE = Math.max(1, navItems.length - 1);
    const MAX_PROGRESS = ZOOM_STAGE_SIZE + CONTENT_STAGE_SIZE + ZOOM_STAGE_SIZE;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    navItems.forEach((navItem) => {
      const label = navItem.textContent.trim();
      navItem.dataset.dotLabel = label;
      navItem.setAttribute("aria-label", label);
      navItem.textContent = "";

      const labelSpan = document.createElement("span");
      labelSpan.className = "highlight-series-nav-text";
      labelSpan.textContent = label;

      const dotSpan = document.createElement("span");
      dotSpan.className = "highlight-series-nav-dot";
      dotSpan.setAttribute("aria-hidden", "true");

      navItem.append(labelSpan, dotSpan);
    });

    const normalizeWheelDelta = (event) => {
      let { deltaY } = event;
      if (event.deltaMode === 1) {
        deltaY *= 16;
      } else if (event.deltaMode === 2) {
        deltaY *= window.innerHeight || 800;
      }
      return deltaY;
    };

    const updateDotMotion = (virtualIndex) => {
      navItems.forEach((navItem, i) => {
        const proximity = Math.max(0, 1 - Math.abs(i - virtualIndex));
        const scale = 0.84 + proximity * 0.32;
        const opacity = 0.42 + proximity * 0.58;
        navItem.style.setProperty("--nav-proximity", proximity.toFixed(3));
        navItem.style.transform = `scale(${scale})`;
        navItem.style.opacity = opacity.toFixed(3);
      });
    };

    const setActiveItem = (index) => {
      if (index < 0 || index >= navItems.length) {
        return;
      }

      if (index === currentIndex) {
        navItems.forEach((navItem, i) => {
          navItem.classList.toggle("is-active", i === index);
        });
        return;
      }

      currentIndex = index;
      const item = navItems[index];

      navItems.forEach((navItem, i) => {
        navItem.classList.toggle("is-active", i === index);
      });

      // Check content type (image or map)
      const contentType = item.dataset.highlightType || "image";

      if (contentType === "map") {
        // Show map, hide image
        if (imageFrame) imageFrame.style.display = "none";
        if (mapFrame) mapFrame.style.display = "block";
      } else {
        // Show image, hide map
        if (imageFrame) imageFrame.style.display = "block";
        if (mapFrame) mapFrame.style.display = "none";

        // Update image
        const imageSrc = item.dataset.highlightImage;
        if (imageSrc && displayImage.src !== imageSrc) {
          displayImage.src = imageSrc;
        }
      }

      // Update text content
      const heading = item.dataset.highlightHeading;
      if (heading) {
        headingDisplay.textContent = heading;
      }

      const description = item.dataset.highlightDescription;
      if (description) {
        descriptionDisplay.innerHTML = description;
      }

      // Show/hide venue location container based on attribute
      if (venueContainer) {
        const showLocation = item.dataset.highlightShowLocation !== "false";
        venueContainer.classList.toggle("is-hidden", !showLocation);

        // Update location text only if showing
        if (showLocation && locationDisplay) {
          const location = item.dataset.highlightLocation;
          if (location) {
            locationDisplay.textContent = location;
          }
        }
      }

      // Update CTA button text and target
      if (ctaButton) {
        const ctaText = item.dataset.highlightCta;
        const ctaTarget = item.dataset.highlightCtaTarget;

        if (ctaText) {
          ctaButton.textContent = ctaText;
        }

        if (ctaTarget) {
          if (ctaTarget.startsWith("external:")) {
            // External link
            ctaButton.dataset.target = "";
            ctaButton.dataset.externalUrl = ctaTarget.replace("external:", "");
          } else {
            // Internal section
            ctaButton.dataset.target = ctaTarget;
            delete ctaButton.dataset.externalUrl;
          }
        }
      }
    };

    const applyInteractionProgress = (progress) => {
      interactionProgress = clamp(progress, 0, MAX_PROGRESS);

      const contentStart = ZOOM_STAGE_SIZE;
      const contentEnd = ZOOM_STAGE_SIZE + CONTENT_STAGE_SIZE;
      let zoomProgress = 0;
      let virtualIndex = 0;

      if (interactionProgress <= contentStart) {
        zoomProgress = interactionProgress / ZOOM_STAGE_SIZE;
        virtualIndex = 0;
      } else if (interactionProgress <= contentEnd) {
        zoomProgress = 1;
        const contentProgress = (interactionProgress - contentStart) / CONTENT_STAGE_SIZE;
        virtualIndex = contentProgress * (navItems.length - 1);
      } else {
        zoomProgress = 1 - ((interactionProgress - contentEnd) / ZOOM_STAGE_SIZE);
        virtualIndex = navItems.length - 1;
      }

      zoomProgress = clamp(zoomProgress, 0, 1);
      highlightRoot.style.setProperty("--highlight-zoom", zoomProgress.toFixed(4));
      if (homeSection) {
        homeSection.style.setProperty("--home-highlight-zoom", zoomProgress.toFixed(4));
      }
      updateDotMotion(virtualIndex);
      setActiveItem(Math.round(virtualIndex));
    };

    // Start interaction once the full component is visible in the viewport.
    const isFullyInViewport = () => {
      const rect = highlightRoot.getBoundingClientRect();
      const topBoundary = siteHeader ? siteHeader.getBoundingClientRect().bottom : 0;
      return rect.top >= topBoundary && rect.bottom <= window.innerHeight;
    };

    // Handle wheel events on window:
    // - zoom phases move with normal page scroll
    // - content phase captures scroll and drives dot progression
    const handleWheel = (e) => {
      if (e.ctrlKey) {
        return;
      }

      const deltaY = normalizeWheelDelta(e);
      const contentStart = ZOOM_STAGE_SIZE;
      const contentEnd = ZOOM_STAGE_SIZE + CONTENT_STAGE_SIZE;

      if (!isFullyInViewport()) {
        return; // Let page scroll normally
      }

      const atTopBoundary = interactionProgress <= 0.0001;
      const atBottomBoundary = interactionProgress >= MAX_PROGRESS - 0.0001;
      if ((deltaY < 0 && atTopBoundary) || (deltaY > 0 && atBottomBoundary)) {
        return;
      }

      const previousProgress = interactionProgress;
      const deltaProgress = deltaY / SCROLL_THRESHOLD;
      const nextProgress = clamp(previousProgress + deltaProgress, 0, MAX_PROGRESS);

      // Capture only inside the content band. Crossing into/out of zoom bands
      // intentionally allows native page scroll to continue.
      const wasInsideContentBand = previousProgress >= contentStart && previousProgress <= contentEnd;
      const staysInsideContentBand = nextProgress >= contentStart && nextProgress <= contentEnd;
      if (wasInsideContentBand && staysInsideContentBand) {
        e.preventDefault();
      }

      applyInteractionProgress(nextProgress);
    };

    // Click navigation dots: jump into expanded state for that item.
    navItems.forEach((navItem, index) => {
      navItem.addEventListener("click", () => {
        const contentProgress = ZOOM_STAGE_SIZE + ((index / Math.max(1, navItems.length - 1)) * CONTENT_STAGE_SIZE);
        applyInteractionProgress(contentProgress);
      });
    });

    // Handle CTA button clicks for external links
    if (ctaButton) {
      ctaButton.addEventListener("click", (e) => {
        const externalUrl = ctaButton.dataset.externalUrl;
        if (externalUrl) {
          e.preventDefault();
          e.stopPropagation();
          window.open(externalUrl, "_blank", "noopener,noreferrer");
        }
      });
    }

    // Listen on window to capture once section is fully visible.
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("resize", () => applyInteractionProgress(interactionProgress), { passive: true });

    // Start collapsed.
    applyInteractionProgress(0);
  };

  const highlightRoot = document.querySelector("[data-highlight-root]");
  initializeHighlightSeries(highlightRoot);

  const carouselRoot = document.querySelector('[data-carousel-root]');
  if (carouselRoot) {
    new CoupleCarousel(carouselRoot);
  }

  const sections = Array.from(document.querySelectorAll("[data-section]"));
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const triggers = Array.from(document.querySelectorAll("[data-target]"));
  const sectionMap = new Map(sections.map((section) => [section.dataset.section, section]));

  const setActiveSection = (target, options = {}) => {
    const { updateHash = true, focus = true } = options;
    const nextSection = sectionMap.get(target);
    if (!nextSection) {
      return;
    }

    sections.forEach((section) => {
      section.classList.toggle("is-active", section === nextSection);
    });

    navLinks.forEach((link) => {
      const isActive = link.dataset.target === target;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (updateHash) {
      history.replaceState(null, "", `#${target}`);
    }

    if (focus) {
      nextSection.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      const target = trigger.dataset.target;
      if (!target) {
        return;
      }
      event.preventDefault();
      setActiveSection(target);
    });
  });

  const initialTarget = window.location.hash.replace("#", "") || "home";
  setActiveSection(initialTarget, { updateHash: false, focus: false });

  const slider = document.querySelector("[data-hero-slider]");
  if (slider) {
    const track = slider.querySelector("[data-hero-track]");
    if (track) {
      const originalSlides = Array.from(track.children);
      if (originalSlides.length > 1) {
        originalSlides.forEach((slide) => {
          track.appendChild(slide.cloneNode(true));
        });

        const updateMetrics = () => {
          const sliderWidth = slider.getBoundingClientRect().width;
          const slideWidth = originalSlides[0].getBoundingClientRect().width;
          const baseWidth = originalSlides.reduce((total, slide) => total + slide.getBoundingClientRect().width, 0);

          if (!slideWidth || !baseWidth) {
            return;
          }

          const offset = 0;
          track.style.setProperty("--hero-offset", `${offset}px`);
          track.style.setProperty("--marquee-distance", `${baseWidth}px`);

          const pixelsPerSecond = 120;
          const duration = baseWidth / pixelsPerSecond;
          track.style.setProperty("--marquee-duration", `${duration}s`);
        };

        updateMetrics();

        window.addEventListener("resize", () => {
          window.requestAnimationFrame(updateMetrics);
        });
      }
    }
  }

  const intro = document.querySelector("[data-intro]");
  const introResetBtn = document.querySelector("[data-intro-reset]");
  if (intro) {
    const monogram = document.querySelector(".hero-monogram");
    const root = document.documentElement;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const introDurationMs = 4200;
    const introDelayMs = 0;
    let introStarted = false;
    let introFinished = false;
    const introSeen = hasLocalStorage && window.localStorage.getItem(storageKey) === "true";

    const updateSealPosition = () => {
      if (!monogram) {
        return;
      }
      const rect = monogram.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const viewportCenterX = window.innerWidth / 2;
      const viewportCenterY = window.innerHeight / 2;
      const focusCenterX = centerX;
      const focusCenterY = centerY - window.innerHeight * 0.18;
      const panFactor = 1;
      const panX = (focusCenterX - viewportCenterX) * panFactor;
      const panY = (focusCenterY - viewportCenterY) * panFactor;
      root.style.setProperty("--seal-center-x", `${centerX}px`);
      root.style.setProperty("--seal-center-y", `${centerY}px`);
      root.style.setProperty("--open-center-x", `${viewportCenterX}px`);
      root.style.setProperty("--open-center-y", `${viewportCenterY}px`);
      root.style.setProperty("--intro-pan-x", `${panX}px`);
      root.style.setProperty("--intro-pan-y", `${panY}px`);
    };

    const finishIntro = () => {
      if (introFinished) {
        return;
      }
      introFinished = true;
      markIntroSeen();
      intro.classList.add("is-hidden");
      document.body.classList.remove("intro-lock", "intro-active", "intro-animating");
    };

    const startIntro = () => {
      if (introStarted) {
        return;
      }
      introStarted = true;

      if (prefersReducedMotion) {
        finishIntro();
        return;
      }

      intro.classList.add("is-animated");
      document.body.classList.add("intro-animating");
      intro.addEventListener(
        "animationend",
        (event) => {
          if (event.target === intro) {
            finishIntro();
          }
        },
        { once: true }
      );
      window.setTimeout(finishIntro, introDurationMs + introDelayMs + 400);
    };

    const shouldSkipIntro = introSeen || prefersReducedMotion;

    if (shouldSkipIntro) {
      finishIntro();
    } else {
      document.body.classList.add("intro-lock", "intro-active");
      updateSealPosition();
      window.requestAnimationFrame(updateSealPosition);
      window.setTimeout(updateSealPosition, 200);

      window.addEventListener("resize", () => {
        window.requestAnimationFrame(updateSealPosition);
      });
      window.addEventListener("load", updateSealPosition);
      intro.addEventListener("click", startIntro, { once: true });
      intro.addEventListener("touchend", startIntro, { once: true });
      intro.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          startIntro();
        }
      });
    }

    if (introResetBtn) {
      introResetBtn.addEventListener("click", () => {
        if (hasLocalStorage) {
          try {
            window.localStorage.removeItem(storageKey);
          } catch (error) {
            // ignore
          }
        }
        window.location.reload();
      });
    }
  }

  const countdownRoot = document.querySelector("[data-countdown-root]");
  if (countdownRoot) {
    const updateCountdown = () => {
      const targetDate = new Date("2027-08-21T00:00:00-04:00");
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      const totalSeconds = Math.max(0, Math.floor(diff / 1000));

      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      const setValue = (key, value) => {
        const el = countdownRoot.querySelector(`[data-countdown="${key}"]`);
        if (el) {
          el.textContent = value.toString();
        }
      };

      setValue("days", days);
      setValue("hours", hours);
      setValue("minutes", minutes);
      setValue("seconds", seconds);
    };

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  }

  const year = document.querySelector("[data-year]");
  if (year) {
    year.textContent = new Date().getFullYear().toString();
  }

  const rsvpForm = document.querySelector("#rsvp-form");
  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (event) => {
      event.preventDefault();
      alert("Thank you for your RSVP! This form is stored locally for now.");
      rsvpForm.reset();
    });
  }
})();
