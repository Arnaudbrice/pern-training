import assert from "node:assert/strict";
import { sequelize } from "../db/index.js";

import { Product } from "../models/associations.js";

/****************************************
 * Application level validation (Sequelize Model validation)
 ****************************************/
//! application level validation tests for Product model (transaction not needed)

try {
  const validProductData = {
    userId: 1,
    categoryId: 1,
    image:
      "https://fastly.picsum.photos/id/254/300/300.jpg?hmac=nfKffzQbf7WwMaj1aRn9DspXwVNOFx1tMOj7p3ONMjU",
    title: "Gaming Monitor",
    price: 129.99,
    description: "27 inch Gaming Monitor",
    stock: 5,
    weightGrams: 4500,
    //!Product.build() does not automatically sets createdAt and updatedAt fields
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  //********** stock validation **********
  // ! Test: Product with negative stock should fail validation
  const product = Product.build({
    ...validProductData,
    stock: -1,
  });

  await assert.rejects(
    () => product.validate(),
    (error) => {
      assert.equal(error.name, "SequelizeValidationError");
      assert.ok(error.errors.some((e) => e.path === "stock"));
      return true;
    },
  );

  // ! Test: Product with decimal stock should fail validation
  const productDecimalStock = Product.build({
    ...validProductData,
    stock: 1.5,
  });

  await assert.rejects(
    () => productDecimalStock.validate(),
    (error) => {
      assert.equal(error.name, "SequelizeValidationError");
      assert.ok(error.errors.some((e) => e.path === "stock"));
      return true;
    },
  );

  // ! Test: Product with valid stock should pass validation
  const productValidStock = Product.build({
    ...validProductData,
    stock: 10,
  });

  await assert.doesNotReject(() => productValidStock.validate());

  //********** weightGrams validation **********
  // ! Test: Product with negative weightGrams should fail validation
  const productNegativeWeight = Product.build({
    ...validProductData,
    weightGrams: -100,
  });

  await assert.rejects(
    () => productNegativeWeight.validate(),
    (error) => {
      assert.equal(error.name, "SequelizeValidationError");
      assert.ok(error.errors.some((e) => e.path === "weightGrams"));
      return true;
    },
  );

  // !Test: Product with decimal weightGrams should fail validation
  const productDecimalWeight = Product.build({
    ...validProductData,
    weightGrams: 100.5,
  });

  await assert.rejects(
    () => productDecimalWeight.validate(),
    (error) => {
      assert.equal(error.name, "SequelizeValidationError");

      assert.ok(error.errors.some((e) => e.path === "weightGrams"));

      return true;
    },
  );

  // ! Test: Product with valid weightGrams should pass validation
  const productValidWeight = Product.build({
    ...validProductData,
    weightGrams: 1000,
  });

  await assert.doesNotReject(() => productValidWeight.validate());

  //********** price validation **********

  // ! Test: Product with negative price should fail validation
  const productNegativePrice = Product.build({
    ...validProductData,
    price: -10.99,
  });

  await assert.rejects(
    () => productNegativePrice.validate(),
    (error) => {
      assert.equal(error.name, "SequelizeValidationError");
      assert.ok(error.errors.some((e) => e.path === "price"));
      return true;
    },
  );

  const productWrongStringPrice = Product.build({
    ...validProductData,
    price: "10.99abc",
  });

  await assert.rejects(
    () => productWrongStringPrice.validate(),
    (error) => {
      assert.equal(error.name, "SequelizeValidationError");
      assert.ok(error.errors.some((e) => e.path === "price"));
      return true;
    },
  );

  // ! Test: Product with valid price should pass validation
  const productValidPrice = Product.build({
    ...validProductData,
    price: 10.99,
  });

  await assert.doesNotReject(() => productValidPrice.validate());

  //********** Grenzwerttest(Boundary value tests) **********

  // price(-0.01 → 0 → 0.01)  stock(-1 → 0 → 1) weightGrams(0 → 1→ 2)

  //! price(-0.01 → 0 → 0.01)

  const productNegativePriceBoundary = Product.build({
    ...validProductData,
    price: -0.01,
  });

  await assert.rejects(
    () => productNegativePriceBoundary.validate(),
    (error) => {
      assert.equal(error.name, "SequelizeValidationError");
      assert.ok(error.errors.some((e) => e.path === "price"));
      return true;
    },
  );

  const productZeroPriceBoundary = Product.build({
    ...validProductData,
    price: 0,
  });

  await assert.doesNotReject(() => productZeroPriceBoundary.validate());

  const productPriceBoundary = Product.build({
    ...validProductData,
    price: 0.01,
  });

  await assert.doesNotReject(() => productPriceBoundary.validate());

  // stock(-1 → 0 → 1)

  const productNegativeStockBoundary = Product.build({
    ...validProductData,
    stock: -1,
  });

  await assert.rejects(
    () => productNegativeStockBoundary.validate(),
    (error) => {
      assert.equal(error.name, "SequelizeValidationError");
      assert.ok(error.errors.some((e) => e.path === "stock"));
      return true;
    },
  );

  const productZeroStockBoundary = Product.build({
    ...validProductData,
    stock: 0,
  });

  await assert.doesNotReject(() => productZeroStockBoundary.validate());

  const productStockBoundary = Product.build({
    ...validProductData,
    stock: 1,
  });

  await assert.doesNotReject(() => productStockBoundary.validate());

  //weightGrams(0 → 1→ 2)

  const productZeroWeightGramsBoundary = Product.build({
    ...validProductData,
    weightGrams: 0,
  });

  await assert.rejects(
    () => productZeroWeightGramsBoundary.validate(),
    (error) => {
      assert.equal(error.name, "SequelizeValidationError");

      console.log("error.errors:", error.errors);
      assert.ok(error.errors.some((e) => e.path === "weightGrams"));
      return true;
    },
  );

  const productWeightGramsBoundary = Product.build({
    ...validProductData,
    weightGrams: 1,
  });

  await assert.doesNotReject(() => productWeightGramsBoundary.validate());

  const productWeightGramsBoundary2 = Product.build({
    ...validProductData,
    weightGrams: 2,
  });

  await assert.doesNotReject(() => productWeightGramsBoundary2.validate());

  console.log("✅ Product model validation tests passed successfully");
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
