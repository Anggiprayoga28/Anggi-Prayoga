// Satukan semua aset ke satu halaman. Jalankan dari mana saja dengan Node.js.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const output = new URL('../Portofolio-Anggi-Prayoga.html', root);
const read = name => readFileSync(new URL(name, root), 'utf8');
const types = {
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.pdf': 'application/pdf'
};

function embed(path) {
  const mime = types[extname(path)];
  if (!mime) throw Error('Tipe berkas tidak didukung ' + path);
  return 'data:' + mime + ';base64,' + readFileSync(new URL(path, root)).toString('base64');
}

const licenses = readdirSync(new URL('assets/fonts/', root))
  .filter(file => file.endsWith('LICENSE.txt'))
  .map(file => read('assets/fonts/' + file))
  .join('\n\n');

const result = read('index.html')
  .replace(/  <link rel="preload" as="image".*\n/, '')
  .replace(/<link rel="stylesheet" href="(src\/[^"]+)">/g, (_, path) => {
    const css = read(path).replace(/url\("\.\.\/(assets\/[^"]+)"\)/g, (_, file) =>
      'url("' + embed(file) + '")');
    return '<style>\n' + css + '</style>';
  })
  .replace(/(href|src)="(assets\/[^"]+)"/g, (_, attr, path) => attr + '="' + embed(path) + '"')
  .replace('  <script defer src="src/scrapbook.js"></script>\n', '')
  .replace('</body>', () => '<script>\n' + read('src/scrapbook.js') +
    '</script>\n<script type="text/plain" id="font-licenses">\n' + licenses + '\n</script>\n</body>');

writeFileSync(output, result);
console.log(fileURLToPath(output));
