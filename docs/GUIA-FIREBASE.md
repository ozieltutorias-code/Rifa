# Guia rápido — PC + Firebase

Pitch web (Vite/React) no teu PC e publicação no **Firebase Hosting**.

## 1. No PC (primeira vez)

```bash
git clone https://github.com/ozieltutorias-code/Rifa.git
cd Rifa
git checkout cursor/astrojornada-game-50be
npm install
```

## 2. Liga o Firebase

1. Abre [https://console.firebase.google.com](https://console.firebase.google.com) com a tua conta.
2. **Adicionar projeto** (ou usa um que já tenhas).
3. No projeto: **Build → Hosting → Começar**.
4. Copia o **Project ID** (ex.: `astrojornada-app`).

No ficheiro `.firebaserc` do repo, troca:

```json
{
  "projects": {
    "default": "astrojornada-app"
  }
}
```

(usa o teu ID real)

## 3. Login e deploy

```bash
npx firebase login
npm run build
npm run deploy
```

No fim aparece um URL tipo:

`https://SEU-PROJETO.web.app`

É esse link que partilhas / abres no telemóvel.

- Roteiro direto: `https://SEU-PROJETO.web.app/roteiro.html`
- Site (capa): `https://SEU-PROJETO.web.app/`
- Roteiro no app: `https://SEU-PROJETO.web.app/#/roteiro/missao`

## 4. Dia a dia (subir alterações)

```bash
git pull
# ... editas no Cursor / VS Code ...
npm run build
npm run deploy
```

Ou num só comando depois de editar:

```bash
npm run deploy
```

(`deploy` já faz `build` + `firebase deploy --only hosting`)

## 5. Correr local enquanto desenvolves

```bash
npm run dev
```

Abre `http://localhost:5173`.

## Unity (à parte)

Os scripts C# estão em `prototipo-unity/Assets/Scripts/` e no site em **Protótipo Unity** / ZIP.  
A Unity corre no PC; o Firebase Hosting serve o **pitch web**, não o editor Unity.

## Problemas comuns

| Problema | Solução |
|---|---|
| `Permission denied` no deploy | `npx firebase login` de novo; confirma que és dono do projeto |
| Site antigo depois do deploy | Hard refresh (Ctrl+Shift+R) ou janela anónima |
| Project ID errado | Edita `.firebaserc` e volta a `npm run deploy` |
| `firebase: command not found` | Usa sempre `npx firebase ...` ou `npm run deploy` |
