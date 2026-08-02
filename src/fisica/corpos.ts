import type { DefinicaoCorpo } from './tipos';

/**
 * Condições iniciais do Sistema Solar.
 *
 * As posições e velocidades são vetores de estado reais obtidos do JPL Horizons
 * (NASA/JPL) para a época 2025-01-01 00:00 TDB, referidos ao baricentro do
 * Sistema Solar e ao plano da eclíptica J2000. Unidades: UA e UA/dia.
 *
 * Usar o baricentro como referência, e não o Sol, é importante: garante que o
 * momento linear total do sistema é praticamente nulo, por isso o conjunto não
 * deriva lentamente para um lado do ecrã ao longo dos séculos simulados.
 *
 * As massas são as do sistema planetário (planeta mais satélites) exceto para a
 * Terra e a Lua, que são simuladas em separado e por isso levam massas próprias.
 */
export const CORPOS_INICIAIS: readonly DefinicaoCorpo[] = [
  {
    id: 'sol',
    nome: 'Sol',
    tipo: 'estrela',
    massa: 1,
    raioKm: 696340,
    cor: '#ffcf5c',
    albedo: 0,
    periodoRotacaoDias: 25.38,
    posicao: [-0.005730606324378153, -0.00491055708277207, 0.0001795094577858112],
    velocidade: [7.160788611314778e-6, -3.666546272590425e-6, -1.176972196034231e-7],
    descricao:
      'Contém 99,86% de toda a massa do Sistema Solar. É a sua gravidade que mantém tudo o resto em órbita.',
  },
  {
    id: 'mercurio',
    nome: 'Mercúrio',
    tipo: 'planeta',
    massa: 1.6601367952719304e-7,
    raioKm: 2439.7,
    cor: '#9c8b7d',
    albedo: 0.088,
    periodoRotacaoDias: 58.646,
    orbita: 'sol',
    posicao: [-0.3930336148500469, -0.1666347517169735, 0.02248723485902817],
    velocidade: [0.005031590985068973, -0.024747119857035, -0.002483041558403887],
    descricao:
      'O planeta mais rápido: completa uma volta ao Sol em 88 dias, a cerca de 47 km/s.',
  },
  {
    id: 'venus',
    nome: 'Vénus',
    tipo: 'planeta',
    massa: 2.4478383396645447e-6,
    raioKm: 6051.8,
    cor: '#e6c67f',
    albedo: 0.76,
    periodoRotacaoDias: -243.025,
    orbita: 'sol',
    posicao: [0.44768815914942, 0.557305522213283, -0.01826185079464067],
    velocidade: [-0.01579911349143828, 0.01260639609552168, 0.001085100185838057],
    descricao:
      'Roda ao contrário de todos os outros planetas e tem 460 °C à superfície por efeito de estufa.',
  },
  {
    id: 'terra',
    nome: 'Terra',
    tipo: 'planeta',
    massa: 3.0034896149157645e-6,
    raioKm: 6371,
    cor: '#3f8ecc',
    albedo: 0.306,
    periodoRotacaoDias: 0.99727,
    orbita: 'sol',
    posicao: [-0.1844140472974828, 0.962072238294683, 0.0001284152186349546],
    velocidade: [-0.01719757779305811, -0.003197199735579798, -1.122400455364092e-7],
    descricao:
      'Viaja a 29,8 km/s. É esta velocidade que decide para onde iria se o Sol deixasse de a puxar.',
  },
  {
    id: 'lua',
    nome: 'Lua',
    tipo: 'lua',
    massa: 3.6943502740053746e-8,
    raioKm: 1737.4,
    cor: '#b8b4ad',
    albedo: 0.11,
    periodoRotacaoDias: 27.322,
    orbita: 'terra',
    posicao: [-0.183397640046097, 0.9597406297973671, -7.656158369160637e-5],
    velocidade: [-0.0166589426381362, -0.00293932875764084, 2.202871757477526e-5],
    descricao:
      'Está ligada à Terra, não ao Sol. Continuaria a orbitar-nos mesmo sem o Sol existir.',
  },
  {
    id: 'marte',
    nome: 'Marte',
    tipo: 'planeta',
    massa: 3.2271560375549977e-7,
    raioKm: 3389.5,
    cor: '#c1533a',
    albedo: 0.25,
    periodoRotacaoDias: 1.02595,
    orbita: 'sol',
    posicao: [-0.5274164728925163, 1.520324019719684, 0.0449351074953949],
    velocidade: [-0.01270467411479119, -0.003342506132667855, 0.0002416611203580803],
    descricao: 'Órbita visivelmente elíptica: a distância ao Sol varia entre 1,38 e 1,67 UA.',
  },
  {
    id: 'jupiter',
    nome: 'Júpiter',
    tipo: 'planeta',
    massa: 9.547919099366768e-4,
    raioKm: 69911,
    cor: '#cf9b6c',
    albedo: 0.503,
    periodoRotacaoDias: 0.41354,
    orbita: 'sol',
    posicao: [1.050302939252324, 4.966541604941111, -0.04409855432676144],
    velocidade: [-0.007469111612367896, 0.001920799528808175, 0.0001591398359241618],
    descricao:
      'Tem mais massa do que todos os outros planetas juntos. É o segundo maior guarda-costas gravitacional do sistema.',
  },
  {
    id: 'saturno',
    nome: 'Saturno',
    tipo: 'planeta',
    massa: 2.858859806661029e-4,
    raioKm: 58232,
    cor: '#dcc287',
    albedo: 0.342,
    periodoRotacaoDias: 0.44401,
    orbita: 'sol',
    aneis: true,
    posicao: [9.45533666517644, -1.769525277925947, -0.3456968909591847],
    velocidade: [0.0007165415690664376, 0.005471430990255198, -0.000123352294215999],
    descricao: 'Menos denso do que a água. Se houvesse um oceano suficientemente grande, flutuaria.',
  },
  {
    id: 'urano',
    nome: 'Úrano',
    tipo: 'planeta',
    massa: 4.3662440433515637e-5,
    raioKm: 25362,
    cor: '#8fd3dd',
    albedo: 0.3,
    periodoRotacaoDias: -0.71833,
    orbita: 'sol',
    posicao: [11.09789820880128, 16.08957335509925, -0.08401882312746477],
    velocidade: [-0.003266567450208665, 0.002049861782622937, 4.996819331008718e-5],
    descricao: 'Roda deitado de lado, com o eixo inclinado 98° em relação à sua órbita.',
  },
  {
    id: 'neptuno',
    nome: 'Neptuno',
    tipo: 'planeta',
    massa: 5.1513890204347827e-5,
    raioKm: 24622,
    cor: '#4a6fd4',
    albedo: 0.29,
    periodoRotacaoDias: 0.67125,
    orbita: 'sol',
    posicao: [29.87419856066516, -0.6390996716868141, -0.6753203023903255],
    velocidade: [4.657731851763883e-5, 0.003156723264097353, -6.648766382366154e-5],
    descricao: 'Demora 165 anos a dar uma volta ao Sol. Só completou uma órbita desde que foi descoberto.',
  },
  {
    id: 'plutao',
    nome: 'Plutão',
    tipo: 'planeta-anao',
    massa: 6.58086572e-9,
    raioKm: 1188.3,
    cor: '#c2ac96',
    albedo: 0.52,
    periodoRotacaoDias: -6.3872,
    orbita: 'sol',
    posicao: [18.22308572034037, -30.01292349610227, -2.059636276371235],
    velocidade: [0.002766138643858243, 0.0009420599387438552, -0.0008881992368015251],
    descricao:
      'A órbita está inclinada 17° e é tão excêntrica que às vezes fica mais perto do Sol do que Neptuno.',
  },
];

/** Procura a definição de um corpo pelo identificador. */
export function definicaoDe(id: string): DefinicaoCorpo | undefined {
  return CORPOS_INICIAIS.find((c) => c.id === id);
}
