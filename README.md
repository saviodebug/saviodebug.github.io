# saviodebug.github.io

Código do meu portfólio pessoal, publicado em <https://saviodebug.github.io/> pelo GitHub Pages.

Sou Savio Busana Beckhauser Junior, estudante de Ciência da Computação na Univali e estagiário de TI na Elastri Engenharia. O site reúne meus projetos, as tecnologias que uso e meus contatos, em português e em inglês.

## Projetos apresentados

Em destaque, nesta ordem:

- [ConfereAí](https://github.com/saviodebug/ConfereAi): extensão Manifest V3 com API em Node.js, OCR local e histórico no Supabase, e o [site educativo](https://confereai-site.vercel.app/). Feitos com Carolina Jardim Ribeiro.
- [YoshiBot](https://github.com/saviodebug/YoshiBot): bot para Discord em Python com tickets, moderação e avisos do YouTube.
- Painel do homelab (`yoshi-homelab-panel`): painel na Vercel que lê o estado do servidor Proxmox num PostgreSQL, sem expor o servidor.
- Tickets e verificação (`yoshi-tickets`): funções serverless para transcripts de tickets e verificação de membros por OAuth do Discord.
- [yoshi-watchdog](https://github.com/saviodebug/yoshi-watchdog): vigia externo no GitHub Actions.
- Infraestrutura do homelab: Proxmox, contingência com lease e fencing token, backups.

Os itens sem link têm código ainda privado. No site eles aparecem com o rótulo "Código em preparação para publicação" (elemento `.pending-link` com `data-repo`); quando o repositório ficar público, troque o rótulo por um link.

Na faixa "Também no GitHub" ficam o YOSHI Control Studio ([Macro-Yoshi](https://github.com/saviodebug/Macro-Yoshi), aplicação comercial de código fechado; o repositório tem a documentação e as versões) e o código deste site.

## Como o site é feito

HTML, CSS e JavaScript sem framework e sem etapa de build para as páginas. Cada idioma é uma página única (`index.html` e `en/index.html`); as URLs antigas (`/project/`, `/skills/`, `/contact/`) redirecionam para as seções correspondentes.

- `assets/js/main.js`: tema claro/escuro, menu móvel, filtros de projetos e o terminal da página (comandos fixos; a entrada é tratada só como texto).
- Movimento reduzido: com `prefers-reduced-motion: reduce`, a página não carrega a cena 3D, não roda a abertura do nome, desliga as animações contínuas e a volta automática ao início no fim da página.
- `assets/js/hero-scene.js`: cena 3D com Three.js. O navegador carrega a versão empacotada, `assets/js/hero-scene.bundle.js`. Sem WebGL, a página usa uma animação em CSS.
- `assets/vendor/three/`: cópia local do Three.js, usada para gerar o bundle.
- `assets/fonts/`: DM Mono e Instrument Sans hospedadas localmente.

## Rodar localmente

Os caminhos começam com `/`, então sirva a pasta pela raiz:

```bash
python -m http.server 8000
```

e abra <http://localhost:8000/>.

Para regerar o bundle depois de alterar `hero-scene.js`, foi usado o esbuild 0.27.0. Um comando equivalente (não executado nesta revisão):

```bash
npx esbuild@0.27.0 assets/js/hero-scene.js --bundle --format=esm --minify \
  --alias:three=./assets/vendor/three/three.module.js \
  --outfile=assets/js/hero-scene.bundle.js
```

Ao trocar o bundle, atualize o parâmetro `?v=` do import em `main.js` para não servir a versão em cache.

Em 12/2026 a lista de estações da cena (ids e ícones dos quatro primeiros projetos) foi alterada direto no bundle, com a mesma mudança em `hero-scene.js`, sem regerar o resto do arquivo.

## Verificação

O workflow [`verificar.yml`](.github/workflows/verificar.yml) roda em push na `main` e em pull request, só com permissão de leitura:

- `html-validate` (regras `standard`, configuração em `.htmlvalidate.json`);
- [`.github/scripts/verificar-links.mjs`](.github/scripts/verificar-links.mjs): confere arquivos e âncoras dos links internos, sem rede;
- `node --check` nos scripts;
- `gitleaks` no histórico, com versão e hash fixos.

Para rodar localmente: `npx html-validate@11.29.0 index.html 404.html ./*/index.html en/*/index.html` e `node .github/scripts/verificar-links.mjs .`.

## Licenças

- Código do site: MIT, ver [LICENSE](LICENSE).
- Three.js: MIT, ver [assets/vendor/three/LICENSE](assets/vendor/three/LICENSE).
- Fontes: SIL Open Font License 1.1, ver os arquivos `*-OFL.txt` em [assets/fonts](assets/fonts).
- Logos e imagens dos projetos pertencem aos respectivos projetos; a procedência está em [assets/images/projects/sources.json](assets/images/projects/sources.json).

## Contato

[LinkedIn](https://www.linkedin.com/in/saviojunior/) · [busanasavio@gmail.com](mailto:busanasavio@gmail.com)
