using UnityEngine;

/// <summary>
/// Stub mínimo do GameManager (singleton) até chegar o script completo.
/// Cria um GameObject vazio "GameManager" na cena e anexa este componente.
/// </summary>
public class GameManager : MonoBehaviour
{
    public static GameManager Instance { get; private set; }

    public int materiaEscura { get; private set; }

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

    public void AdicionarMateriaEscura(int quantidade)
    {
        materiaEscura += quantidade;
        Debug.Log($"Matéria Escura: {materiaEscura} (+{quantidade})");
    }
}
