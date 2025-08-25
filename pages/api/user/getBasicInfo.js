import { MongoClient, ObjectId } from 'mongodb';

export default async function getBasicInfo(req, res) {
  try {
    const { user_id } = req.body;
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const users = db.collection('users');
    const information = await users.find({ _id: new ObjectId(user_id) }).toArray();
    res.status(200).send(information[0]);
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: 'error occured' });
  }
}
