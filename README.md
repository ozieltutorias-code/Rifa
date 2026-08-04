# Astrojornada: Além das Estrelas

Jogo de edutainment / simulação espacial / aventura.

> Onde a ciência se torna a maior aventura do universo.

## Link definitivo (roteiro)

Abre no telemóvel ou PC:

**https://cdn.jsdelivr.net/gh/ozieltutorias-code/Rifa@cursor/astrojornada-game-50be/site/index.html#/roteiro/missao**

Capa / pitch: https://cdn.jsdelivr.net/gh/ozieltutorias-code/Rifa@cursor/astrojornada-game-50be/site/index.html

Texto em Markdown: [`docs/missao-0-roteiro.md`](docs/missao-0-roteiro.md)

## Correr no PC

```bash
git clone https://github.com/ozieltutorias-code/Rifa.git
cd Rifa
git checkout cursor/astrojornada-game-50be
npm install
npm run dev
```

Na capa: **Ver o pitch**, **Missão 0 · Roteiro**, **Protótipo Unity** ou **Baixar scripts**.  
Link direto local: http://localhost:5173/#/roteiro/missao

## Publicar no Firebase (Hosting)

Guia completo: [`docs/GUIA-FIREBASE.md`](docs/GUIA-FIREBASE.md)

```bash
# 1. No .firebaserc, põe o teu Project ID do Firebase
# 2. Login + deploy
npx firebase login
npm run deploy
```

O site fica em `https://SEU-PROJETO.web.app`.

## Entregáveis

1. **Pitch** — capa → visão (10 slides)
2. **Roteiro Missão 0** — *O Despertar do Comandante* — `docs/missao-0-roteiro.md`
3. **Protótipo Unity** — 5 scripts — `prototipo-unity/`

## Protótipo Unity

```
prototipo-unity/Assets/Scripts/
  NaveController.cs
  SistemaDeEscaneamento.cs
  ObjetoEscaneavel.cs
  GameManager.cs
  EnciclopediaManager.cs
```

Abre `prototipo-unity` na Unity 6 (ou copia `Assets/Scripts` para o teu projeto).
