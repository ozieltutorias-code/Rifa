import { C_LUZ, G, kmParaUa } from './constantes';
import { CORPOS_INICIAIS } from './corpos';
import type { DefinicaoCorpo, EstadoCorpo, MotivoInatividade, TipoCorpo } from './tipos';

/** Um corpo tal como a simulação o guarda internamente. */
interface CorpoInterno {
  id: string;
  nome: string;
  tipo: TipoCorpo;
  cor: string;
  albedo: number;
  raioKm: number;
  periodoRotacaoDias: number;
  descricao: string;
  aneis: boolean;
  orbita?: string;
  massa: number;
  ativo: boolean;
  motivo: MotivoInatividade | null;
  desativadoEm: number | null;
  /** Posição no instante em que foi desativado, origem do campo gravitacional que ainda viaja. */
  posCongelada: [number, number, number] | null;
}

export interface OpcoesSimulacao {
  /** Se a gravidade de um corpo removido continua a atuar até a notícia chegar. */
  atrasoDaGravidade: boolean;
  /** Se corpos que se tocam se fundem, conservando massa e momento linear. */
  colisoes: boolean;
}

const OPCOES_PADRAO: OpcoesSimulacao = {
  atrasoDaGravidade: true,
  colisoes: true,
};

/**
 * Amortecimento mínimo do denominador da lei de Newton. Só existe para evitar
 * uma divisão por zero exata quando dois corpos ocupam o mesmo ponto; é pequeno
 * demais (1e-9 UA², ou seja 4700 km) para afetar qualquer órbita real.
 */
const AMORTECIMENTO = 1e-9;

/** Coeficientes da composição de Yoshida de 4.ª ordem. */
const RAIZ_CUBICA_2 = Math.cbrt(2);
const W1 = 1 / (2 - RAIZ_CUBICA_2);
const W0 = -RAIZ_CUBICA_2 / (2 - RAIZ_CUBICA_2);

/**
 * Integrador de N corpos com gravitação newtoniana.
 *
 * Usa a composição de Yoshida de 4.ª ordem sobre saltos de Verlet. Ao contrário
 * de um Runge-Kutta, este esquema é simplético: não conserva a energia
 * exatamente, mas o erro oscila em torno de zero em vez de se acumular, por isso
 * as órbitas mantêm-se fechadas ao fim de milhares de anos simulados em vez de
 * espiralarem para dentro.
 */
export class Simulacao {
  tempo = 0;
  opcoes: OpcoesSimulacao = { ...OPCOES_PADRAO };

  private corpos: CorpoInterno[] = [];
  private pos = new Float64Array(0);
  private vel = new Float64Array(0);
  private acel = new Float64Array(0);
  private massa = new Float64Array(0);
  private energiaInicial = 0;

  constructor(opcoes?: Partial<OpcoesSimulacao>) {
    this.opcoes = { ...OPCOES_PADRAO, ...opcoes };
    this.reiniciar();
  }

  /** Repõe o sistema nas condições iniciais reais de 2025-01-01. */
  reiniciar(): void {
    this.tempo = 0;
    this.corpos = CORPOS_INICIAIS.map((d) => criarInterno(d));
    this.redimensionar();
    CORPOS_INICIAIS.forEach((d, i) => {
      this.pos[i * 3] = d.posicao[0];
      this.pos[i * 3 + 1] = d.posicao[1];
      this.pos[i * 3 + 2] = d.posicao[2];
      this.vel[i * 3] = d.velocidade[0];
      this.vel[i * 3 + 1] = d.velocidade[1];
      this.vel[i * 3 + 2] = d.velocidade[2];
      this.massa[i] = d.massa;
    });
    this.calcularAceleracoes();
    this.energiaInicial = this.energia();
  }

  private redimensionar(): void {
    const n = this.corpos.length;
    const pos = new Float64Array(n * 3);
    const vel = new Float64Array(n * 3);
    const massa = new Float64Array(n);
    pos.set(this.pos.subarray(0, Math.min(this.pos.length, n * 3)));
    vel.set(this.vel.subarray(0, Math.min(this.vel.length, n * 3)));
    massa.set(this.massa.subarray(0, Math.min(this.massa.length, n)));
    this.pos = pos;
    this.vel = vel;
    this.massa = massa;
    this.acel = new Float64Array(n * 3);
  }

