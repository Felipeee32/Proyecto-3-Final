import dotenv from "dotenv";

dotenv.config();

export const env = {
  databaseUrl: process.env.DATABASE_URL || "sqlite:./database.sqlite",
  jwtSecret: process.env.JWT_SECRET || "dev_secret_change_me",
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  publicAppUrl: process.env.PUBLIC_APP_URL || "http://localhost:3000"
};
