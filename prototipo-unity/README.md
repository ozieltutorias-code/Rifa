# Entregável 3/3 — Protótipo Unity (C#)

Sistema de física da nave + escaneamento + gerenciamento.

## Requisitos

- Unity **6** (API com `Rigidbody.linearVelocity` / `linearDamping`)
- Pacote **Unity UI** (para `Image` / `Text` do scanner)

## Scripts

| # | Ficheiro | Anexar em | Estado |
|---|---|---|---|
| 1 | `NaveController.cs` | Objeto **Nave** + Rigidbody | ✅ |
| 2 | `SistemaDeEscaneamento.cs` | **Main Camera** | ✅ |
| — | `ObjetoEscaneavel.cs` | Estação / Satélite / Detrito | ✅ stub (substituir se vier script completo) |
| — | `GameManager.cs` | GameObject **GameManager** | ✅ stub |
| — | `EnciclopediaManager.cs` | GameObject **EnciclopediaManager** | ✅ stub |
| 3–5 | *(a receber)* | — | ⏳ |

Pasta: `prototipo-unity/Assets/Scripts/`

## Setup — Scanner (Script 2)

1. Na **Main Camera**, anexa `SistemaDeEscaneamento`.
2. Cria layer **Escaneavel** e define `camadaEscaneavel`.
3. Nos objetos (Estação, Satélite, Detrito): Collider + `ObjetoEscaneavel` nessa layer.
4. Liga UI: barra Image (Filled), painel, textos, mira.
5. Na cena: GameObjects com `GameManager` e `EnciclopediaManager`.
6. Play — aponta ao centro, segura **E** ~2s.

## Controlos

| Input | Sistema | Ação |
|---|---|---|
| W / S | Nave | Acelerar / ré |
| A / D + rato | Nave | Rotação |
| Espaço | Nave | Freio |
| E (segurar) | Scanner | Escanear objeto na mira |