  /** Índice de um corpo pelo identificador, ou -1. */
  private indice(id: string): number {
    return this.corpos.findIndex((c) => c.id === id);
  }

  // ---------------------------------------------------------------- física

  private calcularAceleracoes(): void {
    const n = this.corpos.length;
    this.acel.fill(0);

    for (let i = 0; i < n; i++) {
      if (!this.corpos[i].ativo) continue;
      for (let j = i + 1; j < n; j++) {
        if (!this.corpos[j].ativo) continue;

        const dx = this.pos[j * 3] - this.pos[i * 3];
        const dy = this.pos[j * 3 + 1] - this.pos[i * 3 + 1];
        const dz = this.pos[j * 3 + 2] - this.pos[i * 3 + 2];
        const r2 = dx * dx + dy * dy + dz * dz + AMORTECIMENTO;
        const invR3 = 1 / (r2 * Math.sqrt(r2));

        const fi = G * this.massa[j] * invR3;
        this.acel[i * 3] += fi * dx;
        this.acel[i * 3 + 1] += fi * dy;
        this.acel[i * 3 + 2] += fi * dz;

        const fj = G * this.massa[i] * invR3;
        this.acel[j * 3] -= fj * dx;
        this.acel[j * 3 + 1] -= fj * dy;
        this.acel[j * 3 + 2] -= fj * dz;
      }
    }

    if (this.opcoes.atrasoDaGravidade) this.aplicarGravidadeAtrasada();
  }

  /**
   * Um corpo removido não desaparece instantaneamente do ponto de vista dos
   * outros. Na relatividade geral, as perturbações do campo gravitacional
   * propagam-se à velocidade da luz, tal como a luz. Enquanto a notícia não
   * chega, cada corpo continua a ser atraído por uma massa que já não existe:
   * a Terra continuaria em órbita durante 8 minutos e 20 segundos.
   *
   * O campo é emitido da posição onde a massa estava no instante em que
   * desapareceu, e por isso a força é aqui de sentido único: não há reação sobre
   * um corpo que já não está lá.
   */
  private aplicarGravidadeAtrasada(): void {
    for (const fonte of this.corpos) {
      if (fonte.ativo || fonte.motivo !== 'removido') continue;
      if (fonte.desativadoEm === null || fonte.posCongelada === null) continue;

      const [fx, fy, fz] = fonte.posCongelada;
      for (let i = 0; i < this.corpos.length; i++) {
        if (!this.corpos[i].ativo) continue;

        const dx = fx - this.pos[i * 3];
        const dy = fy - this.pos[i * 3 + 1];
        const dz = fz - this.pos[i * 3 + 2];
        const r2 = dx * dx + dy * dy + dz * dz + AMORTECIMENTO;
        const r = Math.sqrt(r2);

        if (this.tempo >= fonte.desativadoEm + r / C_LUZ) continue;

        const f = (G * fonte.massa) / (r2 * r);
        this.acel[i * 3] += f * dx;
        this.acel[i * 3 + 1] += f * dy;
        this.acel[i * 3 + 2] += f * dz;
      }
    }
  }

  /** Um salto de Verlet (chuto-deriva-chuto) de duração h dias. */
  private saltoVerlet(h: number): void {
    const n3 = this.corpos.length * 3;
    const meio = h * 0.5;

    for (let k = 0; k < n3; k++) this.vel[k] += this.acel[k] * meio;
    for (let k = 0; k < n3; k++) this.pos[k] += this.vel[k] * h;
    this.tempo += h;
    this.calcularAceleracoes();
    for (let k = 0; k < n3; k++) this.vel[k] += this.acel[k] * meio;
  }

  /** Avança a simulação um passo de dt dias. */
  passo(dt: number): void {
    this.saltoVerlet(W1 * dt);
    this.saltoVerlet(W0 * dt);
    this.saltoVerlet(W1 * dt);
    if (this.opcoes.colisoes) this.resolverColisoes();
  }

