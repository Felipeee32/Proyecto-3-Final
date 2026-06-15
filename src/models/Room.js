import { DataTypes, Model } from "sequelize";

export class Room extends Model {}

export function initRoom(sequelize) {
  Room.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      number: { type: DataTypes.STRING(20), allowNull: false, unique: true },
      type: { type: DataTypes.STRING(80), allowNull: false },
      capacity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 8 } },
      basePrice: { type: DataTypes.INTEGER, allowNull: false, field: "base_price", validate: { min: 1 } },
      floor: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
      status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "available" },
      cleaningStatus: {
        type: DataTypes.STRING(30),
        allowNull: false,
        field: "cleaning_status",
        defaultValue: "clean"
      }
    },
    {
      sequelize,
      modelName: "Room",
      tableName: "rooms",
      underscored: true
    }
  );

  return Room;
}
