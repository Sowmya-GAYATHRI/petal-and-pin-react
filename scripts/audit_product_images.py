#!/usr/bin/env python3
"""Optional perceptual-hash audit for Petal & Pin product images.
Requires: Pillow, numpy, scipy
Run from the project root: python scripts/audit_product_images.py
"""
import hashlib, json
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.fftpack import dct

ROOT = Path(__file__).resolve().parents[1]
products = json.loads((ROOT / "src/data/products.json").read_text(encoding="utf-8"))

def phash(image):
    image = image.convert("L").resize((32, 32), Image.Resampling.LANCZOS)
    values = dct(dct(np.asarray(image, dtype=float), axis=0, norm="ortho"),
                 axis=1, norm="ortho")[:8, :8].flatten()[1:]
    median = np.median(values)
    bits = values > median
    value = 0
    for bit in bits:
        value = (value << 1) | int(bit)
    return value

def distance(a, b):
    return (a ^ b).bit_count()

records, failures = [], []
seen_paths, seen_sha = set(), {}
for product in products:
    rel = product["image"].lstrip("/")
    path = ROOT / "public" / rel
    if rel in seen_paths:
        failures.append(f"Duplicate image path: {product['id']} -> {rel}")
    seen_paths.add(rel)
    if not path.exists():
        failures.append(f"Missing image: {product['id']} -> {rel}")
        continue
    raw = path.read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    if sha in seen_sha:
        failures.append(f"Identical image bytes: {seen_sha[sha]} and {product['id']}")
    seen_sha[sha] = product["id"]
    with Image.open(path) as image:
        records.append((product["id"], phash(image)))

similar = []
for i, (id_a, hash_a) in enumerate(records):
    for id_b, hash_b in records[i+1:]:
        d = distance(hash_a, hash_b)
        if d <= 4:
            similar.append({"productA": id_a, "productB": id_b, "distance": d})

report = {
    "products": len(products),
    "imagePaths": len(seen_paths),
    "uniqueSha256": len(seen_sha),
    "missingOrDuplicatePathOrFileFailures": failures,
    "perceptualThreshold": 4,
    "similarPairsFlagged": similar
}
(ROOT / "product-image-audit.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print(json.dumps({k: (len(v) if isinstance(v, list) else v) for k, v in report.items()}, indent=2))
if failures or similar:
    raise SystemExit(1)
