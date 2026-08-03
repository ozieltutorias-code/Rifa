# Entregável 3/3 — Código do protótipo (Unity / C#)

Coração do protótipo jogável: física da nave, escaneamento e gerenciamento.

## Script 1 — `NaveController.cs`

**Onde anexar:** objeto `Nave` com `Rigidbody`.

Ficheiro: [`../prototipo-unity/Assets/Scripts/NaveController.cs`](../prototipo-unity/Assets/Scripts/NaveController.cs)

## Script 2 — `SistemaDeEscaneamento.cs`

**Onde anexar:** `Main Camera`.

- Raycast do centro do ecrã · layer escaneável
- Segurar **E** durante `tempoParaEscanear` (2s)
- Barra de progresso, painel de dados, áudio
- Ao completar: Matéria Escura + Enciclopédia + popup

Ficheiro: [`../prototipo-unity/Assets/Scripts/SistemaDeEscaneamento.cs`](../prototipo-unity/Assets/Scripts/SistemaDeEscaneamento.cs)

Dependências incluídas como stub (substituir pelos scripts oficiais quando chegarem):

- `ObjetoEscaneavel.cs`
- `GameManager.cs`
- `EnciclopediaManager.cs`

## Scripts 3–5

Aguardando (Raio Trator / gestores completos / missão).
