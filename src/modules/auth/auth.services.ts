import { pool } from "../../config/db";
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken'
//create user
const createUser=async(name:string,email:string,password:string,phone:string,role:string)=>{
     if (!name || !email || !password || !phone ) {
        throw new Error('All fields are required')
    }
    if(password.length<6){
        throw new Error('Password must be at least 6 characters')
    }
    if(password){
        const hashPassword = await bcrypt.hash(password as string, 10);
        password = hashPassword;
    }
try {
   const result=await pool.query(`INSERT INTO users (name,email,password,phone,role) VALUES ($1,$2,$3,$4,$5) RETURNING *`,[name,email,password,phone,role])
   return result
} catch (error) {
       console.error(error);
        throw new Error('Internal Server Error');
}
}
//log in user

const loginUser=async(email:string,password:string)=>{
    try {
        const result=await pool.query(`SELECT * FROM users WHERE email=$1`,[email])
        if(result.rows.length===0){
            throw new Error('User not found')
        }
        const user=result.rows[0]
        const isPasswordMatch=await bcrypt.compare(password,user.password)
        if(!isPasswordMatch){
            throw new Error('Invalid password')
        }
        const token=jwt.sign({userId:user.id,email:user.email,role:user.role},process.env.JWT_SECRET as string,{expiresIn:'7d'})
        console.log(token);
        return {user,token}
    } catch (error) {
        console.error(error);
        throw new Error('Internal Server Error');
    }
}
export const authServices={
    createUser,
    loginUser
}