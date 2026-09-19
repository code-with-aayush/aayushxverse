// d:\Freelance Projects\clg projects\catalog\scripts\generate-favicons.mjs
// Generate PNG favicons and apple-touch-icon from the AXV brand SVG badge.
import sharp from "sharp";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

const ROOT = join(import.meta.dirname, "..");
const svgPath = join(ROOT, "AXV_Brand_Assets", "SVG", "AXV-favicon-dark.svg");
const svgBuffer = readFileSync(svgPath);

const sizes = [
  { name: "favicon-32x32.png", size: 32 },
  { name: "favicon-48x48.png", size: 48 },
  { name: "favicon-64x64.png", size: 64 },
  { name: "favicon-128x128.png", size: 128 },
  { name: "favicon-256x256.png", size: 256 },
  { name: "apple-touch-icon.png", size: 180 },
];

for (const { name, size } of sizes) {
  await sharp(svgBuffer, { density: Math.max(300, size * 3) })
    .resize(size, size)
    .png()
    .toFile(join(ROOT, "public", name));
  console.log(`  ✓ public/${name} (${size}×${size})`);
}

// Also generate the apple-icon.png for src/app/
await sharp(svgBuffer, { density: 540 })
  .resize(180, 180)
  .png()
  .toFile(join(ROOT, "src", "app", "apple-icon.png"));
console.log("  ✓ src/app/apple-icon.png (180×180)");

// Generate favicon.ico (contains 16, 32, 48 in a single ICO file)
// ICO is just a BMP/PNG container. We'll create a simple one with the 32px PNG.
// For proper multi-size ICO, we build it manually.
const icoSizes = [16, 32, 48];
const pngBuffers = [];
for (const s of icoSizes) {
  const buf = await sharp(svgBuffer, { density: Math.max(300, s * 6) })
    .resize(s, s)
    .png()
    .toBuffer();
  pngBuffers.push({ size: s, data: buf });
}

// Build ICO file (PNG-based ICO format)
function buildIco(images) {
  const headerSize = 6;
  const dirEntrySize = 16;
  const numImages = images.length;
  let offset = headerSize + dirEntrySize * numImages;

  // ICO header
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);        // reserved
  header.writeUInt16LE(1, 2);        // type: 1 = ICO
  header.writeUInt16LE(numImages, 4); // count

  const dirEntries = [];
  for (const img of images) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(img.size >= 256 ? 0 : img.size, 0);  // width
    entry.writeUInt8(img.size >= 256 ? 0 : img.size, 1);  // height
    entry.writeUInt8(0, 2);           // color palette
    entry.writeUInt8(0, 3);           // reserved
    entry.writeUInt16LE(1, 4);        // color planes
    entry.writeUInt16LE(32, 6);       // bits per pixel
    entry.writeUInt32LE(img.data.length, 8);  // size of PNG data
    entry.writeUInt32LE(offset, 12);          // offset
    dirEntries.push(entry);
    offset += img.data.length;
  }

  return Buffer.concat([header, ...dirEntries, ...images.map((i) => i.data)]);
}

const icoBuffer = buildIco(pngBuffers);
writeFileSync(join(ROOT, "public", "favicon.ico"), icoBuffer);
console.log("  ✓ public/favicon.ico (16, 32, 48)");

console.log("\nAll favicons generated successfully.");
