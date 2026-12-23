// Gera /ia-livre/index.html — página autocontida dos Kits de IA livre do AppLivre.
// Uso: node ia-livre/fonte/gerar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { injetarWidget } from '../../assistente/fonte/widget.mjs';
import {
  ATUALIZADO, PRIVACIDADE, KITS, BASE, CAMADAS, RIS_BARRAS, ESCADA, RECEITA_MODELO,
  MEMORIA, TECNICAS, ROTEAMENTO, LGPD, FASES, RISCOS, FONTES
} from './dados.mjs';

const fonte = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(fonte, '..', '..');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const num = (n) => String(n).replace('.', ',');
const pct = (n) => Math.round(n * 1000) / 1000;

// Validações simples para não publicar dados quebrados.
const ids = new Set();
for (const k of KITS) {
  if (ids.has(k.id)) throw new Error('Kit com id repetido: ' + k.id);
  ids.add(k.id);
  if (!PRIVACIDADE[k.priv]) throw new Error('Privacidade inválida no kit ' + k.id);
  if (!['ONG', 'Empresa'].includes(k.setor)) throw new Error('Setor inválido no kit ' + k.id);
  if (k.passos.length < 3 || k.passos.length > 5) throw new Error('Receita do kit ' + k.id + ' deve ter de 3 a 5 passos');
}

const semaforo = (p) => `<span class="ilv-semaforo ilv-semaforo--${p}">${esc(PRIVACIDADE[p].nome)}<span class="sr-only">: ${esc(PRIVACIDADE[p].texto)}</span></span>`;

function cartaoKit(k) {
  return `      <article class="ilv-kit" id="${k.id}" data-ilv-kit="${k.id}" data-setor="${k.setor}" data-priv="${k.priv}" aria-labelledby="${k.id}-titulo">
        <div class="ilv-kit__topo"><span>${k.setor === 'ONG' ? 'ONG' : 'Pequena empresa'} · ${esc(k.ramo)}</span></div>
        <h3 id="${k.id}-titulo">${esc(k.nome)}</h3>
        <p class="ilv-kit__dor">${esc(k.dor)}</p>
        <ol>${k.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
        <p class="ilv-kit__ferr"><strong>Ferramentas:</strong> ${esc(k.ferramentas)}</p>
        <div class="ilv-kit__rodape"><span>${esc(k.maquina)}</span>${semaforo(k.priv)}<button type="button" class="ilv-copiar" data-ilv-copiar="${k.id}">Copiar em Markdown</button></div>
      </article>`;
}

const chip = (grupo, valor, rotulo) => `<button type="button" class="chip" data-ilv-filtro="${grupo}" data-valor="${valor}" aria-pressed="${valor === 'todos'}">${esc(rotulo)}</button>`;

const secaoKits = `  <section class="principio" id="kits" aria-labelledby="kits-titulo">
    <span class="kicker">Escolha seu setor</span>
    <h2 class="titulo-bloco" id="kits-titulo">${KITS.length} kits para ONGs e pequenos negócios</h2>
    <form class="ilv-filtros" role="search" aria-label="Filtrar kits">
      <div class="campo campo--busca">
        <label for="ilv-busca">Buscar</label>
        <input id="ilv-busca" type="search" placeholder="restaurante, notas fiscais, WhatsApp…" autocomplete="off">
      </div>
      <div class="ilv-grupo" role="group" aria-label="Filtrar por setor">
        <div class="chips">${chip('setor', 'todos', 'Todos')}${chip('setor', 'ONG', 'ONGs')}${chip('setor', 'Empresa', 'Pequenas empresas')}</div>
      </div>
      <div class="ilv-grupo" role="group" aria-label="Filtrar por privacidade">
        <div class="chips">${chip('priv', 'todos', 'Qualquer privacidade')}${chip('priv', 'v', 'Verde')}${chip('priv', 'a', 'Amarelo')}${chip('priv', 'r', 'Vermelho')}</div>
      </div>
    </form>
    <p class="ilv-contagem" id="ilv-contagem" aria-live="polite">${KITS.length} de ${KITS.length} kits</p>
    <div class="ilv-grade">
${KITS.map(cartaoKit).join('\n')}
    </div>
    <p class="ilv-vazio" id="ilv-vazio" hidden>Nenhum kit com esse filtro. Tente outra palavra ou limpe os filtros.</p>
    <div class="ilv-legenda" aria-label="Legenda do semáforo de privacidade">
      ${Object.entries(PRIVACIDADE).map(([p, v]) => `<span class="ilv-semaforo ilv-semaforo--${p}">${esc(v.nome)}: ${esc(v.texto)}</span>`).join('\n      ')}
    </div>
  </section>`;

