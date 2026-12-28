// Busca determinística do Assistente AppLivre: pura, sem rede e sem LLM.
// Extraída do worker-template para ser testável por `node --test`.

/**
 * @typedef {{ id: string, tipo: string, titulo: string, url: string, texto: string }} Trecho
 * @typedef {{ trecho: Trecho, score: number }} Achado
 */

const STOPWORDS = new Set(
  ('a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela para com sem sobre entre e ou que qual quais quem como onde quando porque se nao sim eh e sao ser esta estao estar tem ha foi era isso isto esse essa este aquele aquela voce voces meu minha meus minhas seu seus sua suas nosso nossa nos ja mais muito pouco pode podem posso consigo quero preciso gostaria favor me te lhe aqui ali entao tambem apenas so').split(' ')
);

// Forma canônica de cada termo do domínio. Aplicada à pergunta e ao acervo,
// para que "foto", "fotos" e "imagem" caiam no mesmo token.
const ALIAS = {
  criar: 'criar', crie: 'criar', criacao: 'criar', cria: 'criar', fazer: 'criar', faco: 'criar', faz: 'criar', feito: 'criar', programar: 'criar',
  editar: 'editar', edito: 'editar', edicao: 'editar', edit: 'editar', edita: 'editar', mexer: 'editar',
  hospedar: 'hospedar', hospedagem: 'hospedar', hospeda: 'hospedar', hospede: 'hospedar', publicar: 'hospedar', ponho: 'hospedar',
  ouvir: 'radio', escuto: 'radio', escutar: 'radio', escuta: 'radio', musica: 'radio', musicas: 'radio', radio: 'radio', estacao: 'radio', estacoes: 'radio',
  app: 'aplicativo', apps: 'aplicativo', aplicativo: 'aplicativo', aplicativos: 'aplicativo', aplicacao: 'aplicativo', aplicacoes: 'aplicativo',
  site: 'site', sites: 'site', pagina: 'site', paginas: 'site', web: 'site',
  imagem: 'imagem', imagens: 'imagem', foto: 'imagem', fotos: 'imagem', fotografia: 'imagem', figura: 'imagem',
  planilha: 'planilha', planilhas: 'planilha', xlsx: 'planilha', excel: 'planilha',
  privacidade: 'privacidade', privado: 'privacidade', privada: 'privacidade', seguro: 'seguranca', segura: 'seguranca', seguranca: 'seguranca', proteger: 'seguranca', protejo: 'seguranca', lgpd: 'privacidade',
  acessivel: 'acessibilidade', acessibilidade: 'acessibilidade', contraste: 'acessibilidade', vlibras: 'acessibilidade', letra: 'texto', fonte: 'texto',
  gratuito: 'gratuit', gratuita: 'gratuit', gratuitos: 'gratuit', gratuitas: 'gratuit', gratis: 'gratuit', graca: 'gratuit', pagar: 'gratuit', pago: 'gratuit', pagando: 'gratuit',
  video: 'video', videos: 'video', filme: 'video', filmes: 'video',
  documento: 'documento', documentos: 'documento', pdf: 'pdf', pdfs: 'pdf', texto: 'texto', textos: 'texto'
};

// Cada intenção fixa a página ou funcionalidade do próprio site. Só casa quando
// a pergunta inteira cabe nos termos permitidos; nome próprio fora da lista
// (ex.: "Rádio Nacional") não é capturado.
const INTENCOES = [
  { id: 'radio', alvo: '#radio', exigidos: ['radio'], permitidos: ['radio', 'site'] },
  { id: 'acessibilidade', alvo: '/soberania/sobre/', exigidos: ['acessibilidade', 'texto'], permitidos: ['acessibilidade', 'texto', 'site', 'aumentar', 'diminuir', 'alto', 'baixo', 'leitura', 'facil'] },
  { id: 'ia-livre', alvo: '/ia-livre/', exigidos: ['ia', 'inteligencia'], permitidos: ['ia', 'inteligencia', 'artificial', 'livre', 'kit', 'ferramenta', 'gratuit'] },
  { id: 'criacao', alvo: '/criacao/', exigidos: ['criar'], permitidos: ['criar', 'aplicativo', 'site', 'aprender', 'ferramenta'] },
  { id: 'licenca', alvo: '/licenca/', exigidos: ['licenca'], permitidos: ['licenca', 'site', 'uso', 'ferramenta', 'gratuit'] }
];

const PRIOR_TIPO = {
  funcionalidade: 1.12,
  pagina: 1.12,
  resumo: 1.12,
  criacao: 1.1,
  kit: 1.05,
  uso: 1.05
};

