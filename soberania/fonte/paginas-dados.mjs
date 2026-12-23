export const EIXOS = [
  {
    slug: 'politicas-ia',
    navKey: 'eixo1',
    kicker: 'Políticas públicas de IA',
    titulo: 'Políticas Públicas de IA',
    subtitulo: 'Do PBIA à WAICO: plano, capacidade computacional, regulação, financiamento e cooperação internacional — com links para cada fonte oficial.',
    meta: ['Atualizado em 17/12/2026', 'Fontes oficiais e páginas próprias'],
    categorias: [
      {
        titulo: 'Plano, governança e cooperação',
        itens: [
          {
            nome: 'PBIA 2024–2028',
            url: 'https://www.gov.br/mcti/pt-br/acompanhe-o-mcti/transformacaodigital/plano-brasileiro-de-inteligencia-artificial',
            tags: ['Plano', 'R$ 23 bi', '2024–2028'],
            texto: 'Plano Brasileiro de Inteligência Artificial (PBIA): R$ 23 bilhões entre 2024 e 2028, em cinco eixos — infraestrutura, difusão e capacitação, regulação e governança, inovação e aplicações.',
            meta: 'MCTI · plano vigente'
          },
          {
            nome: 'WAICO · acordo constitutivo',
            url: '/soberania/waico/',
            tags: ['Cooperação internacional', 'Acordo', 'Congresso'],
            texto: 'Organização Mundial de Cooperação em Inteligência Artificial: o Brasil está entre os 29 países fundadores; o acordo foi assinado em Xangai em 16/07/2026 e enviado ao Congresso pela MSC 878/2026.',
            meta: 'Em tramitação no Congresso · texto integral transcrito no site'
          },
          {
            nome: 'Centro Nacional de Transparência Algorítmica e IA Confiável',
            url: 'https://agenciagov.ebc.com.br/noticias/202608/brasil-avanca-em-infraestrutura-propria-para-inteligencia-artificial-com-supercomputacao-e-nuvem-nacional',
            tags: ['Transparência', 'UFMG', 'Auditoria'],
            texto: 'Centro técnico-científico a ser implantado pelo Centro de Pesquisa Aplicada em Inteligência Artificial da UFMG para pesquisar transparência, explicabilidade, auditabilidade, segurança, avaliação de riscos e mitigação de vieses.',
            meta: 'Agência Gov · anúncio de 21/08/2026'
          },
          {
            nome: 'PL 2338/2023 · Marco Legal da IA',
            url: '/soberania/documentos/pl-2338/',
            tags: ['Regulação', 'Congresso', 'Projeto de lei'],
            texto: 'Aprovado pelo Senado em 10/12/2024, em análise na Comissão Especial de IA da Câmara dos Deputados e ainda sem votação no Plenário nem sanção presidencial.',
            meta: 'Em tramitação · página própria com linha do tempo'
          }
        ]
      },
      {
        titulo: 'Capacidade computacional e nuvem',
        itens: [
          {
            nome: 'Supercomputador de IA no RN',
            url: 'https://www.gov.br/lncc/pt-br/assuntos/noticias/ultimas-noticias-1/lncc-conduz-implantacao-de-supercomputador-de-inteligencia-artificial-que-ampliara-a-capacidade-computacional-do-brasil',
            tags: ['HPC', 'R$ 1 bilhão', 'LNCC/UFRN'],
            texto: 'Edital de cerca de R$ 1 bilhão para uma máquina de aproximadamente 7.200 petaflops, executada pelo LNCC no Parque Tecnológico Augusto Severo (UFRN), com início de operações previsto para o final de 2027, contrapartidas de transferência de tecnologia, conteúdo local e capacitação de 5 mil brasileiros em cinco anos.',
            meta: 'LNCC · Agência Gov'
          },
          {
            nome: 'Cooperação tecnológica RNP + Huawei/iFlytek',
            url: 'https://agenciagov.ebc.com.br/noticias/202608/brasil-avanca-em-infraestrutura-propria-para-inteligencia-artificial-com-supercomputacao-e-nuvem-nacional',
            tags: ['HPC', 'RNP', 'LLM nacional'],
            texto: 'Infraestrutura de supercomputação no Rio de Janeiro executada pela Rede Nacional de Ensino e Pesquisa (RNP), com investimento estimado de R$ 1,276 bilhão em cinco anos, início previsto para julho de 2027, desenvolvimento de LLM nacional em português e capacitação de 3 mil brasileiros.',
            meta: 'Agência Gov · 21/08/2026'
          },
          {
            nome: 'Nuvem Brasileira',
            url: 'https://agenciagov.ebc.com.br/noticias/202608/brasil-avanca-em-infraestrutura-propria-para-inteligencia-artificial-com-supercomputacao-e-nuvem-nacional',
            tags: ['Nuvem', 'Padrões abertos', 'MGI/ABDI/Serpro/BNDES'],
            texto: 'Parceria público-privada para desenvolver no país componentes críticos de computação em nuvem, armazenamento e processamento de dados com padrões abertos e interoperáveis. A estruturação envolve MGI, ABDI, Serpro e BNDES e parte da experiência da Nuvem de Governo.',
            meta: 'Agência Gov · 21/08/2026'
          },
          {
            nome: 'Chips RISC-V',
            url: 'https://agenciagov.ebc.com.br/noticias/202608/brasil-avanca-em-infraestrutura-propria-para-inteligencia-artificial-com-supercomputacao-e-nuvem-nacional',
            tags: ['Semicondutores', 'RISC-V', 'Longo prazo'],
            texto: 'Estratégia de 10 a 15 anos para ampliar a capacidade brasileira de desenvolver chips com arquitetura aberta RISC-V, reduzindo a dependência de arquiteturas proprietárias, em cooperação com o ecossistema de inovação de Barcelona.',
            meta: 'Agência Gov · 21/08/2026'
          }
        ]
      },
      {
        titulo: 'Financiamento, transparência e educação',
        itens: [
          {
            nome: 'Fundo de IA · BNDES e Finep',
            url: 'https://www.gov.br/mcti/pt-br/acompanhe-o-mcti/transformacaodigital/plano-brasileiro-de-inteligencia-artificial',
            tags: ['Fundo', 'BNDES', 'Finep', 'R$ 500 mi'],
            texto: 'BNDES e Finep selecionaram a Monashees para gerir R$ 500 milhões previstos no PBIA para o fundo de inteligência artificial.',
            meta: 'PBIA / MCTI'
          },
          {
            nome: 'Portaria CAPES nº 494/2026',
            url: '/soberania/documentos/capes-494/',
            tags: ['Pós-graduação', 'Pesquisa', 'Diretrizes'],
            texto: 'Diretrizes para uso de IA na pós-graduação stricto sensu, nas pesquisas e nos projetos fomentados pela CAPES, com ênfase em autonomia intelectual, integridade científica, responsabilidade humana e soberania cognitiva.',
            meta: 'Publicada em 14/12/2026 · página própria'
          },
          {
            nome: 'Portaria CNPq nº 3.004/2026',
            url: '/soberania/documentos/cnpq-3004/',
            tags: ['Pesquisa', 'IAG', 'IAP'],
            texto: 'Regras para uso de modelos de IA generativa e preditiva na pesquisa apoiada pelo CNPq, com responsabilidade integral dos pesquisadores pelo conteúdo e supervisão humana.',
            meta: 'Publicada em 16/11/2026 · página própria'
          },
          {
            nome: 'Diretrizes MEC/CNE para IA na educação',
            url: '/soberania/documentos/mec-ia/',
            tags: ['Educação', 'CNE', 'Regência humana'],
            texto: 'Parecer do CNE homologado pelo MEC em 10/11/2026 com diretrizes para todos os níveis, etapas e modalidades de ensino: regência humana, proteção de crianças e dados, formação docente e classificação de riscos.',
            meta: 'Homologado em 10/11/2026 · página própria'
          }
        ]
      }
    ]
  },
  {
    slug: 'infraestrutura',
    navKey: 'eixo2',
    kicker: 'Infraestrutura e aquisições',
    titulo: 'Infraestrutura, aquisições e conectividade',
    subtitulo: 'Não é só comprar computador: supercomputação, data centers, nuvem, semicondutores e cabos submarinos entram na conta da soberania digital. Cada item aponta para uma página específica.',
    meta: ['Atualizado em 17/12/2026', 'Cada frase com fonte própria'],
    categorias: [
      {
        titulo: 'Compras públicas de computadores',
        itens: [
          {
            nome: 'Ministério da Cultura · 958 desktops',
            url: 'https://www.gov.br/cultura/pt-br/acesso-a-informacao/licitacoes-e-contratos/contratos',
            tags: ['Compras públicas', '958 desktops', 'MinC'],
            texto: 'Contrato Administrativo nº 7/2026 com a Líder Notebooks para 958 estações de trabalho desktop (CPU, monitor, teclado e mouse), no valor de R$ 3.338.572,52, com vigência de 02/03/2026 a 02/03/2027.',
            meta: 'Contratos do MinC · 2026'
          },
          {
            nome: 'São Paulo · 200 mil tablets e Educatrons',
            url: 'https://agenciasp.sp.gov.br/educacao/sp-investe-200-mil-tablets-ensino',
            tags: ['Educação', 'Tablets', 'SP'],
            texto: 'R$ 150 milhões para 200 mil tablets em mais de 4 mil escolas estaduais. Entre janeiro de 2023 e setembro de 2026, a rede recebeu cerca de 963,5 mil dispositivos: 467,6 mil notebooks, 458,9 mil tablets e 7,7 mil kits Educatrons.',
            meta: 'Agência SP · 20/10/2026'
          },
          {
            nome: 'Correios · até 63.815 computadores',
            url: 'https://www.metropoles.com/colunas/manoela-alcantara/em-crise-correios-negociam-compra-de-ate-63-mil-pcs-por-r-538-milhoes',
            tags: ['Correios', '63 mil PCs', 'Ata de registro de preços'],
            texto: 'Negociação de ata de registro de preços de até 63.815 computadores por R$ 538,3 milhões com a Daten Tecnologia, com vigência de dois anos; a CGU apontou risco de superdimensionamento das especificações.',
            meta: 'Metrópoles · reportagem de 2026'
          },
          {
            nome: 'Câmara dos Deputados · servidores HPC Dell',
            url: 'https://www.camara.leg.br/licitacoes-e-contratos/contratos/01-8-2026',
            tags: ['HPC', 'Dell', 'Servidores'],
            texto: 'Contrato 8/2026 com a Dell Computadores do Brasil para aquisição de equipamentos servidores de computação de alto desempenho (HPC), no valor de R$ 2.429.722,00, vigente de 12/02/2026 a 11/02/2031.',
            meta: 'Portal da Câmara · contrato 8/2026'
          }
        ]
      },
      {
        titulo: 'Supercomputação, semicondutores e processamento',
        itens: [
          {
            nome: 'Supercomputador de IA no RN',
            url: 'https://www.gov.br/lncc/pt-br/assuntos/noticias/ultimas-noticias-1/lncc-conduz-implantacao-de-supercomputador-de-inteligencia-artificial-que-ampliara-a-capacidade-computacional-do-brasil',
            tags: ['HPC', 'LNCC', '7.200 petaflops'],
            texto: 'Edital de cerca de R$ 1 bilhão para uma máquina de aproximadamente 7.200 petaflops no Parque Tecnológico Augusto Severo (UFRN), executada pelo LNCC, com operação prevista para o final de 2027 e contrapartidas de transferência de tecnologia, conteúdo local e capacitação de 5 mil brasileiros.',
            meta: 'LNCC · Agência Gov'
          },
          {
            nome: 'RNP + Huawei/iFlytek · supercomputação no Rio',
            url: 'https://agenciagov.ebc.com.br/noticias/202608/brasil-avanca-em-infraestrutura-propria-para-inteligencia-artificial-com-supercomputacao-e-nuvem-nacional',
            tags: ['HPC', 'RNP', 'LLM nacional'],
            texto: 'Infraestrutura de supercomputação no Rio de Janeiro executada pela RNP com investimento estimado de R$ 1,276 bilhão em cinco anos, início previsto para julho de 2027, LLM nacional em português e capacitação de 3 mil brasileiros.',
            meta: 'Agência Gov · 21/08/2026'
          },
          {
            nome: 'Chips RISC-V',
            url: 'https://agenciagov.ebc.com.br/noticias/202608/brasil-avanca-em-infraestrutura-propria-para-inteligencia-artificial-com-supercomputacao-e-nuvem-nacional',
            tags: ['Semicondutores', 'RISC-V', '10–15 anos'],
            texto: 'Estratégia de longo prazo para dominar o desenvolvimento de chips com arquitetura aberta RISC-V, em cooperação com o ecossistema de inovação de Barcelona, reduzindo a dependência de arquiteturas proprietárias.',
            meta: 'Agência Gov · 21/08/2026'
          },
          {
            nome: 'Política de semicondutores do MCTI',
            url: 'https://www.gov.br/mcti/pt-br/acompanhe-o-mcti/semicondutores',
            tags: ['Semicondutores', 'MCTI', 'Indústria'],
            texto: 'Página oficial do MCTI sobre a política e os programas brasileiros para semicondutores, formação de talentos e inovação no setor.',
            meta: 'MCTI · programas e políticas'
          }
        ]
      },
      {
        titulo: 'Nuvem, data centers e cabos submarinos',
        itens: [
          {
            nome: 'Nuvem Brasileira',
            url: 'https://agenciagov.ebc.com.br/noticias/202608/brasil-avanca-em-infraestrutura-propria-para-inteligencia-artificial-com-supercomputacao-e-nuvem-nacional',
            tags: ['Nuvem', 'MGI/ABDI/Serpro/BNDES', 'Padrões abertos'],
            texto: 'Parceria público-privada para desenvolver no país componentes críticos de computação em nuvem, armazenamento e processamento de dados, com padrões abertos e interoperáveis. A estruturação envolve MGI, ABDI, Serpro e BNDES e parte da experiência da Nuvem de Governo.',
            meta: 'Agência Gov · 21/08/2026'
          },
          {
            nome: 'Data centers no Brasil · 535 unidades',
            url: 'https://agenciabrasil.ebc.com.br/economia/noticia/2026-12/sul-e-sudeste-concentram-data-centers-no-pais-mostra-pesquisa',
            tags: ['Data centers', 'Cetic.br/NIC.br', 'Energia e água'],
            texto: 'O país tem 535 data centers em funcionamento em 128 municípios; 70% estão no Sul e Sudeste e 89 centros de grande porte ficam em São Paulo, Campinas e Rio de Janeiro. O estudo alerta para pressão sobre energia, água e conectividade.',
            meta: 'Agência Brasil · 09/12/2026'
          },
          {
            nome: 'Novos cabos submarinos · Porto Alegre e Belém',
            url: 'https://www.gov.br/mcom/pt-br/noticias/2026/novembro/governo-federal-investe-em-novos-cabos-submarinos-para-expandir-a-conectividade-no-brasil',
            tags: ['Cabos submarinos', 'Conectividade', 'MCom'],
            texto: 'O governo federal anunciou investimentos em novos cabos submarinos, com iniciativas em Porto Alegre (RS) e Belém (PA) para reforçar a autonomia regional e atrair investimentos privados em tecnologia.',
            meta: 'Ministério das Comunicações · novembro de 2026'
          },
          {
            nome: 'Política Nacional de Cabos Submarinos',
            url: 'https://www.gov.br/mcom/pt-br/noticias/2025/maio/ministerio-das-comunicacoes-vai-lancar-politica-nacional-para-expandir-numero-de-cabos-submarinos-de-internet-no-brasil',
            tags: ['Política pública', 'Internet', 'Anatel'],
            texto: 'O Ministério das Comunicações estruturou uma Política Nacional para expandir o número de cabos submarinos de internet no Brasil, com consulta pública e articulação institucional para ampliar a infraestrutura de conectividade internacional.',
            meta: 'Ministério das Comunicações · política em elaboração'
          }
        ]
      }
    ]
  },
  {
    slug: 'educacao-publica',
    navKey: 'eixo3',
    kicker: 'TecnologIA da educação pública',
    titulo: 'Tecnologia da Educação Pública',
    subtitulo: 'Modelos em português, hardware livre, saúde, genômica e software científico produzidos em universidades, institutos federais e redes públicas de ensino brasileiras.',
    meta: ['Atualizado em 17/12/2026', 'Exemplos categorizados'],
    categorias: [
      {
        titulo: 'Modelos e IA em português',
        itens: [
          {
            nome: 'Ceia Lumi · UFG/Embrapii',
            url: 'https://embrapii.org.br',
            tags: ['LLM', 'Open source', 'PT-BR'],
            texto: 'LLM open source de 4 bilhões de parâmetros para português, adaptado à realidade brasileira e fine-tunável por empresas com dados próprios.',
            veja: { url: 'https://www.instagram.com/p/DhD2nqTGMyn/', rotulo: 'post da inovabra sobre o Lumi no Instagram (17/12/2026)' },
            meta: 'No ar · universidade e Embrapii'
          },
          {
            nome: 'Tucano',
            url: 'https://huggingface.co/TucanoBR',
            tags: ['LLM', 'PT-BR', 'Modelo aberto'],
            texto: 'Família aberta de modelos de linguagem treinados do zero em português brasileiro — não apenas adaptados de modelos estrangeiros. Gratuita para pesquisa e uso comercial (Apache-2.0).',
            meta: 'Pesquisa e uso comercial · Apache-2.0'
          },
          {
            nome: 'BERTimbau · NeuralMind',
            url: 'https://huggingface.co/neuralmind/bert-base-portuguese-cased',
            tags: ['NLP', 'PT-BR', 'Modelo aberto'],
            texto: 'Modelo aberto de compreensão de texto em português — a versão brasileira do BERT, base para classificação, extração de informações e outros modelos. Licença MIT.',
            meta: 'No ar · MIT'
          },
          {
            nome: 'TybyrIA · Código Não Binário',
            url: 'https://codigonaobinario.org/radar-social-lgbtqia-modelo-de-ia-codigo-aberto-em-portugues-para-detectar-odio-anti-lgbtqia/',
            tags: ['Classificação', 'Modelo aberto', 'Direitos humanos'],
            texto: 'Primeira IA brasileira aberta contra o ódio anti-LGBTQIA+, baseada em BERT Tupi e feita para rodar em computadores pessoais sem data centers.',
            meta: 'No ar · modelo aberto'
          }
        ]
      },
      {
        titulo: 'Instrumentação, hardware e robótica',
        itens: [
          {
            nome: 'Nexus · UFPB, UFABC e USP',
            url: 'https://www.ctdr.ufpb.br',
            tags: ['Hardware livre', 'Instrumentação', 'Ensino'],
            texto: 'Plataforma de código aberto para aquisição multicanal de sinais: registrador de dados modular e reprogramável de baixo custo para laboratórios e ensino.',
            meta: 'No ar · open source'
          },
          {
            nome: 'LASER UAV System (LUS) · UFPB',
            url: 'https://www.ci.ufpb.br',
            tags: ['Drones', 'Robótica', 'Código aberto'],
            texto: 'Sistema de código aberto para implantação de drones autônomos em pesquisas, desenvolvido pelo LASER/UFPB e adaptável por outros grupos.',
            meta: 'No ar · UFPB'
          }
        ]
      },
      {
        titulo: 'Saúde, genômica e dados',
        itens: [
          {
            nome: 'VIPER · Instituto Butantan',
            url: 'https://github.com/alex-ranieri/viper',
            tags: ['Genômica', 'Saúde', 'Open source'],
            texto: 'Pipeline de código aberto para vigilância genômica de dengue, Covid-19 e Influenza, com interface gráfica no Windows via WSL.',
            meta: 'No ar · GitHub'
          },
          {
            nome: 'PELICAN · IQ-USP',
            url: 'https://www.iq.usp.br/',
            tags: ['IA', 'Bacteriófagos', 'Open source'],
            texto: 'Ferramenta de IA que encontra aproximadamente 98% dos genes de bacteriófagos, liberada gratuitamente para laboratórios.',
            meta: 'No ar · IQ-USP'
          },
          {
            nome: 'Kneelsa · UFMG',
            url: 'https://www.medicina.ufmg.br',
            tags: ['IA', 'Radiologia', 'Osteoartrite'],
            texto: 'Inteligência artificial para auxiliar no diagnóstico de osteoartrite de joelho a partir de radiografias, com código em repositório aberto.',
            meta: 'Pesquisa · UFMG'
          },
          {
            nome: 'ExtractSUS',
            url: 'https://github.com/zehgobbes/ExtractSUS',
            tags: ['SUS', 'Dados abertos', 'Saúde pública'],
            texto: 'Código aberto para download automatizado de dados do DATASUS e extração de informações do SUS.',
            meta: 'No ar · GitHub'
          },
          {
            nome: 'RiscoMaterno-BR',
            url: 'https://github.com/andrezacfalcao/riscomaterno-br',
            tags: ['Saúde materna', 'Indicadores', 'Dados abertos'],
            texto: 'Dataset municipal integrado de indicadores de pré-natal, mortalidade materna e infraestrutura obstétrica no Brasil.',
            meta: 'No ar · GitHub'
          }
        ]
      },
      {
        titulo: 'Ciência aberta, software científico e formação',
        itens: [
          {
            nome: 'Observatório da Chapada do Araripe',
            url: 'https://zenodo.org',
            tags: ['R', 'Análise espacial', 'Zenodo'],
            texto: 'Software científico em R com análise espacial, publicado no Zenodo com rastreabilidade de versões e citação acadêmica.',
            meta: 'No ar · Zenodo'
          },
          {
            nome: 'OpenPEC',
            url: 'https://github.com/openpec/OpenPEC',
            tags: ['Prontuário eletrônico', 'e-SUS', 'Software livre'],
            texto: 'Arquitetura de referência para prontuário eletrônico do cidadão em software livre, alinhada à estratégia e-SUS AB e ao SISAB.',
            meta: 'Em desenvolvimento · GitHub'
          },
          {
            nome: 'PHP4Noobs',
            url: 'https://github.com/DanielHe4rt/php4noobs',
            tags: ['Educação', 'Tutorial', 'Português'],
            texto: 'Tutorial de PHP para iniciantes em português, mantido pela comunidade brasileira de desenvolvimento.',
            meta: 'No ar · GitHub'
          }
        ]
      }
    ]
  }
];

