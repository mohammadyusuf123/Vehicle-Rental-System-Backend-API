import { Router } from "express";
import authController from "./auth.controller";
const router=Router()



//create user
router.post("/auth/signup",authController.createUser)

//log in user
router.post("/auth/signin",authController.loginUser)




export const authRoutes=router