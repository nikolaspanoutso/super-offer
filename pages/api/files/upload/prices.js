import { MongoClient, ObjectId } from "mongodb";

export default async function upload(req, res) {
    console.log(req.body);
    if (req.method === "POST") {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        const db = client.db(process.env.DATABASE_NAME);
        const { data } = req.body;
        console.log(data);

        const products = db.collection("products");
        const priceCollection = db.collection("prices");

        const existingPriceList = await priceCollection.find().toArray();
        const existingIds = new Set(existingPriceList.map(item => item._id.toString()));


        const nameToId = {};
        const allProducts = await products.find().toArray();
        allProducts.forEach(product => {
            nameToId[product.name] = product._id;
        });

        const updatedPriceList = data.map(item => ({
            product_id: nameToId[item.name],
            prices: item.prices.map((sub_item) => ({
                "date": new Date(sub_item.date),
                "price": sub_item.price
            }))
        }));

        for (const item of updatedPriceList) {
            const itemId = item.product_id.toString();

            if (existingIds.has(itemId)) {
                await priceCollection.replaceOne({ product_id: new ObjectId(item.product_id) }, item);
                existingIds.delete(itemId);
            } else {
                await priceCollection.insertOne(item);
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
