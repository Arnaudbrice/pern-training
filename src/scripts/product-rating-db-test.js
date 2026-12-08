import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { col, fn, Op } from "sequelize";
import { sequelize } from "../db/index.js";
import { Category, Product, Review, User } from "../models/associations.js";

let transaction;
try {
  transaction = await sequelize.transaction();

  const owner = await User.create(
    {
      email: `owner-${randomUUID()}@user.com`,
      password: "testPassword",
    },
    { transaction },
  );

  const reviewer1 = await User.create(
    {
      email: `reviewer1-${randomUUID()}@user.com`,
      password: "testPassword",
    },
    { transaction },
  );
  const reviewer2 = await User.create(
    {
      email: `reviewer2-${randomUUID()}@user.com`,
      password: "testPassword",
    },
    { transaction },
  );
  const reviewer3 = await User.create(
    {
      email: `reviewer3-${randomUUID()}@user.com`,
      password: "testPassword",
    },
    { transaction },
  );

  const category = await Category.create(
    {
      name: `category-${randomUUID()}`,
    },
    { transaction },
  );

  const product1 = await Product.create(
    {
      userId: owner.id,
      categoryId: category.id,
      title: "Gaming Monitor",
      price: 100.29,
      description: "27 inch Gaming Monitor",
      stock: 2,
      weightGrams: 8000,
      image:
        "https://fastly.picsum.photos/id/254/300/300.jpg?hmac=nfKffzQbf7WwMaj1aRn9DspXwVNOFx1tMOj7p3ONMjU",
    },
    { transaction },
  );
  const product2 = await Product.create(
    {
      userId: owner.id,
      categoryId: category.id,
      title: "Gaming Mouse",
      price: 10.99,
      description: "Gaming Mouse",
      stock: 3,
      weightGrams: 2000,
      image:
        "https://fastly.picsum.photos/id/0/5000/3333.jpg?hmac=_j6ghY5fCfSD6tvtcV74zXivkJSPIfR9B8w34XeQmvU",
    },
    { transaction },
  );
  const product3 = await Product.create(
    {
      userId: owner.id,
      categoryId: category.id,
      title: "Gaming Keyboard",
      price: 20.49,
      description: "Gaming Keyboard",
      stock: 4,
      weightGrams: 6500,
      image:
        "https://fastly.picsum.photos/id/7/4728/3168.jpg?hmac=c5B5tfYFM9blHHMhuu4UKmhnbZoJqrzNOP9xjkV4w3o",
    },
    { transaction },
  );

  // first product reviewed from three users

  await Review.create(
    {
      productId: product1.id,
      userId: reviewer1.id,
      rating: 5,
      comment: "Great product!",
    },
    { transaction },
  );
  await Review.create(
    {
      productId: product1.id,
      userId: reviewer2.id,
      rating: 4,
      comment: "nice product!",
    },
    { transaction },
  );
  await Review.create(
    {
      productId: product1.id,
      userId: reviewer3.id,
      rating: 3,
      comment: "very nice product!",
    },
    { transaction },
  );

  // second product reviewed from two users
  await Review.create(
    {
      productId: product2.id,
      userId: reviewer1.id,
      rating: 5,
      comment: "I like it!",
    },
    { transaction },
  );
  await Review.create(
    {
      productId: product2.id,
      userId: reviewer2.id,
      rating: 4,
      comment: "I love it!",
    },
    { transaction },
  );

  // third product not reviewed

  // productId|title|averageRating|reviewCount

  const productsWithAverageRatingAndReviewCount = await Product.findAll({
    where: {
      id: { [Op.in]: [product1.id, product2.id, product3.id] },
    },
    attributes: [
      ["id", "productId"],
      "title",
      [fn("ROUND", fn("AVG", col("reviews.rating")), 2), "averageRating"],
      [fn("COUNT", col("reviews.id")), "reviewCount"],
    ],

    include: [
      {
        model: Review,
        as: "reviews",
        attributes: [],
        required: false, //left join
      },
    ],

    group: ["Product.id", "Product.title"],

    raw: true, //turn sequelize model instance to js object
    transaction,
  });

  assert.equal(productsWithAverageRatingAndReviewCount.length, 3);
  const productsSet = new Set(
    productsWithAverageRatingAndReviewCount.map((product) => ({
      productId: product.productId,
      reviewCount: Number(product.reviewCount),
      averageRating:
        product.averageRating === null ? null : Number(product.averageRating),
    })),
  );

  // compares the sets regardless of their order
  assert.deepEqual(
    productsSet,
    new Set([
      { productId: product1.id, reviewCount: 3, averageRating: 4.0 },
      { productId: product2.id, reviewCount: 2, averageRating: 4.5 },
      { productId: product3.id, reviewCount: 0, averageRating: null },
    ]),
  );

  await transaction.rollback();
  console.log("✅ Product rating test passed successfully");
} catch (err) {
  if (transaction && !transaction.finished) {
    await transaction.rollback();
  }
  // if transaction fails
  console.error(err);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
