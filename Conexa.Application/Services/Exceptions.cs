namespace Conexa.Application.Services
{
    public class RegraNegocioException(string mensagem) : Exception(mensagem);

    public class NaoEncontradoException(string mensagem) : Exception(mensagem);
}
