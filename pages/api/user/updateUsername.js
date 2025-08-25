import { MongoClient, ObjectId } from 'mongodb';

export default async function processedUpload(req, res) {
  const { user_id, newUsername } = req.body;
  try {
    if (req.method === 'POST') {
      const client = new MongoClient(process.env.MONGO_URI);
      await client.connect();
      const db = client.db(process.env.DATABASE_NAME);
      const users = db.collection('users');

      const checkExistingUsername = await users.find({ username: newUsername }).toArray();
      if (checkExistingUsername.length === 0) {
        await users.updateMany({ _id: new ObjectId(user_id) }, { $set: { username: newUsername } });
        res.status(200).send({ message: 'success', exisitingUsername: false });
      } else {
        res.status(200).send({ message: 'error', exisitingUsername: true });
      }
    }
  } catch (err) {
    console.log(err);
    res.status(500);
    res.send();
  }
}