const secaoBase = `  <section class="principio" id="base" aria-labelledby="base-titulo">
    <span class="kicker">Instale uma vez</span>
    <h2 class="titulo-bloco" id="base-titulo">Uma bancada comum serve a todos os kits</h2>
    <div class="ilv-duas">
      <div class="bloco" style="margin-top:0">
        <p>Os kits são receitas; a base é o fogão e as panelas. Instale uma vez e reaproveite em todos.</p>
        <p><strong>Licença importa.</strong> O n8n é ótimo, mas usa licença “fair-code”, que não é código aberto de verdade. Para liberdade plena, prefira Activepieces (MIT) ou Node-RED (Apache 2.0).</p>
        <p><strong>WhatsApp:</strong> use a API oficial ou migre para Telegram e Matrix. APIs não oficiais podem fazer o número ser bloqueado.</p>
      </div>
      <div class="ilv-tabela-wrap"><table class="ilv-tabela">
        <thead><tr><th scope="col">Função</th><th scope="col">Ferramenta aberta</th></tr></thead>
        <tbody>${BASE.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody>
      </table></div>
    </div>
  </section>`;

const item = ([nome, desc, url]) => `<li>${url ? `<a class="link-ref" href="${esc(url)}" rel="noopener">${esc(nome)}</a>` : `<strong>${esc(nome)}</strong>`} <span>${esc(desc)}</span></li>`;
const secaoFerramentas = `  <section class="principio" id="ferramentas" aria-labelledby="ferramentas-titulo">
    <span class="kicker">Mapa</span>
    <h2 class="titulo-bloco" id="ferramentas-titulo">O mapa de ferramentas cabe em seis camadas</h2>
    <div class="bloco"><p>Rodar, escolher o modelo, falar português, ajustar, agir e lembrar. Tudo aqui tem código aberto ou pesos abertos; leia a licença antes de usar comercialmente.</p></div>
    <div class="ilv-camadas">
${CAMADAS.map(([titulo, itens]) => `      <div class="ilv-camada"><h3>${esc(titulo)}</h3><ul>${itens.map(item).join('')}</ul></div>`).join('\n')}
    </div>
  </section>`;

const barra = (b) => {
  const cls = ['ilv-barra', b.destaque ? 'ilv-barra--destaque' : '', b.valor === null ? 'ilv-barra--falha' : ''].filter(Boolean).join(' ');
  const largura = b.valor === null ? 0 : pct(b.valor);
  return `<div class="${cls}"><span>${esc(b.rotulo)}</span><div class="ilv-barra__trilho"><span class="ilv-barra__valor" style="width:${largura}%"></span><span class="ilv-barra__texto">${esc(b.texto)}</span></div></div>`;
};
const secaoRis = `  <section class="principio" id="ris-kernel" aria-labelledby="ris-titulo">
    <span class="kicker">Destaque nacional · Facom-UFU</span>
    <h2 class="titulo-bloco" id="ris-titulo">RIS-Kernel, da UFU, lê 65 mil tokens só com CPU</h2>
    <div class="ilv-duas">
      <div class="bloco" style="margin-top:0">
        <p>Criado pelo professor Anderson R. Santos, da Faculdade de Computação da UFU, o RIS-Kernel deixa a atenção esparsa na hora da execução, sem retreinar o modelo. O custo da atenção cai de O(N²) para O(N log N).</p>
        <p>Pense num detetive numa biblioteca: em vez de comparar cada página com todas as outras, ele usa uma lupa que só olha as ligações que importam. A ideia veio da biologia, do software GenPPI, que prevê redes de interação de proteínas.</p>
        <p>Em novembro de 2026, entrou no Banco Brasileiro de Soluções de IA para a Gestão Pública, por processar documentos sem enviá-los para fora da instituição.</p>
        <p><a class="link-ref" href="https://github.com/santosardr/riskernel" rel="noopener">Código no GitHub</a> · <a class="link-ref" href="https://huggingface.co/spaces/santosardr/ris-kernel-demo" rel="noopener">Demonstração</a> · <a class="link-ref" href="https://doi.org/10.1038/s41598-026-59160-z" rel="noopener">Artigo na Scientific Reports</a> · <a class="link-ref" href="https://doi.org/10.5281/zenodo.20476758" rel="noopener">Preprint</a></p>
      </div>
      <div class="bloco" style="margin-top:0">
        <p><strong>Acurácia com Qwen2-1.5B-Instruct em servidor só com CPU</strong></p>
        <div class="ilv-barras">${RIS_BARRAS.map(barra).join('')}</div>
        <p>Números medidos pelos autores, com 5% de densidade de atenção a 65 mil tokens e servidores de 16 a 128 GB de RAM. Reproduza com seus dados antes de adotar.</p>
      </div>
    </div>
  </section>`;

