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

export default function App() {
  const [slide, definirSlide] = useState<SlideId>('capa');
  const indice = SLIDES.findIndex((s) => s.id === slide);

  const irPara = useCallback((id: SlideId) => definirSlide(id), []);
  const avancar = useCallback(() => {
    const proximo = SLIDES[Math.min(indice + 1, SLIDES.length - 1)];
    if (proximo) definirSlide(proximo.id);
  }, [indice]);
  const voltar = useCallback(() => {
    const anterior = SLIDES[Math.max(indice - 1, 0)];
    if (anterior) definirSlide(anterior.id);
  }, [indice]);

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
    const ativo = document.querySelector<HTMLElement>('.slide');
    if (ativo) ativo.scrollTop = 0;
  }, [slide]);

  return (
    <div className="aplicacao">
      <nav className="trilhos" aria-label="Slides">
        {SLIDES.map((s) => (
          <button
            key={s.id}
            className={`trilho${s.id === slide ? ' trilho--ativo' : ''}`}
            aria-current={s.id === slide ? 'true' : undefined}
            aria-label={`Slide ${s.rotulo}`}
            onClick={() => irPara(s.id)}
          />
        ))}
      </nav>

      {slide === 'capa' && <Capa aoAvancar={avancar} />}
      {slide === 'problema' && <Problema aoAvancar={avancar} aoVoltar={voltar} />}
      {slide === 'jogo' && <OJogo aoAvancar={avancar} aoVoltar={voltar} />}
      {slide === 'mercado' && <Mercado aoAvancar={avancar} aoVoltar={voltar} />}
      {slide === 'concorrencia' && <Concorrencia aoAvancar={avancar} aoVoltar={voltar} />}
      {slide === 'monetizacao' && <Monetizacao aoAvancar={avancar} aoVoltar={voltar} />}
      {slide === 'roadmap' && <Roadmap aoAvancar={avancar} aoVoltar={voltar} />}
      {slide === 'equipa' && <Equipa aoAvancar={avancar} aoVoltar={voltar} />}
      {slide === 'pedido' && <Pedido aoAvancar={avancar} aoVoltar={voltar} />}
      {slide === 'visao' && <Visao aoAvancar={() => irPara('capa')} aoVoltar={voltar} />}
    </div>
  );
}
