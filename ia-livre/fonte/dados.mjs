// Dados da seção /ia-livre/ — Kits de IA livre para ONGs e pequenos negócios.
// Fontes consultadas em 2026-12-22 (lista em FONTES). Edite aqui e rode:
//   node ia-livre/fonte/gerar.mjs

export const ATUALIZADO = '2026-12-22';

// Semáforo de privacidade: v = verde (pode usar API externa), a = amarelo
// (só texto anonimizado sai), r = vermelho (só local, nada sai da máquina).
export const PRIVACIDADE = {
  v: { nome: 'Verde', texto: 'pode usar API externa' },
  a: { nome: 'Amarelo', texto: 'só sai texto anonimizado' },
  r: { nome: 'Vermelho', texto: 'só local, nada sai da máquina' }
};

export const KITS = [
  { id: 'captacao-editais', setor: 'ONG', ramo: 'Captação', nome: 'Captação & Editais', dor: 'Escrever projeto para edital toma semanas.', ferramentas: 'AnythingLLM com projetos antigos, CiviCRM, modelo local', passos: ['Suba editais e relatórios anteriores na base', 'Cole o novo edital e peça o rascunho no formato pedido', 'Revise orçamento e metas com a equipe', 'Registre doador e prazo no CiviCRM'], maquina: 'Notebook com 16 GB', priv: 'a' },
  { id: 'escuta-comunitaria', setor: 'ONG', ramo: 'Comunidade', nome: 'Escuta Comunitária', dor: 'Rodas de conversa e assembleias se perdem.', ferramentas: 'whisper.cpp, modelo local, Nextcloud', passos: ['Grave a reunião com consentimento', 'Transcreva com whisper.cpp no próprio computador', 'Peça resumo com pautas, encaminhamentos e responsáveis', 'Guarde no Nextcloud da organização'], maquina: 'Notebook com 8 GB', priv: 'r' },
  { id: 'prestacao-contas', setor: 'ONG', ramo: 'Financeiro', nome: 'Prestação de Contas', dor: 'Notas e recibos viram uma pilha antes do relatório.', ferramentas: 'Paperless-ngx, NocoDB, Metabase', passos: ['Fotografe ou escaneie cada nota', 'O OCR lê valor, CNPJ e data', 'A planilha do projeto se preenche sozinha', 'O painel do Metabase vai para o financiador'], maquina: 'Mini PC com 8 GB', priv: 'a' },
  { id: 'atendimento-acolhedor', setor: 'ONG', ramo: 'Atendimento', nome: 'Atendimento Acolhedor', dor: 'Mensagens chegam fora de hora e se acumulam.', ferramentas: 'Chatwoot, Activepieces, modelo local, API oficial do WhatsApp ou Telegram', passos: ['A mensagem entra no Chatwoot', 'A IA classifica: dúvida, urgência ou doação', 'Responde o simples com texto aprovado', 'Passa o sensível para uma pessoa da equipe'], maquina: 'Mini PC com 16 GB', priv: 'a' },
  { id: 'educacao-popular', setor: 'ONG', ramo: 'Educação', nome: 'Educação Popular', dor: 'Material bom, mas difícil para o público.', ferramentas: 'Modelo local, Piper, LibreOffice', passos: ['Cole o texto original', 'Gere a versão em linguagem simples e leitura fácil', 'Crie um quiz e um roteiro de roda de conversa', 'Grave o áudio com Piper para quem não lê'], maquina: 'Notebook com 8 GB', priv: 'v' },
  { id: 'vitrine-inteligente', setor: 'Empresa', ramo: 'Comércio', nome: 'Vitrine Inteligente', dor: 'Cadastrar produto e postar toma a manhã.', ferramentas: 'Modelo multimodal local (Qwen3.5), NocoDB, Activepieces', passos: ['Tire a foto do produto', 'A IA escreve descrição, medidas e sugestão de post', 'O item entra no estoque do NocoDB', 'Revise e publique'], maquina: 'Notebook com 16 GB', priv: 'v' },
  { id: 'cardapio-falante', setor: 'Empresa', ramo: 'Alimentação', nome: 'Cardápio Falante', dor: 'Pedidos por mensagem se perdem na correria.', ferramentas: 'Chatwoot, Activepieces, modelo local, impressora de comanda', passos: ['O cliente pede por mensagem', 'A IA confere itens e preço do cardápio do dia', 'A comanda sai na cozinha', 'O cardápio do dia seguinte é gerado à noite'], maquina: 'Mini PC com 8 GB', priv: 'a' },
  { id: 'agenda-sem-falta', setor: 'Empresa', ramo: 'Beleza', nome: 'Agenda Sem Falta', dor: 'Faltas e horários vagos custam caro.', ferramentas: 'Cal.com, Activepieces, Listmonk', passos: ['Cliente marca pelo link do Cal.com', 'Lembrete automático um dia antes', 'Depois do serviço, pedido de avaliação', 'Lista de retorno mensal no Listmonk'], maquina: 'Hospedagem simples ou mini PC', priv: 'a' },
  { id: 'diagnostico-rapido', setor: 'Empresa', ramo: 'Serviços', nome: 'Diagnóstico Rápido', dor: 'Orçamento de oficina demora e fica sem registro.', ferramentas: 'whisper.cpp, modelo local, LibreOffice', passos: ['Grave o cliente descrevendo o problema', 'Transcreva e gere a ficha do serviço', 'A IA sugere peças e mão de obra da tabela', 'Sai o orçamento em PDF'], maquina: 'Notebook com 8 GB', priv: 'a' },
  { id: 'caixa-entrada', setor: 'Empresa', ramo: 'Escritório', nome: 'Caixa de Entrada Organizada', dor: 'Notas, boletos e contratos misturados.', ferramentas: 'Paperless-ngx, modelo local, Activepieces', passos: ['Documentos chegam por e-mail ou scanner', 'A IA separa por tipo e cliente', 'Prazos de vencimento viram avisos', 'Busca por texto em tudo'], maquina: 'Mini PC com 16 GB', priv: 'r' },
  { id: 'leitor-processos', setor: 'Empresa', ramo: 'Jurídico', nome: 'Leitor de Processos', dor: 'Autos longos levam horas para resumir.', ferramentas: 'RIS-Kernel ou RAG local, Docling, Qdrant', passos: ['Converta os autos com Docling', 'Indexe localmente no Qdrant', 'Peça linha do tempo, partes e pedidos', 'Confira cada citação no original'], maquina: 'Servidor com 32 GB, sem GPU', priv: 'r' },
  { id: 'prontuario-assistido', setor: 'Empresa', ramo: 'Saúde', nome: 'Prontuário Assistido', dor: 'Profissional digita mais do que atende.', ferramentas: 'whisper.cpp, modelo local, sistema de prontuário', passos: ['Grave a consulta com consentimento', 'Transcreva só na máquina do consultório', 'Gere o rascunho da evolução', 'O profissional revisa e assina'], maquina: 'Notebook com 16 GB', priv: 'r' },
  { id: 'campo-conectado', setor: 'Empresa', ramo: 'Agro', nome: 'Campo Conectado', dor: 'Dúvida de praga e preço fica para depois.', ferramentas: 'Modelo multimodal local, Piper, Telegram', passos: ['Foto da folha ou da praga', 'A IA dá a identificação provável e sugere confirmar com técnico', 'Boletim de preços da cooperativa vira áudio', 'Envio pelo grupo da cooperativa'], maquina: 'Notebook com 16 GB', priv: 'v' },
  { id: 'professor-ajudante', setor: 'Empresa', ramo: 'Educação', nome: 'Professor Ajudante', dor: 'Preparar e adaptar atividades toma o fim de semana.', ferramentas: 'Open WebUI, modelo local, LibreOffice', passos: ['Informe tema, série e objetivo', 'Gere exercícios em três níveis', 'Adapte para inclusão e leitura fácil', 'Corrija rascunhos com a rubrica da turma'], maquina: 'Notebook com 8 GB', priv: 'a' },
  { id: 'recepcao-24h', setor: 'Empresa', ramo: 'Turismo', nome: 'Recepção 24h', dor: 'Hóspedes perguntam a mesma coisa em várias línguas.', ferramentas: 'Chatwoot, modelo local, base de perguntas frequentes', passos: ['Monte a base com as regras da pousada', 'A IA responde em português, inglês e espanhol', 'Roteiro local personalizado por perfil', 'Reservas e pagamentos sempre com uma pessoa'], maquina: 'Mini PC com 16 GB', priv: 'a' },
  { id: 'loja-historias', setor: 'Empresa', ramo: 'Artesanato', nome: 'Loja Contadora de Histórias', dor: 'Peças únicas vendem pouco sem história.', ferramentas: 'Modelo local, Listmonk, loja virtual', passos: ['Grave em áudio a história da peça', 'A IA escreve descrição e texto de busca', 'Monte a newsletter do mês no Listmonk', 'Publique na loja'], maquina: 'Notebook com 8 GB', priv: 'v' },
  { id: 'pequeno-erp', setor: 'Empresa', ramo: 'Gestão', nome: 'Pequeno ERP com IA', dor: 'Caixa e estoque só são vistos no fim do mês.', ferramentas: 'ERPNext ou Odoo Community, modelo local, Metabase', passos: ['Registre vendas e compras no ERP', 'Toda segunda, a IA resume o caixa da semana', 'Alertas de estoque baixo', 'Painel simples para a sociedade'], maquina: 'Mini PC com 16 GB', priv: 'r' }
];

