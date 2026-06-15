import { DataTypes, Model } from "sequelize";

export class PasswordResetToken extends Model {}

export function initPasswordResetToken(sequelize) {
  PasswordResetToken.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER, allowNull: false, field: "user_id" },
      tokenHash: { type: DataTypes.STRING(180), allowNull: false, field: "token_hash" },
      expiresAt: { type: DataTypes.DATE, allowNull: false, field: "expires_at" },
      usedAt: { type: DataTypes.DATE, allowNull: true, field: "used_at" }
    },
    {
      sequelize,
      modelName: "PasswordResetToken",
      tableName: "password_reset_tokens",
      underscored: true
    }
  );

  return PasswordResetToken;
}
