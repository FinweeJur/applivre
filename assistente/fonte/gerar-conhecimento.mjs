// Gera a base de conhecimento do Assistente AppLivre e do Rádio AppLivre.
// Uso: node assistente/fonte/gerar-conhecimento.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIA } from '../../criacao/fonte/dados.mjs';
import { EIXOS, DOCUMENTOS } from '../../soberania/fonte/paginas-dados.mjs';
import { ESTACOES, RADIO_VERIFICADO_EM } from './estacoes.mjs';
import { KITS as KITS_IA, PRIVACIDADE as PRIV_IA, ATUALIZADO as ATUALIZADO_IA } from '../../ia-livre/fonte/dados.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(aqui, '..', '..');
const dadosHome = JSON.parse(fs.readFileSync(path.join(aqui, 'dados-home.json'), 'utf8'));

const CATEGORIAS_PT = {
  desenvolvimento: 'Desenvolvimento',
  design: 'Design & Imagem',
  dados: 'Dados & Planilhas',
  utilitarios: 'Utilitários',
  produtividade: 'Produtividade',
  midia: 'Áudio & Vídeo',
  privacidade: 'Privacidade & Segurança',
  escrita: 'Escrita & Documentos',
  educacao: 'Educação',
  listas: 'Listas & Coleções'
};

