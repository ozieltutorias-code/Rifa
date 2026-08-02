/// <reference lib="webworker" />

import { cenarioPorId, type Acao } from '../cenarios/cenarios';
import { kmParaUa } from './constantes';
import { Simulacao } from './simulacao';
import type { MensagemDoWorker, MensagemParaWorker } from './protocolo';
import type { DefinicaoCorpo } from './tipos';

/**
 * Passo de integração de referência, em dias. Corresponde a cerca de 14 minutos
 * e é curto o suficiente para a órbita da Lua, que é o corpo mais exigente do
 * conjunto por ter o período mais curto.
 */
const PASSO_BASE = 0.01;

/**
 * Teto de passos por fotograma. Impede que uma velocidade muito alta bloqueie o
 * worker; quando é atingido, o passo cresce e a interface avisa que a precisão
 * baixou.
 */
const MAX_PASSOS_POR_QUADRO = 4000;

const sim = new Simulacao();
let aReproduzir = false;
let diasPorSegundo = 20;
let passoBase = PASSO_BASE;
let ultimoInstante = performance.now();
let precisaoReduzida = false;
let passosUltimoQuadro = 0;
let passoEfetivo = PASSO_BASE;
let diasPorSegundoMedidos = 0;

function responder(msg: MensagemDoWorker): void {
  (self as unknown as DedicatedWorkerGlobalScope).postMessage(msg);
}

function enviarDefinicoes(): void {
  responder({ tipo: 'definicoes', corpos: sim.definicoes() });
}

/** A estrela intrusa, colocada relativamente ao sistema atual. */
function definirIntruso(): DefinicaoCorpo {
  const distancia = 30;
  const origem: [number, number, number] = [-0.55 * distancia, -0.78 * distancia, -0.3 * distancia];
  // Aponta para um ponto ligeiramente ao lado do Sol, para uma passagem rasante
  // em vez de uma colisão frontal.
  const alvo: [number, number, number] = [2.5, 1.5, 0];
  const dir: [number, number, number] = [
    alvo[0] - origem[0],
    alvo[1] - origem[1],
    alvo[2] - origem[2],
  ];
  const norma = Math.hypot(dir[0], dir[1], dir[2]);
  const velocidadeUaDia = kmParaUa(20 * 86400);

  return {
    id: 'intruso',
    nome: 'Estrela intrusa',
    tipo: 'intruso',
    massa: 0.5,
    raioKm: 400000,
    cor: '#ff7a5c',
    albedo: 0,
    periodoRotacaoDias: 30,
    posicao: origem,
    velocidade: [
      (dir[0] / norma) * velocidadeUaDia,
      (dir[1] / norma) * velocidadeUaDia,
      (dir[2] / norma) * velocidadeUaDia,
    ],
    descricao:
      'Anã vermelha com metade da massa do Sol, de passagem a 20 km/s. Não está ligada ao sistema: veio de fora e vai embora.',
  };
}

function aplicarAcao(acao: Acao): void {
  switch (acao.tipo) {
    case 'remover':
      sim.removerCorpo(acao.corpo);
      break;
    case 'massa': {
      const atual = sim.definicoes().find((c) => c.id === acao.corpo);
      if (atual) sim.definirMassa(acao.corpo, atual.massa * acao.fator);
      break;
    }
    case 'velocidade':
      sim.escalarVelocidade(acao.corpo, acao.fator);
      break;
    case 'intruso':
      sim.adicionarCorpo(definirIntruso());
      break;
  }
}

function passoDeTempo(): void {
  const agora = performance.now();
  // Limita o intervalo real considerado: se o separador esteve em segundo plano,
  // não queremos recuperar minutos de simulação de uma só vez.
  const segundosReais = Math.min((agora - ultimoInstante) / 1000, 0.1);
  ultimoInstante = agora;

  if (!aReproduzir) {
    passosUltimoQuadro = 0;
    diasPorSegundoMedidos = 0;
    return;
  }

  const diasAlvo = diasPorSegundo * segundosReais;
  let passos = Math.ceil(diasAlvo / passoBase);
  let passo = passoBase;

  if (passos > MAX_PASSOS_POR_QUADRO) {
    passos = MAX_PASSOS_POR_QUADRO;
    passo = diasAlvo / passos;
    precisaoReduzida = true;
  } else {
    precisaoReduzida = false;
    passo = passos > 0 ? diasAlvo / passos : passoBase;
  }

  for (let i = 0; i < passos; i++) sim.passo(passo);

  passosUltimoQuadro = passos;
  passoEfetivo = passo;
  diasPorSegundoMedidos = segundosReais > 0 ? (passos * passo) / segundosReais : 0;
}

function emitirInstantaneo(): void {
  responder({
    tipo: 'instantaneo',
    dados: {
      tempo: sim.tempo,
      corpos: sim.instantaneoCorpos(),
      energia: sim.energia(),
      desvioEnergia: sim.desvioEnergia(),
      passoDias: passoEfetivo,
      passosUltimoQuadro,
      diasPorSegundoReal: diasPorSegundoMedidos,
      precisaoReduzida,
    },
  });
}

function ciclo(): void {
  passoDeTempo();
  emitirInstantaneo();
}

self.onmessage = (evento: MessageEvent<MensagemParaWorker>) => {
  const msg = evento.data;
  switch (msg.tipo) {
    case 'reproduzir':
      aReproduzir = msg.valor;
      ultimoInstante = performance.now();
      break;
    case 'velocidade':
      diasPorSegundo = msg.diasPorSegundo;
      break;
    case 'passo':
      passoBase = Math.max(1e-4, msg.dias);
      break;
    case 'opcoes':
      if (msg.atrasoDaGravidade !== undefined) sim.opcoes.atrasoDaGravidade = msg.atrasoDaGravidade;
      if (msg.colisoes !== undefined) sim.opcoes.colisoes = msg.colisoes;
      break;
    case 'cenario': {
      const cenario = cenarioPorId(msg.id);
      sim.reiniciar();
      for (const acao of cenario.acoes) aplicarAcao(acao);
      diasPorSegundo = cenario.velocidadeSugerida;
      enviarDefinicoes();
      emitirInstantaneo();
      break;
    }
    case 'acao':
      aplicarAcao(msg.acao);
      enviarDefinicoes();
      emitirInstantaneo();
      break;
    case 'reiniciar':
      sim.reiniciar();
      enviarDefinicoes();
      emitirInstantaneo();
      break;
    case 'avancar': {
      const passos = Math.min(MAX_PASSOS_POR_QUADRO * 4, Math.ceil(msg.dias / passoBase));
      const passo = msg.dias / passos;
      for (let i = 0; i < passos; i++) sim.passo(passo);
      emitirInstantaneo();
      break;
    }
  }
};

enviarDefinicoes();
setInterval(ciclo, 16);
