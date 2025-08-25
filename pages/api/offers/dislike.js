import { MongoClient, ObjectId } from "mongodb";

export default async function dislike(req, res) {
  try {
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const users = db.collection("users");
    const offers = db.collection("offers");
    const history = db.collection("history");
    const { user_id, offer_id, current_user_id } = req.body;

    await users.findOneAndUpdate(
      { _id: new ObjectId(user_id) },
      { $inc: { points: -1, total_points: -1 } }
    );

    await offers.findOneAndUpdate(
      { _id: new ObjectId(offer_id) },
      { $inc: { dislikes: 1 } }
    );

    await history.insertOne({
      user_id_voted: new ObjectId(current_user_id),
      offer_id: new ObjectId(offer_id),
      user_id_owner: new ObjectId(user_id),
      date: new Date(),
      points: -1,
    });

    res.status(200);
    res.json({ results: "Success" });
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: "error occured" });
  }
}
