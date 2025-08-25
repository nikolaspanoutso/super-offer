import { MongoClient } from "mongodb";

export default async function get(req, res) {
    try {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        const db = client.db(process.env.DATABASE_NAME);
        const productsCollection = db.collection("products");

        let products = await productsCollection
            .aggregate([
                {
                    $project: {
                        image_url: 0,
                        prices: 0,
                    },
                },
            ])
            .toArray();

        res.status(200);
        res.json({ products });
    } catch (err) {
        console.log(err);
        res.status(500);
        res.json({ message: "error occured" });
    }
}
