import { DataTypes } from "sequelize";

export async function up(queryInterface) {
  await queryInterface.createTable("rooms", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    number: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    type: { type: DataTypes.STRING(80), allowNull: false },
    capacity: { type: DataTypes.INTEGER, allowNull: false },
    base_price: { type: DataTypes.INTEGER, allowNull: false },
    floor: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "available" },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false }
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("rooms");
}
