import { MongoClient, ObjectId } from "mongodb";

export default async function get(req, res) {
  try {
    if (req.method === "POST") {
      if (req.body) {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        const db = client.db(process.env.DATABASE_NAME);
        const offers = db.collection("offers");
        const { shopId } = req.body;

        const offersDetails = await offers
          .aggregate([
            {
              $match: { shop_id: new ObjectId(shopId) },
            },
            {
              $lookup: {
                from: "users",
                localField: "user_id",
                foreignField: "_id",
                as: "user_details",
              },
            },
            {
              $unwind: "$user_details",
            },
            {
              $lookup: {
                from: "poi",
                localField: "shop_id",
                foreignField: "_id",
                as: "shop_details",
              },
            },
            {
              $unwind: "$shop_details",
            },
            {
              $lookup: {
                from: "products",
                localField: "product_id",
                foreignField: "_id",
                as: "product_details",
              },
            },
            {
              $unwind: "$product_details",
            },
            // {
            //   $lookup: {
            //     from: "prices",
            //     localField: "product_details.id",
            //     foreignField: "id",
            //     as: "prices",
            //   },
            // },
            // {
            //   $unwind: "$prices",
            // },
          ])
          .toArray();
        console.log(offersDetails)
        res.status(200);
        res.json({ offersDetails });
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
