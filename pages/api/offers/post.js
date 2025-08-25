import { MongoClient, ObjectId } from "mongodb";

export default async function postOffer(req, res) {

    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    const db = client.db(process.env.DATABASE_NAME);
    const products = db.collection("products");
    const offers = db.collection("offers");
    const users = db.collection("users");
    const prices = db.collection("prices");
    const { user_id, shop_id, product_name, price } = req.body;

    const product_details = await products.findOne({ name: product_name })
    const product_id = product_details._id

    const currentDate = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(currentDate.getDate() + 7);
    const expiryDateString = new Date(expiryDate.toISOString());

    const offerIllegibility = await checkOfferIllegibility(price, product_id, shop_id, db)

    console.log(`offerIllegibility: ${offerIllegibility}`)

    if (offerIllegibility) {
        const criterion1 = await checkCriterion1(price, product_id, db, user_id)
        const criterion2 = await checkCriterion2(price, product_id, db, user_id)

        await offers.insertOne({
            shop_id: new ObjectId(shop_id),
            user_id: new ObjectId(user_id),
            product_id: product_id,
            price: parseFloat(price),
            date: currentDate,
            expiry_date: expiryDateString,
            likes: 0,
            dislikes: 0,
            stock: true,
            criterion1: criterion1,
            criterion2: criterion2,
        });
        res.status(200);
        res.json({ results: "Success" });
    } else {
        res.status(200);
        res.json({ results: "Not illegible for offer post." });
    }


}


async function checkOfferIllegibility(price, product_id, shop_id, db) {
    const offers = db.collection("offers");

    const offer = await offers.findOne({
        shop_id: new ObjectId(shop_id),
        product_id: new ObjectId(product_id),
    })

    // Offer exists
    if (offer !== null) {
        const existingPrice = offer.price
        const twentyPercent = existingPrice * 0.2;

        // If new price is more than 20% lower than the existing price then approve offer posting
        if (price < (existingPrice - twentyPercent)) {
            return true
        } else {
            return false
        }
    } else {
        return true
    }

}

async function checkCriterion1(price, product_id, db, user_id) {
    const prices = db.collection("prices");
    const users = db.collection("users");

    const product_prices = await prices.findOne({ product_id: new ObjectId(product_id) })

    const priceList = product_prices.prices

    // Get yesterday's date
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    let yesterdaysPrice = priceList.filter(obj => {
        const objDate = new Date(obj.date);
        return objDate.toDateString() === yesterday.toDateString();
    });

    yesterdaysPrice = yesterdaysPrice[0].price
    const twentyPercent = yesterdaysPrice * 0.2;

    // If criterion 1 is fulfilled award user with 50 points and return true for the offer's attribute.
    if (price < (yesterdaysPrice - twentyPercent)) {
        const user = await users.findOneAndUpdate(
            { _id: new ObjectId(user_id) },
            { $inc: { points: 50, total_points: 50 } }
        );
        return true
    } else {
        return false
    }
}

async function checkCriterion2(price, product_id, db, user_id) {
    const prices = db.collection("prices");
    const users = db.collection("users");

    const product_prices = await prices.findOne({ product_id: new ObjectId(product_id) })

    const priceList = product_prices.prices

    // Get yesterday's date
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);

    const pastWeeksAveragePrice = priceList.map(obj => {
        const objDate = new Date(obj.date);
        if (objDate > lastWeek) {
            return obj.price
        }
    }).reduce((x, y) => x + y) / priceList.length;

    const twentyPercent = pastWeeksAveragePrice * 0.2;

    // If criterion 2 is fulfilled award user with 20 points and return true for the offer's attribute.
    if (price < (pastWeeksAveragePrice - twentyPercent)) {
        const user = await users.findOneAndUpdate(
            { _id: new ObjectId(user_id) },
            { $inc: { points: 20, total_points: 20 } }
        );
        return true
    } else {
        return false
    }
}
