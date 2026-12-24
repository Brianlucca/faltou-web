# Site do Faltou

Página estática (HTML, CSS e JS puros), sem dependências, sem CDN e sem rastreadores.

## Abrir

Dê dois cliques em `index.html`, ou sirva a pasta:

```
npx serve .
```

## Download (ligado)

Tudo se controla em `config.js`, junto com o número da versão mostrado na página (o mesmo do `app.json` do app). Lá também fica `FALTOU_NOVIDADES`, a lista do bloco "Novidades": troque a cada versão (lista vazia esconde o bloco).

- `FALTOU_APK = ''`: a página mostra "Download em breve para Android", sem link.
- Para religar: publique a release com o arquivo `faltou.apk` e coloque o endereço em `FALTOU_APK` (`https://github.com/Brianlucca/faltou/releases/latest/download/faltou.apk`). Botões e textos voltam sozinhos.

No `index.html`, `data-soon` marca o que aparece antes do download e `data-ready` o que aparece depois. Sem JavaScript a página fica sempre em "em breve".

## Arquivos

- `index.html`: conteúdo
- `styles.css`: tema claro e escuro (mesmas cores do app)
- `app.js`: demonstrações animadas
- `assets/`: logo e capturas do app (dados fictícios)
