export type SlideId =
  | 'capa'
  | 'problema'
  | 'jogo'
  | 'mercado'
  | 'concorrencia'
  | 'monetizacao'
  | 'roadmap'
  | 'equipa'
  | 'pedido'
  | 'visao';

export const SLIDES: { id: SlideId; rotulo: string }[] = [
  { id: 'capa', rotulo: '01' },
  { id: 'problema', rotulo: '02' },
  { id: 'jogo', rotulo: '03' },
  { id: 'mercado', rotulo: '04' },
  { id: 'concorrencia', rotulo: '05' },
  { id: 'monetizacao', rotulo: '06' },
  { id: 'roadmap', rotulo: '07' },
  { id: 'equipa', rotulo: '08' },
  { id: 'pedido', rotulo: '09' },
  { id: 'visao', rotulo: '10' },
];
