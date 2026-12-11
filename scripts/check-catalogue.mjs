import fs from 'node:fs';
const products = JSON.parse(fs.readFileSync(new URL('../src/data/products.json', import.meta.url), 'utf8'));
const categories = ['Earrings','Rings','Necklaces','Bracelets','Bangles','Hair Accessories','Bows & Ribbons','Clutches','Anklets','Brooches & Charms'];
const ids = new Set(products.map(p => p.id));
const failures = [];
if (products.length < 250) failures.push(`Expected at least 250 products; found ${products.length}`);
if (ids.size !== products.length) failures.push('Product IDs are not unique');
for (const category of categories) {
  const count = products.filter(p => p.category === category).length;
  if (count < 25) failures.push(`${category}: expected 25+, found ${count}`);
}
if (products.filter(p => p.newArrival).length < 12) failures.push('Expected at least 12 new arrivals');
for (const p of products) if (!p.name || !p.image || !Number.isFinite(Number(p.price))) failures.push(`Incomplete product record: ${p.id}`);
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`Catalogue check passed: ${products.length} products, ${ids.size} unique IDs, 10 categories with 25 each, ${products.filter(p=>p.newArrival).length} new arrivals.`);
console.log(`Distinct product image assets: ${new Set(products.map(p=>p.image)).size}.`);