export const DOCUMENTOS = [
  {
    slug: 'pl-2338',
    navKey: 'leis',
    kicker: 'Projeto de lei · Congresso Nacional',
    titulo: 'PL 2338/2023 — Marco Legal da Inteligência Artificial',
    subtitulo: 'O projeto principal sobre regulação da IA no Brasil: aprovado pelo Senado em 10/12/2024 e em análise na Câmara dos Deputados. Ainda não é lei.',
    metas: ['Aprovado no Senado em 10/12/2024', 'Comissão Especial de IA (Câmara)', 'Ainda não é lei', 'Atualizado em 15/12/2026'],
    fonteTexto: 'Situação consultada em 15/12/2026 nas páginas oficiais da Câmara dos Deputados e do Senado Federal. O Senado aprovou o projeto em 10/12/2024; na Câmara, está na Comissão Especial de IA aguardando parecer do relator, ainda sem votação no Plenário e sem sanção presidencial.',
    links: [
      { rotulo: 'Ficha de tramitação na Câmara (PL 2338/2023)', url: 'https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2487262' },
      { rotulo: 'PL 2338/2023 no Senado Federal', url: 'https://www25.senado.leg.br/web/atividade/materias/-/materia/157233' },
      { rotulo: 'Portal e-Cidadania (Senado)', url: 'https://www12.senado.leg.br/ecidadania' },
      { rotulo: 'PDF oficial — inteiro teor do PL 2338/2023 (Câmara)', url: 'https://www.camara.leg.br/proposicoesWeb/prop_mostrarintegra?codteor=2868197&filename=PL%202338/2023' }
    ],
    textoNota: 'Transcrição integral do inteiro teor do PL 2338/2023 (texto original, 36 páginas), a partir do PDF oficial da Câmara dos Deputados. O projeto foi aprovado pelo Senado em 10/12/2024 e segue em tramitação na Câmara; para o texto e os pareceres posteriores, consulte a ficha de tramitação e o Senado. O texto foi conferido palavra por palavra contra o PDF oficial.',
    cards: [
      { titulo: 'O que é', texto: 'Projeto de lei que cria regras para o desenvolvimento e o uso de inteligência artificial no Brasil, com deveres para quem desenvolve e para quem usa, e mais cuidado nos casos de maior risco.' },
      { titulo: 'O que está em debate', texto: 'Risco: quanto maior o potencial de dano, mais regras a IA precisa seguir. Transparência: avisar quando você interage com uma IA e explicar decisões automatizadas. Responsabilidade: dizer quem responde quando a IA causa um dano. Proteção: dados pessoais, crianças, consumidores e trabalhadores.' },
      { titulo: 'Como afeta a sua vida', texto: 'A IA já ajuda a decidir quem recebe crédito, quais vagas e conteúdos aparecem para você e como um serviço organiza atendimentos. Regras claras dizem como ela deve funcionar e permitem pedir explicação, contestar resultados e ter revisão humana quando cabível.' }
    ],
    secoes: [
      {
        titulo: 'Linha do tempo',
        kicker: 'Tramitação',
        itens: [
          { titulo: 'Senado Federal', texto: 'Aprovado em 10/12/2024 e enviado à Câmara dos Deputados.' },
          { titulo: 'Câmara dos Deputados', texto: 'Na Comissão Especial de IA, aguardando parecer do relator.' },
          { titulo: 'Plenário da Câmara', texto: 'Ainda não votou.' },
          { titulo: 'Sanção presidencial', texto: 'Ainda não aconteceu.' }
        ]
      },
      {
        id: 'mobilizacao',
        titulo: 'Ajude a pressionar o Congresso',
        kicker: 'Pressão popular',
        html: `<div class="mobilizacao">
        <p class="mobilizacao__chamada"><strong>Pressão popular:</strong> a Câmara pode votar o PL 2338/2023 e entidades estão convocando a marcar parlamentares nos comentários da publicação. Esta é uma mobilização da sociedade civil, transcrita da publicação abaixo.</p>
        <blockquote class="mobilizacao__citacao" cite="https://www.instagram.com/reel/Dg-w643RK9a/">
          <p>HOJE a Câmara pode votar a lei de inteligência artificial, e ela corre o risco de já nascer caduca.</p>
          <p>O projeto é de 2023. De lá pra cá, as IAs mudaram MUITO: pandemia de ciberataques e uma emergência matemática que ameaça a criptografia que protege o Pix, os bancos e os dados do Estado.</p>
          <p>É sobre segurança nacional e soberania.</p>
          <p>O mínimo que a lei precisa ter:</p>
          <ol>
            <li>Laboratórios de IA obrigados a avisar o Brasil sobre novas capacidades que ameacem nossa segurança digital, como já fazem com os EUA;</li>
            <li>Protocolo de emergência para esses riscos;</li>
            <li>Plano de proteção das infraestruturas críticas e da criptografia em até 90 dias;</li>
            <li>Capacidade científica e tecnológica própria, sem depender das big techs.</li>
          </ol>
          <p>Ontem eu pedi ao @lulaoficial emergência cibernética. Hoje a pressão é no Congresso.</p>
          <p>MARCA OS CONGRESSISTAS NOS COMENTÁRIOS (lista no comentário fixado). Compartilha.</p>
        </blockquote>
        <p class="mobilizacao__fonte">Publicação de mobilização recente (texto transcrito). “HOJE” refere-se à data da publicação; confirme a pauta e a tramitação atualizada nas páginas oficiais da Câmara antes de participar.</p>
        <div class="mobilizacao__acoes">
          <a class="btn btn--primario" href="https://www.instagram.com/reel/Dg-w643RK9a/?avpt=MWN6ZGx0dWVtaHoxeQ==" target="_blank" rel="noopener noreferrer" data-magnet>Abrir publicação no Instagram <span class="icone-px icone-px--externo" aria-hidden="true"></span><span class="sr-only"> (abre em nova aba)</span></a>
          <a class="btn btn--contorno" href="https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2487262" target="_blank" rel="noopener noreferrer" data-magnet>Ver pauta e tramitação oficial <span class="icone-px icone-px--externo" aria-hidden="true"></span><span class="sr-only"> (abre em nova aba)</span></a>
        </div>
        <p class="mobilizacao__outros"><strong>Outras formas de participar:</strong> acompanhe a tramitação na Câmara, envie ideias e opine no Portal e-Cidadania (Senado) e leia o texto e os pareceres — os canais oficiais estão logo abaixo.</p>
      </div>`
      },
      {
        titulo: 'Como participar pelos canais oficiais',
        kicker: 'Sua vez',
        itens: [
          { titulo: 'Acompanhe a tramitação', texto: 'Veja a página oficial do PL 2338/2023 na Câmara dos Deputados.', url: 'https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2487262' },
          { titulo: 'Participe das consultas públicas', texto: 'No Portal e-Cidadania, do Senado, você envia ideias e opina em consultas.', url: 'https://www12.senado.leg.br/ecidadania' },
          { titulo: 'Leia o texto e os pareceres', texto: 'No Senado, confira o projeto aprovado, os documentos e as emendas.', url: 'https://www25.senado.leg.br/web/atividade/materias/-/materia/157233' }
        ]
      },
      {
        titulo: 'Glossário rápido',
        kicker: 'Para não travar na leitura',
        itens: [
          { titulo: 'Projeto de lei (PL)', texto: 'É uma proposta de lei. Ela só passa a valer depois de ser aprovada pela Câmara, pelo Senado e sancionada pelo Presidente da República.' },
          { titulo: 'Relator', texto: 'É o parlamentar escolhido para estudar a proposta e escrever um parecer. Na Câmara, o relator pode sugerir mudanças no texto antes da votação.' },
          { titulo: 'Comissão', texto: 'É um grupo de parlamentares que analisa um assunto antes do plenário. A Comissão Especial de IA é onde o PL 2338/2023 está sendo examinado na Câmara.' },
          { titulo: 'Sanção', texto: 'É o ato do Presidente da República que aprova o projeto aprovado pelo Congresso e o transforma em lei. O Presidente também pode vetar partes do texto.' }
        ]
      }
    ],
    nota: 'Conteúdo educativo: não substitui orientação jurídica. Informações do guia cidadão “Leis de IA no Brasil, sem juridiquês” (Oficina IA), atualizado em 15/12/2026, e das páginas oficiais da Câmara dos Deputados e do Senado Federal.'
  },
  {
    slug: 'capes-494',
    navKey: 'leis',
    kicker: 'Documento normativo · Portaria CAPES nº 494/2026',
    titulo: 'Portaria CAPES nº 494/2026',
    subtitulo: 'Diretrizes para uso de inteligência artificial na pós-graduação stricto sensu, nas pesquisas e nos projetos fomentados pela CAPES.',
    metas: ['Publicada em 14/12/2026', 'CAPES/MEC', 'Pós-graduação e pesquisa'],
    fonteTexto: 'A portaria foi lançada em 10/12/2026 durante o seminário “O Uso Institucional da Inteligência Artificial” e publicada em 14/12/2026. O texto integral está no PDF oficial do Diário Oficial da União indicado abaixo e na notícia oficial da CAPES.',
    links: [
      { rotulo: 'Notícia oficial da CAPES', url: 'https://www.gov.br/capes/pt-br/assuntos/noticias/capes-publica-portaria-com-diretrizes-para-o-uso-da-inteligencia-artificial-na-pos-graduacao-e-em-pesquisas' },
      { rotulo: 'PDF oficial da Portaria (DOU)', url: 'https://www.gov.br/capes/pt-br/centrais-de-conteudo/documentos/portaria-ia-capes.pdf/@@display-file/file' }
    ],
    textoNota: 'Transcrição integral da Portaria CAPES nº 494, de 10 de dezembro de 2026, publicada no Diário Oficial da União nº 234, de 14/12/2026 (Seção 1), a partir do PDF oficial da CAPES. O texto foi conferido palavra por palavra contra o PDF; consulte o arquivo oficial para autenticidade e eventuais retificações.',
    cards: [
      { titulo: 'O que estabelece', texto: 'Diretrizes para o uso de IA na produção científica, na formação de mestres e doutores, nos processos de avaliação acadêmica e nos projetos fomentados pela CAPES, sinalizando o que é permitido, recomendado ou vedado.' },
      { titulo: 'Princípios', texto: 'Uso responsável da tecnologia sem comprometer a autonomia intelectual, a integridade científica e a responsabilidade humana, com preservação da soberania cognitiva.' },
      { titulo: 'A quem se aplica', texto: 'À pós-graduação stricto sensu, às pesquisas e aos projetos fomentados pela CAPES, alcançando tanto processos finalísticos de formação quanto processos internos de fomento e avaliação.' }
    ],
    secoes: [
      {
        titulo: 'Como a norma foi construída',
        kicker: 'Construção coletiva',
        itens: [
          { titulo: 'Grupo de Trabalho de IA da CAPES', texto: 'Reuniu servidores, diretorias da agência, representantes da Advocacia-Geral da União (AGU), acadêmicos e especialistas, ao longo de cerca de um ano.' },
          { titulo: 'Diálogo com MEC e CNE', texto: 'A norma nasce em sintonia com as orientações do Ministério da Educação e do Conselho Nacional de Educação, ouvindo a comunidade e especialistas.' },
          { titulo: 'Seminário de lançamento', texto: 'O lançamento ocorreu em 10/12/2026 no seminário “O Uso Institucional da Inteligência Artificial – Pesquisas, Avaliações e Projetos Fomentados pela CAPES”, na sede da CAPES.' }
        ]
      }
    ],
    nota: 'Resumo fiel à notícia oficial da CAPES e referências do PDF da portaria. Consulte o PDF oficial para o texto integral, artigos e eventuais atualizações.'
  },
  {
    slug: 'cnpq-3004',
    navKey: 'leis',
    kicker: 'Documento normativo · Portaria CNPq nº 3.004/2026',
    titulo: 'Portaria CNPq nº 3.004/2026',
    subtitulo: 'Regras para uso de modelos de inteligência artificial generativa (IAG) e preditiva (IAP) na pesquisa apoiada pelo CNPq.',
    metas: ['Publicada em 16/11/2026', 'CNPq/MCTI', 'Pesquisa e supervisão humana'],
    fonteTexto: 'A portaria foi publicada no Diário Oficial da União em 16/11/2026. O inteiro teor pode ser consultado no DOU pelo número do ato e no portal do CNPq.',
    links: [
      { rotulo: 'Portaria CNPq nº 3.004/2026 no DOU', url: 'https://www.in.gov.br/web/dou/-/portaria-cnpq-n-3.004-de-16-de-novembro-de-2026' },
      { rotulo: 'PDF da Portaria (edição do DOU nº 217-A, 18/11/2026 — cópia institucional BVS SES-SP)', url: 'https://ses.sp.bvs.br/wp-content/uploads/2026/11/U_PT-MCTI-CNPq-3004_161126.pdf' },
      { rotulo: 'Portal do CNPq', url: 'https://www.gov.br/cnpq/pt-br' }
    ],
    textoNota: 'Transcrição integral da Portaria CNPq nº 3.004, de 16 de novembro de 2026, publicada no Diário Oficial da União nº 217-A, de 18/11/2026 (Seção 1, Edição Extra, p. 1), a partir do PDF da edição do DOU. O texto foi conferido palavra por palavra contra o PDF; consulte o DOU para autenticidade e eventuais retificações.',
    cards: [
      { titulo: 'O que institui', texto: 'Regras para o uso de modelos de inteligência artificial generativa (IAG) e preditiva (IAP) na pesquisa apoiada pelo CNPq.' },
      { titulo: 'Responsabilidade', texto: 'Pesquisadores são integralmente responsáveis pelo conteúdo produzido com auxílio de IAG, com supervisão humana.' },
      { titulo: 'Proteção e integridade', texto: 'O uso deve observar a proteção de dados e a integridade da pesquisa, sem transferir ao modelo a responsabilidade humana pela produção científica.' }
    ],
    secoes: [],
    nota: 'Resumo baseado na ementa divulgada e no texto de referência da página original. Confirme o inteiro teor, artigos e vigência no Diário Oficial da União.'
  },
  {
    slug: 'mec-ia',
    navKey: 'leis',
    kicker: 'Documento normativo · MEC / CNE',
    titulo: 'Diretrizes para uso de IA na educação brasileira',
    subtitulo: 'Parecer do Conselho Nacional de Educação homologado pelo MEC em 10/11/2026 cria marco nacional para todos os níveis, etapas e modalidades de ensino.',
    metas: ['Homologado em 10/11/2026', 'MEC / CNE', 'Educação básica e superior'],
    fonteTexto: 'O parecer foi elaborado por uma Comissão Bicameral do CNE, com conselheiros da Câmara de Educação Superior (CES) e da Câmara de Educação Básica (CEB), e homologado pelo Ministério da Educação em 10/11/2026. A notícia oficial do MEC resume as diretrizes.',
    links: [
      { rotulo: 'Notícia oficial do MEC', url: 'https://www.gov.br/mec/pt-br/assuntos/noticias/2026/novembro/mec-estabelece-diretrizes-para-uso-responsavel-da-ia-na-educacao' },
      { rotulo: 'PDF oficial do Parecer CNE/CP nº 15/2026 (MEC)', url: 'https://www.gov.br/mec/pt-br/cne/2026/setembro-2026/pcp015_26.pdf' }
    ],
    textoNota: 'Transcrição integral do Parecer CNE/CP nº 15/2026, aprovado em 1º/9/2026 e homologado pelo MEC (Despacho do Ministro publicado no D.O.U. de 11/11/2026, Seção 1, p. 141), a partir do PDF oficial do MEC. Inclui relatório, voto, anexos e referências, conferidos palavra por palavra contra o PDF oficial.',
    cards: [
      { titulo: 'Regência humana', texto: 'A IA deve ampliar as capacidades humanas e educacionais sem substituir a responsabilidade, a mediação pedagógica e a autoridade dos profissionais. Decisões de avaliação, certificação, progressão, permanência, seleção, benefícios ou sanções permanecem sob responsabilidade humana.' },
      { titulo: 'Proteção e equidade', texto: 'Proteção de crianças e estudantes, privacidade de dados, combate a práticas discriminatórias e cuidado com a equidade.' },
      { titulo: 'Formação docente', texto: 'Letramento digital docente previsto nos cursos de licenciatura e formação de professores para o uso crítico e responsável da IA.' },
      { titulo: 'Classificação de riscos', texto: 'O documento estabelece quatro níveis de risco para aplicações de inteligência artificial na educação.' }
    ],
    secoes: [
      {
        titulo: 'Como o parecer foi elaborado',
        kicker: 'Participação',
        itens: [
          { titulo: 'Comissão Bicameral do CNE', texto: 'Reuniu conselheiros da Câmara de Educação Superior (CES) e da Câmara de Educação Básica (CEB), com relatoria e participação de conselheiros, entre eles Celso Niskier e Israel Batista.' },
          { titulo: 'Participação ampliada', texto: 'O processo teve reuniões técnicas, audiência pública, especialistas, instituições de ensino e pesquisa, entidades representativas e organizações da sociedade, além de referenciais nacionais e internacionais.' }
        ]
      }
    ],
    nota: 'Resumo fiel à notícia oficial do MEC (atualizada em 11/11/2026). Consulte o MEC e o CNE para o parecer integral, resolução e eventuais atualizações.'
  }
];
