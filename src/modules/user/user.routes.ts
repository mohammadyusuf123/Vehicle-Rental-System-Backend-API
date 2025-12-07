import { Router } from "express";
import userController from "./user.controller";
import authMiddleware from "../../middleware/auth";


const router=Router()

//get all user
router.get("/users",authMiddleware("admin"),userController.getAllUsers)

//get user by id
router.get("/users/:id",userController.getUserById)

//delete user
router.delete("/users/:id",authMiddleware("admin"),userController.deleteUser)

//update user

router.put("/users/:id",authMiddleware('admin','customer'),userController.updateUser)






export const userRouters=router