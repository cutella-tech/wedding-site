const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

console.log('Cleaning HTML...');

// STEP 1: Remove all script tags and their content
html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gs, '');
console.log('✅ Removed all script tags');

// STEP 2: Remove preconnect and dns-prefetch links
html = html.replace(/<link rel="preconnect"[^>]*>/g, '');
html = html.replace(/<link rel="dns-prefetch"[^>]*>/g, '');
console.log('✅ Removed preconnect/dns-prefetch');

// STEP 3: Localize image URLs
html = html.replace(/https:\/\/images\.zola\.com\/[^"'\)]+/g, '/images/couple-photos/');
console.log('✅ Localized couple photos');

html = html.replace(/https:\/\/ucarecdn\.com\/[^"'\)]+/g, '/images/couple-photos/');
console.log('✅ Localized ucarecdn images');

// STEP 4: Localize CSS URLs
html = html.replace(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/vwassets\/new2\/_next\/static\/css\//g, '/zola-assets/css/');
console.log('✅ Localized CSS');

// STEP 5: Localize font URLs
html = html.replace(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/fonts\//g, '/zola-assets/fonts/');
console.log('✅ Localized fonts');

// STEP 6: Localize icon URLs
html = html.replace(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/images\/favicon-rebrand\//g, '/zola-assets/icons/');
html = html.replace(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/images\/favicon\//g, '/zola-assets/icons/');
console.log('✅ Localized icons');

// STEP 7: Replace Zola branding
html = html.replace(/With love from Zola/g, 'With love from Marta & Robert');
html = html.replace(/Create your wedding website on Zola/g, 'Created with love');
console.log('✅ Updated Zola branding');

// STEP 8: Fix Polish accent
html = html.replace(/Kakol/g, 'Ka&#x105;kol');
console.log('✅ Fixed Polish accent');

// STEP 9: Remove empty links
html = html.replace(/<link rel="manifest"[^>]*>/g, '');
html = html.replace(/<link rel="mask-icon"[^>]*>/g, '');
html = html.replace(/<meta name="msapplication-TileImage"[^>]*>/g, '');
console.log('✅ Removed empty links');

// STEP 10: Remove https:// fragments
html = html.replace(/https:\/\//g, '');
console.log('✅ Removed https:// fragments');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log(`\n✅ Complete! File size: ${Math.round(html.length / 1024)} KB`);
