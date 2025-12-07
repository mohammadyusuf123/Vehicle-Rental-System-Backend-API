
import { Request, Response } from "express";
import userServices from "./user.services";


//get all users
const getAllUsers=async(req:Request,res:Response)=>{
    try {
       const result = await userServices.getAllUsers();
       res.status(200).json({
           success:true,
           message:'Users fetched successfully',
           data:result.rows
       })
    } catch (error:any) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            message: 'Internal Server Error'
         });
        
    }
}

//get user by id
const getUserById=async(req:Request,res:Response)=>{
     try {
            const userId=req.params.id
        const result = await userServices.getUserById(userId);
        if (result.rows.length === 0) {
            res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json({
            success:true,
            message:'User fetched successfully',
            data:result.rows[0]
        })
     } catch (error:any) {
         console.error(error);
         res.status(500).json({ 
             success: false,
             message: 'Internal Server Error'
          });
         
     }
}

//delete user
const deleteUser=async(req:Request,res:Response)=>{
     try {
        const userId=req.params.id
        const result = await userServices.deleteUser(userId);
         if (result.rows.length === 0) {
            res.status(404).json({ error: 'User not found' });
        } else {
               res.status(200).json({
            success:true,
            message:'User deleted successfully',
            data:result.rows[0]
        })
        }
     
     } catch (error:any) {
         console.error(error);
         res.status(500).json({ 
             success: false,
             message: 'Internal Server Error'
          });
         
     }
}

//update user
const updateUser=async(req:Request,res:Response)=>{
    try {
        const userId=req.params.id
        const {name,email,phone,role}=req.body
        const requestingUser = req.user;
        const result = await userServices.updateUser(userId,name,email,phone,role,requestingUser);
        res.status(200).json({
            success:true,
            message:'User updated successfully',
            data:result.rows[0]
        })
    } catch (error:any) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            message: 'Internal Server Error'
         });
        
    }
}
const userController={
    getAllUsers,
    getUserById,
    deleteUser,
    updateUser
}   
export default userController