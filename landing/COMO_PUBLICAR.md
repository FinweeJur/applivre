# Como colocar a página do AppLivre no ar

Guia em português simples. Sem terminal, sem código.

## Ver a página no seu computador

1. Abra a pasta `X:\DevCoder\applivre\landing`.
2. Clique duas vezes em **ver-local.bat**.
3. A página abre no navegador em `http://localhost:8080`.

Se o navegador não abrir sozinho, digite esse endereço na barra de endereços.
Para parar, feche a janela preta que abriu.

## Colocar na internet (publicar)

Você tem dois caminhos. O mais fácil é pedir para a IA publicar.

### Caminho 1 — pedir para a IA (mais fácil)

Escreva no chat:

> Pode publicar a landing do AppLivre? Pode usar o endereço novo, sem mexer no site atual.

Eu só publico depois do seu "pode". Não mexo no `applivre.pages.dev` atual:
a landing nova entra em um endereço separado.

### Caminho 2 — fazer sozinho pelo painel (sem programar)

1. Entre em `dash.cloudflare.com` e faça login.
2. No menu, abra **Trabalhadores e Páginas (Workers & Pages)** e clique em **Criar** / **Create**.
3. Escolha **Pages** e depois a opção de **enviar arquivos** (Upload assets).
4. Dê um nome novo ao projeto, por exemplo: `applivre-apresentacao`.
   **Não use o nome `applivre`** — esse é o site atual e não deve ser trocado.
5. Selecione a pasta `X:\DevCoder\applivre\landing` no seu computador e envie.
   A pasta `assets` precisa ir junto.
6. Espere aparecer a mensagem de sucesso e abra o endereço novo.
7. Teste no celular e no computador: menu, botões e imagens.

Se o painel pedir alguma opção que você não conhecer, pare e me pergunte.
Não é obrigatório saber o que cada botão faz.

## Depois de publicar, confira

- A página abre com o cadeado (HTTPS) no endereço novo.
- Os botões "Explorar o catálogo", "Ver guia de criação" e "Abrir Soberania"
  levam para as páginas certas do AppLivre.
- No celular, o texto fica legível e não aparece rolagem para o lado.
- O site atual `applivre.pages.dev` continua igual.

## Palavras técnicas traduzidas

- **Deploy / publicar**: colocar a página na internet para qualquer pessoa abrir.
- **Domínio**: o endereço da página (ex.: `applivre.pages.dev`).
- **HTTPS / cadeado**: conexão segura; aparece um cadeado no navegador.
- **Hospedagem**: o serviço que mantém a página no ar; aqui usamos Cloudflare Pages (serviço gratuito de hospedagem).
- **Repositório**: pasta do projeto guardada no GitHub; não é necessário para publicar pelo painel.

## O que não fazer

- Não envie a landing por cima do projeto `applivre` que já existe.
- Não apague nem substitua a página inicial atual do AppLivre.
- Não publique sem confirmar com o dono do projeto.
