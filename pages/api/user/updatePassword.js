import { MongoClient, ObjectId } from 'mongodb';

export default async function updatePassword(req, res) {
  const { user_id, newPassword } = req.body;
  try {
    if (req.method === 'POST') {
      const client = new MongoClient(process.env.MONGO_URI);
      await client.connect();
      const db = client.db(process.env.DATABASE_NAME);
      const users = db.collection('users');

      await users.updateMany({ _id: new ObjectId(user_id) }, { $set: { password: newPassword } });
      res.status(200).send({ message: 'success', exisitingUsername: false });
    }
  } catch (err) {
    console.log(err);
    res.status(500);
    res.send();
  }
}
