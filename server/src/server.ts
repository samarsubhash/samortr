import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { env } from "./config/env.js";

async function start() {
  try {
    if (!env.JWT_SECRET) {
      console.warn(
        "[notely-server] WARNING: JWT_SECRET is empty. Copy .env.example to server/.env and set a strong secret."
      );
    }

    await connectDatabase();

    const app = createApp();
    const server = app.listen(env.PORT, () => {
      console.log(
        `[notely-server] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
      );
    });

    const shutdown = async () => {
      server.close();
      await disconnectDatabase();
      process.exit(0);
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (err) {
    console.error("[notely-server] failed to start:", err);
    process.exit(1);
  }
}

void start();
