using Conexa.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace Conexa.API.Middlewares
{
    /// <summary>Converte exceções de negócio em respostas HTTP (ProblemDetails).</summary>
    public class TratamentoErrosMiddleware(RequestDelegate next)
    {
        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await next(context);
            }
            catch (NaoEncontradoException ex)
            {
                await EscreverAsync(context, StatusCodes.Status404NotFound, ex.Message);
            }
            catch (RegraNegocioException ex)
            {
                await EscreverAsync(context, StatusCodes.Status400BadRequest, ex.Message);
            }
        }

        private static Task EscreverAsync(HttpContext context, int status, string mensagem)
        {
            context.Response.StatusCode = status;
            return context.Response.WriteAsJsonAsync(new ProblemDetails { Status = status, Title = mensagem });
        }
    }
}