/** @param {string} s */
export function normalizar(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** @param {string} t */
function canonico(t) {
  if (ALIAS[t]) return ALIAS[t];
  if (t.length > 4 && t.endsWith('s')) {
    const semS = t.slice(0, -1);
    return ALIAS[semS] || semS;
  }
  return t;
}

/** @param {string} pergunta */
export function tokenizar(pergunta) {
  const base = normalizar(pergunta).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const termos = [];
  for (const bruto of base) {
    if (bruto.length < 2 || STOPWORDS.has(bruto)) continue;
    const termo = canonico(bruto);
    if (!termos.includes(termo)) termos.push(termo);
  }
  return termos;
}

/** @param {string} titulo */
function partesTitulo(titulo) {
  const i = titulo.indexOf(' — ');
  if (i < 0) return { nome: titulo, categoria: '' };
  return { nome: titulo.slice(0, i), categoria: titulo.slice(i + 3) };
}

/** @param {readonly Trecho[]} chunks */
export function criarIndice(chunks) {
  const docs = chunks.map((trecho) => {
    const { nome, categoria } = partesTitulo(trecho.titulo);
    const texto = tokenizar(trecho.texto);
    const contagem = new Map();
    for (const t of texto) contagem.set(t, (contagem.get(t) || 0) + 1);
    return {
      trecho,
      nome: new Set(tokenizar(nome)),
      categoria: new Set(tokenizar(categoria)),
      tipo: new Set(tokenizar(trecho.tipo)),
      texto: contagem,
      tituloNorm: normalizar(trecho.titulo),
      textoNorm: normalizar(trecho.texto)
    };
  });

  const df = new Map();
  for (const d of docs) {
    const todos = new Set([...d.nome, ...d.categoria, ...d.texto.keys(), ...d.tipo]);
    for (const t of todos) df.set(t, (df.get(t) || 0) + 1);
  }
  const N = docs.length || 1;
  const idf = (t) => Math.log(1 + N / (1 + (df.get(t) || 0)));

  /** @param {typeof docs[number]} d @param {string[]} termos @param {string} frase */
  function pontuar(d, termos, frase) {
    let score = 0;
    for (const t of termos) {
      const w = idf(t);
      let h = 0;
      if (d.nome.has(t)) h += 4;
      if (d.categoria.has(t)) h += 1;
      if (d.texto.has(t)) h += 1 + Math.min(2, Math.log2(d.texto.get(t)));
      if (!h && d.tipo.has(t)) h += 0.5;
      score += w * h;
    }
    if (frase.length > 8 && d.tituloNorm.includes(frase)) score += 6;
    else if (frase.length > 8 && d.textoNorm.includes(frase)) score += 2;
    return score * (PRIOR_TIPO[d.trecho.tipo] || 1);
  }

  /** @param {string[]} termos */
  function acharIntencao(termos) {
    for (const intencao of INTENCOES) {
      const permitidos = new Set(intencao.permitidos);
      if (!termos.length) continue;
      if (!termos.every((t) => permitidos.has(t))) continue;
      if (!intencao.exigidos.some((e) => termos.includes(e))) continue;
      const alvo = docs.find((d) => d.trecho.url === intencao.alvo);
      if (alvo) return alvo;
    }
    return null;
  }

  /**
   * @param {string} pergunta
   * @param {number} [limite]
   * @returns {Achado[]}
   */
  function recuperar(pergunta, limite = 7) {
    const termos = tokenizar(pergunta);
    const frase = normalizar(pergunta).replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!termos.length) return [];

    const ranqueados = docs
      .map((d) => ({ trecho: d.trecho, score: pontuar(d, termos, frase) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.trecho.id.localeCompare(b.trecho.id));

    const escolhidos = [];
    const vistos = new Set();
    const intencao = acharIntencao(termos);
    if (intencao) {
      escolhidos.push({ trecho: intencao.trecho, score: pontuar(intencao, termos, frase) });
      vistos.add(intencao.trecho.titulo);
    }
    for (const x of ranqueados) {
      if (vistos.has(x.trecho.titulo)) continue;
      vistos.add(x.trecho.titulo);
      escolhidos.push(x);
      if (escolhidos.length >= limite) break;
    }
    return escolhidos;
  }

  return { recuperar };
}

/** @param {Achado[]} achados */
export function montarFontes(achados) {
  return achados.map((r, i) => ({
    indice: i + 1,
    id: r.trecho.id,
    tipo: r.trecho.tipo,
    titulo: r.trecho.titulo,
    url: r.trecho.url,
    texto: r.trecho.texto.slice(0, 420),
    score: Math.round(Math.min(0.99, r.score / 20) * 100) / 100
  }));
}

/** @param {Achado[]} achados */
export function montarContexto(achados) {
  return achados
    .map((r, i) => {
      const c = r.trecho;
      return `[Fonte ${i + 1}] (${c.titulo}) (${c.url})\n${c.texto.slice(0, 1500)}`;
    })
    .join('\n\n');
}
