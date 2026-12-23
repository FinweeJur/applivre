# Como colocar a página do AppLivre no ar

Guia em português simples. Sem terminal, sem código.

A landing agora é a **página inicial** do AppLivre. O catálogo fica na própria
página inicial; `/catalogo` leva direto para a seção de catálogo. O kit fica em
`/kit` e as receitas em `/usos`.

## Ver a página no seu computador

1. Abra a pasta `X:\DevCoder\applivre\landing`.
2. Clique duas vezes em **ver-local.bat**.
3. A página inicial abre no navegador em `http://localhost:8080`.

Para ver o catálogo, role até a seção **Catálogo** na página inicial ou vá em
`http://localhost:8080/catalogo`.

Para parar, feche a janela preta que abriu.

## Colocar na internet (publicar)

Você tem dois caminhos. O mais fácil é pedir para a IA publicar.

### Caminho 1 — pedir para a IA (mais fácil)

Escreva no chat:

> Pode publicar a home nova do AppLivre? Pode usar o endereço novo, sem mexer no site atual.

Eu só publico depois do seu "pode". Antes disso, preparo uma pasta limpa de
publicação (sem arquivos internos nem senhas) para enviar.

### Caminho 2 — fazer sozinho pelo painel (sem programar)

1. Entre em `dash.cloudflare.com` e faça login.
2. No menu, abra **Trabalhadores e Páginas (Workers & Pages)** e clique em **Criar** / **Create**.
3. Escolha **Pages** e depois a opção de **enviar arquivos** (Upload assets).
4. Dê um nome ao projeto (o site publicado usa `applivre-br`).
   O nome `applivre` só redireciona para o site novo.
5. Envie a **pasta de publicação limpa** (peça para a IA preparar).
   Não envie a pasta inteira do projeto: ela tem arquivos internos que não
   devem ir para a internet.
6. Espere aparecer a mensagem de sucesso e abra o endereço novo.
7. Teste no celular e no computador: página inicial, botões do menu, catálogo,
   páginas de Criação, IA livre, SoberanIA e Temas.

Se o painel pedir alguma opção que você não conhecer, pare e me pergunte.
Não é obrigatório saber o que cada botão faz.

## Depois de publicar, confira

- A página inicial abre com o cadeado (HTTPS) no endereço novo.
- O botão **Abrir catálogo** leva para a lista de 312 aplicativos.
- Os botões de Criação, IA livre e SoberanIA abrem as páginas certas.
- **Kit sugerido** e **Usos** abrem pelo catálogo.
- No celular, o texto fica legível e não aparece rolagem para o lado.
- O endereço antigo `applivre.pages.dev` redireciona para `applivre-br.pages.dev`.

## Palavras técnicas traduzidas

- **Deploy / publicar**: colocar a página na internet para qualquer pessoa abrir.
- **Domínio**: o endereço da página (ex.: `applivre-br.pages.dev`).
- **HTTPS / cadeado**: conexão segura; aparece um cadeado no navegador.
- **Hospedagem**: o serviço que mantém a página no ar; aqui usamos Cloudflare Pages.
- **Redirecionamento interno**: faz `/kit` e `/usos` abrirem dentro do catálogo.
- **Repositório**: pasta do projeto guardada no GitHub; não é necessário para publicar pelo painel.

## O que não fazer

- Não envie a página por cima do projeto `applivre-br` publicado.
- Não apague nem substitua a página inicial atual do AppLivre sem confirmar.
- Não envie `.env`, `.git` ou arquivos internos.
- Não publique sem confirmar com o dono do projeto.
