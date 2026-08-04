import { useCallback, useEffect, useState } from 'react';
import { Capa } from './slides/Capa';
import { Concorrencia } from './slides/Concorrencia';
import { Equipa } from './slides/Equipa';
import { Mercado } from './slides/Mercado';
import { Monetizacao } from './slides/Monetizacao';
import { OJogo } from './slides/OJogo';
import { Pedido } from './slides/Pedido';
import { Problema } from './slides/Problema';
import { Roadmap } from './slides/Roadmap';
import { Visao } from './slides/Visao';
import { SLIDES, type SlideId } from './slides/tipos';
import { Abertura } from './roteiro/Abertura';
import { CapaMissao } from './roteiro/CapaMissao';
import { Inercia } from './roteiro/Inercia';
import { MapaEstelar } from './roteiro/MapaEstelar';
import { Movimentacao } from './roteiro/Movimentacao';
import { Orbita } from './roteiro/Orbita';
import { Recompensas } from './roteiro/Recompensas';
import { Regras } from './roteiro/Regras';
import { Scanner } from './roteiro/Scanner';
import { ROTEIRO, type RoteiroId } from './roteiro/tipos';
import { ListaScripts } from './prototipo/ListaScripts';
import { PROTOTIPO, type PrototipoId } from './prototipo/tipos';

type Modo = 'pitch' | 'roteiro' | 'prototipo';

