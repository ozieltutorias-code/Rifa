/** Categoria de um corpo, usada para agrupar na interface e escolher o aspeto visual. */
export type TipoCorpo = 'estrela' | 'planeta' | 'planeta-anao' | 'lua' | 'intruso';

/** Razão pela qual um corpo deixou de estar ativo na simulação. */
export type MotivoInatividade = 'removido' | 'colisao';

/** Definição estática de um corpo: o que não muda enquanto a simulação corre. */
export interface DefinicaoCorpo {
  id: string;
  nome: string;
  tipo: TipoCorpo;
  /** Massa em massas solares. */
  massa: number;
  /** Raio físico em quilómetros. */
  raioKm: number;
  /** Cor base para a renderização, em hexadecimal. */
  cor: string;
  /** Albedo de Bond, usado para estimar a temperatura de equilíbrio. */
  albedo: number;
  /** Período de rotação em dias, apenas para animar o corpo sobre si próprio. */
  periodoRotacaoDias: number;
  /** Corpo em torno do qual orbita, quando aplicável. Usado só para texto na interface. */
  orbita?: string;
  /** Posição inicial [x, y, z] em UA, baricêntrica, no plano da eclíptica J2000. */
  posicao: readonly [number, number, number];
  /** Velocidade inicial [vx, vy, vz] em UA/dia. */
  velocidade: readonly [number, number, number];
  /** Se tem anéis visíveis (Saturno). */
  aneis?: boolean;
  /** Descrição curta mostrada no inspetor. */
  descricao: string;
}

/** Estado dinâmico de um corpo num dado instante, tal como o worker o devolve. */
export interface EstadoCorpo {
  id: string;
  ativo: boolean;
  motivo: MotivoInatividade | null;
  /** Instante da simulação, em dias desde a época, em que o corpo foi desativado. */
  desativadoEm: number | null;
  massa: number;
  raioKm: number;
  posicao: [number, number, number];
  velocidade: [number, number, number];
  /**
   * Verdadeiro quando a notícia da remoção de uma estrela (luz e gravidade) já
   * chegou a este corpo. Enquanto for falso, o corpo continua a ser iluminado e
   * atraído por uma estrela que, do nosso ponto de vista, já não existe.
   */
  noEscuro: boolean;
}

/** Fotografia completa da simulação enviada do worker para a interface. */
export interface Instantaneo {
  /** Tempo decorrido desde a época, em dias. */
  tempo: number;
  corpos: EstadoCorpo[];
  /** Energia total (cinética + potencial) em unidades M☉ · UA² · dia⁻². */
  energia: number;
  /** Desvio relativo da energia face ao início, um indicador da qualidade numérica. */
  desvioEnergia: number;
  /** Passo de integração efetivamente usado, em dias. */
  passoDias: number;
  /** Passos de integração calculados no último fotograma. */
  passosUltimoQuadro: number;
  /** Dias de simulação avançados por segundo real, medidos. */
  diasPorSegundoReal: number;
  /** Verdadeiro quando o passo teve de crescer acima do ideal para acompanhar a velocidade. */
  precisaoReduzida: boolean;
}
