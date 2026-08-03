using UnityEngine;
using System.Collections.Generic;

/// <summary>
/// Enciclopédia Galáctica — desbloqueio de entradas ao escanear.
/// Anexar no mesmo objeto "GameManager" ou num objeto separado.
/// </summary>
public class EnciclopediaManager : MonoBehaviour
{
    public static EnciclopediaManager Instance;

    [Header("=== Dados ===")]
    public List<string> entradasDesbloqueadas = new List<string>();
    public int totalEntradasPossiveis = 50; // Total de objetos no jogo

    void Awake()
    {
        if (Instance == null)
        {
            Instance = this;
            DontDestroyOnLoad(gameObject);
            CarregarEnciclopedia();
        }
        else
        {
            Destroy(gameObject);
        }
    }

    public void DesbloquearEntrada(ObjetoEscaneavel obj)
    {
        if (!entradasDesbloqueadas.Contains(obj.idEnciclopedia))
        {
            entradasDesbloqueadas.Add(obj.idEnciclopedia);
            SalvarEnciclopedia();
            Debug.Log($"📖 Nova entrada na Enciclopédia: {obj.nomeObjeto} ({entradasDesbloqueadas.Count}/{totalEntradasPossiveis})");
        }
    }

    public bool JaFoiDesbloqueado(string id)
    {
        return entradasDesbloqueadas.Contains(id);
    }

    public float PorcentagemCompleta()
    {
        return (float)entradasDesbloqueadas.Count / totalEntradasPossiveis * 100f;
    }

    private void SalvarEnciclopedia()
    {
        // Salva a lista separada por vírgulas
        string dados = string.Join(",", entradasDesbloqueadas);
        PlayerPrefs.SetString("Enciclopedia", dados);
        PlayerPrefs.Save();
    }

    private void CarregarEnciclopedia()
    {
        string dados = PlayerPrefs.GetString("Enciclopedia", "");
        if (!string.IsNullOrEmpty(dados))
        {
            entradasDesbloqueadas = new List<string>(dados.Split(','));
        }
    }
}
