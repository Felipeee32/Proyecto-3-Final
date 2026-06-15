import { DataTypes, Model } from "sequelize";

export class Reservation extends Model {}

export function initReservation(sequelize) {
  Reservation.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      roomId: { type: DataTypes.INTEGER, allowNull: false, field: "room_id" },
      guestName: { type: DataTypes.STRING(140), allowNull: false, field: "guest_name" },
      guestEmail: { type: DataTypes.STRING(160), allowNull: false, field: "guest_email", validate: { isEmail: true } },
      checkIn: { type: DataTypes.DATEONLY, allowNull: false, field: "check_in" },
      checkOut: { type: DataTypes.DATEONLY, allowNull: false, field: "check_out" },
      guests: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
      status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "active" },
      extrasJson: { type: DataTypes.TEXT, allowNull: false, field: "extras_json", defaultValue: "[]" },
      totalPrice: { type: DataTypes.INTEGER, allowNull: false, field: "total_price", defaultValue: 0 },
      notes: { type: DataTypes.TEXT, allowNull: true }
    },
    {
      sequelize,
      modelName: "Reservation",
      tableName: "reservations",
      underscored: true
    }
  );

  return Reservation;
}
