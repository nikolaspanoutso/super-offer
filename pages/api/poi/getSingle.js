import { MongoClient, ObjectId } from "mongodb";

export default async function getSingle(req, res) {
    try {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        const db = client.db(process.env.DATABASE_NAME);
        const poi = db.collection("poi");

        const { shopId } = req.body;

        const information = await poi.findOne(
            { _id: new ObjectId(shopId) },
        );
        
        res.status(200);
        res.json({ results: information.name});
    } catch (err) {
        console.log(err);
        res.status(500);
        res.json({ message: "error occured" });
    }
}
