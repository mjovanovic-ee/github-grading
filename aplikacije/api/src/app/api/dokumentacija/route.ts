// Swagger UI stranica za pregled i isprobavanje API-ja.
const STRANICA = `<!doctype html>
<html lang="sr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Dokumentacija API-ja - Ocenjivanje projekata</title>
    <link rel="stylesheet" href="/api/dokumentacija/staticki/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="/api/dokumentacija/staticki/swagger-ui-bundle.js"></script>
    <script>
      window.ui = SwaggerUIBundle({
        url: "/api/dokumentacija/openapi.json",
        dom_id: "#swagger-ui",
        persistAuthorization: true,
        displayRequestDuration: true,
        tryItOutEnabled: true,
      });
    </script>
  </body>
</html>`;

export function GET() {
  return new Response(STRANICA, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
