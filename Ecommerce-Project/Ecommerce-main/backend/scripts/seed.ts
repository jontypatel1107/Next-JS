import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { ensureAtlasSrvDns } from "../lib/mongodb";
import { User } from "../models/User";
import { Product } from "../models/Product";

function loadEnvLocal() {
  const candidates = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), ".env"),
    path.resolve(__dirname, "..", ".env"),
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const content = fs.readFileSync(envPath, "utf-8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const rawValue = trimmed.slice(eqIndex + 1).trim();
      const value = rawValue.replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

async function seed() {
  loadEnvLocal();

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Set it in .env.local before running the seed script.");
  }

  ensureAtlasSrvDns(uri);
  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");

  // Seed Admin and Demo User
  const adminEmail = "admin@koraandloom.test";
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  await User.findOneAndUpdate(
    { email: adminEmail },
    {
      name: "Kora & Loom Admin",
      email: adminEmail,
      password: adminPasswordHash,
      role: "ADMIN",
    },
    { upsert: true, new: true }
  );

  const userEmail = "user@koraandloom.test";
  const userPasswordHash = await bcrypt.hash("User@123", 10);
  await User.findOneAndUpdate(
    { email: userEmail },
    {
      name: "Demo Shopper",
      email: userEmail,
      password: userPasswordHash,
      role: "USER",
    },
    { upsert: true, new: true }
  );
  console.log("Seeded admin (admin@koraandloom.test) and demo user (user@koraandloom.test).");

  // Seed Products
  const dataPath = path.resolve(__dirname, "..", "data", "product.json");
  const rawProducts = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
  const seededNames = rawProducts.map((p: { name: string }) => p.name);

  // Deactivate any older products not in the current luxury clothing dataset
  await Product.updateMany(
    { name: { $nin: seededNames } },
    { $set: { isActive: false } }
  );

  let createdOrUpdated = 0;
  const baseTime = Date.now();
  for (const [idx, item] of rawProducts.entries()) {
    // Stagger createdAt in reverse index order so default "newest" sort preserves the mixed catalog order
    const staggeredCreatedAt = new Date(baseTime - idx * 60_000);
    await Product.findOneAndUpdate(
      { name: item.name },
      {
        $set: {
          description: item.description,
          price: item.price,
          stock: item.stock,
          category: item.category.toLowerCase(),
          subCategory: item.subCategory.toLowerCase(),
          brand: item.brand,
          images: item.images,
          variants: item.variants,
          isActive: item.isActive ?? true,
          createdAt: staggeredCreatedAt,
        },
        $setOnInsert: {
          rating: item.rating ?? 0,
          numReviews: item.numReviews ?? 0,
        },
      },
      { upsert: true, new: true, timestamps: false }
    );
    createdOrUpdated++;
  }

  console.log(`Seeded ${createdOrUpdated} products from data/product.json.`);
  await mongoose.disconnect();
  console.log("Done.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