export const BASE = [
  ['Cérebro local', 'Ollama + Qwen3.5, Gemma 3 ou Tucano 2'],
  ['Chat da equipe', 'Open WebUI ou AnythingLLM'],
  ['Automação sem código', 'Activepieces (MIT) ou Node-RED (Apache 2.0)'],
  ['Ouvido: áudio em texto', 'whisper.cpp'],
  ['Voz: texto em áudio', 'Piper'],
  ['Olhos: PDF e foto em texto', 'Docling, Tesseract, Stirling-PDF'],
  ['Planilha-banco de dados', 'NocoDB ou Baserow'],
  ['Arquivos', 'Nextcloud'],
  ['Atendimento', 'Chatwoot'],
  ['Documentos e notas', 'Paperless-ngx']
];

export const CAMADAS = [
  ['Motores de inferência', [['llama.cpp', 'base de tudo, GGUF, 2 a 8 bits', 'https://github.com/ggml-org/llama.cpp'], ['Ollama', 'um comando, API no padrão OpenAI', 'https://github.com/ollama/ollama'], ['Jan e llamafile', 'alternativas abertas ao LM Studio', 'https://github.com/janhq/jan'], ['RIS-Kernel', 'contexto longo só em CPU', 'https://github.com/santosardr/riskernel'], ['AirLLM', '70B com 4 GB de VRAM, porém lento', 'https://github.com/lyogavin/airllm'], ['bitnet.cpp e T-MAC', 'poucos bits em CPU', 'https://github.com/microsoft/BitNet'], ['KTransformers', 'MoE gigante entre CPU e GPU', 'https://github.com/kvcache-ai/ktransformers'], ['MLX', 'Mac M1 a M4', 'https://github.com/ml-explore/mlx'], ['vLLM e SGLang', 'servir para muitos usuários', 'https://github.com/vllm-project/vllm']]],
  ['Modelos leves', [['Qwen3.5-9B', 'Apache 2.0, cerca de 7 GB', ''], ['Olmo 3 7B', 'totalmente aberto, ótimo para estudar', 'https://allenai.org/olmo'], ['MiniCPM5-2B', 'líder abaixo de 4B (set. 2026)', ''], ['Qwen3.6-35B-A3B', 'MoE com 3B ativos, bom para agentes', ''], ['BitNet b1.58 2B4T', 'feito para CPU', ''], ['Gemma 3, SmolLM, Phi-4-mini', 'alternativas maduras', '']]],
  ['Português', [['Tucano 2', '0,5B a 3,7B, dados e código abertos', 'https://huggingface.co/blog/Polygl0t/tucano2'], ['GAIA e Jurema 7B', 'pesos abertos, ajustados para PT', ''], ['Sabiá-4', 'o mais forte em PT-BR, só por API', 'https://arxiv.org/abs/2603.10213'], ['Lista da USP', 'catálogo atualizado de modelos em PT', 'https://sites.usp.br/keml/en/language-models-for-portuguese/']]],
  ['Ajuste fino', [['Unsloth', 'LoRA e QLoRA com pouca memória', 'https://github.com/unslothai/unsloth'], ['LLaMA-Factory', 'interface visual', 'https://github.com/hiyouga/LLaMA-Factory'], ['Axolotl, TRL, PEFT', 'receitas e bibliotecas', 'https://github.com/huggingface/peft'], ['Liger Kernel, DeepSpeed', 'economia de memória', 'https://github.com/linkedin/Liger-Kernel'], ['llm-compressor, GPTQModel', 'quantizar', 'https://github.com/vllm-project/llm-compressor'], ['mergekit', 'combinar modelos sem treinar', 'https://github.com/arcee-ai/mergekit']]],
  ['Agentes', [['smolagents', 'simples; instável abaixo de 7B', 'https://github.com/huggingface/smolagents'], ['LangGraph, CrewAI, Agno, Pydantic AI', 'frameworks', 'https://github.com/langchain-ai/langgraph'], ['Goose', 'agente geral, Apache 2.0', 'https://github.com/block/goose'], ['OpenHands, Aider, OpenCode', 'agentes de código', 'https://github.com/OpenHands/OpenHands'], ['MCP', 'o “USB” entre agentes e ferramentas', 'https://modelcontextprotocol.io']]],
  ['RAG, interface e medida', [['Open WebUI, AnythingLLM', 'chat local', 'https://github.com/open-webui/open-webui'], ['Qdrant, Chroma, pgvector', 'bancos vetoriais', 'https://github.com/qdrant/qdrant'], ['LlamaIndex, Haystack', 'orquestração de RAG', 'https://github.com/run-llama/llama_index'], ['lm-evaluation-harness, Ragas', 'medir em vez de achar', 'https://github.com/EleutherAI/lm-evaluation-harness'], ['Langfuse', 'auditoria com hospedagem própria', 'https://github.com/langfuse/langfuse']]]
];

