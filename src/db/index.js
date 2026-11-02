import mongoose from "mongoose";

// const connect = mongoose.connect(process.env.MONGO_URI) , we can simply  do this, but a lot of error can occur, which can disturb our flow , so we'll resolve it using try catch

async function connectDB(){
    try {
       await mongoose.connect(process.env.MONGO_URI)
        console.log("✅ MongoDB connected")
        
    } catch (error) {
        console.log("Connection failed ", error)
        
    }
}

export default connectDB