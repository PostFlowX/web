import path from "node:path";
import Fastify from "fastify";
import fastifyView from "@fastify/view";
import ejs from "ejs";
import { executePing } from "./gateway.js";

const app = Fastify({ logger: true });

await app.register(fastifyView, {
    engine: { ejs },
  root: path.join(import.meta.dirname, "..", "views"),   // applies in src/ and in dist/
});

//TODO: Server log machen
app.get("/", async (_req, reply) => {
  const serverStatus = await executePing("DEST_IPCG_SERVER");
  const dbStatus = await executePing("DEST_DATABASE");
  console.log("Server", serverStatus, "DB", dbStatus); //quick debug msg

  return reply.view("index.ejs", {
    status: { web: "ok", serverStatus, db: dbStatus }
  });
});

app.get("/healthz", async () => ({ web: "ok" }));
//app.get("/", async (_req, reply) =>
//    reply.view("index.ejs", { status: { web: "ok", server: "unknown", db: "unknown" } }));

await app.listen({ port: Number(process.env.PORT ?? 8080), host: process.env.HOST ?? "127.0.0.1" });