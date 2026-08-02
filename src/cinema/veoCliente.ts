/**
 * Cliente do Google Veo via Gemini API.
 *
 * A chave nunca vai para o nosso servidor — fica só no browser (localStorage)
 * ou numa variável de ambiente em build. Sem chave, o resto da app continua a
 * funcionar com as cutscenes 3D.
 *
 * Documentação: https://ai.google.dev/gemini-api/docs/veo
 */

const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const MODELO = 'veo-3.1-fast-generate-preview';
const CHAVE_STORAGE = 'sss.geminiApiKey';

export type EstadoGeracao =
  | { fase: 'idle' }
  | { fase: 'a-pedir' }
  | { fase: 'a-gerar'; operacao: string }
  | { fase: 'pronta'; url: string; blobUrl: string }
  | { fase: 'erro'; mensagem: string };

export function lerChaveApi(): string {
  try {
    return localStorage.getItem(CHAVE_STORAGE) ?? import.meta.env.VITE_GEMINI_API_KEY ?? '';
  } catch {
    return import.meta.env.VITE_GEMINI_API_KEY ?? '';
  }
}

export function guardarChaveApi(chave: string): void {
  localStorage.setItem(CHAVE_STORAGE, chave.trim());
}

export function temChaveApi(): boolean {
  return lerChaveApi().length > 10;
}

interface RespostaInicio {
  name?: string;
  error?: { message?: string };
}

interface RespostaOperacao {
  done?: boolean;
  error?: { message?: string };
  response?: {
    generateVideoResponse?: {
      generatedSamples?: Array<{ video?: { uri?: string } }>;
    };
  };
}

/** Arranca a geração e devolve o nome da operação longa. */
export async function pedirVideo(prompt: string): Promise<string> {
  const chave = lerChaveApi();
  if (!chave) throw new Error('Falta a chave da API Gemini.');

  const res = await fetch(`${BASE}/models/${MODELO}:predictLongRunning`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': chave,
    },
    body: JSON.stringify({
      instances: [{ prompt }],
      parameters: {
        aspectRatio: '16:9',
        sampleCount: 1,
      },
    }),
  });

  const dados = (await res.json()) as RespostaInicio;
  if (!res.ok || dados.error) {
    throw new Error(dados.error?.message ?? `Erro HTTP ${res.status}`);
  }
  if (!dados.name) throw new Error('A API não devolveu o nome da operação.');
  return dados.name;
}

/** Consulta o estado de uma operação. Quando termina, descarrega o MP4. */
export async function esperarVideo(
  operacao: string,
  aoProgresso?: (msg: string) => void
): Promise<{ url: string; blobUrl: string }> {
  const chave = lerChaveApi();
  const limite = Date.now() + 6 * 60 * 1000;

  while (Date.now() < limite) {
    aoProgresso?.('A gerar o vídeo com o Veo…');
    const res = await fetch(`${BASE}/${operacao}`, {
      headers: { 'x-goog-api-key': chave },
    });
    const dados = (await res.json()) as RespostaOperacao;
    if (dados.error) throw new Error(dados.error.message ?? 'Erro na operação');
    if (dados.done) {
      const uri = dados.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri;
      if (!uri) throw new Error('A geração terminou sem ficheiro de vídeo.');
      aoProgresso?.('A descarregar o vídeo…');
      const video = await fetch(uri, { headers: { 'x-goog-api-key': chave } });
      if (!video.ok) throw new Error(`Falha ao descarregar (${video.status})`);
      const blob = await video.blob();
      return { url: uri, blobUrl: URL.createObjectURL(blob) };
    }
    await new Promise((r) => setTimeout(r, 8000));
  }
  throw new Error('A geração demorou demasiado. Tenta outra vez.');
}

/** Cache local dos vídeos já gerados, indexada pelo id da cutscene. */
const CACHE_VIDEOS = 'sss.videosGerados';

export function videoEmCache(cutsceneId: string): string | null {
  try {
    const mapa = JSON.parse(localStorage.getItem(CACHE_VIDEOS) ?? '{}') as Record<string, string>;
    return mapa[cutsceneId] ?? null;
  } catch {
    return null;
  }
}

/**
 * Guarda só a URI remota (não o blob) — os blobs do browser não sobrevivem a
 * um refresh. Na próxima sessão, se a URI ainda for válida, volta a descarregar.
 */
export function lembrarVideo(cutsceneId: string, uri: string): void {
  try {
    const mapa = JSON.parse(localStorage.getItem(CACHE_VIDEOS) ?? '{}') as Record<string, string>;
    mapa[cutsceneId] = uri;
    localStorage.setItem(CACHE_VIDEOS, JSON.stringify(mapa));
  } catch {
    /* storage cheio ou indisponível — ignora */
  }
}
