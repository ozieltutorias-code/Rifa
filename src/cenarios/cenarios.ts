/** Uma alteração atómica ao sistema, executada dentro do worker de física. */
export type Acao =
  | { tipo: 'remover'; corpo: string }
  | { tipo: 'massa'; corpo: string; fator: number }
  | { tipo: 'velocidade'; corpo: string; fator: number }
  | { tipo: 'intruso' };

export interface Cenario {
  id: string;
  nome: string;
  icone: string;
  resumo: string;
  /** O que a física prevê, em parágrafos. É o texto do painel explicativo. */
  explicacao: string[];
  acoes: Acao[];
  /** Velocidade sugerida em dias de simulação por segundo real. */
  velocidadeSugerida: number;
  /**
   * Velocidade a que o cenário arranca, quando o momento inicial merece ser
   * visto ao pormenor. A aplicação acelera sozinha para a velocidade sugerida
   * assim que a Terra fica às escuras.
   */
  velocidadeInicial?: number;
  /** Corpo que a câmara deve seguir ao aplicar o cenário. */
  seguir?: string;
  /** Distância inicial da câmara em UA. */
  enquadramento: number;
}

export const CENARIOS: readonly Cenario[] = [
  {
    id: 'real',
    nome: 'Sistema Solar real',
    icone: '☉',
    resumo: 'As órbitas tal como são hoje, a partir de dados da NASA.',
    explicacao: [
      'Este é o ponto de partida: as posições e velocidades reais de cada corpo a 1 de janeiro de 2025, obtidas do JPL Horizons da NASA. A partir daqui, tudo o que vês é calculado pela lei da gravitação de Newton, não animado à mão.',
      'Repara que o Sol também se mexe. Ele não está parado no centro: todos os corpos orbitam o baricentro comum, e a atração de Júpiter faz o Sol descrever um pequeno círculo com cerca de um raio solar de amplitude. É exatamente este abanão que permite descobrir planetas em torno de outras estrelas.',
      'O indicador de energia no topo mostra quanto é que a simulação se afasta da conservação de energia. Enquanto ficar em valores minúsculos, as órbitas que estás a ver são fiáveis.',
    ],
    acoes: [],
    velocidadeSugerida: 20,
    enquadramento: 12,
  },
  {
    id: 'sem-sol',
    nome: 'O Sol desaparece',
    icone: '✦',
    resumo: 'A massa do Sol é retirada. Os planetas seguem em linha reta.',
    explicacao: [
      'Durante 8 minutos e 20 segundos não acontece absolutamente nada na Terra. Nem escuridão, nem alteração da órbita. Na relatividade geral a gravidade propaga-se à velocidade da luz, por isso a notícia do desaparecimento do Sol chega ao mesmo tempo que a última luz que ele emitiu. Esta simulação reproduz esse atraso: repara que os planetas mais afastados continuam iluminados e em órbita durante mais tempo, porque estão mais longe.',
      'Quando a notícia chega, cada planeta deixa de ser puxado e passa a seguir em linha reta, tangente à órbita onde estava, à velocidade que já levava. É a primeira lei de Newton em estado puro. A Terra sai a 29,8 km/s, ou seja cerca de 6,3 UA por ano: cruza a órbita de Marte em poucos meses e a de Neptuno em cerca de cinco anos.',
      'A Lua não nos abandona. Está ligada gravitacionalmente à Terra, não ao Sol, e por isso continua a orbitar-nos exatamente como antes enquanto ambas viajam juntas para o espaço interestelar. O mesmo se passa com Júpiter e as suas luas.',
      'A Terra arrefeceria depressa mas não instantaneamente. A média à superfície desce abaixo de zero em cerca de uma semana, os oceanos ganham uma crosta de gelo em poucos meses e ao fim do primeiro ano a média anda pelos trinta e cinco graus negativos. A queda continua durante séculos, até a temperatura assentar perto dos -240 °C, o valor em que o calor que sobe do interior do planeta compensa exatamente o que se irradia para o espaço.',
      'Mesmo assim, a vida não desapareceria toda. O gelo é um bom isolante: por baixo dele, aquecida pelo calor geotérmico, continuaria a haver água líquida durante milhões de anos, e os ecossistemas das fontes hidrotermais no fundo do oceano nunca dependeram da luz do Sol.',
    ],
    acoes: [{ tipo: 'remover', corpo: 'sol' }],
    // Arranca quase em tempo real para se ver a contagem dos 8 minutos e 20
    // segundos, e acelera sozinho quando a escuridão chega à Terra.
    velocidadeInicial: 0.001,
    velocidadeSugerida: 30,
    seguir: 'terra',
    enquadramento: 8,
  },
  {
    id: 'sol-metade',
    nome: 'O Sol perde metade da massa',
    icone: '◐',
    resumo: 'Órbitas abrem-se para elipses muito mais largas.',
    explicacao: [
      'Não é preciso remover o Sol para desmontar o Sistema Solar. Basta tirar-lhe massa suficiente e as órbitas deixam de estar equilibradas.',
      'Cada planeta mantém a velocidade que tinha, mas passa a ser puxado com metade da força. O resultado é que a órbita circular se transforma numa elipse muito alongada, com o ponto atual a passar a ser o ponto mais próximo do Sol. Neste caso concreto a energia orbital fica exatamente no limite: com metade da massa, um planeta em órbita circular fica precisamente com a velocidade de escape, por isso os planetas ficam na fronteira entre continuar ligados e escapar para sempre.',
      'É uma versão acelerada do que acontece de verdade quando uma estrela chega ao fim da vida e expulsa as camadas exteriores. Os planetas que sobrevivem afastam-se para órbitas mais largas.',
    ],
    acoes: [{ tipo: 'massa', corpo: 'sol', fator: 0.5 }],
    velocidadeSugerida: 40,
    enquadramento: 30,
  },
  {
    id: 'sol-dobro',
    nome: 'O Sol com o dobro da massa',
    icone: '◉',
    resumo: 'Tudo acelera e cai para dentro, em órbitas mais apertadas.',
    explicacao: [
      'Com o dobro da atração e a mesma velocidade de partida, cada planeta já não consegue manter a distância a que estava e cai para dentro, descrevendo elipses em que o ponto atual passa a ser o ponto mais afastado.',
      'Os períodos orbitais encurtam de forma previsível. A terceira lei de Kepler diz que o quadrado do período é proporcional ao cubo do semieixo maior e inversamente proporcional à massa central, por isso o ano terrestre encolheria para menos de metade.',
      'Uma estrela com o dobro da massa do Sol também seria muito mais quente e brilhante, e viveria bastante menos tempo. Esta simulação só trata da gravidade, não do brilho.',
    ],
    acoes: [{ tipo: 'massa', corpo: 'sol', fator: 2 }],
    velocidadeSugerida: 20,
    enquadramento: 12,
  },
  {
    id: 'sem-jupiter',
    nome: 'Júpiter desaparece',
    icone: '◍',
    resumo: 'O maior estabilizador do sistema deixa de estar lá.',
    explicacao: [
      'Júpiter tem mais massa do que todos os outros planetas juntos e é ele que molda a arquitetura do Sistema Solar exterior. Sem ele, as órbitas dos planetas interiores quase não mudam a curto prazo: repara como a Terra continua tranquilamente na sua rota.',
      'O efeito real seria muito mais lento e subtil do que a intuição sugere. Júpiter mantém o cinturão de asteroides arrumado através de ressonâncias orbitais e desvia ou captura cometas vindos do exterior. Sem ele, essas populações redistribuir-se-iam ao longo de milhões de anos, e a taxa de impactos na Terra mudaria — os estudos não são unânimes sobre se para mais ou para menos.',
      'A perturbação imediata mais visível é em Saturno, que perde o parceiro com quem está em quase-ressonância, e nos cometas de longo período que já vêm a caminho.',
    ],
    acoes: [{ tipo: 'remover', corpo: 'jupiter' }],
    velocidadeSugerida: 60,
    enquadramento: 20,
  },
  {
    id: 'terra-travada',
    nome: 'A Terra trava para 70%',
    icone: '↓',
    resumo: 'Sem velocidade suficiente, cai em direção ao Sol.',
    explicacao: [
      'Uma órbita é uma queda permanente que nunca acerta no alvo: o planeta cai em direção ao Sol, mas move-se de lado tão depressa que falha sempre. Tira-lhe velocidade lateral e ele deixa de falhar.',
      'A 70% da velocidade orbital, a Terra passa a descrever uma elipse com o ponto atual como afélio e um periélio muito mais próximo do Sol, algures perto da órbita de Vénus. Não cai a direito para dentro do Sol, como muita gente espera: continua em órbita, só que numa órbita muito mais alongada e mais quente.',
      'Para a Terra cair mesmo dentro do Sol seria preciso anular quase toda a velocidade orbital, o que em termos energéticos é das manobras mais caras que existem. É por isso que é mais fácil enviar uma sonda para fora do Sistema Solar do que atirá-la para o Sol.',
    ],
    acoes: [{ tipo: 'velocidade', corpo: 'terra', fator: 0.7 }],
    velocidadeSugerida: 10,
    seguir: 'terra',
    enquadramento: 3,
  },
  {
    id: 'terra-escapa',
    nome: 'A Terra acelera para 145%',
    icone: '↑',
    resumo: 'Acima da velocidade de escape, foge do Sistema Solar.',
    explicacao: [
      'A velocidade de escape a partir de uma órbita circular é exatamente a raiz de dois vezes a velocidade orbital, ou seja cerca de 141%. A 145% a Terra fica ligeiramente acima desse limiar.',
      'A trajetória deixa de ser uma elipse fechada e passa a ser uma hipérbole: a Terra afasta-se para sempre, cada vez mais devagar, mas nunca chega a parar nem a voltar. Torna-se um planeta errante, e a nossa galáxia tem provavelmente muitos milhares de milhões deles.',
      'Repara na diferença face ao cenário do Sol desaparecido: aqui a gravidade solar continua a atuar e por isso a trajetória é curva e vai abrandando. Sem Sol, seria uma linha perfeitamente reta a velocidade constante.',
    ],
    acoes: [{ tipo: 'velocidade', corpo: 'terra', fator: 1.45 }],
    velocidadeSugerida: 60,
    seguir: 'terra',
    enquadramento: 10,
  },
  {
    id: 'estrela-intrusa',
    nome: 'Uma estrela atravessa o sistema',
    icone: '☄',
    resumo: 'Meia massa solar entra a 20 km/s e desarruma tudo.',
    explicacao: [
      'Uma estrela com metade da massa do Sol aproxima-se a cerca de 20 km/s, vinda de baixo do plano da eclíptica. Demora alguns anos a chegar, por isso vale a pena acelerar o tempo.',
      'Encontros próximos entre estrelas são raríssimos na vizinhança do Sol, mas foram comuns no enxame onde o Sistema Solar nasceu, e é assim que se explicam muitas órbitas estranhas dos objetos distantes.',
      'Durante a passagem, os planetas exteriores são os mais afetados, porque estão mais fracamente ligados ao Sol. Podem ser lançados para órbitas muito excêntricas, atirados para fora do sistema, ou até roubados pela estrela intrusa. O sistema interior costuma sobreviver, mas com órbitas visivelmente perturbadas.',
    ],
    acoes: [{ tipo: 'intruso' }],
    velocidadeSugerida: 120,
    enquadramento: 45,
  },
];

export function cenarioPorId(id: string): Cenario {
  return CENARIOS.find((c) => c.id === id) ?? CENARIOS[0];
}
