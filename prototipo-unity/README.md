# Entregável 3/3 — Protótipo Unity (C#)

Sistema de física da nave + escaneamento + gerenciamento.

## Requisitos

- Unity **6** (ou API com `Rigidbody.linearVelocity` / `linearDamping`)
- Cena com objeto **Nave** + `Rigidbody`

## Scripts

| # | Ficheiro | Anexar em | Estado |
|---|---|---|---|
| 1 | `NaveController.cs` | Objeto **Nave** (com Rigidbody) | ✅ |
| 2 | *(a receber)* | — | ⏳ |
| 3 | *(a receber)* | — | ⏳ |
| 4 | *(a receber)* | — | ⏳ |
| 5 | *(a receber)* | — | ⏳ |

Pasta: `prototipo-unity/Assets/Scripts/`

## Setup rápido — Script 1

1. Abre/cria o projeto Unity em `prototipo-unity/` (ou copia `Assets/Scripts` para o teu projeto).
2. Cria um GameObject **Nave** com `Rigidbody`.
3. Anexa `NaveController`.
4. (Opcional) Liga `particulasMotor` (ParticleSystem) e `somMotor` (AudioSource).
5. Play — **W/S** aceleram, **A/D** + rato rodam, **Espaço** trava.

## Controlos (NaveController)

| Input | Ação |
|---|---|
| W / S | Acelerar / ré |
| A / D | Guinar (yaw) |
| Rato | Pitch + roll |
| Espaço | Freio (lerp da velocidade → 0) |

## Notas de design (Missão 0)

- Sem gravidade (`useGravity = false`)
- Damping baixo → inércia no vácuo (Parte 2 do tutorial)
- Sem Game Over neste controlador — erros são tratados pela EVA noutros sistemas
