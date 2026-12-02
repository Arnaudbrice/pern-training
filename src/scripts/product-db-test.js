import { sequelize } from "../db/index.js";

let transaction;
try {
  // unmanaged transaction
  transaction = await sequelize.transaction();
} catch (err) {
  if (transaction && !transaction.finished) {
    await transaction.rollback();
  }

  console.error(err);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
