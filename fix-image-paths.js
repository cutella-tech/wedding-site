const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

console.log('Fixing HTML image paths...');

// Fix ucarecdn image URLs - match the full URL with query params
html = html.replace(/https:\/\/ucarecdn\.com\/[^"'\)]*/g, match => {
  // Extract UUID from the URL
  const uuidMatch = match.match(/\/([a-f0-9-]{36})/);
  if (uuidMatch) {
    return `/images/couple-photos/image-${uuidMatch[1].slice(0,8)}.jpg`;
  }
  // Fallback: just use the path without query params
  return match.split('/-/')[0].replace('https://ucarecdn.com/', '/images/couple-photos/image-');
});

// Fix images.zola.com URLs  
html = html.replace(/https:\/\/images\.zola\.com\/[a-f0-9-]+/g, '/images/couple-photos/image-');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('✅ Fixed image paths');
