const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "dist");
const host = "127.0.0.1";
const port = Number(process.env.PORT || 4173);
const mime = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

if (!fs.existsSync(path.join(root, "index.html"))) {
  console.error("Le dossier dist manque. Exécuter npm run build avant la démonstration.");
  process.exit(1);
}

http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, `http://${host}:${port}`).pathname);
  } catch {
    response.writeHead(400).end("Adresse invalide");
    return;
  }
  const candidate = path.resolve(root, `.${pathname}`);
  if (candidate !== root && !candidate.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403).end("Accès interdit");
    return;
  }
  const file = fs.existsSync(candidate) && fs.statSync(candidate).isFile()
    ? candidate
    : path.extname(candidate) ? null : path.join(root, "index.html");
  if (!file) {
    response.writeHead(404).end("Fichier introuvable");
    return;
  }
  response.setHeader("Content-Type", mime[path.extname(file).toLowerCase()] || "application/octet-stream");
  fs.createReadStream(file).pipe(response);
}).listen(port, host, () => {
  console.log(`RIVOX accessible sur http://${host}:${port}`);
});
