import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import itemRoutes from "./routes/itemRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Item Manager API is running..." });
});

app.use("/api/items", itemRoutes);

const PORT = process.env.PORT || 5000;
const atlasUri = process.env.MONGO_URI;
const localUri = "mongodb://127.0.0.1:27017/itemmanager";

const startServer = async () => {
  let connectedUri = null;

  // Try Atlas first if MONGO_URI is set
  if (atlasUri) {
    try {
      await mongoose.connect(atlasUri, {
        serverSelectionTimeoutMS: 5000,
      });
      connectedUri = "Atlas";
      console.log("MongoDB connected to Atlas");
    } catch (atlasError) {
      console.warn("Atlas connection failed:", atlasError.message);
    }
  }

  // If Atlas failed or not configured, try local MongoDB
  if (!connectedUri) {
    try {
      await mongoose.connect(localUri, {
        serverSelectionTimeoutMS: 5000,
      });
      connectedUri = "local";
      console.log("MongoDB connected to local server at", localUri);
    } catch (localError) {
      console.error(
        "Failed to connect to both Atlas and local MongoDB."
      );
      console.error(
        "To fix this, either:\n" +
        "  1. Install MongoDB locally (https://www.mongodb.com/try/download/community)\n" +
        "  2. Or update MONGO_URI in .env with a valid Atlas connection string\n" +
        "  3. Or check your network/firewall settings if using Atlas"
      );
      process.exit(1);
    }
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();