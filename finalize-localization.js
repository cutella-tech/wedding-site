const fs = require('fs');
const https = require('https');

let html = fs.readFileSync('public/index.html', 'utf8');

// Remove Mixpanel script
html = html.replace(/https:\/\/cdn\.mxpnl\.com\/libs\/mixpanel-2-latest\.min\.js/g, '// mixpanel removed');

// Remove Typekit references
html = html.replace(/https:\/\/use\.typekit\.net\//g, '// typekit removed');

// Replace Zola URL with local
html = html.replace(/https:\/\/www\.zola\.com\/wedding\/martaandrobert2027/g, '/');

// Download missing Next.js manifests
const manifests = [
  'https://d1tntvpcrzvon2.cloudfront.net/vwassets/new2/_next/static/web-wedding-db6fef73425472c495f1af0a750329071f465fc1/_buildManifest.js',
  'https://d1tntvpcrzvon2.cloudfront.net/vwassets/new2/_next/static/web-wedding-db6fef73425472c495f1af0a750329071f465fc1/_ssgManifest.js'
];

manifests.forEach(url => {
  const filename = url.split('/').pop();
  https.get(url, (res) => {
    if (res.statusCode === 200) {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        fs.writeFileSync(`public/zola-assets/js/chunks/${filename}`, buffer);
        console.log(`Downloaded: ${filename}`);
      });
    } else {
      console.error(`Failed to download ${filename}: ${res.statusCode}`);
    }
  });
});

// Download ucarecdn images and localize
const imageRegex = /https:\/\/ucarecdn\.com\/[^<>"' ]+/g;
const imageMatches = [...html.matchAll(imageRegex)];
const uniqueImages = [...new Set(imageMatches.map(m => m[0]))];

console.log(`Found ${uniqueImages.length} unique ucarecdn images`);

uniqueImages.forEach((imageUrl, index) => {
  const filename = imageUrl.split('/').pop().split('?')[0] || `image-${index}.jpg`;
  const localPath = `/images/zola/${filename}`;
  
  https.get(imageUrl, (res) => {
    if (res.statusCode === 200) {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        fs.writeFileSync(`public/images/zola/${filename}`, buffer);
        console.log(`${index + 1}/${uniqueImages.length} Downloaded: ${filename}`);
        // Replace URL in HTML
        html = html.split(imageUrl).join(localPath);
        fs.writeFileSync('public/index.html', html, 'utf8');
      });
    } else {
      console.error(`${index + 1}/${uniqueImages.length} Failed: ${filename} (${res.statusCode})`);
    }
  });
});

// Replace CloudFront manifest URLs with local
html = html.replace(
  /https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/vwassets\/new2\/_next\/static\/web-wedding-[^"'\)]+/g,
  '/zola-assets/js/chunks/'
);

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('\n✅ Updated HTML with localized URLs');
