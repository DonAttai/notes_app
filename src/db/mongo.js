import mongoose from "mongoose";
let uri;
export async function connectDB() {
  if (process.env.NODE_ENV === "development") {
    uri = process.env.MONGODB_URI;
  } else {
    uri = process.env.MONGODB_URI_REMOTE;
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log("MongoDB connected...");
}
