import { MongoClient } from "mongodb";

export default async function groupOffersByDate(req, res) {
  try {
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const offers = db.collection("offers");

    // try {
    const groups = await offers.aggregate([
      {
        $project: {
          yearMonthDay: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$date"
            }
          }
        }
      },
      {
        $group: {
          _id: "$yearMonthDay",
          count: { $sum: 1 }
        }
      }
    ])
      .toArray();

    console.log(groups)

    res.status(200);
    res.json({ groups: groups });

  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: "error occured" });
  }
}
