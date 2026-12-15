// Run after replacing assets/images/team-photo.jpg to give the photo a new URL.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const imageDir = path.join(root, 'assets', 'images');
const source = path.join(imageDir, 'team-photo.jpg');
const hash = crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex').slice(0, 8);
const filename = `team-photo.${hash}.jpg`;
const destination = path.join(imageDir, filename);
fs.copyFileSync(source, destination);

const pages = [
  'index.html', 'careers/index.html', 'contact/index.html',
  'insights/index.html', 'our-people/index.html', 'our-values/index.html',
  'privacy/index.html', 'terms/index.html',
];

for (const page of pages) {
  const file = path.join(root, page);
  const original = fs.readFileSync(file, 'utf8');
  const updated = original.replace(/team-photo(?:\.[a-f0-9]{8})?\.jpg/g, filename);
  if (original !== updated) fs.writeFileSync(file, updated);
}

console.log(`Team photo references now use assets/images/${filename}`);
