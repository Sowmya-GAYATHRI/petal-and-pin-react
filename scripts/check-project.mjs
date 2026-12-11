import fs from 'node:fs';
import path from 'node:path';
import products from '../src/data/products.json' with { type: 'json' };

const fail = message => { console.error(`✗ ${message}`); process.exitCode = 1; };
const pass = message => console.log(`✓ ${message}`);
const categories = ['Earrings','Rings','Necklaces','Bracelets','Bangles','Hair Accessories','Bows & Ribbons','Clutches','Anklets','Brooches & Charms'];
const ids = products.map(product => product.id);
const names = products.map(product => product.name);
if (products.length < 250) fail(`Expected at least 250 products; found ${products.length}.`); else pass(`${products.length} catalogue records.`);
if (new Set(ids).size !== ids.length) fail('Product IDs are not unique.'); else pass('Product IDs are unique.');
if (new Set(names).size !== names.length) fail('Product names are not unique.'); else pass('Product names are unique.');
for (const category of categories) {
  const count = products.filter(product => product.category === category).length;
  if (count < 25) fail(`${category}: expected at least 25 products; found ${count}.`);
  else pass(`${category}: ${count} products.`);
}
const arrivals = products.filter(product => product.newArrival).length;
if (arrivals < 12) fail(`Expected at least 12 New Arrivals; found ${arrivals}.`); else pass(`${arrivals} New Arrivals.`);
for (const product of products) {
  if (!product.id || !product.name || !product.description || !product.category || !product.material || !product.color || !Number.isFinite(product.price) || !Number.isFinite(product.stock) || !product.image) fail(`Incomplete product record: ${product.id || '(missing id)'}.`);
  if (product.image.startsWith('/')) {
    const assetPath = path.join(process.cwd(), 'public', product.image.replace(/^\//, ''));
    if (!fs.existsSync(assetPath)) fail(`Missing local product image: ${product.image}`);
  }
}
pass('Required product fields and local image assets checked.');
const app = fs.readFileSync('src/App.jsx', 'utf8');
for (const route of ['/','/shop','/new-arrivals','/product/:id','/cart','/wishlist','/account','/admin-login','/orders','/orders/:id','/admin','/checkout','/order-success/:id']) {
  if (!app.includes(`path="${route}"`)) fail(`Missing route: ${route}`);
}
pass('All primary application routes are registered.');
const files = [];
function walk(folder) { for (const entry of fs.readdirSync(folder, { withFileTypes: true })) { const full = path.join(folder, entry.name); if (entry.isDirectory()) walk(full); else if (/\.(jsx|js)$/.test(entry.name)) files.push(full); } }
walk('src');
let unresolved = 0;
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  for (const match of source.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
    const target = path.resolve(path.dirname(file), match[1]);
    if (![target, `${target}.js`, `${target}.jsx`, `${target}.json`, path.join(target, 'index.js'), path.join(target, 'index.jsx')].some(candidate => fs.existsSync(candidate))) {
      console.error(`✗ Unresolved import in ${file}: ${match[1]}`); unresolved++;
    }
  }
}
if (unresolved) process.exitCode = 1; else pass(`Relative imports resolve across ${files.length} JS/JSX files.`);
if (!process.exitCode) console.log('\nProject data and source checks passed.');
