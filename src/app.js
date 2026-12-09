import express from "express";
import dotenv from "dotenv"
import cors from "cors"

dotenv.config({
     path: "./.env"
}
)

const app = express();

// BASIC CONFIGURATIONS
app.use(express.json( { limit:"16KB"})) //ALLOWING MY SERVER TO RECIEVE JSON DATA , WITH A LIM OF 16 KB

app.use(express.urlencoded({extended:true , limit:"16KB"})) //for getting the frontend data like form data from url to the server

app.use(express.static("public")) //serve static pages from public directory.
//CORS CONFIGUATIONS

app.use(cors({
    origin : process.env.CORS_ORIGIN?.split(",") ||  "http://localhost:5173",
    credentials : true,
    methods : ["GET", "POST" , "PUT" , "DELETE" , "PATCH" , "OPTIONS"], 
    allowedHeaders: ["Content-Type","Authorization"]
}))  //to enable cross orign resource exchange.


//import the routes

import healthCheckRouter from "./routes/healthcheck.route.js"
import authRouter from "./routes/auth.route.js"  //since a default import have no name , we can actually name it anything.
import projectRouter  from "./routes/project.routes.js"
import cookieParser from "cookie-parser";
app.use(cookieParser())


app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/projects", projectRouter);


//since the authRouter itself is  "/register", registerUser, so it (app.use) basically is adding a prefix to it , so the whole thing becomes "/api/v1/auth"  +  "/register"  =  /api/v1/auth/register , similarily for /healthCheck , the prefix was "/"


app.get("/",(req,res)=>{
    res.send("This is the home page !")
})

app.get("/instagram" , (req, res)=>{
    res.send("This is an instagram page ! ")
})



export default app;
