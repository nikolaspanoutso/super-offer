import { MongoClient, ObjectId } from "mongodb";

export default async function deleteOffer(req, res) {
    try {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        const db = client.db(process.env.DATABASE_NAME);
        const offers = db.collection("offers");

        const { offerId } = req.body;

        const result = await offers.deleteOne({
            _id: new ObjectId(offerId),
        });

        res.status(200);
        res.json({ result });
    } catch (err) {
        console.log(err);
        res.status(500);
        res.json({ message: "error occured" });
    }
}