const secaoModelos = `  <section class="principio" id="modelos" aria-labelledby="modelos-titulo">
    <span class="kicker">Modelos próprios e pesquisa</span>
    <h2 class="titulo-bloco" id="modelos-titulo">Modelo próprio é uma escada: suba só quando o degrau anterior não bastar</h2>
    <div class="ilv-duas">
      <div>
        <div class="bloco" style="margin-top:0"><p>RAG é dar um livro ao aluno durante a prova; fine-tuning é um curso intensivo; pré-treino é alfabetizar de novo. Fine-tuning ensina comportamento, RAG fornece fatos. O erro mais comum é pedir fine-tuning quando o caso pedia RAG.</p></div>
        <ol class="ilv-escada">${ESCADA.map(([t, d], i) => `<li><span class="ilv-escada__n" aria-hidden="true">${i + 1}</span><div><strong>${esc(t)}</strong><p>${esc(d)}</p></div></li>`).join('')}</ol>
      </div>
      <div class="bloco" style="margin-top:0">
        <p><strong>Receita mínima de um modelo próprio</strong></p>
        <ol class="ilv-passos">${RECEITA_MODELO.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
        <p><strong>Para acelerar a pesquisa:</strong> arXiv, Semantic Scholar e Hugging Face Papers para buscar; Zotero e PaperQA2 para ler e perguntar com citação; AnythingLLM com seus PDFs como buscador privado; Jupyter, Colab ou Kaggle e MLflow para registrar cada experimento. Teste com 0,5B a 2B antes de escalar e confira toda referência que a IA trouxer.</p>
      </div>
    </div>
  </section>`;

const memLinha = ([n, a, b, c]) => `<div class="ilv-memoria__linha"><b>${n}</b><div class="ilv-memoria__barras"><span class="ilv-mem-16" style="width:${pct(a / 64 * 100)}%">~${num(a)} GB</span><span class="ilv-mem-8" style="width:${pct(b / 64 * 100)}%">~${num(b)} GB</span><span class="ilv-mem-4" style="width:${pct(c / 64 * 100)}%">~${num(c)} GB</span></div></div>`;
const secaoHardware = `  <section class="principio" id="pouco-hardware" aria-labelledby="hardware-titulo">
    <span class="kicker">Pouco hardware</span>
    <h2 class="titulo-bloco" id="hardware-titulo">Quantizar em 4 bits corta a memória para cerca de um quarto</h2>
    <div class="ilv-duas">
      <div class="bloco" style="margin-top:0">
        <p>Memória do modelo ≈ parâmetros × bits ÷ 8, mais 1 a 2 GB para o contexto. Valores aproximados; barras em escala até 64 GB: 16 bits, 8 bits e 4 bits.</p>
        <div class="ilv-memoria">${MEMORIA.map(memLinha).join('')}</div>
      </div>
      <div>
        <div class="bloco" style="margin-top:0"><p>É como fazer uma mudança num carro pequeno: compacte as caixas (quantização), leve só o necessário (LoRA e MoE), faça várias viagens (offload) e pegue o caminho mais curto (atenção esparsa).</p></div>
        <div class="ilv-tecnicas">${TECNICAS.map(([t, d]) => `<div><strong>${esc(t)}</strong>${esc(d)}</div>`).join('')}</div>
      </div>
    </div>
  </section>`;

