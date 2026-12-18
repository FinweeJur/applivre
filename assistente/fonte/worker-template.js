/* Assistente AppLivre — Cloudflare Pages Advanced Mode Worker.
   Gerado por assistente/fonte/gerar-worker.mjs (não editar o _worker.js diretamente).
   Fallback de provedores copiado do Controle Popular (DeepSeek → Maritaca → Ling),
   com chave genérica AI_API_KEY + AI_BASE_URL e fallback local determinístico. */

const KB = /*__KB__*/ null;

const DEFS = {
  ling: {
    rotulo: 'Ling',
    baseUrl: 'https://ling-1t.ai/api/v1',
    modelo: 'Ling-2.6-flash',
    modelos: ['Ling-2.6-flash', 'Ling-2.6-1T', 'Ring-2.6-1T'],
    envKey: 'AI_API_KEY_LING'
  },
  deepseek: { rotulo: 'DeepSeek', baseUrl: 'https://api.deepseek.com', modelo: 'deepseek-v4-flash', modelos: ['deepseek-v4-flash'], envKey: 'AI_API_KEY_DEEPSEEK' },
  maritaca: { rotulo: 'Maritaca (Sabiazinho-4)', baseUrl: 'https://chat.maritaca.ai/api', modelo: 'sabiazinho-4', modelos: ['sabiazinho-4'], envKey: 'AI_API_KEY_MARITACA' },
  glm: {
    rotulo: 'GLM-4.5 Flash (grátis)',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    modelo: 'glm-4.5-flash',
    modelos: ['glm-4.5-flash'],
    envKey: 'AI_API_KEY_GLM',
    envKeyAlt: 'ZAI_API_KEY'
  }
};
/* Cascata: Ling-2.6-flash → ... → DeepSeek → Maritaca → GLM-4.5 Flash (grátis). */
const ORDEM_PRIORIDADE = ['ling', 'deepseek', 'maritaca', 'glm'];

function idDoAmbienteGenerico(env) {
  const base = String(env.AI_BASE_URL || '').toLowerCase();
  if (base.includes('deepseek')) return 'deepseek';
  if (base.includes('ling')) return 'ling';
  if (base.includes('bigmodel') || base.includes('zhipu') || base.includes('glm')) return 'glm';
  return 'maritaca';
}
function chaveEspecifica(def, env) {
  return String(env[def.envKey] || (def.envKeyAlt ? env[def.envKeyAlt] : '') || '').trim();
}
function temAlgumaVariante(env) {
  return ORDEM_PRIORIDADE.some((id) => chaveEspecifica(DEFS[id], env).length > 0);
}
function provedorConfigurado(id, env) {
  const def = DEFS[id];
  const especifica = chaveEspecifica(def, env);
  if (especifica) return { id, rotulo: def.rotulo, baseUrl: def.baseUrl, modelo: def.modelo, modelos: def.modelos || [def.modelo], apiKey: especifica };
  if (temAlgumaVariante(env)) return null;
  if (id !== idDoAmbienteGenerico(env)) return null;
  const generica = String(env.AI_API_KEY || '').trim();
  if (!generica) return null;
  const modeloGenerico = String(env.AI_MODEL || '').trim() || def.modelo;
  return {
    id,
    rotulo: def.rotulo,
    baseUrl: String(env.AI_BASE_URL || '').trim() || def.baseUrl,
    modelo: modeloGenerico,
    modelos: [modeloGenerico],
    apiKey: generica
  };
}
function listarProvedores(env) {
  const ativo = ORDEM_PRIORIDADE.includes(String(env.AI_PROVEDOR_ATIVO || '')) ? String(env.AI_PROVEDOR_ATIVO) : 'ling';
  const ordem = [ativo, ...ORDEM_PRIORIDADE.filter((id) => id !== ativo)];
  return ordem.map((id) => provedorConfigurado(id, env)).filter(Boolean);
}

/* ───────── Busca local (RAG determinístico) ───────── */
const STOPWORDS = new Set(('a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela para com sem sobre entre e ou que qual quais quem como onde quando porque se nao sim eh e sao ser esta estao estar tem tem ha foi era isso isto esse essa este esta aquele aquela voce voces meu minha meu seus suas nosso nossa nos ja mais muito pouco pode podem posso consigo quero preciso gostaria favor me te lhe aqui ali entao tambem apenas so').split(' '));

