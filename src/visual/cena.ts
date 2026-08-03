import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { C_LUZ, G, KM_POR_UA } from '../fisica/constantes';
import { pontosDaOrbita } from '../fisica/orbita';
import type { DefinicaoCorpo, EstadoCorpo, Instantaneo, TipoCorpo } from '../fisica/tipos';
import { texturaAneis, texturaBrilho, texturaCorpo, texturaNuvens } from './texturas';

export interface OpcoesVisuais {
  /** Usa raios físicos exatos em vez da escala comprimida. */
  tamanhosReais: boolean;
  /** Multiplicador aplicado ao tamanho de todos os corpos. */
  exageroTamanho: number;
  mostrarTrilhas: boolean;
  /** Desenha a elipse que cada corpo vai percorrer, deduzida do estado atual. */
  mostrarOrbitas: boolean;
  mostrarRotulos: boolean;
  mostrarPlanoEcliptica: boolean;
  /** Brilho cinematográfico em torno das estrelas e dos corpos iluminados. */
  bloom: boolean;
  /** Número máximo de pontos guardados em cada trilha. */
  comprimentoTrilha: number;
}

export const OPCOES_VISUAIS_PADRAO: OpcoesVisuais = {
  tamanhosReais: false,
  exageroTamanho: 1,
  mostrarTrilhas: true,
  mostrarOrbitas: true,
  mostrarRotulos: true,
  mostrarPlanoEcliptica: false,
  bloom: true,
  comprimentoTrilha: 900,
};

export interface Rotulo {
  id: string;
  nome: string;
  x: number;
  y: number;
  visivel: boolean;
  cor: string;
  apagado: boolean;
}

/**
 * Escala do modo comprimido, calibrada para que a Terra fique com um raio de
 * 0,0004 UA. É cerca de nove vezes o raio real, o suficiente para se ver o
 * planeta sem engolir a órbita da Lua, que está a 0,0026 UA.
 */
const K_COMPRIMIDO = 0.0613;

/**
 * Diâmetro mínimo de cada tipo de corpo no ecrã, em píxeis.
 *
 * Sem isto, a vista do sistema inteiro seria uma folha preta: a esta escala o
 * Sol tem meio píxel e a Terra tem um centésimo. O halo garante que cada corpo
 * continua a ver-se, e a hierarquia de tamanhos mantém a leitura correta de
 * quem é grande e quem é pequeno.
 */
const PIXEIS_MINIMOS: Record<TipoCorpo, number> = {
  estrela: 30,
  intruso: 26,
  planeta: 12,
  'planeta-anao': 8,
  lua: 8,
};

/** Inclinação do eixo de rotação, em graus. Só afeta o aspeto. */
const INCLINACAO_EIXO: Record<string, number> = {
  terra: 23.44,
  marte: 25.19,
  saturno: 26.73,
  jupiter: 3.13,
  neptuno: 28.32,
  urano: 97.77,
  venus: 177.36,
  plutao: 122.53,
};

/** Número de pontos usados para desenhar cada elipse orbital prevista. */
const SEGMENTOS_ORBITA = 180;

/** Intervalo entre recálculos das elipses previstas, em milissegundos. */
const INTERVALO_ORBITAS = 300;

interface ObjetoCorpo {
  def: DefinicaoCorpo;
  grupo: THREE.Group;
  malha: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial | THREE.MeshBasicMaterial>;
  halo: THREE.Sprite;
  /** Auréola larga e ténue, só para as estrelas. */
  coroa: THREE.Sprite | null;
  nuvens: THREE.Mesh | null;
  atmosfera: THREE.Mesh | null;
  aneis: THREE.Mesh | null;
  luz: THREE.PointLight | null;
  trilha: THREE.Line;
  pontos: Float32Array;
  numPontos: number;
  orbita: THREE.LineLoop;
  corBase: THREE.Color;
}