// Resultados publicados pelos autores do RIS-Kernel (Qwen2-1.5B-Instruct, só CPU).
export const RIS_BARRAS = [
  { rotulo: '32 mil tokens, atenção densa', valor: 71.88, texto: '71,88%' },
  { rotulo: '32 mil tokens, RIS-Kernel', valor: 75.0, texto: '75,00%', destaque: true },
  { rotulo: '65 mil tokens, atenção densa', valor: null, texto: 'Falhou: sem memória' },
  { rotulo: '65 mil tokens, RIS-Kernel', valor: 62.5, texto: '62,50%', destaque: true }
];

export const ESCADA = [
  ['Prompt + RAG', 'Nada muda no modelo. Notebook com 8 a 16 GB. Para documentos internos e fatos que mudam.'],
  ['Fine-tuning LoRA/QLoRA', 'Um “post-it” sobre o modelo. GPU de 8 a 16 GB ou Colab, de horas a um dia. Para formato, tom e uso de ferramentas.'],
  ['Destilação', 'Um modelo grande ensina um pequeno com exemplos sintéticos. Para tarefas estreitas e rápidas.'],
  ['Pré-treino continuado', 'Bilhões de tokens do seu domínio, várias GPUs por dias. Exemplo: o corpus jurídico brasileiro do Sabiá-4.'],
  ['Pré-treino do zero', 'Cluster e meses. SoberanIA máxima e pesquisa de base, como o Tucano 2.']
];

