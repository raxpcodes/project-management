import {ApiResponse} from  "../utils/api-response.js"
import { asyncHandler } from "../utils/asyncHandler.js"


/* This method also works but it is risky with try/catch and can cause the app to freeze, to tackle this we use Higher order fucntions

export const healthCheck = async (req , res , next)=>{
    try {
        const user = await getdatafromUser() //since db is involved 
        res
        .status(200)
        .json(new ApiResponse(200, {message : "Server is running "} ))
    } catch (error) {

    next(error)
        
    }
}

*/

export const healthCheck = asyncHandler( async (req , res )=>{
    res.status(200).json(new ApiResponse(200, {message : "Server is running "}))
})          

