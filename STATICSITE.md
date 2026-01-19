# Marta & Robert's Wedding Website

## Two Approaches Available

### Option 1: Fully Static (Simplest, Most Accurate)
The downloaded HTML file at `public/index.html` is now:
- ✅ All images localized (16 images in `public/images/zola/`)
- ✅ All CSS files downloaded (`public/zola-assets/css/`)
- ✅ All icons/favicons downloaded (`public/zola-assets/icons/`)
- ✅ All tracking scripts removed for privacy
- ✅ Exact match to original Zola design

**To use this approach:**
```bash
# Serve static HTML directly
npx serve public
# Or any static file server
python -m http.server 8000 public
# Or using Node
npx http-server public
```

### Option 2: Next.js Hybrid (Current Setup)
Keep Next.js for:
- Easy Vercel deployment
- Can add dynamic features later (RSVP form, etc.)
- Build optimization

**Current status:** `public/index.html` is ready with all local assets

## Resources Downloaded

### Images (16 files, ~24MB total)
- All in `public/images/zola/` and `public/images/wedding-1.jpg` through `wedding-4.jpg`
- Includes all flower bouquet images and other site imagery

### CSS (6 files)
- `zola-assets/css/commons.css` - Common styles
- `zola-assets/css/app.css` - Bootstrap + styles  
- `zola-assets/css/9597.css` - UI components
- `zola-assets/css/1094.css` - Additional styles
- `zola-assets/css/9879.css` - Page styles
- `zola-assets/css/wedding-page.css` - Wedding page styles

### Icons (5 files)
- Favicon variants (16px, 32px, 192px)
- Apple touch icon
- Microsoft tile
- Safari pinned tab icon

### JavaScript (3 files)
- `zola-assets/js/main.js` - Main bundle (60KB)
- `zola-assets/js/framework.js` - React framework (147KB)
- `zola-assets/js/commons.js` - Shared code (202KB)

## Fonts
The original page uses web fonts loaded dynamically. The HTML already has these configured and they render correctly in browser.

## Recommendation
**For fastest, most accurate results:** Use Option 1 (static HTML)

The `public/index.html` file is your complete, working wedding website with all resources localized. It just needs to be served with any static file server.
