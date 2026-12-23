// Puts the page, the text and the checker into one file that opens with a double click.
const fs = require('fs');
const path = require('path');
const read = (p) => fs.readFileSync(path.join(__dirname, p), 'utf8');
const safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const html = read('src/page.html')
  .replace('/*STRINGS*/', () => safe(read('src/strings.js')))
  .replace('/*CHECKER*/', () => safe(read('src/checker.js')))
  .replace("/*SAMPLE*/''", () => safe(JSON.stringify(read('samples/newsletter.html'))));
fs.writeFileSync(path.join(__dirname, 'pixel-checker.html'), html);
console.log('pixel-checker.html', Math.round(html.length / 1024) + ' KB');
