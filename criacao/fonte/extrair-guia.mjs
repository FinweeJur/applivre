// Converte o guia de design (Markdown) em dados estruturados para a página /criacao/.
// Uso: node criacao/fonte/extrair-guia.mjs "caminho/guiadesign.md"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const origem = process.argv[2] || 'C:/Users/teste/Documents/Obsidian Vault/guias/guiadesign.md';
const destino = path.join(aqui, 'dados.mjs');

const bruto = fs.readFileSync(origem, 'utf8').replace(/\r/g, '');
const linhas = bruto.split('\n');

function limparCelula(s) {
  return s
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^[✅⚠️]\s*/u, '')
    .replace(/[\uFE0F\u200D]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseLinhaTabela(l) {
  if (!l.trim().startsWith('|')) return null;
  const celulas = l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  if (celulas.every((c) => /^:?-{2,}:?$/.test(c) || c === '')) return null;
  return celulas;
}

const secoes = [];
const stack = [];
const dica = [];
let secaoAtual = null;
let subAtual = null;
let tabelaCabecalho = null;

function slugify(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

for (let i = 0; i < linhas.length; i++) {
  const l = linhas[i];
  const h2 = l.match(/^##\s+(.*)$/);
  if (h2) {
    const texto = h2[1].trim();
    if (/^Resumo\s+—\s+Stack Mínimo Recomendado/i.test(texto)) {
      secaoAtual = null; subAtual = null; tabelaCabecalho = null;
      // tabela seguinte é o stack
      let j = i + 1;
      while (j < linhas.length && !linhas[j].trim().startsWith('|')) j++;
      while (j < linhas.length && linhas[j].trim().startsWith('|')) {
        const c = parseLinhaTabela(linhas[j]);
        if (c && c.length >= 2 && !/^Para$/i.test(c[0])) stack.push({ para: limparCelula(c[0]), use: limparCelula(c[1]) });
        j++;
      }
      continue;
    }
    const m = texto.match(/^(\d+)\.\s*(.+)$/);
    const numero = m ? Number(m[1]) : 0;
    const titulo = m ? m[2].trim() : texto;
    secaoAtual = { numero, slug: slugify(titulo), titulo, itens: [], subsecoes: [] };
    if (!secAtualIsApi(secaoAtual)) secoes.push(secaoAtual);
    else secoes.push(secaoAtual);
    subAtual = null; tabelaCabecalho = null;
    // descrição em blockquote logo após título
    let j = i + 1;
    if (linhas[j] && linhas[j].trim() === '') j++;
    if (linhas[j] && linhas[j].trim().startsWith('>')) {
      secaoAtual.descricao = limparCelula(linhas[j].trim().replace(/^>\s*/, ''));
    }
    continue;
  }
  const h3 = l.match(/^###\s+(.*)$/);
  if (h3 && secaoAtual) {
    subAtual = { titulo: h3[1].trim(), slug: slugify(h3[1].trim()), itens: [] };
    secaoAtual.subsecoes.push(subAtual);
    tabelaCabecalho = null;
    continue;
  }
  if (l.trim().startsWith('|')) {
    const c = parseLinhaTabela(l);
    if (!c) continue;
    const primeira = c[0];
    if (/^(Ferramenta|API)$/i.test(primeira)) { tabelaCabecalho = c; continue; }
    if (!tabelaCabecalho) tabelaCabecalho = ['Ferramenta', 'Uso', 'Grátis?'];
    if (secaoAtual) {
      const link = l.match(/\[([^\]]+)\]\(([^)]+)\)/);
      const nome = limparCelula(link ? link[1] : primeira);
      const url = link ? link[2] : '';
      const uso = limparCelula(c[1] || '');
      const terceiro = limparCelula(c[2] || '');
      if (/^API$/i.test(tabelaCabecalho[0])) {
        const item = { nome, url, uso, auth: terceiro, tipo: 'api' };
        if (subAtual) subAtual.itens.push(item); else secaoAtual.itens.push(item);
      } else {
        const status = terceiro;
        const freemium = /freemium/i.test(status);
        const openSource = /open source/i.test(status);
        const gratis = /grátis/i.test(status) || openSource;
        const detalhe = status.replace(/^(Grátis|Open Source|Freemium)\s*/i, '').replace(/^\((.*)\)$/, '$1');
        const item = { nome, url, uso, status, gratis, openSource, freemium, tipo: 'ferramenta' };
        if (subAtual) subAtual.itens.push(item); else secaoAtual.itens.push(item);
      }
    }
    continue;
  }
  if (l.trim().startsWith('>') && /^\s*>\s*[⚡✅⚠️]/.test(l)) {
    dica.push(limparCelula(l.trim().replace(/^>\s*/, '')));
  }
}

function secAtualIsApi(s) { return /^APIs/i.test(s.titulo); }

// Normaliza a seção 16 (APIs): junta subseções como itens de um catálogo próprio.
const apiSecao = secoes.find((s) => /^APIs/i.test(s.titulo));
if (apiSecao) {
  apiSecao.categorias = apiSecao.subsecoes.map((sub) => ({ slug: sub.slug, titulo: sub.titulo, itens: sub.itens }));
  apiSecao.todosItens = apiSecao.subsecoes.flatMap((s) => s.itens);
  delete apiSecao.subsecoes;
}

const totalFerramentas = secoes.filter((s) => !/^APIs/i.test(s.titulo)).reduce((n, s) => n + s.itens.length, 0);
const totalApis = apiSecao ? apiSecao.todosItens.length : 0;

const dados = {
  titulo: 'Guia de Design — Ferramentas Grátis & Open Source',
  descricao: 'Catálogo completo de ferramentas gratuitas para design de interfaces, branding, ilustração, SVGs, imagens e assets visuais.',
  secoes,
  stack,
  dica,
  totais: { ferramentas: totalFerramentas, apis: totalApis, categorias: secoes.length }
};

const cabecalho = `// Gerado a partir do guia de design (Markdown) por criacao/fonte/extrair-guia.mjs.\n// Para atualizar: node criacao/fonte/extrair-guia.mjs "caminho/do/guiadesign.md"\n`;
fs.writeFileSync(destino, cabecalho + 'export const GUIA = ' + JSON.stringify(dados, null, 2) + ';\n', 'utf8');
console.log('dados.mjs gerado:', totalFerramentas, 'ferramentas,', totalApis, 'APIs,', secoes.length, 'categorias,', stack.length, 'linhas de stack');
