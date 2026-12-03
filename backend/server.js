const express=require("express")
const cors=require("cors")
const app=express()

const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const userRoutes = require("./routes/userRoutes")
const authRoutes = require("./routes/authRoutes")
const errormiddleware=require("./middleware/errorhandlingmiddleware")

app.use(cors())
app.use(express.json())
app.use("/api/users", userRoutes);
app.use("/api/auth",authRoutes);
app.use(errormiddleware)

app.listen(5001,()=>{
    console.log("Server is running on server 5001")
    console.log("success")
})