function lerHash(): { modo: Modo; slide: SlideId; roteiro: RoteiroId; prototipo: PrototipoId } {
  const bruto = window.location.hash.replace(/^#\/?/, '');
  const [modoBruto = 'pitch', idBruto = ''] = bruto.split('/');
  if (modoBruto === 'roteiro') {
    const id = (ROTEIRO.some((s) => s.id === idBruto) ? idBruto : 'missao') as RoteiroId;
    return { modo: 'roteiro', slide: 'capa', roteiro: id, prototipo: 'lista' };
  }
  if (modoBruto === 'prototipo') {
    return { modo: 'prototipo', slide: 'capa', roteiro: 'missao', prototipo: 'lista' };
  }
  const id = (SLIDES.some((s) => s.id === idBruto) ? idBruto : 'capa') as SlideId;
  return { modo: 'pitch', slide: id, roteiro: 'missao', prototipo: 'lista' };
}

function escreverHash(modo: Modo, slide: SlideId, roteiro: RoteiroId) {
  const alvo =
    modo === 'roteiro'
      ? `#/roteiro/${roteiro}`
      : modo === 'prototipo'
        ? '#/prototipo'
        : slide === 'capa'
          ? '#/'
          : `#/pitch/${slide}`;
  if (window.location.hash !== alvo) {
    window.history.replaceState(null, '', alvo);
  }
}

export default function App() {
  const inicial = lerHash();
  const [modo, definirModo] = useState<Modo>(inicial.modo);
  const [slide, definirSlide] = useState<SlideId>(inicial.slide);
  const [roteiro, definirRoteiro] = useState<RoteiroId>(inicial.roteiro);
  const [prototipo, definirPrototipo] = useState<PrototipoId>(inicial.prototipo);

  const lista =
    modo === 'pitch' ? SLIDES : modo === 'roteiro' ? ROTEIRO : PROTOTIPO;
  const ativo =
    modo === 'pitch' ? slide : modo === 'roteiro' ? roteiro : prototipo;
  const indice = lista.findIndex((s) => s.id === ativo);

  const irPitch = useCallback((id: SlideId) => {
    definirModo('pitch');
    definirSlide(id);
  }, []);

  const irRoteiro = useCallback((id: RoteiroId) => {
    definirModo('roteiro');
    definirRoteiro(id);
  }, []);

  const irPrototipo = useCallback((id: PrototipoId = 'lista') => {
    definirModo('prototipo');
    definirPrototipo(id);
  }, []);

  const avancar = useCallback(() => {
    const proximo = lista[Math.min(indice + 1, lista.length - 1)];
    if (!proximo) return;
    if (modo === 'pitch') definirSlide(proximo.id as SlideId);
    else if (modo === 'roteiro') definirRoteiro(proximo.id as RoteiroId);
    else definirPrototipo(proximo.id as PrototipoId);
  }, [indice, lista, modo]);

  const voltar = useCallback(() => {
    const anterior = lista[Math.max(indice - 1, 0)];
    if (!anterior) return;
    if (modo === 'pitch') definirSlide(anterior.id as SlideId);
    else if (modo === 'roteiro') definirRoteiro(anterior.id as RoteiroId);
    else definirPrototipo(anterior.id as PrototipoId);
  }, [indice, lista, modo]);

  useEffect(() => {
    escreverHash(modo, slide, roteiro);
  }, [modo, slide, roteiro]);

  useEffect(() => {
    const aoHash = () => {
      const lido = lerHash();
      definirModo(lido.modo);
      definirSlide(lido.slide);
      definirRoteiro(lido.roteiro);
      definirPrototipo(lido.prototipo);
    };
    window.addEventListener('hashchange', aoHash);
    return () => window.removeEventListener('hashchange', aoHash);
  }, []);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        avancar();
      }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        voltar();
      }
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [avancar, voltar]);

  useEffect(() => {
    const el = document.querySelector<HTMLElement>('.slide');
    if (el) el.scrollTop = 0;
  }, [modo, slide, roteiro, prototipo]);

  return (
    <div className="aplicacao">
      <nav
        className="trilhos"
        aria-label={
          modo === 'pitch' ? 'Pitch' : modo === 'roteiro' ? 'Roteiro' : 'Protótipo'
        }
      >
        {lista.map((s) => (
          <button
            key={s.id}
            className={`trilho${s.id === ativo ? ' trilho--ativo' : ''}`}
            aria-current={s.id === ativo ? 'true' : undefined}
            aria-label={`Secção ${s.rotulo}`}
            onClick={() => {
              if (modo === 'pitch') irPitch(s.id as SlideId);
              else if (modo === 'roteiro') irRoteiro(s.id as RoteiroId);
              else irPrototipo(s.id as PrototipoId);
            }}
          />
        ))}
      </nav>

      {modo === 'pitch' && (
        <>
          {slide === 'capa' && (
            <Capa
              aoAvancar={avancar}
              aoRoteiro={() => irRoteiro('missao')}
              aoPrototipo={() => irPrototipo('lista')}
            />
          )}
          {slide === 'problema' && <Problema aoAvancar={avancar} aoVoltar={voltar} />}
          {slide === 'jogo' && <OJogo aoAvancar={avancar} aoVoltar={voltar} />}
          {slide === 'mercado' && <Mercado aoAvancar={avancar} aoVoltar={voltar} />}
          {slide === 'concorrencia' && (
            <Concorrencia aoAvancar={avancar} aoVoltar={voltar} />
          )}
          {slide === 'monetizacao' && (
            <Monetizacao aoAvancar={avancar} aoVoltar={voltar} />
          )}
          {slide === 'roadmap' && <Roadmap aoAvancar={avancar} aoVoltar={voltar} />}
          {slide === 'equipa' && <Equipa aoAvancar={avancar} aoVoltar={voltar} />}
          {slide === 'pedido' && <Pedido aoAvancar={avancar} aoVoltar={voltar} />}
          {slide === 'visao' && (
            <Visao aoAvancar={() => irPitch('capa')} aoVoltar={voltar} />
          )}
        </>
      )}

      {modo === 'roteiro' && (
        <>
          {roteiro === 'missao' && (
            <CapaMissao aoAvancar={avancar} aoPitch={() => irPitch('capa')} />
          )}
          {roteiro === 'abertura' && (
            <Abertura aoAvancar={avancar} aoVoltar={voltar} />
          )}
          {roteiro === 'movimentacao' && (
            <Movimentacao aoAvancar={avancar} aoVoltar={voltar} />
          )}
          {roteiro === 'inercia' && (
            <Inercia aoAvancar={avancar} aoVoltar={voltar} />
          )}
          {roteiro === 'scanner' && (
            <Scanner aoAvancar={avancar} aoVoltar={voltar} />
          )}
          {roteiro === 'orbita' && <Orbita aoAvancar={avancar} aoVoltar={voltar} />}
          {roteiro === 'mapa' && <MapaEstelar aoAvancar={avancar} aoVoltar={voltar} />}
          {roteiro === 'recompensas' && (
            <Recompensas aoAvancar={avancar} aoVoltar={voltar} />
          )}
          {roteiro === 'regras' && (
            <Regras aoAvancar={() => irRoteiro('missao')} aoVoltar={voltar} />
          )}
        </>
      )}

      {modo === 'prototipo' && prototipo === 'lista' && (
        <ListaScripts
          aoPitch={() => irPitch('capa')}
          aoRoteiro={() => irRoteiro('missao')}
        />
      )}
    </div>
  );
}
