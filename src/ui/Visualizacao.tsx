import { useEffect, useRef, useState } from 'react';
import { registarCena } from '../cinema/registoCena';
import { fisica } from '../estado/ligacaoFisica';
import { useLoja } from '../estado/loja';
import { CenaSolar, type Rotulo } from '../visual/cena';
import { carregarTexturasReais } from '../visual/texturas';

/** Intervalo entre atualizações das etiquetas em HTML, em milissegundos. */
const INTERVALO_ROTULOS = 66;

/** Acompanha o mesmo ponto de rutura usado na folha de estilos. */
function useEcraEstreito(): boolean {
  const [estreito, definir] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 860px)').matches
  );
  useEffect(() => {
    const consulta = window.matchMedia('(max-width: 860px)');
    const aoMudar = (e: MediaQueryListEvent) => definir(e.matches);
    consulta.addEventListener('change', aoMudar);
    return () => consulta.removeEventListener('change', aoMudar);
  }, []);
  return estreito;
}

export function Visualizacao() {
  const tela = useRef<HTMLCanvasElement>(null);
  const cena = useRef<CenaSolar | null>(null);
  const [rotulos, definirRotulos] = useState<Rotulo[]>([]);

  const opcoesVisuais = useLoja((e) => e.opcoesVisuais);
  const seguido = useLoja((e) => e.seguido);
  const pedidoCamara = useLoja((e) => e.pedidoCamara);
  const cenarioAtivo = useLoja((e) => e.cenarioAtivo);
  const selecionado = useLoja((e) => e.selecionado);
  const selecionar = useLoja((e) => e.selecionar);
  const painel = useLoja((e) => e.painel);
  const estreito = useEcraEstreito();

  useEffect(() => {
    if (!tela.current) return;
    let vivo = true;
    let quadro = 0;
    let ultimoRotulo = 0;
    let instancia: CenaSolar | null = null;
    let largarDefs: (() => void) | null = null;
    let observador: ResizeObserver | null = null;

    void carregarTexturasReais().then(() => {
      if (!vivo || !tela.current) return;
      instancia = new CenaSolar(tela.current);
      cena.current = instancia;
      registarCena(instancia);
      instancia.definirOpcoes(useLoja.getState().opcoesVisuais);
      instancia.definirCorpos(fisica.definicoes);

      largarDefs = fisica.aoDefinicoes((defs) => instancia?.definirCorpos(defs));

      const laco = () => {
        if (!instancia) return;
        const instantaneo = fisica.ultimo;
        if (instantaneo) instancia.aplicarInstantaneo(instantaneo);
        const novos = instancia.desenhar();
        const agora = performance.now();
        if (agora - ultimoRotulo > INTERVALO_ROTULOS) {
          ultimoRotulo = agora;
          definirRotulos(novos);
        }
        quadro = requestAnimationFrame(laco);
      };
      quadro = requestAnimationFrame(laco);

      observador = new ResizeObserver(() => instancia?.redimensionar());
      observador.observe(tela.current);
    });

    return () => {
      vivo = false;
      cancelAnimationFrame(quadro);
      observador?.disconnect();
      largarDefs?.();
      registarCena(null);
      instancia?.destruir();
      cena.current = null;
    };
  }, []);

  useEffect(() => {
    cena.current?.definirOpcoes(opcoesVisuais);
  }, [opcoesVisuais]);

  useEffect(() => {
    cena.current?.seguir(seguido);
  }, [seguido]);

  useEffect(() => {
    cena.current?.definirDeslocamentoFocal(estreito && painel !== null ? 0.2 : 0);
  }, [estreito, painel]);

  useEffect(() => {
    cena.current?.limparTrilhas();
  }, [cenarioAtivo]);

  useEffect(() => {
    if (!pedidoCamara) return;
    cena.current?.enquadrar(pedidoCamara.distancia, pedidoCamara.alvo ?? undefined);
  }, [pedidoCamara]);

  // Distingue um clique de um arrasto da câmara comparando a distância percorrida.
  const inicioToque = useRef<{ x: number; y: number } | null>(null);

  return (
    <div className="visualizacao">
      <canvas
        ref={tela}
        onPointerDown={(e) => {
          inicioToque.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const inicio = inicioToque.current;
          inicioToque.current = null;
          if (!inicio) return;
          if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 6) return;
          const alvo = cena.current?.corpoEm(e.clientX, e.clientY) ?? null;
          if (alvo) selecionar(alvo);
        }}
      />

      <div className="camada-rotulos">
        {rotulos
          .filter((r) => r.visivel)
          .map((r) => (
            <button
              key={r.id}
              className={`rotulo${r.id === selecionado ? ' rotulo--ativo' : ''}${
                r.apagado ? ' rotulo--apagado' : ''
              }`}
              style={{ left: r.x, top: r.y, '--cor-corpo': r.cor } as React.CSSProperties}
              onClick={() => selecionar(r.id)}
            >
              <span className="rotulo__ponto" />
              <span className="rotulo__nome">{r.nome}</span>
            </button>
          ))}
      </div>
    </div>
  );
}
