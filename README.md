# Burnoutinho

Jogo narrativo sobre escolhas, reflexão e equilíbrio. A versão web atual fica em `web-game/`, com mapa em canvas, cenários, minijogos e personalização do personagem. A versão web anterior permanece em `src/` e a versão Unity 2D em `UnityProject/`.

## Executar

```bash
npm install
npm start
```

## Gerar versão de produção

```bash
npm run build
```

Se o npm apresentar o erro `Cannot read properties of null (reading 'edgesOut')`, instale com `npm install --legacy-peer-deps`.

O endereço local aparece no terminal. Para executar a versão web anterior, use `npm run start:legacy`.

Para abrir e buildar a versão Unity, consulte [UnityProject/README.md](UnityProject/README.md).
