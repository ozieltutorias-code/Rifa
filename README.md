# Simulador do Sistema Solar

Simulador 3D do Sistema Solar com física de N-corpos real. As posições e velocidades de partida vêm do [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) da NASA (época 2025-01-01). Daí em diante, tudo é calculado pela lei da gravitação de Newton — nada das órbitas é animado à mão.

Podes experimentar cenários hipotéticos: remover o Sol, mudar a massa de um planeta, travar a Terra, ou mandar uma estrela atravessar o sistema.

## Como correr no PC

Precisas do [Node.js](https://nodejs.org/) 20 ou superior.

```bash
git clone https://github.com/ozieltutorias-code/Rifa.git
cd Rifa
git checkout cursor/simulador-sistema-solar-50be
npm install
npm run dev
```

Abre o endereço que o Vite mostrar (normalmente `http://localhost:5173`).

### Outros comandos

| Comando | O que faz |
|---|---|
| `npm run build` | Compila para produção em `dist/` |
| `npm run preview` | Serve a versão compilada |
| `npm run verificar` | Corre o motor de física sem interface e confirma valores astronómicos conhecidos |
| `npm run tipos` | Só a verificação de tipos TypeScript |

## O que podes fazer

- **Cenários prontos** — Sol desaparece, Sol com metade/dobro da massa, Júpiter removido, Terra a 70% ou 145% da velocidade, estrela intrusa.
- **Cutscenes** — cada cenário abre com uma câmara cinematográfica 3D. Com uma chave Gemini, o app pode pedir um clip ao **Google Veo**.
- **Visual realista** — texturas planetárias reais, atmosfera na Terra, bloom e tom cinematográfico.
- **Atraso da gravidade** — quando o Sol é removido, a Terra continua iluminada e em órbita durante ~8 min 20 s, porque a gravidade e a luz viajam à mesma velocidade.
- **Inspetor de corpos** — massa, velocidade, elementos orbitais, temperatura de equilíbrio; podes alterar massa, velocidade ou remover qualquer corpo.
- **Modelo térmico** — no cenário sem Sol, vê a temperatura à superfície da Terra a descer em tempo real.
- **Dois modos de escala** — tamanhos comprimidos (visíveis) ou fisicamente exatos.

## Google Veo (opcional)

1. Cria uma chave em [Google AI Studio](https://aistudio.google.com/apikey)
2. Em **Definições** do app, cola a chave e guarda
3. Ou cria um ficheiro `.env` com `VITE_GEMINI_API_KEY=...` (ver `.env.example`)

Sem chave, as cutscenes continuam a funcionar — só usam a câmara 3D da simulação.

## Como funciona

- Integrador simplético de Yoshida (4.ª ordem) sobre saltos de Verlet
- Física a correr num Web Worker, para a interface não engasgar
- Renderização com three.js e texturas procedimentais
- Interface em português, utilizável no telemóvel e no computador

## Estrutura

```
src/
  fisica/     motor de N-corpos, constantes, termodinâmica
  visual/     cena 3D e texturas
  cenarios/   definições dos cenários hipotéticos
  estado/     ligação ao worker e estado da interface
  ui/         painéis e controlos
ferramentas/
  verificar-fisica.ts   testes do motor sem browser
```
