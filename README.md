# ezattas-website

Site da eZattas, em inglês. Estático, sem dependências nem etapa de build.

```
index.html                       textos: abertura, notas, perguntas, sobre e rodapé
rasant/privacidade/index.html    política de privacidade do app Rasant (endereço usado no Google Play, não mude)
assets/css/styles.css            estilos das duas páginas
assets/js/main.js                nuvem de pontos em WebGL (abertura e perguntas) e as seis peças interativas
assets/js/formas.js              cálculo das formas da nuvem, em segundo plano
assets/img/                      marca e imagem de compartilhamento
assets/fonts/                    Sora (licença OFL)
```

Para ver no computador: `python -m http.server 8080` e abra http://localhost:8080.

As animações param fora da tela, com a aba oculta e com `prefers-reduced-motion`.
