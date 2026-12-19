// Gera /temas/index.html — página autocontida dos temas visuais do AppLivre.
// Uso: node temas/fonte/gerar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEMAS, contraste } from './temas-dados.mjs';
import { injetarWidget } from '../../assistente/fonte/widget.mjs';

const fonte = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(fonte, '..', '..');

const numero = (n) => n.toFixed(2).replace('.', ',');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function cartao(t) {
  const cTexto = contraste(t.text, t.surface);
  const cSuave = contraste(t.soft, t.surface);
  const cFoco = Math.min(contraste(t.focus, t.surface), contraste(t.focus, t.bg));
  const cAcento = contraste(t.accent, t.accentInk);
  const minimoTexto = t.id === 'alto' ? 7 : 4.5;
  if (cTexto < minimoTexto || cSuave < minimoTexto || cFoco < 3 || cAcento < 4.5) {
    throw new Error(`Contraste insuficiente no tema ${t.id}: texto ${cTexto.toFixed(2)}, suave ${cSuave.toFixed(2)}, foco ${cFoco.toFixed(2)}, destaque ${cAcento.toFixed(2)}`);
  }
  const swatches = [
    ['Fundo', t.bg],
    ['Superfície', t.surface],
    ['Tinta', t.text],
    ['Destaque', t.accent],
    ['Primária', t.primary]
  ];
  const previewStyle = `--tp-bg:${t.bg};--tp-surface:${t.surface};--tp-ink:${t.text};--tp-soft:${t.soft};--tp-accent:${t.accent};--tp-accent-ink:${t.accentInk};--tp-brand:${t.primary};--tp-border:${t.border}`;
  return `      <article class="tema-card" data-tema-card="${t.id}" aria-labelledby="tema-nome-${t.id}">
        <div class="tema-preview" style="${previewStyle}" aria-hidden="true">
          <div class="tema-preview__topo"><span>APPLIVRE_</span><span class="tema-preview__chip">Aa</span></div>
          <div class="tema-preview__corpo">
            <strong>Leitura confortável</strong>
            <p>Ferramentas abertas, guias e soberania em texto claro.</p>
            <span class="tema-preview__btn">Explorar</span>
          </div>
          <div class="tema-preview__barra"><span></span><span></span><span></span></div>
        </div>
        <div class="tema-card__info">
          <span class="kicker">${esc(t.tipo)}</span>
          <h3 id="tema-nome-${t.id}">${esc(t.nome)}</h3>
          <p>${esc(t.descricao)}</p>
          <ul class="tema-swatches" aria-label="Cores do tema ${esc(t.nome)}">
            ${swatches.map(([nome, cor]) => `<li><span style="background:${cor}" aria-hidden="true"></span>${nome}</li>`).join('')}
          </ul>
          <p class="tema-medida">Contraste WCAG: texto/superfície <strong>${numero(cTexto)}:1</strong> · suave <strong>${numero(cSuave)}:1</strong> · foco <strong>${numero(cFoco)}:1</strong></p>
          <button type="button" class="btn tema-card__btn" data-tema-opcao="${t.id}" aria-pressed="false">Usar tema</button>
        </div>
      </article>`;
}

const cards = TEMAS.map(cartao).join('\n');
const css = fs.readFileSync(path.join(raiz, 'soberania', 'fonte', 'soberania.css'), 'utf8');
const js = fs.readFileSync(path.join(raiz, 'soberania', 'fonte', 'soberania.js'), 'utf8');

let html = fs.readFileSync(path.join(fonte, 'modelo.html'), 'utf8');
html = html
  .replace('{{CSS}}', () => css)
  .replace('{{CARDS}}', () => cards)
  .replace('{{JS}}', () => js.replace(/<\/script/gi, '<\\/script'));
html = injetarWidget(html).replace(/\n{3,}/g, '\n\n');

const destino = path.join(raiz, 'temas', 'index.html');
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, html, 'utf8');
console.log('temas/index.html gerado:', Buffer.byteLength(html), 'bytes,', TEMAS.length, 'temas');
