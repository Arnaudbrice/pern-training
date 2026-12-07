import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { sequelize } from "../db/index.js";
import { Category, Product, User } from "../models/associations.js";

let transaction;
try {
  // unmanaged transaction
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
      price: 129.99,
      description: "27 inch Gaming Monitor",
      stock: 5,
      weightGrams: 4500,
      image:
        "https://fastly.picsum.photos/id/254/300/300.jpg?hmac=nfKffzQbf7WwMaj1aRn9DspXwVNOFx1tMOj7p3ONMjU",
    },
    { transaction },
  );

  const productWithoutStock = await Product.create(
    {
      userId: owner.id,
      categoryId: category.id,
      title: "Gaming Mouse",
      price: 109.99,
      description: "Wireless Gaming Mouse",
      weightGrams: 2500,
      image:
        "https://fastly.picsum.photos/id/254/300/300.jpg?hmac=nfKffzQbf7WwMaj1aRn9DspXwVNOFx1tMOj7p3ONMjU",
    },
    { transaction },
  );

  console.log(
    "After create:",
    productWithoutStock.get("price"),
    typeof productWithoutStock.get("price"),
  );

  assert.equal(typeof productWithoutStock.get("price"), "string");

  const foundProduct = await Product.findByPk(productWithoutStock.id, {
    transaction,
  });

  console.log(
    "After findByPk:",
    foundProduct.get("price"),
    typeof foundProduct.get("price"),
  );

  assert.ok(foundProduct);
  assert.equal(foundProduct.get("stock"), 0);
  assert.equal(typeof foundProduct.get("price"), "string");

  assert.equal(foundProduct.get("createdAt") instanceof Date, true);
  assert.equal(foundProduct.get("updatedAt") instanceof Date, true);

  //! fetch the product with its associated user and category (to verify the associationsbelongsTo are set up correctly)
  //! Product.belongsTo(User) association test and Product.belongsTo(Category) association test
  const productWithUserAndCategory = await Product.findByPk(product.id, {
    include: [
      {
        model: User,
        as: "user",
      },
      {
        model: Category,
        as: "category",
      },
    ],
    transaction,
  });

  assert.ok(productWithUserAndCategory);
  assert.equal(productWithUserAndCategory.user.id, owner.id);
  assert.equal(productWithUserAndCategory.category.id, category.id);

  //! Category.hasMany(Product) association test
  const categoryWithProducts = await Category.findByPk(category.id, {
    include: [
      {
        model: Product,
        as: "products",
      },
    ],
    transaction,
  });

  assert.ok(categoryWithProducts);
  assert.equal(categoryWithProducts.products.length, 2);

  // ! Note: Set([1,2])= Set([2,1]) => order does not matter
  assert.deepEqual(
    new Set(categoryWithProducts.products.map((p) => p.id)),
    new Set([product.id, productWithoutStock.id]),
  );

  //! User.hasMany(Product) association test
  const userWithProducts = await User.findByPk(owner.id, {
    include: [
      {
        model: Product,
        as: "products",
      },
    ],
    transaction,
  });

  assert.ok(userWithProducts);
  assert.equal(userWithProducts.products.length, 2);

  // ! Note: Set(1,2)= Set(2,1) => order does not matter
  assert.deepEqual(
    new Set(userWithProducts.products.map((p) => p.id)),
    new Set([product.id, productWithoutStock.id]),
  );

  await transaction.rollback();

  console.log("✅ Product DB test passed – rollback successful");
} catch (err) {
  if (transaction && !transaction.finished) {
    await transaction.rollback();
  }

  console.error(err);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
