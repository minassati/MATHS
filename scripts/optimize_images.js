/**
 * Script d'optimisation des images
 * - Convertit PNG → WebP (gain ~70%)
 * - Garde les PNG originaux comme fallback
 * - Ne touche pas aux uploads (wossols de paiement)
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(__dirname, 'public', 'images');

async function optimizeImages() {
    const files = fs.readdirSync(IMAGES_DIR);
    const images = files.filter(f => /\.(png|jpg|jpeg)$/i.test(f));

    console.log(`\n📸 ${images.length} images trouvées — optimisation en cours...\n`);

    let totalOriginal = 0;
    let totalOptimized = 0;

    for (const file of images) {
        const inputPath = path.join(IMAGES_DIR, file);
        const baseName = path.basename(file, path.extname(file));
        const outputPath = path.join(IMAGES_DIR, baseName + '.webp');

        const originalSize = fs.statSync(inputPath).size;
        totalOriginal += originalSize;

        try {
            await sharp(inputPath)
                .resize({
                    width: 1200,          // Max largeur 1200px (suffit pour le web)
                    withoutEnlargement: true  // Ne pas agrandir les petites images
                })
                .webp({ quality: 82 })    // Qualité 82 = excellent rapport qualité/taille
                .toFile(outputPath);

            const newSize = fs.statSync(outputPath).size;
            totalOptimized += newSize;

            const gain = Math.round((1 - newSize / originalSize) * 100);
            const originalKB = Math.round(originalSize / 1024);
            const newKB = Math.round(newSize / 1024);

            console.log(`✅ ${file.padEnd(45)} ${originalKB} KB → ${newKB} KB  (-${gain}%)`);
        } catch (err) {
            console.error(`❌ Erreur sur ${file}:`, err.message);
        }
    }

    const totalGain = Math.round((1 - totalOptimized / totalOriginal) * 100);
    console.log(`\n${'─'.repeat(65)}`);
    console.log(`📦 Total original : ${Math.round(totalOriginal / 1024)} KB`);
    console.log(`📦 Total optimisé : ${Math.round(totalOptimized / 1024)} KB`);
    console.log(`🚀 Gain total     : -${totalGain}% (${ Math.round((totalOriginal - totalOptimized) / 1024) } KB économisés)\n`);
}

optimizeImages();