export const RECEITA_MODELO = [
  'Defina a tarefa em uma frase, com 50 exemplos reais de entrada e saída esperada: essa é a sua régua.',
  'Meça um ponto de partida com modelo base + RAG, usando lm-evaluation-harness ou Ragas.',
  'Monte de 500 a 5.000 exemplos de treino no formato de chat, já anonimizados.',
  'Treine um LoRA com Unsloth ou LLaMA-Factory sobre um modelo de 1B a 9B (o Colab gratuito serve).',
  'Compare com o ponto de partida. Melhorou, continue; não melhorou, volte aos dados.',
  'Exporte para GGUF, quantize em Q4_K_M ou Q5_K_M e sirva com llama.cpp ou Ollama.',
  'Publique pesos, dados e receita com licença aberta no Hugging Face.'
];

// Memória aproximada = parâmetros × bits ÷ 8 (GB), sem o contexto.
export const MEMORIA = [
  ['3B', 6, 3, 2],
  ['8B', 16, 8, 5],
  ['14B', 28, 14, 8.5],
  ['32B', 64, 32, 19]
];

export const TECNICAS = [
  ['Quantização', 'GGUF Q4_K_M ou Q5_K_M em CPU; AWQ ou GPTQ em GPU. Abaixo de Q3, modelos pequenos pioram muito.'],
  ['QLoRA', 'Base congelada em 4 bits, treina só o adaptador. Um modelo de 7B a 9B cabe em GPU de 8 a 12 GB com Unsloth.'],
  ['MoE', 'Só uma parte do modelo trabalha por vez; com KTransformers os especialistas ficam na RAM.'],
  ['Offload', 'AirLLM e ZeRO-Offload usam disco e CPU. Lento: bom para lotes, ruim para chat.'],
  ['Atenção eficiente', 'FlashAttention em GPU, RIS-Kernel em CPU, cache de prefixo e decodificação especulativa.']
];

