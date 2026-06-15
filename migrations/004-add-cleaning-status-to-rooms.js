import { DataTypes } from "sequelize";

export async function up(queryInterface) {
  await queryInterface.addColumn("rooms", "cleaning_status", {
    type: DataTypes.STRING(30),
    allowNull: false,
    defaultValue: "clean"
  });
}

export async function down(queryInterface) {
  await queryInterface.removeColumn("rooms", "cleaning_status");
}
