const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

// Step 1: Remove all preconnect and dns-prefetch links
html = html.replace(/<link rel="preconnect"[^>]*>[\s\n]*/g, '');
html = html.replace(/<link rel="dns-prefetch"[^>]*>[\s\n]*/g, '');

// Step 2: Remove Typekit font loader script
html = html.replace(/<script>[\s]*\(function \(\) \{[\s\S]*?Typekit\.load\(config\)[\s\S]*?\}\(\);[\s]*<\/script>/g, '');

// Step 3: Remove Google Analytics tracking script
html = html.replace(/<script>[\s]*function getCookie[\s\S]*?window\.dataLayer\.push\(\{ LoginStatus: loginStatus \}\);[\s]*<\/script>/g, '');

// Step 4: Remove all external tracking and analytics scripts
html = html.replace(/<script[^>]*>[\s\S]*?(?:datadog|mixpanel|segment|google-analytics|googletagmanager|analytics)[\s\S]*?<\/script>/gi, '');

// Step 5: Remove all external script tags from CloudFront (keep only essential ones for now)
html = html.replace(/<script[^>]*src="https:\/\/d1tntvpcrzvon2\.cloudfront\.net[^"]*"[^>]*><\/script>/g, '');
html = html.replace(/<script async="" src="https:\/\/d1tntvpcrzvon2\.cloudfront\.net[^"]*"[^>]*>/g, '');

// Step 6: Remove empty script tags
html = html.replace(/<script async="" src="" crossorigin="anonymous"><\/script>/g, '');

// Step 7: Remove empty manifest and mask-icon links
html = html.replace(/<link rel="manifest" href=""[\s]*\/?>/g, '');
html = html.replace(/<link rel="mask-icon" href=""[\s]*\/?>/g, '');

// Step 8: Remove Twitter meta tag with Zola branding
html = html.replace(/<meta name="twitter:site" content="@zola"[^>]*>[\s\n]*/g, '');

// Step 9: Fix the corrupted icon links (remove duplicate />/>)
html = html.replace(/\/>\s*\/>/g, '/>');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('✅ External resources and tracking scripts removed!');
console.log('✅ HTML structure fixed!');
