"use strict";
/**@type {import("sequelize-cli").Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    //! managed transaction
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addConstraint("Products", {
        fields: ["price"],
        type: "check",
        name: "ck_products_price",
        where: {
          price: { [Sequelize.Op.gte]: 0 },
        },
        transaction,
      });
      await queryInterface.addConstraint("Products", {
        fields: ["stock"],
        type: "check",
        name: "ck_products_stock",
        where: {
          stock: { [Sequelize.Op.gte]: 0 },
        },
        transaction,
      });
    });
  },
  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.removeConstraint("Products", "ck_products_price", {
        transaction,
      });
      await queryInterface.removeConstraint("Products", "ck_products_stock", {
        transaction,
      });
    });
  },
};
