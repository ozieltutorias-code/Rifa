# Imagine Studio

Um estúdio web de geração de mídia no estilo Grok Imagine: você escreve um prompt, o app
gera um quadro e transforma esse quadro em um vídeo curto. A galeria guarda tudo, e cada
item pode ser reanimado, remixado ou baixado.

O ponto central é que **o fluxo inteiro funciona sem nenhuma chave de API**: sem
credenciais, o quadro é pintado por um gerador procedural e o movimento é renderizado
localmente com `ffmpeg`. Quando você configurar uma chave, o mesmo pipeline passa a usar
modelos de verdade (fal.ai, Replicate ou OpenAI) sem mudar nada no código.

## Como rodar

```bash
npm install
npm run dev     # http://localhost:3000
```

Requisitos: Node 20+ e `ffmpeg` no PATH (`apt install ffmpeg` / `brew install ffmpeg`).

Para produção:

```bash
npm run build && npm start
```

Os arquivos gerados ficam em `.data/` (banco JSON em `.data/db.json`, mídia em
`.data/media/`). Apague a pasta para zerar o estúdio.

## Como funciona

```
prompt ──> provider de imagem ──> quadro PNG ──> provider de vídeo ──> clipe MP4
             (fal / replicate /                    (fal / replicate /
              openai / local)                       openai / ffmpeg)
```

Cada geração vira um **job** persistido em disco e processado por uma fila em memória
(`IMAGINE_CONCURRENCY`, padrão 2). A interface faz polling em `/api/state` e mostra o
progresso em tempo real — inclusive o progresso quadro a quadro do `ffmpeg`.

Quando você clica em "Animar esta imagem", o job pula a etapa de geração e reaproveita o
quadro existente, então dá para testar vários movimentos de câmera sobre a mesma imagem.

## Providers

O provider ativo é o primeiro da lista que estiver configurado. Force um específico com
`IMAGINE_IMAGE_PROVIDER` / `IMAGINE_VIDEO_PROVIDER` (`auto` é o padrão).

| Provider    | Imagem                  | Vídeo                                     | Variável              |
| ----------- | ----------------------- | ----------------------------------------- | --------------------- |
| `fal`       | `fal-ai/flux/schnell`   | `fal-ai/kling-video/v1.6/.../image-to-video` | `FAL_KEY`             |
| `replicate` | `black-forest-labs/flux-schnell` | `wan-video/wan-2.2-i2v-fast`     | `REPLICATE_API_TOKEN` |
| `openai`    | `gpt-image-1`           | `sora-2`                                  | `OPENAI_API_KEY`      |
| `local`     | arte procedural         | —                                         | — (sempre disponível) |
| `ffmpeg`    | —                       | animação Ken Burns                        | — (precisa de ffmpeg) |

Os IDs de modelo são configuráveis: `FAL_IMAGE_MODEL`, `FAL_VIDEO_MODEL`,
`REPLICATE_IMAGE_MODEL`, `REPLICATE_VIDEO_MODEL`, `OPENAI_IMAGE_MODEL`,
`OPENAI_VIDEO_MODEL`. Veja `.env.example`.

Adicionar um provider novo é implementar `ImageProvider` ou `VideoProvider`
(`lib/providers/types.ts`) e registrá-lo em `lib/providers/index.ts`.

### O provider `local` não é um modelo

Ele desenha uma paisagem vetorial determinística a partir do hash do prompt — mesma
entrada, mesmo quadro. Serve para exercitar o pipeline inteiro offline e para desenvolver
a interface sem gastar créditos.

Não há compreensão de linguagem ali, só correspondência de palavras-chave, mas o
suficiente para a cena não contradizer o prompt:

- **Paleta** por período do dia ou ambiente: pôr do sol, amanhecer, noite/aurora, deserto,
  submerso, neon. Sem correspondência, a paleta é sorteada pela seed.
- **Horizonte** achatado quando o prompt fala de praia, mar ou lago; colinas caso contrário.
- **Silhueta** de uma figura em pé quando o prompt menciona uma pessoa, posicionada longe
  das bordas para a câmera não cortá-la ao aproximar.

Para inspecionar o resultado:

```bash
node --experimental-strip-types scripts/preview-local.ts /tmp/preview.png
```

## Movimentos de câmera (renderer ffmpeg)

`zoom-in`, `zoom-out`, `pan-left`, `pan-right`, `orbit`, `drift`, `pulse`.

O renderer faz supersampling antes do `zoompan` (que serrilha em escala 1x), aplica fade
de entrada e saída, adiciona grão leve e exporta H.264 com `+faststart`. Duração de 2 a
12 s e 12 a 30 fps.

## API

| Método   | Rota                | Descrição                                                    |
| -------- | ------------------- | ------------------------------------------------------------ |
| `POST`   | `/api/generate`     | Cria um job. Devolve `202` com o job enfileirado.              |
| `GET`    | `/api/state`        | Jobs, galeria e status dos providers (endpoint de polling).    |
| `GET`    | `/api/files/[name]` | Serve a mídia, com suporte a `Range` e `?download=1`.          |
| `DELETE` | `/api/assets/[id]`  | Remove o item e seus arquivos.                                 |

Exemplo:

```bash
curl -X POST localhost:3000/api/generate \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"cidade flutuante ao amanhecer","kind":"video","aspect":"16:9","motion":"orbit","durationSec":5,"fps":24}'
```

## Variáveis de ambiente

| Variável                  | Padrão   | Descrição                                     |
| ------------------------- | -------- | --------------------------------------------- |
| `IMAGINE_IMAGE_PROVIDER`  | `auto`   | `auto`, `fal`, `replicate`, `openai`, `local` |
| `IMAGINE_VIDEO_PROVIDER`  | `auto`   | `auto`, `fal`, `replicate`, `openai`, `ffmpeg`|
| `IMAGINE_CONCURRENCY`     | `2`      | Jobs processados em paralelo                   |
| `IMAGINE_DATA_DIR`        | `.data`  | Onde gravar banco e mídia                      |
| `FFMPEG_PATH`             | `ffmpeg` | Caminho do binário do ffmpeg                   |

## Limitações conhecidas

- A fila vive no processo: jobs em andamento durante um restart são marcados como falha.
- O armazenamento é um JSON em disco, adequado a uso local e a uma única instância.
- Modelos hospedados de vídeo aceitam durações fixas; o valor do slider é aproximado para
  a opção mais próxima que o provider suporta.
