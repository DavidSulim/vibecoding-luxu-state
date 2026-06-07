const fs = require('fs');

const path = './lib/mock-data.ts';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(/imageUrl:\s*string;/g, 'images: string[];');

const defaultImages = [
  "'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80'",
  "'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'",
  "'https://images.unsplash.com/photo-1600607687931-cebf00463290?auto=format&fit=crop&w=800&q=80'"
];

content = content.replace(/imageUrl:\s*('[^']+'),/g, (match, p1) => {
  return `images: [\n      ${p1},\n      ${defaultImages[0]},\n      ${defaultImages[1]},\n      ${defaultImages[2]}\n    ],`;
});

fs.writeFileSync(path, content, 'utf8');
console.log('mock-data.ts updated!');
