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

const LESSONS = "lessons"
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



app.get("/lessons", async (request, response) => {
   const lessons = await db.collection(LESSONS).find({}).toArray()
   response.json(lessons)
})

app.post('/lessons', async (request, response)=> {

})

app.post("/orders", async (request, response) => {
    const { name, phone, lessonIDs, spaces } = request.body

    if (!name || !phone || !Array.isArray(lessonIDs) || lessonIDs.length === 0) {
        return response.status(400)
          .json({ error: "name, phone and lessonIDs are required" })
    }

    const order = { name, phone, lessonIDs, spaces: Number(spaces) }
    const result = await db.collection(ORDERS).insertOne(order)
    response.status(201).json(result)
})

app.put("/lessons/:id", async (request, response) => {
    const id = request.params.id
    if (!isValid(id)) {
        return response.status(400).json({ error: "Invalid lesson id" })
    }
    const query = { _id: newObjectId(id) }
    const result = await db.collection(LESSONS)
        .updateOne(query, { $set: request.body })
    if (result.matchedCount === 0) {
        return response.status(404).json({ error: "Lesson not found" })
    }
    response.json(result)
})

app.get("/teachers", async (request, response) => {
    const teachers = await db.collection(TEACHERS).find({}).toArray()
    response.json(teachers)
})

app.get("/teachers/:id/lessons", async (request, response) => {
    const id = request.params.id
    if (!isValid(id)) {
        return response.status(404).json({ error: "Teacher not found" })
    }

    const ids = (teacher.lessonIDs || [])
         .filter(isValidId)
         .map(lessonId => newObjectId(lessonId))
    const lessons = await db.collection(LESSONS)
          .find({ _id: { $in: ids } }).toArray()
    response.json(lessons)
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



