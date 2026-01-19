const fs = require('fs');
const https = require('https');
const http = require('http');
const path = require('path');

let html = fs.readFileSync('public/index.html', 'utf8');

// Find all CloudFront font URLs
const fontRegex = /https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/fonts\/([^"' \)]+)/g;
const matches = [...html.matchAll(fontRegex)];

const uniqueFonts = [...new Set(matches.map(m => m[1]))];
console.log(`Found ${uniqueFonts.length} unique font URLs`);

// Download missing fonts
uniqueFonts.forEach((fontName, index) => {
  const localPath = `public/zola-assets/fonts/${fontName}`;
  
  if (fs.existsSync(localPath)) {
    console.log(`${index + 1}/${uniqueFonts.length} Already exists: ${fontName}`);
    return;
  }
  
  const fontUrl = `https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/${fontName}`;
  const protocol = fontUrl.startsWith('https') ? https : http;
  
  protocol.get(fontUrl, (res) => {
    if (res.statusCode === 200) {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        fs.writeFileSync(localPath, buffer);
        console.log(`${index + 1}/${uniqueFonts.length} Downloaded: ${fontName}`);
      });
    } else {
      console.error(`${index + 1}/${uniqueFonts.length} Failed: ${fontName} (${res.statusCode})`);
    }
  }).on('error', (err) => {
    console.error(`${index + 1}/${uniqueFonts.length} Error: ${fontName}`, err.message);
  });
});

// Replace font URLs in HTML
html = html.replace(
  /https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/fonts\/([^"' \)]+)/g,
  '/zola-assets/fonts/$1'
);

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('\n✅ Font URLs localized in HTML!');
