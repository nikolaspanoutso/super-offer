import { MongoClient } from "mongodb";

export default async function clearData(req, res) {
  try {
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const poi = db.collection("poi");
    const prices = db.collection("prices");
    const products = db.collection("products");
    const { collectionName } = req.body;

    try {
      if (collectionName == "poi") {
        await poi.deleteMany({});
      } else if (collectionName == "products") {
        await products.deleteMany({});
      } else if (collectionName == "prices") {
        await prices.deleteMany({});
      }
      res.status(200);
      res.json({ message: "Deletion successful" });
    } catch (e) {
      res.status(400);
      res.json({ message: "error occured" });
    }
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: "error occured" });
  }
}
