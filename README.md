# ezattas-website

Site institucional da eZattas, empresa de Inteligência Artificial que trabalha com Visão Computacional, Processamento de Linguagem Natural e Simulações Neurais.

É um site estático de uma página só, feito com HTML, CSS e JavaScript, sem dependências nem etapa de build.

## Estrutura

```
index.html             página única: hero, áreas, soluções, método, sobre, contato
assets/css/styles.css  estilos, com tema escuro e layout responsivo
assets/js/main.js      menu móvel, abas, animações, formulário e rede neural do hero
assets/img/            logo e favicon em SVG
```

## Rodar localmente

Abra o `index.html` no navegador, ou sirva a pasta:

```sh
python -m http.server 8080
# http://localhost:8080
```

## Publicar

Qualquer hospedagem estática serve: GitHub Pages, Netlify, Vercel, Cloudflare Pages, S3 ou nginx. Basta publicar a pasta inteira.

## O que ajustar antes de publicar

- **E-mail de contato**: `contato@ezattas.com.br` é um exemplo e aparece duas vezes no `index.html`, no link e no `action` do formulário.
- **Formulário**: como não há backend, o envio abre o aplicativo de e-mail do visitante com a mensagem pronta. Para receber os envios direto, troque o tratamento em `assets/js/main.js` por um serviço de formulários ou por um endpoint próprio.
- **Textos**: as soluções por setor são exemplos genéricos. Troque-as por casos reais quando houver.
- **Cores**: ficam nas variáveis do início de `styles.css` (`--amber`, `--teal`, `--violet`, entre outras).

## Acessibilidade

- Link para pular ao conteúdo e navegação por teclado.
- Abas no padrão WAI-ARIA: setas, Home e End.
- Foco sempre visível.
- Com `prefers-reduced-motion` ativo, as animações são desligadas.
- Sem JavaScript, o conteúdo continua legível.
