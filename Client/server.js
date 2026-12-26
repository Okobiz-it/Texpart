process.env.NODE_ENV = "production";

const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

const dev = false;
const hostname = process.env.HOSTNAME || "0.0.0.0";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, dir: __dirname, hostname, port });
const handle = app.getRequestHandler();

let server;

app
  .prepare()
  .then(() => {
    server = createServer(async (req, res) => {
      try {
        const parsedUrl = parse(req.url, true);
        await handle(req, res, parsedUrl);
      } catch (err) {
        console.error("Error handling request:", req.url, err);
        res.statusCode = 500;
        res.end("Internal server error");
      }
    });

    server.listen(port, () => {
      console.log(`> Texpart Client ready on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start Texpart Client server:", err);
    process.exit(1);
  });

function shutdown(signal) {
  console.log(`> Received ${signal}, shutting down Texpart Client...`);
  if (server) {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  } else {
    process.exit(0);
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
