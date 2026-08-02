import { useState } from 'react';
import { guardarChaveApi, lerChaveApi, temChaveApi } from '../cinema/veoCliente';
import { useInstantaneo } from '../estado/ligacaoFisica';
import { useLoja } from '../estado/loja';

export function PainelAparencia() {
  const opcoes = useLoja((e) => e.opcoesVisuais);
  const definir = useLoja((e) => e.definirOpcoesVisuais);
  const atrasoDaGravidade = useLoja((e) => e.atrasoDaGravidade);
  const definirAtraso = useLoja((e) => e.definirAtrasoDaGravidade);
  const colisoes = useLoja((e) => e.colisoes);
  const definirColisoes = useLoja((e) => e.definirColisoes);
  const preferirVeo = useLoja((e) => e.preferirVeo);
  const definirPreferirVeo = useLoja((e) => e.definirPreferirVeo);
  const iniciarCutscene = useLoja((e) => e.iniciarCutscene);
  const instantaneo = useInstantaneo(2);
  const [chave, definirChave] = useState(() => lerChaveApi());
  const [chaveGuardada, definirChaveGuardada] = useState(() => temChaveApi());

  return (
    <div className="painel__conteudo">
      <div className="bloco">
        <h3>Tamanhos</h3>
        <p className="painel__intro">
          À escala verdadeira os planetas seriam invisíveis: o diâmetro da Terra é dez mil vezes
          menor do que a sua órbita. Por omissão os tamanhos vêm comprimidos por uma raiz quadrada,
          que mantém a ordem correta mas torna tudo visível.
        </p>

        <Interruptor
          rotulo="Tamanhos fisicamente exatos"
          valor={opcoes.tamanhosReais}
          aoMudar={(v) => definir({ tamanhosReais: v, exageroTamanho: v ? 200 : 1 })}
        />

        <label className="deslizador">
          <span>
            Exagero dos tamanhos
            <strong>×{opcoes.exageroTamanho.toFixed(opcoes.tamanhosReais ? 0 : 1)}</strong>
          </span>
          <input
            type="range"
            min={opcoes.tamanhosReais ? 1 : 0.2}
            max={opcoes.tamanhosReais ? 3000 : 8}
            step={opcoes.tamanhosReais ? 1 : 0.1}
            value={opcoes.exageroTamanho}
            onChange={(e) => definir({ exageroTamanho: Number(e.target.value) })}
          />
        </label>
      </div>

      <div className="bloco">
        <h3>Ver</h3>
        <Interruptor
          rotulo="Brilho cinematográfico (bloom)"
          valor={opcoes.bloom}
          aoMudar={(v) => definir({ bloom: v })}
        />
        <Interruptor
          rotulo="Órbitas previstas"
          valor={opcoes.mostrarOrbitas}
          aoMudar={(v) => definir({ mostrarOrbitas: v })}
        />
        <p className="painel__nota">
          A elipse que cada corpo vai percorrer, calculada a partir da posição e da velocidade que
          tem neste instante. Muda em direto quando alteras uma massa ou uma velocidade.
        </p>
        <Interruptor
          rotulo="Trilhas do percurso já feito"
          valor={opcoes.mostrarTrilhas}
          aoMudar={(v) => definir({ mostrarTrilhas: v })}
        />
        <Interruptor
          rotulo="Nomes dos corpos"
          valor={opcoes.mostrarRotulos}
          aoMudar={(v) => definir({ mostrarRotulos: v })}
        />
        <Interruptor
          rotulo="Plano da eclíptica"
          valor={opcoes.mostrarPlanoEcliptica}
          aoMudar={(v) => definir({ mostrarPlanoEcliptica: v })}
        />
        <label className="deslizador">
          <span>
            Comprimento das trilhas<strong>{opcoes.comprimentoTrilha} pontos</strong>
          </span>
          <input
            type="range"
            min={100}
            max={4000}
            step={100}
            value={opcoes.comprimentoTrilha}
            onChange={(e) => definir({ comprimentoTrilha: Number(e.target.value) })}
          />
        </label>
      </div>

      <div className="bloco">
        <h3>Cutscenes e Google Veo</h3>
        <p className="painel__intro">
          Cada cenário abre com uma cutscene. Sem chave, é uma câmara 3D na própria simulação. Com
          uma chave Gemini, o app pede um clip ao Google Veo e mostra-o quando estiver pronto.
        </p>
        <Interruptor
          rotulo="Tentar gerar com Google Veo"
          valor={preferirVeo}
          aoMudar={definirPreferirVeo}
        />
        <label className="campo-chave">
          <span>Chave da API Gemini</span>
          <input
            type="password"
            value={chave}
            placeholder="AIza…"
            autoComplete="off"
            onChange={(e) => definirChave(e.target.value)}
          />
        </label>
        <div className="acoes">
          <button
            className="botao"
            onClick={() => {
              guardarChaveApi(chave);
              definirChaveGuardada(temChaveApi());
            }}
          >
            guardar chave
          </button>
          <button className="botao" onClick={() => iniciarCutscene()}>
            repetir cutscene
          </button>
        </div>
        <p className="painel__nota">
          {chaveGuardada
            ? 'Chave guardada neste browser. A geração consome créditos da tua conta Google.'
            : 'Sem chave: as cutscenes usam só a câmara 3D. Cria uma em aistudio.google.com.'}
        </p>
      </div>

      <div className="bloco">
        <h3>Física</h3>
        <Interruptor
          rotulo="Gravidade viaja à velocidade da luz"
          valor={atrasoDaGravidade}
          aoMudar={definirAtraso}
        />
        <p className="painel__nota">
          Com esta opção ligada, um corpo removido continua a atrair os outros até a notícia chegar.
          Desligada, a gravidade desaparece instantaneamente em todo o lado, que é o que a mecânica
          de Newton assume e a relatividade proíbe.
        </p>

        <Interruptor
          rotulo="Colisões fundem os corpos"
          valor={colisoes}
          aoMudar={definirColisoes}
        />
        <p className="painel__nota">
          Quando dois corpos se tocam, o maior absorve o menor conservando massa e momento linear.
        </p>
      </div>

      {instantaneo && (
        <div className="bloco">
          <h3>Diagnóstico numérico</h3>
          <dl className="grelha-dados">
            <div>
              <dt>Passo de integração</dt>
              <dd>{(instantaneo.passoDias * 24 * 60).toFixed(1)} min</dd>
            </div>
            <div>
              <dt>Passos por fotograma</dt>
              <dd>{instantaneo.passosUltimoQuadro}</dd>
            </div>
            <div>
              <dt>Ritmo medido</dt>
              <dd>{instantaneo.diasPorSegundoReal.toFixed(0)} dias/s</dd>
            </div>
            <div>
              <dt>Desvio de energia</dt>
              <dd>{instantaneo.desvioEnergia.toExponential(2)}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}

function Interruptor({
  rotulo,
  valor,
  aoMudar,
}: {
  rotulo: string;
  valor: boolean;
  aoMudar: (v: boolean) => void;
}) {
  return (
    <label className="interruptor">
      <input type="checkbox" checked={valor} onChange={(e) => aoMudar(e.target.checked)} />
      <span className="interruptor__caixa" aria-hidden="true" />
      <span>{rotulo}</span>
    </label>
  );
}
