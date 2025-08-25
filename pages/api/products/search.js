import { MongoClient } from "mongodb";

export default async function search(req, res) {
    try {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        const db = client.db(process.env.DATABASE_NAME);
        const productsList = db.collection("products");
        const { searchValue } = req.body;

        let products = await productsList
            .find({ name: { $regex: `${searchValue}`, $options: "i" } })
            .toArray();

        res.status(200);
        res.json({ results: products });
    } catch (err) {
        console.log(err);
        res.status(500);
        res.json({ message: "error occured" });
    }
}
