# AGENTS.md — site LOS3.COM

Instruções para agentes de código (Claude Code, ChatGPT/Codex e outros) e para quem for mexer neste repositório.

## O projeto

- Site institucional da agência LOS3.COM: **https://www.los3.com**
- HTML, CSS e JavaScript estáticos, sem build, sem framework e sem dependências.
- Publicado pelo **GitHub Pages a partir da branch `main`** (raiz do repositório). O arquivo `CNAME` contém `www.los3.com`.
- **Qualquer commit que entra na `main` vai para o ar em cerca de 1 minuto.**

## Regras de trabalho (obrigatórias)

1. **Nunca faça commit direto na `main`.** Comece sempre da `main` atualizada (`git pull`) e crie uma branch exclusiva com nome claro, por exemplo `feature/...`, `fix/...` ou `docs/...`.
2. Integre à `main` **somente por Pull Request e só com a aprovação explícita do responsável**. Abrir o PR não é autorização para fazer o merge.
3. Nada de force push, `git reset --hard` em branch compartilhada ou exclusão de branches e repositórios.
4. Mais de um agente (Claude e Codex) trabalha neste repositório, mas nunca ao mesmo tempo no mesmo projeto. Antes de começar, puxe a `main` para receber o que o outro fez.
5. Faça só a alteração pedida. Não redesenhe, não refatore e não altere textos, cores, tipografia, layout, cabeçalho, rodapé ou menu sem pedido explícito.
6. Não substitua nem exclua imagens existentes. Não use imagens geradas por IA, genéricas ou externas. Use apenas os arquivos enviados pelo cliente.
7. Preserve os arquivos originais recebidos do cliente (por exemplo, pastas TransferNow) e trabalhe sempre sobre cópias.
8. Teste localmente antes de abrir o PR (veja "Testes" abaixo).

## Estrutura

| Arquivo / pasta | Conteúdo |
|---|---|
| `index.html` | Home |
| `agencia.html` | Página Agência (Quem somos) |
| `portfolio.html` | Portfólio: 5 categorias, cada peça cadastrada no próprio HTML |
| `novidades.html` | Novidades |
| `clientes.html` | Logos de clientes (`assets/clientes/`) |
| `base.css`, `estilo.css` | Estilos |
| `interacoes.js`, `movimento.js` | Filtros, ampliação (lightbox) e animações |
| `cena/`, `animacao-home/` | Recursos visuais da identidade (cápsula 3D e paralaxe) |
| `assets/portfolio/` | Imagens do portfólio (WebP) |
| `sitemap.xml`, `robots.txt` | SEO |

## Como adicionar peças ao portfólio

Categorias existentes em `portfolio.html` (não crie categorias novas):
`impresso`, `campanha`, `design`, `embalagem`, `web`, cada uma em `<section data-category="...">`.

1. **Imagem:** formato WebP, em `assets/portfolio/`, com nome em minúsculas, sem acentos e com hífens, descrevendo a peça (por exemplo `folheto-marilua-textil.webp`). Converta JPG/PNG para WebP (qualidade de cerca de 85–90) mantendo a resolução.
2. **Tamanhos usados:** 1049×709 (impresso, web e a maioria dos folhetos) e 1049×652 (design/logotipos e embalagens). Mantenha o tamanho da imagem recebida e declare `width`/`height` reais.
3. **HTML:** acrescente um `<article>` ao final da galeria da categoria (antes de `</div></section>`), seguindo exatamente este padrão:

```html
<article>
  <a class="piece" data-open="SLUG" href="#SLUG" aria-haspopup="dialog">
    <div class="frame"><img loading="lazy" src="assets/portfolio/SLUG.webp" width="1049" height="652" alt=""></div>
    <div class="caption"><h3>TÍTULO</h3><span class="plus" aria-hidden="true"></span></div>
  </a>
  <template><img class="large" src="assets/portfolio/SLUG.webp" width="1049" height="652" alt="TÍTULO"><h2 id="titulo-aberto">TÍTULO</h2></template>
</article>
```

   - `SLUG` = nome do arquivo sem `.webp`; precisa ser único na página.
   - Cada peça tem uma única imagem. Peças do mesmo cliente ficam lado a lado na categoria.
   - Não invente nomes de clientes ou projetos: use o que aparece na peça ou o que o responsável confirmar.
4. **Contador:** a frase "Explore N projetos da LOS3.COM…" aparece **3 vezes** no `<head>` de `portfolio.html` (meta description, og:description e JSON-LD). Atualize as três com o novo total de `<article>`.

## Testes antes de abrir o PR

Servidor local na raiz do repositório:

```bash
python3 -m http.server 8765
```

Abra `http://127.0.0.1:8765/portfolio.html` e confira:
- quantidade de peças por categoria e total;
- nenhuma imagem quebrada e nenhum `data-open` duplicado;
- filtros, ampliação e Anterior/Próximo funcionando nas peças novas;
- visualização em desktop e celular (cerca de 375px);
- nenhum erro no console;
- as demais páginas (Home, Agência, Novidades, Clientes) sem recursos faltando.

## Publicação e rollback

- **Publicar** = fazer o merge do PR aprovado na `main`. O GitHub Pages republica sozinho; acompanhe com `gh api repos/eduardotecnologiawhebi/lostres-site/pages/builds/latest`.
- Depois de publicar, teste em https://www.los3.com.
- **Rollback:** use o botão **Revert** do PR no GitHub (gera um PR de reversão) ou `git revert` numa branch + PR. Não use force push.
- Não altere DNS, SSL, o arquivo `CNAME` ou as configurações do GitHub Pages sem autorização.

## Histórico de referência

- PR #1: incorporação de 85 imagens recuperadas ao portfólio.
- PR #2 (17/12/2026): 20 peças enviadas pelo cliente (Impresso +7, Design +4, Embalagem +9); total passou de 116 para 136 projetos. Produção anterior: `ac0fd66`; merge: `f728f5c`.
- Branches `backup/*`: estados anteriores da Home e da identidade visual. Não apague.
