import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const fonte = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(path.join(fonte, 'soberania.css'), 'utf8');
const dados = fs.readFileSync(path.join(fonte, 'dados.js'), 'utf8');
const js = fs.readFileSync(path.join(fonte, 'soberania.js'), 'utf8');
let html = fs.readFileSync(path.join(fonte, 'modelo.html'), 'utf8');

const alvoCss = /<link rel="stylesheet" href="\/soberania\/soberania\.css\?v=[^"]*">/;
if (!alvoCss.test(html)) throw new Error('Tag do CSS não encontrada no modelo.');
html = html.replace(alvoCss, () => '<style>\n' + css + '\n</style>');

const alvoDados = /<script src="\/soberania\/dados\.js\?v=[^"]*"><\/script>/;
const alvoJs = /<script src="\/soberania\/soberania\.js\?v=[^"]*"><\/script>/;
if (!alvoDados.test(html) || !alvoJs.test(html)) throw new Error('Tags dos scripts não encontradas no modelo.');
const inline = '<script>\n' + (dados + '\n' + js).replace(/<\/script/gi, '<\\/script') + '\n</script>';
// Usa função como replacement para preservar sequências como $$ do JavaScript.
html = html.replace(alvoDados, () => inline).replace(alvoJs, () => '');
html = html.replace(/\n{3,}/g, '\n\n');

const saida = path.join(fonte, '..', 'index.html');
fs.writeFileSync(saida, html, 'utf8');
console.log('index.html gerado com CSS, dados e JS inline:', Buffer.byteLength(html), 'bytes');
