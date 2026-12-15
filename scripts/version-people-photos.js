// Run after replacing original photos in assets/images/team/.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'assets', 'info', 'team.json');
const pagePath = path.join(root, 'our-people', 'index.html');
const hashOf = data => crypto.createHash('sha256').update(data).digest('hex').slice(0, 8);

let manifestText = fs.readFileSync(manifestPath, 'utf8');
const team = JSON.parse(manifestText);
let count = 0;

for (const member of team.members) {
  for (const field of ['cardPhoto', 'standingPhoto']) {
    const current = member[field];
    if (!current) continue;
    if (!/^\/assets\/images\/team\/[a-z0-9-]+(?:\.[a-f0-9]{8})?\.(?:jpg|jpeg|png|webp)$/i.test(current)) {
      throw new Error(`Unexpected ${field} path for ${member.id}: ${current}`);
    }

    const sourceUrl = current.replace(/\.[a-f0-9]{8}(?=\.[^.]+$)/, '');
    const source = path.join(root, sourceUrl.slice(1));
    const bytes = fs.readFileSync(source);
    const extension = path.extname(sourceUrl);
    const versionedUrl = sourceUrl.slice(0, -extension.length) + '.' + hashOf(bytes) + extension;
    const destination = path.join(root, versionedUrl.slice(1));
    if (!fs.existsSync(destination)) fs.copyFileSync(source, destination);

    manifestText = manifestText.replace(`"${field}": ${JSON.stringify(current)}`, `"${field}": ${JSON.stringify(versionedUrl)}`);
    count++;
  }
}

if (manifestText !== fs.readFileSync(manifestPath, 'utf8')) fs.writeFileSync(manifestPath, manifestText);
const page = fs.readFileSync(pagePath, 'utf8');
if (!/\/assets\/info\/team\.json(?:\?v=[a-f0-9]{8})?/.test(page)) {
  throw new Error('Team manifest request was not found in our-people/index.html');
}
const updatedPage = page.replace(/\/assets\/info\/team\.json(?:\?v=[a-f0-9]{8})?/g,
  `/assets/info/team.json?v=${hashOf(manifestText)}`);
if (page !== updatedPage) fs.writeFileSync(pagePath, updatedPage);

console.log(`Versioned ${count} team photo references and the team manifest request.`);
