import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { before, beforeEach, after } from "node:test";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Message } from "../models/Message.js";
import { Conversation } from "../models/Conversation.js";

const freePort = () =>
  new Promise((resolve) => {
    const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); });
  });

// Throwaway local mongod on a free port with a temp dbpath. Needs `mongod` on PATH or MONGOD_BIN.
export async function startMongod() {
  const dir = await mkdtemp(join(tmpdir(), "w3-mongo-"));
  const port = await freePort();
  const proc = spawn(process.env.MONGOD_BIN || "mongod", ["--dbpath", dir, "--port", String(port), "--bind_ip", "127.0.0.1"], { stdio: ["ignore", "pipe", "pipe"] });
  await new Promise((resolve, reject) => {
    proc.once("error", (e) => reject(new Error(`cannot start mongod (set MONGOD_BIN): ${e.message}`)));
    proc.once("exit", (code) => reject(new Error(`mongod exited early with ${code}`)));
    proc.stdout.on("data", (d) => d.toString().includes("Waiting for connections") && resolve());
  });
  proc.removeAllListeners("exit");
  return {
    uri: `mongodb://127.0.0.1:${port}/w3_test`,
    stop: async () => {
      proc.kill("SIGTERM");
      await new Promise((r) => proc.once("exit", r));
      await rm(dir, { recursive: true, force: true });
    },
  };
}

// Registers hooks: one mongod per test file, empty collections before every test.
export function useMongo() {
  const ctx = {};
  before(async () => {
    ctx.mongod = await startMongod();
    ctx.uri = ctx.mongod.uri;
    await connectDB(ctx.uri);
    await Promise.all([Message.init(), Conversation.init()]);
  });
  beforeEach(async () => {
    if (mongoose.connection.readyState !== 1) await connectDB(ctx.uri);
    await Promise.all([Message.deleteMany({}), Conversation.deleteMany({})]);
  });
  after(async () => {
    await mongoose.disconnect();
    await ctx.mongod.stop();
  });
  return ctx;
}
