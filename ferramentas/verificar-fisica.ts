/**
 * Verificação do motor de física.
 *
 * Corre com `npm run verificar`. Não precisa de navegador: instancia a mesma
 * classe que o worker usa e confronta os resultados com valores conhecidos da
 * astronomia. Se algum destes números deixar de bater certo, alguma coisa se
 * partiu no integrador.
 */

import { C_LUZ, uaPorDiaParaKmPorSegundo } from '../src/fisica/constantes.ts';
import { elementosOrbitais, norma, subtrair } from '../src/fisica/orbita.ts';
import { Simulacao } from '../src/fisica/simulacao.ts';
import { temperaturaSemSol } from '../src/fisica/termica.ts';

let falhas = 0;

function verificar(nome: string, condicao: boolean, detalhe: string): void {
  const marca = condicao ? '  ok  ' : ' FALHA';
  console.log(`${marca}  ${nome.padEnd(46)} ${detalhe}`);
  if (!condicao) falhas++;
}

function estado(sim: Simulacao, id: string) {
  const corpo = sim.instantaneoCorpos().find((c) => c.id === id);
  if (!corpo) throw new Error(`corpo desconhecido: ${id}`);
  return corpo;
}

function correr(sim: Simulacao, dias: number, passo = 0.01): void {
  const n = Math.round(dias / passo);
  for (let i = 0; i < n; i++) sim.passo(passo);
}

/** Centro de massa do sistema Terra-Lua, o ponto que segue uma órbita suave. */
function baricentroTerraLua(sim: Simulacao) {
  const terra = estado(sim, 'terra');
  const lua = estado(sim, 'lua');
  const total = terra.massa + lua.massa;
  const combinar = (a: readonly number[], b: readonly number[]) =>
    [0, 1, 2].map((i) => (a[i] * terra.massa + b[i] * lua.massa) / total) as [
      number,
      number,
      number,
    ];
  return {
    posicao: combinar(terra.posicao, lua.posicao),
    velocidade: combinar(terra.velocidade, lua.velocidade),
  };
}

// ---------------------------------------------------------------------------
console.log('\nCondições iniciais\n');

{
  const sim = new Simulacao();
  const terra = estado(sim, 'terra');
  const sol = estado(sim, 'sol');
  const distancia = norma(subtrair(terra.posicao, sol.posicao));
  const velocidade = uaPorDiaParaKmPorSegundo(norma(terra.velocidade));

  verificar(
    'Terra a cerca de 1 UA do Sol',
    Math.abs(distancia - 0.983) < 0.01,
    `${distancia.toFixed(4)} UA (periélio de janeiro)`
  );
  verificar(
    'Terra a cerca de 30 km/s',
    Math.abs(velocidade - 30.2) < 0.6,
    `${velocidade.toFixed(2)} km/s`
  );

  const lua = estado(sim, 'lua');
  const distanciaLua = norma(subtrair(lua.posicao, terra.posicao)) * 1.495978707e8;
  verificar(
    'Lua a cerca de 384 000 km da Terra',
    Math.abs(distanciaLua - 384400) < 30000,
    `${distanciaLua.toFixed(0)} km`
  );
}

// ---------------------------------------------------------------------------
console.log('\nÓrbitas e conservação\n');

{
  const sim = new Simulacao();
  const inicio = estado(sim, 'terra');
  const sol = estado(sim, 'sol');
  const elementos = elementosOrbitais(
    subtrair(inicio.posicao, sol.posicao),
    subtrair(inicio.velocidade, sol.velocidade),
    sol.massa,
    inicio.massa
  )!;

  verificar(
    'Período orbital da Terra é um ano',
    Math.abs(elementos.periodo! - 365.25) < 1.5,
    `${elementos.periodo!.toFixed(2)} dias`
  );
  verificar(
    'Excentricidade da órbita terrestre',
    Math.abs(elementos.excentricidade - 0.0167) < 0.004,
    elementos.excentricidade.toFixed(4)
  );

  const jupiter = estado(sim, 'jupiter');
  const orbitaJupiter = elementosOrbitais(
    subtrair(jupiter.posicao, sol.posicao),
    subtrair(jupiter.velocidade, sol.velocidade),
    sol.massa,
    jupiter.massa
  )!;
  verificar(
    'Período de Júpiter é de 11,9 anos',
    Math.abs(orbitaJupiter.periodo! / 365.25 - 11.86) < 0.2,
    `${(orbitaJupiter.periodo! / 365.25).toFixed(2)} anos`
  );

  correr(sim, 365.25);
  const fim = estado(sim, 'terra');
  const deriva = norma(subtrair(fim.posicao, inicio.posicao)) * 1.495978707e8;
  verificar(
    'Terra volta ao ponto de partida após um ano',
    deriva < 3e6,
    `desvio de ${(deriva / 1000).toFixed(0)} mil km em 940 milhões`
  );
  verificar(
    'Energia conservada ao fim de um ano',
    sim.desvioEnergia() < 1e-8,
    sim.desvioEnergia().toExponential(2)
  );
}

