import mongoose, { type Mongoose } from "mongoose";

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

// Extend the Node global scope so the cached connection survives Next.js HMR reloads in development.
declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis.mongooseCache) {
  globalThis.mongooseCache = cached;
}

/**
 * Establishes and caches a Mongoose connection to MongoDB.
 * Reuses an existing connection across hot reloads in development and across
 * warm invocations in serverless/production environments.
 */
export async function connectToDatabase(): Promise<Mongoose> {
  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    throw new Error(
      "Please define the MONGODB_URI environment variable inside .env.local"
    );
  }

  // Return the active connection immediately if already established.
  if (cached.conn) {
    return cached.conn;
  }

  // Share a single in-flight connection promise to avoid opening duplicate connections concurrently.
  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(mongodbUri, opts);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset the cached promise on failure so future calls can retry connecting.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default connectToDatabase;
