using UnityEngine;
using UnityEngine.UI;

/// <summary>
/// Scanner científico (Missão 0 · Parte 3).
/// Anexar na Main Camera. Segurar E sobre um ObjetoEscaneavel (~2s).
/// </summary>
public class SistemaDeEscaneamento : MonoBehaviour
{
    [Header("=== Configurações do Scanner ===")]
    public float alcanceMaximo = 100f;
    public float tempoParaEscanear = 2f;
    public LayerMask camadaEscaneavel;

    [Header("=== UI do Scanner ===")]
    public Image barraDeProgressoUI;
    public GameObject painelDeInformacoes;
    public Text textoNomeObjeto;
    public Text textoDescricao;
    public Text textoCuriosidade;
    public GameObject indicadorMira; // Um círculo no centro da tela

    [Header("=== Feedback ===")]
    public AudioSource somEscaneando;
    public AudioSource somEscaneamentoCompleto;

    private float progressoAtual = 0f;
    private ObjetoEscaneavel objetoAtual;

    void Update()
    {
        // Lança um raio do centro da tela para frente
        Ray ray = Camera.main.ScreenPointToRay(new Vector3(Screen.width / 2f, Screen.height / 2f, 0));
        RaycastHit hit;

        if (Physics.Raycast(ray, out hit, alcanceMaximo, camadaEscaneavel))
        {
            ObjetoEscaneavel obj = hit.collider.GetComponent<ObjetoEscaneavel>();

            if (obj != null && !obj.foiEscaneado)
            {
                // Mostra indicador de mira
                if (indicadorMira != null) indicadorMira.SetActive(true);

                // Mostra nome do objeto
                if (textoNomeObjeto != null)
                {
                    textoNomeObjeto.text = obj.nomeObjeto;
                    textoNomeObjeto.gameObject.SetActive(true);
                }

                // Jogador segura E para escanear
                if (Input.GetKey(KeyCode.E))
                {
                    if (objetoAtual != obj)
                    {
                        progressoAtual = 0f;
                        objetoAtual = obj;
                    }

                    progressoAtual += Time.deltaTime;

                    // Atualiza barra de progresso
                    if (barraDeProgressoUI != null)
                    {
                        barraDeProgressoUI.fillAmount = progressoAtual / tempoParaEscanear;
                        barraDeProgressoUI.gameObject.SetActive(true);
                    }

                    // Som de escaneamento
                    if (somEscaneando != null && !somEscaneando.isPlaying)
                        somEscaneando.Play();

                    // ESCANEAMENTO COMPLETO!
                    if (progressoAtual >= tempoParaEscanear)
                    {
                        CompletarEscaneamento(obj);
                        progressoAtual = 0f;
                    }
                }
                else
                {
                    // Solto o botão — progresso diminui
                    progressoAtual -= Time.deltaTime * 2f;
                    progressoAtual = Mathf.Max(0, progressoAtual);

                    if (somEscaneando != null && somEscaneando.isPlaying)
                        somEscaneando.Stop();
                }
            }
            else
            {
                ResetarScanner();
            }
        }
        else
        {
            ResetarScanner();
        }

        // Atualiza barra visual
        if (barraDeProgressoUI != null)
        {
            barraDeProgressoUI.fillAmount = progressoAtual / tempoParaEscanear;
        }
    }

    private void CompletarEscaneamento(ObjetoEscaneavel obj)
    {
        obj.foiEscaneado = true;
        obj.MarcarComoEscaneado();

        // Adiciona Matéria Escura
        GameManager.Instance.AdicionarMateriaEscura(obj.valorMateriaEscura);

        // Desbloqueia na Enciclopédia
        EnciclopediaManager.Instance.DesbloquearEntrada(obj);

        // Mostra painel de informações
        MostrarDados(obj);

        // Som de sucesso
        if (somEscaneando != null) somEscaneando.Stop();
        if (somEscaneamentoCompleto != null) somEscaneamentoCompleto.Play();

        Debug.Log($"✅ Escaneado: {obj.nomeObjeto} | +{obj.valorMateriaEscura} Matéria Escura");
    }

    private void MostrarDados(ObjetoEscaneavel obj)
    {
        if (painelDeInformacoes != null)
        {
            painelDeInformacoes.SetActive(true);
            if (textoNomeObjeto != null) textoNomeObjeto.text = obj.nomeObjeto;
            if (textoDescricao != null) textoDescricao.text = obj.descricao;
            if (textoCuriosidade != null) textoCuriosidade.text = "💡 " + obj.curiosidade;

            // Esconde o painel após 8 segundos
            Invoke(nameof(EsconderPainel), 8f);
        }
    }

    private void EsconderPainel()
    {
        if (painelDeInformacoes != null) painelDeInformacoes.SetActive(false);
    }

    private void ResetarScanner()
    {
        if (indicadorMira != null) indicadorMira.SetActive(false);
        if (textoNomeObjeto != null) textoNomeObjeto.gameObject.SetActive(false);
        if (barraDeProgressoUI != null) barraDeProgressoUI.gameObject.SetActive(false);
        if (somEscaneando != null && somEscaneando.isPlaying) somEscaneando.Stop();
        progressoAtual -= Time.deltaTime * 3f;
        progressoAtual = Mathf.Max(0, progressoAtual);
    }
}
