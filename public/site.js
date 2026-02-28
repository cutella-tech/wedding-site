(() => {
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

  // Backend endpoint that forwards RSVP data to Google Apps Script.
  const RSVP_API_URL = "/api/rsvp";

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

  const createScrollCaptureManager = () => {
    const controllers = new Set();
    const DELTA_EPSILON = 0.5;

    const normalizeWheelDelta = (event) => {
      let { deltaY } = event;
      if (event.deltaMode === 1) {
        deltaY *= 16;
      } else if (event.deltaMode === 2) {
        deltaY *= window.innerHeight || 800;
      }
      return deltaY;
    };

    const getOrderedControllers = () =>
      Array.from(controllers).sort((a, b) => (b.priority || 0) - (a.priority || 0));

    const processDelta = (deltaY, originalEvent) => {
      if (!Number.isFinite(deltaY) || Math.abs(deltaY) < DELTA_EPSILON) {
        return false;
      }

      const controller = getOrderedControllers().find((candidate) => {
        if (typeof candidate.isEnabled === "function" && !candidate.isEnabled()) {
          return false;
        }
        return typeof candidate.shouldHandle === "function" && candidate.shouldHandle(deltaY);
      });

      if (!controller) {
        return false;
      }

      const consumedDelta =
        typeof controller.consume === "function" ? controller.consume(deltaY) : 0;
      if (!Number.isFinite(consumedDelta) || Math.abs(consumedDelta) < DELTA_EPSILON) {
        return false;
      }

      if (originalEvent && typeof originalEvent.preventDefault === "function") {
        originalEvent.preventDefault();
      }

      const remainder = deltaY - consumedDelta;
      if (Math.abs(remainder) >= DELTA_EPSILON) {
        window.scrollBy({ top: remainder, behavior: "auto" });
      }

      return true;
    };

    window.addEventListener(
      "wheel",
      (event) => {
        if (event.ctrlKey) {
          return;
        }
        processDelta(normalizeWheelDelta(event), event);
      },
      { passive: false }
    );

    let lastTouchY = null;
    window.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length !== 1) {
          lastTouchY = null;
          return;
        }
        lastTouchY = event.touches[0].clientY;
      },
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      (event) => {
        if (event.touches.length !== 1 || lastTouchY === null) {
          return;
        }
        const currentY = event.touches[0].clientY;
        const deltaY = lastTouchY - currentY;
        processDelta(deltaY, event);
        lastTouchY = currentY;
      },
      { passive: false }
    );

    const resetTouchState = () => {
      lastTouchY = null;
    };
    window.addEventListener("touchend", resetTouchState, { passive: true });
    window.addEventListener("touchcancel", resetTouchState, { passive: true });

    return {
      register(controller) {
        controllers.add(controller);
        return () => {
          controllers.delete(controller);
        };
      },
    };
  };

  const scrollCaptureManager = createScrollCaptureManager();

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
    const dressCodeContainer = highlightRoot.querySelector("[data-highlight-dresscode-container]");
    const dressCodeDisplay = highlightRoot.querySelector("[data-highlight-dresscode-display]");
    const ctaButton = highlightRoot.querySelector("[data-highlight-cta-display]");
    const navContainer = highlightRoot.querySelector("[data-highlight-nav]");
    const navItems = navContainer ? Array.from(navContainer.querySelectorAll("[data-highlight-item]")) : [];

    if (!displayImage || !headingDisplay || !descriptionDisplay || !navContainer || !navItems.length) {
      return;
    }

    let currentIndex = -1;
    let interactionProgress = 0;
    const SCROLL_THRESHOLD = 260; // 50% as fast as the previous interaction speed
    const PROGRESS_EPSILON = 0.0001;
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

      // Show/hide dress code row under the venue pin
      if (dressCodeContainer) {
        const dressCode = item.dataset.highlightDressCode || "";
        const showDressCode = Boolean(dressCode && item.dataset.highlightShowLocation !== "false");
        dressCodeContainer.classList.toggle("is-hidden", !showDressCode);
        if (showDressCode && dressCodeDisplay) {
          dressCodeDisplay.textContent = dressCode;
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

    const isHomeSectionActive = () => !homeSection || homeSection.classList.contains("is-active");

    // Start interaction once the full component is visible in the viewport.
    const isFullyInViewport = () => {
      if (!isHomeSectionActive()) {
        return false;
      }
      const rect = highlightRoot.getBoundingClientRect();
      const topBoundary = siteHeader ? siteHeader.getBoundingClientRect().bottom : 0;
      return rect.top >= topBoundary && rect.bottom <= window.innerHeight;
    };

    const isInternallyScrolling = () =>
      interactionProgress > PROGRESS_EPSILON && interactionProgress < MAX_PROGRESS - PROGRESS_EPSILON;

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

    // Register with the global scroll-capture manager so movement stays coherent
    // even during large inertial swipes and across direction changes.
    scrollCaptureManager.register({
      priority: 100,
      isEnabled: isHomeSectionActive,
      shouldHandle: (deltaY) => {
        if (deltaY === 0) {
          return false;
        }

        if (isInternallyScrolling()) {
          return true;
        }

        if (!isFullyInViewport()) {
          return false;
        }

        if (deltaY > 0) {
          return interactionProgress < MAX_PROGRESS - PROGRESS_EPSILON;
        }

        return interactionProgress > PROGRESS_EPSILON;
      },
      consume: (deltaY) => {
        const previousProgress = interactionProgress;
        const nextProgress = clamp(previousProgress + (deltaY / SCROLL_THRESHOLD), 0, MAX_PROGRESS);
        applyInteractionProgress(nextProgress);
        return (nextProgress - previousProgress) * SCROLL_THRESHOLD;
      },
    });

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

  const animateSectionTitle = (section) => {
    if (!section) {
      return;
    }

    const title = section.querySelector(".section-title, .gifts-note-heading");
    if (!title) {
      return;
    }

    const headingText = (title.textContent || "").trim();
    const charCount = headingText.length;
    const explicitDuration = Number(title.getAttribute("data-write-duration"));
    const durationMs = Number.isFinite(explicitDuration) && explicitDuration > 0
      ? explicitDuration
      : Math.min(4000, Math.max(1000, charCount * 70));
    title.style.setProperty("--write-duration", `${durationMs}ms`);

    title.classList.add("write-once");
    title.classList.remove("is-writing");
    // Force style flush so animation starts when class is added below.
    void title.offsetWidth;
    title.classList.add("is-writing");

    title.addEventListener(
      "animationend",
      () => {
        title.classList.remove("is-writing");
        title.style.clipPath = "inset(0 0 0 0)";
      },
      { once: true }
    );
  };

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

    animateSectionTitle(nextSection);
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

  const thingsTabsRoot = document.querySelector("[data-things-tabs-root]");
  if (thingsTabsRoot) {
    const tabs = Array.from(thingsTabsRoot.querySelectorAll("[data-things-tab]"));
    const panels = Array.from(thingsTabsRoot.querySelectorAll("[data-things-panel]"));
    const panelByName = new Map(panels.map((panel) => [panel.dataset.thingsPanel, panel]));

    const setActiveThingsTab = (name, options = {}) => {
      const { focusTab = false } = options;

      tabs.forEach((tab) => {
        const isActive = tab.dataset.thingsTab === name;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-selected", isActive ? "true" : "false");
        tab.tabIndex = isActive ? 0 : -1;
        if (isActive && focusTab) {
          tab.focus();
        }
      });

      panels.forEach((panel) => {
        const isActive = panel.dataset.thingsPanel === name;
        panel.classList.toggle("is-active", isActive);
        panel.hidden = !isActive;
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const name = tab.dataset.thingsTab;
        if (!name) {
          return;
        }
        setActiveThingsTab(name);
      });

      tab.addEventListener("keydown", (event) => {
        const key = event.key;
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(key)) {
          return;
        }

        const currentIndex = tabs.indexOf(tab);
        if (currentIndex < 0) {
          return;
        }

        let nextIndex = currentIndex;
        if (key === "ArrowRight") {
          nextIndex = (currentIndex + 1) % tabs.length;
        } else if (key === "ArrowLeft") {
          nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        } else if (key === "Home") {
          nextIndex = 0;
        } else if (key === "End") {
          nextIndex = tabs.length - 1;
        }

        event.preventDefault();
        const nextTab = tabs[nextIndex];
        if (!nextTab) {
          return;
        }

        const name = nextTab.dataset.thingsTab;
        if (!name) {
          return;
        }
        setActiveThingsTab(name, { focusTab: true });
      });
    });

    const initiallySelected = tabs.find((tab) => tab.getAttribute("aria-selected") === "true");
    const initialName = initiallySelected?.dataset.thingsTab || tabs[0]?.dataset.thingsTab;
    if (initialName) {
      setActiveThingsTab(initialName);
    }

    // Ensure each tab points to a real panel.
    tabs.forEach((tab) => {
      const panelName = tab.dataset.thingsTab;
      const panel = panelName ? panelByName.get(panelName) : null;
      if (!panel) {
        return;
      }
      const panelId = panel.id;
      if (panelId) {
        tab.setAttribute("aria-controls", panelId);
      }
    });
  }

  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  faqItems.forEach((faqItem) => {
    faqItem.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      if (target.closest("summary")) {
        return;
      }

      if (target.closest("button, a, input, select, textarea, label")) {
        return;
      }

      faqItem.open = !faqItem.open;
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
    const additionalGuestFields = rsvpForm.querySelector("#additional-guest-fields");
    const additionalGuestRadios = rsvpForm.querySelectorAll('input[name="additionalGuest"]');
    const additionalFirstName = rsvpForm.querySelector("#additionalFirstName");
    const additionalLastName = rsvpForm.querySelector("#additionalLastName");
    const messageToggle = rsvpForm.querySelector("#message-toggle");
    const messageFields = rsvpForm.querySelector("#message-fields");
    const messageTextarea = rsvpForm.querySelector("#message");
    const submitButton = rsvpForm.querySelector(".submit-button");

    const getTrimmedFormValue = (formData, key) => String(formData.get(key) || "").trim();

    const normalizeAttendingValue = (value) => {
      const normalized = String(value || "").trim().toLowerCase();
      if (["yes", "y", "accept", "joyfully accept", "going", "attending"].includes(normalized)) {
        return "yes";
      }
      if (["no", "n", "decline", "regretfully decline", "not attending"].includes(normalized)) {
        return "no";
      }
      throw new Error("Please choose whether you are attending.");
    };

    const buildRsvpPayload = (formData) => {
      const attending = normalizeAttendingValue(formData.get("attending"));
      const guests = [];
      const includeAdditionalGuest = getTrimmedFormValue(formData, "additionalGuest").toLowerCase() === "yes";

      const primaryGuest = {
        firstName: getTrimmedFormValue(formData, "firstName"),
        lastName: getTrimmedFormValue(formData, "lastName"),
        email: getTrimmedFormValue(formData, "email"),
        dietary: getTrimmedFormValue(formData, "dietary"),
        transportHelp: getTrimmedFormValue(formData, "transportHelp"),
        message: getTrimmedFormValue(formData, "message"),
        attending,
        isAdditionalGuest: false,
      };

      guests.push(primaryGuest);

      if (includeAdditionalGuest) {
        const additionalGuest = {
          firstName: getTrimmedFormValue(formData, "additionalFirstName"),
          lastName: getTrimmedFormValue(formData, "additionalLastName"),
          email: getTrimmedFormValue(formData, "additionalEmail"),
          dietary: getTrimmedFormValue(formData, "additionalDietary"),
          transportHelp: getTrimmedFormValue(formData, "transportHelp"),
          message: "",
          attending,
          isAdditionalGuest: true,
        };

        if (additionalGuest.firstName && additionalGuest.lastName) {
          guests.push(additionalGuest);
        }
      }

      return {
        attending,
        guests,
        submittedAt: new Date().toISOString(),
        source: "wedding-site",
      };
    };

    const setSubmitState = (isSubmitting) => {
      if (!submitButton) {
        return;
      }
      submitButton.disabled = isSubmitting;
      submitButton.textContent = isSubmitting ? "Submitting..." : "Submit RSVP";
    };

    const syncAdditionalGuestFields = () => {
      const selected = rsvpForm.querySelector('input[name="additionalGuest"]:checked');
      const showAdditionalFields = selected?.value === "yes";

      if (additionalGuestFields) {
        additionalGuestFields.hidden = !showAdditionalFields;
      }

      if (additionalFirstName) {
        additionalFirstName.required = showAdditionalFields;
        if (!showAdditionalFields) {
          additionalFirstName.value = "";
        }
      }

      if (additionalLastName) {
        additionalLastName.required = showAdditionalFields;
        if (!showAdditionalFields) {
          additionalLastName.value = "";
        }
      }
    };

    additionalGuestRadios.forEach((radio) => {
      radio.addEventListener("change", syncAdditionalGuestFields);
    });

    if (messageToggle && messageFields) {
      messageToggle.addEventListener("click", () => {
        const isHidden = messageFields.hidden;
        messageFields.hidden = !isHidden;
        messageToggle.textContent = isHidden ? "Hide message field" : "Add a message for the couple";
        if (!isHidden && messageTextarea) {
          messageTextarea.value = "";
        }
      });
    }

    rsvpForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!RSVP_API_URL) {
        alert("RSVP integration is not configured yet.");
        return;
      }

      try {
        const formData = new FormData(rsvpForm);
        const payload = buildRsvpPayload(formData);

        setSubmitState(true);

        const response = await fetch(RSVP_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        let responseBody = null;
        try {
          responseBody = await response.json();
        } catch {
          responseBody = null;
        }

        if (!response.ok || (responseBody && responseBody.status === "error")) {
          const message = responseBody && responseBody.message ? responseBody.message : "Could not submit RSVP.";
          throw new Error(message);
        }

        alert("Thank you for your RSVP! We've received your submission.");
        rsvpForm.reset();
        syncAdditionalGuestFields();
        if (messageFields) {
          messageFields.hidden = true;
        }
        if (messageToggle) {
          messageToggle.textContent = "Add a message for the couple";
        }
      } catch (error) {
        console.error("RSVP submission failed:", error);
        alert("We couldn't record your RSVP right now. Please try again in a minute.");
      } finally {
        setSubmitState(false);
      }
    });

    syncAdditionalGuestFields();
  }
})();
