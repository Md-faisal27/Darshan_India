import "../lib/env";
import crypto from "node:crypto";
import { INITIAL_CITIES } from "@/data/cities";
import { INITIAL_LANDMARKS } from "@/data/landmarks";
import { INITIAL_PASS_PRODUCTS } from "@/data/products";
import { todayIsoDate } from "@/lib/passes";
import { defaultPreferences } from "@/lib/store";
import { hashPassword } from "../lib/passwords";
import { seedCmsMongoIfNeeded } from "../repositories/cmsStore";
import { connectMongo, disconnectMongo } from "./mongo";
import {
  CityModel,
  LandmarkModel,
  PassProductModel,
  UserModel,
} from "../models";

function buildStaffUsers() {
  const now = Date.now();
  const isoAgo = (hours: number) => new Date(now - hours * 3600_000).toISOString();
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@darshan.app").trim().toLowerCase();
  const editorEmail = (process.env.EDITOR_EMAIL || "editor@darshan.app").trim().toLowerCase();
  const adminPw = process.env.ADMIN_PASSWORD?.trim();
  const editorPw = process.env.EDITOR_PASSWORD?.trim();

  return [
    {
      id: "usr_admin",
      email: adminEmail,
      phone: "+919800000001",
      display_name: "Darshan Admin",
      role: "admin" as const,
      auth_provider: adminPw ? ("email" as const) : ("google" as const),
      password_hash: adminPw ? hashPassword(adminPw) : null,
      token_version: 0,
      guest_questions_used: 0,
      guest_narrations_previewed: 0,
      daily_questions_used: 0,
      daily_questions_date: todayIsoDate(),
      preferences: { ...defaultPreferences(), onboarding_completed: true, dpdp_consent_at: isoAgo(240) },
      created_at: isoAgo(720),
    },
    {
      id: "usr_editor",
      email: editorEmail,
      phone: "+919800000002",
      display_name: "Priya Sharma (Editor)",
      role: "editor" as const,
      auth_provider: editorPw ? ("email" as const) : ("google" as const),
      password_hash: editorPw ? hashPassword(editorPw) : null,
      token_version: 0,
      guest_questions_used: 0,
      guest_narrations_previewed: 0,
      daily_questions_used: 0,
      daily_questions_date: todayIsoDate(),
      preferences: { ...defaultPreferences(), onboarding_completed: true, dpdp_consent_at: isoAgo(200) },
      created_at: isoAgo(600),
    },
  ];
}

export async function seedMongoIfNeeded(forceUpsertCatalog = false): Promise<void> {
  await Promise.all([
    UserModel.syncIndexes(),
    CityModel.syncIndexes(),
    LandmarkModel.syncIndexes(),
    PassProductModel.syncIndexes(),
  ]);

  const cityCount = await CityModel.countDocuments();
  if (forceUpsertCatalog || cityCount === 0) {
    for (const city of INITIAL_CITIES) {
      await CityModel.updateOne({ slug: city.slug }, { $set: city }, { upsert: true });
    }
  }

  const productCount = await PassProductModel.countDocuments();
  if (forceUpsertCatalog || productCount === 0) {
    for (const product of INITIAL_PASS_PRODUCTS) {
      await PassProductModel.updateOne({ code: product.code }, { $set: product }, { upsert: true });
    }
  }

  const landmarkCount = await LandmarkModel.countDocuments();
  if (forceUpsertCatalog || landmarkCount === 0) {
    for (const lm of INITIAL_LANDMARKS) {
      await LandmarkModel.updateOne(
        { id: lm.id },
        {
          $setOnInsert: {
            ...lm,
            location: {
              type: "Point",
              coordinates: [lm.lng, lm.lat],
            },
          },
        },
        { upsert: true }
      );
    }
  }

  for (const staff of buildStaffUsers()) {
    await UserModel.updateOne({ id: staff.id }, { $setOnInsert: staff }, { upsert: true });
    if (staff.password_hash) {
      await UserModel.updateOne(
        { id: staff.id, password_hash: null },
        {
          $set: {
            email: staff.email,
            auth_provider: "email",
            password_hash: staff.password_hash,
            token_version: crypto.randomInt(1, 1_000_000),
          },
        }
      );
    }
  }

  await seedCmsMongoIfNeeded();
}

// Standalone CLI execution: `npm run db:seed`
const isDirectRun =
  typeof process.argv[1] === "string" &&
  /seed\.(ts|js|mjs)$/.test(process.argv[1]);

if (isDirectRun) {
  (async () => {
    await connectMongo();
    await seedMongoIfNeeded(true);
    const counts = {
      cities: await CityModel.countDocuments(),
      landmarks: await LandmarkModel.countDocuments(),
      products: await PassProductModel.countDocuments(),
      users: await UserModel.countDocuments(),
    };
    console.log("[MongoDB Seed] Complete:", counts);
    await disconnectMongo();
  })().catch(async (err) => {
    console.error("[MongoDB Seed] Failed:", err);
    await disconnectMongo().catch(() => undefined);
    process.exit(1);
  });
}
