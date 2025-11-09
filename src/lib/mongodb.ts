import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  mongoServer?: MongoMemoryServer;
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let cached: MongooseCache = (globalThis as any).mongoose;

if (!cached) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cached = (globalThis as any).mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    // Use MongoDB Memory Server if no URI provided (for development/testing)
    const MONGODB_URI = process.env.MONGODB_URI;
    if (!MONGODB_URI) {
      console.log('Using MongoDB Memory Server for development');
      cached.mongoServer = await MongoMemoryServer.create();
      const mongoUri = cached.mongoServer.getUri();
      cached.promise = mongoose.connect(mongoUri, opts).then((mongoose) => {
        return mongoose;
      });
    } else {
      console.log(`Connecting to MongoDB: ${MONGODB_URI}`);
      cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
        return mongoose;
      });
    }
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
