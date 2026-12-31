import mongoose, { Mongoose } from "mongoose";

import logger from "./logger";
import "@/database";

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is not defined");
}

// Server actions are stateless and don't retain MongoDB connections—use caching to optimize
interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var mongoose: MongooseCache;
}

let cached = global.mongoose;

// Next.js functions can run multiple times (especially in dev); without caching, this may exhaust DB connections.
// Using a singleton pattern ensures a single shared DB connection
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const dbConnect = async (): Promise<Mongoose> => {
  if (cached.conn) {
    logger.info("Using existing mongoose connection");
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        dbName: "Bluedit",
      })
      .then(async (result) => {
        // Creates the collections and indexes. On a new database that would
        // otherwise run next to the first sign-up and make its transaction fail.
        await Promise.allSettled(
          Object.values(result.models).map((model) => model.init())
        );
        logger.info("Connected to MongoDB");
        return result;
      })
      .catch((error) => {
        // Otherwise every later request would get this same failure back, even
        // after the database is reachable again.
        cached.promise = null;
        logger.error({ err: error }, "Error connecting to MongoDB");
        throw error;
      });
  }

  cached.conn = await cached.promise;

  return cached.conn;
};

export default dbConnect;
