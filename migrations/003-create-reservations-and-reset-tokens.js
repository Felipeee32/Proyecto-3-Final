import { DataTypes } from "sequelize";

export async function up(queryInterface) {
  await queryInterface.createTable("reservations", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    room_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "rooms", key: "id" },
      onDelete: "RESTRICT",
      onUpdate: "CASCADE"
    },
    guest_name: { type: DataTypes.STRING(140), allowNull: false },
    guest_email: { type: DataTypes.STRING(160), allowNull: false },
    check_in: { type: DataTypes.DATEONLY, allowNull: false },
    check_out: { type: DataTypes.DATEONLY, allowNull: false },
    guests: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "active" },
    extras_json: { type: DataTypes.TEXT, allowNull: false, defaultValue: "[]" },
    total_price: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false }
  });

  await queryInterface.addIndex("reservations", ["room_id", "check_in", "check_out", "status"], {
    name: "reservations_room_dates_status_idx"
  });

  await queryInterface.createTable("password_reset_tokens", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE"
    },
    token_hash: { type: DataTypes.STRING(180), allowNull: false },
    expires_at: { type: DataTypes.DATE, allowNull: false },
    used_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false }
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("password_reset_tokens");
  await queryInterface.dropTable("reservations");
}
