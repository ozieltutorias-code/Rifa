import { useEffect, useRef, useState } from 'react';
import { reproduzirCinematografia } from '../cinema/cinematografia';
import { obterCena } from '../cinema/registoCena';
import { cutsceneDoCenario, type Cutscene as Roteiro } from '../cinema/roteiro';
import {
  esperarVideo,
  lembrarVideo,
  pedirVideo,
  temChaveApi,
  videoEmCache,
} from '../cinema/veoCliente';
import { useLoja } from '../estado/loja';

type Modo = 'cinematografia' | 'video' | 'a-gerar';

/**
 * Overlay de cutscene.
 *
 * Ordem de preferência: vídeo gerado pelo Veo (se a chave existir e o clip
 * estiver pronto) → plano de câmara 3D na própria simulação. Sempre podes
 * saltar.
 */
export function CutsceneOverlay() {
  const ativa = useLoja((e) => e.cutsceneAtiva);
  const cenario = useLoja((e) => e.cenarioAtivo);
  const terminar = useLoja((e) => e.terminarCutscene);
  const preferirVeo = useLoja((e) => e.preferirVeo);

  const [roteiro, definirRoteiro] = useState<Roteiro | null>(null);
  const [legenda, definirLegenda] = useState<string | undefined>();
  const [modo, definirModo] = useState<Modo>('cinematografia');
  const [videoUrl, definirVideoUrl] = useState<string | null>(null);
  const [estadoVeo, definirEstadoVeo] = useState<string | null>(null);
  const cancelarRef = useRef<(() => void) | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!ativa) {
      cancelarRef.current?.();
      cancelarRef.current = null;
      definirRoteiro(null);
      definirVideoUrl(null);
      definirEstadoVeo(null);
      return;
    }

    const cut = cutsceneDoCenario(cenario);
    if (!cut) {
      terminar();
      return;
    }
    definirRoteiro(cut);

    let vivo = true;
    const arrancarCinema = () => {
      const cena = obterCena();
      if (!cena) {
        // A cena ainda pode estar a montar; tenta outra vez no próximo fotograma.
        requestAnimationFrame(() => {
          if (vivo) arrancarCinema();
        });
        return;
      }
      definirModo('cinematografia');
      cancelarRef.current?.();
      cancelarRef.current = reproduzirCinematografia(cena, cut, definirLegenda, () => {
        if (vivo) terminar();
      });
    };

    const tentarVideo = async () => {
      if (!preferirVeo || !temChaveApi()) {
        arrancarCinema();
        return;
      }

      const emCache = videoEmCache(cut.id);
      if (emCache) {
        try {
          definirModo('a-gerar');
          definirEstadoVeo('A recuperar o vídeo gerado…');
          const { blobUrl } = await esperarVideoDireto(emCache);
          if (!vivo) return;
          definirVideoUrl(blobUrl);
          definirModo('video');
          definirEstadoVeo(null);
          return;
        } catch {
          /* cai para geração / cinema */
        }
      }

      try {
        definirModo('a-gerar');
        definirEstadoVeo('A pedir ao Google Veo…');
        // Enquanto gera, a câmara 3D já entretém.
        arrancarCinema();
        const op = await pedirVideo(cut.promptVeo);
        definirEstadoVeo('O Veo está a gerar o clip…');
        const { url, blobUrl } = await esperarVideo(op, definirEstadoVeo);
        if (!vivo) return;
        lembrarVideo(cut.id, url);
        cancelarRef.current?.();
        cancelarRef.current = null;
        definirVideoUrl(blobUrl);
        definirModo('video');
        definirEstadoVeo(null);
      } catch (erro) {
        if (!vivo) return;
        definirEstadoVeo(erro instanceof Error ? erro.message : 'Falha na geração');
        // A cinematografia 3D já deve estar a correr em paralelo.
      }
    };

    void tentarVideo();
    return () => {
      vivo = false;
      cancelarRef.current?.();
      cancelarRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativa, cenario]);

  if (!ativa || !roteiro) return null;

  return (
    <div className="cutscene" role="dialog" aria-label={roteiro.titulo}>
      {modo === 'video' && videoUrl && (
        <video
          ref={videoRef}
          className="cutscene__video"
          src={videoUrl}
          autoPlay
          playsInline
          onEnded={terminar}
        />
      )}

      <div className="cutscene__vinheta" />

      <div className="cutscene__topo">
        <span className="cutscene__titulo">{roteiro.titulo}</span>
        {estadoVeo && <span className="cutscene__estado">{estadoVeo}</span>}
      </div>

      {legenda && modo === 'cinematografia' && (
        <p className="cutscene__legenda">{legenda}</p>
      )}

      <button className="botao cutscene__saltar" onClick={terminar}>
        Saltar
      </button>
    </div>
  );
}

/** Descarrega um URI Veo já conhecido sem voltar a pedir geração. */
async function esperarVideoDireto(uri: string): Promise<{ blobUrl: string }> {
  const { lerChaveApi } = await import('../cinema/veoCliente');
  const res = await fetch(uri, { headers: { 'x-goog-api-key': lerChaveApi() } });
  if (!res.ok) throw new Error('Vídeo em cache já não está disponível');
  const blob = await res.blob();
  return { blobUrl: URL.createObjectURL(blob) };
}
