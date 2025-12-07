import { Request, Response } from "express";
import { authServices } from "./auth.services";
//create user
const createUser = async (req: Request, res: Response) => {
    try {
        const { name, email, password, phone, role } = req.body;
        const result = await authServices.createUser(name, email, password, phone, role);
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            message: 'Internal Server Error'
         });
    }
};

//login user

const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const result = await authServices.loginUser(email, password);
        res.status(200).json({
            success: true,
            message: 'User logged in successfully',
            data: result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            message: 'Internal Server Error'
         });
    }
}
const authController = {
    createUser,
    loginUser
};
export default authController