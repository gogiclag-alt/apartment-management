FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["ApartmentManagement.csproj", "./"]
RUN dotnet restore

COPY . .
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .

# Ensure wwwroot/uploads exists
RUN mkdir -p /app/wwwroot/uploads/apartments

# Copy initialization scripts
COPY ./scripts/init-db.sql /app/scripts/init-db.sql

ENTRYPOINT ["dotnet", "ApartmentManagement.dll"]
