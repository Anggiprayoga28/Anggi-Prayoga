// Chromium does not always download a PDF from file://, so keep a local copy.
import {readFile, writeFile} from 'node:fs/promises';

const pdf = await readFile(new URL('../assets/CV-Anggi-Prayoga.pdf', import.meta.url));
if (pdf.subarray(0,5).toString() !== '%PDF-') throw Error('File CV harus berupa PDF.');
const js = '// Dibuat oleh tools/offline-cv.mjs\n' +
  'document.querySelector(".cv").href = "data:application/pdf;base64,' + pdf.toString('base64') + '";\n';
await writeFile(new URL('../assets/cv-offline.js', import.meta.url),js);
