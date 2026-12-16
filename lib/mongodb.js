import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

const globalForMongoose = globalThis;
if (!globalForMongoose.mongooseConnection) {
  globalForMongoose.mongooseConnection = { connection: null, promise: null };
}
const cached = globalForMongoose.mongooseConnection;

export default async function connectMongo() {
  if (!MONGODB_URI) {
    throw new Error("Please define MONGODB_URI in .env.local or your hosting environment.");
  }
  if (cached.connection?.readyState === 1) return cached.connection;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  }
  try {
    const instance = await cached.promise;
    cached.connection = instance.connection;
    return cached.connection;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
