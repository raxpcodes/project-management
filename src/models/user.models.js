
import mongoose , { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"
import crypto from "crypto"
import dotenv from "dotenv"
dotenv.config({
    path: "../.env"
}
)


const userSchema = Schema({
    avatar : {
        type : {
            url : String , 
            localPath : String, 

        },
        default : {
            url : "https://placehold.co/200x200",
            localPath : ""

        }
    },
    username: {
        type : String , 
        require : true , 
        unique : true,   
        trim : true , 
        lowercase : true,
        index : true, 
    },
    email : {
        type : String , 
        trim: true, 
        required : true, 
        unique : true ,
        lowercase: true,   
    },
    fullName : {
        type : String ,
        trim : true ,
    },
    password : {
        type : String , 
        required : [true, "Password is required"], //this is used for giving our custom errors
    },
    isEmailVerified: {
        type : Boolean,
        default : false,
    },
    refreshToken : {
        type : String , 


    },
    forgotPasswordToken: {
        type : String ,
    
    },
    forgotPasswordExpiry : {
        type : Date 
    },
    emailVerificationToken : {
        type : String,
    },
    emailVerificationExpiry : {
        type : Date,
    }
}, {
    timestamps : true, 
})

userSchema.pre("save" , async function(){
    if(!this.isModified("password")) return 
   this.password = await  bcrypt.hash(this.password, 10) 
    

})

userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password , this.password)
}

userSchema.methods.generateAccessToken=  function(){
    const secretKey = process.env.ACCESS_TOKEN_SECRET
    return jwt.sign({
        _id: this._id,
        email: this.email,
        username : this.username
        },
        secretKey, 
       {expiresIn : process.env.ACCESS_TOKEN_EXPIRY}
    )
}


userSchema.methods.generateRefreshToken = function (){
    const secretKey = process.env.REFRESH_TOKEN_SECRET
    return jwt.sign({
        _id : this._id,
    },
    secretKey, 
    { expiresIn : process.env.REFRESH_TOKEN_EXPIRY}
    )
}


userSchema.methods.generateTemperoryToken=  function (){
    const unhashedToken =     crypto.randomBytes(20).toString("hex")
    const hashedToken = crypto.createHash("sha256").update(unhashedToken).digest("hex")

    const tokenExpiry = Date.now() + (20*60*1000)

   

    return {unhashedToken , hashedToken, tokenExpiry}
}




export const User = mongoose.model("User" , userSchema)

