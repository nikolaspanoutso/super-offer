import { MongoClient } from 'mongodb';

export default async function login(req, res) {
  try {
    if (req.method === 'POST') {
      const client = new MongoClient(process.env.MONGO_URI);
      await client.connect();
      const db = client.db(process.env.DATABASE_NAME);
      const users = db.collection('users');
      const {usernameEmail, password} = req.body;
      const user = await users.findOne({
        $or: [
          { username: usernameEmail, password: password },
          { email: usernameEmail, password: password },
        ],
        $and: [
          {password: password}
        ]
      });
      console.log("USER :: ", user)
      if (user) {
        res.status(200).send({ username: user.username, isAdmin: user.is_admin, id: user._id });
      } else {
        res.status(406);
        res.json({ message: 'User Not Found' });
      }
    }
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: 'Unacceptable method' });
  }
}
