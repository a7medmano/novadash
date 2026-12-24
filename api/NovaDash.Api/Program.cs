using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi;
using NovaDash.Api.Data;
using NovaDash.Api.Endpoints;
using NovaDash.Api.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Render routes traffic to $PORT; everywhere else 8080.
var port = Environment.GetEnvironmentVariable("PORT") ?? "8080";
builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

var connectionString = Database.ConnectionString(builder.Configuration);
builder.Services.AddDbContext<NovaDashDbContext>(options =>
    options.UseNpgsql(connectionString, npgsql =>
    {
        npgsql.MigrationsHistoryTable("__ef_migrations_history", Database.Schema);
        npgsql.EnableRetryOnFailure();
    }));

var origins = (Environment.GetEnvironmentVariable("CORS_ORIGINS")
               ?? "https://novadash-ng.vercel.app,http://localhost:4200,http://localhost:4310")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod()));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "NovaDash API",
        Version = "v1",
        Description = "Read API for the NovaDash analytics dashboard: users, posts, todos, products and carts, plus the aggregated figures the dashboard shows. ASP.NET Core 11 on PostgreSQL through EF Core.",
    });
    options.SupportNonNullableReferenceTypes();
});

builder.Services.AddSingleton<IStorageProbe>(_ => new NpgsqlStorageProbe(connectionString));
builder.Services.AddProblemResponses();

var app = builder.Build();

// First: every request gets an id, and every answer says what it was.
app.UseRequestId();

// Response headers every browser should see on every answer. These APIs return JSON, so the content
// policy can be strict; Swagger UI is exempt because it needs its own scripts.
app.Use(async (ctx, next) =>
{
    var h = ctx.Response.Headers;
    h["X-Content-Type-Options"] = "nosniff";
    h["Referrer-Policy"] = "no-referrer";
    h["X-Frame-Options"] = "DENY";
    h["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
    if (!ctx.Request.Path.StartsWithSegments("/swagger"))
        h["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
    await next();
});


// HEAD behaves like GET, control characters are refused, every failure leaves as a problem document.
app.UseProblemResponses();
app.UseRouting();

app.UseCors();
// The OpenAPI document lists every endpoint, schema and parameter, so production does
// not serve it: set ALLOW_SWAGGER=true (or run in Development) when you need it.
var serveSwagger = app.Environment.IsDevelopment()
    || string.Equals(Environment.GetEnvironmentVariable("ALLOW_SWAGGER"), "true", StringComparison.OrdinalIgnoreCase);
if (serveSwagger)
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "NovaDash API v1");
        options.DocumentTitle = "NovaDash API";
    });
}

app.MapGet("/", () => Results.Ok(new { name = "NovaDash API", status = "up" })).ExcludeFromDescription();
// /health and /api/health both ask the database, so a monitor sees a 503 when storage is gone.
app.MapHealth(Database.Schema);

app.MapUsersEndpoints();
app.MapPostsEndpoints();
app.MapTodosEndpoints();
app.MapProductsEndpoints();
app.MapCartsEndpoints();
app.MapStatsEndpoints();

// Unknown routes answer with a problem document, but a *known* route with the wrong method
// must keep answering 405 with Allow: a catch-all endpoint shadows the method check, so the
// 404 is written by middleware after routing instead of by a fallback endpoint.
app.Use(async (ctx, next) =>
{
    await next();
    if (ctx.Response.StatusCode == StatusCodes.Status404NotFound && !ctx.Response.HasStarted && ctx.GetEndpoint() is null)
    {
        // Written directly: WriteAsJsonAsync overwrites the content type with application/json,
        // and a problem document has to say application/problem+json.
        ctx.Response.ContentType = "application/problem+json";
        await ctx.Response.WriteAsync(System.Text.Json.JsonSerializer.Serialize(new
        {
            type = "https://tools.ietf.org/html/rfc9110#section-15.5.5",
            title = "Not found",
            status = StatusCodes.Status404NotFound,
            detail = $"No endpoint matches {ctx.Request.Method} {ctx.Request.Path}.",
            instance = ctx.Request.Path.Value,
            traceId = ctx.TraceIdentifier
        }));
    }
});

await Database.BootstrapAsync(app.Services, app.Logger);

app.Run();
