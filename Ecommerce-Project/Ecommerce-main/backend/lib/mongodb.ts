import dns from "dns";
import mongoose from "mongoose";

function isLoopbackOnly(servers: string[]) {
  return (
    servers.length === 0 ||
    servers.every((s) => s === "127.0.0.1" || s === "::1")
  );
}

export function ensureAtlasSrvDns(uri: string) {
  if (!uri.startsWith("mongodb+srv://")) return;
  if (isLoopbackOnly(dns.getServers())) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }
  if (isLoopbackOnly(dns.promises.getServers())) {
    dns.promises.setServers(["8.8.8.8", "1.1.1.1"]);
  }
}

declare global {
  var mongoosePromiseMap: WeakMap<typeof mongoose, Promise<typeof mongoose>> | undefined;
}

const promiseMap =
  global.mongoosePromiseMap ??
  new WeakMap<typeof mongoose, Promise<typeof mongoose>>();
global.mongoosePromiseMap = promiseMap;

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables.");
  }

  let pending = promiseMap.get(mongoose);
  if (!pending) {
    ensureAtlasSrvDns(uri);
    pending = mongoose.connect(uri, {
      bufferCommands: false,
    });
    promiseMap.set(mongoose, pending);
  }

  try {
    await pending;
  } catch (error) {
    promiseMap.delete(mongoose);
    throw error;
  }

  return mongoose;
}
