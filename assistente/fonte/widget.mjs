// Bloco inline do Assistente AppLivre + Rádio AppLivre para injetar em qualquer página.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESTACOES, RADIO_VERIFICADO_EM } from './estacoes.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const MARCA_INICIO = '<!-- AA-WIDGET-INICIO -->';
const MARCA_FIM = '<!-- AA-WIDGET-FIM -->';

export function blocoWidget() {
  const css = fs.readFileSync(path.join(aqui, 'widget.css'), 'utf8');
  const js = fs.readFileSync(path.join(aqui, 'widget.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
  const dados = JSON.stringify(ESTACOES).replace(/</g, '\\u003c');
  return `${MARCA_INICIO}
<style data-assistente>${css}</style>
<script data-assistente-dados>window.__AA_ESTACOES=${dados};window.__AA_RADIO_VERIFICADO=${JSON.stringify(RADIO_VERIFICADO_EM)};</script>
<script data-assistente>${js}</script>
${MARCA_FIM}
`;
}

export function injetarWidget(html) {
  const bloco = blocoWidget();
  const re = /<!-- AA-WIDGET-INICIO -->[\s\S]*?<!-- AA-WIDGET-FIM -->\n?/g;
  if (re.test(html)) return html.replace(re, () => bloco);
  const idx = html.lastIndexOf('</body>');
  if (idx === -1) throw new Error('</body> não encontrado para injetar o widget.');
  return html.slice(0, idx) + bloco + html.slice(idx);
}
