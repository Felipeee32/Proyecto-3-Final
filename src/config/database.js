import { Sequelize } from "sequelize";
import { env } from "./env.js";

const isSqlite = env.databaseUrl.startsWith("sqlite:");

export const sequelize = new Sequelize(env.databaseUrl, {
  logging: false,
  dialectOptions: isSqlite
    ? {}
    : {
        ssl: env.nodeEnv === "production" ? { require: true, rejectUnauthorized: false } : undefined
      }
});
