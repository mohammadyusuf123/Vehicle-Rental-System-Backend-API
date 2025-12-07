import { pool } from "../../config/db";

//get all users
const getAllUsers=async()=>{
    try {
        const result=await pool.query(`SELECT * FROM users`)
        return result
    } catch (error) {
        console.error(error);
        throw new Error('Internal Server Error');
    }
}

//get user by id
const getUserById=async(id:any)=>{
    try {
        const result=await pool.query(`SELECT * FROM users WHERE id=$1`,[id])
        return result
    } catch (error) {
        console.error(error);
        throw new Error('Internal Server Error');
    }
}

//delete user
const deleteUser=async(id:any)=>{
    try {
        const result=await pool.query(`DELETE FROM users WHERE id=$1 RETURNING *`,[id])
        return result
    } catch (error) {
        console.error(error);
        throw new Error('Internal Server Error');
    }
}

//update user
const updateUser = async (
    id: any,
    name: string,
    email: string,
    phone: string,
    role: string | null, // null if role shouldn't be updated
    requestingUserRole: any
) => {
    try {
        let query: string;
        let values: any[];

        if (requestingUserRole === 'admin' && role !== null) {
            // Admin can update everything including role
            query = `
                UPDATE users 
                SET name=$2, email=$3, phone=$4, role=$5 
                WHERE id=$1 
                RETURNING *
            `;
            values = [id, name, email, phone, role];
        } else {
            // Customer can update everything except role
            query = `
                UPDATE users 
                SET name=$2, email=$3, phone=$4 
                WHERE id=$1 
                RETURNING *
            `;
            values = [id, name, email, phone];
        }

        const result = await pool.query(query, values);
        
        if (result.rows.length === 0) {
            throw new Error('User not found');
        }

        return result;
    } catch (error) {
        console.error(error);
        throw error;
    }
};
const  userServices={
    getAllUsers,
    getUserById,
    deleteUser,
    updateUser
}   

export default userServices