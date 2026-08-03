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

## Script 3 — `ObjetoEscaneavel.cs`

**Onde anexar:** qualquer objeto escaneável (satélites, planetas, detritos) com Collider.

- Nome, id da enciclopédia, descrição, curiosidade
- Recompensa em Matéria Escura
- Visual: ciano (pendente) → verde (escaneado) + emissão

Ficheiro: [`../prototipo-unity/Assets/Scripts/ObjetoEscaneavel.cs`](../prototipo-unity/Assets/Scripts/ObjetoEscaneavel.cs)

## Script 4 — `GameManager.cs`

**Onde anexar:** GameObject vazio `GameManager` (DontDestroyOnLoad).

- Singleton + save/load (PlayerPrefs)
- Matéria Escura, objetos escaneados, créditos
- Dificuldade: Explorador (0) / Astrônomo (1)
- UI opcional dos contadores

Ficheiro: [`../prototipo-unity/Assets/Scripts/GameManager.cs`](../prototipo-unity/Assets/Scripts/GameManager.cs)

## Script 5 — `EnciclopediaManager.cs`

**Onde anexar:** no mesmo objeto `GameManager` ou num objeto separado.

- Lista de IDs desbloqueados
- Persistência via PlayerPrefs
- Progresso `%` sobre `totalEntradasPossiveis`

Ficheiro: [`../prototipo-unity/Assets/Scripts/EnciclopediaManager.cs`](../prototipo-unity/Assets/Scripts/EnciclopediaManager.cs)

## Estado

Os **5 scripts** do coração do protótipo estão no repositório.
