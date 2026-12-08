import mongoose, { type ClientSession } from "mongoose";
import { env } from "./env.js";

let connected = false;

export async function connectDatabase(): Promise<void> {
  if (connected && mongoose.connection.readyState === 1) return;

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 8000,
  });

  // Verify replica set / transaction capability early
  const adminDb = mongoose.connection.db?.admin();
  if (adminDb) {
    try {
      const hello = await adminDb.command({ hello: 1 });
      if (!hello.setName && !hello.msg) {
        throw new Error(
          "MongoDB must run as a replica set (or Atlas cluster) to support ACID transactions."
        );
      }
    } catch (err) {
      await mongoose.disconnect();
      throw err;
    }
  }

  connected = true;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  connected = false;
}

function isTransientMongoError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const mongoErr = err as {
    code?: number;
    codeName?: string;
    errorLabels?: string[];
    hasErrorLabel?: (label: string) => boolean;
  };
  if (
    typeof mongoErr.hasErrorLabel === "function" &&
    (mongoErr.hasErrorLabel("TransientTransactionError") ||
      mongoErr.hasErrorLabel("UnknownTransactionCommitResult"))
  ) {
    return true;
  }
  if (Array.isArray(mongoErr.errorLabels)) {
    if (
      mongoErr.errorLabels.includes("TransientTransactionError") ||
      mongoErr.errorLabels.includes("UnknownTransactionCommitResult")
    ) {
      return true;
    }
  }
  return mongoErr.code === 112 || mongoErr.codeName === "WriteConflict";
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runWithTransaction<T>(
  work: (session: ClientSession) => Promise<T>,
  maxAttempts = 6
): Promise<T> {
  let attempt = 0;

  while (true) {
    attempt += 1;
    const session = await mongoose.startSession();
    try {
      let result!: T;
      await session.withTransaction(
        async () => {
          result = await work(session);
        },
        {
          readPreference: "primary",
          readConcern: { level: "majority" },
          writeConcern: { w: "majority" },
        }
      );
      return result;
    } catch (err) {
      if (isTransientMongoError(err) && attempt < maxAttempts) {
        const backoffMs = 20 + Math.floor(Math.random() * 45) * attempt;
        await sleep(backoffMs);
        continue;
      }
      throw err;
    } finally {
      await session.endSession();
    }
  }
}
