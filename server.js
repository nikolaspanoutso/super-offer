const cron = require('node-cron');
const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

const { MONGO_URI, DATABASE_NAME } = process.env;

const client = new MongoClient(MONGO_URI);


cron.schedule('* * * * * *', async () => {
    console.log('Automatic service running');

    await client.connect();
    const db = client.db(DATABASE_NAME);
    const offers = db.collection("offers");

    const query = {
        expiry_date: { $lt: new Date() },
    };

    offers.find(query).forEach((doc) => {
        if (doc.criterion1 || doc.criterion2) {
            const oldExpiryDate = new Date(doc.expiry_date);
            let newExpiryDate = new Date();
            newExpiryDate.setDate(oldExpiryDate.getDate() + 7);
            newExpiryDate = new Date(newExpiryDate.toISOString());

            console.log(`oldExpiryDate: ${oldExpiryDate}`)
            console.log(`newExpiryDate: ${newExpiryDate}`)

            offers.findOneAndUpdate(
                { _id: new ObjectId(doc._id) },
                { $set: { expiry_date: newExpiryDate, criterion1: false, criterion2: false } }
            );

            return; // Skip deletion
        }

        // Delete the document
        offers.deleteOne({ _id: doc._id }, (deleteErr, result) => {
            if (deleteErr) {
                console.error('Failed to delete document:', deleteErr);
            } else {
                console.log('Document deleted:', doc);
            }
        });
    });

});

cron.schedule('* * * * * *', async () => {
    await client.connect();
    const db = client.db(DATABASE_NAME);
    const users = db.collection("users");
    const tokens = db.collection("tokens");

    const totalUsers = await users.find({}).toArray()

    const today = new Date()
    // today.setDate(today.getDate() + 11);
    const todayDay = today.getDay()
    const todayMonth = today.getMonth() + 1
    const todayYear = today.getFullYear()

    let tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow = new Date(tomorrow.toISOString());
    const tomorrowMonth = tomorrow.getMonth() + 1
    const tomorrowYear = tomorrow.getFullYear()

    const todayTokenRecord = await tokens.findOne({
        month: todayMonth,
        year: todayYear
    })

    const tomorrowTokenRecord = await tokens.findOne({
        month: tomorrowMonth,
        year: tomorrowYear
    })

    if (todayTokenRecord !== null && tomorrowTokenRecord !== null) {
        console.log("middle")
    } else if (todayTokenRecord !== null && tomorrowTokenRecord === null) {
        console.log("end")

        const tokensToShare = todayTokenRecord.tokens * 0.8
        const total_user_points = await users
            .aggregate([{ $group: { _id: null, totalPoints: { $sum: "$points" } } }])
            .toArray();
        const total_points = total_user_points[0].totalPoints;

        totalUsers.map(async (user) => {
            const allocatedTokens = Math.floor(
                (user.points / total_points) * tokensToShare
            );
            await users.updateOne(
                { _id: new ObjectId(user._id) },
                {
                    $set: { allocated_tokens: allocatedTokens },
                    $inc: { total_allocated_tokens: allocatedTokens },
                }
            );
        });
    } else if (todayTokenRecord === null && tomorrowTokenRecord === null) {
        console.log("start")
        // Create new token record with today month and today year with tokens
        await tokens.insertOne({
            month: todayMonth,
            year: todayYear,
            tokens: totalUsers.length * 100
        })
    }
});
