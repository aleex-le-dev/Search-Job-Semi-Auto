const fs = require('fs');
const path = require('path');

// Le webpack de Next 13 ne sait pas compiler pdf.js : ses fichiers sont copiés dans public/ et chargés tels quels par le navigateur.
// Fait ici et non dans un script npm, car Netlify lance « next build » directement.
const pdfjs = path.join(path.dirname(require.resolve('pdfjs-dist/package.json')), 'legacy', 'build');
const pdfjsPublic = path.join(__dirname, 'public', 'pdfjs');
fs.mkdirSync(pdfjsPublic, { recursive: true });
for (const file of ['pdf.min.mjs', 'pdf.worker.min.mjs']) {
  fs.copyFileSync(path.join(pdfjs, file), path.join(pdfjsPublic, file));
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;
