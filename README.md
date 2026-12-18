# saviodebug.github.io

Código do meu portfólio pessoal, publicado em <https://saviodebug.github.io/> pelo GitHub Pages.

Sou Savio Busana Beckhauser Junior, estudante de Ciência da Computação na Univali e estagiário de TI na Elastri Engenharia. O site reúne meus projetos, as tecnologias que uso e meus contatos, em português e em inglês.

## Projetos apresentados

- [ConfereAí (extensão)](https://github.com/saviodebug/ConfereAi): extensão Manifest V3 com API em Node.js, OCR local e histórico no Supabase. Feita com Carolina Jardim Ribeiro.
- [ConfereAí (site)](https://confereai-site.vercel.app/): site educativo do projeto, também com Carolina Jardim Ribeiro.
- [YoshiBot](https://github.com/saviodebug/YoshiBot): bot para Discord em Python com tickets, moderação e avisos do YouTube.
- [YOSHI Control Studio](https://github.com/saviodebug/Macro-Yoshi): aplicação Windows de código fechado; o repositório tem a documentação e as versões oficiais.

## Como o site é feito

HTML, CSS e JavaScript sem framework e sem etapa de build para as páginas. Cada idioma é uma página única (`index.html` e `en/index.html`); as URLs antigas (`/project/`, `/skills/`, `/contact/`) redirecionam para as seções correspondentes.

- `assets/js/main.js`: tema claro/escuro, menu móvel, filtros de projetos e o terminal da página (comandos fixos; a entrada é tratada só como texto).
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

## Licenças

- Código do site: MIT, ver [LICENSE](LICENSE).
- Three.js: MIT, ver [assets/vendor/three/LICENSE](assets/vendor/three/LICENSE).
- Fontes: SIL Open Font License 1.1, ver os arquivos `*-OFL.txt` em [assets/fonts](assets/fonts).
- Logos e imagens dos projetos pertencem aos respectivos projetos; a procedência está em [assets/images/projects/sources.json](assets/images/projects/sources.json).

## Contato

[LinkedIn](https://www.linkedin.com/in/saviojunior/) · [busanasavio@gmail.com](mailto:busanasavio@gmail.com)
