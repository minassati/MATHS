// Optimize JPEG images to WebP using sharp
// Run with: npm run img:optim
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '..', 'public', 'images');

fs.readdirSync(imagesDir).forEach(file => {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') {
    const base = path.basename(file, ext);
    const inputPath = path.join(imagesDir, file);
    const outputPath = path.join(imagesDir, `${base}.webp`);
    sharp(inputPath)
      .webp({ quality: 80 })
      .toFile(outputPath)
      .then(info => {
        console.log(`Converted ${file} → ${base}.webp (${info.size} bytes)`);
      })
      .catch(err => {
        console.error(`Failed to convert ${file}:`, err);
      });
  }
});
