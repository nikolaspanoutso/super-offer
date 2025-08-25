import { MongoClient, ObjectId } from "mongodb";
const moment = require("moment");
export default async function stockUpdate(req, res) {
  try {
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const offers = db.collection("offers");

    const { offerId, action } = req.body;

    await offers.findOneAndUpdate(
      { _id: new ObjectId(offerId) },
      { $set: { stock: action } }
    );

    res.status(200);
    res.json({ results: "Success" });
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: "error occured" });
  }
}