export class CenaSolar {
  private renderer: THREE.WebGLRenderer;
  private compositor: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private cena = new THREE.Scene();
  private camara: THREE.PerspectiveCamera;
  private controlos: OrbitControls;
  private raios = new THREE.Raycaster();
  private objetos = new Map<string, ObjetoCorpo>();
  private geometriaEsfera = new THREE.SphereGeometry(1, 64, 48);
  private materialHalo: THREE.SpriteMaterial;
  private texturaHalo: THREE.Texture;
  private plano: THREE.PolarGridHelper;
  private frenteDeOnda: THREE.Mesh;
  private opcoes: OpcoesVisuais = { ...OPCOES_VISUAIS_PADRAO };
  private seguido: string | null = null;
  private ultimaPosSeguida = new THREE.Vector3();
  private ambiente: THREE.AmbientLight;
  private instantaneo: Instantaneo | null = null;
  private deslocamentoFocal = 0;
  private ultimoCalculoOrbitas = 0;
  /** Quando verdadeiro, a câmara deixa de seguir o utilizador (cutscene). */
  private cinemaAtivo = false;

  constructor(private tela: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas: tela,
      antialias: true,
      logarithmicDepthBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.camara = new THREE.PerspectiveCamera(50, 1, 1e-5, 40000);
    this.camara.position.set(0, -9, 5);
    this.camara.up.set(0, 0, 1);

    this.controlos = new OrbitControls(this.camara, tela);
    this.controlos.enableDamping = true;
    this.controlos.dampingFactor = 0.08;
    this.controlos.minDistance = 1e-4;
    this.controlos.maxDistance = 8000;
    this.controlos.zoomSpeed = 1.1;

    this.ambiente = new THREE.AmbientLight(0xb8c4e0, 0.08);
    this.cena.add(this.ambiente);
    this.cena.add(new THREE.HemisphereLight(0x1a2740, 0x05070f, 0.25));

    this.texturaHalo = texturaBrilho();
    this.materialHalo = new THREE.SpriteMaterial({
      map: this.texturaHalo,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.cena.add(criarEstrelas());

    this.plano = new THREE.PolarGridHelper(40, 8, 10, 96, 0x2a3a5c, 0x1b2740);
    this.plano.rotation.x = Math.PI / 2;
    this.plano.visible = false;
    (this.plano.material as THREE.Material).transparent = true;
    (this.plano.material as THREE.Material).opacity = 0.35;
    this.cena.add(this.plano);

    this.frenteDeOnda = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 40),
      new THREE.MeshBasicMaterial({
        color: 0xffdd88,
        transparent: true,
        opacity: 0.09,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    this.frenteDeOnda.visible = false;
    this.cena.add(this.frenteDeOnda);

    this.compositor = new EffectComposer(this.renderer);
    this.compositor.addPass(new RenderPass(this.cena, this.camara));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.4, 0.82);
    this.compositor.addPass(this.bloomPass);
    this.compositor.addPass(new OutputPass());

    this.redimensionar();
  }

  /** Posição e alvo da câmara, usados pelo módulo de cutscenes. */
  estadoCamara(): { posicao: THREE.Vector3; alvo: THREE.Vector3 } {
    return {
      posicao: this.camara.position.clone(),
      alvo: this.controlos.target.clone(),
    };
  }

  definirCinema(ativo: boolean): void {
    this.cinemaAtivo = ativo;
    this.controlos.enabled = !ativo;
  }

  /** Posiciona a câmara sem animação (keyframes de cutscene). */
  colocarCamara(posicao: THREE.Vector3, alvo: THREE.Vector3): void {
    this.camara.position.copy(posicao);
    this.controlos.target.copy(alvo);
    this.controlos.update();
  }

  posicaoCorpo(id: string): THREE.Vector3 | null {
    const obj = this.objetos.get(id);
    return obj ? obj.grupo.position.clone() : null;
  }

  // --------------------------------------------------------------- montagem

  /** Cria ou recria os objetos 3D a partir das definições vindas da simulação. */
  definirCorpos(defs: DefinicaoCorpo[]): void {
    for (const [id, obj] of this.objetos) {
      if (defs.some((d) => d.id === id)) continue;
      this.removerObjeto(obj);
      this.objetos.delete(id);
    }

    for (const def of defs) {
      if (this.objetos.has(def.id)) continue;
      this.objetos.set(def.id, this.criarObjeto(def));
    }
  }

  private criarObjeto(def: DefinicaoCorpo): ObjetoCorpo {
    const grupo = new THREE.Group();
    const luminoso = def.tipo === 'estrela' || def.tipo === 'intruso';
    const textura = texturaCorpo(def.id, def.cor, def.tipo);

    const material = luminoso
      ? new THREE.MeshBasicMaterial({ map: textura, color: 0xfff2c8 })
      : new THREE.MeshStandardMaterial({
          map: textura,
          roughness: def.id === 'terra' || def.id === 'venus' ? 0.72 : 0.9,
          metalness: 0.04,
        });

    const malha = new THREE.Mesh(this.geometriaEsfera, material);
    malha.rotation.x = ((INCLINACAO_EIXO[def.id] ?? 0) * Math.PI) / 180;
    grupo.add(malha);

    const halo = new THREE.Sprite(this.materialHalo.clone() as THREE.SpriteMaterial);
    halo.material.color = new THREE.Color(def.cor);
    if (luminoso) halo.material.color.lerp(new THREE.Color(0xffffff), 0.45).multiplyScalar(2.8);
    grupo.add(halo);

    let coroa: THREE.Sprite | null = null;
    if (luminoso) {
      coroa = new THREE.Sprite(this.materialHalo.clone() as THREE.SpriteMaterial);
      coroa.material.color = new THREE.Color(def.cor);
      coroa.material.opacity = 0.5;
      grupo.add(coroa);
    }

    let nuvens: THREE.Mesh | null = null;
    let atmosfera: THREE.Mesh | null = null;
    if (def.id === 'terra') {
      const mapaNuvens = texturaNuvens();
      if (mapaNuvens) {
        nuvens = new THREE.Mesh(
          this.geometriaEsfera,
          new THREE.MeshStandardMaterial({
            map: mapaNuvens,
            transparent: true,
            opacity: 0.45,
            depthWrite: false,
            roughness: 1,
          })
        );
        nuvens.scale.setScalar(1.01);
        nuvens.rotation.x = malha.rotation.x;
        grupo.add(nuvens);
      }
      atmosfera = new THREE.Mesh(
        this.geometriaEsfera,
        new THREE.MeshBasicMaterial({
          color: 0x6eb6ff,
          transparent: true,
          opacity: 0.14,
          side: THREE.BackSide,
          depthWrite: false,
        })
      );
      atmosfera.scale.setScalar(1.045);
      grupo.add(atmosfera);
    }

    let aneis: THREE.Mesh | null = null;
    if (def.aneis) {
      aneis = new THREE.Mesh(
        criarGeometriaAneis(),
        new THREE.MeshBasicMaterial({
          map: texturaAneis(),
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          opacity: 0.95,
        })
      );
      aneis.rotation.x = Math.PI / 2 + ((INCLINACAO_EIXO[def.id] ?? 0) * Math.PI) / 180;
      grupo.add(aneis);
    }

    let luz: THREE.PointLight | null = null;
    if (luminoso) {
      // Sem atenuação com a distância: a lei do inverso do quadrado tornaria
      // Neptuno mil vezes mais escuro do que Mercúrio e invisível no ecrã.
      luz = new THREE.PointLight(0xfff0c8, 3.4, 0, 0);
      grupo.add(luz);
    }

    const pontos = new Float32Array(this.opcoes.comprimentoTrilha * 3);
    const geometriaTrilha = new THREE.BufferGeometry();
    geometriaTrilha.setAttribute('position', new THREE.BufferAttribute(pontos, 3));
    geometriaTrilha.setAttribute(
      'color',
      new THREE.BufferAttribute(gradienteTrilha(def.cor, this.opcoes.comprimentoTrilha), 3)
    );
    geometriaTrilha.setDrawRange(0, 0);
    const trilha = new THREE.Line(
      geometriaTrilha,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 1 })
    );
    trilha.frustumCulled = false;

    const geometriaOrbita = new THREE.BufferGeometry();
    geometriaOrbita.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(SEGMENTOS_ORBITA * 3), 3)
    );
    const orbita = new THREE.LineLoop(
      geometriaOrbita,
      new THREE.LineBasicMaterial({
        color: new THREE.Color(def.cor).multiplyScalar(0.55),
        transparent: true,
        opacity: 0.5,
      })
    );
    orbita.frustumCulled = false;
    orbita.visible = false;

    this.cena.add(grupo);
    this.cena.add(trilha);
    this.cena.add(orbita);

    return {
      def,
      grupo,
      malha,
      halo,
      coroa,
      nuvens,
      atmosfera,
      aneis,
      luz,
      trilha,
      pontos,
      numPontos: 0,
      orbita,
      corBase: new THREE.Color(def.cor),
    };
  }

  private removerObjeto(obj: ObjetoCorpo): void {
    this.cena.remove(obj.grupo);
    this.cena.remove(obj.trilha);
    this.cena.remove(obj.orbita);
    obj.malha.material.dispose();
    obj.halo.material.dispose();
    obj.coroa?.material.dispose();
    obj.nuvens?.material &&
      (Array.isArray(obj.nuvens.material)
        ? obj.nuvens.material.forEach((m) => m.dispose())
        : obj.nuvens.material.dispose());
    obj.atmosfera?.material &&
      (Array.isArray(obj.atmosfera.material)
        ? obj.atmosfera.material.forEach((m) => m.dispose())
        : obj.atmosfera.material.dispose());
    obj.trilha.geometry.dispose();
    (obj.trilha.material as THREE.Material).dispose();
    obj.orbita.geometry.dispose();
    (obj.orbita.material as THREE.Material).dispose();
    obj.aneis?.geometry.dispose();
  }

  /** Apaga as trilhas de todos os corpos, ao reiniciar ou trocar de cenário. */
  limparTrilhas(): void {
    for (const obj of this.objetos.values()) {
      obj.numPontos = 0;
      obj.trilha.geometry.setDrawRange(0, 0);
    }
    this.ultimoCalculoOrbitas = 0;
  }

  // ------------------------------------------------------------- atualização

  definirOpcoes(opcoes: OpcoesVisuais): void {
    const mudouComprimento = opcoes.comprimentoTrilha !== this.opcoes.comprimentoTrilha;
    this.opcoes = opcoes;
    this.plano.visible = opcoes.mostrarPlanoEcliptica;
    this.bloomPass.enabled = opcoes.bloom;
    for (const obj of this.objetos.values()) {
      obj.trilha.visible = opcoes.mostrarTrilhas;
      if (mudouComprimento) this.redimensionarTrilha(obj);
    }
  }

  private redimensionarTrilha(obj: ObjetoCorpo): void {
    const n = this.opcoes.comprimentoTrilha;
    const pontos = new Float32Array(n * 3);
    const manter = Math.min(obj.numPontos, n);
    pontos.set(obj.pontos.subarray((obj.numPontos - manter) * 3, obj.numPontos * 3));
    obj.pontos = pontos;
    obj.numPontos = manter;
    obj.trilha.geometry.dispose();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pontos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(gradienteTrilha(obj.def.cor, n), 3));
    geo.setDrawRange(0, manter);
    obj.trilha.geometry = geo;
  }

  /** Recebe o estado mais recente da física e prepara o próximo fotograma. */
  aplicarInstantaneo(inst: Instantaneo): void {
    this.instantaneo = inst;

    for (const estado of inst.corpos) {
      const obj = this.objetos.get(estado.id);
      if (!obj) continue;

      obj.grupo.position.set(estado.posicao[0], estado.posicao[1], estado.posicao[2]);
      obj.grupo.visible = estado.ativo;
      obj.trilha.visible = this.opcoes.mostrarTrilhas && obj.numPontos > 1;

      if (estado.ativo) {
        this.acrescentarPonto(obj, estado);
        this.aplicarIluminacao(obj, estado);
      } else if (obj.luz) {
        obj.luz.intensity = 0;
      }

      const periodo = obj.def.periodoRotacaoDias;
      if (periodo !== 0) {
        obj.malha.rotation.y = ((2 * Math.PI) / periodo) * inst.tempo;
        if (obj.nuvens) obj.nuvens.rotation.y = obj.malha.rotation.y * 1.15;
      }
    }

    this.atualizarFrenteDeOnda(inst);
    this.atualizarOrbitas(inst);
  }

  /**
   * Recalcula a elipse prevista de cada corpo a partir do seu estado atual.
   *
   * Não é preciso fazê-lo a cada fotograma: as órbitas mudam devagar, e a
   * poucas vezes por segundo já se acompanha qualquer alteração feita pelo
   * utilizador sem gastar tempo de desenho.
   */
  private atualizarOrbitas(inst: Instantaneo): void {
    if (!this.opcoes.mostrarOrbitas) {
      for (const obj of this.objetos.values()) obj.orbita.visible = false;
      return;
    }

    const agora = performance.now();
    if (agora - this.ultimoCalculoOrbitas < INTERVALO_ORBITAS) return;
    this.ultimoCalculoOrbitas = agora;

    for (const obj of this.objetos.values()) {
      const estado = inst.corpos.find((c) => c.id === obj.def.id);
      const pai = inst.corpos.find((c) => c.id === (obj.def.orbita ?? 'sol'));

      if (!estado?.ativo || !pai?.ativo || pai.id === obj.def.id) {
        obj.orbita.visible = false;
        continue;
      }

      const pontos = pontosDaOrbita(
        [
          estado.posicao[0] - pai.posicao[0],
          estado.posicao[1] - pai.posicao[1],
          estado.posicao[2] - pai.posicao[2],
        ],
        [
          estado.velocidade[0] - pai.velocidade[0],
          estado.velocidade[1] - pai.velocidade[1],
          estado.velocidade[2] - pai.velocidade[2],
        ],
        G * (pai.massa + estado.massa),
        SEGMENTOS_ORBITA
      );

      if (!pontos) {
        obj.orbita.visible = false;
        continue;
      }

      const atributo = obj.orbita.geometry.getAttribute('position') as THREE.BufferAttribute;
      (atributo.array as Float32Array).set(pontos);
      atributo.needsUpdate = true;
      obj.orbita.position.set(pai.posicao[0], pai.posicao[1], pai.posicao[2]);
      obj.orbita.visible = true;
    }
  }

  private acrescentarPonto(obj: ObjetoCorpo, estado: EstadoCorpo): void {
    const n = this.opcoes.comprimentoTrilha;
    const ultimo = (obj.numPontos - 1) * 3;
    if (obj.numPontos > 0) {
      const dx = obj.pontos[ultimo] - estado.posicao[0];
      const dy = obj.pontos[ultimo + 1] - estado.posicao[1];
      const dz = obj.pontos[ultimo + 2] - estado.posicao[2];
      // Só regista quando o corpo se mexeu o suficiente para o traço ser visível.
      const minimo = this.camara.position.distanceTo(obj.grupo.position) * 2e-3;
      if (dx * dx + dy * dy + dz * dz < minimo * minimo) return;
    }

    if (obj.numPontos >= n) {
      obj.pontos.copyWithin(0, 3);
      obj.numPontos = n - 1;
    }
    const i = obj.numPontos * 3;
    obj.pontos[i] = estado.posicao[0];
    obj.pontos[i + 1] = estado.posicao[1];
    obj.pontos[i + 2] = estado.posicao[2];
    obj.numPontos++;

    const atributo = obj.trilha.geometry.getAttribute('position') as THREE.BufferAttribute;
    atributo.needsUpdate = true;
    obj.trilha.geometry.setDrawRange(0, obj.numPontos);
  }

  /**
   * Escurece um corpo quando a última luz da estrela já passou por ele. É a
   * tradução visual do atraso de 8 minutos e 20 segundos: os planetas apagam-se
   * um a um, de dentro para fora, à medida que a escuridão os alcança.
   */
  private aplicarIluminacao(obj: ObjetoCorpo, estado: EstadoCorpo): void {
    const material = obj.malha.material;
    if (material instanceof THREE.MeshStandardMaterial) {
      const alvo = estado.noEscuro ? 0.05 : 1;
      material.color.lerp(new THREE.Color(alvo, alvo, alvo), 0.08);
    }
    const alvoHalo = estado.noEscuro ? 0.12 : 1;
    obj.halo.material.opacity += (alvoHalo - obj.halo.material.opacity) * 0.08;
    if (obj.coroa) {
      const alvoCoroa = estado.noEscuro ? 0 : 0.42;
      obj.coroa.material.opacity += (alvoCoroa - obj.coroa.material.opacity) * 0.08;
    }
  }

  /**
   * A casca esférica onde viaja a última luz e a última influência gravitacional
   * de uma estrela que desapareceu. Tudo lá dentro já está no escuro; tudo lá
   * fora ainda não sabe de nada.
   */
  private atualizarFrenteDeOnda(inst: Instantaneo): void {
    const apagada = inst.corpos.find(
      (c) => !c.ativo && c.motivo === 'removido' && c.desativadoEm !== null && this.ehEstrela(c.id)
    );
    if (!apagada || apagada.desativadoEm === null) {
      this.frenteDeOnda.visible = false;
      return;
    }
    const raio = (inst.tempo - apagada.desativadoEm) * C_LUZ;
    if (raio <= 0 || raio > 120) {
      this.frenteDeOnda.visible = false;
      return;
    }
    this.frenteDeOnda.visible = true;
    this.frenteDeOnda.position.set(...apagada.posicao);
    this.frenteDeOnda.scale.setScalar(raio);
    const material = this.frenteDeOnda.material as THREE.MeshBasicMaterial;
    material.opacity = 0.14 * Math.max(0, 1 - raio / 120);
  }

  private ehEstrela(id: string): boolean {
    const obj = this.objetos.get(id);
    return obj?.def.tipo === 'estrela' || obj?.def.tipo === 'intruso';
  }

  // --------------------------------------------------------------- desenho

  private raioVisual(raioKm: number): number {
    const rUa = raioKm / KM_POR_UA;
    return this.opcoes.tamanhosReais
      ? rUa * this.opcoes.exageroTamanho
      : K_COMPRIMIDO * Math.sqrt(rUa) * this.opcoes.exageroTamanho;
  }

  /** Desenha um fotograma e devolve as posições no ecrã para os rótulos em HTML. */
  desenhar(): Rotulo[] {
    if (!this.cinemaAtivo) {
      this.seguirAlvo();
      this.controlos.update();
    }

    const altura = this.renderer.domElement.clientHeight || 1;
    const escalaPorPixel = (2 * Math.tan((this.camara.fov * Math.PI) / 360)) / altura;

    for (const obj of this.objetos.values()) {
      const distancia = this.camara.position.distanceTo(obj.grupo.position);
      const raio = this.raioVisual(obj.def.raioKm);
      obj.malha.scale.setScalar(raio);
      if (obj.aneis) obj.aneis.scale.setScalar(raio);
      if (obj.nuvens) obj.nuvens.scale.setScalar(raio * 1.01);
      if (obj.atmosfera) obj.atmosfera.scale.setScalar(raio * 1.045);

      const minimo = distancia * escalaPorPixel * PIXEIS_MINIMOS[obj.def.tipo];
      const tamanhoHalo = Math.max(raio * 2.8, minimo);
      obj.halo.scale.setScalar(tamanhoHalo);
      obj.coroa?.scale.setScalar(tamanhoHalo * 2.7);
    }

    if (this.opcoes.bloom) this.compositor.render();
    else this.renderer.render(this.cena, this.camara);
    return this.opcoes.mostrarRotulos && !this.cinemaAtivo ? this.calcularRotulos() : [];
  }

  private calcularRotulos(): Rotulo[] {
    const largura = this.renderer.domElement.clientWidth;
    const altura = this.renderer.domElement.clientHeight;
    const v = new THREE.Vector3();
    const rotulos: Rotulo[] = [];

    for (const obj of this.objetos.values()) {
      if (!obj.grupo.visible) continue;
      v.copy(obj.grupo.position).project(this.camara);
      const dentro = v.z > -1 && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      const estado = this.instantaneo?.corpos.find((c) => c.id === obj.def.id);
      rotulos.push({
        id: obj.def.id,
        nome: obj.def.nome,
        x: ((v.x + 1) / 2) * largura,
        y: ((1 - v.y) / 2) * altura,
        visivel: dentro,
        cor: obj.def.cor,
        apagado: estado?.noEscuro ?? false,
      });
    }
    return rotulos;
  }

  // ---------------------------------------------------------------- câmara

  seguir(id: string | null): void {
    this.seguido = id;
    const obj = id ? this.objetos.get(id) : null;
    if (obj) this.ultimaPosSeguida.copy(obj.grupo.position);
  }

  private seguirAlvo(): void {
    if (!this.seguido || this.cinemaAtivo) return;
    const obj = this.objetos.get(this.seguido);
    if (!obj || !obj.grupo.visible) return;
    const delta = obj.grupo.position.clone().sub(this.ultimaPosSeguida);
    this.camara.position.add(delta);
    this.controlos.target.add(delta);
    this.ultimaPosSeguida.copy(obj.grupo.position);
  }

  /** Coloca a câmara a uma dada distância do alvo atual. */
  enquadrar(distanciaUa: number, alvo?: string): void {
    const obj = alvo ? this.objetos.get(alvo) : null;
    const centro = obj ? obj.grupo.position.clone() : new THREE.Vector3(0, 0, 0);
    const direcao = this.camara.position.clone().sub(this.controlos.target);
    if (direcao.lengthSq() < 1e-12) direcao.set(0, -1, 0.55);
    direcao.normalize().multiplyScalar(distanciaUa);
    this.controlos.target.copy(centro);
    this.camara.position.copy(centro).add(direcao);
    this.controlos.update();
    if (obj) this.ultimaPosSeguida.copy(obj.grupo.position);
  }

  /** Devolve o corpo sob um ponto do ecrã, para permitir clicar num planeta. */
  corpoEm(clienteX: number, clienteY: number): string | null {
    const caixa = this.renderer.domElement.getBoundingClientRect();
    const ponteiro = new THREE.Vector2(
      ((clienteX - caixa.left) / caixa.width) * 2 - 1,
      -((clienteY - caixa.top) / caixa.height) * 2 + 1
    );
    this.raios.setFromCamera(ponteiro, this.camara);

    let melhor: { id: string; distancia: number } | null = null;
    for (const obj of this.objetos.values()) {
      if (!obj.grupo.visible) continue;
      const alvos = this.raios.intersectObject(obj.halo, false);
      if (alvos.length === 0) continue;
      const d = alvos[0].distance;
      if (!melhor || d < melhor.distancia) melhor = { id: obj.def.id, distancia: d };
    }
    return melhor?.id ?? null;
  }

  /**
   * Sobe o ponto de fuga da câmara uma fração da altura do ecrã.
   *
   * Serve para os ecrãs de telemóvel, onde os painéis ocupam a metade de baixo:
   * sem isto, o corpo que estamos a seguir fica exatamente atrás do painel.
   */
  definirDeslocamentoFocal(fracao: number): void {
    if (Math.abs(fracao - this.deslocamentoFocal) < 1e-4) return;
    this.deslocamentoFocal = fracao;
    this.aplicarProjecao();
  }

  private aplicarProjecao(): void {
    const largura = this.renderer.domElement.width;
    const altura = this.renderer.domElement.height;
    if (this.deslocamentoFocal === 0) {
      this.camara.clearViewOffset();
    } else {
      this.camara.setViewOffset(
        largura,
        altura,
        0,
        this.deslocamentoFocal * altura,
        largura,
        altura
      );
    }
    this.camara.updateProjectionMatrix();
  }

  redimensionar(): void {
    const largura = this.tela.clientWidth || window.innerWidth;
    const altura = this.tela.clientHeight || window.innerHeight;
    this.renderer.setSize(largura, altura, false);
    this.compositor.setSize(largura, altura);
    this.bloomPass.resolution.set(largura, altura);
    this.camara.aspect = largura / altura;
    this.aplicarProjecao();
  }

  destruir(): void {
    for (const obj of this.objetos.values()) this.removerObjeto(obj);
    this.objetos.clear();
    this.geometriaEsfera.dispose();
    this.texturaHalo.dispose();
    this.materialHalo.dispose();
    this.controlos.dispose();
    this.compositor.dispose();
    this.renderer.dispose();
  }
}

