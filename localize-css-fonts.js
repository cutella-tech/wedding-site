const fs = require('fs');
const path = require('path');

const cssDir = 'public/zola-assets/css';
const files = fs.readdirSync(cssDir).filter(f => f.endsWith('.css'));

let totalReplacements = 0;

// Map of remote to local paths for fonts
const fontMapping = {
  'Abigail-Regular.ttf': true,
  'Adora-Bouton.otf': true,
  'Aghast-Outline.ttf': true,
  'Aghast-Regular.ttf': true,
  'Aleo-Bold.eot': true,
  'Aleo-Bold.eot#iefix': true,
  'Aleo-Bold.otf': true,
  'Aleo-BoldItalic.eot': true,
  'Aleo-BoldItalic.eot#iefix': true,
  'Aleo-BoldItalic.ttf': true,
  'Aleo-Italic.eot': true,
  'Aleo-Italic.eot#iefix': true,
  'Aleo-Italic.otf': true,
  'Aleo-Light.eot': true,
  'Aleo-Light.eot#iefix': true,
  'Aleo-Light.otf': true,
  'Aleo-LightItalic.eot': true,
  'Aleo-LightItalic.eot#iefix': true,
  'Aleo-LightItalic.ttf': true,
  'Aleo-Regular.eot': true,
  'Aleo-Regular.eot#iefix': true,
  'Aleo-Regular.otf': true,
  'AlexBrush-Regular.ttf': true,
  'Alexander-Lettering.eot': true,
  'Alexander-Lettering.eot#iefix': true,
  'Alexander-Lettering.woff': true,
  'Alexander-Lettering.woff2': true,
  'Alexander-Lettering.ttf': true,
  'AlfaSlabOne-Regular.ttf': true,
  'Allura-Regular.ttf': true,
  'Alpharush.eot': true,
  'Alpharush.eot#iefix': true,
  'Alpharush.woff2': true,
  'Alpharush.woff': true,
  'Alpharush.ttf': true,
  'Amaryllis.eot': true,
  'Amaryllis.eot#iefix': true,
  'Amaryllis.woff2': true,
  'Amaryllis.woff': true,
  'Amaryllis.otf': true,
  'Amaryllis.ttf': true,
  'Amira-Madison-Script.otf': true,
  'Archane.eot': true,
  'Archane.eot#iefix': true,
  'Archane.woff2': true,
  'Archane.woff': true,
  'Archane.otf': true,
  'Archane.ttf': true,
  'Arusher-Script-Regular.ttf': true,
  'Aston-Script-Regular.ttf': true,
  'August-Roma-Script-Regular.ttf': true,
  'Auteur-Script-Regular.ttf': true,
  'new-spirit-n5.woff': true,
  'new-spirit-n5.woff2': true,
};

files.forEach(filename => {
  const filepath = path.join(cssDir, filename);
  let content = fs.readFileSync(filepath, 'utf8');
  let fileReplacements = 0;
  
  // Replace all CloudFront URLs with local paths
  content = content.replace(
    /https:\/\/d1tntvpcrzvon2\.cloudfront\.net\/static-assets\/fonts\/([^"'\)]+)/g,
    (match, fontFile) => {
      // Only replace if we have this font locally
      if (fontMapping[fontFile]) {
        fileReplacements++;
        return `/zola-assets/fonts/${fontFile}`;
      }
      return match;
    }
  );
  
  // For fonts we don't have, just comment out or remove the reference
  if (fileReplacements > 0) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`${filename}: ${fileReplacements} font replacements`);
    totalReplacements += fileReplacements;
  }
});

console.log(`\n✅ Total font replacements: ${totalReplacements}`);
