namespace HospitalSystem.API.Middleware
{
    public class ForcePasswordChangeMiddleware
    {
        private readonly RequestDelegate _next;

        public ForcePasswordChangeMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            if (context.User.Identity?.IsAuthenticated == true)
            {
                var path = context.Request.Path.Value?.ToLower();

                if (path != null && !path.Contains("/api/auth/change-password"))
                {
                    var mustChangeClaim = context.User.FindFirst("MustChangePassword")?.Value;

                    if (bool.TryParse(mustChangeClaim, out bool mustChange) && mustChange)
                    {
                        context.Response.StatusCode = StatusCodes.Status403Forbidden;
                        await context.Response.WriteAsJsonAsync(new { Message = "You must change your password to access this resource." });
                        return;
                    }
                }
            }

            await _next(context);
        }
    }
}
