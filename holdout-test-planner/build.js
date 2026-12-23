// Puts the page, the text and the calculations into one file that opens with a double click.
const fs = require('fs');
const path = require('path');
const read = (p) => fs.readFileSync(path.join(__dirname, p), 'utf8');
const html = read('src/page.html')
  .replace('/*STRINGS*/', () => read('src/strings.js'))
  .replace('/*PLANNER*/', () => read('src/planner.js'));
fs.writeFileSync(path.join(__dirname, 'holdout-test-planner.html'), html);
console.log('holdout-test-planner.html', Math.round(html.length / 1024) + ' KB');
