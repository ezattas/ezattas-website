# ezattas-website

Site da eZattas (em inglês): computer vision, language models e neural simulation. Estático, sem dependências nem etapa de build.

```
index.html                       página única
rasant/privacidade/index.html    política de privacidade do app Rasant (endereço usado no Google Play, não mude)
assets/css/styles.css            tema escuro; cores da marca nas variáveis do início
assets/js/main.js                menu, abas, formulário, cérebro e as três demonstrações
assets/img/                      logo, ícone e imagem de compartilhamento
assets/fonts/                    Sora (licença OFL)
```

Para ver no computador: `python -m http.server 8080` e abra http://localhost:8080.

- **Formulário:** sem servidor, abre o aplicativo de e-mail do visitante com a mensagem pronta.
- **Demonstrações:** visão e linguagem são ilustrativas; a regressão é calculada de verdade no navegador.
- **Acessibilidade:** navegação por teclado, abas WAI-ARIA e animações desligadas com `prefers-reduced-motion`.
