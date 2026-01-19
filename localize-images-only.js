const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

console.log('Localizing only image URLs...');

// Replace Zola images.zola.com URLs
html = html.replace(/https:\/\/images\.zola\.com\//g, '/images/couple-photos/');
console.log('✅ Localized images.zola.com URLs');

// Replace ucarecdn URLs
html = html.replace(/https:\/\/ucarecdn\.com\//g, '/images/couple-photos/');
console.log('✅ Localized ucarecdn.com URLs');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log(`\n✅ Complete! File size: ${Math.round(html.length / 1024)} KB`);
