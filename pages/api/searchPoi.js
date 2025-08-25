import { MongoClient } from "mongodb";

export default async function searchPoi(req, res) {
  try {
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const poi = db.collection("poi");
    const { searchValue } = req.body;

    const shops = await poi.aggregate([
      {
        $match: {
          name: { $regex: `${searchValue}`, $options: "i" }
        }
      },
      {
        $lookup: {
          from: "offers",
          localField: "_id",
          foreignField: "shop_id",
          as: "offers"
        }
      },
      {
        $lookup: {
          from: "products",
          localField: "offers.product_id",
          foreignField: "_id",
          as: "products"
        }
      },
      {
        $addFields: {
          "offers": {
            "$map": {
              "input": "$offers",
              "in": {
                "$mergeObjects": [
                  "$$this",
                  {
                    "product": {
                      "$arrayElemAt": [
                        "$products",
                        {
                          "$indexOfArray": [
                            "$products._id",
                            "$$this.product_id"
                          ]
                        }
                      ]
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        $project: { "products": 0 }
      }
    ]).toArray()

    res.status(200);
    res.json({ results: shops });
  } catch (err) {
    console.log(err);
    res.status(500);
    res.json({ message: "error occured" });
  }
}
