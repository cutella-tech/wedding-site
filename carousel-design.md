# Interactive Image-and-Text Carousel Design

## Overview
Design specification for an interactive carousel component to be inserted in `public/index.html` at `#section-home > .section-content`, positioned immediately after the `.cta` div containing the RSVP button.

## Content Structure

### Selected Images (6 items)
1. **image-0.jpg** - "Our Beginning"
2. **image-3.jpg** - "Adventures Together"
3. **image-6.jpg** - "Finding Home"
4. **image-10.jpg** - "Everyday Moments"
5. **image-12.jpg** - "Promise of Tomorrow"
6. **image-16.jpg** - "Forever After"

### Text Content for Each Item
1. **"Our Beginning"** - "From our first hello to forever hello"
2. **"Adventures Together"** - "Collecting memories, one journey at a time"
3. **"Finding Home"** - "In each other's arms, we found where we belong"
4. **"Everyday Moments"** - "The little things that make life extraordinary"
5. **"Promise of Tomorrow"** - "Two hearts, one dream, endless possibilities"
6. **"Forever After"** - "And they lived happily ever after..."

## HTML Structure

```html
<!-- Insert after .cta div (line 128) -->
<div class="couple-carousel" data-carousel-root>
  <div class="couple-carousel-container">
    <div class="couple-carousel-track" data-carousel-track>
      <div class="couple-carousel-slide is-active" data-slide="0">
        <div class="couple-carousel-image">
          <img src="images/couple-photos/image-0.jpg" alt="Marta and Robert" loading="lazy">
        </div>
        <div class="couple-carousel-content">
          <h3 class="couple-carousel-title">Our Beginning</h3>
          <p class="couple-carousel-text">From our first hello to forever hello</p>
        </div>
      </div>
      
      <div class="couple-carousel-slide" data-slide="1">
        <div class="couple-carousel-image">
          <img src="images/couple-photos/image-3.jpg" alt="Marta and Robert" loading="lazy">
        </div>
        <div class="couple-carousel-content">
          <h3 class="couple-carousel-title">Adventures Together</h3>
          <p class="couple-carousel-text">Collecting memories, one journey at a time</p>
        </div>
      </div>
      
      <div class="couple-carousel-slide" data-slide="2">
        <div class="couple-carousel-image">
          <img src="images/couple-photos/image-6.jpg" alt="Marta and Robert" loading="lazy">
        </div>
        <div class="couple-carousel-content">
          <h3 class="couple-carousel-title">Finding Home</h3>
          <p class="couple-carousel-text">In each other's arms, we found where we belong</p>
        </div>
      </div>
      
      <div class="couple-carousel-slide" data-slide="3">
        <div class="couple-carousel-image">
          <img src="images/couple-photos/image-10.jpg" alt="Marta and Robert" loading="lazy">
        </div>
        <div class="couple-carousel-content">
          <h3 class="couple-carousel-title">Everyday Moments</h3>
          <p class="couple-carousel-text">The little things that make life extraordinary</p>
        </div>
      </div>
      
      <div class="couple-carousel-slide" data-slide="4">
        <div class="couple-carousel-image">
          <img src="images/couple-photos/image-12.jpg" alt="Marta and Robert" loading="lazy">
        </div>
        <div class="couple-carousel-content">
          <h3 class="couple-carousel-title">Promise of Tomorrow</h3>
          <p class="couple-carousel-text">Two hearts, one dream, endless possibilities</p>
        </div>
      </div>
      
      <div class="couple-carousel-slide" data-slide="5">
        <div class="couple-carousel-image">
          <img src="images/couple-photos/image-16.jpg" alt="Marta and Robert" loading="lazy">
        </div>
        <div class="couple-carousel-content">
          <h3 class="couple-carousel-title">Forever After</h3>
          <p class="couple-carousel-text">And they lived happily ever after...</p>
        </div>
      </div>
    </div>
  </div>
  
  <!-- Navigation Controls -->
  <div class="couple-carousel-nav" data-carousel-nav>
    <button class="couple-carousel-dot is-active" data-slide="0" aria-label="Slide 1"></button>
    <button class="couple-carousel-dot" data-slide="1" aria-label="Slide 2"></button>
    <button class="couple-carousel-dot" data-slide="2" aria-label="Slide 3"></button>
    <button class="couple-carousel-dot" data-slide="3" aria-label="Slide 4"></button>
    <button class="couple-carousel-dot" data-slide="4" aria-label="Slide 5"></button>
    <button class="couple-carousel-dot" data-slide="5" aria-label="Slide 6"></button>
  </div>
</div>
```

## CSS Styling Approach

### Container Styling
```css
.couple-carousel {
  margin: 80px auto;
  max-width: 100%;
  position: relative;
}

.couple-carousel-container {
  max-width: 1020px;
  margin: 0 auto;
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.couple-carousel-track {
  display: flex;
  transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: transform;
}

.couple-carousel-slide {
  flex: 0 0 100%;
  display: flex;
  flex-direction: column;
  background: var(--soft);
  min-height: 400px;
}

.couple-carousel-image {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 9;
}

.couple-carousel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.8s ease;
}

.couple-carousel-content {
  padding: 32px 40px;
  text-align: center;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.couple-carousel-title {
  font-family: var(--font-script);
  font-size: clamp(24px, 3vw, 32px);
  margin: 0 0 12px;
  color: var(--ink);
}

.couple-carousel-text {
  font-family: var(--font-serif);
  font-size: 18px;
  line-height: 1.6;
  color: var(--muted);
  margin: 0;
}

/* Navigation */
.couple-carousel-nav {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 32px;
}

.couple-carousel-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: all 0.3s ease;
}

.couple-carousel-dot.is-active {
  background: var(--ink);
  transform: scale(1.2);
}

/* Hover effects */
.couple-carousel-slide:hover .couple-carousel-image img {
  transform: scale(1.05);
}

/* Active slide transition */
.couple-carousel-slide.is-active .couple-carousel-image img {
  opacity: 1;
}

.couple-carousel-slide:not(.is-active) .couple-carousel-image img {
  opacity: 0.8;
}
```

