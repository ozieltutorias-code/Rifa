export type RoteiroId =
  | 'missao'
  | 'abertura'
  | 'movimentacao'
  | 'inercia'
  | 'scanner'
  | 'orbita'
  | 'mapa'
  | 'recompensas'
  | 'regras';

export const ROTEIRO: { id: RoteiroId; rotulo: string }[] = [
  { id: 'missao', rotulo: '01' },
  { id: 'abertura', rotulo: '02' },
  { id: 'movimentacao', rotulo: '03' },
  { id: 'inercia', rotulo: '04' },
  { id: 'scanner', rotulo: '05' },
  { id: 'orbita', rotulo: '06' },
  { id: 'mapa', rotulo: '07' },
  { id: 'recompensas', rotulo: '08' },
  { id: 'regras', rotulo: '09' },
];
