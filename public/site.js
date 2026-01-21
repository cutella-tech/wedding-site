(() => {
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
  if (intro) {
    const monogram = document.querySelector(".hero-monogram");
    const root = document.documentElement;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const introDurationMs = 4200;
    const introDelayMs = 0;
    let introStarted = false;
    let introFinished = false;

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

    document.body.classList.add("intro-lock", "intro-active");
    updateSealPosition();
    window.requestAnimationFrame(updateSealPosition);
    window.setTimeout(updateSealPosition, 200);

    if (prefersReducedMotion) {
      finishIntro();
      return;
    }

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
