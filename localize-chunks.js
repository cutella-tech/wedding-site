const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

// Replace all CloudFront JavaScript chunk URLs with local paths
html = html.replace(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/vwassets\/new2\/_next\/static\/chunks\//g, '/zola-assets/js/chunks/');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('✅ All JavaScript chunks localized!');
console.log('File size:', Math.round(html.length / 1024), 'KB');