function entidades(s) {
  return String(s ?? '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)));
}

function textoDeHtml(html) {
  return entidades(String(html ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

const chunks = [];
function add(tipo, titulo, url, texto) {
  const t = String(texto ?? '').replace(/\s+/g, ' ').trim();
  if (!t) return;
  chunks.push({ id: `c${chunks.length + 1}`, tipo, titulo: String(titulo), url: String(url), texto: t });
}

// ───────── Resumo atual do site ─────────
const totalApps = dadosHome.catalogo.length;
const appsBrasil = dadosHome.catalogo.filter((a) => a.brasil).length;
const appsSemCadastro = dadosHome.catalogo.filter((a) => a.sem_cadastro).length;
const appsOpen = dadosHome.catalogo.filter((a) => a.open_source).length;
const appsFree = dadosHome.catalogo.filter((a) => a.gratis).length;
const totalCriacaoFerramentas = GUIA.secoes.filter((s) => Array.isArray(s.itens) && s.itens.length).reduce((n, s) => n + s.itens.length, 0);
const totalCriacaoApis = GUIA.secoes.find((s) => Array.isArray(s.categorias))?.todosItens.length || 0;

add('resumo', 'Resumo do AppLivre nas condições atuais (18/12/2026)', '/', `
O AppLivre (applivre.pages.dev) é um diretório em português de ferramentas gratuitas e de código aberto.
Situação atual do catálogo: ${totalApps} ferramentas catalogadas em 10 categorias (${appsFree} gratuitas, ${appsOpen} open source, ${appsSemCadastro} sem cadastro, ${appsBrasil} brasileiras).
Seções do site: Início (/), Catálogo (/catalogo), Kit sugerido (/kit), Usos e automação (/usos), Criação de sites e apps (/criacao/), Soberania Tecnológica BR (/soberania/), Kits de IA livre (/ia-livre/), Temas visuais (/temas/) e Licença e uso por IA (/licenca/).
O site tem ainda o Assistente AppLivre (chatbot com IA e respostas baseadas no próprio site) e o Rádio AppLivre (player flutuante com ${ESTACOES.length} estações públicas, universitárias, comunitárias e populares verificadas em ${RADIO_VERIFICADO_EM}).
Tudo pode ser usado sem criar conta; o catálogo prioriza ferramentas gratuitas, open source, sem cadastro e brasileiras. Para leitura por IA, o site publica /llms.txt (resumo), /llms-full.txt (conteúdo completo em Markdown), /conhecimento.json (base estruturada), /sitemap.xml e /robots.txt; a Licença AGLP permite uso pessoal ou comercial com atribuição, mas veda a redistribuição comercial sem autorização.
`);

// ───────── Páginas e funcionalidades ─────────
add('pagina', 'Página inicial do AppLivre (/)', '/', `
A página inicial apresenta o AppLivre como um diretório catalogado de aplicativos open source e gratuitos para resolver sem pagar e sem criar conta. Mostra contagem de ${totalApps} itens catalogados, ${appsBrasil} brasileiras, ${appsSemCadastro} sem cadastro e 10 categorias. Tem vitrine Em destaque, Kits sugeridos, seção Como funciona em três passos (Navegue, Escolha, Use), explicação dos critérios de uso e botão Explorar catálogo. Última atualização exibida: 18/12/2026.
`);

add('pagina', 'Catálogo (/catalogo)', '/catalogo', `
O Catálogo lista as ${totalApps} ferramentas do AppLivre. Permite buscar por nome, descrição ou tag; ordenar por Nome (A–Z), Dificuldade ou Estrelas; filtrar por categoria (${Object.values(CATEGORIAS_PT).join(', ')}); filtrar por dificuldade (Qualquer pessoa, Exige leitura, Técnico); e filtrar por características (Grátis, Open source, Sem cadastro, Brasileiro). Cada cartão mostra nome, descrição curta, tags, indicadores de open source/sem cadastro/brasileiro, dificuldade e link para o site oficial. Há botão Carregar mais.
`);

add('pagina', 'Kit sugerido (/kit)', '/kit', `
A página Kit sugerido traz 6 composições prontas de ferramentas para perfis diferentes, filtráveis por nível (Fácil, Intermediário, Avançado):
${dadosHome.kits.map((k) => `${k.nome} (nível ${k.nivel}, ${k.itens.length} ferramentas): ${k.persona}`).join(' | ')}
Cada kit explica para quem serve, o que resolve e o papel de cada ferramenta.
`);

add('pagina', 'Usos e automação (/usos)', '/usos', `
A página Usos e automação reúne ${dadosHome.usos.length} receitas práticas para combinar ferramentas do diretório e resolver problemas reais. Permite buscar, filtrar por categoria, por nível (Fácil, Intermediário, Avançado) e marcar Só automações. Cada receita explica O que é, Para quem, Passo a passo, ferramentas usadas, tempo e nível.
Receitas disponíveis: ${dadosHome.usos.map((u) => u.titulo).join(' | ')}.
`);

add('pagina', 'Criação de sites e apps (/criacao/)', '/criacao/', `
Guia de Design do AppLivre em linguagem simples para criação de sites e aplicativos. Reúne ${totalCriacaoFerramentas} ferramentas gratuitas/open source em 15 categorias e ${totalCriacaoApis} APIs públicas em 7 grupos, além do Stack mínimo recomendado. Tem busca em tempo real, filtros por categoria, etiquetas Grátis/Open Source/Freemium explicadas, legendas para leigos em cada categoria, e ícones Pixelarticons. Explica termos como Design System, SVG, Background, mockup, favicon, API, apiKey e OAuth.
`);

add('pagina', 'Soberania Tecnológica BR (/soberania/)', '/soberania/', `
Seção do AppLivre com um catálogo vivo de repositórios, políticas públicas, aquisições e tecnologia universitária brasileira, com prioridade para software livre, acessibilidade e soberania digital. Tem 89 projetos catalogados, 3 eixos temáticos (Políticas Públicas de IA, Infraestrutura, Tecnologia da Educação Pública), 4 documentos normativos com transcrição integral, a página do Acordo WAICO e a página Sobre o portal. Possui busca, filtros, tags de repositórios de IA e barra de acessibilidade.
`);

add('pagina', 'Temas visuais (/temas/)', '/temas/', `
A página /temas/ reúne os nove temas visuais do AppLivre: seis paletas de bioma inspiradas no sistema do Controle Popular (Pequi, Cerrado, Mata Atlântica, Caatinga, Pantanal e Manguebeat) e três modos base (Claro, Escuro e Alto contraste). Cada cartão mostra amostras de cor nomeadas, mini prévia da interface e contraste WCAG medido (texto/superfície, texto suave e foco). A escolha é salva em localStorage sem cadastro e vale para todas as páginas, barra de acessibilidade, widget, Rádio e home SPA. O assistente aceita comandos como "tema pequi", "tema escuro" ou "tema alto contraste".
`);

add('pagina', 'Kits de IA livre (/ia-livre/)', '/ia-livre/', `
A página /ia-livre/ reúne ${KITS_IA.length} kits de automação com inteligência artificial de código aberto para ONGs e pequenas empresas, que rodam em computador comum. Cada kit traz para quem serve, a dor que resolve, ferramentas abertas, receita de 3 a 5 passos, máquina mínima e semáforo de privacidade (Verde: pode usar API externa; Amarelo: só sai texto anonimizado; Vermelho: só local, nada sai da máquina). Tem busca, filtros por setor (ONGs ou pequenas empresas) e por privacidade, e botão para copiar cada kit em Markdown. A página também traz: a base comum (Ollama, Open WebUI ou AnythingLLM, Activepieces ou Node-RED, whisper.cpp, Piper, Docling, NocoDB, Nextcloud, Chatwoot, Paperless-ngx); o mapa de ferramentas em seis camadas (motores de inferência como llama.cpp, Ollama, RIS-Kernel, AirLLM, bitnet.cpp e KTransformers; modelos leves; modelos em português como Tucano 2 e Sabiá-4; ajuste fino com Unsloth e LLaMA-Factory; agentes; RAG e avaliação); o RIS-Kernel da Facom-UFU, que processa contexto longo só com CPU; a escada para criar modelos próprios (RAG, LoRA/QLoRA, destilação, pré-treino continuado, pré-treino do zero); técnicas para rodar IA com pouco hardware (quantização, QLoRA, MoE, offload, atenção eficiente); uma arquitetura privada desde a concepção e compatível com chaves de API (gateway local LiteLLM, anonimização com Presidio, modelos locais por padrão, LGPD); e um plano de 24 semanas em sete fases. Atualizado em ${ATUALIZADO_IA.split('-').reverse().join('/')}.
`);

add('pagina', 'RIS-Kernel da UFU na seção Kits de IA livre', '/ia-livre/#ris-kernel', `
O RIS-Kernel, criado pelo professor Anderson R. Santos na Faculdade de Computação da Universidade Federal de Uberlândia (Facom-UFU), é um motor de inferência que deixa a atenção dos modelos de linguagem esparsa na hora da execução, sem retreinar o modelo, reduzindo o custo de O(N²) para O(N log N). Nos testes publicados pelos autores com Qwen2-1.5B-Instruct em servidores só com CPU (16 a 128 GB de RAM), a 32 mil tokens obteve 75,00% de acurácia contra 71,88% da atenção densa; a 65 mil tokens a atenção densa ficou sem memória e o RIS-Kernel chegou a 62,50% de recuperação factual com 5% de densidade de atenção. Em novembro de 2026 entrou no Banco Brasileiro de Soluções de IA para a Gestão Pública por processar documentos localmente. Código: https://github.com/santosardr/riskernel · Demonstração: https://huggingface.co/spaces/santosardr/ris-kernel-demo · Artigo: https://doi.org/10.1038/s41598-026-59160-z
`);

for (const k of KITS_IA) {
  add('kit-ia', `Kit de IA livre: ${k.nome}`, `/ia-livre/#${k.id}`, `
Kit de IA livre para ${k.setor === 'ONG' ? 'ONGs' : 'pequenas empresas'} (${k.ramo}). Dor que resolve: ${k.dor} Ferramentas: ${k.ferramentas}. Receita: ${k.passos.map((p, i) => `${i + 1}. ${p}`).join(' ')} Máquina mínima: ${k.maquina}. Privacidade: ${PRIV_IA[k.priv].nome} (${PRIV_IA[k.priv].texto}).
`);
}

add('funcionalidade', 'Barra de acessibilidade e recursos de acessibilidade', '/soberania/sobre/', `
Todas as páginas do site têm barra de acessibilidade fixa com: A− e A+ para tamanho do texto (90% a 150%), Alto contraste, Tema escuro/claro, Leitura fácil, Ouvir página (leitura em voz alta com pausar/retomar/parar), Pausar animações e Ativar VLibras sob demanda. As preferências ficam salvas no próprio navegador (localStorage). Também há link Pular para o conteúdo, foco visível, navegação por teclado, respeito a prefers-reduced-motion e contraste adequado.
Além da barra, dá para pedir esses recursos ao Assistente AppLivre pelo chat: “ativar alto contraste”, “desativar alto contraste”, “tema escuro”, “tema claro”, “aumentar o texto”, “diminuir o texto”, “texto normal”, “leitura fácil”, “pausar animações”, “reativar animações”, “ativar VLibras”, “ouvir página”, “parar leitura” e “resetar acessibilidade”.
`);

add('funcionalidade', 'Assistente AppLivre (chatbot)', '#assistente', `
O Assistente AppLivre é um chatbot flutuante com IA que conhece o conteúdo do próprio site: catálogo de ${totalApps} ferramentas, kits, receitas de usos, guia de Criação de sites e apps, projetos e documentos de Soberania Tecnológica BR e as estações do Rádio AppLivre. Abre com perguntas pré-sugeridas; responde sempre em português, de forma educada, proativa e acessível, com emojis moderados, citações [n] revisadas, links das fontes e explicação de termos técnicos logo depois de usá-los. Pode ativar recursos de acessibilidade pelo chat (alto contraste, tema, tamanho do texto, leitura fácil, animações, VLibras e ouvir página). Quando a IA não está disponível, mostra uma resposta determinística com o que encontrou na base local, sem inventar.
`);

add('funcionalidade', 'Rádio AppLivre (player de rádio)', '#radio', `
O Rádio AppLivre é um player flutuante com ${ESTACOES.length} estações de rádio verificadas (streams HTTPS mp3, aac ou ogg que tocam direto no navegador). Reúne rádios públicas federais, universitárias, comunitárias e populares do Brasil e da América Latina, com lista agrupada por categoria (com efeito de proximidade e dica de descrição ao passar o mouse), play/pause, estação anterior/próxima, medidor de volume em líquido e botão de mudo. Toca em segundo plano enquanto você navega; não faz autoplay (o play nasce de um clique). Dados conferidos em ${RADIO_VERIFICADO_EM}, copiados do acervo do Controle Popular.
`);

add('funcionalidade', 'Licença AGLP, uso por IA e coleta ética', '/licenca/', `
O AppLivre usa a Licença AGLP (versão 1.0, 18/12/2026): permite ler, acessar, indexar, resumir, citar e usar o site e o conteúdo para fins pessoais ou comerciais, inclusive por sistemas de inteligência artificial, desde que com atribuição ao AppLivre (https://applivre.pages.dev) e link para a licença. É vedada a redistribuição comercial — vender, revender, sublicenciar ou distribuir comercialmente o site, o conteúdo, as bases /llms-full.txt e /conhecimento.json ou obras derivadas substanciais — sem autorização prévia por escrito. A coleta automatizada é bem-vinda quando ética: respeitar robots.txt, usar User-Agent honesto, manter 1 a 2 segundos entre requisições por host e não burlar login, CAPTCHA, limites ou bloqueios. A página /licenca/ traz o resumo e o texto; o repositório tem o arquivo LICENSE. Recursos para IA: /llms.txt, /llms-full.txt, /conhecimento.json, /sitemap.xml e /robots.txt. Ferramentas, marcas e documentos oficiais de terceiros mantêm suas próprias licenças.
`);

// ───────── Catálogo de 312 aplicativos ─────────
for (const a of dadosHome.catalogo) {
  const tags = (a.tags_pt || []).join(', ');
  const selos = [
    a.gratis ? 'gratuita' : '',
    a.open_source ? 'open source' : '',
    a.sem_cadastro ? 'sem cadastro' : '',
    a.brasil ? 'brasileira' : '',
    a.pago ? 'tem plano pago' : ''
  ].filter(Boolean).join(', ');
  add('aplicativo', `${a.name} — ${CATEGORIAS_PT[a.category] || a.category}`, a.url, `
${a.name} (${CATEGORIAS_PT[a.category] || a.category}). ${a.desc_curta} ${a.desc_longa || ''}
Características: ${selos || 'gratuita'}${a.license ? `; licença ${a.license}` : ''}${tags ? `; tags: ${tags}` : ''}. Site oficial: ${a.url}.
`);
}

// ───────── Kits ─────────
for (const k of dadosHome.kits) {
  const itens = k.itens.map((it) => `${it.tool_id}: ${it.papel}`).join(' | ');
  add('kit', `${k.nome} (Kit sugerido — nível ${k.nivel})`, '/kit', `
${k.nome}. Para quem: ${k.persona} ${k.descricao}
Ferramentas incluídas e seus papéis no kit: ${itens}.
`);
}

// ───────── Usos e receitas ─────────
for (const u of dadosHome.usos) {
  add('uso', `${u.titulo} (receita prática — ${u.categoria})`, '/usos', `
${u.titulo}. O que é: ${u.o_que_e} Para quem: ${u.para_quem}
Passo a passo: ${(u.passos || []).map((p, i) => `${i + 1}. ${p}`).join(' ')}
Nível: ${u.nivel}; tempo: ${u.tempo || 'não informado'}; automação: ${u.automatizavel ? 'sim' : 'não'}.
`);
}

// ───────── Criação de sites e apps (guia de design) ─────────
const htmlCriacao = fs.existsSync(path.join(raiz, 'criacao', 'index.html')) ? fs.readFileSync(path.join(raiz, 'criacao', 'index.html'), 'utf8') : '';
const legendasCriacao = [...htmlCriacao.matchAll(/<section class="secao guia-categoria"[\s\S]*?<h2[^>]*>([\s\S]*?)<\/h2>\s*(?:<p class="guia-legenda">([\s\S]*?)<\/p>)?/g)].map((m) => ({ titulo: textoDeHtml(m[1]), legenda: textoDeHtml(m[2] || '') }));

const secoesCriacao = GUIA.secoes.filter((s) => Array.isArray(s.itens) && s.itens.length);
secoesCriacao.forEach((s, idx) => {
  const leg = legendasCriacao[idx] || {};
  add('criacao', `Categoria do guia de design: ${leg.titulo || s.titulo}`, '/criacao/', `
${leg.titulo || s.titulo}. ${leg.legenda || ''} Ferramentas desta categoria: ${s.itens.map((it) => it.nome).join(', ')}.
`);
  for (const it of s.itens) {
    add('ferramenta-design', `${it.nome} — ${leg.titulo || s.titulo}`, it.url, `
${it.nome}. Para que serve: ${it.uso}. Categoria: ${leg.titulo || s.titulo}. Situação: ${it.status || (it.gratis ? 'Grátis' : '')}. Site oficial: ${it.url}.
`);
  }
});

const apiSecao = GUIA.secoes.find((s) => Array.isArray(s.categorias));
if (apiSecao) {
  const titulosPt = ['Arte e inspiração', 'Imagens e bancos de fotos', 'Edição e processamento', 'Gráficos e códigos QR', 'Logos e favicons', 'Fontes', 'Ícones'];
  apiSecao.categorias.forEach((cat, ci) => {
    const nomeGrupo = titulosPt[ci] || cat.titulo;
    add('criacao', `APIs públicas — ${nomeGrupo}`, '/criacao/#apis', `
APIs públicas de ${nomeGrupo}: ${cat.itens.map((it) => `${it.nome} (${it.uso}; autenticação: ${it.auth})`).join(' | ')}.
`);
    for (const it of cat.itens) {
      add('api-publica', `${it.nome} — API pública de ${nomeGrupo}`, it.url, `
${it.nome}: ${it.uso}. Tipo de autenticação: ${it.auth}. Grupo: ${nomeGrupo}. Site oficial: ${it.url}.
`);
    }
  });
}

add('criacao', 'Stack mínimo recomendado para criação de sites e apps', '/criacao/#stack', `
O que é stack: em tecnologia, stack (pilha) é o conjunto de ferramentas e serviços que você combina para montar um projeto. O stack mínimo recomendado do guia de design é: ${GUIA.stack.map((s) => `${s.para}: ${s.use}`).join(' | ')}.
`);

// ───────── Soberania Tecnológica BR ─────────
const projetosSoberania = (() => {
  const codigo = fs.readFileSync(path.join(raiz, 'soberania', 'fonte', 'dados.js'), 'utf8');
  const janela = {};
  new Function('window', codigo)(janela);
  return janela.PROJETOS || [];
})();

add('soberania', 'Soberania Tecnológica BR — visão geral', '/soberania/', `
Soberania Tecnológica BR é uma seção do AppLivre com ${projetosSoberania.length} projetos catalogados, 3 eixos temáticos, 4 documentos normativos com transcrição integral e a página WAICO. Prioriza software livre, acessibilidade, políticas públicas, infraestrutura, educação pública e tecnologia universitária brasileira. Tem busca, filtros, tags e páginas próprias por eixo e documento.
`);

for (const p of projetosSoberania) {
  add('projeto-soberania', `${p.nome} — ${p.cat}`, p.url, `
${p.nome}. Categoria: ${p.cat}. ${p.desc} Situação: ${p.status || 'não informada'}. ${p.livre ? 'Software livre. ' : ''}${p.acessivel ? 'Acessível. ' : ''}${p.tags?.length ? `Tags: ${p.tags.join(', ')}. ` : ''}${p.url ? `Link: ${p.url}.` : ''}
`);
}

for (const e of EIXOS) {
  add('eixo-soberania', `Eixo temático: ${e.titulo}`, `/soberania/eixos/${e.slug}/`, `
${e.titulo}. ${e.subtitulo} ${(e.meta || []).join('; ')}. Categorias: ${e.categorias.map((c) => c.titulo).join(', ')}.
`);
  for (const cat of e.categorias) {
    for (const it of cat.itens) {
      add('item-soberania', `${it.nome} — ${e.titulo} / ${cat.titulo}`, it.url?.startsWith('/') ? it.url : `/soberania/eixos/${e.slug}/`, `
${it.nome}. ${it.texto} ${it.meta ? `Situação: ${it.meta}.` : ''} ${it.url && /^https?:/i.test(it.url) ? `Fonte oficial: ${it.url}.` : ''}
`);
    }
  }
}

function chunksDeTexto(html, tipo, tituloBase, url) {
  const blocos = [...String(html).matchAll(/<(h[34]|p)[^>]*>([\s\S]*?)<\/\1>/g)]
    .map((m) => textoDeHtml(m[2]))
    .filter((t) => t && !/^(Pular para|Acessibilidade|AppLivre_)/.test(t));
  let atual = '';
  let n = 1;
  function flush() {
    if (!atual.trim()) return;
    add(tipo, `${tituloBase} (parte ${n})`, url, atual.trim());
    atual = '';
    n += 1;
  }
  for (const b of blocos) {
    if (atual && /^(Art\.|CAPÍTULO|Seção|ANEXO|REFERÊNCIAS|[IVX]+ –|SEÇÃO)/.test(b) && atual.length > 220) flush();
    atual += (atual ? ' ' : '') + b;
    if (atual.length >= 900) flush();
  }
  flush();
}

for (const d of DOCUMENTOS) {
  add('documento', `${d.titulo} — fonte oficial e resumo`, `/soberania/documentos/${d.slug}/`, `
${d.titulo}. ${d.subtitulo} Situação: ${d.fonteTexto} Links oficiais: ${d.links.map((l) => `${l.rotulo}: ${l.url}`).join(' | ')}. ${(d.cards || []).map((c) => `${c.titulo}: ${c.texto}`).join(' ')}
`);
  const arquivo = path.join(raiz, 'soberania', 'fonte', 'textos', `${d.slug}.html`);
  if (fs.existsSync(arquivo)) {
    chunksDeTexto(fs.readFileSync(arquivo, 'utf8'), 'texto-oficial', d.titulo, `/soberania/documentos/${d.slug}/#texto-oficial`);
  }
}

const htmlWaico = fs.readFileSync(path.join(raiz, 'soberania', 'waico', 'index.html'), 'utf8');
add('documento', 'Acordo WAICO — texto oficial integral', '/soberania/waico/', `
WAICO é a Organização Mundial de Cooperação em Inteligência Artificial. O Brasil é um dos 59 países criadores. O acordo foi assinado em Xangai em 16/07/2026 e enviado ao Congresso Nacional pela Mensagem Presidencial (MSC) 878/2026. A página /soberania/waico/ traz a transcrição integral em português do acordo, com 18 artigos, preâmbulo, índice e links oficiais.
`);
const waicoMain = htmlWaico.match(/<div class="waico__texto"[\s\S]*?<\/div>\s*<\/section>/);
if (waicoMain) chunksDeTexto(waicoMain[0], 'texto-oficial', 'Acordo WAICO', '/soberania/waico/');

add('pagina', 'Sobre o portal Soberania Tecnológica BR', '/soberania/sobre/', `
A página Sobre o portal reúne Horizonte político, Compromisso com acessibilidade, Conformidade (LGPD e ética) e Revisão crítica. Explica a curadoria e o compromisso do portal Soberania Tecnológica BR.
`);

// ───────── Rádio AppLivre ─────────
for (const e of ESTACOES) {
  const local = [e.cidade, e.uf, e.paisNome].filter(Boolean).join(', ');
  add('radio', `${e.nome} — Rádio ${e.tipo} (${e.regiao})`, e.site || '#radio', `
${e.nome}. Tipo: rádio ${e.tipo}. Região: ${e.regiao}. Local: ${local}. ${e.frequencia ? `Frequência: ${e.frequencia}.` : ''} Programação: ${e.programacao}. ${e.descricao} Formato do stream: ${e.formato} (HTTPS). Verificada em ${e.verificadoEm}.
`);
}

const conhecimento = {
  atualizadoEm: '2026-12-18',
  titulo: 'Base de conhecimento do AppLivre',
  resumo: {
    aplicativos: totalApps,
    categorias: Object.keys(CATEGORIAS_PT).length,
    criacaoFerramentas: totalCriacaoFerramentas,
    criacaoApis: totalCriacaoApis,
    soberaniaProjetos: projetosSoberania.length,
    radioEstacoes: ESTACOES.length,
    chunks: chunks.length
  },
  chunks
};

const destino = path.join(aqui, 'conhecimento.json');
fs.writeFileSync(destino, JSON.stringify(conhecimento), 'utf8');
console.log('conhecimento.json gerado:', chunks.length, 'chunks,', Math.round(fs.statSync(destino).size / 1024), 'KB');
console.log('resumo:', JSON.stringify(conhecimento.resumo));
const porTipo = {};
for (const c of chunks) porTipo[c.tipo] = (porTipo[c.tipo] || 0) + 1;
console.log('tipos:', JSON.stringify(porTipo));