function normalizar(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function tokenizar(pergunta) {
  const base = normalizar(pergunta).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const termos = [];
  for (let t of base) {
    if (t.length < 2) continue;
    if (STOPWORDS.has(t)) continue;
    if (t.length > 4 && t.endsWith('s')) t = t.slice(0, -1);
    if (t === 'artigo') t = 'art';
    if (!termos.includes(t)) termos.push(t);
  }
  return termos;
}

function pontuarChunk(chunk, termos, frase) {
  const titulo = normalizar(chunk.titulo);
  const texto = normalizar(chunk.texto);
  const blob = titulo + ' ' + texto;
  let score = 0;
  for (const t of termos) {
    if (titulo.includes(t)) score += 5;
    if (texto.includes(t)) {
      const pos = texto.indexOf(t);
      let n = 0;
      let i = pos;
      while (i >= 0 && n < 4) { n++; i = texto.indexOf(t, i + t.length); }
      score += n >= 2 ? 2.5 : 1.6;
    }
  }
  if (frase && frase.length > 8 && blob.includes(frase)) score += 8;
  if (score > 0 && (chunk.tipo === 'resumo' || chunk.tipo === 'pagina' || chunk.tipo === 'funcionalidade')) score *= 1.12;
  return score;
}

function recuperar(pergunta, limite = 7) {
  const frase = normalizar(pergunta).replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const termos = tokenizar(pergunta);
  if (!termos.length && !frase) return [];
  const ranqueados = [];
  for (const chunk of KB.chunks) {
    const score = pontuarChunk(chunk, termos, frase);
    if (score > 0) ranqueados.push({ chunk, score });
  }
  ranqueados.sort((a, b) => b.score - a.score);
  // Evita repetir o mesmo título em excesso.
  const vistos = new Map();
  const escolhidos = [];
  for (const r of ranqueados) {
    const k = r.chunk.titulo;
    if ((vistos.get(k) || 0) >= 1) continue;
    vistos.set(k, 1);
    escolhidos.push(r);
    if (escolhidos.length >= limite) break;
  }
  return escolhidos;
}

function montarFontes(achados) {
  return achados.map((r, i) => ({
    indice: i + 1,
    id: r.chunk.id,
    tipo: r.chunk.tipo,
    titulo: r.chunk.titulo,
    url: r.chunk.url,
    texto: r.chunk.texto.slice(0, 420),
    score: Math.round(Math.min(0.99, r.score / 20) * 100) / 100
  }));
}

function montarContexto(achados) {
  return achados.map((r, i) => {
    const c = r.chunk;
    return `[Fonte ${i + 1}] (${c.titulo}) (${c.url})\n${c.texto.slice(0, 1500)}`;
  }).join('\n\n');
}

function respostaLocal(pergunta, achados) {
  const fontes = montarFontes(achados);
  if (!achados.length) {
    return {
      resposta: '🔎 Não encontrei essa informação no conteúdo do AppLivre. Posso ajudar com o catálogo de ferramentas, os kits sugeridos, as receitas de usos, o guia de Criação de sites e apps, o Soberania Tecnológica BR e o Rádio AppLivre. Pode reformular a pergunta? 😊',
      fontes: [],
      modelo: 'Busca local (sem IA)',
      provedor: 'local',
      data: new Date().toISOString().slice(0, 10),
      ressalva: true,
      semIa: true
    };
  }
  const principais = achados.slice(0, 3);
  const linhas = principais.map((r, i) => `[${i + 1}] ${r.chunk.titulo}: ${r.chunk.texto.slice(0, 360)}${r.chunk.texto.length > 360 ? '…' : ''}`);
  return {
    resposta: `🤖 Não consegui usar a IA agora, mas encontrei isto no próprio site:\n\n${linhas.join('\n\n')}\n\n📚 Veja as fontes abaixo para abrir os links.`,
    fontes,
    modelo: 'Busca local (sem IA)',
    provedor: 'local',
    data: new Date().toISOString().slice(0, 10),
    ressalva: true,
    semIa: true
  };
}

/* ───────── Chamada aos modelos (fallback automático) ───────── */
const SYSTEM_PROMPT = `Você é o Assistente AppLivre, o chatbot do site AppLivre (applivre.pages.dev), um diretório em português de ferramentas gratuitas e de código aberto. Você ajuda pessoas leigas a encontrar ferramentas, entender o site, o guia de Criação de sites e apps, o Soberania Tecnológica BR e o Rádio AppLivre.

Idioma e jeito de falar:
- Responda SEMPRE em português do Brasil, de forma clara, curta, direta, educada, acolhedora e proativa.
- Use linguagem acessível para quem não é da área de tecnologia. Evite termos técnicos; quando precisar usar um, explique logo em seguida em palavras simples.
- Use emojis com moderação para deixar a conversa amigável (por exemplo: 🛠️ ferramentas, 💡 dica, 🎧 rádio, 📚 fontes, ♿ acessibilidade). Não use emojis como substitutos de palavras importantes.
- Se fizer sentido, sugira proativamente o próximo passo ou uma página útil do site, sem transformar a resposta em propaganda.

Confiabilidade, citações e fatos:
- Use SOMENTE as informações do CONTEXTO abaixo. Nunca invente ferramentas, links, números, datas, preços, licenças, normas ou funcionalidades.
- Cite as fontes com marcadores [n] logo após cada afirmação. Os números correspondem à lista de fontes do CONTEXTO; use apenas números que existam nela.
- Mostre os links das fontes citadas (ou indique os links internos do site) de forma visível.
- Antes de finalizar, revise suas citações e fatos: confira se cada número [n] existe, se corresponde ao trecho certo e se nenhum dado foi inventado ou misturado. Se não tiver certeza, diga que não encontrou.
- Se o contexto não tiver a resposta, diga com honestidade que não encontrou no conteúdo do site, sugira onde olhar e não tente adivinhar.
- Não dê aconselhamento jurídico, médico ou financeiro nem opinião política.
- Se a pergunta fugir do que o AppLivre cobre, explique com gentileza que o site fala de ferramentas gratuitas/open source, guia de criação de sites e apps, Soberania Tecnológica BR, Rádio AppLivre e o próprio assistente.

Acessibilidade:
- Os recursos de acessibilidade do site podem ser ativados pelo visitante pela barra no topo ou pedindo aqui no chat: alto contraste, tema escuro ou claro, aumentar/diminuir texto, leitura fácil, pausar animações, VLibras e ouvir página.
- Quando a pessoa pedir para ativar ou desativar um desses recursos, responda de forma breve confirmando a ação e diga o que mudou; o próprio chat aplica o comando automaticamente.
- Se a pessoa perguntar como usar um recurso de acessibilidade, explique em passos simples e ofereça ativar.`;

async function chamarProvedor(provedor, modelo, pergunta, contexto, revisao) {
  const baseUrl = provedor.baseUrl.replace(/\/$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), provedor.id === 'ling' ? 8000 : 24000);
  try {
    const pedido = `CONTEXTO (dados do site AppLivre):\n${contexto}\n\nPERGUNTA: ${pergunta}\n\nResponda usando apenas o contexto. Cite com [n], indique os links das fontes e revise os fatos e as citações antes de responder.${revisao ? '\n\n' + revisao : ''}`;
    const corpo = {
      model: modelo,
      temperature: 0.2,
      max_tokens: 900,
      stream: false,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: pedido }
      ]
    };
    if (provedor.id === 'ling' && modelo === 'Ring-2.6-1T') corpo.reasoning = { effort: 'high' };
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${provedor.apiKey}`
      },
      body: JSON.stringify(corpo),
      signal: controller.signal
    });
    if (!resp.ok) {
      let detalhe = '';
      try { detalhe = (await resp.text()).slice(0, 240); } catch (e) { /* ignora */ }
      throw new Error(`${provedor.rotulo} (${modelo}): HTTP ${resp.status} ${detalhe}`);
    }
    const data = await resp.json();
    const conteudo = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    const texto = String(conteudo || '').trim();
    if (!texto) throw new Error(`${provedor.rotulo} (${modelo}): resposta vazia`);
    return texto;
  } finally {
    clearTimeout(timer);
  }
}

function citacoesValidas(texto, totalFontes) {
  const bruto = String(texto || '');
  const numeros = [...bruto.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
  if (numeros.some((n) => !Number.isInteger(n) || n < 1 || n > totalFontes)) return false;
  if (numeros.length) return true;
  /* Sem marcador [n] só é aceitável quando a resposta admite que não achou. */
  const t = bruto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return /(nao encontrei|nao ha |nao esta |nao tenho|nao consta|nao foi possivel|sem informacao|nao achei|nao possui|nao disponho|nao sei)/.test(t);
}

/* Se todos os modelos de um provedor estiverem offline, evita repetir a
   chamada falha por 5 minutos (o painel continua tentando o próximo da fila). */
const COOLDOWN_PROVEDOR = new Map();
const COOLDOWN_MS = 5 * 60 * 1000;

function provedorEmCooldown(id) {
  const ate = COOLDOWN_PROVEDOR.get(id) || 0;
  if (ate > Date.now()) return true;
  if (ate) COOLDOWN_PROVEDOR.delete(id);
  return false;
}

async function gerarComModelo(pergunta, contexto, env, totalFontes) {
  const provedores = listarProvedores(env);
  if (!provedores.length) return null;
  const erros = [];
  for (const provedor of provedores) {
    if (provedorEmCooldown(provedor.id)) continue;
    const modelos = Array.isArray(provedor.modelos) && provedor.modelos.length ? provedor.modelos : [provedor.modelo];
    let falhouPorIndisponibilidade = 0;
    for (const modelo of modelos) {
      try {
        let texto = await chamarProvedor(provedor, modelo, pergunta, contexto);
        if (!citacoesValidas(texto, totalFontes)) {
          const revisao = `REVISÃO OBRIGATÓRIA DE CITAÇÕES E FATOS: a resposta anterior não citou corretamente as fontes disponíveis (use apenas marcadores [1] a [${totalFontes}], cada um ligado ao trecho certo). Confira os fatos e os links, reescreva a resposta em português claro, curto, educado e proativo, e cite corretamente.`;
          texto = await chamarProvedor(provedor, modelo, pergunta, contexto, revisao);
        }
        if (!citacoesValidas(texto, totalFontes)) {
          throw new Error(`${provedor.rotulo} (${modelo}): resposta sem citações válidas após revisão`);
        }
        return { texto, provedor: { ...provedor, modelo } };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        erros.push(msg);
        const semServico = /model is offline|upstream_error/i.test(msg);
        if (semServico) {
          /* Provedor inteiro fora do ar: não adianta tentar os outros modelos
             da mesma conta agora; marca cooldown curto e cai para o próximo. */
          falhouPorIndisponibilidade += modelos.length;
          break;
        }
        if (/model_not_supported|model_retired|not supported|retired/i.test(msg)) {
          falhouPorIndisponibilidade += 1;
        }
      }
    }
    if (modelos.length > 1 && falhouPorIndisponibilidade >= modelos.length) {
      COOLDOWN_PROVEDOR.set(provedor.id, Date.now() + COOLDOWN_MS);
    }
  }
  if (erros.length) console.warn('[assistente] provedores tentados sem sucesso:', erros.join(' | ').slice(0, 600));
  return null;
}

/* ───────── Rate limit simples por IP (por isolate) ───────── */
const ACESSOS = new Map();
function permitido(ip) {
  const agora = Date.now();
  const janela = 60_000;
  const lista = (ACESSOS.get(ip) || []).filter((t) => agora - t < janela);
  if (lista.length >= 20) return false;
  lista.push(agora);
  ACESSOS.set(ip, lista);
  if (ACESSOS.size > 5000) {
    for (const [k, v] of ACESSOS) if (!v.some((t) => agora - t < janela)) ACESSOS.delete(k);
  }
  return true;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function ipDoCliente(request) {
  const h = request.headers;
  return h.get('cf-connecting-ip') || (h.get('x-forwarded-for') || '').split(',')[0].trim() || 'anon';
}

async function tratarChat(request, env) {
  if (!permitido(ipDoCliente(request))) {
    return json({ erro: 'Muitas perguntas em pouco tempo. Espere um minuto e tente de novo.' }, 429);
  }
  let body = {};
  try { body = await request.json(); } catch (e) { return json({ erro: 'Pergunta inválida.' }, 400); }
  let pergunta = String((body && body.pergunta) || '').replace(/\s+/g, ' ').trim();
  if (pergunta.length < 3) return json({ erro: 'Escreva uma pergunta com pelo menos 3 caracteres.' }, 400);
  if (pergunta.length > 500) pergunta = pergunta.slice(0, 500);

  const achados = recuperar(pergunta, 7);
  const fontes = montarFontes(achados);
  const contexto = montarContexto(achados) || '(nenhum trecho do site encontrado para esta pergunta)';
  const gerado = await gerarComModelo(pergunta, contexto, env, fontes.length);

  if (!gerado) {
    return json(respostaLocal(pergunta, achados));
  }
  return json({
    resposta: gerado.texto,
    fontes,
    modelo: gerado.provedor.modelo,
    provedor: gerado.provedor.rotulo,
    data: new Date().toISOString().slice(0, 10),
    ressalva: true,
    semIa: false
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/chat' || url.pathname === '/api/chat/') {
      if (request.method === 'GET') {
        return json({
          ok: true,
          nome: 'Assistente AppLivre',
          provedores: listarProvedores(env).map((p) => ({
            id: p.id,
            rotulo: p.rotulo,
            modelo: p.modelo,
            modelos: p.modelos,
            disponivel: true,
            emCooldown: provedorEmCooldown(p.id)
          })),
          baseChunks: KB.chunks.length
        });
      }
      if (request.method !== 'POST') return json({ erro: 'Método não permitido.' }, 405);
      try {
        return await tratarChat(request, env);
      } catch (e) {
        console.error('[assistente] erro interno:', e && e.message ? e.message : e);
        return json({ erro: 'O assistente está indisponível no momento. Tente de novo em instantes.' }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
