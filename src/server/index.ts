import { createServer } from "node:http";
import next from "next";
import { cleanupRooms } from "./rooms/room-store";
import { registerHandlers } from "./socket/register-handlers";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOST ?? "0.0.0.0";
const port = Number(process.env.PORT ?? 3000);

const app = next({ dev, hostname, port, ...(dev ? { webpack: true } : {}) });
const handle = app.getRequestHandler();

async function main(): Promise<void> {
  await app.prepare();

  const server = createServer((req, res) => {
    void handle(req, res);
  });

  if (dev) {
    const upgradeHandler = app.getUpgradeHandler();
    server.on("upgrade", (req, socket, head) => {
      if (req.url?.startsWith("/_next/")) {
        upgradeHandler(req, socket, head);
      }
    });
  }

  const io = registerHandlers(server);

  const cleanup = setInterval(() => cleanupRooms(), 30_000);
  cleanup.unref();

  server.listen(port, hostname, () => {
    console.log(`WCB server ready on http://${hostname}:${port}`);
  });

  const shutdown = (): void => {
    clearInterval(cleanup);
    io.close();
    server.close(() => process.exit(0));
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

void main();