{
  const sim = new Simulacao();
  correr(sim, 365.25 * 50, 0.02);
  verificar(
    'Energia conservada ao fim de 50 anos',
    sim.desvioEnergia() < 1e-6,
    sim.desvioEnergia().toExponential(2)
  );

  const sol = estado(sim, 'sol');
  const terra = estado(sim, 'terra');
  const orbita = elementosOrbitais(
    subtrair(terra.posicao, sol.posicao),
    subtrair(terra.velocidade, sol.velocidade),
    sol.massa,
    terra.massa
  )!;
  verificar(
    'Órbita terrestre continua estável após 50 anos',
    Math.abs(orbita.semieixo - 1) < 0.01 && orbita.excentricidade < 0.03,
    `semieixo ${orbita.semieixo.toFixed(5)} UA, e = ${orbita.excentricidade.toFixed(4)}`
  );

  const lua = estado(sim, 'lua');
  const distanciaLua = norma(subtrair(lua.posicao, terra.posicao)) * 1.495978707e8;
  verificar(
    'Lua continua em órbita da Terra após 50 anos',
    distanciaLua > 330000 && distanciaLua < 430000,
    `${distanciaLua.toFixed(0)} km`
  );
}

// ---------------------------------------------------------------------------
console.log('\nRemoção do Sol\n');

{
  const sim = new Simulacao();
  const antes = estado(sim, 'terra');
  const distanciaInicial = norma(subtrair(antes.posicao, estado(sim, 'sol').posicao));
  const atrasoDias = distanciaInicial / C_LUZ;

  verificar(
    'Atraso da luz até à Terra são 8 minutos e 20 s',
    Math.abs(atrasoDias * 1440 - 8.3) < 0.3,
    `${(atrasoDias * 1440).toFixed(2)} minutos`
  );

  sim.removerCorpo('sol');
  const velocidadeNaRemocao = norma(estado(sim, 'terra').velocidade);

  // Ainda dentro da janela de atraso: a gravidade do Sol deve continuar a atuar.
  correr(sim, atrasoDias * 0.5, 1e-4);
  const aMeio = estado(sim, 'terra');
  const mudancaAMeio = Math.abs(norma(aMeio.velocidade) - velocidadeNaRemocao) / velocidadeNaRemocao;
  verificar(
    'Antes da notícia chegar, a Terra ainda curva',
    mudancaAMeio > 1e-9 && !aMeio.noEscuro,
    `velocidade alterada em ${(mudancaAMeio * 100).toExponential(1)} %`
  );

  correr(sim, atrasoDias * 0.6, 1e-4);
  verificar(
    'Depois do atraso, a Terra fica às escuras',
    estado(sim, 'terra').noEscuro,
    `${(atrasoDias * 1.1 * 1440).toFixed(2)} minutos após a remoção`
  );

  // A Terra sozinha não segue uma reta perfeita: continua a dançar em torno do
  // baricentro que partilha com a Lua. É esse baricentro que viaja em linha
  // reta, e é por isso que o teste o segue a ele.
  const baricentroAntes = baricentroTerraLua(sim);
  const velocidadeLivre = norma(baricentroAntes.velocidade);
  correr(sim, 400, 0.05);
  const baricentroDepois = baricentroTerraLua(sim);

  // Só o Sol foi removido: os outros planetas continuam a puxar, por isso o
  // movimento é quase retilíneo e não exatamente retilíneo. O desvio residual
  // de uns milésimos de por cento é a assinatura de Vénus e de Júpiter.
  const variacao = Math.abs(norma(baricentroDepois.velocidade) - velocidadeLivre) / velocidadeLivre;
  verificar(
    'Sem Sol, o sistema Terra-Lua mantém a velocidade',
    variacao < 1e-3,
    `variou ${(variacao * 100).toExponential(1)} % em 400 dias`
  );

  const distanciaPercorrida = norma(subtrair(baricentroDepois.posicao, baricentroAntes.posicao));
  const previstoEmLinhaReta = velocidadeLivre * 400;
  verificar(
    'A trajetória é uma linha reta',
    Math.abs(distanciaPercorrida - previstoEmLinhaReta) / previstoEmLinhaReta < 1e-3,
    `${distanciaPercorrida.toFixed(6)} UA percorridas, ${previstoEmLinhaReta.toFixed(6)} previstas`
  );

  const oscilacaoDaTerra =
    Math.abs(norma(estado(sim, 'terra').velocidade) - velocidadeLivre) / velocidadeLivre;
  verificar(
    'A Terra sozinha oscila em torno desse baricentro',
    oscilacaoDaTerra > 1e-5 && oscilacaoDaTerra < 1e-2,
    `${(oscilacaoDaTerra * 100).toFixed(4)} % de desvio, o efeito da Lua`
  );

  const lua = estado(sim, 'lua');
  const distanciaLua = norma(subtrair(lua.posicao, estado(sim, 'terra').posicao)) * 1.495978707e8;
  verificar(
    'A Lua acompanha a Terra na fuga',
    distanciaLua > 330000 && distanciaLua < 440000,
    `${distanciaLua.toFixed(0)} km da Terra`
  );

  const anos = 5;
  const sim2 = new Simulacao();
  sim2.removerCorpo('sol');
  correr(sim2, 365.25 * anos, 0.5);
  const longe = norma(
    subtrair(estado(sim2, 'terra').posicao, estado(sim2, 'sol').posicao)
  );
  verificar(
    'Ao fim de 5 anos passou a órbita de Neptuno',
    longe > 30,
    `${longe.toFixed(1)} UA do lugar onde estava o Sol`
  );
}

