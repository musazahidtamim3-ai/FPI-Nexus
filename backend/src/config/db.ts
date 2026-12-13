import mongoose from "mongoose";
import { env } from "./env";

let listenersRegistered = false;

const registerConnectionListeners = (): void => {
  if (listenersRegistered) {
    return;
  }
  listenersRegistered = true;

  mongoose.connection.on("error", (err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`MongoDB runtime error: ${message}`);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });
};

export const connectDB = async (): Promise<void> => {
  mongoose.set("strictQuery", true);
  registerConnectionListeners();

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });

  if (mongoose.connection.readyState !== 1) {
    throw new Error("MongoDB connection did not reach ready state");
  }

  console.log(
    `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`
  );
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
};

export const getDbState = (): string => {
  const states: Record<number, string> = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return states[mongoose.connection.readyState] ?? "unknown";
};
