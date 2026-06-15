import { sequelize } from "../config/database.js";
import { initUser, User } from "./User.js";
import { initRoom, Room } from "./Room.js";
import { initReservation, Reservation } from "./Reservation.js";
import { initPasswordResetToken, PasswordResetToken } from "./PasswordResetToken.js";

initUser(sequelize);
initRoom(sequelize);
initReservation(sequelize);
initPasswordResetToken(sequelize);

Room.hasMany(Reservation, { foreignKey: "roomId", as: "reservations" });
Reservation.belongsTo(Room, { foreignKey: "roomId", as: "room" });

User.hasMany(PasswordResetToken, { foreignKey: "userId", as: "passwordResetTokens" });
PasswordResetToken.belongsTo(User, { foreignKey: "userId", as: "user" });

export { sequelize, User, Room, Reservation, PasswordResetToken };
