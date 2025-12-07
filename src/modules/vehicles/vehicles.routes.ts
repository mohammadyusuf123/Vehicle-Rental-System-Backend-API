import { Router } from "express";
import vehicleController from "./vehicles.controller";
import authMiddleware from "../../middleware/auth";



const router=Router()

//create vehicle
router.post("/vehicles",authMiddleware("admin"),vehicleController.createVehicle)
//get all vehicles
router.get("/vehicles",vehicleController.getAllVehicles)
//get vehicle by id
router.get("/vehicles/:vehicleId",vehicleController.getVehicleById)
//delete vehicle
router.delete("/vehicles/:vehicleId",authMiddleware("admin"),vehicleController.deleteVehicle)
//update vehicle
router.put("/vehicles/:vehicleId",authMiddleware("admin"),vehicleController.updateVehicle)

export const vehicleRoutes=router