import bcrypt from "bcryptjs";
import { Room, User, sequelize } from "../src/models/index.js";

async function main() {
  await sequelize.authenticate();

  const passwordHash = await bcrypt.hash("Admin1234", 10);
  await User.findOrCreate({
    where: { email: "admin@hotel.test" },
    defaults: {
      name: "Administrador Hotel",
      email: "admin@hotel.test",
      passwordHash,
      role: "admin"
    }
  });

  const rooms = [
    { number: "101", type: "Single", capacity: 1, basePrice: 45000, floor: 1, status: "available", cleaningStatus: "clean" },
    { number: "102", type: "Double", capacity: 2, basePrice: 68000, floor: 1, status: "available", cleaningStatus: "clean" },
    { number: "201", type: "Suite", capacity: 3, basePrice: 115000, floor: 2, status: "available", cleaningStatus: "clean" },
    { number: "202", type: "Familiar", capacity: 5, basePrice: 140000, floor: 2, status: "maintenance", cleaningStatus: "dirty" }
  ];

  for (const room of rooms) {
    await Room.findOrCreate({ where: { number: room.number }, defaults: room });
  }

  console.log("Seed completado. Usuario admin@hotel.test / Admin1234");
  await sequelize.close();
}

main().catch(async (error) => {
  console.error(error);
  await sequelize.close();
  process.exit(1);
});
