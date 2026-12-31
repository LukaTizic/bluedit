import mongoose, { ClientSession } from "mongoose";

// Runs the callback in a transaction and retries it when MongoDB reports a
// temporary conflict. The callback can therefore run more than once.
export async function inTransaction<T>(
  callback: (session: ClientSession) => Promise<T>
): Promise<T> {
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(() => callback(session));
  } finally {
    await session.endSession();
  }
}