export const ROTEAMENTO = [
  'Um modelo local pequeno detecta dados pessoais ou sigilosos.',
  'Sensível: responde só o modelo local.',
  'Não sensível e fácil: modelo local, mais barato e rápido.',
  'Não sensível e difícil: pode ir à API externa, depois do Presidio.',
  'Sem internet ou sem crédito: tudo cai no local automaticamente.'
];

export const LGPD = [
  'Minimização: mande para fora só o trecho necessário.',
  'Chaves de API em variáveis de ambiente ou num cofre como o OpenBao, nunca no código.',
  'Telemetria desligada e firewall bloqueando a saída de serviços que não precisam de rede.',
  'Provedores que não treinam com seus dados e dizem onde os guardam.',
  'Registros com metadados, sem o texto sensível.',
  'Fine-tuning só com dados anonimizados ou consentidos, de preferência local.'
];

export const FASES = [
  ['0. Base local', 1, 1, ['Ollama ou llama.cpp e Open WebUI', 'Modelo de 3B a 9B em Q4, medindo tokens por segundo', 'Telemetria desligada'], 'Chat local funcionando sem internet'],
  ['1. Laboratório de pesquisa', 2, 3, ['Zotero + PaperQA2 ou AnythingLLM com seus PDFs', 'Banco vetorial local', 'Agente de código local ligado ao Ollama'], 'Perguntar à sua bibliografia e receber citações'],
  ['2. Gateway privado', 4, 5, ['LiteLLM Proxy com chave externa opcional', 'Presidio com CPF, CNPJ, RG e telefone', 'Roteamento e queda para o local', 'Langfuse para auditoria'], 'Um só endereço de API; dado sensível não sai'],
  ['3. Documentos longos', 6, 8, ['Testar o RIS-Kernel com seus documentos em CPU', 'Comparar com bitnet.cpp e RAG em trechos', 'Escolher por custo e acurácia'], 'Relatório de acurácia, memória e tempo'],
  ['4. Modelo próprio', 9, 14, ['Avaliação com 50 a 100 casos reais', '500 a 5.000 exemplos anonimizados', 'QLoRA com Unsloth ou LLaMA-Factory', 'GGUF servido pelo gateway'], 'Modelo que supera o ponto de partida'],
  ['5. Agentes', 15, 20, ['Agente com smolagents, LangGraph ou Agno via MCP', 'Pastas permitidas e confirmação humana', 'Lotes noturnos para tarefas pesadas'], 'Um fluxo real de ponta a ponta'],
  ['6. Abrir e compartilhar', 21, 24, ['Pesos, receita e avaliação no Hugging Face', 'Relato técnico ou artigo', 'Cadastro no Banco Brasileiro de Soluções de IA, se couber'], 'Contribuição aberta e reproduzível']
];

