import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const fonte = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(fonte, '..');
const css = fs.readFileSync(path.join(fonte, 'soberania.css'), 'utf8');
const dados = fs.readFileSync(path.join(fonte, 'dados.js'), 'utf8');
const js = fs.readFileSync(path.join(fonte, 'soberania.js'), 'utf8');

function montar({ modelo, saida, incluirDados }) {
  let html = fs.readFileSync(path.join(fonte, modelo), 'utf8');

  const alvoCss = /<link rel="stylesheet" href="\/soberania\/soberania\.css\?v=[^"]*">/;
  if (!alvoCss.test(html)) throw new Error('Tag do CSS não encontrada em ' + modelo + '.');
  html = html.replace(alvoCss, () => '<style>\n' + css + '\n</style>');

  const alvoJs = /<script src="\/soberania\/soberania\.js\?v=[^"]*"><\/script>/;
  if (!alvoJs.test(html)) throw new Error('Tag do JS não encontrada em ' + modelo + '.');
  let corpo = js;
  if (incluirDados) {
    const alvoDados = /<script src="\/soberania\/dados\.js\?v=[^"]*"><\/script>/;
    if (!alvoDados.test(html)) throw new Error('Tag dos dados não encontrada em ' + modelo + '.');
    corpo = dados + '\n' + js;
    html = html.replace(alvoDados, () => '');
  }
  const inline = '<script>\n' + corpo.replace(/<\/script/gi, '<\\/script') + '\n</script>';
  // Usa função como replacement para preservar sequências como $$ do JavaScript.
  html = html.replace(alvoJs, () => inline);
  html = html.replace(/\n{3,}/g, '\n\n');

  const destino = path.join(raiz, saida);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, html, 'utf8');
  console.log(saida + ' gerado com CSS e JS inline:', Buffer.byteLength(html), 'bytes');
}

montar({ modelo: 'modelo.html', saida: 'index.html', incluirDados: true });
montar({ modelo: 'waico-modelo.html', saida: 'waico/index.html', incluirDados: false });
