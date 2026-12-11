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


const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(morgan("dev"))

const imagePath = path.resolve(__dirname, "images")
app.use("/images", express.static(imagePath))
app.use("/images", (request, response) => {
    response.status(404).send("Image not found")
})

function isValidId(id) { return ObjectId.isValid(id) && String(new ObjectId(id)) === id }

app.get("/lessons", async (request, response) => {
   const lessons = await db.collection(LESSONS).find({}).toArray()
   response.json(lessons)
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
    if (!isValidId(id)) {
        return response.status(400).json({ error: "Invalid lesson id" })
    }

    const space = Number(request.body.space)
    if (!Number.isInteger(space) || space < 0) {
        return response.status(400).json({ error: "space must be a whole number 0 or more" })
    }
    
    const query = { _id: new ObjectId(id) }
    const result = await db.collection(LESSONS)
        .updateOne(query, { $set: { space } })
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
    if (!isValidId(id)) {
        return response.status(400).json({ error: "Invalid teacher id" })
    }

    const teacher = await db.collection(TEACHERS)
        .findOne({ _id: new ObjectId(id) })
    if (!teacher) {
        return response.status(404).json({ error: "Teacher not found" })
    }

   const lessons = await db.collection(LESSONS)
    .find({ id: { $in: teacher.lessonIDs || [] } }).toArray()
    response.json(lessons)
})

app.get("/healthcheck", (request, response) =>  {
    response.send("Server is up and running!")
})

app.use((request, response) => {
    response.status(404).json({ error: "Route not found" })
})

app.use((err, request, response, next) => {
    console.error(err)
    response.status(500).json({ error: "Server error" })
})

async function start() {
    try {
        await client.connect()
        console.log("Connected to MongoDB Atlas")
        app.listen(PORT, () => console.log("Server running on port " + PORT))
    } catch (err) {
        console.error("Could not connect to MongoDB:", err.message)
        process.exit(1)
    }
}
start()



