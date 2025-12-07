import { pool } from "../../config/db"


//create vehicle
const createVehicle=async(vehicle_name:string,type:string,registration_number:string,daily_rent_price:number,availability_status:string)=>{
    try{
        const result=await pool.query(`INSERT INTO vehicles (vehicle_name,type,registration_number,daily_rent_price,availability_status) VALUES ($1,$2,$3,$4,$5) RETURNING *`,[vehicle_name,type,registration_number,daily_rent_price,availability_status])
  return result
    }catch(error){
        console.error(error);
        throw new Error('Internal Server Error');
  }
    
}

//get all vehicles

const getAllVehicles=async()=>{
    try {
        const result=await pool.query(`SELECT * FROM vehicles`)
        return result
    } catch (error) {
        console.error(error);
        throw new Error('Internal Server Error');
    }
}
//get vehicle by id
const getVehicleById=async(id:any)=>{
    try {
        const result=await pool.query(`SELECT * FROM vehicles WHERE id=$1`,[id])
        return result
    } catch (error) {
        console.error(error);
        throw new Error('Internal Server Error');
    }
}
//delete vehicle

const deleteVehicle = async (id: any) => {
    
    try {
        await pool.query('BEGIN');

        // 1. Checking if vehicle exists
        const vehicleCheck = await pool.query(
            `SELECT id, vehicle_name FROM vehicles WHERE id = $1`,
            [id]
        );

        if (vehicleCheck.rows.length === 0) {
            throw new Error('Vehicle not found');
        }

        // 2. Check for active bookings
        const activeBookings = await pool.query(
            `SELECT id FROM bookings 
             WHERE vehicle_id = $1 
             AND status = 'active'`,
            [id]
        );

        if (activeBookings.rows.length > 0) {
            throw new Error('Cannot delete vehicle with active bookings');
        }

        // 3. Delete the vehicle 
        const result = await pool.query(
            `DELETE FROM vehicles WHERE id = $1 RETURNING *`,
            [id]
        );

        await pool.query('COMMIT');

        return result;

    } catch (error) {
        await pool.query('ROLLBACK');
        throw error;
    } 
};

//update vehicle
const updateVehicle=async(id:any,vehicle_name:string,type:string,registration_number:string,daily_rent_price:number,availability_status:string)=>{
        try{
            const result=await pool.query('UPDATE vehicles SET vehicle_name=$2,type=$3,registration_number=$4,daily_rent_price=$5,availability_status=$6 WHERE id=$1  RETURNING *',[id,vehicle_name,type,registration_number,daily_rent_price,availability_status])
            return result
        }catch(error){
            console.error(error);
            throw new Error('Internal Server Error');
        }
}
export const vehicleServices={
    createVehicle,
    getAllVehicles,
    getVehicleById,
    deleteVehicle,
    updateVehicle

}