const secaoPrivacidade = `  <section class="principio" id="privacidade" aria-labelledby="privacidade-titulo">
    <span class="kicker">Privacidade desde a concepção · compatível com chaves de API</span>
    <h2 class="titulo-bloco" id="privacidade-titulo">Local por padrão, nuvem por escolha</h2>
    <div class="bloco"><p>Todos os programas falam com um gateway local. Ele decide o que fica na máquina e o que pode sair, já anonimizado, para uma API externa. O gateway é a portaria do prédio: morador não sai sem autorização.</p></div>
    <div class="ilv-fluxo" role="img" aria-label="Fluxo: seus programas falam com o gateway local, que manda o sensível para modelos locais e só o texto anonimizado para APIs externas opcionais">
      <div class="ilv-caixa"><strong>Seus programas</strong>Open WebUI, agentes, Aider, Goose, scripts e notebooks</div>
      <div class="ilv-seta" aria-hidden="true">→</div>
      <div class="ilv-caixa"><strong>Gateway local (LiteLLM)</strong>Uma API no padrão OpenAI; chaves, cotas e auditoria com Langfuse
        <div class="ilv-caixa__interna"><strong>Anonimização</strong>Presidio + regras para CPF, CNPJ e RG; desfaz na volta</div>
        <div class="ilv-caixa__interna"><strong>Roteador</strong>É sensível? É difícil?</div>
      </div>
      <div class="ilv-seta" aria-hidden="true">→</div>
      <div class="ilv-lado">
        <div class="ilv-caixa ilv-caixa--local"><strong>Local (padrão)</strong>Ollama ou llama.cpp, RIS-Kernel, Qdrant ou pgvector. Nada sai da máquina.</div>
        <div class="ilv-caixa ilv-caixa--api"><strong>APIs externas (opcional)</strong>Com a sua chave, só para texto anonimizado e não sensível.</div>
      </div>
    </div>
    <div class="ilv-duas">
      <div class="bloco"><p><strong>Regras de roteamento</strong></p><ol class="ilv-passos">${ROTEAMENTO.map((r) => `<li>${esc(r)}</li>`).join('')}</ol></div>
      <div class="bloco"><p><strong>Boas práticas (LGPD)</strong></p><ul class="ilv-passos">${LGPD.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>
    </div>
  </section>`;

