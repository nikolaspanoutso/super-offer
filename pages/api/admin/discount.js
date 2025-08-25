import { MongoClient, ObjectId } from "mongodb";

export default async function calculateAverageDiscount(req, res) {
  const client = new MongoClient(process.env.MONGO_URI);
  await client.connect();
  const db = client.db(process.env.DATABASE_NAME);

  try {
    const { category, subcategory } = req.body;

    const offersCollection = db.collection('offers');
    const pricesCollection = db.collection('prices');
    const productsCollection = db.collection('products');

    // Step 1: Retrieve offers for the specified category or subcategory
    const filter = {};
    const filterProd = {}
    if (category) {
      filter["product_data.category"] = category;
      filterProd["category"] = category;
    }
    if (subcategory) {
      filter["product_data.subcategory"] = subcategory;
      filterProd["subcategory"] = subcategory;
    }

    const offers = await offersCollection
      .aggregate([
        {
          $lookup: {
            from: "products",
            localField: "product_id",
            foreignField: "_id",
            as: "product_data",
          },
        },
        {
          $unwind: "$product_data",
        },
        {
          $match: filter,
        },
      ])
      .toArray();

    const productIds = offers.map(offer => offer.product_id);
    const priceDocs = await pricesCollection.find({ product_id: { $in: productIds } }).toArray();

    // Create a map to store the prices for each product
    const productPricesMap = new Map();

    // Populate the map with the prices from the priceDocs
    priceDocs.forEach(doc => {
      const productId = doc.product_id;
      const prices = doc.prices;
      const productPrices = prices.map(priceObj => priceObj.price);
      productPricesMap.set(productId.toString(), productPrices);
    });

    const productAveragePricesMap = new Map();
    for (const [productId, productPrices] of productPricesMap) {
      const averagePrice = productPrices.reduce((sum, price) => sum + price, 0) / productPrices.length;
      productAveragePricesMap.set(productId.toString(), averagePrice);
    }

    let totalDiscount = 0;
    offers.forEach(offer => {
      const productId = offer.product_id.toString();
      const productPrices = productPricesMap.get(productId);
      const averagePrice = productAveragePricesMap.get(productId);
      const offerPrice = offer.price;
      const discount = offerPrice - averagePrice;
      totalDiscount += discount;
    });

    const averageDiscount = totalDiscount / offers.length;

    // Step 5: Display the average discount as a percentage in a graph
    console.log(`Average discount for ${category || 'all'} products in ${subcategory || 'all'} subcategory: ${averageDiscount}%`);
    
    res.status(200);
    res.json({ "averageDiscount": averageDiscount });
  } catch (error) {
    console.error('An error occurred:', error);
    res.status(200);
    res.json({ "error": error });
  } finally {
    await client.close();
  }


}