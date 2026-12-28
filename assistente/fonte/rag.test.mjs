// Golden set por intenção: paráfrases da mesma pergunta têm de cair na mesma
// família de fonte. Rodar com: node --test assistente/fonte/rag.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarIndice } from './rag.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const KB = JSON.parse(fs.readFileSync(path.join(aqui, 'conhecimento.json'), 'utf8'));
const buscador = criarIndice(KB.chunks);
const topo = (pergunta, limite = 3) => buscador.recuperar(pergunta, limite);
const titulos = (pergunta, limite = 3) => topo(pergunta, limite).map((r) => r.trecho.titulo);

const INTENCOES = [
  {
    nome: 'rádio do site',
    alvo: '#radio',
    perguntas: ['rádio', 'ouvir música no site', 'estações de rádio', 'como escuto rádio aqui', 'tem rádio no site?']
  },
  {
    nome: 'criação de sites e apps',
    alvo: '/criacao/',
    perguntas: ['criar aplicativo', 'como faço um app?', 'quero fazer um site', 'criar site sem programar', 'aprender a criar apps', 'ferramenta para criar site']
  },
  {
    nome: 'kits de IA livre',
    alvo: '/ia-livre/',
    perguntas: ['kits de ia livre', 'inteligência artificial gratuita', 'ferramentas de IA livre']
  },
  {
    nome: 'acessibilidade do site',
    alvo: '/soberania/sobre/',
    perguntas: ['como deixo o site acessível', 'aumentar letra do site', 'alto contraste', 'vlibras']
  },
  {
    nome: 'licença do site',
    alvo: '/licenca/',
    perguntas: ['qual a licença do site?', 'licença de uso']
  }
];

for (const intencao of INTENCOES) {
  test(`intenção ${intencao.nome}: todas as paráfrases chegam em ${intencao.alvo}`, () => {
    for (const pergunta of intencao.perguntas) {
      assert.equal(topo(pergunta, 1)[0]?.trecho.url, intencao.alvo, `pergunta: ${pergunta}`);
    }
  });
}

test('nome próprio não é capturado pela intenção da rádio', () => {
  assert.match(topo('Rádio Nacional', 1)[0].trecho.titulo, /Nacional/);
});

const FAMILIAS = [
  {
    nome: 'hospedagem gratuita',
    perguntas: ['hospedar site de graça', 'onde ponho meu site sem pagar', 'hospedagem gratuita de site', 'como publicar um site grátis'],
    contem: /hospedagem/i
  },
  {
    nome: 'edição de imagem',
    perguntas: ['editar imagem', 'como edito uma foto?', 'ferramenta para mexer em imagem', 'tratamento de foto', 'editar fotos online'],
    contem: /imagem|foto/i
  },
  {
    nome: 'planilhas',
    perguntas: ['abrir planilha', 'editar xlsx online', 'ferramenta para planilha', 'planilha no navegador'],
    contem: /planilha/i
  },
  {
    nome: 'privacidade',
    perguntas: ['proteger meus dados', 'privacidade e LGPD', 'meus dados estão seguros?', 'ferramenta de privacidade'],
    contem: /privacidade/i
  }
];

for (const familia of FAMILIAS) {
  test(`família ${familia.nome}: toda paráfrase tem um resultado da família no top 3`, () => {
    for (const pergunta of familia.perguntas) {
      assert.ok(titulos(pergunta).some((t) => familia.contem.test(t)), `pergunta: ${pergunta} | top3: ${titulos(pergunta).join(' || ')}`);
    }
  });
}

test('substring não vaza: "graça" não puxa "gravação"', () => {
  assert.ok(!titulos('hospedar site de graça', 5).some((t) => /gravação/i.test(t)));
});

test('ordem é determinística entre chamadas', () => {
  const a = buscador.recuperar('editar imagem', 7).map((r) => r.trecho.id);
  const b = criarIndice(KB.chunks).recuperar('editar imagem', 7).map((r) => r.trecho.id);
  assert.deepEqual(a, b);
});
