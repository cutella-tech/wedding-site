const fs = require('fs');

const chunksDir = 'public/zola-assets/js/chunks';
const files = fs.readdirSync(chunksDir).filter(f => f.endsWith('.js'));

// URLs to keep (documentation/known harmless)
const keepUrls = [
  'github.com',
  'reactjs.org',
  'nextjs.org',
  'docs.logrocket',
  'redux.js.org',
  'uuidjs.com',
  'bit.ly',
  'zola.com',
  'vimeo.com',
  'youtube.com'
];

let totalReplacements = 0;

files.forEach(filename => {
  const filepath = `${chunksDir}/${filename}`;
  let content = fs.readFileSync(filepath, 'utf8');
  
  // Replace CloudFront URLs that should be local
  const beforeLength = content.length;
  content = content.replace(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/images\/[^"'\)]*/g, match => {
    if (!keepUrls.some(url => match.includes(url))) {
      totalReplacements++;
      return '/zola-assets/images/';
    }
    return match;
  });
  content = content.replace(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/fonts\//g, '/zola-assets/fonts/');
  content = content.replace(/https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/vwassets\/new2\/_next\//g, '/zola-assets/js/chunks/');
  
  // Remove LogRocket fragments that were left over
  content = content.replace(/https:\/\/\/\s*logrocket removed/g, '');
  content = content.replace(/https:\/\/cdn\/\/\s*logrocket removed/g, '');
  content = content.replace(/https:\/\/r\/\/\s*logrocket removed/g, '');
  content = content.replace(/https:\/\/r\.logrocket\.io/g, '');
  content = content.replace(/https:\/\/staging-i\/\/\s*logrocket removed/g, '');
  content = content.replace(/https:\/\/staging-i\.logrocket\.io/g, '');
  
  if (content.length !== beforeLength) {
    fs.writeFileSync(filepath, content, 'utf8');
  }
});

console.log(`Cleaned ${totalReplacements} external resource references from JS chunks`);
