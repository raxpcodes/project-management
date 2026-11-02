import {Router} from "express"
import {healthCheck} from "../controllers/healthcheck.controller.js"

const router = Router()

router.route("/").get(healthCheck)  

//why we are routing on "/" , when the prd asked for routing on /api/v1/healthcheck/ ; the answer is we will route  the former in app.js , not here and this is a common practice.

export default router 