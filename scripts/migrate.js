import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DataTypes } from "sequelize";
import { sequelize } from "../src/models/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsPath = path.resolve(__dirname, "../migrations");

async function ensureMetaTable(queryInterface) {
  await queryInterface.createTable("sequelize_meta", {
    name: { type: DataTypes.STRING, allowNull: false, primaryKey: true }
  }).catch(() => {});
}

async function appliedMigrations(queryInterface) {
  await ensureMetaTable(queryInterface);
  const rows = await sequelize.query("SELECT name FROM sequelize_meta", { type: sequelize.QueryTypes.SELECT });
  return new Set(rows.map((row) => row.name));
}

async function main() {
  const queryInterface = sequelize.getQueryInterface();
  const applied = await appliedMigrations(queryInterface);
  const files = (await fs.readdir(migrationsPath)).filter((file) => file.endsWith(".js")).sort();

  for (const file of files) {
    if (applied.has(file)) continue;
    const migration = await import(pathToFileURL(path.join(migrationsPath, file)).href);
    await sequelize.transaction(async (transaction) => {
      await migration.up(queryInterface, sequelize.constructor, transaction);
      await queryInterface.bulkInsert("sequelize_meta", [{ name: file }], { transaction });
    });
    console.log(`Migracion aplicada: ${file}`);
  }

  await sequelize.close();
}

main().catch(async (error) => {
  console.error(error);
  await sequelize.close();
  process.exit(1);
});
