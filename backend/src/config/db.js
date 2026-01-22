import mongoose from "mongoose";

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI not set");
  }

  mongoose.set("strictQuery", false);
  await mongoose.connect(uri);
  // basic index error logging
  mongoose.connection.on("error", (err) => {
    console.error("[mongo] connection error", err);
  });
  return mongoose.connection;
};


