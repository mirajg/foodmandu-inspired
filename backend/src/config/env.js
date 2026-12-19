import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });

const requiredValue = (key) => {
  const value = process.env[key]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
};

const portValue = requiredValue("PORT");
const PORT = Number(portValue);

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

const MONGODB_URI = requiredValue("MONGODB_URI");

if (!/^mongodb(?:\+srv)?:\/\//.test(MONGODB_URI)) {
  throw new Error("MONGODB_URI must be a valid MongoDB connection URI.");
}

const JWT_SECRET = requiredValue("JWT_SECRET");

if (JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters long.");
}

const frontendUrlValue = requiredValue("FRONTEND_URL");
let FRONTEND_URL;

try {
  const url = new URL(frontendUrlValue);

  if (!/^https?:$/.test(url.protocol) || url.origin !== frontendUrlValue.replace(/\/$/, "")) {
    throw new Error();
  }

  FRONTEND_URL = url.origin;
} catch {
  throw new Error("FRONTEND_URL must be a complete HTTP(S) origin, such as http://localhost:3000.");
}

const NODE_ENV = requiredValue("NODE_ENV");

if (!["development", "test", "production"].includes(NODE_ENV)) {
  throw new Error("NODE_ENV must be development, test, or production.");
}

export const env = Object.freeze({ PORT, MONGODB_URI, JWT_SECRET, FRONTEND_URL, NODE_ENV });
