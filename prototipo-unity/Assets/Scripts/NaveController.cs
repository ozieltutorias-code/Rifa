using UnityEngine;

/// <summary>
/// Física de voo espacial da nave do jogador (Missão 0 / protótipo).
/// Anexar no objeto "Nave" com Rigidbody.
/// Unity 6+: usa linearVelocity / linearDamping / angularDamping.
/// </summary>
[RequireComponent(typeof(Rigidbody))]
public class NaveController : MonoBehaviour
{
    [Header("=== Configurações de Voo ===")]
    public float forcaAceleracao = 15f;
    public float forcaFreio = 20f;
    public float forcaRotacao = 100f;
    public float velocidadeMaxima = 50f;
    public float sensibilidadeMouse = 2f;

    [Header("=== Efeitos Visuais ===")]
    public ParticleSystem particulasMotor;
    public AudioSource somMotor;

    private Rigidbody rb;
    private float inputVertical;
    private float inputHorizontal;

    void Start()
    {
        rb = GetComponent<Rigidbody>();
        rb.useGravity = false; // No espaço não há gravidade padrão
        rb.linearDamping = 0.05f; // Leve atrito para a nave parar eventualmente
        rb.angularDamping = 0.5f; // Rotação para suavemente
    }

    void FixedUpdate()
    {
        // === CAPTURA DE INPUT ===
        inputVertical = Input.GetAxis("Vertical"); // W/S
        inputHorizontal = Input.GetAxis("Horizontal"); // A/D
        float mouseX = Input.GetAxis("Mouse X") * sensibilidadeMouse;
        float mouseY = Input.GetAxis("Mouse Y") * sensibilidadeMouse;

        // === ACELERAÇÃO ===
        if (inputVertical > 0.1f)
        {
            rb.AddForce(transform.forward * forcaAceleracao * inputVertical, ForceMode.Acceleration);
            AtivarEfeitosMotor(true);
        }
        else if (inputVertical < -0.1f)
        {
            // Ré com 50% da potência
            rb.AddForce(transform.forward * forcaAceleracao * inputVertical * 0.5f, ForceMode.Acceleration);
            AtivarEfeitosMotor(true);
        }
        else
        {
            AtivarEfeitosMotor(false);
        }

        // === FREIO (ESPAÇO) ===
        if (Input.GetKey(KeyCode.Space))
        {
            rb.linearVelocity = Vector3.Lerp(
                rb.linearVelocity,
                Vector3.zero,
                forcaFreio * Time.fixedDeltaTime
            );
            AtivarEfeitosMotor(true); // Partículas de freio
        }

        // === ROTAÇÃO (Teclado + Mouse) ===
        transform.Rotate(Vector3.up, -inputHorizontal * forcaRotacao * Time.fixedDeltaTime);
        transform.Rotate(Vector3.right, -mouseY * forcaRotacao * Time.fixedDeltaTime * 0.3f);
        transform.Rotate(Vector3.forward, -mouseX * forcaRotacao * Time.fixedDeltaTime * 0.2f); // Roll

        // === LIMITAR VELOCIDADE MÁXIMA ===
        if (rb.linearVelocity.magnitude > velocidadeMaxima)
        {
            rb.linearVelocity = rb.linearVelocity.normalized * velocidadeMaxima;
        }
    }

    private void AtivarEfeitosMotor(bool ativo)
    {
        if (particulasMotor != null)
        {
            if (ativo && !particulasMotor.isPlaying) particulasMotor.Play();
            if (!ativo && particulasMotor.isPlaying) particulasMotor.Stop();
        }

        if (somMotor != null)
        {
            somMotor.volume = ativo ? 0.5f : 0.1f;
        }
    }
}