/** Campo de estrelas de fundo, distribuído uniformemente numa esfera distante. */
function criarEstrelas(): THREE.Points {
  const total = 7000;
  const posicoes = new Float32Array(total * 3);
  const cores = new Float32Array(total * 3);
  const cor = new THREE.Color();

  for (let i = 0; i < total; i++) {
    // Distribuição uniforme na esfera: o cosseno tem de ser uniforme, não o ângulo.
    const u = Math.random() * 2 - 1;
    const theta = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const raio = 6000 + Math.random() * 2000;
    posicoes[i * 3] = raio * s * Math.cos(theta);
    posicoes[i * 3 + 1] = raio * s * Math.sin(theta);
    posicoes[i * 3 + 2] = raio * u;

    // Fundo deliberadamente discreto: as estrelas dão profundidade mas não podem
    // competir em brilho com os corpos do sistema, que são o assunto.
    const brilho = 0.28 + Math.pow(Math.random(), 2) * 0.5;
    cor.setHSL(0.55 + Math.random() * 0.12, 0.25 * Math.random(), brilho);
    cores[i * 3] = cor.r;
    cores[i * 3 + 1] = cor.g;
    cores[i * 3 + 2] = cor.b;
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
  geometria.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  const pontos = new THREE.Points(
    geometria,
    new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true })
  );
  pontos.frustumCulled = false;
  return pontos;
}

