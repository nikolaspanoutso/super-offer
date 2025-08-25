import { MongoClient } from "mongodb";

export default async function leaderboard(req, res) {
  try {
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const users = db.collection("users");

    const leaderboard = await users
      .aggregate([
        {
          $sort: {
            points: -1,
          },
        },
        {
          $project: {
            username: 1,
            points: 1,
          },
        },
      ])
      .toArray();

    res.status(200);
    res.json(leaderboard);
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: "error occured" });
  }
}
[
  {
    $sort: {
      points: -1,
    },
  },
  {
    $project: {
      username: 1,
      points: 1,
    },
  },
];
