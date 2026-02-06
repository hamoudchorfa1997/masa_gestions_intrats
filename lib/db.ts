import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI || "";

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local",
  );
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// Retry configuration for transient failures
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

function isTransientError(error: any): boolean {
  // Transient DNS and network errors
  const transientErrors = [
    "ESERVFAIL",
    "ENOTFOUND",
    "ECONNREFUSED",
    "ECONNRESET",
    "ETIMEDOUT",
  ];
  return transientErrors.includes(error?.code);
}

async function connectWithRetry(attempt = 1): Promise<typeof mongoose> {
  try {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      // Connection pooling optimization
      maxPoolSize: 10,
      minPoolSize: 2,
      maxIdleTimeMS: 45000,
      retryWrites: true,
      retryReads: true,
      // DNS settings
      familySort: "ipv4First",
    };

    return await mongoose.connect(MONGODB_URI, opts);
  } catch (error: any) {
    if (isTransientError(error) && attempt < MAX_RETRIES) {
      console.warn(
        `Database connection failed (attempt ${attempt}/${MAX_RETRIES}): ${error.code} - ${error.message}. Retrying in ${RETRY_DELAY_MS}ms...`,
      );
      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_DELAY_MS * attempt),
      );
      return connectWithRetry(attempt + 1);
    }
    throw error;
  }
}

async function dbConnect() {
  if (!cached) {
    throw new Error("Cached mongoose connection not initialized");
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = connectWithRetry();
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default dbConnect;
