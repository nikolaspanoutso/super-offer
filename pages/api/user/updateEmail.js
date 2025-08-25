import { MongoClient, ObjectId } from 'mongodb';

export default async function processedUpload(req, res) {
  const { user_id, newEmail } = req.body;
  try {
    if (req.method === 'POST') {
      const client = new MongoClient(process.env.MONGO_URI);
      await client.connect();
      const db = client.db(process.env.DATABASE_NAME);
      const users = db.collection('users');
      const update = await users.updateOne({ _id: new ObjectId(user_id) }, { $set: { email: newEmail } });
      res.status(200).send(update);
    }
  } catch (err) {
    console.log(err);
    res.status(500);
    res.send();
  }
}
