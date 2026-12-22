# Build stage
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src
COPY NovaDash.Api/NovaDash.Api.csproj NovaDash.Api/
RUN dotnet restore NovaDash.Api/NovaDash.Api.csproj
COPY NovaDash.Api/ NovaDash.Api/
RUN dotnet publish NovaDash.Api/NovaDash.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "NovaDash.Api.dll"]
