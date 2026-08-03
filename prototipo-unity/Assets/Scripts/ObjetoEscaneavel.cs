using UnityEngine;

/// <summary>
/// Objeto que pode ser escaneado (Estação, Satélite, Detrito, planetas…).
/// Anexar em qualquer objeto do cenário com Collider na layer escaneável.
/// </summary>
public class ObjetoEscaneavel : MonoBehaviour
{
    [Header("=== Identificação ===")]
    public string nomeObjeto = "Objeto Desconhecido";
    public string idEnciclopedia = "obj_001";

    [Header("=== Conteúdo Educativo ===")]
    [TextArea(3, 8)]
    public string descricao = "Descrição científica deste objeto.";

    [TextArea(2, 5)]
    public string curiosidade = "Uma curiosidade interessante sobre este objeto.";

    [Header("=== Recompensa ===")]
    public int valorMateriaEscura = 10;

    [Header("=== Visual ===")]
    public Color corNaoEscaneado = new Color(0f, 0.8f, 1f); // Ciano brilhante
    public Color corEscaneado = new Color(0.2f, 0.8f, 0.2f); // Verde

    [Header("=== Estado ===")]
    public bool foiEscaneado = false;

    private Renderer objRenderer;
    private Material materialOriginal;

    void Start()
    {
        objRenderer = GetComponent<Renderer>();
        if (objRenderer != null)
        {
            materialOriginal = objRenderer.material;
            if (!foiEscaneado)
            {
                // Brilho para indicar que pode ser escaneado
                objRenderer.material.color = corNaoEscaneado;
                objRenderer.material.EnableKeyword("_EMISSION");
                objRenderer.material.SetColor("_EmissionColor", corNaoEscaneado * 0.3f);
            }
        }
    }

    public void MarcarComoEscaneado()
    {
        foiEscaneado = true;
        if (objRenderer != null)
        {
            objRenderer.material.color = corEscaneado;
            objRenderer.material.SetColor("_EmissionColor", corEscaneado * 0.2f);
        }
    }
}
