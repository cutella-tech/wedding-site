const fs = require('fs');
const path = require('path');

const jsDir = 'public/zola-assets/js';
const chunksDir = 'public/zola-assets/js/chunks';
const files = [
  ...fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).map(f => path.join(jsDir, f)),
  ...fs.readdirSync(chunksDir).filter(f => f.endsWith('.js')).map(f => path.join(chunksDir, f))
];

let totalReplacements = 0;

files.forEach(filepath => {
  let content = fs.readFileSync(filepath, 'utf8');
  let fileReplacements = 0;
  
  // Remove LogRocket tracking
  if (content.includes('logrocket') || content.includes('lr-ingest')) {
    content = content.replace(/logrocket\.init\([^)]*\);?/g, '// LogRocket removed');
    content = content.replace(/cdn\.logrocket\.io/g, '// logrocket removed');
    content = content.replace(/lr-ingest\.io/g, '// logrocket removed');
    fileReplacements++;
  }
  
  // Replace CloudFront font URLs with local paths
  const fontMatches = content.match(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/fonts\/[^"'\)]+/g);
  if (fontMatches) {
    fontMatches.forEach(url => {
      const filename = url.split('/').pop();
      content = content.replace(new RegExp(url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), `/zola-assets/fonts/${filename}`);
      fileReplacements++;
    });
  }
  
  // Replace CloudFront image URLs with local paths (if we have them)
  const imageMatches = content.match(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/images\/[^"'\)]+/g);
  if (imageMatches) {
    imageMatches.forEach(url => {
      const filename = url.split('/').pop();
      const localPath = `/zola-assets/icons/${filename}`;
      // Check if file exists locally
      if (fs.existsSync(path.join('public', localPath))) {
        content = content.replace(new RegExp(url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), localPath);
        fileReplacements++;
      }
    });
  }
  
  // Comment out Typekit font loading
  content = content.replace(/use\.typekit\.net/g, '// typekit removed');
  
  // Comment out Google Fonts loading
  content = content.replace(/fonts\.googleapis\.com/g, '// google fonts removed');
  
  // Comment out external tracking domains
  content = content.replace(/cdn\.segment\.com/g, '// segment removed');
  content = content.replace(/analytics\.js/g, '// analytics.js removed');
  
  // Replace Zola URLs with empty strings or local equivalents
  content = content.replace(/https:\/\/www\.zola\.com\/wedding\//g, '/');
  
  if (fileReplacements > 0) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`${filepath}: ${fileReplacements} replacements`);
    totalReplacements += fileReplacements;
  }
});

console.log(`\n✅ Total replacements: ${totalReplacements}`);
