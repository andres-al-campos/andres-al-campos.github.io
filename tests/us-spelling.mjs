// Lint: the cards and the page use American spelling ("no British spelling", the owner's call). It looks
// for the British forms that slipped in before, and the common patterns around them; a word it doesn't
// know still gets through.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// British form -> American form. Each pattern matches inside longer words too (colours, colourful).
const WORDS = [
  [/colour/gi, 'color'], [/neighbour/gi, 'neighbor'], [/behaviour/gi, 'behavior'], [/favourit/gi, 'favorit'],
  [/flavour/gi, 'flavor'], [/honour/gi, 'honor'], [/labour/gi, 'labor'], [/humour/gi, 'humor'],
  [/\bcentre/gi, 'center'], [/\bmetre/gi, 'meter'], [/\btheatre/gi, 'theater'], [/judgement/gi, 'judgment'],
  [/\bgrey/gi, 'gray'], [/catalogue/gi, 'catalog'], [/\blicence/gi, 'license'], [/defence/gi, 'defense'],
  [/travell/gi, 'travel'], [/cancell(?!ation)/gi, 'cancel'], [/modell/gi, 'model'], [/labell/gi, 'label'],
  [/\b(organ|recogn|real|summar|priorit|custom|optim|visual|minim|apolog|categor|memor|normal|util)is(e|ed|es|ing|ation)\b/gi, '…iz…'],
  [/\banalys(e|ed|es|ing)\b/gi, 'analyz…'], [/\bwhilst\b/gi, 'while'], [/\bamongst\b/gi, 'among'], [/\blearnt\b/gi, 'learned'],
];
const FILES = ['assets/projects.js', 'index.html'];
const bad = [];
for (const f of FILES) {
  fs.readFileSync(root + f, 'utf8').split('\n').forEach((line, i) => {
    for (const [re, us] of WORDS) for (const m of line.matchAll(re)) bad.push(`${f}:${i + 1}: "${m[0]}" is British spelling. Use the American form (${us}).`);
  });
}
if (bad.length) { console.error('✗ us-spelling:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log(`✓ us-spelling: the cards and the page use American spelling (${FILES.join(', ')}).`);
