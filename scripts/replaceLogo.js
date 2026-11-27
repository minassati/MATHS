const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'views');
const searchString = /الرياضيات مع الأستاذ/g;
const replacementLogo = '<i class="bi bi-infinity text-primary"></i> رياضيات <span class="text-gradient">بولقرون</span>';
const replacementPlain = 'رياضيات بولقرون';

function replaceInFiles(dir) {
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            replaceInFiles(fullPath);
        } else if (fullPath.endsWith('.ejs')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let updated = false;

            if (content.includes('الرياضيات مع الأستاذ')) {
                // Pour le pied de page (h4 ou text) ou le titre on peut utiliser le logo html
                content = content.replace(searchString, replacementLogo);
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated: ${fullPath}`);
            }
        }
    });
}

replaceInFiles(directoryPath);
console.log('Remplacement du logo terminé !');
