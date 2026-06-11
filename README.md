# PHAgro Notícias - Trabalho Final PWA

Aplicativo Web Responsivo mobile-first baseado no ProjetoTC da PHAgro Projetos Agroambientais.

A proposta foi reformulada para funcionar como um feed de notícias da comunidade. Funcionários da PHAgro publicam conteúdos informativos relacionados a georreferenciamento, estremação, levantamentos topográficos, usucapião, regularização de imóveis e temas agroambientais. A comunidade acessa o feed para se manter atualizada pelo celular.

## Telas obrigatórias

- `index.html`: Home / Feed de Notícias da comunidade.
- `cadastro.html`: Publicação de notícia com usuário, senha, biometria e upload de imagem de capa.
- `detalhes.html`: Detalhes / Interação simulando o clique em uma notícia do feed.
- `sobre.html`: Sobre, configurações e desenvolvedor.

## Campos da tela de cadastro

- Nome da notícia.
- Tipo de serviço relacionado à notícia.
- Público-alvo específico.
- Imagem de capa da notícia.
- Resumo da notícia.
- Conteúdo da notícia.

## Requisitos técnicos implementados

- HTML, CSS e JavaScript puro.
- Layout mobile-first centralizado no desktop.
- PWA instalável com `manifest.json`, ícones e `sw.js`.
- Modo claro/escuro com alteração de classes e persistência.
- Manipulação do DOM com `querySelector`.
- Captura de dados do formulário com `.value`, sem refresh.
- Upload de imagem com `FileReader`, exibindo a capa no feed e nos detalhes.
- Vibração ao publicar uma notícia.
- Sensor de movimento: chacoalhar atualiza o feed ou limpa o formulário.
- Biometria com WebAuthn quando disponível; fallback acadêmico quando o navegador não permitir.
- Persistência local com IndexedDB e cópia de nuvem simulada no `localStorage`.

## Credenciais de teste

- Usuário: `samuel`
- Senha: `phagro2026`

## Como executar no VS Code

1. Abra a pasta do projeto no VS Code.
2. Instale a extensão Live Server.
3. Clique com botão direito no `index.html` e escolha **Open with Live Server**.
4. Para o teste com QR Code, rode no terminal:

```bash
ngrok http 5500
```

5. Acesse o link HTTPS gerado pelo Ngrok no celular.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie todos os arquivos desta pasta.
3. Em **Settings > Pages**, selecione a branch principal e a pasta raiz.
4. Aguarde o GitHub gerar o link público HTTPS.

## Observação sobre nuvem

Como o trabalho foi solicitado com HTML, CSS e JavaScript puro, o projeto salva os dados no IndexedDB e mantém uma cópia de sincronização em `localStorage` chamada `phagro_cloud_noticias_backup`, representando uma nuvem simulada para apresentação acadêmica. Caso o professor exija uma nuvem real, a mesma função `syncCloudBackup()` pode ser conectada a Firebase, Supabase ou outro backend.


## Vibração ao publicar notícia

A vibração foi configurada no envio do formulário de publicação. Quando o funcionário publica uma nova notícia no feed, o arquivo `js/app.js` executa a função `vibrarNovaNoticia()`, que usa `navigator.vibrate([250, 100, 250])` quando o navegador suporta esse recurso.

Observação: a API de vibração funciona principalmente em celulares Android/Chrome. Em navegadores que não suportam vibração, como alguns casos no iPhone, o sistema continua publicando a notícia normalmente e exibe uma mensagem visual de sucesso.
