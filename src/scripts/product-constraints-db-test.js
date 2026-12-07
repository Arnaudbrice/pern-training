import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { sequelize } from "../db/index.js";
import { Category, Product, User } from "../models/associations.js";

/****************************************
 * Database level validation (skip Sequelize Model validation)
 ****************************************/

async function testPriceContraint() {
  let transaction;
  try {
    transaction = await sequelize.transaction();

    const owner = await User.create(
      {
        email: `test-${randomUUID()}@example.com`,
        password: `testpassword`,
      },
      { transaction },
    );

    const category = await Category.create(
      {
        name: `Test Category${randomUUID()}`,
      },
      { transaction },
    );

    await assert.rejects(
      () =>
        Product.create(
          {
            userId: owner.id,
            categoryId: category.id,
            title: "Gaming Monitor",
            price: -0.01,
            description: "27 inch Gaming Monitor",
            stock: 5,
            weightGrams: 4500,
            image:
              "https://fastly.picsum.photos/id/254/300/300.jpg?hmac=nfKffzQbf7WwMaj1aRn9DspXwVNOFx1tMOj7p3ONMjU",
          },
          {
            transaction,
            // ! disable  application level Model validation  to test constraint (only database level validation)
            validate: false,
          },
        ),
      (error) => {
        assert.equal(error.name, "SequelizeDatabaseError");

        assert.equal(error.original?.code, "23514");

        assert.equal(error.original?.constraint, "ck_products_price");
        return true;
      },
    );
    await transaction.rollback();
    console.log("✅ Product price constraint test passed successfully");
  } catch (err) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    throw err;
  }
}

async function testStockContraint() {
  let transaction;
  try {
    transaction = await sequelize.transaction();
    const owner = await User.create(
      {
        email: `test-${randomUUID()}@example.com`,
        password: `testpassword`,
      },
      { transaction },
    );

    const category = await Category.create(
      {
        name: `Test Category${randomUUID()}`,
      },
      { transaction },
    );

    await assert.rejects(
      () =>
        Product.create(
          {
            userId: owner.id,
            categoryId: category.id,
            title: "Gaming Monitor",
            price: 10.99,
            description: "27 inch Gaming Monitor",
            stock: -1,
            weightGrams: 4500,
            image:
              "https://fastly.picsum.photos/id/254/300/300.jpg?hmac=nfKffzQbf7WwMaj1aRn9DspXwVNOFx1tMOj7p3ONMjU",
          },
          {
            transaction,
            // ! disable  application level Model validation  to test constraint (only database level validation)
            validate: false,
          },
        ),
      (error) => {
        assert.equal(error.name, "SequelizeDatabaseError");

        assert.equal(error.original?.code, "23514");

        assert.equal(error.original?.constraint, "ck_products_stock");
        return true;
      },
    );

    await transaction.rollback();

    console.log("✅ Product stock constraint test passed successfully");
  } catch (err) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    throw err;
  }
}

async function testWeightContraint() {
  let transaction;
  try {
    transaction = await sequelize.transaction();

    const owner = await User.create(
      {
        email: `test-${randomUUID()}@example.com`,
        password: `testpassword`,
      },
      { transaction },
    );

    const category = await Category.create(
      {
        name: `Test Category${randomUUID()}`,
      },
      { transaction },
    );

    await assert.rejects(
      () =>
        Product.create(
          {
            userId: owner.id,
            categoryId: category.id,
            title: "Gaming Monitor",
            price: 10.99,
            description: "27 inch Gaming Monitor",
            stock: 2,
            weightGrams: 0,
            image:
              "https://fastly.picsum.photos/id/254/300/300.jpg?hmac=nfKffzQbf7WwMaj1aRn9DspXwVNOFx1tMOj7p3ONMjU",
          },
          {
            transaction, // ! disable  application level Model validation  to test constraint (only database level validation)
            validate: false,
          },
        ),
      (error) => {
        assert.equal(error.name, "SequelizeDatabaseError");

        assert.equal(error.original?.code, "23514");

        assert.equal(error.original?.constraint, "ck_products_weightGrams");
        return true;
      },
    );

    await transaction.rollback();
    console.log("✅ Product weightGrams check test passed successfully");
  } catch (err) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }

    throw err;
  }
}

async function testValidBoundary() {
  let transaction;
  try {
    transaction = await sequelize.transaction();

    const owner = await User.create(
      {
        email: `test-${randomUUID()}@example.com`,
        password: `testpassword`,
      },
      { transaction },
    );

    const category = await Category.create(
      {
        name: `Test Category${randomUUID()}`,
      },
      { transaction },
    );

    const product = await Product.create(
      {
        userId: owner.id,
        categoryId: category.id,
        title: "Gaming Monitor",
        price: 0,
        description: "27 inch Gaming Monitor",
        stock: 0,
        weightGrams: 1,
        image:
          "https://fastly.picsum.photos/id/254/300/300.jpg?hmac=nfKffzQbf7WwMaj1aRn9DspXwVNOFx1tMOj7p3ONMjU",
      },
      {
        transaction, // ! disable  application level Model validation  to test constraint (only database level validation)
        validate: false,
      },
    );
    //********** valid boundary test (gültiger Grenzwerttest) **********
    // price=0, stock=0, weightGrams=1

    const foundProduct = await Product.findByPk(product.id, {
      transaction,
    });

    assert.ok(foundProduct);

    assert.equal(foundProduct.id, product.id);
    assert.equal(foundProduct.price, "0.00"); //price datatype is Decimal(10,2)
    assert.equal(foundProduct.stock, 0);
    assert.equal(foundProduct.weightGrams, 1);

    await transaction.rollback();

    console.log("✅ Product valid boundary test passed successfully");
  } catch (err) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }

    throw err;
  }
}

try {
  await testPriceContraint();
  await testStockContraint();
  await testWeightContraint();
  await testValidBoundary();

  console.log("✅ All product constraints tests passed successfully");
} catch (err) {
  console.error(err);

  process.exitCode = 1;
} finally {
  await sequelize.close();
}
