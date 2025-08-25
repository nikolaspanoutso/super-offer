import { MongoClient } from "mongodb";

export default async function getCategories(req, res) {
  try {
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const products = db.collection("products");

    const categories = await products
      .aggregate([
        {
          $group: {
            _id: null,
            categories: { $addToSet: "$category" },
            subcategories: { $addToSet: "$subcategory" },
            image_url: { $addToSet: "$image_url" },
            names: { $addToSet: "$name" },
          },
        },
        {
          $project: {
            _id: 0,
            categories: 1,
            subcategories: 1,
          },
        },
      ])
      .toArray();
    res.status(200);
    res.json(categories[0]);
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: "error occured" });
  }
}
