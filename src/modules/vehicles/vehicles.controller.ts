import { Request, Response } from "express";
import { vehicleServices } from "./vehicles.services";


//create vehicle
const createVehicle=async(req:Request,res:Response)=>{
    try{
        const {vehicle_name,type,registration_number,daily_rent_price,availability_status}=req.body
        const result=await vehicleServices.createVehicle(vehicle_name,type,registration_number,daily_rent_price,availability_status)
        res.status(201).json({
            success:true,
            message:'Vehicle created successfully',
            data:result.rows[0]
        })
    }catch(error){
        console.error(error);
        res.status(500).json({ 
            success: false,
            message: 'Internal Server Error'
         });
    }
}

//get all vehicles
const getAllVehicles=async(req:Request,res:Response)=>{
    try{
        const result=await vehicleServices.getAllVehicles()
        if(result.rows.length===0){
            res.status(404).json({
                success:false,
                message:'No vehicles found'
            })
        }
        res.status(200).json({
            success:true,
            message:'Vehicles fetched successfully',
            data:result.rows
        })
    }catch(error){
        console.error(error);
        res.status(500).json({ 
            success: false,
            message: 'Internal Server Error'
         });
    }
}
//get vehicle by id
 const getVehicleById=async(req:Request,res:Response)=>{
    try{
        const id=req.params.id
        const result=await vehicleServices.getVehicleById(id)
         if(result.rows.length===0){
            res.status(404).json({
                success:false,
                message:'No vehicles found'
            })
        }
        res.status(200).json({
            success:true,
            message:'Vehicle fetched successfully',
            data:result.rows[0]
        })
    }catch(error){
        console.error(error);
        res.status(500).json({ 
            success: false,
            message: 'Internal Server Error'
         });
    }
 }

 //delete vehicle
const deleteVehicle = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({
                success: false,
                message: 'Invalid vehicle ID'
            });
        }

        const result = await vehicleServices.deleteVehicle(id);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Vehicle not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Vehicle deleted successfully',
            data: result.rows[0]
        });

    } catch (error: any) {
        console.error('Delete vehicle error:', error);

        if (error.message === 'Vehicle not found') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === 'Cannot delete vehicle with active bookings') {
            return res.status(409).json({
                success: false,
                message: error.message,
                details: 'Please wait until all active bookings are completed or cancelled'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

 //update vehicle
 const updateVehicle=async(req:Request,res:Response)=>{
     try{
         const id=req.params.id
         const {vehicle_name,type,registration_number,daily_rent_price,availability_status}=req.body
         const result=await vehicleServices.updateVehicle(id,vehicle_name,type,registration_number,daily_rent_price,availability_status )
         console.log(result.rows[0]);
         if(result.rows.length===0){
            res.status(404).json({
                success:false,
                message:'No vehicles found'
            })
        }
         res.status(200).json({
             success:true,
             message:'Vehicle updated successfully',
             data:result.rows
         })
     }catch(error){
         console.error(error);
         res.status(500).json({ 
             success: false,
             message: 'Internal Server Error'
          });
     }
 }
const vehicleController={
    createVehicle,
    getAllVehicles,
    getVehicleById,
    deleteVehicle,
    updateVehicle
}

export default vehicleController