/** Anel de Saturno com coordenadas de textura radiais. */
function criarGeometriaAneis(): THREE.RingGeometry {
  const interior = 1.35;
  const exterior = 2.3;
  const geometria = new THREE.RingGeometry(interior, exterior, 128, 1);
  const posicao = geometria.getAttribute('position');
  const uv = geometria.getAttribute('uv');
  for (let i = 0; i < posicao.count; i++) {
    const r = Math.hypot(posicao.getX(i), posicao.getY(i));
    uv.setXY(i, (r - interior) / (exterior - interior), 0.5);
  }
  uv.needsUpdate = true;
  return geometria;
}

/** Cores da trilha: escura no rasto antigo, viva junto ao corpo. */
function gradienteTrilha(corHex: string, total: number): Float32Array {
  const cores = new Float32Array(total * 3);
  const cor = new THREE.Color(corHex);
  for (let i = 0; i < total; i++) {
    // Expoente baixo: as linhas têm sempre um píxel de largura, por isso um
    // desvanecimento agressivo tornava a trilha praticamente invisível.
    const f = 0.12 + 0.88 * Math.pow(i / Math.max(1, total - 1), 1.1);
    cores[i * 3] = cor.r * f;
    cores[i * 3 + 1] = cor.g * f;
    cores[i * 3 + 2] = cor.b * f;
  }
  return cores;
}
