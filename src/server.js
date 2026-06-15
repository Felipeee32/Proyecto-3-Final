import { env } from "./config/env.js";
import { sequelize } from "./models/index.js";
import { app } from "./app.js";

async function main() {
  await sequelize.authenticate();
  app.listen(env.port, () => {
    console.log(`Reserva Hotel listo en http://localhost:${env.port}`);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
