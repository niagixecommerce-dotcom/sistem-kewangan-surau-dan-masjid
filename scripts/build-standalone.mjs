import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('./dist');
const assetsDir = path.join(distDir, 'assets');

const jsPath = path.join(assetsDir, 'app.js');
if (!fs.existsSync(jsPath)) {
  console.error('Ralat: dist/assets/app.js tidak dijumpai.');
  process.exit(1);
}

const cssFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.css'));
const cssContent = cssFiles
  .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'))
  .join('\n');

const rawJs = fs.readFileSync(jsPath, 'utf8');
// Safely prevent any literal </script> inside bundled JS strings from closing the HTML tag
const safeJs = rawJs.replace(/<\/script/gi, '<\\/script');

const html = `<!doctype html>
<html lang="ms">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>e-Kewangan Masjid &amp; Surau</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
      rel="stylesheet"
    />
    <style>${cssContent}</style>
  </head>
  <body class="bg-[#052224] text-[#f5f1e6] antialiased">
    <div id="root"></div>
    <script>${safeJs}</script>
  </body>
</html>
`;

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
fs.writeFileSync(path.resolve('./index.html'), html, 'utf8');

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`✓ index.html serba lengkap berjaya dijana (${kb} KB) — sedia untuk double-click, GitHub Pages & pelayan Node.js.`);
