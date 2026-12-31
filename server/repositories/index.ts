import { connectMongo, getMongoConnectionState, isMongoConfigured } from "../db/mongo";
import { seedMongoIfNeeded } from "../db/seed";
import { jsonRepository } from "./jsonStore";
import { mongoRepository } from "./mongoStore";
import type { DataRepository } from "./types";

let activeRepo: DataRepository = jsonRepository;

export async function initDatabase(): Promise<DataRepository> {
  if (isMongoConfigured()) {
    await connectMongo();
    await seedMongoIfNeeded(false);
    activeRepo = mongoRepository;
    return activeRepo;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "MONGODB_URI is required in production. Set MONGODB_URI in your environment."
    );
  }

  console.warn(
    "[Database] MONGODB_URI is not set — using local JSON fallback (.data/wayvoice.json). Set MONGODB_URI in .env.local to use MongoDB."
  );
  activeRepo = jsonRepository;
  return activeRepo;
}

export function getRepo(): DataRepository {
  return activeRepo;
}

export function getDatabaseHealth(): {
  backend: "mongodb" | "json";
  status: "connected" | "connecting" | "disconnected" | "local-fallback";
} {
  if (activeRepo.backend === "mongodb") {
    return { backend: "mongodb", status: getMongoConnectionState() };
  }
  return { backend: "json", status: "local-fallback" };
}
