import mongoose from 'mongoose';

const VKAPOS_MONGODB_URI = process.env.VKAPOS_MONGODB_URI;
const MONGODB_URI = process.env.MONGODB_URI;
const RESOLVED_URI = VKAPOS_MONGODB_URI || MONGODB_URI;

if (!RESOLVED_URI) {
  throw new Error(
    'No se encontró la cadena de conexión. Defina VKAPOS_MONGODB_URI o MONGODB_URI en Vercel (Settings > Environment Variables) apuntando al cluster atlas-red-curtain.'
  );
}

/**
 * Global is used here to maintain a cached connection across hot reloads in development.
 * This prevents connections from growing exponentially during API Route usage.
 */
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  const uri = RESOLVED_URI;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    };

    cached.promise = mongoose.connect(uri, opts).then((mongoose) => {
      return mongoose;
    });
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
