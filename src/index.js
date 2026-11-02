import dotenv from "dotenv";  //importing the env file
import connectDB from "./db/index.js"
dotenv.config({
    path:"./.env",
})

import app from "./app.js"  //many devs prefer, that since it is the visiting page of my site ; why should write a express code at all.




const port = process.env.PORT || 8080  //IMPORTING THE PORT FROM .ENV FILE , IF NOT FOUND , THEN PORT = 8080

connectDB()
.then(()=>{
    app.listen(port, ()=>{
    console.log(` Server is listening on http://localhost:${port}`)
})
})
.catch((err)=>{
    console.error("MongoDB connection failed" , err)
    process.exit(1)
})



