import mongoose, { Schema } from "mongoose";
import { AvailableTaskStatus, TaskProgressEnum } from "../utils/constants.js";

const taskSchema = new Schema(
  {
    title : {
        type : String , 
        required : true , 
        trim : true, 
    }, 
    description : String , 
    project : {
        type : Schema.Types.ObjectId, 
        ref : "Project",
        required : true, 
    },
    assignedBy : {
        type : Schema.Types.ObjectId,
        ref : "User" ,
        required : true , 

    },
    assignedTo : {
        type : Schema.Types.ObjectId,
        ref : "User",
        required : true ,
    },
    status  :{
        type : String, 
        enum : AvailableTaskStatus,
        default : TaskProgressEnum.TODO,
    },
    attachment : {
        type : [{
            url : String, 
            size : String, 
            mimeType :String,  
        }],
        default : []
    }
  },
  {
    timestamps: true,
  },
);


export const Task = mongoose.model("Task", taskSchema)