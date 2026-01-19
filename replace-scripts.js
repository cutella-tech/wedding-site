const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

// Remove all external script tags from CloudFront
html = html.replace(/<script[^>]*src="https:\/\/d1tntvpcrzvon2\.cloudfront\.net[^"]*"[^>]*><\/script>/g, '');

// Remove async script tags
html = html.replace(/<script async="" src="https:\/\/d1tntvpcrzvon2\.cloudfront\.net[^"]*"[^>]*>/g, '');

// Add our local JavaScript bundles
const localScripts = `
<script src="/zola-assets/js/commons.js"></script>
<script src="/zola-assets/js/framework.js"></script>
<script src="/zola-assets/js/main.js"></script>
`;

// Insert scripts before closing </body> tag
html = html.replace('</body>', localScripts + '</body>');

// Add navigation JavaScript
const navScript = `
<script>
// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
  // Get all navigation links
  const navLinks = document.querySelectorAll('a[href^="/"]');
  
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      
      // Get the page name from the href
      const href = this.getAttribute('href');
      const pageName = href.substring(1);
      
      // Hide all pages
      document.querySelectorAll('[data-page]').forEach(page => {
        page.style.display = 'none';
      });
      
      // Show the selected page
      const targetPage = document.querySelector('[data-page="' + pageName + '"]');
      if (targetPage) {
        targetPage.style.display = 'block';
      }
      
      // Scroll to top
      window.scrollTo(0, 0);
      
      // Update URL without page reload
      history.pushState({ page: pageName }, '', href);
    });
  });
  
  // Handle browser back/forward buttons
  window.addEventListener('popstate', function(e) {
    if (e.state && e.state.page) {
      document.querySelectorAll('[data-page]').forEach(page => {
        page.style.display = 'none';
      });
      
      const targetPage = document.querySelector('[data-page="' + e.state.page + '"]');
      if (targetPage) {
        targetPage.style.display = 'block';
      }
    }
  });
  
  // Handle initial page load
  const path = window.location.pathname;
  if (path !== '/') {
    const pageName = path.substring(1);
    const targetPage = document.querySelector('[data-page="' + pageName + '"]');
    if (targetPage) {
      document.querySelectorAll('[data-page]').forEach(page => {
        page.style.display = 'none';
      });
      targetPage.style.display = 'block';
    }
  }
});
</script>
`;

// Insert navigation script before closing </body> tag
html = html.replace('</body>', navScript + '</body>');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('✅ External JavaScript replaced with local bundles!');
console.log('✅ Navigation system added!');
