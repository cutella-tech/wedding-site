const fs = require('fs');
const https = require('https');
const http = require('http');
const path = require('path');

let html = fs.readFileSync('public/index.html', 'utf8');

// Extract all JavaScript chunk URLs from CloudFront
const jsPattern = /https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/vwassets\/new2\/_next\/static\/chunks\/([^"'\)]+)/g;
const matches = [...html.matchAll(jsPattern)];

const chunks = matches.map(match => match[0]);
console.log('Found', chunks.length, 'JavaScript chunks');

// Create download directory
const chunksDir = 'public/zola-assets/js/chunks';
if (!fs.existsSync(chunksDir)) {
  fs.mkdirSync(chunksDir, { recursive: true });
}

// Download each chunk
chunks.forEach((chunkUrl, index) => {
  const filename = chunkUrl.split('/').pop();
  const filepath = path.join(chunksDir, filename);
  
  // Skip if already downloaded
  if (fs.existsSync(filepath)) {
    console.log(`${index + 1}/${chunks.length} Already exists: ${filename}`);
    return;
  }
  
  const protocol = chunkUrl.startsWith('https') ? https : http;
  
  protocol.get(chunkUrl, (res) => {
    if (res.statusCode === 200) {
      const chunksData = [];
      res.on('data', (chunk) => chunksData.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunksData);
        fs.writeFileSync(filepath, buffer);
        console.log(`${index + 1}/${chunks.length} Downloaded: ${filename}`);
      });
    } else {
      console.error(`${index + 1}/${chunks.length} Failed to download: ${filename} (${res.statusCode})`);
    }
  }).on('error', (err) => {
    console.error(`${index + 1}/${chunks.length} Error downloading ${filename}:`, err.message);
  });
});

console.log(`\nDownloading ${chunks.length} JavaScript chunks...`);
