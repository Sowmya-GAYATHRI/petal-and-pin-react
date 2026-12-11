import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import products from '../src/data/products.json' with { type: 'json' };

const root = process.cwd();
const failures = [];
const paths = products.map(p => p.image);
const uniquePaths = new Set(paths);
const hashes = new Map();

if (products.length !== 250) failures.push(`Expected 250 products; found ${products.length}.`);
if (new Set(products.map(p => p.id)).size !== products.length) failures.push('Duplicate product IDs found.');
if (uniquePaths.size !== products.length) failures.push('Primary image paths are reused by multiple products.');

for (const product of products) {
  const file = path.join(root, 'public', product.image.replace(/^\//, ''));
  if (!fs.existsSync(file)) {
    failures.push(`Missing image: ${product.id} -> ${product.image}`);
    continue;
  }
  const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  if (hashes.has(hash)) failures.push(`Identical image bytes: ${hashes.get(hash)} and ${product.id}`);
  else hashes.set(hash, product.id);
}
if (failures.length) {
  console.error(failures.join('\\n'));
  process.exit(1);
}
console.log(`Image audit passed: ${products.length} products, ${uniquePaths.size} unique image paths, ${hashes.size} unique SHA-256 hashes, 0 missing images.`);
