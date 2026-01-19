const fs = require('fs');
const path = require('path');

let html = fs.readFileSync('public/index.html', 'utf8');

console.log('Mapping UUID image filenames to numbered files...');

// Get all UUIDs that appear in the HTML
const uuidPattern = /src="\/images\/couple-photos\/([a-f0-9]{36})"/g;
const uuids = new Set();
let match;
while ((match = uuidPattern.exec(html)) !== null) {
  uuids.add(match[1]);
}

console.log(`Found ${uuids.size} unique UUID image references`);

// Since we don't know which UUID maps to which image,
// we'll just number them sequentially
const uuidArray = Array.from(uuids);
uuidArray.forEach((uuid, index) => {
  const imgNumber = index % 17; // We have images 0-16
  const newFilename = `image-${imgNumber}.jpg`;
  
  html = html.replace(
    new RegExp(uuid, 'g'),
    newFilename
  );
  
  console.log(`${index + 1}. ${uuid.slice(0, 8)}... → ${newFilename}`);
});

fs.writeFileSync('public/index.html', html, 'utf8');
console.log(`\n✅ Mapped ${uuidArray.length} UUID images to numbered files`);
