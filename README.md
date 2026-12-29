# ezattas-website

Site da eZattas, em inglês. Uma página: um campo de pontos que muda de forma com a rolagem (ruído, olho, linha, palavra, cérebro, sistema de Lorenz e a marca). Estático, sem dependências nem etapa de build.

```
index.html                       as frases e o rodapé
rasant/privacidade/index.html    política de privacidade do app Rasant (endereço usado no Google Play, não mude)
assets/css/styles.css            estilos das duas páginas
assets/js/main.js                as formas, a rolagem e o desenho no canvas
assets/img/                      marca e imagem de compartilhamento
assets/fonts/                    Sora (licença OFL)
```

Para ver no computador: `python -m http.server 8080` e abra http://localhost:8080.

Com `prefers-reduced-motion`, as formas trocam sem animação. Sem JavaScript, aparecem só as frases e a marca.
