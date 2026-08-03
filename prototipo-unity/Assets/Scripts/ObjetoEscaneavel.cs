using UnityEngine;

/// <summary>
/// Stub mínimo para o scanner compilar até chegar o Script completo de ObjetoEscaneavel.
/// Anexar em Estação / Satélite / Detrito (com Collider na layer escaneável).
/// </summary>
public class ObjetoEscaneavel : MonoBehaviour
{
    [Header("Dados")]
    public string nomeObjeto = "Objeto";
    [TextArea] public string descricao = "";
    [TextArea] public string curiosidade = "";
    public int valorMateriaEscura = 10;

    [Header("Estado")]
    public bool foiEscaneado = false;

    public virtual void MarcarComoEscaneado()
    {
        foiEscaneado = true;
        Debug.Log($"Objeto marcado: {nomeObjeto}");
    }
}
