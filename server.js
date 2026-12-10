const express = require("express")
const cors = require("cors")
const path = require("path")
const morgan = require("morgan")
require('dotenv').config({ path: "./config.env" })
const { MongoClient, ObjectId } = require("mongodb");
const uri = process.env.MONGODB_PREFIX +
    process.env.MONGODB_USERNAME + ":" +
    process.env.MONGODB_PASSWORD +
    process.env.MONGODB_URL;
const client = new MongoClient(uri);
const db = client.db("fullstack")

const LESSONS = "lesson"
const ORDERS = "orders"
const TEACHERS = "teachers"


async function start() {
    await client.connect()
    console.log("Connected to MongoDB Atlas")
    // app.listen(PORT, () => console.log("Server running on port " + PORT))
    const server = app.listen(PORT, ()=> {

        const { address, port } = server.address();
        const host = address === '::' || address === '0.0.0.0' ? 'localhost' : address;
        console.log(`Server running at http://${host}:${port}`);
    })
}
start()



const app = express()
const PORT = process.env.PORT || 3000
const hideId = { projection: { _id: 0 } }
const imagePath = path.resolve(__dirname, "images")
app.use("/images", express.static(imagePath))
app.use("/images", (request, response) => {
    response.status(404).send("Image not found")
})

app.use(cors())
app.use(express.json())
app.use(morgan("dev"))



app.get('/lesson', async (request, response) => {
    let collection = await db.collection('lesson');
    let results = await collection.find({}).toArray();
    console.log('Results', results);
    response.send(results)
})

app.post('/lesson', async (request, response)=> {

})

app.get("/healthcheck", (request, response) =>  {
    response.send("Server is up and running!")
})

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" })
})

app.use((err, req, res, next) => {
    console.error(err)
    res.status(500).json({ error: "Server error" })
})