  /** Funde corpos que se tocaram, conservando massa e momento linear. */
  private resolverColisoes(): void {
    const n = this.corpos.length;
    for (let i = 0; i < n; i++) {
      if (!this.corpos[i].ativo) continue;
      for (let j = i + 1; j < n; j++) {
        if (!this.corpos[j].ativo) continue;

        const dx = this.pos[j * 3] - this.pos[i * 3];
        const dy = this.pos[j * 3 + 1] - this.pos[i * 3 + 1];
        const dz = this.pos[j * 3 + 2] - this.pos[i * 3 + 2];
        const limite = kmParaUa(this.corpos[i].raioKm + this.corpos[j].raioKm);
        if (dx * dx + dy * dy + dz * dz > limite * limite) continue;

        const [maior, menor] = this.massa[i] >= this.massa[j] ? [i, j] : [j, i];
        const total = this.massa[maior] + this.massa[menor];
        for (let e = 0; e < 3; e++) {
          const p =
            this.massa[maior] * this.vel[maior * 3 + e] + this.massa[menor] * this.vel[menor * 3 + e];
          this.vel[maior * 3 + e] = p / total;
        }
        this.massa[maior] = total;
        this.corpos[maior].massa = total;
        // O raio cresce com a raiz cúbica da massa absorvida, a densidade mantém-se.
        this.corpos[maior].raioKm = Math.cbrt(
          this.corpos[maior].raioKm ** 3 + this.corpos[menor].raioKm ** 3
        );
        this.desativar(menor, 'colisao');
      }
    }
  }

  private desativar(indice: number, motivo: MotivoInatividade): void {
    const c = this.corpos[indice];
    c.ativo = false;
    c.motivo = motivo;
    c.desativadoEm = this.tempo;
    c.posCongelada = [this.pos[indice * 3], this.pos[indice * 3 + 1], this.pos[indice * 3 + 2]];
    this.massa[indice] = 0;
    // Anula a velocidade para o corpo ficar parado onde estava. Sem isto, um Sol
    // removido continuaria a deslizar pelo ecrã e as distâncias medidas ao seu
    // antigo lugar deixariam de bater certo com o centro da frente de onda.
    this.vel[indice * 3] = 0;
    this.vel[indice * 3 + 1] = 0;
    this.vel[indice * 3 + 2] = 0;
  }

  /** Energia mecânica total dos corpos ativos. */
  energia(): number {
    let cinetica = 0;
    let potencial = 0;
    const n = this.corpos.length;
    for (let i = 0; i < n; i++) {
      if (!this.corpos[i].ativo) continue;
      const vx = this.vel[i * 3];
      const vy = this.vel[i * 3 + 1];
      const vz = this.vel[i * 3 + 2];
      cinetica += 0.5 * this.massa[i] * (vx * vx + vy * vy + vz * vz);
      for (let j = i + 1; j < n; j++) {
        if (!this.corpos[j].ativo) continue;
        const dx = this.pos[j * 3] - this.pos[i * 3];
        const dy = this.pos[j * 3 + 1] - this.pos[i * 3 + 1];
        const dz = this.pos[j * 3 + 2] - this.pos[i * 3 + 2];
        potencial -= (G * this.massa[i] * this.massa[j]) / Math.sqrt(dx * dx + dy * dy + dz * dz);
      }
    }
    return cinetica + potencial;
  }

  /**
   * Desvio relativo da energia face ao valor inicial. Serve de termómetro da
   * qualidade numérica: abaixo de 1e-6 a simulação está saudável. Só faz sentido
   * enquanto nenhum corpo tiver sido removido, porque remover massa altera
   * legitimamente a energia do sistema.
   */
  desvioEnergia(): number {
    if (this.energiaInicial === 0) return 0;
    return Math.abs((this.energia() - this.energiaInicial) / this.energiaInicial);
  }

  /** Redefine a energia de referência, depois de uma alteração intencional ao sistema. */
  recalibrarEnergia(): void {
    this.energiaInicial = this.energia();
  }

  // ------------------------------------------------------------- alterações

  removerCorpo(id: string): void {
    const i = this.indice(id);
    if (i < 0 || !this.corpos[i].ativo) return;
    this.desativar(i, 'removido');
    this.calcularAceleracoes();
    this.recalibrarEnergia();
  }

  definirMassa(id: string, massa: number): void {
    const i = this.indice(id);
    if (i < 0 || !this.corpos[i].ativo) return;
    this.massa[i] = Math.max(0, massa);
    this.corpos[i].massa = this.massa[i];
    this.calcularAceleracoes();
    this.recalibrarEnergia();
  }