export const RISCOS = [
  ['Modelo pequeno erra demais em PT-BR', 'Subir para 9B, melhorar o RAG ou destilar de um modelo maior'],
  ['Memória insuficiente', 'Quantizar mais, usar MoE ou offload, treinar no Colab'],
  ['Dados de treino ruins', 'Voltar à avaliação; qualidade vale mais que quantidade'],
  ['Vazamento por API', 'Gateway com Presidio e bloqueio por padrão'],
  ['Licença restritiva', 'Preferir Apache 2.0 ou MIT e ler antes do uso comercial']
];

export const FONTES = [
  ['UFU Comunica: Inteligência Artificial sem supercomputadores', 'https://comunica.ufu.br/noticias/2026/07/inteligencia-artificial-sem-supercomputadores'],
  ['DCC-UFMG: RIS-Kernel na Scientific Reports', 'https://dcc.ufmg.br/egresso-do-mestrado-do-dcc-publica-na-nature-scientific-reports-tecnica-que-reduz-a-complexidade-de-atencao-em-llms/'],
  ['Ibict: banco nacional de soluções de IA para a gestão pública', 'https://www.gov.br/ibict/pt-br/central-de-conteudos/noticias/2026/novembro/banco-nacional-reune-solucoes-de-inteligencia-artificial-para-a-gestao-publica-brasileira'],
  ['AirLLM no PyPI', 'https://pypi.org/project/airllm/'],
  ['bitnet.cpp (arXiv 2410.16144)', 'https://arxiv.org/abs/2410.16144'],
  ['Tucano 2 (arXiv 2603.03543)', 'https://arxiv.org/abs/2603.03543'],
  ['Sabiá-4 Technical Report (arXiv 2603.10213)', 'https://arxiv.org/abs/2603.10213'],
  ['USP KEML: modelos para o português', 'https://sites.usp.br/keml/en/language-models-for-portuguese/'],
  ['Melhores LLMs abertos, dezembro de 2026 (zplatform)', 'https://zplatform.ai/best-ai-tools/best-open-source-llms/'],
  ['Licenças de modelos de pesos abertos (Second Talent)', 'https://www.secondtalent.com/resources/open-weight-llms/'],
  ['Agentes para LLMs locais (MarkTechPost)', 'https://www.marktechpost.com/2026/09/18/best-open-source-agent-harnesses-for-local-llms-in-2026/'],
  ['Agentes abertos que você hospeda (OpenAlternative)', 'https://openalternative.co/blog/best-open-source-ai-agents']
];
