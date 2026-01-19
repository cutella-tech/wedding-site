const fs = require('fs');
const https = require('https');
const { URL } = require('url');
const path = require('path');

// Read CSS files
const cssFiles = [
  'public/zola-assets/css/app.css',
  'public/zola-assets/css/commons.css',
];

// Font URLs to download
const fontUrls = [
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Abigail-Regular.ttf', name: 'Abigail-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Adora-Bouton.otf', name: 'Adora-Bouton.otf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aghast-Outline.ttf', name: 'Aghast-Outline.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aghast-Regular.ttf', name: 'Aghast-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Bold.eot', name: 'Aleo-Bold.eot' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Bold.eot#iefix', name: 'Aleo-Bold.eot#iefix' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Bold.otf', name: 'Aleo-Bold.otf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-BoldItalic.eot', name: 'Aleo-BoldItalic.eot' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-BoldItalic.eot#iefix', name: 'Aleo-BoldItalic.eot#iefix' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-BoldItalic.ttf', name: 'Aleo-BoldItalic.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Italic.eot', name: 'Aleo-Italic.eot' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Italic.eot#iefix', name: 'Aleo-Italic.eot#iefix' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Italic.otf', name: 'Aleo-Italic.otf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Light.eot', name: 'Aleo-Light.eot' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Light.eot#iefix', name: 'Aleo-Light.eot#iefix' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Light.otf', name: 'Aleo-Light.otf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-LightItalic.eot', name: 'Aleo-LightItalic.eot' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-LightItalic.eot#iefix', name: 'Aleo-LightItalic.eot#iefix' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-LightItalic.ttf', name: 'Aleo-LightItalic.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Regular.eot', name: 'Aleo-Regular.eot' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Regular.eot#iefix', name: 'Aleo-Regular.eot#iefix' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aleo-Regular.otf', name: 'Aleo-Regular.otf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Alexander-Lettering.eot', name: 'Alexander-Lettering.eot' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Alexander-Lettering.eot#iefix', name: 'Alexander-Lettering.eot#iefix' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Alexander-Lettering.woff', name: 'Alexander-Lettering.woff' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Alexander-Lettering.woff2', name: 'Alexander-Lettering.woff2' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Alexander-Lettering.ttf', name: 'Alexander-Lettering.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/AlexBrush-Regular.ttf', name: 'AlexBrush-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/AlfaSlabOne-Regular.ttf', name: 'AlfaSlabOne-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Allura-Regular.ttf', name: 'Allura-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Alpharush-Regular.ttf', name: 'Alpharush-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Amira-Madison-Script-Regular.ttf', name: 'Amira-Madison-Script-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Arusher-Script-Regular.ttf', name: 'Arusher-Script-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Aston-Script-Regular.ttf', name: 'Aston-Script-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/Auteur-Script-Regular.ttf', name: 'Auteur-Script-Regular.ttf' },
  { url: 'https://d1tntvpcrzvon2.cloudfront.net/static-assets/fonts/August-Roma-Script-Regular.ttf', name: 'August-Roma-Script-Regular.ttf' },
];

console.log('Starting font download...');

async function downloadFont(font) {
  const filePath = path.join('public/zola-assets/fonts', font.name);
  
  // Check if already downloaded
  try {
    if (fs.existsSync(filePath)) {
      console.log('✓ Already exists:', font.name);
      return;
    }
  } catch (e) {}
  
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filePath);
    https.get(font.url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        console.log('✓ Downloaded:', font.name);
        resolve();
      });
      file.on('error', reject);
    }).on('error', reject);
  });
}

(async () => {
  let downloaded = 0;
  for (const font of fontUrls) {
    try {
      await downloadFont(font);
      downloaded++;
    } catch (e) {
      console.error('✗ Failed:', font.name, e.message);
    }
  }
  
  console.log(`\n✅ Downloaded ${downloaded}/${fontUrls.length} fonts`);
  
  // Now localize CSS
  console.log('\nLocalizing CSS files...');
  
  cssFiles.forEach(cssFile => {
    if (!fs.existsSync(cssFile)) {
      console.log('CSS file not found:', cssFile);
      return;
    }
    
    let css = fs.readFileSync(cssFile, 'utf8');
    
    // Replace all font URLs with local paths
    fontUrls.forEach(font => {
      const localPath = `/zola-assets/fonts/${font.name}`;
      css = css.split(font.url).join(localPath);
    });
    
    fs.writeFileSync(cssFile, css, 'utf8');
    console.log('✓ Localized:', path.basename(cssFile));
  });
  
  console.log('\n✅ All fonts downloaded and CSS localized!');
})();
