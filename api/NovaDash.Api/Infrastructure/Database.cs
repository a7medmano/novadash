using Microsoft.EntityFrameworkCore;
using Npgsql;
using NovaDash.Api.Data;

namespace NovaDash.Api.Infrastructure;

public static class Database
{
    /// <summary>Schema this service owns. Every table it creates lives here and nothing outside it is touched.</summary>
    public static string Schema { get; } =
        (Environment.GetEnvironmentVariable("NOVADASH_SCHEMA") is { Length: > 0 } s && IsValid(s)) ? s : "novadash";

    private static bool IsValid(string schema) => System.Text.RegularExpressions.Regex.IsMatch(schema, "^[a-z_][a-z0-9_]{0,62}$");

    public static string ConnectionString(IConfiguration config)
    {
        var raw = config.GetConnectionString("Default")
                  ?? Environment.GetEnvironmentVariable("DATABASE_URL")
                  ?? throw new InvalidOperationException("No database configured. Set ConnectionStrings__Default or DATABASE_URL.");
        return Normalize(raw, Schema);
    }

    /// <summary>Turns a Render-style URL or a key/value string into a connection pinned to <paramref name="schema"/>.</summary>
    public static string Normalize(string raw, string schema)
    {
        var builder = raw.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase) ||
                      raw.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase)
            ? FromUri(raw)
            : new NpgsqlConnectionStringBuilder(raw);

        // The service is pinned to its own schema so no statement can reach the shared public schema.
        builder.SearchPath = schema;
        if (builder.Host is not ("localhost" or "127.0.0.1") && builder.SslMode == SslMode.Disable)
        {
            builder.SslMode = SslMode.Require;
        }

        builder.ApplicationName = "novadash-api";
        return builder.ConnectionString;
    }

    private static NpgsqlConnectionStringBuilder FromUri(string raw)
    {
        var uri = new Uri(raw);
        var userInfo = uri.UserInfo.Split(':', 2);
        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Username = Uri.UnescapeDataString(userInfo[0]),
            Password = userInfo.Length > 1 ? Uri.UnescapeDataString(userInfo[1]) : string.Empty,
            Database = uri.AbsolutePath.TrimStart('/'),
        };

        foreach (var pair in uri.Query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            var kv = pair.Split('=', 2);
            var key = Uri.UnescapeDataString(kv[0]);
            var value = kv.Length > 1 ? Uri.UnescapeDataString(kv[1]) : string.Empty;
            if (key.Equals("sslmode", StringComparison.OrdinalIgnoreCase) && Enum.TryParse<SslMode>(value, true, out var mode))
            {
                builder.SslMode = mode;
            }
        }

        return builder;
    }

    public static async Task BootstrapAsync(IServiceProvider services, ILogger logger, CancellationToken ct = default)
    {
        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<NovaDashDbContext>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();

        // 1. Make sure this service's schema exists. CREATE SCHEMA never touches existing tables.
        // Schema is validated by IsValid() above, so the identifier cannot carry SQL.
#pragma warning disable EF1003 // identifier, not user input
        await db.Database.ExecuteSqlRawAsync("CREATE SCHEMA IF NOT EXISTS \"" + Schema + "\"", ct);
#pragma warning restore EF1003

        // 2. Refuse to continue unless the session really resolves to our own schema.
        {
            var conn = db.Database.GetDbConnection();
            await db.Database.OpenConnectionAsync(ct);
            await using var cmd = conn.CreateCommand();
            cmd.CommandText = "SELECT current_schema()";
            var current = (string?)await cmd.ExecuteScalarAsync(ct);
            await db.Database.CloseConnectionAsync();
            if (!string.Equals(current, Schema, StringComparison.Ordinal))
            {
                throw new InvalidOperationException(
                    $"Refusing to start: current_schema() is '{current}', expected '{Schema}'. " +
                    "Migrations and seeding only ever run inside the NovaDash schema.");
            }
            logger.LogInformation("Connected. current_schema() = {Schema}", current);
        }

        // 3. Migrate, unless explicitly disabled.
        if (!string.Equals(config["MIGRATE_ON_STARTUP"], "false", StringComparison.OrdinalIgnoreCase))
        {
            await db.Database.MigrateAsync(ct);
            logger.LogInformation("Migrations applied.");
        }

        // 4. Seed a realistic data set once.
        await SeedData.SeedAsync(db, logger, ct);
    }
}