  /** Multiplica a velocidade de um corpo, mantendo a direção. */
  escalarVelocidade(id: string, fator: number): void {
    const i = this.indice(id);
    if (i < 0 || !this.corpos[i].ativo) return;
    this.vel[i * 3] *= fator;
    this.vel[i * 3 + 1] *= fator;
    this.vel[i * 3 + 2] *= fator;
    this.recalibrarEnergia();
  }

  adicionarCorpo(def: DefinicaoCorpo): void {
    this.corpos.push(criarInterno(def));
    const i = this.corpos.length - 1;
    const posAntiga = this.pos;
    const velAntiga = this.vel;
    const massaAntiga = this.massa;
    this.pos = new Float64Array(this.corpos.length * 3);
    this.vel = new Float64Array(this.corpos.length * 3);
    this.massa = new Float64Array(this.corpos.length);
    this.acel = new Float64Array(this.corpos.length * 3);
    this.pos.set(posAntiga);
    this.vel.set(velAntiga);
    this.massa.set(massaAntiga);

    this.pos[i * 3] = def.posicao[0];
    this.pos[i * 3 + 1] = def.posicao[1];
    this.pos[i * 3 + 2] = def.posicao[2];
    this.vel[i * 3] = def.velocidade[0];
    this.vel[i * 3 + 1] = def.velocidade[1];
    this.vel[i * 3 + 2] = def.velocidade[2];
    this.massa[i] = def.massa;

    this.calcularAceleracoes();
    this.recalibrarEnergia();
  }

  // -------------------------------------------------------------- leituras

  /** Estado atual de todos os corpos, pronto a enviar para a interface. */
  instantaneoCorpos(): EstadoCorpo[] {
    const estrelasAtivas = this.corpos.filter((c) => c.tipo === 'estrela' && c.ativo);
    const estrelasApagadas = this.corpos.filter(
      (c) => c.tipo === 'estrela' && !c.ativo && c.desativadoEm !== null && c.posCongelada !== null
    );

    return this.corpos.map((c, i) => ({
      id: c.id,
      ativo: c.ativo,
      motivo: c.motivo,
      desativadoEm: c.desativadoEm,
      massa: this.massa[i],
      raioKm: c.raioKm,
      posicao: [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]] as [number, number, number],
      velocidade: [this.vel[i * 3], this.vel[i * 3 + 1], this.vel[i * 3 + 2]] as [
        number,
        number,
        number,
      ],
      noEscuro:
        estrelasAtivas.length === 0 &&
        estrelasApagadas.length > 0 &&
        estrelasApagadas.every((e) => this.tempo >= e.desativadoEm! + this.distanciaA(i, e) / C_LUZ),
    }));
  }

  private distanciaA(indice: number, fonte: CorpoInterno): number {
    const [fx, fy, fz] = fonte.posCongelada!;
    const dx = fx - this.pos[indice * 3];
    const dy = fy - this.pos[indice * 3 + 1];
    const dz = fz - this.pos[indice * 3 + 2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  /** Metadados estáticos dos corpos presentes, incluindo os adicionados por cenários. */
  definicoes(): DefinicaoCorpo[] {
    return this.corpos.map((c, i) => ({
      id: c.id,
      nome: c.nome,
      tipo: c.tipo,
      massa: this.massa[i],
      raioKm: c.raioKm,
      cor: c.cor,
      albedo: c.albedo,
      periodoRotacaoDias: c.periodoRotacaoDias,
      orbita: c.orbita,
      aneis: c.aneis,
      descricao: c.descricao,
      posicao: [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]] as const,
      velocidade: [this.vel[i * 3], this.vel[i * 3 + 1], this.vel[i * 3 + 2]] as const,
    }));
  }
}

function criarInterno(d: DefinicaoCorpo): CorpoInterno {
  return {
    id: d.id,
    nome: d.nome,
    tipo: d.tipo,
    cor: d.cor,
    albedo: d.albedo,
    raioKm: d.raioKm,
    periodoRotacaoDias: d.periodoRotacaoDias,
    descricao: d.descricao,
    aneis: d.aneis ?? false,
    orbita: d.orbita,
    massa: d.massa,
    ativo: true,
    motivo: null,
    desativadoEm: null,
    posCongelada: null,
  };
}
