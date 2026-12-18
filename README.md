# saviodebug.github.io

Código do meu portfólio, publicado em <https://saviodebug.github.io/> pelo GitHub Pages.

Sou Savio Busana Beckhauser Junior, estudante de Ciência da Computação na UNIVALI e estagiário de TI na Elastri Engenharia. O site reúne meus projetos, a arquitetura do ecossistema que mantenho, as tecnologias que uso e meus contatos, em português e em inglês.

## Projetos

<!-- projetos:inicio -->

_Seção gerada a partir de `src/data/projects.mjs` do [portfólio](https://github.com/saviodebug/saviodebug.github.io). Não edite à mão._

### ConfereAí

Extensão de navegador e site educativo sobre verificação de notícias, feitos em dupla com Carolina Jardim Ribeiro.

| | Projeto | O que é | Áreas |
| :---: | :--- | :--- | :--- |
| <img src="assets/images/projects/confereai-logo.webp" width="40" height="40" alt="" /> | **[ConfereAí](https://github.com/saviodebug/ConfereAi)**<br><sub>[site do projeto](https://confereai-site.vercel.app/) · parte do código é aberta</sub> | Extensão de navegador (Manifest V3) que aponta sinais de risco em notícias, com OCR local, API em Node.js/Express e site educativo. Com Carolina Jardim Ribeiro. | Web, Backend e APIs, IA, Bancos de dados, Software |

### Ecossistema YOSHI

Um conjunto de serviços que mantenho para uma comunidade e um produto no Discord: o bot de atendimento, os serviços web de apoio, o painel de operação e a infraestrutura em que tudo roda, com monitoramento e troca automática de servidor. Cada parte abaixo é um pedaço do mesmo sistema.

| | Projeto | O que é | Áreas |
| :---: | :--- | :--- | :--- |
| <img src="assets/images/projects/yoshi-community.webp" width="40" height="40" alt="" /> | **[YoshiBot](https://github.com/saviodebug/YoshiBot)**<br><sub>parte do código é aberta</sub> | Bot de Discord em Python: atendimento de tickets com IA, assistente da equipe, moderação, logs e troca automática de servidor. v1 aberta; versão atual privada. | Bots e automação, IA, Backend e APIs, Bancos de dados |
| <img src="assets/images/projects/tickets.svg" width="40" height="40" alt="" /> | **Yoshi Tickets**<br><sub>código-fonte privado</sub> | Funções serverless em Node.js: transcripts de tickets por link secreto e verificação de membros com OAuth 2.0 do Discord, guardando só o HMAC do IP. | Web, Backend e APIs, Bancos de dados |
| <img src="assets/images/projects/homelab.svg" width="40" height="40" alt="" /> | **Painel do homelab**<br><sub>código-fonte privado</sub> | Painel web para acompanhar e operar o servidor de casa sem expô-lo: lê o estado num PostgreSQL com contas de permissão mínima. | Web, Backend e APIs, Infraestrutura e DevOps, Bancos de dados |
| <img src="assets/images/projects/watchdog.svg" width="40" height="40" alt="" /> | **Monitoramento, failover e backups**<br><sub>[yoshi-watchdog no GitHub](https://github.com/saviodebug/yoshi-watchdog) · parte do código é aberta</sub> | Vigia externo no GitHub Actions, troca automática de servidor com lease e fencing token (biblioteca lease-fencing), recuperação após queda e backups verificados. | Infraestrutura e DevOps, Bots e automação, Bancos de dados |
| <img src="assets/images/projects/infra.svg" width="40" height="40" alt="" /> | **Infraestrutura com Proxmox e Docker**<br><sub>código-fonte privado</sub> | Proxmox VE com containers LXC por serviço, Docker Compose com imagens fixadas, segredos fora do Git e nenhuma porta aberta para a internet. | Infraestrutura e DevOps |

Também no ecossistema: **[YOSHI Control Studio](https://github.com/saviodebug/Macro-Yoshi)**, aplicação comercial para Windows com macros, perfis e editor Lua. Código fechado; o repositório tem a documentação e as versões oficiais.

Prints, arquitetura e detalhes de cada projeto: <https://saviodebug.github.io/#projetos>.

<!-- projetos:fim -->

## Como o site é feito

Páginas estáticas, sem framework no navegador. Um script Node gera o HTML das duas línguas a partir de uma fonte única de dados; o JavaScript só acrescenta interação, e a página funciona sem ele.

```
src/
  data/          projects.mjs (projetos PT/EN), profile.mjs (contatos, experiência, stack),
                 architecture.mjs (diagrama do ecossistema)
  i18n/          pt.json e en.json: textos da interface, com as mesmas chaves
  templates/     page.mjs (HTML da página, 404 e redirecionamentos), util.mjs
  scripts/       main.js (interação), scene.js (cena 3D com Three.js)
  styles/        CSS em partes; o build junta e minifica
  images/        originais dos prints (PNG)
scripts/
  build.mjs      gera as páginas, o CSS, os bundles, sitemap.xml e robots.txt
  images.mjs     gera AVIF, WebP e JPEG dos prints em assets/img/
  readme.mjs     gera a seção de projetos deste README e do README do perfil
  serve.mjs      servidor local (só 127.0.0.1)
tests/           node:test: build em dia, i18n, links, dados sensíveis, acessibilidade básica
```

Arquivos gerados e versionados na raiz (o GitHub Pages publica a raiz da `main`): `index.html`, `en/index.html`, `404.html`, `project/`, `skills/`, `contact/` (redirecionamentos do site antigo), `sitemap.xml`, `robots.txt`, `assets/css/site.css`, `assets/js/main.js`, `assets/js/scene.js` e `assets/img/`. Não edite esses arquivos à mão: mude `src/` e rode o build. O CI falha se a saída versionada não bater com `src/`.

### Decisões

- **Sem framework.** Comparei HTML/CSS/JS puro, Astro, Next.js (export estático), React, Vue, Svelte, Tailwind e outros. Um protótipo em Astro gerou o mesmo HTML e nenhum JavaScript a mais, então não haveria ganho para o visitante; em troca viriam 263 pacotes instalados (contra 24 deste projeto), a exigência de Node 22.23.4 ou mais novo na versão atual do Astro e a troca da publicação para GitHub Actions. O que o Astro daria aqui (componentes, i18n, dados centralizados), o `scripts/build.mjs` resolve em um arquivo, com cinco dependências de desenvolvimento.
- **Uma fonte de dados.** PT e EN saem de `src/data` e `src/i18n`; os READMEs também. Um teste confere que toda chave existe nas duas línguas.
- **Cena 3D sempre ligada.** É a identidade do site. O Three.js (r187, pelo npm) fica em `assets/js/scene.js` e carrega logo depois da página pronta, em qualquer tela; o texto aparece antes do WebGL. A cena baixa a resolução sozinha quando o quadro fica caro e para quando a aba some. Sem WebGL fica a arte estática e o cubo de tecnologias em CSS.
- **Viagem.** Abertura com o nome primeiro, câmera que percorre uma estação por projeto, barra de leitura, cubo de tecnologias na seção Stack e rolagem infinita: no fim da página, rolar mais uma vez fecha a cortina e volta ao início.
- **Movimento reduzido.** Com `prefers-reduced-motion: reduce`, nada se move sozinho: sem abertura, sem cena 3D (fica a arte estática e o cubo CSS, que gira só pelas setas ou pelo cursor), sem rolagem infinita, sem fluxo animado no diagrama.
- **Prints reais.** Só telas de demonstrações com dados fictícios (versões públicas do painel e do yoshi-tickets, rodando localmente) e de páginas públicas. Recortes não mudam a aparência. Projetos sem print ficam sem imagem.
- **Privacidade.** Sem endereço IP, host, número de container, provedor interno, telefone ou painel privado. Um teste procura esses padrões nas páginas geradas.
- **CSP por `<meta>`.** Só scripts do próprio site e o script de tema, liberado por hash.

## Rodar localmente

Node 22 ou mais novo.

```bash
npm ci --ignore-scripts
npm run build        # gera o site a partir de src/
npm run serve        # http://127.0.0.1:4400/
npm test             # testes
npm run lint         # Biome (lint e formatação)
npm run validate:html
```

Outros comandos:

- `npm run images`: regera os prints otimizados depois de trocar um PNG em `src/images/` (as dimensões declaradas em `projects.mjs` são conferidas).
- `npm run readme`: atualiza a seção de projetos deste README. Com o repositório do perfil ao lado: `node scripts/readme.mjs --perfil ../saviodebug/README.md`.

## Publicação

Hoje o GitHub Pages publica a branch `main`, pasta `/` (build legado), com `.nojekyll`. Como a saída do build fica versionada, não é preciso mudar a configuração do Pages.

O workflow [`verificar.yml`](.github/workflows/verificar.yml) roda em push na `main`, em pull request e manualmente, só com permissão de leitura e actions fixadas por SHA: instala as dependências, confere que o build versionado está em dia, roda os testes, o lint, o `html-validate` e o gitleaks. Ele não publica nada.

## Licenças

- Código do site: MIT, ver [LICENSE](LICENSE).
- Three.js: MIT; o aviso de licença vai no fim de `assets/js/scene.js`.
- Fontes DM Mono e Instrument Sans: SIL Open Font License 1.1, ver `assets/fonts/*-OFL.txt`.
- Logos e prints pertencem aos respectivos projetos; a procedência está em [assets/images/projects/sources.json](assets/images/projects/sources.json).

## Contato

[LinkedIn](https://www.linkedin.com/in/saviojunior/) · [busanasavio@gmail.com](mailto:busanasavio@gmail.com)
