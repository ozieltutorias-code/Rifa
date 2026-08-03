using UnityEngine;

/// <summary>
/// Stub mínimo da Enciclopédia até chegar o script completo.
/// Cria um GameObject "EnciclopediaManager" na cena e anexa este componente.
/// </summary>
public class EnciclopediaManager : MonoBehaviour
{
    public static EnciclopediaManager Instance { get; private set; }

    public int entradasDesbloqueadas { get; private set; }

    void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);
            return;
        }

        Instance = this;
        DontDestroyOnLoad(gameObject);
    }

    public void DesbloquearEntrada(ObjetoEscaneavel obj)
    {
        if (obj == null) return;
        entradasDesbloqueadas++;
        Debug.Log($"Enciclopédia: {obj.nomeObjeto} desbloqueado ({entradasDesbloqueadas} entradas)");
    }
}
