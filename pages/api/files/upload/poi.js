import { MongoClient } from "mongodb";

export default async function upload(req, res) {
    console.log(req.body);
    // try {
    if (req.method === "POST") {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        const db = client.db(process.env.DATABASE_NAME);
        const { data } = req.body;
        console.log(data);

        let operations = [];


        operations = data.map(obj => ({
            updateOne: {
                filter: { name: obj.name, shop: obj.shop },
                update: { $setOnInsert: obj },
                upsert: true
            }
        }));


        if (data) {
            const col = db.collection("poi");

            const result = await col.bulkWrite(operations);
            if (result) {
                res.status(200);
                res.json({ message: "OK" });
            } else {
                res.status(500);
                res.json({ message: "QUERY ERROR" });
            }
        }
    } else {
        res.status(500);
        res.json({ message: "NOT A POST REQUEST" });
    }

}
export const config = {
    api: {
        bodyParser: {
            sizeLimit: "250mb",
        },
    },
};
