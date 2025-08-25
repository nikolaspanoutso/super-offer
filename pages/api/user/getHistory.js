import { MongoClient, ObjectId } from "mongodb";

export default async function getHistory(req, res) {
  try {
    const { user_id } = req.body;
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const history = db.collection("history");

    const results = await history.find({ user_id_voted: new ObjectId(user_id) }).toArray();
    res.status(200).send({ results });
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: "error occured" });
  }
}
