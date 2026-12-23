# Site do Faltou

Página estática (HTML, CSS e JS puros), sem dependências, sem CDN e sem rastreadores.

## Abrir

Dê dois cliques em `index.html`, ou sirva a pasta:

```
npx serve .
```

## Link do APK

Fica só em `config.js`, junto com o número da versão mostrado na página (o mesmo do `app.json` do app). O arquivo precisa ser publicado na release com o nome `faltou.apk`; até lá o botão leva a uma página de erro.

## Arquivos

- `index.html`: conteúdo
- `styles.css`: tema claro e escuro (mesmas cores do app)
- `app.js`: demonstrações animadas
- `assets/`: logo e capturas do app (dados fictícios)
