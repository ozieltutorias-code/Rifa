# Entregável 3/3 — Protótipo Unity (C#)

Sistema de física da nave + escaneamento + gerenciamento.

## Requisitos

- Unity **6** (API com `Rigidbody.linearVelocity` / `linearDamping`)
- Pacote **Unity UI** (para `Image` / `Text`)

## Scripts (completos)

| # | Ficheiro | Anexar em | Estado |
|---|---|---|---|
| 1 | `NaveController.cs` | Objeto **Nave** + Rigidbody | ✅ |
| 2 | `SistemaDeEscaneamento.cs` | **Main Camera** | ✅ |
| 3 | `ObjetoEscaneavel.cs` | Estação / Satélite / Detrito / planetas | ✅ |
| 4 | `GameManager.cs` | GameObject vazio **GameManager** | ✅ |
| 5 | `EnciclopediaManager.cs` | **GameManager** ou objeto separado | ✅ |

Pasta: `prototipo-unity/Assets/Scripts/`

## Setup rápido

1. Cria **Nave** + Rigidbody → `NaveController`.
2. **Main Camera** → `SistemaDeEscaneamento` + UI (barra, painel, mira).
3. Layer **Escaneavel**; objetos com Collider + `ObjetoEscaneavel`.
4. GameObject **GameManager** → `GameManager` + `EnciclopediaManager` (ou objeto separado).
5. Play — W/S/A/D, Espaço, mira + **E** ~2s.

## Controlos

| Input | Sistema | Ação |
|---|---|---|
| W / S | Nave | Acelerar / ré |
| A / D + rato | Nave | Rotação |
| Espaço | Nave | Freio |
| E (segurar) | Scanner | Escanear objeto na mira |
