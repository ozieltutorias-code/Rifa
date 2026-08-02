import { useEffect } from 'react';
import { fisica } from './ligacaoFisica';
import { useLoja } from './loja';

/**
 * Alguns cenários arrancam em câmara lenta porque o instante inicial é o mais
 * interessante: no caso do Sol removido, os 8 minutos e 20 segundos que a
 * escuridão demora a chegar cá passariam despercebidos a 30 dias por segundo.
 *
 * Assim que esse momento passa, este vigia devolve o tempo à velocidade normal
 * do cenário, para não deixar quem está a ver à espera.
 */
export function useAceleracaoAutomatica(): void {
  useEffect(
    () =>
      fisica.aoInstantaneo((instantaneo) => {
        if (!useLoja.getState().aguardaAceleracao) return;
        const terra = instantaneo.corpos.find((c) => c.id === 'terra');
        if (terra?.noEscuro) useLoja.getState().concluirCamaraLenta();
      }),
    []
  );
}
