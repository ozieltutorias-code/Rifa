using UnityEngine;
using UnityEngine.UI;

/// <summary>
/// Gestor global do protótipo (singleton, persiste entre cenas).
/// Anexar num GameObject vazio chamado "GameManager".
/// </summary>
public class GameManager : MonoBehaviour
{
    public static GameManager Instance;

    [Header("=== Dados do Jogador ===")]
    public int materiaEscura = 0;
    public int creditosCientificos = 0;
    public int objetosEscaneados = 0;
    public string faseAtual = "Tutorial";

    [Header("=== Configurações ===")]
    public int dificuldade = 0; // 0 = Explorador (Criança), 1 = Astrônomo (Adulto)

    [Header("=== UI ===")]
    public Text textoMateriaEscura;
    public Text textoObjetosEscaneados;

    void Awake()
    {
        // Padrão Singleton
        if (Instance == null)
        {
            Instance = this;
            DontDestroyOnLoad(gameObject);
            CarregarDados();
        }
        else
        {
            Destroy(gameObject);
        }
    }

    // === MATÉRIA ESCURA ===
    public void AdicionarMateriaEscura(int quantidade)
    {
        materiaEscura += quantidade;
        objetosEscaneados++;
        AtualizarUI();
        SalvarDados();
        Debug.Log($"⭐ Matéria Escura: {materiaEscura} | Objetos: {objetosEscaneados}");
    }

    public bool GastarMateriaEscura(int quantidade)
    {
        if (materiaEscura >= quantidade)
        {
            materiaEscura -= quantidade;
            AtualizarUI();
            SalvarDados();
            return true;
        }
        return false;
    }

    // === DIFICULDADE ===
    public bool EModoExplorador()
    {
        return dificuldade == 0;
    }

    public bool EModoAstronomo()
    {
        return dificuldade == 1;
    }

    public void DefinirDificuldade(int modo)
    {
        dificuldade = modo;
        PlayerPrefs.SetInt("Dificuldade", modo);
        string nomeModo = modo == 0 ? "Explorador (Criança)" : "Astrônomo (Adulto)";
        Debug.Log($"🎮 Modo definido: {nomeModo}");
    }

    // === UI ===
    private void AtualizarUI()
    {
        if (textoMateriaEscura != null)
            textoMateriaEscura.text = $"⭐ {materiaEscura}";
        if (textoObjetosEscaneados != null)
            textoObjetosEscaneados.text = $"📖 {objetosEscaneados}";
    }

    // === SAVE / LOAD ===
    private void SalvarDados()
    {
        PlayerPrefs.SetInt("MateriaEscura", materiaEscura);
        PlayerPrefs.SetInt("ObjetosEscaneados", objetosEscaneados);
        PlayerPrefs.SetInt("CreditosCientificos", creditosCientificos);
        PlayerPrefs.Save();
    }

    private void CarregarDados()
    {
        materiaEscura = PlayerPrefs.GetInt("MateriaEscura", 0);
        objetosEscaneados = PlayerPrefs.GetInt("ObjetosEscaneados", 0);
        creditosCientificos = PlayerPrefs.GetInt("CreditosCientificos", 0);
        dificuldade = PlayerPrefs.GetInt("Dificuldade", 0);
        AtualizarUI();
    }
}
