import http from "node:http";
import { Server } from "socket.io";
import { app } from "./app";
import { connectDatabase } from "./config/database";
import { env } from "./config/env";
import { configureSockets } from "./sockets/chat.socket";
import { setSocketServer } from "./services/socketHub";
import { logger } from "./utils/logger";

async function start() {
  await connectDatabase();
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: env.CLIENT_URL, credentials: true }, maxHttpBufferSize: 1e6 });
  setSocketServer(io);
  configureSockets(io);
  server.listen(env.PORT, () => logger.info({ port: env.PORT }, "NestMate API listening"));

  const shutdown = (signal: string) => {
    logger.info({ signal }, "Shutting down");
    io.close();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((error) => {
  logger.error({ err: error }, "API failed to start");
  process.exit(1);
});
