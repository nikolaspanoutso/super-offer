import { MongoClient } from "mongodb";

export default async function register(req, res) {
  try {
    if (req.method === "POST") {
      if (req.body) {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        const db = client.db(process.env.DATABASE_NAME);
        const users = db.collection("users");
        const { username, password, email } = req.body;

        let userExists = await users.findOne({ username: username });
        if (userExists) {
          res.status(400);
          res.json({ message: "Username Already Exists" });
        }
        else {
          let result = await users.insertOne({
            username: username,
            password: password,
            email: email,
            is_admin: false,
            points: 0,
            total_points: 0
          });
            console.log(result);
          if (result.insertedId) {
            res.status(200);
            res.json({message: "Successful registration"});
          } else {
            res.status(500);
            res.json({message: "Unsuccessful registration"});
          }
        }
      }
    } else {
      res.status(405);
      res.json({ message: "Unacceptable method" });
    }
  } catch (err) {
    res.status(503);
    res.json({ message: "Service Unavailable" });
    console.log(err);
  }
}
