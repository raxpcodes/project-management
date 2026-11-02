class apiError extends Error{
    constructor(statusCode, message= "Something went wrong !",errors=[] , stack="" ){
        super(message) //inheting from parent class requires super keyword
        this.message= message,
        this.errors = errors
        this.statusCode = statusCode
        this.success = false
        this.data = null
        
        if(stack){
            this.stack = stack

        }else{
            Error.captureStackTrace(this, this.constructor)
        }
    }
}


export{ apiError }