const marcas = [0, 4, 8, 12, 16, 20, 24];
const faseLinha = (f, i) => `<div class="ilv-fase-linha${i === 4 ? ' ilv-fase-linha--destaque' : ''}"><span>${esc(f[0])}</span><div class="ilv-fase-trilho"><i style="left:${pct((f[1] - 1) / 24 * 100)}%;width:${pct((f[2] - f[1] + 1) / 24 * 100)}%"></i><span class="sr-only">semanas ${f[1]} a ${f[2]}</span></div></div>`;
const semanas = (f) => f[1] === f[2] ? `semana ${f[1]}` : `semanas ${f[1]} a ${f[2]}`;
const secaoPlano = `  <section class="principio" id="plano" aria-labelledby="plano-titulo">
    <span class="kicker">Plano em fases</span>
    <h2 class="titulo-bloco" id="plano-titulo">Em 24 semanas, do chat local a um modelo próprio publicado</h2>
    <div class="bloco"><p>Hardware de referência: 16 GB de RAM; uma GPU de 8 a 12 GB ajuda, mas o treino pode ir para Colab ou Kaggle. A fase 4 é a mais longa, porque dados e avaliação tomam mais tempo que o treino.</p></div>
    <div class="ilv-cronograma" aria-label="Cronograma das fases por semana">
      <div class="ilv-eixo" aria-hidden="true"><span></span><div class="ilv-eixo__marcas">${marcas.map((m) => `<span style="left:${pct(m / 24 * 100)}%">sem. ${m}</span>`).join('')}</div></div>
      ${FASES.map(faseLinha).join('\n      ')}
    </div>
    <div class="ilv-fases">
${FASES.map((f) => `      <div class="ilv-fase"><h3>${esc(f[0])} · ${semanas(f)}</h3><ul>${f[3].map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p>Entregável: ${esc(f[4])}</p></div>`).join('\n')}
    </div>
    <div class="ilv-tabela-wrap" style="margin-top:1.25rem"><table class="ilv-tabela">
      <caption class="sr-only">Riscos e saídas</caption>
      <thead><tr><th scope="col">Risco</th><th scope="col">Saída</th></tr></thead>
      <tbody>${RISCOS.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>`;

const secaoFontes = `  <section class="principio" id="fontes" aria-labelledby="fontes-titulo">
    <span class="kicker">Consultadas em ${ATUALIZADO.split('-').reverse().join('/')}</span>
    <h2 class="titulo-bloco" id="fontes-titulo">Fontes</h2>
    <ul class="ilv-fontes">${FONTES.map(([t, u]) => `<li><a class="link-ref" href="${esc(u)}" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>
    <div class="bloco"><p>Os kits são sugestões para adaptar. Antes de instalar, escute quem vai usar: pergunte qual tarefa a equipe mais detesta fazer toda semana. Ferramentas e modelos citados mantêm suas próprias licenças.</p></div>
  </section>`;

const conteudo = [secaoKits, secaoBase, secaoFerramentas, secaoRis, secaoModelos, secaoHardware, secaoPrivacidade, secaoPlano, secaoFontes].join('\n\n');

const jsonld = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Kits de IA livre — AppLivre',
  description: `Kits de automação com inteligência artificial de código aberto para ONGs e pequenas empresas: ${KITS.length} receitas com semáforo de privacidade, mapa de ferramentas, RIS-Kernel da UFU, fine-tuning com pouco hardware e plano de 24 semanas.`,
  url: 'https://applivre-br.pages.dev/ia-livre/',
  inLanguage: 'pt-BR',
  dateModified: ATUALIZADO,
  license: 'https://applivre-br.pages.dev/licenca/',
  isPartOf: { '@type': 'WebSite', name: 'AppLivre', url: 'https://applivre-br.pages.dev/' }
}).replace(/</g, '\\u003c');

const dados = `window.__ILV_KITS=${JSON.stringify(KITS).replace(/</g, '\\u003c')};window.__ILV_PRIV=${JSON.stringify(PRIVACIDADE).replace(/</g, '\\u003c')};`;

const css = fs.readFileSync(path.join(raiz, 'soberania', 'fonte', 'soberania.css'), 'utf8') + '\n' + fs.readFileSync(path.join(fonte, 'ia-livre.css'), 'utf8');
const js = fs.readFileSync(path.join(raiz, 'soberania', 'fonte', 'soberania.js'), 'utf8');
const jsPagina = fs.readFileSync(path.join(fonte, 'ia-livre.js'), 'utf8');
const semScript = (s) => s.replace(/<\/script/gi, '<\\/script');

let html = fs.readFileSync(path.join(fonte, 'modelo.html'), 'utf8');
html = html
  .replace('{{CSS}}', () => css)
  .replace('{{JSONLD}}', () => jsonld)
  .replace('{{CONTEUDO}}', () => conteudo)
  .replace('{{JS}}', () => semScript(js))
  .replace('{{DADOS}}', () => dados)
  .replace('{{JS_PAGINA}}', () => semScript(jsPagina))
  .replaceAll('{{TOTAL_KITS}}', String(KITS.length))
  .replaceAll('{{ATUALIZADO}}', ATUALIZADO.split('-').reverse().join('/'));
if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error('Marcador sem substituir no modelo: ' + html.match(/\{\{[A-Z_]+\}\}/)[0]);
html = injetarWidget(html).replace(/\n{3,}/g, '\n\n');

const destino = path.join(raiz, 'ia-livre', 'index.html');
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, html, 'utf8');
console.log('ia-livre/index.html gerado:', Buffer.byteLength(html), 'bytes,', KITS.length, 'kits');
