import { MongoClient } from "mongodb";

export default async function searchPoi(req, res) {
    try {
        const client = new MongoClient(process.env.MONGO_URI);
        await client.connect();
        const db = client.db(process.env.DATABASE_NAME);
        const products = db.collection("products");
        const prices = db.collection("prices");
        const prices_test = db.collection("prices_test");


        const allProducts = await products.find({}).toArray();
        const allPrices = await prices.find({}).toArray();
        let samplePrice = allPrices[0]
        

        const productNames = allProducts.map((item) => item.name)

        delete samplePrice._id
        delete samplePrice.product_id

        samplePrice.prices[0].price = 1.54
        

        const formatted_prices = productNames.map((item) => ({
            "name": item,
            prices: samplePrice.prices
        }))

        console.log(formatted_prices[0])

        await prices_test.insertMany(formatted_prices)
        

        res.status(200);
        res.json({ results: "Success" });
    } catch (err) {
        console.log(err);
        res.status(500);
        res.json({ message: "error occured" });
    }
}