### Responsive Design
```css
@media (max-width: 768px) {
  .couple-carousel {
    margin: 48px auto;
  }
  
  .couple-carousel-content {
    padding: 24px 20px;
  }
  
  .couple-carousel-title {
    font-size: 24px;
  }
  
  .couple-carousel-text {
    font-size: 16px;
  }
  
  .couple-carousel-nav {
    margin-top: 24px;
  }
}

@media (max-width: 480px) {
  .couple-carousel-slide {
    min-height: 320px;
  }
  
  .couple-carousel-image {
    aspect-ratio: 4 / 3;
  }
}
```

## JavaScript Behavior

### Core Functionality
```javascript
class CoupleCarousel {
  constructor(root) {
    this.root = root;
    this.track = root.querySelector('[data-carousel-track]');
    this.slides = root.querySelectorAll('.couple-carousel-slide');
    this.dots = root.querySelectorAll('[data-slide]');
    this.currentSlide = 0;
    this.totalSlides = this.slides.length;
    this.scrollThreshold = 50; // pixels for scroll detection
    
    this.init();
  }
  
  init() {
    this.setupEventListeners();
    this.setupScrollDetection();
  }
  
  setupEventListeners() {
    // Dot navigation
    this.dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        const slideIndex = parseInt(e.target.dataset.slide);
        this.goToSlide(slideIndex);
      });
    });
    
    // Keyboard navigation
    this.root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        this.prevSlide();
      } else if (e.key === 'ArrowRight') {
        this.nextSlide();
      }
    });
    
    // Touch/swipe support
    this.setupTouchEvents();
  }
  
  setupScrollDetection() {
    let ticking = false;
    
    const updateSlide = () => {
      const scrollProgress = this.getScrollProgress();
      const newSlide = Math.floor(scrollProgress * this.totalSlides);
      
      if (newSlide !== this.currentSlide && newSlide >= 0 && newSlide < this.totalSlides) {
        this.goToSlide(newSlide, false); // false = no smooth transition for scroll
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
  
  getScrollProgress() {
    const carouselRect = this.root.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const elementTop = carouselRect.top;
    const elementHeight = carouselRect.height;
    
    // Calculate how far through the carousel we are
    const progress = (windowHeight - elementTop) / (windowHeight + elementHeight);
    return Math.max(0, Math.min(1, progress));
  }
  
  goToSlide(slideIndex, smooth = true) {
    if (slideIndex < 0 || slideIndex >= this.totalSlides) return;
    
    this.currentSlide = slideIndex;
    const translateX = -slideIndex * 100;
    
    if (smooth) {
      this.track.style.transition = 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
    } else {
      this.track.style.transition = 'none';
    }
    
    this.track.style.transform = `translateX(${translateX}%)`;
    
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
  
  setupTouchEvents() {
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    
    this.track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isDragging = true;
      this.track.style.transition = 'none';
    });
    
    this.track.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      currentX = e.touches[0].clientX;
      const diffX = startX - currentX;
      const threshold = 50;
      
      if (Math.abs(diffX) > threshold) {
        if (diffX > 0) {
          this.nextSlide();
        } else {
          this.prevSlide();
        }
        isDragging = false;
      }
    });
    
    this.track.addEventListener('touchend', () => {
      if (isDragging) {
        this.track.style.transition = 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
        isDragging = false;
      }
    });
  }
}

// Initialize carousel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const carouselRoot = document.querySelector('[data-carousel-root]');
  if (carouselRoot) {
    new CoupleCarousel(carouselRoot);
  }
});
```

## Implementation Notes

### Key Features
1. **Dual Interaction**: Scroll-based automatic progression + click navigation
2. **Smooth Transitions**: CSS transitions with cubic-bezier easing
3. **Responsive Design**: Mobile-first approach with appropriate breakpoints
4. **Accessibility**: ARIA labels, keyboard navigation, and focus management
5. **Performance**: Uses `transform` for animations and `will-change` optimization
6. **Touch Support**: Swipe gestures for mobile devices

### Integration Points
- Insert HTML after line 128 in `public/index.html`
- Add CSS to existing `public/site.css` file
- Add JavaScript to existing `public/site.js` file
- Ensure no conflicts with existing carousel patterns

### Browser Support
- Modern browsers with CSS Grid and Flexbox support
- ES6+ JavaScript features (classes, arrow functions, template literals)
- Touch events for mobile devices

### Performance Considerations
- Images use `loading="lazy"` for better performance
- Scroll detection uses `requestAnimationFrame` for smooth updates
- Transform-based animations for better GPU acceleration
- Debounced scroll events to prevent excessive calculations

## Testing Scenarios
1. **Scroll Testing**: Verify smooth slide progression as user scrolls
2. **Click Navigation**: Ensure dots navigate to correct slides
3. **Responsive Testing**: Check layout on mobile, tablet, and desktop
4. **Accessibility Testing**: Keyboard navigation and screen reader compatibility
5. **Performance Testing**: Check for smooth animations and no jank during scroll