// ---------------------------------------------------------------------------
console.log('\nOutros cenários\n');

{
  const sim = new Simulacao();
  const sol = estado(sim, 'sol');
  sim.definirMassa('sol', sol.massa * 0.5);
  correr(sim, 365.25 * 3, 0.05);
  const terra = estado(sim, 'terra');
  const novoSol = estado(sim, 'sol');
  const orbita = elementosOrbitais(
    subtrair(terra.posicao, novoSol.posicao),
    subtrair(terra.velocidade, novoSol.velocidade),
    novoSol.massa,
    terra.massa
  )!;
  verificar(
    'Com metade da massa solar, a Terra fica no limiar da fuga',
    orbita.excentricidade > 0.9,
    `excentricidade ${orbita.excentricidade.toFixed(3)}`
  );
}

{
  const sim = new Simulacao();
  sim.escalarVelocidade('terra', 1.45);
  const sol = estado(sim, 'sol');
  const terra = estado(sim, 'terra');
  const orbita = elementosOrbitais(
    subtrair(terra.posicao, sol.posicao),
    subtrair(terra.velocidade, sol.velocidade),
    sol.massa,
    terra.massa
  )!;
  verificar(
    'A 145% da velocidade, a Terra escapa',
    orbita.escapa,
    `excentricidade ${orbita.excentricidade.toFixed(3)}`
  );
}

{
  const sim = new Simulacao();
  sim.escalarVelocidade('terra', 0.7);
  correr(sim, 200, 0.02);
  const sol = estado(sim, 'sol');
  const terra = estado(sim, 'terra');
  const orbita = elementosOrbitais(
    subtrair(terra.posicao, sol.posicao),
    subtrair(terra.velocidade, sol.velocidade),
    sol.massa,
    terra.massa
  )!;
  verificar(
    'A 70% da velocidade, cai para dentro mas não bate no Sol',
    !orbita.escapa && orbita.periastro > 0.005 && orbita.periastro < 0.75,
    `periélio desce para ${orbita.periastro.toFixed(3)} UA`
  );
}

// ---------------------------------------------------------------------------
console.log('\nModelo térmico\n');

{
  const semana = temperaturaSemSol(7).superficie - 273.15;
  const mes = temperaturaSemSol(30).superficie - 273.15;
  const ano = temperaturaSemSol(365).superficie - 273.15;
  const seculo = temperaturaSemSol(365 * 100).superficie - 273.15;

  verificar('Uma semana sem Sol: abaixo de zero', semana < 0, `${semana.toFixed(1)} °C`);
  verificar('Um mês sem Sol', mes < semana, `${mes.toFixed(1)} °C`);
  verificar('Um ano sem Sol: dezenas de graus negativos', ano < -30, `${ano.toFixed(1)} °C`);
  verificar(
    'A longo prazo estabiliza acima do zero absoluto',
    seculo > -273 && seculo < -180,
    `${seculo.toFixed(1)} °C ao fim de um século`
  );
}

console.log(
  falhas === 0 ? '\nTodas as verificações passaram.\n' : `\n${falhas} verificação(ões) falharam.\n`
);
process.exit(falhas === 0 ? 0 : 1);
