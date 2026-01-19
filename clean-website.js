const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

// STEP 1: First localize all URLs to point to local files
const replacements = [
  // Images
  ['https://images.zola.com/325b8f48-5b85-4639-8765-46912bbacbb4', '/images/zola/image-1.jpg'],
  ['https://images.zola.com/428920bc-b3dd-4294-9bee-50207aacda69', '/images/zola/image-2.jpg'],
  ['https://images.zola.com/5161460e-cad5-46d6-9799-ad7773f81ce9', '/images/zola/image-3.jpg'],
  ['https://images.zola.com/5231551f-3477-4082-a354-d06a83bd2d8c', '/images/zola/image-4.jpg'],
  ['https://images.zola.com/79d38f5f-d991-4958-a315-1e9259576bfe', '/images/zola/image-5.jpg'],
  ['https://images.zola.com/7ae8f4bf-87ed-49b4-8aaf-2adeeb761b5e', '/images/zola/image-6.jpg'],
  ['https://images.zola.com/7d6e8f1e-7d52-4f21-adfb-07c8b6e072f4', '/images/zola/image-7.jpg'],
  ['https://images.zola.com/8241da77-941a-41dc-96b0-a441eccdfc5c', '/images/zola/image-8.jpg'],
  ['https://images.zola.com/95e71502-6642-48bb-917a-3cbbb6148089', '/images/zola/image-9.jpg'],
  ['https://images.zola.com/9e8ec491-41b0-48ff-b9b5-12aaa972b244', '/images/zola/image-10.jpg'],
  ['https://images.zola.com/b3ec465b-d31b-4be7-9874-45e8056fcafa', '/images/zola/image-11.jpg'],
  ['https://images.zola.com/c2e1df37-c9ac-4cc6-9811-0a0790762b22', '/images/zola/image-12.jpg'],
  ['https://images.zola.com/cb144f31-56c8-40d2-bf47-e680fe0e6039', '/images/zola/image-13.jpg'],
  ['https://images.zola.com/d2718a10-55cb-4219-a065-fcf5182f1c54', '/images/zola/image-14.jpg'],
  ['https://images.zola.com/da3c9897-c307-4cc7-b779-582ccb4db4e9', '/images/zola/image-15.jpg'],
  ['https://images.zola.com/f55672a9-24ad-412d-8d6c-264fe6dd367e', '/images/zola/image-16.jpg'],
  
  // CSS
  ['https://d1tntvpcrzvon2.cloudfront.net/vwassets/new2/_next/static/css/commons-88177d602249b0b879a2.css', '/zola-assets/css/commons.css'],
  ['https://d1tntvpcrzvon2.cloudfront.net/vwassets/new2/_next/static/css/9879-4fd78c39064bcfdc5f78.css', '/zola-assets/css/9879.css'],
  ['https://d1tntvpcrzvon2.cloudfront.net/vwassets/new2/_next/static/css/pages/_app-03740cb5e0e52f2666e5.css', '/zola-assets/css/app.css'],
  ['https://d1tntvpcrzvon2.cloudfront.net/vwassets/new2/_next/static/css/9597-66dcbb0d4d8fc588286e.css', '/zola-assets/css/9597.css'],
  ['https://d1tntvpcrzvon2.cloudfront.net/vwassets/new2/_next/static/css/1094-2374723c025c949c4c68.css', '/zola-assets/css/1094.css'],
  ['https://d1tntvpcrzvon2.cloudfront.net/vwassets/new2/_next/static/css/pages/wedding/%5Bslug%5D/%5BpageType%5D-1926fbf18f9f2b6b0fe1.css', '/zola-assets/css/wedding-page.css'],
  
  // Icons/Favicons
  ['https://d1tntvpcrzvon2.cloudfront.net/static-assets/images/favicon-rebrand/apple-touch-icon.png', '/zola-assets/icons/apple-touch-icon.png'],
  ['https://d1tntvpcrzvon2.cloudfront.net/static-assets/images/favicon-rebrand/android-chrome-192x192.png', '/zola-assets/icons/android-chrome-192x192.png'],
  ['https://d1tntvpcrzvon2.cloudfront.net/static-assets/images/favicon-rebrand/favicon-32x32.png', '/zola-assets/icons/favicon-32x32.png'],
  ['https://d1tntvpcrzvon2.cloudfront.net/static-assets/images/favicon-rebrand/favicon-16x16.png', '/zola-assets/icons/favicon-16x16.png'],
  ['https://d1tntvpcrzvon2.cloudfront.net/static-assets/images/favicon-rebrand/mstile-150x150.png', '/zola-assets/icons/mstile-150x150.png'],
];

replacements.forEach(([remote, local]) => {
  html = html.split(remote).join(local);
});

console.log('✅ URLs localized!');

// STEP 2: Remove specific tracking scripts (using exact string matching)
// Remove Typekit loader
html = html.replace(/<script>[\s]*\(function \(\) \{[\s\S]*?Typekit\.load\(config\)[\s\S]*?\}\(\);[\s]*<\/script>/, '');

// Remove Google Analytics cookie script
html = html.replace(/<script>[\s]*function getCookie[\s\S]*?window\.dataLayer\.push\(\{ LoginStatus: loginStatus \}\);[\s]*<\/script>/, '');

console.log('✅ Tracking scripts removed!');

// STEP 3: Remove preconnect and dns-prefetch links (but be careful not to remove content)
html = html.replace(/<link rel="preconnect"[^>]*>/g, '');
html = html.replace(/<link rel="dns-prefetch"[^>]*>/g, '');

console.log('✅ Preconnect links removed!');

// STEP 4: Remove Twitter @zola meta tag
html = html.replace(/<meta name="twitter:site" content="@zola"[^>]*>/g, '');

console.log('✅ Zola branding removed!');

// STEP 5: Update footer text to remove Zola branding
html = html.replace(/Zola/g, 'Marta &amp; Robert');
html = html.replace(/With love from Zola/g, 'With love from Marta &amp; Robert');
html = html.replace(/wedding websites on Zola/g, 'our wedding website');
html = html.replace(/Create your wedding website on Zola/g, 'Created with love');

console.log('✅ Footer updated!');

// STEP 6: Fix Polish accent
html = html.replace(/Kakol/g, 'Ka&#x105;kol');

console.log('✅ Polish accent fixed!');

// STEP 7: Remove empty manifest and mask-icon links
html = html.replace(/<link rel="manifest" href="[^"]*"[^>]*>/g, '');
html = html.replace(/<link rel="mask-icon" href="[^"]*"[^>]*>/g, '');

console.log('✅ Empty links removed!');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('\n✅ All cleanup complete!');
console.log('File size:', Math.round(html.length / 1024), 'KB');
