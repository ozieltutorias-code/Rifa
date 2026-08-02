import { useEffect } from 'react';
import { useLoja, type Painel } from './estado/loja';
import { BarraSuperior } from './ui/BarraSuperior';
import { Controlos } from './ui/Controlos';
import { Introducao } from './ui/Introducao';
import { PainelAparencia } from './ui/PainelAparencia';
import { PainelCenarios } from './ui/PainelCenarios';
import { PainelCorpos } from './ui/PainelCorpos';
import { PainelExplicacao } from './ui/PainelExplicacao';
import { Visualizacao } from './ui/Visualizacao';

const SEPARADORES: { id: Painel; nome: string; icone: string }[] = [
  { id: 'cenarios', nome: 'Cenários', icone: '✦' },
  { id: 'explicacao', nome: 'O que acontece', icone: '?' },
  { id: 'corpos', nome: 'Corpos', icone: '◯' },
  { id: 'aparencia', nome: 'Definições', icone: '⚙' },
];

export default function App() {
  const painel = useLoja((e) => e.painel);
  const abrirPainel = useLoja((e) => e.abrirPainel);
  const mostrarIntroducao = useLoja((e) => e.mostrarIntroducao);
  const alternarReproducao = useLoja((e) => e.alternarReproducao);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        alternarReproducao();
      }
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [alternarReproducao]);

  return (
    <div className="aplicacao">
      <Visualizacao />
      <BarraSuperior />

      <nav className="separadores">
        {SEPARADORES.map((s) => (
          <button
            key={s.id}
            className={`separador${painel === s.id ? ' separador--ativo' : ''}`}
            onClick={() => abrirPainel(s.id)}
          >
            <span className="separador__icone" aria-hidden="true">
              {s.icone}
            </span>
            <span className="separador__nome">{s.nome}</span>
          </button>
        ))}
      </nav>

      {painel && (
        <aside className="painel">
          <button className="painel__fechar" onClick={() => abrirPainel(null)} aria-label="Fechar">
            ×
          </button>
          {painel === 'cenarios' && <PainelCenarios />}
          {painel === 'explicacao' && <PainelExplicacao />}
          {painel === 'corpos' && <PainelCorpos />}
          {painel === 'aparencia' && <PainelAparencia />}
        </aside>
      )}

      <Controlos />
      {mostrarIntroducao && <Introducao />}
    </div>
  );
}
